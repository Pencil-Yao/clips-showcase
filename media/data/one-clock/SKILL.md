---
name: one-clock
description: solgrid.ai 动效短片《同一时钟》：三个时区的表盘时针分针各不相同，秒针却同时指着同一处，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# one-clock - 同一时钟

solgrid.ai 动效短片《同一时钟》：三个时区的表盘时针分针各不相同，秒针却同时指着同一处，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/one-clock.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/one-clock.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `oneClock`：三个表盘的时针分针各自带阻尼落到当地时刻，只有秒针是同步的——黄绿的一根，三处一致。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "oneClock",
        title: "同一时钟",
        sub: "三个时区 · 秒针指着同一处 · 示意数据",
        zones: [["北京","UTC+8 · 14:20",14,20],["伦敦","UTC+0 · 06:20",6,20],["纽约","UTC-5 · 01:20",1,20]],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"oneClock",` |
| `title` | `"同一时钟",` |
| `sub` | `"三个时区 · 秒针指着同一处 · 示意数据",` |
| `zones` | `[["北京","UTC+8 · 14:20",14,20],["伦敦","UTC+0 · 0…` |
| `cam` | `{ from: 1.0, to: 1.03 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/one-clock.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 123 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
