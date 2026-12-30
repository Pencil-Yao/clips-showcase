---
name: array-sort
description: solgrid.ai 动效短片《数组排序》：八个城市的数值各就各位，元素沿弧线搬到排序后的位置，最大值那一格用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# array-sort - 数组排序

solgrid.ai 动效短片《数组排序》：八个城市的数值各就各位，元素沿弧线搬到排序后的位置，最大值那一格用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/array-sort.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/array-sort.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `arraySort`：原数组在上、结果在下，每个元素沿弧线搬到它在升序里的位置，最大的那个元素是黄绿。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "arraySort",
        title: "数组排序",
        sub: "sort(values) · 8 个城市 · 示意数据",
        left: "原数组",
        right: "排序后",
        items: [["杭州",42],["北京",78],["广州",56],["成都",91],["武汉",33],["西安",67],["南京",25],["上海",48]],
        cam: { from: 1.0, to: 1.05 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"arraySort",` |
| `title` | `"数组排序",` |
| `sub` | `"sort(values) · 8 个城市 · 示意数据",` |
| `left` | `"原数组",` |
| `right` | `"排序后",` |
| `items` | `[["杭州",42],["北京",78],["广州",56],["成都",91],["武汉"…` |
| `cam` | `{ from: 1.0, to: 1.05 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/array-sort.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
