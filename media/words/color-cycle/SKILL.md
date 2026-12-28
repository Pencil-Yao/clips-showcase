---
name: color-cycle
description: solgrid.ai 动效短片《配色循环》：同一个词在品牌三色之间一拍一换，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# color-cycle - 配色循环

solgrid.ai 动效短片《配色循环》：同一个词在品牌三色之间一拍一换，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/color-cycle.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 48 帧 / 2.00 s
- `assets/color-cycle.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `colorCycle`：按 `colors` 列表循环换色，每换一次带一点缩放呼吸。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      4,
{
        shots: [
          { at: 0.3, style: "colorCycle", text: "MAKE ANY", size: 260, wdth: 104, color: "accent", colors: ["accent", "hot", "paper"], every: 0.5, fx: "none", echo: false },
        ],
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `shots` | `[ { at: 0.3, style: "colorCycle", text: "MAKE …` | |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/color-cycle.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 67 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
