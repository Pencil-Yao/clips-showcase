---
name: pivot-hop
description: solgrid.ai 动效短片《透视跳格》：行列字段先落位，汇总格再一个一个数上去，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# pivot-hop - 透视跳格

solgrid.ai 动效短片《透视跳格》：行列字段先落位，汇总格再一个一个数上去，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/pivot-hop.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/pivot-hop.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `pivotHop`：列字段的胶囊先落到表头，行字段落到左侧，交叉格最后把值数上去——这是透视表自己长出来的过程。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "pivotHop",
        title: "透视跳格",
        sub: "季度 × 区域 · 汇总成一张透视表 · 示意数据",
        rowField: "季度",
        colField: "区域",
        valField: "营收",
        rows: ["Q1","Q2","Q3","Q4"],
        cols: ["华东","华北","华南"],
        values: [[128,96,74],[142,88,81],[135,104,69],[151,92,77]],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"pivotHop",` |
| `title` | `"透视跳格",` |
| `sub` | `"季度 × 区域 · 汇总成一张透视表 · 示意数据",` |
| `rowField` | `"季度",` |
| `colField` | `"区域",` |
| `valField` | `"营收",` |
| `rows` | `["Q1","Q2","Q3","Q4"],` |
| `cols` | `["华东","华北","华南"],` |
| `values` | `[[128,96,74],[142,88,81],[135,104,69],[151,92,…` |
| `cam` | `{ from: 1.0, to: 1.03 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/pivot-hop.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
