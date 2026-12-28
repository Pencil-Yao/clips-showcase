---
name: progress-render
description: solgrid.ai 动效短片《渲染流水线》：Progress 块的渲染流程，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# progress-render - 渲染流水线

solgrid.ai 动效短片《渲染流水线》：Progress 块的渲染流程，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/progress-render.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 60 帧 / 2.50 s
- `assets/progress-render.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

第一行自我渲染（描边后被扫描线填满），第二行砸下，片帧从传送带上过渲染头——过之前只有轮廓。

## 实现（这一段就是 `spec.js`）

```js
[
      Progress,
      0,
      5,
{
        lines: ["RENDERED", "ON A LAPTOP."],
        label: "RENDER 4K 60 FPS",
        ground: "paper",
        cards: [
          ["EVERY", "bg", "paper"],
          ["FRAME", "accent", "ink"],
          ["FILM", "paper", "ink"],
          ["CODE.", "bg", "accent"],
        ],
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `lines` | `["RENDERED", "ON A LAPTOP."],` | |
| `label` | `"RENDER 4K 60 FPS",` | |
| `ground` | `"paper",` | |
| `cards` | `[ ["EVERY", "bg", "paper"], ["FRAME", "accent"…` | |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/progress-render.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 67 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
