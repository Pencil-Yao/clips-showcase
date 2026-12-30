---
name: focus-bracket
description: solgrid.ai 动效短片《逐块锁定》：扫描线匀速下移，越过哪块区块，四角取景框就弹簧收拢对准并贴出标签，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# focus-bracket - 逐块锁定

solgrid.ai 动效短片《逐块锁定》：扫描线匀速下移，越过哪块区块，四角取景框就弹簧收拢对准并贴出标签，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/focus-bracket.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 96 帧 / 4.00 s
- `assets/focus-bracket.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `focusBracket`：扫描线走过哪块区块的下缘，那块的取景框就从外扩处弹簧收拢过去（过冲一次），随后标签逐字打出。

## 实现（这一段就是 `spec.js`）

```js
[
      Focus,
      0,
      8,
{
        style: "focusBracket",
        title: "逐块锁定",
        sub: "扫描线越过哪块，哪块就被框住并打标签 · 示意数据",
        scanStart: 0.4,
        scanEnd: 3.5,
        blocks: [
          { x: 132, y: 300, w: 400, h: 88, head: "LOGO", detail: "Brand mark" },
          { x: 1360, y: 300, w: 380, h: 88, head: "NAV", detail: "5 items" },
          { x: 132, y: 452, w: 740, h: 232, head: "H1", detail: "Grotesk 850" },
          { x: 1000, y: 452, w: 680, h: 232, head: "HERO", detail: "Sample film" },
          { x: 132, y: 748, w: 420, h: 96, head: "CTA", detail: "Accent button" },
          { x: 600, y: 748, w: 260, h: 96, head: "PALETTE", detail: "4 swatches" }
        ],
        cam: { from: 1.0, to: 1.02 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"focusBracket",` |
| `title` | `"逐块锁定",` |
| `sub` | `"扫描线越过哪块，哪块就被框住并打标签 · 示意数据",` |
| `scanStart` | `0.4,` |
| `scanEnd` | `3.5,` |
| `blocks` | `[ { x: 132, y: 300, w: 400, h: 88, head: "LOGO…` |
| `cam` | `{ from: 1.0, to: 1.02 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/focus-bracket.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
