---
name: slice-drop
description: solgrid.ai 动效短片《切片砸落》：一个词被切成七条横带，逐条砸回原位再撕一下，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# slice-drop - 切片砸落

solgrid.ai 动效短片《切片砸落》：一个词被切成七条横带，逐条砸回原位再撕一下，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/slice-drop.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 48 帧 / 2.00 s
- `assets/slice-drop.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `sliceDrop`：复用 core.js 的 `slices()` 把词切成横带，每带错峰下落，落定后横向撕裂一次。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      4,
{
        shots: [
          { at: 0.3, style: "sliceDrop", text: "GLITCH", size: 290, wdth: 105, color: "paper", bands: 7, fx: "hit", echo: false },
        ],
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `shots` | `[ { at: 0.3, style: "sliceDrop", text: "GLITCH…` | |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/slice-drop.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 60 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
