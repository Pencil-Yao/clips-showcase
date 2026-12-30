---
name: spotlight-reveal
description: solgrid.ai 动效短片《聚光显影》：一束光从画面角落匀速扩张，压在页面上的一层薄纱随光退去，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# spotlight-reveal - 聚光显影

solgrid.ai 动效短片《聚光显影》：一束光从画面角落匀速扩张，压在页面上的一层薄纱随光退去，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/spotlight-reveal.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 96 帧 / 4.00 s
- `assets/spotlight-reveal.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `spotlightReveal`：光圈半径是时间的函数，页面从暗处被点亮；黄绿的光边是这一段唯一被强调的东西。

## 实现（这一段就是 `spec.js`）

```js
[
      Focus,
      0,
      8,
{
        style: "spotlightReveal",
        title: "聚光显影",
        sub: "一束光从角落匀速扩张 · 页面从暗处被点亮 · 示意数据",
        origin: [0.12, 0.86],
        revealEnd: 3.3,
        blocks: [
          [132, 300, 460, 150, "PROJECT", "Film A"],
          [628, 300, 460, 150, "PROJECT", "Film B"],
          [1124, 300, 664, 150, "PROJECT", "Film C"],
          [132, 486, 460, 150, "STYLE", "Grain"],
          [628, 486, 460, 150, "STYLE", "Riso"],
          [1124, 486, 664, 150, "STYLE", "Hologram"],
          [132, 672, 1656, 120, "NOTE", "one clip, one effect"]
        ],
        cam: { from: 1.0, to: 1.02 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"spotlightReveal",` |
| `title` | `"聚光显影",` |
| `sub` | `"一束光从角落匀速扩张 · 页面从暗处被点亮 · 示意数据",` |
| `origin` | `[0.12, 0.86],` |
| `revealEnd` | `3.3,` |
| `blocks` | `[ [132, 300, 460, 150, "PROJECT", "Film A"], […` |
| `cam` | `{ from: 1.0, to: 1.02 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/spotlight-reveal.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
