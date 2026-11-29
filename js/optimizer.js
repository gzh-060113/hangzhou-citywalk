/* 路径优化与排程算法
 * 1) Haversine 距离 + 绕行系数
 * 2) Held-Karp 精确 TSP（小规模）
 * 3) 最近邻 + 2-opt 启发式
 * 4) 带时间窗/预算的 Beam Search 子集选择与排序
 * 5) 多日行程切分 + Pareto 前沿
 */
(function () {
  "use strict";

  const R = 6371000;
  const rad = d => d * Math.PI / 180;

  function haversine(a, b) {
    const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s));
  }

  function detourFactor(poi) {
    let f = 1.32;
    if (poi && (poi.cat === "tea" || poi.cat === "view" || poi.cat === "wetland")) f += 0.12;
    return f;
  }

  function buildGraph(pois, params) {
    const n = pois.length;
    const d = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const v = haversine(pois[i], pois[j]) * ((detourFactor(pois[i]) + detourFactor(pois[j])) / 2);
        d[i][j] = d[j][i] = v;
      }
    }
    return d;
  }

  function poiValue(poi, interests) {
    return poi.score * (interests && interests[poi.cat] != null ? interests[poi.cat] : 1);
  }

  /* 计算一条完整路线的指标；考虑开门时间、停留、等待与预算 */
  function evaluate(order, pois, graph, params, interests) {
    if (!order.length) return null;
    let time = params.startMinute;
    let dist = 0, cost = 0, wait = 0, value = 0, prev = null;
    const schedule = [];
    let feasible = true;

    if (params.start && params.start.lat != null) {
      const leg = haversine(params.start, pois[order[0]]) * detourFactor(pois[order[0]]);
      dist += leg;
      time += leg / (params.speed * 60);
    }

    for (let k = 0; k < order.length; k++) {
      const idx = order[k], p = pois[idx];
      if (prev != null) {
        const leg = graph[prev][idx];
        dist += leg;
        time += leg / (params.speed * 60);
      }
      const open = p.open ? p.open[0] : 0, close = p.open ? p.open[1] : 1440;
      if (time < open) { wait += open - time; time = open; }
      if (time > close - p.stay) feasible = false;
      const arrive = time;
      const leave = arrive + p.stay;
      time = leave;
      cost += p.fee || 0;
      value += poiValue(p, interests);
      schedule.push({ poi: p.id, name: p.name, arrive: Math.round(arrive), leave: Math.round(leave), wait: Math.round(wait), note: time > close ? "超时" : "" });
      prev = idx;
    }

    const totalHours = (time - params.startMinute) / 60;
    const budgetPenalty = Math.max(0, cost - params.budget) * params.budgetPenalty;
    const objective = value - params.distancePenalty * (dist / 1000) - params.timePenalty * totalHours - budgetPenalty - (feasible ? 0 : 100);
    return {
      order, dist, time: time - params.startMinute, cost, wait, value, objective, feasible, schedule,
      hours: totalHours, km: dist / 1000
    };
  }

  /* Held-Karp：精确求解访问全部节点的最短回路问题（不含时间窗），复杂度 O(2^n·n²) */
  function heldKarp(pois, graph) {
    const n = pois.length;
    if (n > 14) return null;
    if (n === 0) return { order: [], dist: 0 };
    if (n === 1) return { order: [0], dist: 0 };
    const size = 1 << n;
    const dp = Array.from({ length: size }, () => new Array(n).fill(Infinity));
    const parent = Array.from({ length: size }, () => new Array(n).fill(-1));
    for (let i = 0; i < n; i++) dp[1 << i][i] = 0;
    for (let mask = 1; mask < size; mask++) {
      for (let last = 0; last < n; last++) {
        if (!(mask & (1 << last)) || !isFinite(dp[mask][last])) continue;
        for (let nxt = 0; nxt < n; nxt++) {
          if (mask & (1 << nxt)) continue;
          const nm = mask | (1 << nxt);
          const v = dp[mask][last] + graph[last][nxt];
          if (v < dp[nm][nxt]) { dp[nm][nxt] = v; parent[nm][nxt] = last; }
        }
      }
    }
    const full = size - 1;
    let best = Infinity, last = 0;
    for (let i = 0; i < n; i++) if (dp[full][i] < best) { best = dp[full][i]; last = i; }
    const order = [];
    let mask = full;
    while (last >= 0) {
      order.push(last);
      const p = parent[mask][last];
      mask ^= (1 << last);
      last = p;
    }
    return { order: order.reverse(), dist: best };
  }

  /* 最近邻 + 2-opt：多项式时间启发式，用作对照 */
  function nearestNeighborTwoOpt(pois, graph) {
    const n = pois.length;
    if (!n) return { order: [], dist: 0, swaps: 0 };
    const used = new Array(n).fill(false);
    let order = [0]; used[0] = true;
    for (let k = 1; k < n; k++) {
      let best = -1, bd = Infinity;
      for (let j = 0; j < n; j++) if (!used[j] && graph[order[order.length - 1]][j] < bd) { bd = graph[order[order.length - 1]][j]; best = j; }
      order.push(best); used[best] = true;
    }
    let swaps = 0, improved = true, guard = 0;
    const len = o => o.reduce((s, v, i) => i ? s + graph[o[i - 1]][v] : 0, 0);
    while (improved && guard++ < 60) {
      improved = false;
      for (let i = 1; i < n - 1; i++) {
        for (let j = i + 1; j < n; j++) {
          const before = len(order);
          const cand = order.slice(0, i).concat(order.slice(i, j + 1).reverse(), order.slice(j + 1));
          if (len(cand) + 1e-6 < before) { order = cand; improved = true; swaps++; }
        }
      }
    }
    return { order, dist: len(order), swaps };
  }

  /* Beam Search：在时间窗与预算约束下同时完成“选点 + 排序” */
  function beamSearch(pois, graph, params, interests) {
    const n = pois.length;
    const width = params.beamWidth || 14;
    const full = 1 << n;
    const startStates = [];
    for (let i = 0; i < n; i++) {
      const p = pois[i];
      if (p.open && params.startMinute > p.open[1] - p.stay) continue;
      const s = {
        mask: 1 << i, last: i, time: params.startMinute + p.stay, dist: 0,
        cost: p.fee || 0, value: poiValue(p, interests), order: [i], wait: 0, feasible: true
      };
      if (params.start && params.start.lat != null) {
        s.dist = haversine(params.start, p) * detourFactor(p);
        s.time += s.dist / (params.speed * 60);
      }
      if (s.time <= params.endMinute && s.cost <= params.budget) startStates.push(s);
    }
    let states = startStates;
    const buckets = new Map();
    for (let depth = 1; depth < n; depth++) {
      const next = [];
      states.forEach(s => {
        for (let j = 0; j < n; j++) {
          if (s.mask & (1 << j)) continue;
          const p = pois[j];
          const leg = graph[s.last][j];
          let t = s.time + leg / (params.speed * 60);
          const open = p.open ? p.open[0] : 0, close = p.open ? p.open[1] : 1440;
          let w = 0;
          if (t < open) { w = open - t; t = open; }
          if (t > params.endMinute - p.stay) continue;
          const cost = s.cost + (p.fee || 0);
          if (cost > params.budget) continue;
          const ns = {
            mask: s.mask | (1 << j), last: j, time: t + p.stay, dist: s.dist + leg,
            cost, value: s.value + poiValue(p, interests), order: s.order.concat([j]),
            wait: s.wait + w, feasible: true
          };
          next.push(ns);
        }
      });
      if (!next.length) break;
      // 按 (mask,last) 分桶，保留评分最高的 width 个状态
      buckets.clear();
      next.forEach(s => {
        const score = s.value - params.distancePenalty * s.dist / 1000 - params.timePenalty * (s.time - params.startMinute) / 60;
        s.score = score;
        const k = s.mask + "_" + s.last;
        if (!buckets.has(k)) buckets.set(k, []);
        buckets.get(k).push(s);
      });
      states = [];
      buckets.forEach(arr => {
        arr.sort((a, b) => b.score - a.score);
        states.push(arr[0]);
      });
      states.sort((a, b) => b.score - a.score);
      states = states.slice(0, width * 4);
    }
    if (!states.length) return null;
    let best = states[0];
    states.forEach(s => {
      const score = s.value - params.distancePenalty * s.dist / 1000 - params.timePenalty * (s.time - params.startMinute) / 60;
      if (score > best.score) best = s;
    });
    return { order: best.order, dist: best.dist, value: best.value, cost: best.cost, time: best.time - params.startMinute, explored: states.length };
  }

  /* 多日行程：先按距离/时长贪心切分，再逐日优化 */
  function splitDays(pois, params, interests) {
    const days = [];
    let bucket = [], dist = 0, time = params.startMinute, cost = 0;
    pois.forEach((p, i) => {
      const leg = bucket.length ? haversine(pois[i - 1], p) * detourFactor(p) : 0;
      const nd = dist + leg, nt = time + leg / (params.speed * 60) + p.stay, nc = cost + p.fee;
      if (bucket.length && (nd / 1000 > params.maxKmPerDay || nt - params.startMinute > (params.maxHoursPerDay * 60) || nc > params.budget)) {
        days.push(bucket); bucket = []; dist = 0; time = params.startMinute; cost = 0;
      }
      bucket.push(p); dist = nd; time = nt; cost = nc;
    });
    if (bucket.length) days.push(bucket);
    return days.map(day => {
      const g = buildGraph(day, params);
      const exact = heldKarp(day, g);
      const heuristic = nearestNeighborTwoOpt(day, g);
      const chosen = exact && exact.order.length ? exact.order : heuristic.order;
      return { pois: day, graph: g, metrics: evaluate(chosen, day, g, params, interests), exact, heuristic };
    });
  }

  /* Pareto 前沿：在“距离更短”与“价值更高”两个维度上做非支配筛选 */
  function paretoFrontier(samples) {
    const sorted = samples.slice().sort((a, b) => a.km - b.km);
    const front = [];
    let bestValue = -Infinity;
    sorted.forEach(s => {
      if (s.value > bestValue) { front.push(s); bestValue = s.value; }
    });
    return front;
  }

  function optimize(selected, params, interests) {
    const g = buildGraph(selected, params);
    const beam = beamSearch(selected, g, params, interests);
    if (!beam) return null;
    const ordered = beam.order.map(i => selected[i]);
    const eg = buildGraph(ordered, params);
    const exact = heldKarp(ordered, eg);
    const heur = nearestNeighborTwoOpt(ordered, buildGraph(ordered, params));
    const metrics = evaluate(beam.order, selected, g, params, interests);
    let exactInfo = null;
    if (exact) {
      const eg = buildGraph(ordered, params);
      exactInfo = { order: exact.order, km: exact.dist / 1000, metrics: evaluate(exact.order, ordered, eg, params, interests) };
    }
    const heurInfo = { order: heur.order, km: heur.dist / 1000, swaps: heur.swaps, metrics: evaluate(heur.order, ordered, buildGraph(ordered, params), params, interests) };

    // 生成若干随机可行方案用于 Pareto 前沿
    const samples = [];
    const rng = (() => { let a = 123456789; return () => (a = (a * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; })();
    for (let t = 0; t < 60; t++) {
      const idx = beam.order.slice();
      for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      const m = evaluate(idx, selected, g, params, interests);
      if (m && m.feasible) samples.push({ km: m.km, value: m.value, order: idx });
    }
    samples.push({ km: metrics.km, value: metrics.value, order: beam.order });
    return { beam, ordered, metrics, exact: exactInfo, heuristic: heurInfo, pareto: paretoFrontier(samples), samples };
  }

  window.CITY_OPT = {
    haversine, buildGraph, evaluate, heldKarp, nearestNeighborTwoOpt, beamSearch, splitDays, paretoFrontier, optimize, poiValue
  };
})();
