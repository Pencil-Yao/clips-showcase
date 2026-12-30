---
name: mosaic-reframe
description: solgrid.ai 动效短片《瓦片重排》：十二张瓦片在规则网格、feature mosaic 与对角瀑布串之间连续变形，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# mosaic-reframe - 瓦片重排

solgrid.ai 动效短片《瓦片重排》：十二张瓦片在规则网格、feature mosaic 与对角瀑布串之间连续变形，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/mosaic-reframe.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 84 帧 / 3.50 s
- `assets/mosaic-reframe.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `mosaicReframe`：瓦片的位置与宽高各自插值，逐片微错峰；feature 那一格在 mosaic 排版里被黄绿标出来。

## 实现（这一段就是 `spec.js`）

```js
[
      Swap,
      0,
      7,
{
        style: "mosaicReframe",
        cam: { from: 1.0, to: 1.04 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"mosaicReframe",` |
| `cam` | `{ from: 1.0, to: 1.04 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/mosaic-reframe.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 123 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
