---
name: wdth-ladder
description: solgrid.ai 动效短片《变宽轴阶梯》：同词三档字宽对照，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# wdth-ladder - 变宽轴阶梯

solgrid.ai 动效短片《变宽轴阶梯》：同词三档字宽对照，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/wdth-ladder.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 60 帧 / 2.50 s
- `assets/wdth-ladder.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

Archivo 是可变宽字体，`wdth` 从 62 到 125 连续可变——这一段是同一词的三个宽度。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      5,
{
        shots: [
          { at: 0.3, style: "slam", text: "SOLGRID", size: 230, wdth: 62, color: "accent", fx: "beat", echo: false, tumble: false, from: 1 },
          { at: 1.4, style: "slam", text: "SOLGRID", size: 230, wdth: 100, color: "accent", fx: "beat", echo: false, tumble: false, from: 1 },
          { at: 2.5, style: "slam", text: "SOLGRID", size: 230, wdth: 125, color: "accent", fx: "beat", echo: false, tumble: false, from: 1 },
        ],
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `shots` | `[ { at: 0.3, style: "slam", text: "SOLGRID", s…` | |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/wdth-ladder.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 42 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
