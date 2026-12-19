# 建模笔记

[返回项目首页](../README.md)

## 从脚本到离线页面

1. [build.mjs](../build.mjs) 调用九个分区的 JavaScript 建模函数，输出以 Z 轴为竖直方向的 Sculta-Pipe 指令。[Sculta](https://github.com/wrong-nebula/sculta) 0.4.7 在严格模式下分批处理这些指令，导出各分区的 GLB 和等轴测工作图。
2. 合并阶段读取九份 `.pipe` 文件，将 29,781 个构件和五尊独立石雕写入 `assets/full.glb`。GLB 使用 Y 轴向上。工作图 `assets/full.png` 只显示 Sculta 建模部分，石雕和实时效果可在交互页面中查看。
3. [mesh.mjs](../mesh.mjs) 合并几何并细化枝叶，[bake.mjs](../bake.mjs) 烘焙环境遮蔽。城市和石雕共用一份遮蔽数据，车站及两列车各有独立数据。
4. [texture-model.mjs](../texture-model.mjs) 向模型写入 UV、切线和内嵌纹理。[animation.mjs](../animation.mjs) 加入四只狮鹫并写入 48 秒的循环动画。最终的 `assets/stormwind.glb` 含 1,009,034 个基础三角面。
5. [pack.mjs](../pack.mjs) 将静态模型、遮蔽数据、法线贴图、狮徽和脚本嵌入 HTML。网页和 GLB 共用运动函数。昼夜光照、列车运行、反射、铁水流纹、火星和气泡由网页实时绘制。

修改单个分区时，可用 `node build.mjs harbor` 快速查看港口的工作图。单独执行 `node build.mjs full` 会读取磁盘上现有的九份分区指令。要同步更新烘焙数据、最终模型和离线页面，运行 `npm run build`。

### 材质与光照

[狮徽轮廓](../lion.mjs)同时生成页眉的 SVG 图标和蓝底金狮贴图。英雄谷正墙有两面宽 1.25 米的平底挂旗，两翼城墙各有两面宽 1.18 米的挂旗。旗面高宽比为 1.76，狮徽略高于旗面中心。按 `2` 选择「中卫」可以近看。王宫塔旗保留燕尾，飘动时狮徽跟着布面弯曲。网页和 GLB 共用[旗面贴图坐标](../flags.mjs)。单独修改狮徽轮廓后，依次运行 `node normals.mjs`、`node texture-model.mjs` 和 `node pack.mjs` 即可更新两种成品。

[normals.mjs](../normals.mjs) 生成砖墙、屋瓦两张 1024 × 1024 无缝贴图，以及一张 512 × 512 的整石贴图。RGB 通道存储 OpenGL 切线空间法线，Alpha 通道存储线性明暗变化。连续砖墙的平铺周期为 7.04 × 6.8 米，屋瓦为 4.32 × 3.68 米。单独建模的墙砖、拱石和地砖使用无砖缝的整石贴图，接缝由石块的间隙和倒角形成。

网页和 GLB 共用 [normal-maps.mjs](../normal-maps.mjs) 中的材质表和铺砖方向。墙面砖缝保持水平，长条形步道沿长边铺砖，按宽度排入整行砖。城门两侧各铺五排，外侧一排由垛墙覆盖。运行 `node inspect.mjs` 可核对两侧步道导出的 UV、切线和砖缝方向。

[light.mjs](../light.mjs) 控制昼夜变化、水面和后期效果。网页使用 4096 像素的定向光阴影贴图。一天持续 120 秒，水波倒影与水下光斑随时间变化。

[两座喷泉](../fountains.mjs)共用八角石池和薄片水帘。教堂广场的四只侧碗分接上池来水，贸易区的三层托盘交错溢流。网页与 GLB 共用水帘和水柱的形态键。网页还按落水方向绘制流纹，在接水处生成泡沫和向外扩散的涟漪。水流随空格键暂停和恢复。

## 城区与镜头

- **英雄谷**　从桥面看，前排左侧举锤、右侧托盔背剑，后排左侧斜持长杖、右侧托鹰垂弓。中卫背靠正墙，一手斜持断剑，一手持书。桥面尽头分出两条路，穿过外拱和转角庭院，从侧门入城。见 [gate.mjs](../gate.mjs)、[barbican.mjs](../barbican.mjs) 和 [gatehouse.mjs](../gatehouse.mjs)。
- **狮鹫台**　从主城门右塔向右隔一格带箭孔的城墙，两个石拱朝英雄谷敞开。木地板在中柱后方连成一片，靠城内的一面保留整道石墙。稻草散落在木板上。左侧小拱沿墙通向塔楼，只建出入口处的五级下行台阶和扶手。[通行检查](../passages.mjs)从两面检查洞深和后墙，并核对中柱后方的净空、地板和台阶高度。
- **狮鹫航线**　[四只狮鹫](../gryphon.mjs)共用一套关节结构，左右翼各分肩和腕两处转轴。[航班时刻与飞行动作](../gryphon-motion.mjs)由网页和 GLB 共用。每 48 秒有 4 次降落和 4 次起飞，每只在木台停留 7.5 至 9 秒。转身后狮鹫会降低身姿，放慢转头和摆尾的节奏。左侧从西面飞越石桥进场，向南离开。右侧从南面进场，向东离开。按 `2` 后可在「狮鹫台」和「航线」之间切换，飞行进度保持连续。运行 `node check-gryphons.mjs` 可按每秒 40 帧复核航线和拱口净空。
- **贸易区和旧城区**　银行背靠南城墙，与拍卖行隔街相对，旅店和商铺沿喷泉周边的道路布置。东侧石桥通往旧城区的指挥所、靶场和训练场。见 [trade.mjs](../trade.mjs) 和 [oldtown.mjs](../oldtown.mjs)。
- **要塞和教堂**　要塞位于东侧高地，正门向西南旋转 52°，两段阶梯通向城内。教堂广场设有喷泉、长椅和花坛。按 `3` 选择王宫塔旗，或按 `O` 选择兵营风旗。旗面和金边一起随风起伏，靠旗杆的一侧固定。见 [landmarks.mjs](../landmarks.mjs) 和 [flags.mjs](../flags.mjs)。
- **暴风港**　西北岸设有三座栈桥、起重机、灯塔和四艘双桅船。八面帆的上下缘固定，中部与两侧随风摆动。按 `6` 选择帆面与索具近景。见 [harbor.mjs](../harbor.mjs) 和 [surface-motion.mjs](../surface-motion.mjs)。
- **矮人区**　按 `D` 可以观察锻锤、齿轮传动和出铁槽。[熔炉](../furnace.mjs)正面用十一块拱石围住出铁口，铁栅沿拱顶排开。转到炉背能看到通往清灰门的检修梯和平台。车站、工坊、锻锤和吊架的齿轮都采用四根直辐条。车站的主轮每 8 秒转一圈，两侧小轮以 24 比 9 的齿数比反转。锻锤每 1.6 秒落下一次。机械、旗帜、帆面和鱼群的循环周期为 24 秒，铁水表面为 48 秒。见 [dwarves.mjs](../dwarves.mjs)、[forge-motion.mjs](../forge-motion.mjs) 和 [molten.mjs](../molten.mjs)。
- **矿道地铁**　按 `5` 看暴风城站。五只黄铜齿轮沿用[矮人区的四辐铸轮](../gears.mjs)，中间的进站门通向十级楼梯。按 `8` 进入海底隧道，再选水族馆观察四个水箱里的 20 条鱼。两条 80 米长的吊轨从西侧洞口穿过车站和海底段，直达东侧洞口。两端各有三道双孔钢架。两列三节吊轨车交错进出，在洞内逐渐隐去，每 30 秒循环一次。切换地铁镜头会重新定位列车，其他动画继续播放。剖面未建模铁炉堡城区与全线。见 [tram.mjs](../tram.mjs) 和 [fish-motion.mjs](../fish-motion.mjs)。

## 五尊石雕

[heroes.mjs](../heroes.mjs) 汇总人物和道具，[sculpt.mjs](../sculpt.mjs)、[visage.mjs](../visage.mjs) 和 [hair.mjs](../hair.mjs) 分别处理形体、五官和发束。五尊石雕由脚本建模，共 62,270 个三角面。参考模型仅用于核对轮廓、衣甲与姿态，未使用其中的顶点或贴图。

台座由城区单独生成。[gate.mjs](../gate.mjs) 按桥上的站位传入姓名和朝向，[plinth.mjs](../plinth.mjs) 沿十二边形砌筑错缝石块，将带有凸起英文姓名的铜牌嵌入面向桥面的整块石材。

头部姿态保存在 [visage.mjs](../visage.mjs) 的 `headPoses` 中。核对时先将导出模型的坐标转为石雕的局部坐标 `(y, -x, z)`，再根据左右成对的面部特征估计转向和侧倾，用眉眼、鼻尖和嘴唇的侧面轮廓估计俯仰。耳朵、发际线和胡须根部跟随头部旋转，石雕在桥上的整体朝向由 [heroes.mjs](../heroes.mjs) 单独控制。

| 人物 | 三角面 | 近景观察点 |
| --- | ---: | --- |
| 库德兰 | 9,726 | 举锤时的腰背曲线、锤形腰扣、外扩的裙甲与双腿站姿 |
| 达纳斯 | 9,850 | 两片胸甲、金边护颈、拱形护腹、托盔手势和背剑 |
| 卡德加 | 11,924 | 上翻的高领、收腰的长袍、袖口、杖尾与袍摆的间距 |
| 奥蕾莉亚 | 17,068 | 耳尖、绕过护肩的发束、后颈下方的披风折边、猎鹰与弓弦 |
| 图拉扬 | 13,702 | 胸甲上的卷纹、斜带、肩甲轮廓、断剑的斜断口和托书手 |

运行 `npm run statues` 可独立检查发片交叉、零件连接、索引、法线、三角面面积和台座贴合。完整构建还会逐字节核对独立文件与城市中石雕的顶点、法线和索引，并比对材质。发根和衣甲内衬允许有隐藏的嵌接，外观仍需结合近景判断。

在浏览器地址末尾加 `?view=grip` 可以直接查看握剑近景。要生成可放大的离线图册，请在项目根目录依次运行以下命令。截图脚本使用本机 Chrome，路径设置见[项目首页](../README.md)。

```sh
node portraits.mjs --export
node portraits.mjs --export --hands
node portraits.mjs --export --locks
node gallery.mjs
```

打开 `五英雄验收图.html`，每尊可查看四个全身角度、四个头部角度和八个双手特写。另有奥蕾莉亚的发束与肩甲近景。

## 复核与预览

运行 `node check-tram.mjs` 可复核地铁。脚本从合并模型读取两条顶轨的承重面。列车只沿 X 轴平移，因此将车体和固定构件投影到垂直于轨道的平面，就能检查整段行程的净空。检测允许车轮与轨面相切。

完整构建后运行 `node review.mjs`，生成 `复核报告.md`。脚本分别检查门窗、建筑交叠、地面接触、入口与桥面连通性、船帆间距和城门两侧路线。几何检测依赖采样间距，小于步长的细节可能漏检。当前两处桥头在直行约 1 米后净宽不足 0.48 米，需要转弯。具体坐标见报告。

[门窗检查](../check-facades.mjs)按实体网格测量窗框、局部遮挡和门板位置。西街和临水房屋按四面分组，窗台高度随石基和楼层调整。网页用每扇窗的局部坐标模拟天空反光和室内暖光，分格由实体窗棂形成。玻璃为不透明外观材质。修改房型或数量后，应核对检查脚本的构件尺寸和数量清单。

依次运行 `node pack.mjs --preview` 和 `node facade-views.mjs` 可生成 `建筑验收图.html`。图册按两个相反的斜角观察单体，保留原有顶点与环境遮蔽，临时隐藏相邻建筑。跨楼遮挡和门前空间仍需结合完整场景检查。

以下命令从离线页面截取日景、夜景和地铁视角，并生成两组四镜头预览和两座喷泉的并排近景。临时截图写入 `scratch/`，WebP 动画写入 `previews/`。

```sh
node pack.mjs --preview
node check.mjs scratch/day,15.85 scratch/night,22 scratch/rail,22,4
node preview.mjs
node preview.mjs --flags
node preview.mjs --fountains
```

## 参考资料

- 蓝底金狮的配色参考[暴风城旗帜](https://www.wowhead.com/item=45011/stormwind-banner)，狮首轮廓按项目提供的参考图绘制。
- 城市方位与线路参考[城市地图](https://wotlkdb.com/static/images/wow/maps/enus/original/1519.jpg)、[暴风港](https://warcraft.wiki.gg/wiki/Stormwind_Harbor)和[矿道地铁](https://warcraft.wiki.gg/wiki/Deeprun_Tram)。
- 英雄谷的人物站位与构图参考 [Dongming Yang 的画作](https://www.reddit.com/r/wow/comments/kxtkhk/stormwind_city_by_dongming_yang/)、[桥面截图](https://wow.zamimg.com/uploads/screenshots/normal/1102806-.jpg)和[英雄谷资料](https://warcraft.wiki.gg/wiki/Valley_of_Heroes)。
- 贸易区布局参考[暴风城导览](https://www.wowhead.com/guide/stormwind-city-important-locations)和[银行位置说明](https://warcraft.wiki.gg/wiki/List_of_bank_locations)。
