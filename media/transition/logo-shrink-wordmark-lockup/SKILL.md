---
name: logo-shrink-wordmark-lockup
description: solgrid.ai 动效短片《收束成字标》：霓虹切口大环快速收束成中央实心小白 O，过冲刹车时换成品牌标志，字标字母逐个滑入完成 lockup，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# logo-shrink-wordmark-lockup - 收束成字标

solgrid.ai 动效短片《收束成字标》：霓虹切口大环快速收束成中央实心小白 O，过冲刹车时换成品牌标志，字标字母逐个滑入完成 lockup，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/logo-shrink-wordmark-lockup.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 108 帧 / 4.50 s
- `assets/logo-shrink-wordmark-lockup.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `logoLockup`：带缺口的霓虹大环一路收束、过冲再刹住，落成实心小圆；圆换成品牌标志后向左让位，字标字母从右侧逐个滑入，最后强调色标语收尾。

## 实现（这一段就是 `spec.js`）

```js
[
      Transition,
      0,
      9,
{
        style: "logoLockup",
        mark: "SOLGRID",
        tag: "Make Any Design Possible",
        cam: { from: 1.0, to: 1.03 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"logoLockup",` |
| `mark` | `"SOLGRID",` |
| `tag` | `"Make Any Design Possible",` |
| `cam` | `{ from: 1.0, to: 1.03 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/logo-shrink-wordmark-lockup.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
