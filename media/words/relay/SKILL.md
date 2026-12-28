---
name: relay
description: solgrid.ai 动效短片《词与词交接》：同一个词三次交棒，每一次换一次颜色，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# relay - 词与词交接

solgrid.ai 动效短片《词与词交接》：同一个词三次交棒，每一次换一次颜色，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/relay.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/relay.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

Words 场景级新选项 `handoff`：后一段进场时，前一段的字逐个向上抽离，两段在同一位置交接。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      6,
{
        handoff: true,
        shots: [
          { at: 0.3, style: "slam", text: "CUT", size: 420, color: "paper", fx: "hit", echo: false, tumble: false, from: 1 },
          { at: 1.6, style: "slam", text: "CUT", size: 420, color: "accent", fx: "beat", echo: false, tumble: false, from: 1 },
          { at: 2.9, style: "slam", text: "CUT", size: 420, color: "paper", fx: "punch", echo: false, tumble: false, from: 1 },
        ],
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `handoff` | `true,` | |
| `shots` | `[ { at: 0.3, style: "slam", text: "CUT", size:…` | |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/relay.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 60 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
