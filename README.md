# 星光圣诞树 · 星愿入水

基于 [DYillion/christmas-tree](https://github.com/DYillion/christmas-tree/tree/beb0404057b1f053f85fc12b08584a196cfa7fba) 的 Cloudflare Pages 版。打开 index.html，轻触礼盒即可观看。默认插画、备用八音盒与开场动画都内置在页面中。

![树顶的星星和飘雪中的圣诞树](docs/tree.jpg)

<p align="center">
  <img src="docs/lake.jpg" width="49%" alt="星光点水时的涟漪和倒影">
  <img src="docs/gallery.jpg" width="49%" alt="环绕树身的星空相册">
</p>

## GitHub Pages 在线演示

仓库里已经生成了两个可以直接发布的页面，无需安装软件或配置密钥。解压后可以先双击 [演示首页](docs/index.html)，再点击左上角的「相册打包工具」。

1. 把解压后的内容放到 GitHub 仓库根目录，确认能直接看到 docs/index.html 和 docs/album-maker.html。
2. 打开仓库 **Settings → Pages**，在 **Build and deployment** 选择 **Deploy from a branch**。
3. 选择 **main**（或实际上传的分支）和 **/docs**，点击 **Save**。首次发布完成后，点击 **Visit site**。

| 功能 | 项目站点地址示例 |
| --- | --- |
| [拆礼盒、看完整动画] | (https://duki-web.github.io/Star-Wish/) |
| 跳过开场，直接看树 | [https://USERNAME.github.io/REPO](https://duki-web.github.io/Star-Wish/?grown) |
| 在线打包和预览相册 | [https://USERNAME.github.io/REPO](https://duki-web.github.io/Star-Wish/album-maker.html) |

将 USERNAME 和 REPO 换成你的用户名和仓库名。页面间使用相对路径，改仓库名也能跳转。GitHub 项目首页的 About 可填写自己的演示网址。

选好照片后，点「预览我的相册」检查礼盒、歌名和相册，再点「返回编辑」继续调整。照片在浏览器内处理，刷新或关闭工具会丢失草稿。预览时音乐仍会请求在线音源，摄像头手势请在演示首页或正式部署后体验。确认分享后再下载 ZIP。下载的部署包不含打包工具入口。

GitHub 演示只使用默认插画。不要将私人相册放进 docs 或上传到公开仓库。修改源码后运行 npm run build，将更新的 docs 和根目录的 album-maker.html 一并提交。只更新演示与工具可以运行 npm run album。

## 快速开始

| 想做什么 | 操作 | 得到什么 |
| --- | --- | --- |
| 直接体验 | 打开 [index.html](index.html) | 星星点水、绕树登顶和默认插画 |
| 带照片分享 | 下载仓库并解压，双击 [album-maker.html](album-maker.html) | 含自定义相册的 christmas-tree-album.zip |
| 从源码打包 | 安装 Node.js 24，双击 package.bat 或运行 `npm run package` | christmas-tree-pages.zip，含 public-photos 里的公开图片 |
| 用 GitHub 自动部署 | 连接仓库，构建命令 `npm run build`，输出目录 `dist` | 随代码更新的网站 |

**上传 GitHub 时**，将源码包解压，把里面的文件和目录放到仓库根目录。首页应直接看到 `index.html`、`package.json` 和 `README.md`。保留 `.gitignore` 和 `.gitattributes`。网页手动上传时，检查是否误选个人照片、带名字的贺卡、部署 ZIP 或本地配置。

### 源码导航

- `index.html` 包含页面、动画、相册、手势控制和音乐播放器。默认收礼人为「亲爱的你」。
- `album.template.html` 是离线工具界面。`make-album.mjs` 将站点、插图和 `zip.mjs` 打包进单文件 `album-maker.html`。
- `build.mjs` 生成网站和照片清单。`pack.mjs` 使用同一份 ZIP 实现，将构建结果打包。
- `build.test.mjs` 测试清单、打包、照片限制和页面脚本。`docs/` 存放预览图和打包工具插图。
- `_headers`、`404.html` 和 `wrangler.toml` 用于 Cloudflare Pages。`server.py` 和 `start.bat` 仅用于本地预览。

修改源文件后运行 `npm run build`，将重新生成的 `album-maker.html` 一起提交。已下载的旧工具或部署包不会自动更新。

## 在线背景音乐

页面加载时尝试有声循环播放指定的在线音乐。若浏览器限制自动播放，轻触礼盒或左下角的播放按钮即可启动。手动暂停后，打开礼盒不会重新开启音乐。可选择本地音频，点击「恢复默认」回到在线音乐。

基础部署包、相册工具新生成的 ZIP 与下载的 HTML 贺卡均引用同一条链接。音乐需要网络，访客浏览器直接向 music.zr.wiki 请求音频。链接加载出错时可用备用八音盒，点击「重试在线音乐」切回。默认显示「圣诞星-周杰伦」。修改 index.html 里 id="trackTitle" 的文字可以改歌名，实际播放地址由 streamURL 决定。换曲时请使用可公开播放的 HTTPS 音频链接，运行 `npm run build`。仓库不含歌曲文件。已有公开相册请用新版工具重新打包，原照片也可以从旧 ZIP 的 gallery 文件夹选取。

## 选一次照片，以后自动显示

**想分享给朋友，用相册打包工具。** 在电脑上双击 album-maker.html，用 Chrome 或 Edge 打开即可，无需安装软件。工具已经包含星星开场、音乐和圣诞树页面。

1. 点「选择照片」或拖入图片，最多 120 张。检查预览，点 × 可移除误选的照片。可填写收礼人、显示歌名和每张照片的说明。说明支持颜文字、双引号和反斜杠，留空自动编号。工具会生成 photos.json，无需手动转义。修改显示歌名不会更换音源。
2. 确认照片可以公开后，勾选提示并点击「下载 Pages 部署包」。工具在本机生成 christmas-tree-album.zip，不会自行上传。请保留原照片。
3. 在原 Cloudflare Pages 直接上传项目中创建新的生产部署，上传生成的 **christmas-tree-album.zip**。不用解压。不要上传打包工具、源码 ZIP 或无照片的基础包。
4. 将正式网址发给朋友。可先用另一个浏览器验证，进入「相册」后会看到「网站公开」。更换相册时，重新选择整套照片打包部署。若要让正式网址恢复为无公开照片版本，可重新部署基础包。

![离线打包工具界面](docs/maker.jpg)

工具将图片转为长边最多 960 像素的静态 JPEG，并用编号替代原文件名，不带原始 EXIF 信息。任何能访问网站的人都可看到并下载这些副本。请先检查画面和收礼人名字是否适合公开。旧部署或他人保存的副本可能继续存在。

**只想自己看，用网站里的「相册」添加。** 每次最多导入 120 张，等提示「本机已保存」后再关闭。再次用同一设备、浏览器用户和相同网址打开，已保存的照片会自动恢复。使用正式域名，部署预览域名和自定义域名各有独立存储。无痕窗口关闭、清除网站数据或浏览器回收空间可能导致照片丢失。标记「仅本次」的照片不会保存。旧版单批超过 36 张时未写入的照片需要重新选择一次。

网站只保存缩小副本，不上传手选照片。点击「清空本机照片」不会影响公开相册或原文件。若同一张照片既装入了部署包又存在本机，会显示两份。请先确认已保留原图，再移除多余的本机副本。独立 HTML 贺卡使用默认插画，分享固定相册请发送网站链接。

## 开场动画

祝福语和收礼人的名字从礼盒升起，笔画化作金色光点，聚成一颗星。星星在湖面点水三次，随后绕着正在生长的圣诞树飞行两圈多，停在树顶。正常播放时，从开盒到树顶约 11.3 秒。

湖面会映出月光、星星与远岸。每次点水时，浪沿向外翻起，水珠回落后泛起小涟漪。浏览器支持 WebGL 时，波峰和波谷会实时扭曲倒影。没有 WebGL 时自动使用 Canvas 2D 简化水面，保留三次弹跳和水花。

- 开场中出现“轻点跳过开场”后可点击画面跳过。网址加上 `?grown` 可直接看圣诞树。系统开启“减少动态效果”时会略过飞行动画。
- 点击右上角“定制祝福”，输入名字并选择“预览礼盒”即可重播。下载的 HTML 贺卡也包含动画，使用默认插画和音乐。
- 修改源码 index.html 中的 `data-recipient="亲爱的你"` 可更换所有访客看到的默认名字。保留原作者和许可声明。
- 若要调整动画，在 index.html 中搜索 `GIFT_END`（开盒到起飞）、`hits`（三次触水时刻）、`wishAt`（飞行轨迹）、`drawImpacts`（水花）、lakeFragment（湖面与倒影）、`drawCrown`（树顶闪光）。修改后重新构建部署包。

## Cloudflare Pages 直接上传

1. 进入 Cloudflare 控制台的 **Workers & Pages**，创建应用时从页面下方进入 **Pages**。若已经有直接上传项目，请进入该项目创建新部署。
2. 选择 **Drag and drop your files**，上传 **christmas-tree-pages.zip**，也可以上传本地构建生成的 **dist** 文件夹。源码包和预览视频不需要上传。
3. 确认部署后打开控制台提供的网址，直接访问首页即可从礼盒开始。

已有直接上传项目可以继续用 ZIP 更新。如需推送代码自动发布，另建 Git 集成项目。Git 集成项目不支持控制台拖放 ZIP。详见 [Cloudflare 直接上传说明](https://developers.cloudflare.com/pages/get-started/direct-upload/)。

## 用 GitHub 自动部署

将源码 ZIP 解压后的内容提交到仓库根目录，保留 .gitignore 文件。在 Pages 选择导入 Git 仓库，连接自己的仓库。若自定义项目名，同步修改 wrangler.toml 中的 name。

| 设置 | 内容 |
| --- | --- |
| 生产分支 | main 或实际生产分支 |
| 框架预设 | None |
| 构建命令 | `npm run build` |
| 输出目录 | `dist` |
| 根目录 | package.json 在仓库根目录时留空 |
| 环境变量 | 留空 |

## 通过源码构建公开相册

将允许公开的照片放在 `public-photos/` 顶层后重新构建。按文件名排序发布前 120 张图片，支持 JPG、JPEG、PNG、WebP、GIF、BMP 和 AVIF，每张不超过 25 MiB。原图和文件名将公开，请先检查照片和位置元数据。若要移除，删除对应图片并重新部署，注意旧部署和 Git 历史中可能仍有原图。

浏览器手动选择的照片和音乐不会上传。请留意相册中显示的本机保存状态。本机私有目录 `photos/` 仅供原版 Python 预览使用，Pages 构建不会复制。手势识别需要相机权限和网络，其他操作不需要摄像头。

## 本地验证与发布

修改网站源码后，可通过 npm run album 重新生成离线打包工具。工具只嵌入网页模板，不读取 public-photos/ 或 photos/。

建议使用 Node.js 24。构建和测试仅使用内置模块。首次启动预览或命令行发布时，npx 会联网下载 Wrangler。

~~~sh
npm test
npm run build
npm run dev
~~~

使用终端显示的预览地址，Ctrl+C 停止。构建会重建 dist 目录，修改请写入源文件。要预览公开相册，请使用 npm run dev。双击部署目录中的 index.html 时，浏览器以 file 协议打开，网站会跳过公开相册。若要预览本机私人照片，使用 python server.py 或 Windows 下的 start.bat。

如使用 Wrangler 发布，请先核对账户、项目名及生产分支。已有项目跳过第二条命令。

~~~sh
npx wrangler@4.174.0 login
npx wrangler@4.174.0 pages project create christmas-tree --production-branch main
npm run deploy -- --branch main
~~~

## 来源与许可

本项目保留原作 MIT 许可和作者署名。可选手势识别在运行时请求 MediaPipe 脚本、WASM 和模型，第三方服务与媒体保留各自的使用条款。原版说明仅供参考，当前版本的部署和相册行为以上文为准。

[原版玩法和功能](README.upstream.md) · [MIT © 2026 DYillion](LICENSE)
