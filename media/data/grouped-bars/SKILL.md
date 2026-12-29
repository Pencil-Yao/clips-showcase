---
name: grouped-bars
description: solgrid.ai 动效短片《分组对比》：两周的订单量并排成柱，涨幅最大的那一根用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# grouped-bars - 分组对比

solgrid.ai 动效短片《分组对比》：两周的订单量并排成柱，涨幅最大的那一根用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/grouped-bars.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 66 帧 / 2.75 s
- `assets/grouped-bars.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `groupedBars`：每个品类两根柱（上周 / 本周），两根柱先后长出，最后涨幅最大的那根翻成黄绿并标出差值。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      5.5,
{
        style: "groupedBars",
        title: "各渠道订单量",
        sub: "上周 vs 本周 · 示意数据",
        unit: " 单",
        left: "上周",
        right: "本周",
        cats: [["自然",52,61],["付费",74,68],["社交",41,77],["邮件",33,29],["达人",58,66]],
        cam: { from: 1.0, to: 1.04 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"groupedBars",` |
| `title` | `"各渠道订单量",` |
| `sub` | `"上周 vs 本周 · 示意数据",` |
| `unit` | `" 单",` |
| `left` | `"上周",` |
| `right` | `"本周",` |
| `cats` | `[["自然",52,61],["付费",74,68],["社交",41,77],["邮件",…` |
| `cam` | `{ from: 1.0, to: 1.04 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/grouped-bars.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 100 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
