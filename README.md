# Clips Showcase

把 `clips/` 里的 61 段短片做成一个**网页展示工程**：**每个特效单行展示**，按场景块分组。

快捷跳转 + hash 高亮），区别是这里每行只放**一个特效**：左边是它的说明，中间是成片，
快捷跳转 + hash 高亮），区别是这里每行只放**一个特效**：左边是它的说明，中间是成片，
右边是生成它的 `spec.js` 与参数表。

## 跑起来

```bash
cd clips/showcase
npm install

# 生产预览：静态服务把整个 clips/ 树作为站点根，媒体与引擎页都能访问
npm run build
npm run preview        # http://127.0.0.1:5179/showcase/

# 开发：Vite 热更新（媒体与引擎页通过 proxy 转到上面的静态服务）
npm run static         # 终端 1：只提供媒体与引擎页（5179）
npm run dev            # 终端 2：http://127.0.0.1:5178/showcase/
```

`npm run static` 与 `npm run preview` 用的是同一个 `scripts/serve.mjs`，区别只在于后者同时
托管构建产物 `dist/`。站点根是 `clips/`，所以这些地址都能直接访问：

```
/showcase/                                  展示页
/<块>/<段名>/assets/<段名>.mp4               成片
/<块>/<段名>/assets/<段名>.jpg               海报帧
/<块>/<段名>/index.html                     该段的引擎页（就是渲染成片的那个页面）
/<块>/<段名>/spec.js                        该段的实现代码
/master/out/video_1080_full.mp4             母版整片
/master/out/contact-sheet.jpg              总览图
```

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
cd clips && python3 build_all.py        # 重建 61 个段 skill
cd showcase && python3 scripts/build_data.py
```

它从 `clips/layout.txt`（名字 / 块 / 拍 / 帧）、`clips/meta_new.py`（标题、说明、海报帧比例）
和每个段的 `spec.js`（场景参数与源码）生成。

## 截图

```bash
npm run capture        # 逐行截图到 out/<段名>.jpg + out/report.json
```

截图前会把每个视频停到该段的海报帧，所以每一行都是特效最清楚的那一帧。
