---
name: flip
description: solgrid.ai 动效短片《中途换底色》：flip 中途翻底特效，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# flip - 中途换底色

solgrid.ai 动效短片《中途换底色》：flip 中途翻底特效，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/flip.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 48 帧 / 2.00 s
- `assets/flip.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

`flip: { at, ground, color }` 在镜头中途换底色并硬切加震动，`at` 是相对拍。这段翻成浅灰蓝底，字同时换成深黑，落在白底上依然清晰。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      4,
{
        shots: [
          { at: 0.4, style: "slam", text: "CONNECT", size: 210, color: "accent", fx: "beat", echo: false, tumble: false, from: 1, big: true, flip: { at: 1.5, ground: "paper", color: "ink" } },
        ],
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `shots` | `[ { at: 0.4, style: "slam", text: "CONNECT", s…` | |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/flip.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 42 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
