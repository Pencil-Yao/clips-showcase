---
name: stagger-wave
description: solgrid.ai 动效短片《中间向两端》：字从中间开始落位，向两端扩散，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# stagger-wave - 中间向两端

solgrid.ai 动效短片《中间向两端》：字从中间开始落位，向两端扩散，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/stagger-wave.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 42 帧 / 1.75 s
- `assets/stagger-wave.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `staggerWave`：每个字的落地延迟是它到词中心的距离，落位时带回正旋转。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      3.5,
{
        shots: [
          { at: 0.3, style: "staggerWave", text: "CONNECT", size: 250, wdth: 104, color: "accent", step: 0.16, fx: "beat", echo: false },
        ],
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `shots` | `[ { at: 0.3, style: "staggerWave", text: "CONN…` | |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/stagger-wave.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 60 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
