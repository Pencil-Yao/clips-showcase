---
name: stacked-area
description: solgrid.ai 动效短片《构成对比》：四条业务线的收入堆成面积，最大的一块用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# stacked-area - 构成对比

solgrid.ai 动效短片《构成对比》：四条业务线的收入堆成面积，最大的一块用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/stacked-area.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/stacked-area.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `stackedArea`：各系列按月堆叠成面积图，从左往右展开，总量最大的那层用黄绿。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "stackedArea",
        title: "收入构成",
        sub: "万元 · 示意数据",
        unit: " 万",
        series: [["订阅",[32,38,44,51,58,66]],["服务",[18,21,25,27,31,34]],["广告",[22,20,23,26,28,31]],["硬件",[14,16,17,19,21,24]]],
        xLabels: ["1月","2月","3月","4月","5月","6月"],
        cam: { from: 1.06, to: 1.0 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"stackedArea",` |
| `title` | `"收入构成",` |
| `sub` | `"万元 · 示意数据",` |
| `unit` | `" 万",` |
| `series` | `[["订阅",[32,38,44,51,58,66]],["服务",[18,21,25,27…` |
| `xLabels` | `["1月","2月","3月","4月","5月","6月"],` |
| `cam` | `{ from: 1.06, to: 1.0 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/stacked-area.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 123 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
