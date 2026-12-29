---
name: waffle
description: solgrid.ai 动效短片《百格占比》：十乘十的格子逐格填满，最后一格与右侧大数字用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# waffle - 百格占比

solgrid.ai 动效短片《百格占比》：十乘十的格子逐格填满，最后一格与右侧大数字用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/waffle.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/waffle.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `waffle`：100 格 = 100%，`pct` 决定填到第几格；强调色只给最后一格和右边那个大数字。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "waffle",
        title: "年度预算投放",
        sub: "每格 = 1% 预算 · 示意数据",
        pct: 63,
        unit: "%",
        numLabel: "已投放",
        note: "100 格 = 100% 计划预算",
        legA: "已投放",
        legB: "未投放",
        cam: { from: 1.12, to: 1.0 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"waffle",` |
| `title` | `"年度预算投放",` |
| `sub` | `"每格 = 1% 预算 · 示意数据",` |
| `pct` | `63,` |
| `unit` | `"%",` |
| `numLabel` | `"已投放",` |
| `note` | `"100 格 = 100% 计划预算",` |
| `legA` | `"已投放",` |
| `legB` | `"未投放",` |
| `cam` | `{ from: 1.12, to: 1.0 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/waffle.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 100 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
