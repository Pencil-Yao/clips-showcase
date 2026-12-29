# Clips Showcase

## 项目说明

把 `clips/` 里的 **91 段**动效短片做成一个网页展示工程：**每个特效单行展示**——左边是它的说明与参数表，右边是大窗口成片。

- 技术栈：React + Vite + TypeScript；顶部按**三个类别**浏览：`Words 文字动效`（54 段）、`Data 数据图表`（24 段）、`Combine 其他组合类`（13 段，其余 12 个场景块），每一类一次列出全部段落，工具栏可再按场景块筛选、可搜索。
- 网址带状态：`#words` / `#data` / `#combine`，直接分享链接就能落到对应的那一类。
- **站点根 = `clips/showcase/`**，页面一律用相对路径 `media/...`，所以本地静态服务与 GitHub Pages 项目站点共用同一份构建产物。
- `media/` 是对外提供的东西，约 **63 MB**：91 段成片用 **H.264 CRF 26 preset slow -tune ssim** 重编（规格不变：1920×1080 / 24 fps / H.264 Level 4.2 / yuv420p / bt709 / faststart，无音轨），视频合计 22.0 MB（源 517 MB，-96%）。
- 每一段都是**单独渲染**的（场景从 t=0 开始），不依赖母版整片；母版已定格为归档，不再渲染。
- 每段附上自己的**引擎页**，所以「实时引擎」开关和 `spec.js` / `SKILL.md` 链接在部署后依然可用；字体只存一份（`media/fonts/`）。
- 「实时引擎」把该段的引擎页嵌进来（同源 iframe），用 `window.__seek(t)` 驱动，看到的是引擎实时渲染的画面而非录好的 mp4。

## 目录

```
clips/showcase/
├── index.html  vite.config.ts  package.json  tsconfig*.json
├── src/                     应用源码（App / 组件 / 数据 / 样式）
├── media/                   ★ 可部署的媒体树（约 63 MB）
│   ├── fonts/                 引擎字体（一份，段目录共享）
│   ├── cases/                 案例片（Round 两段窗口里放的小尺寸副本，一份共用）
│   ├── contact-sheet.jpg      91 段总览图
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

## 跑起来

```bash
cd clips/showcase
npm install

npm run build && npm run preview   # http://127.0.0.1:5179/   （站点根 = showcase/）

# 开发：Vite 热更新（媒体与引擎页走 proxy 转到 5179）
npm run static                    # 终端 1：媒体 + 引擎页（5179）
npm run dev                       # 终端 2：http://127.0.0.1:5178/
```

重新生成内容（改了 `clips/` 之后）：

```bash
cd clips && bash clip_pipeline.sh 3         # 重建段 skill → 校验 → 逐段渲染 → 发布 → README
cd showcase && python3 scripts/build_media.py # 重建 media/（CRF 26 + tune ssim）
cd showcase && python3 scripts/build_data.py  # 重建 src/data/effects.ts
cd showcase && npm run build                  # 构建站点
```

> `src/data/effects.ts` 是生成的，不要手改。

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

同一 Wi-Fi 下的手机、平板、另一台电脑打开那个 `lan` 地址即可看到全部 91 段；视频边下边播（HTTP Range），不用等整段下载完。端口可用 `PORT=8080 npm run serve:daemon` 改。
