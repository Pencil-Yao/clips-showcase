---
name: slider-scrub
description: solgrid.ai 动效短片《前后拉杆》：一根黄绿分隔杆先猛甩再慢扫，杆过之处旧图变成新图，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# slider-scrub - 前后拉杆

solgrid.ai 动效短片《前后拉杆》：一根黄绿分隔杆先猛甩再慢扫，杆过之处旧图变成新图，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/slider-scrub.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 60 帧 / 2.50 s
- `assets/slider-scrub.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `sliderScrub`：同一套坐标画两遍，用两个裁切区夹出分隔杆左边（旧）与右边（新），杆先快后慢。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      5,
{
        style: "sliderScrub",
        title: "改版前后转化率",
        sub: "% · 示意数据",
        left: "改版前",
        right: "改版后",
        cats: ["首页","搜索","详情页","购物车","结算","复购"],
        before: [12,18,26,31,24,9],
        after: [19,22,34,38,33,15],
        cam: { from: 1.0, to: 1.02 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"sliderScrub",` |
| `title` | `"改版前后转化率",` |
| `sub` | `"% · 示意数据",` |
| `left` | `"改版前",` |
| `right` | `"改版后",` |
| `cats` | `["首页","搜索","详情页","购物车","结算","复购"],` |
| `before` | `[12,18,26,31,24,9],` |
| `after` | `[19,22,34,38,33,15],` |
| `cam` | `{ from: 1.0, to: 1.02 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/slider-scrub.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 100 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
