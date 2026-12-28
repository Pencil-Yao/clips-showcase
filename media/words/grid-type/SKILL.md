---
name: grid-type
description: solgrid.ai 动效短片《栅格排版》：六个词排成三列两行，逐格点亮，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# grid-type - 栅格排版

solgrid.ai 动效短片《栅格排版》：六个词排成三列两行，逐格点亮，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/grid-type.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/grid-type.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `gridType`：按 `cols` 排格子，每隔 `step` 拍点亮一格，边框与字色一起变。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      6,
{
        shots: [
          { at: 0.3, style: "gridType", cells: ["BRING", "EVERY", "CREATIVE", "VISION", "TO", "LIFE"], cols: 3, cellW: 460, cellH: 190, size: 64, step: 0.26, fx: "none", echo: false },
        ],
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `shots` | `[ { at: 0.3, style: "gridType", cells: ["BRING…` | |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/grid-type.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 67 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
