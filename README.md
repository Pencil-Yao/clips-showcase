# Clips Showcase

把 `clips/` 里的 42 段短片做成一个**网页展示工程**：**每个特效单行展示**，按场景块分组。

结构与交互仿照 `mouse_track/mouse-effects-lab`（React + Vite + TypeScript，hero + 分类导航 +
快捷跳转 + hash 高亮），区别是这里每行只放**一个特效**：左边是它的说明与参数表，右边是大窗口成片。

## 目录

```
clips/showcase/
├── index.html  vite.config.ts  package.json  tsconfig*.json
├── src/                     应用源码（App / 组件 / 数据 / 样式）
├── media/                   ★ 可部署的媒体树（下面详述）
│   ├── fonts/                 引擎字体（一份，段目录共享）
│   ├── contact-sheet.jpg      42 段总览图
│   └── <块>/<段名>/
│       ├── index.html spec.js blocks.js core.js compositor.js main.js log.svg
│       ├── references/blocks.md  SKILL.md
│       └── assets/<段名>.mp4  <段名>.jpg
├── scripts/
│   ├── build_data.py          生成 src/data/effects.ts
│   ├── build_media.py         生成 media/（重编码 + 拷贝引擎页）
│   ├── serve.mjs              静态服务（站点根 = showcase/）
│   ├── serve-daemon.sh        后台常驻
│   └── capture-rows.mjs       逐行截图
└── .github/workflows/deploy.yml   GitHub Pages 自动部署
```

## media/：可部署的媒体树

`media/` 是这个站点真正对外提供的东西，**约 28 MB**（原始 42 段是 321 MB）：

- 42 段成片用 **H.264 CRF 26 preset slow -tune ssim** 重编（规格不变：1920×1080 / 24 fps / H.264 Level 4.2 /
  yuv420p / bt709 / faststart），总体积 **320.2 MB → 12.4 MB（-96%）**；
  逐段实测 SSIM **0.975 – 0.995**、平均 **0.983**，2 倍放大对比下边缘仅轻微软化。
  `-tune ssim` 让 x264 把码率优先给保结构的地方：同 CRF 下比默认 tune 小 33% 且画质更好。
- 每段附上它自己的**引擎页**（`index.html` + 引擎 + `spec.js`），所以「实时引擎」开关和
  `spec.js` / `SKILL.md` 链接在部署后依然可用。
- 字体只存一份（`media/fonts/`），段里的 `index.html` 把字体路径改成 `../../fonts/`。

重新生成：

```bash
cd clips/showcase
python3 scripts/build_media.py       # 或 npm run media
```

## 跑起来

```bash
cd clips/showcase
npm install

npm run build && npm run preview   # http://127.0.0.1:5179/   （站点根 = showcase/）

# 开发：Vite 热更新（媒体走 proxy 转到 5179）
npm run static                    # 终端 1：媒体 + 引擎页（5179）
npm run dev                       # 终端 2：http://127.0.0.1:5178/
```

## 局域网访问

静态服务默认监听 `0.0.0.0`，同网段的设备直接用本机 IP 打开即可：

```bash
cd clips/showcase
npm run build          # 先构建（serve 依赖 dist/）
npm run serve:daemon   # 后台常驻，启动日志会打印局域网地址
npm run serve:stop     # 停止
```

启动后终端会打印：

```
clips static server
  root  .../clips/showcase
  local http://127.0.0.1:5179/
  lan   http://192.168.12.81:5179/
```

同一 Wi-Fi / 局域网内的手机、平板、另一台电脑访问那个 `lan` 地址即可看到全部 42 段；
视频是边下边播（HTTP Range），不用等整段下载完。端口可用 `PORT=8080 npm run serve:daemon` 改。

## 部署到 GitHub Pages

仓库已配置 `origin = git@github.com:Pencil-Yao/clips-showcase.git`，推 `master` 分支即触发
`.github/workflows/deploy.yml`：构建 → 把 `media/` 复制进 `dist/` → 上传 Pages 制品 → 发布。

首次需要你在仓库 **Settings → Pages → Build and deployment → Source** 选 **GitHub Actions**。

## 每行有什么

| 区域 | 内容 |
|---|---|
| 左 | 序号、块标签、标题、一句话说明、帧数 / 时长 / 拍数、`mp4` / `spec.js` / `SKILL.md` / 引擎页 直达，以及 `spec.js` 源码与参数表 |
| 右 | 大窗口成片循环播放（进视口才解码，离开即暂停），右下角可切换 **实时引擎** |

**实时引擎**模式会把该段自己的引擎页嵌进来（同源 iframe），并用 `window.__seek(t)` 驱动，
所以看到的是引擎实时渲染的画面，而不是录好的 mp4——和 lab 里每个效果都能实时跑是一个意思。

## 其他

- 顶部导航点击即跳到对应块（滚动时当前块会高亮）；工具栏的下拉可单独只看某一个块；
  `#<段名>` / `#cat-<块>` 可直达并高亮。
- 搜索框按名称 / 块 / 说明过滤。
- 配色取自工程根目录 `配色板.jpg`：深黑 `#0B0F14` / 浅灰蓝 `#F6F8FE` / 黄绿 `#C6FF3D`。

## 数据

`src/data/effects.ts` 是生成的，不要手改：

```bash
cd clips && python3 build_all.py        # 重建 42 个段 skill
cd showcase && python3 scripts/build_data.py
```

它从 `clips/layout.txt`（名字 / 块 / 拍 / 帧）、`clips/meta_new.py`（标题、说明、海报帧比例）
和每个段的 `spec.js`（场景参数与源码）生成。

## 截图

```bash
npm run capture        # 逐行截图到 out/<段名>.jpg + out/report.json
```

截图前会把每个视频停到该段的海报帧，所以每一行都是特效最清楚的那一帧。
