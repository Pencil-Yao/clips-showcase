---
name: cell-heatmap
description: solgrid.ai 动效短片《条件格式铺色》：三十个单元格按数值从浅到深铺上墨色，最高的一格用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# cell-heatmap - 条件格式铺色

solgrid.ai 动效短片《条件格式铺色》：三十个单元格按数值从浅到深铺上墨色，最高的一格用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/cell-heatmap.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/cell-heatmap.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `cellHeatmap`：每一格按自己的数值混出深浅，铺色沿对角线一格一格漫过去，最后最高的那一格翻成黄绿。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "cellHeatmap",
        title: "条件格式铺色",
        sub: "5 行 × 6 列 · 值越大铺色越深 · 示意数据",
        cols: ["一月","二月","三月","四月","五月","六月"],
        rows: ["华东","华北","华南","西部","东北"],
        values: [[42,68,55,81,73,90],[35,52,47,63,58,71],[48,77,69,58,84,66],[29,44,38,51,47,55],[22,37,31,43,39,48]],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"cellHeatmap",` |
| `title` | `"条件格式铺色",` |
| `sub` | `"5 行 × 6 列 · 值越大铺色越深 · 示意数据",` |
| `cols` | `["一月","二月","三月","四月","五月","六月"],` |
| `rows` | `["华东","华北","华南","西部","东北"],` |
| `values` | `[[42,68,55,81,73,90],[35,52,47,63,58,71],[48,7…` |
| `cam` | `{ from: 1.0, to: 1.03 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/cell-heatmap.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
