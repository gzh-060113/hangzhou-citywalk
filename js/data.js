/* 杭州 CityWalk POI 数据
 * 坐标为近似 GCJ-02（火星坐标），用于路径优化演示；
 * 真实导航请以腾讯地图/高德等合规地图实测为准。 */
window.CITY_DATA = {
  city: "杭州",
  coordSystem: "GCJ-02",
  categories: [
    { id: "lake", name: "湖景", color: "#0ea5e9", icon: "≈" },
    { id: "heritage", name: "人文古迹", color: "#a855f7", icon: "◈" },
    { id: "temple", name: "寺庙禅意", color: "#f59e0b", icon: "⌂" },
    { id: "tea", name: "茶山野趣", color: "#22c55e", icon: "✿" },
    { id: "street", name: "街巷烟火", color: "#ef4444", icon: "⌘" },
    { id: "canal", name: "运河古埠", color: "#3b82f6", icon: "≋" },
    { id: "wetland", name: "湿地自然", color: "#14b8a6", icon: "❖" },
    { id: "view", name: "登高观景", color: "#8b5cf6", icon: "△" }
  ],

  pois: [
    { id:"duanqiao", name:"断桥残雪", lat:30.2580, lng:120.1540, cat:"lake", stay:30, fee:0, open:[0,1440], best:"清晨 6:30–8:00", score:9, tags:["西湖十景","摄影"], desc:"白堤东端，西湖最经典的入门机位。清晨人少，逆光可拍保俶塔与湖面。", tip:"周末务必早到，10 点后人流密集。" },
    { id:"baidi", name:"白堤", lat:30.2550, lng:120.1500, cat:"lake", stay:35, fee:0, open:[0,1440], best:"清晨", score:8, tags:["徒步","湖岸"], desc:"连接断桥与孤山的湖中长堤，一株桃一株柳，是西湖最轻盈的一段。", tip:"全程平路，适合作为 citywalk 起步段。" },
    { id:"pinghu", name:"平湖秋月", lat:30.2550, lng:120.1480, cat:"lake", stay:25, fee:0, open:[0,1440], best:"傍晚", score:7, tags:["西湖十景"], desc:"孤立于白堤西端的临湖平台，秋夜赏月最佳。", tip:"白天日晒强，建议傍晚停留。" },
    { id:"gushan", name:"孤山", lat:30.2530, lng:120.1450, cat:"heritage", stay:45, fee:0, open:[0,1440], best:"上午", score:8, tags:["文脉","西泠印社"], desc:"西湖中唯一的天然孤岛，金石书画气息浓厚，西泠印社藏于山间。", tip:"可串联西泠印社与敬一书院，避开中山公园人流。" },
    { id:"xiling", name:"西泠印社", lat:30.2530, lng:120.1430, cat:"heritage", stay:40, fee:0, open:[540,1020], best:"上午", score:8, tags:["金石","园林"], desc:"百年金石学社，亭台依山而建，是孤山最值得慢逛的角落。", tip:"周一闭馆情况请提前确认。" },
    { id:"quyuan", name:"曲院风荷", lat:30.2530, lng:120.1380, cat:"lake", stay:35, fee:0, open:[0,1440], best:"夏季清晨", score:7, tags:["西湖十景","荷园"], desc:"岳庙侧的湖湾荷园，夏日荷花与水面倒影极佳。", tip:"与岳王庙、植物园可连成半日线。" },
    { id:"sudi", name:"苏堤春晓", lat:30.2420, lng:120.1440, cat:"lake", stay:60, fee:0, open:[0,1440], best:"清晨", score:9, tags:["西湖十景","长距离徒步"], desc:"苏东坡主持修筑的 2.8 公里长堤，六桥九亭贯穿南北湖岸。", tip:"走完全程约 40 分钟，建议预留 1 小时慢行。" },
    { id:"huagang", name:"花港观鱼", lat:30.2350, lng:120.1410, cat:"lake", stay:40, fee:0, open:[0,1440], best:"下午", score:7, tags:["园林","亲子"], desc:"苏堤南端的湖畔园林，红鱼池与牡丹园是核心。", tip:"可作为苏堤终点的休整点。" },
    { id:"leifeng", name:"雷峰塔", lat:30.2280, lng:120.1430, cat:"heritage", stay:45, fee:40, open:[480,1050], best:"傍晚", score:8, tags:["西湖十景","夜景"], desc:"重建后的雷峰塔可俯瞰西湖南线，夕照时分最有层次。", tip:"电梯+楼梯组合，排队时间需计入。" },
    { id:"jingci", name:"净慈寺 · 南屏晚钟", lat:30.2250, lng:120.1420, cat:"temple", stay:35, fee:10, open:[420,1020], best:"傍晚", score:7, tags:["西湖十景","古寺"], desc:"南屏山下的古刹，晚钟声与雷峰塔构成南线经典画面。", tip:"与雷峰塔距离很近，适合串联。" },
    { id:"liulang", name:"柳浪闻莺", lat:30.2300, lng:120.1500, cat:"lake", stay:35, fee:0, open:[0,1440], best:"下午", score:7, tags:["西湖十景"], desc:"南山路湖岸的柳荫步道，节奏舒缓，适合收尾。", tip:"紧邻河坊街方向，便于转入老城段。" },
    { id:"hubin", name:"湖滨音乐喷泉", lat:30.2480, lng:120.1640, cat:"lake", stay:30, fee:0, open:[0,1440], best:"夜间", score:7, tags:["夜景","地铁直达"], desc:"西湖东岸城市界面，龙翔桥地铁直达，是环湖线的常用起终点。", tip:"喷泉场次随季节调整，出发前查当天公告。" },
    { id:"lingyin", name:"灵隐寺", lat:30.240852, lng:120.101379, cat:"temple", stay:90, fee:45, open:[450,1050], best:"早上 7:30–9:00", score:10, tags:["古刹","飞来峰"], desc:"东晋古刹，杭州最负盛名的寺院；需先购飞来峰景区票再入寺。", tip:"早到可避开旅行团；寺内台阶较多，穿舒适鞋。" },
    { id:"feilaifeng", name:"飞来峰造像", lat:30.240928, lng:120.103365, cat:"heritage", stay:45, fee:45, open:[450,1050], best:"上午", score:9, tags:["石刻","文保"], desc:"灵隐寺前的五代至宋石刻造像群，江南石窟艺术代表。", tip:"与灵隐寺联票，建议一并安排。" },
    { id:"longjing", name:"龙井村", lat:30.218486, lng:120.106686, cat:"tea", stay:75, fee:0, open:[0,1440], best:"上午", score:9, tags:["龙井茶","茶园"], desc:"茶乡第一村，群山环抱的梯田茶园，可品茶、看炒茶。", tip:"村内坡度较大；从九溪方向上山更省力。" },
    { id:"jiuxi", name:"九溪烟树", lat:30.2150, lng:120.1100, cat:"tea", stay:60, fee:0, open:[0,1440], best:"雨后", score:9, tags:["溪谷","徒步"], desc:"九溪十八涧的精华段，溪水穿林，夏季清凉，秋季层林尽染。", tip:"部分路段湿滑，雨后需防滑。" },
    { id:"manjuelong", name:"满觉陇", lat:30.2220, lng:120.1280, cat:"tea", stay:45, fee:0, open:[0,1440], best:"秋季", score:8, tags:["桂花","山径"], desc:"西湖西南的桂花谷，秋季香气弥漫，有多个小众咖啡与茶空间。", tip:"可串联九曜山或杨梅岭。" },
    { id:"meijiawu", name:"梅家坞", lat:30.2100, lng:120.1050, cat:"tea", stay:60, fee:0, open:[0,1440], best:"上午", score:7, tags:["茶园","乡村"], desc:"西湖龙井主产区之一，茶田层叠，适合轻松漫步与喝茶。", tip:"公共交通班次较少，注意返程时间。" },
    { id:"yunqi", name:"云栖竹径", lat:30.2050, lng:120.1050, cat:"wetland", stay:50, fee:8, open:[420,1020], best:"上午", score:8, tags:["竹林","清幽"], desc:"五云山麓的竹林步道，光影极美，是西湖最安静的徒步段之一。", tip:"与梅家坞、龙井村可组成茶山竹海一日线。" },
    { id:"baochu", name:"宝石山 · 保俶塔", lat:30.2580, lng:120.1460, cat:"view", stay:60, fee:0, open:[0,1440], best:"日出 / 黄昏", score:9, tags:["俯瞰西湖","日出"], desc:"海拔不高的城中丘山，登顶可 270° 俯瞰西湖与城区。", tip:"蛤蟆峰巨石段较陡，量力而行。" },
    { id:"huanglong", name:"黄龙洞", lat:30.2580, lng:120.1300, cat:"view", stay:40, fee:15, open:[480,1020], best:"上午", score:6, tags:["山林","地铁直达"], desc:"宝石山西麓的园林洞景，地铁 3 号线黄龙洞站直达。", tip:"可作为宝石山徒步的起点。" },
    { id:"zhiwuyuan", name:"杭州植物园", lat:30.2550, lng:120.1320, cat:"wetland", stay:60, fee:10, open:[480,1020], best:"春季", score:7, tags:["植物","林荫"], desc:"灵隐与曲院之间的大片绿地，玉泉、山水园等分区适合慢逛。", tip:"与曲院风荷、青芝坞连成一线。" },
    { id:"hefang", name:"河坊街", lat:30.240521, lng:120.168328, cat:"street", stay:60, fee:0, open:[540,1260], best:"傍晚", score:8, tags:["南宋","小吃","夜游"], desc:"南宋御街旁的老商业街，糕点、小吃、非遗店铺密集。", tip:"游客多，往高银街后端走更本地化。" },
    { id:"nansong", name:"南宋御街", lat:30.2410, lng:120.1670, cat:"heritage", stay:40, fee:0, open:[0,1440], best:"傍晚", score:7, tags:["古街","建筑"], desc:"按南宋御街格局修复的城市步行轴，近代建筑与老字号并存。", tip:"与河坊街、吴山构成老城线。" },
    { id:"wushan", name:"吴山 · 城隍阁", lat:30.2400, lng:120.1660, cat:"view", stay:50, fee:30, open:[480,1260], best:"夜景", score:8, tags:["登高","城隍阁"], desc:"老城制高点，城隍阁可俯瞰西湖与钱塘江，是“江湖同框”机位。", tip:"傍晚登山，夜景与老城烟火同时收。" },
    { id:"kongmiao", name:"杭州孔庙", lat:30.2430, lng:120.1660, cat:"heritage", stay:35, fee:0, open:[540,1020], best:"上午", score:6, tags:["银杏","碑林"], desc:"大成殿前百年古银杏与碑林，秋天尤其出片。", tip:"周一可能闭馆，请提前确认。" },
    { id:"qingyin", name:"清吟街银杏", lat:30.2530, lng:120.1660, cat:"street", stay:25, fee:0, open:[0,1440], best:"11 月下旬", score:6, tags:["银杏","市井"], desc:"老居民区里的银杏大道，市井烟火与秋色同框。", tip:"落叶期限定，平日观感一般。" },
    { id:"wulin", name:"武林门码头 · 运河", lat:30.274037, lng:120.162231, cat:"canal", stay:40, fee:0, open:[540,1220], best:"傍晚", score:8, tags:["京杭大运河","夜游"], desc:"千年运河的杭州市区核心码头，可看夜景与游船。", tip:"与小河直街、拱宸桥构成运河线。" },
    { id:"dadou", name:"大兜路历史街区", lat:30.2910, lng:120.1500, cat:"canal", stay:45, fee:0, open:[0,1440], best:"下午", score:7, tags:["老仓库","梧桐"], desc:"运河东岸的梧桐步道与老仓库群，落叶季氛围极佳。", tip:"沿河慢走，衔接香积寺。" },
    { id:"xiangji", name:"香积寺", lat:30.2930, lng:120.1490, cat:"temple", stay:35, fee:20, open:[480,1020], best:"上午", score:7, tags:["铜塔","银杏"], desc:"运河边的古寺，铜色佛塔与银杏在秋天很出片。", tip:"不进寺也可在广场拍塔与银杏。" },
    { id:"xiaohe", name:"小河直街", lat:30.3010, lng:120.1410, cat:"canal", stay:50, fee:0, open:[0,1440], best:"下午", score:8, tags:["水乡","老街"], desc:"运河分支边的低矮老屋与石桥，生活气息浓，商业化适度。", tip:"适合慢拍与咖啡休息。" },
    { id:"gongchen", name:"拱宸桥", lat:30.3120, lng:120.1370, cat:"canal", stay:30, fee:0, open:[0,1440], best:"傍晚", score:8, tags:["古桥","运河终点"], desc:"京杭大运河最南端的标志性石拱桥，桥西历史街区相邻。", tip:"可联动桥西历史街区与博物馆群。" },
    { id:"xixi", name:"西溪湿地", lat:30.2680, lng:120.1180, cat:"wetland", stay:150, fee:80, open:[480,1020], best:"上午", score:9, tags:["湿地","游船"], desc:"杭州城西的国家湿地公园，水道、芦苇与村落交织，适合半日。", tip:"面积很大，需提前规划入口与游船。" }
  ],

  /* 默认起终点（地铁可达） */
  anchors: [
    { id:"longxiangqiao", name:"龙翔桥地铁站", lat:30.2480, lng:120.1640 },
    { id:"fengqi", name:"凤起路地铁站", lat:30.2570, lng:120.1640 },
    { id:"wushan-square", name:"吴山广场地铁站", lat:30.2400, lng:120.1680 },
    { id:"huanglong-station", name:"黄龙洞地铁站", lat:30.2580, lng:120.1310 }
  ],

  /* 预置主题路线推荐 */
  presets: [
    { id:"westlake-classic", name:"西湖经典环线", poiIds:["duanqiao","baidi","gushan","sudi","huagang","leifeng","liulang"], theme:"湖景首刷" },
    { id:"tea-mountain", name:"茶山竹林线", poiIds:["lingyin","longjing","jiuxi","manjuelong","yunqi"], theme:"山野茶香" },
    { id:"old-city", name:"南宋老城线", poiIds:["hefang","nansong","wushan","kongmiao","qingyin"], theme:"市井人文" },
    { id:"canal-line", name:"运河古埠线", poiIds:["wulin","dadou","xiangji","xiaohe","gongchen"], theme:"运河夜游" },
    { id:"autumn-ginkgo", name:"秋日银杏线", poiIds:["qingyin","kongmiao","hefang","nansong","manjuelong"], theme:"季节限定" },
    { id:"panorama", name:"登高观景线", poiIds:["baochu","huanglong","wushan","lingyin"], theme:"俯瞰西湖" }
  ],

  sourceNote: "POI 坐标取自腾讯地图公开检索结果与公开资料的近似值，仅用于算法演示；开放时间、门票可能变动，请以官方最新信息为准。地图服务须遵守国家测绘与地图管理相关规定。"
};
