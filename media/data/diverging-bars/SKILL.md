---
name: diverging-bars
description: solgrid.ai 动效短片《涨跌对比》：中轴左右分别是跌和涨，正数向右、负数向左，最大的一根用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# diverging-bars - 涨跌对比

solgrid.ai 动效短片《涨跌对比》：中轴左右分别是跌和涨，正数向右、负数向左，最大的一根用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/diverging-bars.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 60 帧 / 2.50 s
- `assets/diverging-bars.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `diverging`：以中轴为基准的发散条形图，正负值分居两侧，数值标在条形外侧。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      5,
{
        style: "diverging",
        title: "各区域同比变化",
        sub: "% · 示意数据",
        unit: "%",
        cats: [["华东",18],["华北",-7],["华南",26],["西部",-14],["华中",4],["东北",-3]],
        cam: { from: 1.04, to: 1.0 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"diverging",` |
| `title` | `"各区域同比变化",` |
| `sub` | `"% · 示意数据",` |
| `unit` | `"%",` |
| `cats` | `[["华东",18],["华北",-7],["华南",26],["西部",-14],["华中…` |
| `cam` | `{ from: 1.04, to: 1.0 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/diverging-bars.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
