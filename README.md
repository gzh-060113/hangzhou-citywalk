# 杭州 CityWalk 规划器 · 路径优化实验室

一个把「城市漫步」建模成组合优化问题的零依赖前端项目。包含 33 个杭州 POI、时间窗排程、预算约束、主题偏好、精确 TSP、启发式搜索、多日行程切分与算法可视化。

## 核心功能

- 33 个杭州 POI，8 类主题，6 套预设路线
- POI 勾选、主题筛选、主题权重滑杆
- 约束设置：出发点、出发/结束时间、步行速度、预算、每日里程与时长
- **Beam Search** 联合完成「选点 + 排序」，在时间窗与预算约束下剪枝
- **Held-Karp 状态压缩 DP** 求小规模精确最短路径（O(2ⁿ·n²)）
- **最近邻 + 2-opt** 启发式对照，展示局部搜索交换次数
- 多日行程自动切分与逐日优化
- 腾讯地图 GL JS 显示真实位置与路线（需自有 Key）
- Canvas 手绘路线拓扑、Pareto 前沿、主题价值雷达图
- 路线时间轴、门票预算统计、方案本地保存、GeoJSON 导出
- 浅色/深色主题，响应式布局，无构建步骤

## 运行

```bash
python -m http.server 8000
# 打开 http://localhost:8000
```

## 配置腾讯地图 Key（正式部署必须）

本项目遵守地图合规要求，使用腾讯位置服务 GL JS，代码中**不包含任何有效 Key**。

1. 打开 [腾讯位置服务开放平台](https://lbs.qq.com/) 注册账号并登录。
2. 进入「控制台 → 应用管理 → 我的应用 → 创建应用」，勾选 **WebServiceAPI** 与 **JavaScript GL**。
3. 获取 Key 后，打开 `index.html`，把脚本地址中的占位符：

   ```
   key=Please%20apply%20for%20your%20own%20key%20at%20Tencent%20Location%20Service%20Open%20Platform%20and%20replace%20this%20placeholder
   ```

   替换为 `key=你的Key`。
4. 在控制台为该 Key 配置 **Referer 白名单**（例如 `gzh-060113.github.io`），避免前端 Key 被滥用。

未配置 Key 时，地图区域会给出提示，但路线拓扑、算法对比、排程结果等全部功能仍可正常使用。

## 项目结构

```
.
├── index.html
├── styles.css
├── js/
│   ├── data.js       # POI / 预设路线 / 分类
│   ├── optimizer.js  # Haversine、Held-Karp、2-opt、Beam Search、排程
│   └── app.js        # 渲染、地图、Canvas 可视化、交互
├── .nojekyll
└── README.md
```

## 算法说明

- **距离**：Haversine 球面距离 × 绕行系数（普通 1.32，山地/湿地再加 0.12）。
- **目标函数**：主题价值 − 距离惩罚 − 时间惩罚 − 超预算惩罚。
- **时间窗**：按开放时间插入等待，超时状态直接剪枝。
- **精确解**：Held-Karp DP，适合 ≤14 个点的精确最短路径。
- **启发式**：Beam Search 按 `(mask, last)` 分桶保留高分状态；最近邻 + 2-opt 用于对照。
- **复杂度**：Haversine 建图为 O(n²)，Held-Karp DP 为 O(2ⁿ·n²)，最近邻 + 2-opt 为 O(n²)~O(n³)，Beam Search 受剪枝约束。

## 数据与合规

POI 坐标为近似 GCJ-02，取自腾讯地图公开检索结果与公开资料，仅用于算法演示；开放时间、门票请以官方最新信息为准。地图服务遵循国家测绘与地图管理相关规定，不嵌入任何有效 Key。

## License

MIT
