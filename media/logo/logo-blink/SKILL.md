---
name: logo-blink
description: solgrid.ai 动效短片《标记闪烁》：Logo 块的定时脉冲与扫光，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# logo-blink - 标记闪烁

solgrid.ai 动效短片《标记闪烁》：Logo 块的定时脉冲与扫光，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/logo-blink.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/logo-blink.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

同一套装配，加上 l1–l3 每两秒闪一次（`blink`）直到片尾，末尾一道扫光。

## 实现（这一段就是 `spec.js`）

```js
[
      Logo,
      0,
      6,
{
        mark: ["l7", "l6", "l5", "l4", "l7", "l0", "l1", "l2", "l3"],
        word: ["s0", "s1", "s2", "s3", "s4", "s5", "s6"],
        reveal: [
          ["l7", 0.5, "rise", 0.35],
          ["l6", 0.875, "rise", 0.35],
          ["l5", 1.25, "rise", 0.35],
          ["l4", 2.2, "flash", 0.2],
          ["l0", 3, "flash", 0.2],
          ["l1", 3.25, "flash", 0.2],
          ["l2", 3.25, "flash", 0.2],
          ["l3", 3.25, "flash", 0.2],
        ],
        blink: { ids: ["l1", "l2", "l3"], from: 3.25, every: 2, dur: 0.25 },
        hitAt: 0.125,
        wordAt: 4,
        wordDur: 0.65,
        taglineAt: 5.75,
        smallAt: 6.25,
        sheenAt: 6.5,
        sheenDur: 0.8,
        tagline: [
          ["Make Any ", [242, 241, 234]],
          ["Design Possible", [223, 255, 0]],
        ],
        small: "MADE WITH DeepSeek Flash V4",
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `mark` | `["l7", "l6", "l5", "l4", "l7", "l0", "l1", "l2…` | |
| `word` | `["s0", "s1", "s2", "s3", "s4", "s5", "s6"],` | |
| `reveal` | `[ ["l7", 0.5, "rise", 0.35], ["l6", 0.875, "ri…` | |
| `blink` | `{ ids: ["l1", "l2", "l3"], from: 3.25, every: …` | |
| `hitAt` | `0.125,` | |
| `wordAt` | `4,` | |
| `wordDur` | `0.65,` | |
| `taglineAt` | `5.75,` | |
| `smallAt` | `6.25,` | |
| `sheenAt` | `6.5,` | |
| `sheenDur` | `0.8,` | |
| `tagline` | `[ ["Make Any ", [242, 241, 234]], ["Design Pos…` | |
| `small` | `"MADE WITH DeepSeek Flash V4",` | |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/logo-blink.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 52 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
