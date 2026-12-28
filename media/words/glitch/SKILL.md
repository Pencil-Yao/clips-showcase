---
name: glitch
description: solgrid.ai 动效短片《RGB 撕裂》：glitch 通道错位特效，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# glitch - RGB 撕裂

solgrid.ai 动效短片《RGB 撕裂》：glitch 通道错位特效，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/glitch.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 42 帧 / 1.75 s
- `assets/glitch.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

`glitch: 1.2` 在该拍触发一次撕裂：每个字母随机错位、字被拆成红蓝两层，同时画面闪一下反相，0.2 秒后复原。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      3.5,
{
        shots: [
          { at: 0.4, style: "slam", text: "CONNECT", size: 230, color: "accent", fx: "beat", echo: false, tumble: false, from: 1, big: true, glitch: 1.2 },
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
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/glitch.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 52 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
