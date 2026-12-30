---
name: ui-strip-away-outro
description: solgrid.ai 动效短片《界面蒸发交棒》：整个编辑器 UI 从外围到中心层层错峰蒸发，只剩发布按钮滑到屏心放大，再淡出交棒字标，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# ui-strip-away-outro - 界面蒸发交棒

solgrid.ai 动效短片《界面蒸发交棒》：整个编辑器 UI 从外围到中心层层错峰蒸发，只剩发布按钮滑到屏心放大，再淡出交棒字标，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/ui-strip-away-outro.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 120 帧 / 5.00 s
- `assets/ui-strip-away-outro.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `uiStripAway`：光标点中 Publish 之后，窗口、侧栏、画布、属性栏、工具栏按由外向内的次序错峰蒸发；黄绿的发布按钮独占画面、滑到屏心放大，再淡出把舞台交给字标。

## 实现（这一段就是 `spec.js`）

```js
[
      Transition,
      0,
      10,
{
        style: "uiStripAway",
        mark: "SOLGRID",
        sub: "Make Any Design Possible",
        cam: { from: 1.0, to: 1.02 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"uiStripAway",` |
| `mark` | `"SOLGRID",` |
| `sub` | `"Make Any Design Possible",` |
| `cam` | `{ from: 1.0, to: 1.02 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/ui-strip-away-outro.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
