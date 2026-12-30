---
name: neon-triple-marquee
description: solgrid.ai 动效短片《三行霓虹跑马灯》：三行对向霓虹跑马灯 recap，三行按 1/3 相位轮流点亮，结尾逐行断电，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# neon-triple-marquee - 三行霓虹跑马灯

solgrid.ai 动效短片《三行霓虹跑马灯》：三行对向霓虹跑马灯 recap，三行按 1/3 相位轮流点亮，结尾逐行断电，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/neon-triple-marquee.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 120 帧 / 5.00 s
- `assets/neon-triple-marquee.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `neonMarquee`：砖墙斜拍一面，三行空心霓虹灯管巨字反向匀速横滚；相位每三分之一段换一行点亮——亮的那行是黄绿，结尾三行依次断电，只剩砖墙。

## 实现（这一段就是 `spec.js`）

```js
[
      Transition,
      0,
      10,
{
        style: "neonMarquee",
        rows: [
          "MAKE ANY DESIGN POSSIBLE  ·  ",
          "SHIP THE VIDEO  ·  ",
          "ONE PROMPT AWAY  ·  "
        ],
        cam: { from: 1.0, to: 1.02 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"neonMarquee",` |
| `rows` | `[ "MAKE ANY DESIGN POSSIBLE · ", "SHIP THE VID…` |
| `cam` | `{ from: 1.0, to: 1.02 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/neon-triple-marquee.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
