# 江山时空机 · ChronoAtlas 探针版

一张可拖动、可播放的中国历史地图。默认停在公元 645 年，叠加玄奘西行的去程选点。**只为八个时间节点绘制主体陆块，节点之间只是几何插值。** 不适用于测量面积、推断主权或作为标准地图出版。

![唐朝与玄奘路线](media/01-tang.jpg)

## 启动与验证

解压后在本目录运行以下命令，访问 <http://localhost:4173/>。只需静态文件服务器，无构建、账户、密钥或在线地图服务。浏览器需支持 Canvas、WebP 与 dialog。如使用其他静态服务器，可直接托管整个目录。

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

在另一个终端执行 `node --test`（建议 Node 20 以上，无第三方依赖）。测试检查数据字段、经纬度与面积范围、人物行程、逐年往返、节点连续性、确定性和 URL 解析。测试不证明史实精度。

- 拖动底部刻度，或点击朝代跳到节点。滑杆获得焦点后用方向键逐年调整。无公元 0 年。八个节点等距排列，段内按年线性选时，因此屏幕上相同距离代表的年数不同。
- 播放在节点稍停，抵达现代后停止。再按播放从秦开始。速度按钮循环切换 1、2、4、0.5 倍。
- 点击人物切换行程，同时跳到相近的示意节点。点击卡片底部起讫地看完整选点和说明，眼睛按钮控制显隐。路线独立于年份，切换朝代可作跨时对照。显示的年份是整段旅行或经历的日期范围，非各站抵达时间。
- 拖地图平移，滚轮、双指或加减按钮缩放，准星复位。手机可竖屏使用。小屏自动省略部分标签。
- “分享视图”会暂停并复制地址。剪贴板受限时可手动复制。示例 [明代与郑和](http://localhost:4173/?year=1500&seed=42&person=zheng&route=1)。异地访问需要把网页放到对方也可访问的静态站点，localhost 仅供本机。链接记录年份、32 位无符号种子、人物和路线显隐，不记录平移、缩放和播放进度。种子仅控制疆域内装饰颗粒，不改变史料或轮廓。
- `media/` 收录桌面和手机浏览器实拍截图，以及 [时间轴 GIF](media/timeline.gif)。GIF 用脚本在 Chromium 中逐步移动滑杆、截取页面再编码，关闭人物路线并压缩了播放时间。

## 疆域来源与误差

底本为 André Ourednik 等维护的 [Historical Basemaps](https://github.com/aourednik/historical-basemaps) 公开 GeoJSON。下面给出实际文件和 NAME，数据取自 master 分支，在线版本可能更新。上游也是持续修订的概略地图，不能等同于各朝行政档案。所有年份都是观察节点，不代表该朝极盛时期。

|节点|底本或参考|取舍|
|---|---|---|
|秦，前 221|[Qin dynasty](https://en.wikipedia.org/wiki/Qin_dynasty) 的统一及后来扩张叙述|手绘约略外包线，非 GIS 实测。按统一初期处理，未画后来南征范围，边地尤其粗略。|
|西汉，前 1|[world_bc1](https://github.com/aourednik/historical-basemaps/blob/master/geojson/world_bc1.geojson) · Han|未完整反映西域都护等影响区。|
|唐，645|[world_800](https://github.com/aourednik/historical-basemaps/blob/master/geojson/world_800.geojson) · Tang Empire，另参考 [640 年高昌之役](https://en.wikipedia.org/wiki/Tang_campaign_against_Karakhoja)|**跨年手工示意**。借后期图层的主体轮廓，裁去东北部分，向河西和高昌补画走廊。无 645 年精确边界，未细分羁縻、附属或争夺地。上游 700 年文件中相应区域标为 Sui Empire，未采用。|
|北宋，1000|[world_1000](https://github.com/aourednik/historical-basemaps/blob/master/geojson/world_1000.geojson) · Song Empire|只展示北宋主体，不绘辽等并立政权。|
|元，1300|[world_1300](https://github.com/aourednik/historical-basemaps/blob/master/geojson/world_1300.geojson) · Great Khanate|按该图层概括，不能将广义势力范围全部认定为直接治理区。|
|明，1500|[world_1500](https://github.com/aourednik/historical-basemaps/blob/master/geojson/world_1500.geojson) · Ming Chinese Empire|沿用上游对边地的处理，卫所及间接管辖范围存在不确定性。|
|清，1800|[world_1800](https://github.com/aourednik/historical-basemaps/blob/master/geojson/world_1800.geojson) · Qing Empire|未区分不同管辖方式。|
|现代，2010|[world_2010](https://github.com/aourednik/historical-basemaps/blob/master/geojson/world_2010.geojson) · China|取该文件最大陆块。仅作尺度对照，不表示当代完整国界、岛屿、海域或争议立场。|

`borders.js` 储存修改后的经纬度顶点。对各图层取最大面外环，简化容差约 0.055°，保留四位小数仅供计算。省略岛屿与内洞，海岸可能错位。朝代、都城和辅助地名由编者选取，坐标为近似位置。`core.js` 将各环按长江口、珠江口、渤海附近的对应点分为三段，按弧长重采样为 800 点，用 smoothstep 插值。动画会出现折叠、越海、虚构的中间形状和年代跨度很大的跳接，不能用于逐年复原。为容纳路线与大疆域，视野会自动调整，不宜从像素面积判断增减比例。

地形底图 `terrain.webp` 由 [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) 公有领域数据生成。使用 [SR_50M](https://naturalearth.s3.amazonaws.com/50m_raster/SR_50M.zip) 地形晕渲，叠加 [1:5000 万矢量](https://github.com/nvkelso/natural-earth-vector/tree/master/geojson) 的 ne_50m_land、ne_50m_lakes 和 ne_50m_rivers_lake_centerlines。经度缩放为纬度的 0.82 倍，等距圆柱近似显示，未还原古河道、海岸和湖泊。

## 行程依据

下列公开条目用于核对年代与主要地点。根据条目和传统地名人工选点，坐标取今地或区域的约略位置。连接线仅表达顺序，尤其海上转折点为绘图辅助。未按考古路线数字化，未给无依据的逐站年份。全部选点见 `core.js`。

|人物与链接|时段|展示范围与歧义|
|---|---|---|
|[张骞](https://en.wikipedia.org/wiki/Zhang_Qian)|前 138 至前 125|首使西域去程，罗布泊、大宛、大月氏、大夏等为区域代点。归年按该条目，另有前 126 年说。|
|[法显](https://en.wikipedia.org/wiki/Faxian)|399 至 412|后秦长安出发，经于阗、印度到狮子国，省略返程。地图跳到邻近的唐代节点，不代表后秦。|
|[玄奘](https://en.wikipedia.org/wiki/Xuanzang)|629 至 645|选取去程至那烂陀寺。出发年份另有 627 年说，645 年为归抵长安之年。|
|[鉴真](https://en.wikipedia.org/wiki/Jianzhen)|753 至 754|第六次东渡，鹿儿岛、奈良等地为概略标示。|
|[苏轼](https://en.wikipedia.org/wiki/Su_Shi)|1094 至 1100|贬居惠州、儋州两地的先后关系，未绘中途行程。|
|[郑和](https://en.wikipedia.org/wiki/Zheng_He) 与 [明代宝船航行](https://en.wikipedia.org/wiki/Ming_treasure_voyages)|1405 至 1407|首次下西洋去程节选，以古里为终点，未合并其余航次。|

玄奘人物图来自 Wikimedia Commons [Xuanzang w.jpg](https://commons.wikimedia.org/wiki/File:Xuanzang_w.jpg) 的 250 像素缩略图，页面标明公有领域，属于后世画像。其余人物用文字标识。

## 授权与文件

项目代码及修改后的历史图层按 GNU GPL v3 发布，见 [LICENSE](LICENSE) 与上游 [许可证](https://github.com/aourednik/historical-basemaps/blob/master/LICENSE)。公有领域素材保留原状态。源文件可直接编辑，页面不从外部加载依赖。图层修改与使用限制已列于上文。
