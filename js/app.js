(function () {
  "use strict";

  const D = window.CITY_DATA, O = window.CITY_OPT;
  const $ = id => document.getElementById(id);
  const byId = id => D.pois.find(p => p.id === id);
  const catById = id => D.categories.find(c => c.id === id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtTime = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(Math.round(m % 60)).padStart(2, "0");

  const state = {
    selected: new Set(D.presets[0].poiIds),
    filter: "all",
    interests: Object.fromEntries(D.categories.map(c => [c.id, 1])),
    result: null,
    days: null,
    currentDay: 0,
    map: null,
    markerLayer: null,
    lineLayer: null
  };

  const PARAM_DEFS = [
    { key: "startAnchor", label: "出发地铁站", type: "select", options: D.anchors.map(a => [a.id, a.name]) },
    { key: "startMinute", label: "出发时间", type: "select", options: [["420", "07:00"], ["480", "08:00"], ["540", "09:00"], ["600", "10:00"], ["840", "14:00"]] },
    { key: "endMinute", label: "最晚结束", type: "select", options: [["1020", "17:00"], ["1140", "19:00"], ["1260", "21:00"]] },
    { key: "speed", label: "步行速度 km/h", type: "range", min: 3, max: 6, step: 0.1, value: 4.5 },
    { key: "budget", label: "预算上限 ¥", type: "range", min: 0, max: 500, step: 25, value: 250 },
    { key: "distancePenalty", label: "距离惩罚", type: "range", min: 0, max: 4, step: 0.1, value: 1.2 },
    { key: "timePenalty", label: "时间惩罚", type: "range", min: 0, max: 3, step: 0.1, value: 0.5 },
    { key: "beamWidth", label: "Beam 宽度", type: "range", min: 4, max: 40, step: 2, value: 14 },
    { key: "maxKmPerDay", label: "每日上限 km", type: "range", min: 5, max: 30, step: 1, value: 14 },
    { key: "maxHoursPerDay", label: "每日时长 h", type: "range", min: 3, max: 12, step: 1, value: 8 }
  ];

  function initTheme() {
    const saved = localStorage.getItem("walk-theme");
    document.documentElement.dataset.theme = saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    $("themeToggle").addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      localStorage.setItem("walk-theme", next);
      if (state.result) { drawTopology(state.result); drawPareto(state.result); drawRadar(state.result); }
    });
  }

  function currentParams() {
    const p = {};
    PARAM_DEFS.forEach(d => {
      const el = $("param-" + d.key);
      p[d.key] = d.type === "range" ? Number(el.value) : (d.type === "select" ? (d.key === "startAnchor" ? el.value : Number(el.value)) : el.value);
    });
    p.start = D.anchors.find(a => a.id === p.startAnchor) || D.anchors[0];
    p.budgetPenalty = 0.05;
    return p;
  }

  function renderMetricStrip() {
    const items = [
      [D.pois.length, "个 POI"], [D.categories.length, "类主题"], [D.presets.length, "套预设路线"], ["4", "种核心算法"]
    ];
    $("metricStrip").innerHTML = items.map(([b, s]) => `<div class="metric-box"><b>${b}</b><span>${s}</span></div>`).join("");
  }

  function renderPresets() {
    $("presetGrid").innerHTML = D.presets.map(p => `<button class="preset" data-id="${p.id}">${p.name}<small>${p.theme} · ${p.poiIds.length} 站</small></button>`).join("");
    $("presetGrid").querySelectorAll(".preset").forEach(btn => btn.addEventListener("click", () => {
      const p = D.presets.find(x => x.id === btn.dataset.id);
      state.selected = new Set(p.poiIds);
      document.querySelectorAll(".preset").forEach(b => b.classList.toggle("is-active", b === btn));
      renderPoiList();
    }));
  }

  function renderFilters() {
    $("filterBar").innerHTML = [{ id: "all", name: "全部" }].concat(D.categories).map(c => `<button class="filter-chip ${state.filter === c.id ? "is-active" : ""}" data-id="${c.id}">${c.name}</button>`).join("");
    $("filterBar").querySelectorAll(".filter-chip").forEach(btn => btn.addEventListener("click", () => {
      state.filter = btn.dataset.id;
      renderFilters(); renderPoiList();
    }));
  }

  function renderPoiList() {
    const list = D.pois.filter(p => state.filter === "all" || p.cat === state.filter);
    $("poiList").innerHTML = list.map(p => {
      const c = catById(p.cat);
      return `<label class="poi-item"><input type="checkbox" data-id="${p.id}" ${state.selected.has(p.id) ? "checked" : ""}>
        <span><span class="poi-item__name"><i class="poi-cat" style="background:${c.color}"></i>${esc(p.name)}</span>
        <span class="poi-item__meta">${c.name} · 停留 ${p.stay}min · 门票 ¥${p.fee} · ${p.open ? fmtTime(p.open[0]) + "-" + fmtTime(p.open[1]) : "全天"}</span></span>
        <span class="poi-cat" style="background:${c.color}"></span></label>`;
    }).join("");
    $("poiList").querySelectorAll("input").forEach(cb => cb.addEventListener("change", () => {
      if (cb.checked) state.selected.add(cb.dataset.id); else state.selected.delete(cb.dataset.id);
      document.querySelectorAll(".preset").forEach(b => b.classList.remove("is-active"));
      $("selectedCount").textContent = "已选 " + state.selected.size + " 个";
    }));
    $("selectedCount").textContent = "已选 " + state.selected.size + " 个";
  }

  function renderParams() {
    $("paramGrid").innerHTML = PARAM_DEFS.map(d => {
      if (d.type === "select") return `<label class="field"><span>${d.label}</span><select id="param-${d.key}">${d.options.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select></label>`;
      return `<label class="field"><span>${d.label} <b id="pv-${d.key}">${d.value}</b></span><input type="range" id="param-${d.key}" min="${d.min}" max="${d.max}" step="${d.step}" value="${d.value}"></label>`;
    }).join("");
    PARAM_DEFS.filter(d => d.type === "range").forEach(d => {
      $("param-" + d.key).addEventListener("input", e => { $("pv-" + d.key).textContent = e.target.value; });
    });
    $("param-startAnchor").value = D.anchors[0].id;
    $("param-startMinute").value = "480";
    $("param-endMinute").value = "1140";
    $("interestGrid").innerHTML = D.categories.map(c => `<label class="field"><span>${c.icon} ${c.name} <b id="iv-${c.id}">1.0×</b></span><input type="range" id="int-${c.id}" min="0" max="2" step="0.1" value="1"></label>`).join("");
    D.categories.forEach(c => $("int-" + c.id).addEventListener("input", e => {
      state.interests[c.id] = Number(e.target.value);
      $("iv-" + c.id).textContent = Number(e.target.value).toFixed(1) + "×";
    }));
  }

  function drawHero() {
    const cv = $("heroCanvas"), ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const pts = [
      [70, 250], [140, 180], [215, 210], [285, 120], [355, 165], [430, 80], [470, 150]
    ];
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#4f46e5";
    ctx.lineWidth = 3; ctx.setLineDash([]);
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    ctx.setLineDash([4, 6]); ctx.strokeStyle = "rgba(6,182,212,.5)";
    ctx.beginPath(); ctx.moveTo(70, 250); ctx.lineTo(470, 150); ctx.stroke(); ctx.setLineDash([]);
    pts.forEach((p, i) => {
      ctx.beginPath(); ctx.arc(p[0], p[1], i === 3 ? 11 : 7, 0, Math.PI * 2);
      ctx.fillStyle = i === 3 ? "#06b6d4" : ctx.strokeStyle; ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(i + 1), p[0], p[1]);
    });
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim() || "#666";
    ctx.font = "12px sans-serif"; ctx.textAlign = "left";
    ctx.fillText("2-opt swap  ←  Held-Karp DP  →  Beam Search", 60, 310);
  }

  function svgPin(color) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="34" viewBox="0 0 28 34"><path d="M14 0C6 0 0 6 0 14c0 10 14 20 14 20s14-10 14-20C28 6 22 0 14 0z" fill="${color}"/><circle cx="14" cy="14" r="5" fill="white"/></svg>`;
    return "data:image/svg+xml," + encodeURIComponent(svg);
  }

  function initMap() {
    if (!window.TMap) {
      $("mapStatus").textContent = "地图 SDK 未加载";
      $("mapKeyNotice").hidden = false;
      $("mapContainer").innerHTML = '<div style="height:100%;display:grid;place-items:center;color:var(--muted);font-size:.85rem;padding:24px;text-align:center">地图需要有效的腾讯位置服务 Key。请按 README 申请后替换 index.html 中的占位符；右侧拓扑视图不受影响。</div>';
      return;
    }
    try {
      state.map = new TMap.Map("mapContainer", {
        zoom: 12,
        center: new TMap.LatLng(30.245, 120.145)
      });
      $("mapStatus").textContent = "地图就绪";
      $("mapKeyNotice").hidden = true;
    } catch (e) {
      $("mapStatus").textContent = "地图初始化失败";
      $("mapKeyNotice").hidden = false;
    }
  }

  function updateMap(result) {
    if (!state.map || !window.TMap) return;
    const pois = result.ordered;
    if (state.markerLayer) { state.markerLayer.setMap(null); state.markerLayer = null; }
    if (state.lineLayer) { state.lineLayer.setMap(null); state.lineLayer = null; }
    const styles = {};
    pois.forEach((p, i) => {
      const c = catById(p.cat);
      styles["s" + i] = new TMap.MarkerStyle({ width: 26, height: 32, src: svgPin(c.color), anchor: { x: 13, y: 32 } });
    });
    state.markerLayer = new TMap.MultiMarker({
      map: state.map, styles,
      geometries: pois.map((p, i) => ({ id: p.id, styleId: "s" + i, position: new TMap.LatLng(p.lat, p.lng) }))
    });
    state.lineLayer = new TMap.MultiPolyline({
      map: state.map,
      styles: { route: new TMap.PolylineStyle({ color: "#4f46e5", width: 5, borderWidth: 1, borderColor: "#ffffff" }) },
      geometries: [{ id: "route", styleId: "route", paths: pois.map(p => new TMap.LatLng(p.lat, p.lng)) }]
    });
    state.map.setCenter(new TMap.LatLng(pois[0].lat, pois[0].lng));
    state.map.setZoom(13);
  }

  function drawTopology(result) {
    const cv = $("topoCanvas"), ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const pois = result.ordered;
    const lats = pois.map(p => p.lat), lngs = pois.map(p => p.lng);
    const minLat = Math.min.apply(null, lats), maxLat = Math.max.apply(null, lats);
    const minLng = Math.min.apply(null, lngs), maxLng = Math.max.apply(null, lngs);
    const pad = 56;
    const pts = pois.map(p => [
      pad + (p.lng - minLng) / Math.max(1e-6, maxLng - minLng) * (W - 2 * pad),
      H - pad - (p.lat - minLat) / Math.max(1e-6, maxLat - minLat) * (H - 2 * pad)
    ]);
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#4f46e5";
    ctx.lineWidth = 3;
    ctx.beginPath();
    pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.stroke();
    pts.forEach((p, i) => {
      const c = catById(pois[i].cat).color;
      ctx.beginPath(); ctx.arc(p[0], p[1], 13, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(i + 1), p[0], p[1]);
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim() || "#666";
      ctx.font = "11px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(pois[i].name, p[0], p[1] + 27);
    });
    $("topoLegend").innerHTML = pois.map((p, i) => `<span><b>${i + 1}</b> ${esc(p.name)}</span>`).join("");
  }

  function drawPareto(result) {
    const cv = $("paretoCanvas"), ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height, pad = 44;
    ctx.clearRect(0, 0, W, H);
    const xs = result.samples.map(s => s.km), ys = result.samples.map(s => s.value);
    const minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    const minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    const X = v => pad + (v - minX) / Math.max(1e-6, maxX - minX) * (W - 2 * pad);
    const Y = v => H - pad - (v - minY) / Math.max(1e-6, maxY - minY) * (H - 2 * pad);
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--border").trim() || "#ddd";
    ctx.beginPath(); ctx.moveTo(pad, pad); ctx.lineTo(pad, H - pad); ctx.lineTo(W - pad, H - pad); ctx.stroke();
    result.samples.forEach(s => { ctx.beginPath(); ctx.arc(X(s.km), Y(s.value), 3, 0, Math.PI * 2); ctx.fillStyle = "rgba(6,182,212,.45)"; ctx.fill(); });
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#4f46e5";
    ctx.lineWidth = 2; ctx.beginPath();
    result.pareto.forEach((s, i) => i ? ctx.lineTo(X(s.km), Y(s.value)) : ctx.moveTo(X(s.km), Y(s.value)));
    ctx.stroke();
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim() || "#666";
    ctx.font = "11px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("距离 km", W / 2, H - 12);
    ctx.save(); ctx.translate(12, H / 2); ctx.rotate(-Math.PI / 2); ctx.fillText("价值", 0, 0); ctx.restore();
  }

  function drawRadar(result) {
    const cv = $("radarCanvas"), ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, R = 92;
    ctx.clearRect(0, 0, W, H);
    const cats = D.categories;
    const sums = Object.fromEntries(cats.map(c => [c.id, 0]));
    result.ordered.forEach(p => sums[p.cat] += O.poiValue(p, state.interests));
    const max = Math.max.apply(null, Object.values(sums).concat([1]));
    const angle = i => -Math.PI / 2 + i * 2 * Math.PI / cats.length;
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--border").trim() || "#ddd";
    for (let r = 1; r <= 4; r++) {
      ctx.beginPath();
      cats.forEach((c, i) => { const x = cx + Math.cos(angle(i)) * R * r / 4, y = cy + Math.sin(angle(i)) * R * r / 4; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.closePath(); ctx.stroke();
    }
    ctx.beginPath();
    cats.forEach((c, i) => {
      const v = sums[c.id] / max * R;
      const x = cx + Math.cos(angle(i)) * v, y = cy + Math.sin(angle(i)) * v;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.closePath(); ctx.fillStyle = "rgba(79,70,229,.2)"; ctx.fill();
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#4f46e5"; ctx.lineWidth = 2; ctx.stroke();
    cats.forEach((c, i) => {
      const x = cx + Math.cos(angle(i)) * (R + 18), y = cy + Math.sin(angle(i)) * (R + 18);
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim() || "#666";
      ctx.font = "11px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(c.name, x, y);
    });
  }

  function renderResult(result) {
    state.result = result;
    const m = result.metrics;
    $("routeSummary").innerHTML = `
      <div><b>${m.km.toFixed(1)}</b><span>公里</span></div>
      <div><b>${m.hours.toFixed(1)}</b><span>小时</span></div>
      <div><b>¥${m.cost}</b><span>门票</span></div>
      <div><b>${m.value.toFixed(0)}</b><span>主题价值</span></div>`;
    $("routeTimeline").innerHTML = m.schedule.map((s, i) => `<li><b>${i + 1}. ${esc(s.name)}</b><span>${fmtTime(s.arrive)} – ${fmtTime(s.leave)} · 停留 ${byId(s.poi).stay} 分钟${s.wait ? " · 等待 " + s.wait + " 分钟" : ""}</span></li>`).join("");
    const ex = result.exact, he = result.heuristic;
    $("algoCompare").innerHTML = `<table><thead><tr><th>算法</th><th class="num">距离 km</th><th class="num">价值</th><th>说明</th></tr></thead><tbody>
      <tr><td>Beam Search</td><td class="num">${m.km.toFixed(2)}</td><td class="num">${m.value.toFixed(1)}</td><td>选点 + 排序 + 时间窗</td></tr>
      <tr><td>Held-Karp DP</td><td class="num">${ex ? ex.km.toFixed(2) : "—"}</td><td class="num">${ex ? ex.metrics.value.toFixed(1) : "—"}</td><td>小规模精确最短路径</td></tr>
      <tr><td>最近邻 + 2-opt</td><td class="num">${he.km.toFixed(2)}</td><td class="num">${he.metrics.value.toFixed(1)}</td><td>${he.swaps} 次交换，启发式</td></tr>
    </tbody></table>`;
    drawTopology(result); drawPareto(result); drawRadar(result); updateMap(result);
  }

  function renderMultiDay(days) {
    state.days = days; state.currentDay = 0;
    $("multiDayPanel").hidden = false;
    $("dayTabs").innerHTML = days.map((d, i) => `<button class="day-tab ${i === 0 ? "is-active" : ""}" data-i="${i}">第 ${i + 1} 天 · ${d.pois.length} 站</button>`).join("");
    $("dayTabs").querySelectorAll(".day-tab").forEach(btn => btn.addEventListener("click", () => {
      state.currentDay = Number(btn.dataset.i);
      $("dayTabs").querySelectorAll(".day-tab").forEach(b => b.classList.toggle("is-active", b === btn));
      renderDayDetail();
    }));
    renderDayDetail();
  }
  function renderDayDetail() {
    const d = state.days[state.currentDay], m = d.metrics;
    $("dayDetail").innerHTML = `<p><strong>${m.km.toFixed(1)} km · ${m.hours.toFixed(1)} 小时 · ¥${m.cost}</strong></p>
      <ol class="route-timeline">${m.schedule.map((s, i) => `<li><b>${i + 1}. ${esc(s.name)}</b><span>${fmtTime(s.arrive)} – ${fmtTime(s.leave)}</span></li>`).join("")}</ol>`;
  }

  function renderComplexity() {
    $("complexityTable").innerHTML = `<table><thead><tr><th>模块</th><th>时间复杂度</th><th>空间复杂度</th><th>适用规模</th></tr></thead><tbody>
      <tr><td>Haversine + 建图</td><td>O(n²)</td><td>O(n²)</td><td>任意</td></tr>
      <tr><td>Held-Karp DP</td><td>O(2ⁿ·n²)</td><td>O(2ⁿ·n)</td><td>n ≤ 14</td></tr>
      <tr><td>最近邻 + 2-opt</td><td>O(n²) ~ O(n³)</td><td>O(n)</td><td>n ≤ 100</td></tr>
      <tr><td>Beam Search</td><td>O(W·2ⁿ·n²) 上界，实际受剪枝约束</td><td>O(W·2ⁿ·n)</td><td>n ≤ 33（受时间窗 prune）</td></tr>
      <tr><td>多日切分</td><td>O(n²)</td><td>O(n)</td><td>任意</td></tr>
    </tbody></table>`;
  }

  function run() {
    const pois = Array.from(state.selected).map(byId).filter(Boolean);
    if (pois.length < 2) { $("runStatus").textContent = "至少选择 2 个 POI。"; return; }
    const t0 = performance.now();
    const result = O.optimize(pois, currentParams(), state.interests);
    if (!result) { $("runStatus").textContent = "没有满足时间窗/预算的可行路线，请放宽约束。"; return; }
    $("runStatus").textContent = `优化完成：${pois.length} 个 POI，用时 ${Math.round(performance.now() - t0)} ms；Beam Search 保留了 ${result.beam.explored} 个候选状态。`;
    renderResult(result);
  }

  function exportGeoJSON() {
    if (!state.result) return;
    const coords = state.result.ordered.map(p => [p.lng, p.lat]);
    const geo = { type: "FeatureCollection", features: [
      { type: "Feature", properties: { name: "Hangzhou CityWalk optimized route" }, geometry: { type: "LineString", coordinates: coords } },
      ...state.result.ordered.map(p => ({ type: "Feature", properties: { name: p.name, category: catById(p.cat).name, stay: p.stay, fee: p.fee }, geometry: { type: "Point", coordinates: [p.lng, p.lat] } }))
    ] };
    const blob = new Blob([JSON.stringify(geo, null, 2)], { type: "application/geo+json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "hangzhou-citywalk-route.geojson"; a.click(); URL.revokeObjectURL(a.href);
  }

  function bind() {
    $("runBtn").addEventListener("click", run);
    $("multiDayBtn").addEventListener("click", () => {
      const pois = Array.from(state.selected).map(byId).filter(Boolean);
      const days = O.splitDays(pois, currentParams(), state.interests);
      renderMultiDay(days);
      $("runStatus").textContent = `已切分为 ${days.length} 天行程。`;
    });
    $("selectAll").addEventListener("click", () => {
      D.pois.filter(p => state.filter === "all" || p.cat === state.filter).forEach(p => state.selected.add(p.id));
      renderPoiList();
    });
    $("clearAll").addEventListener("click", () => { state.selected.clear(); renderPoiList(); });
    $("saveBtn").addEventListener("click", () => {
      localStorage.setItem("walk-plan", JSON.stringify({ selected: Array.from(state.selected), interests: state.interests }));
      $("runStatus").textContent = "方案已保存到本地浏览器。";
    });
    $("exportBtn").addEventListener("click", exportGeoJSON);
    $("resetBtn").addEventListener("click", () => {
      state.selected = new Set(D.presets[0].poiIds);
      state.interests = Object.fromEntries(D.categories.map(c => [c.id, 1]));
      renderPoiList(); renderParams();
      $("runStatus").textContent = "已恢复默认。";
    });
    window.addEventListener("resize", () => { if (state.result) { drawTopology(state.result); drawPareto(state.result); drawRadar(state.result); } });
  }

  initTheme();
  renderMetricStrip();
  renderPresets();
  renderFilters();
  renderPoiList();
  renderParams();
  renderComplexity();
  $("sourceNote").textContent = D.sourceNote;
  drawHero();
  initMap();
  bind();
  run();
})();
