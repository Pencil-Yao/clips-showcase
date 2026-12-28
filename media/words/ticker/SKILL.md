---
name: ticker
description: solgrid.ai 动效短片《字幕条与滚轮》：底部字幕条滚动，上方数字牌滚轮定格，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# ticker - 字幕条与滚轮

solgrid.ai 动效短片《字幕条与滚轮》：底部字幕条滚动，上方数字牌滚轮定格，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/ticker.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 60 帧 / 2.50 s
- `assets/ticker.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `ticker`：底部跑马灯 + 上方 `reel` 数字滚轮，用 `spinReel` 转到目标数字。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      5,
{
        shots: [
          { at: 0.2, style: "ticker", text: "RENDERED IN CODE", number: "60", size: 120, wdth: 108, color: "paper", stripY: 760, speed: 380, spinAt: 0.25, spinDur: 1.1, spinStagger: 0.1, fx: "none", echo: false },
        ],
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `shots` | `[ { at: 0.2, style: "ticker", text: "RENDERED …` | |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/ticker.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 67 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
