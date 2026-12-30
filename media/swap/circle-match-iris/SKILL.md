---
name: circle-match-iris
description: solgrid.ai 动效短片《光圈匹配》：光圈从页面里圆形元素的圆心炸开，新页的同一张圆图接在同一个圆上，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# circle-match-iris - 光圈匹配

solgrid.ai 动效短片《光圈匹配》：光圈从页面里圆形元素的圆心炸开，新页的同一张圆图接在同一个圆上，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/circle-match-iris.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/circle-match-iris.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `circleIris`：圆形图表给了这次转场一个语义锚点——光圈从它的圆心炸开，新页里同一张圆图接上，弧线从旧页扫到新页不中断。

## 实现（这一段就是 `spec.js`）

```js
[
      Swap,
      0,
      6,
{
        style: "circleIris",
        cam: { from: 1.0, to: 1.04 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"circleIris",` |
| `cam` | `{ from: 1.0, to: 1.04 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/circle-match-iris.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 123 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
