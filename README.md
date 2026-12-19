# 暴风城 · Stormwind Diorama

一座用 JavaScript 建模、用 Three.js 渲染的交互式微缩城。城里的一天只有两分钟。你可以从英雄谷的石桥切换到暮色中的港口，再把镜头移到底座下方，看两列矿道地铁交会。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="previews/night.jpg">
  <img src="previews/day.jpg" alt="暴风城全景，城墙后是教堂与要塞，底座下方露出矿道地铁剖面">
</picture>

[日景](previews/day.jpg) · [夜景](previews/night.jpg) · [建模笔记与参考资料](docs/modeling.md)

## 本地运行

准备 **Node.js 22 或更高版本**、npm 和支持 WebGL 2 的浏览器。在终端执行以下命令。

```sh
git clone https://github.com/undownding/stormwind-diorama.git
cd stormwind-diorama
npm ci
npm run build
```

构建完成后，用 Chrome 或 Edge 打开根目录的 **`暴风城.html`**。模型、贴图和脚本都在这个文件里，复制到其他电脑也能离线打开，无需启动服务器。

仓库只保留源码和精选截图。首次运行需要完整构建。之后如果只改了界面、镜头或光照，运行 `npm run pack` 就能用已有模型重新打包。修改几何、贴图或烘焙逻辑后，请重新运行 `npm run build`。

## 游览

| 英雄谷 · `2` | 暴风港 · `6` |
| :---: | :---: |
| ![从石桥望向英雄谷和城门](previews/gateview.jpg) | ![暴风港的栈桥与帆船](previews/port.jpg) |
| **矿道地铁 · `5`** | **矮人区 · `D` → 熔炉与锻锤** |
| ![矿道地铁站与列车](previews/rail.jpg) | ![矮人区的锻造工坊](previews/forge.jpg) |

- **调整镜头**　左键拖动环绕，右键拖动平移，滚轮缩放。触屏可单指旋转、双指缩放。按 `1` 回到全景。
- **切换地点**　按 `3` 看暴风要塞，`4` 看圣光大教堂，`7` 俯视地标，`8` 进入海底隧道，`9` 前往贸易区，`O` 前往旧城区。部分地点可在顶部继续选择近景。
- **狮鹫台与航线**　按 `2` 进入英雄谷，选择「狮鹫台」近看四只狮鹫轮流落地、收翼和转身。每只在木台上停留 7.5 至 9 秒。选择「航线」可以看到它们从地图外飞越石桥和树林，沿不同方向进出两座拱口。
- **矿道地铁**　按 `5`，从顶部选择「进站门」或「西侧洞口」。按 `8` 可在「海底隧道」「水族馆」「东侧洞口」之间切换。
- **控制时间**　空格暂停或继续。拖动时间轴会暂停播放，太阳和月亮按钮分别跳到正午和 22:00。
- **隐藏界面**　按 `H` 切换，双击画面可恢复。右上角可开启自动环绕或全屏。

## 构建产物

| 文件 | 用途 |
| --- | --- |
| `暴风城.html` | 完整交互场景，含昼夜光照、水面反射、列车和粒子效果 |
| `assets/stormwind.glb` | 带法线贴图和 48 秒循环动画的城市模型，可用支持 glTF 动画和形态键的工具打开 |
| `assets/guardians.glb` | 英雄谷五尊石雕，保留在城市中的坐标，无外部贴图依赖 |
| `assets/full.glb` | 城市与石雕的静态几何，供环境遮蔽烘焙和网页打包使用 |

从 [build.mjs](build.mjs) 可以看到九个分区如何生成并合并。[app.mjs](app.mjs) 负责实时场景和交互，[pack.mjs](pack.mjs) 将资源嵌入 [frame.html](frame.html)。

## 检查与复核

| 命令 | 检查内容 |
| --- | --- |
| `npm run statues` | 独立生成并检查石雕的网格、连接和台座贴合情况，完整构建已包含此步骤 |
| `node inspect.mjs` | 构建后核对分区、贴图、顶点属性、喷泉水流、狮鹫航线和 273 条动画通道的循环端点 |
| `node check-gryphons.mjs` | 采样整段飞行，检查地图边界、航班间距、树木、石雕和拱口净空 |
| `node check-tram.mjs` | 检查两条顶轨是否贯通，以及两列车全程能否通过车站和两端洞口 |
| `node review.mjs` | 构建后检查建筑、门窗、地面、通行空间、港口和城门，写入本地 `复核报告.md` |
| `node check-facades.mjs` | 核对窗框、窗棂、门板、灯罩和玻璃外露情况，添加 `--json` 可查看逐件坐标和结果 |
| `node pack.mjs --preview` 后运行 `node facade-views.mjs` | 按建筑分组渲染日景和夜景，生成可离线浏览的 `建筑验收图.html` |
| `node verify.mjs` | 构建后用无头 Chrome 测试时间轴、镜头切换和窄屏布局 |

浏览器测试和截图脚本默认使用 Windows 上的 `C:/Program Files/Google/Chrome/Application/chrome.exe`。其他安装位置需调整相应脚本的 `executablePath`。生成石雕图册和动画预览的步骤见[建模笔记](docs/modeling.md)。

本项目是以《魔兽世界》暴风城为灵感的非官方作品。城区间距经过压缩，地铁展示暴风城站及一段海底隧道。
