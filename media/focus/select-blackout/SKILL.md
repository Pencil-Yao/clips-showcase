---
name: select-blackout
description: solgrid.ai 动效短片《一选反黑》：选中的那一个底色变墨黑、文字变白，其余淡到 18% 但位置锁死，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# select-blackout - 一选反黑

solgrid.ai 动效短片《一选反黑》：选中的那一个底色变墨黑、文字变白，其余淡到 18% 但位置锁死，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/select-blackout.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 96 帧 / 4.00 s
- `assets/select-blackout.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `selectBlackout`：反黑用线性 5 帧故意不缓动，其余项只降不透明度、不挪位置——这是"选择"与"退场"的区别。

## 实现（这一段就是 `spec.js`）

```js
[
      Focus,
      0,
      8,
{
        style: "selectBlackout",
        title: "一选反黑",
        sub: "选中的那一个反黑，其余淡到 18% 但位置锁死 · 示意数据",
        pick: 1,
        price: "$19",
        oldPrice: "$24",
        items: [
          ["Annual billing", 380],
          ["Monthly billing", 400],
          ["Two-year commit", 520],
          ["Student", 300],
          ["Nonprofit rate", 360]
        ],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"selectBlackout",` |
| `title` | `"一选反黑",` |
| `sub` | `"选中的那一个反黑，其余淡到 18% 但位置锁死 · 示意数据",` |
| `pick` | `1,` |
| `price` | `"$19",` |
| `oldPrice` | `"$24",` |
| `items` | `[ ["Annual billing", 380], ["Monthly billing",…` |
| `cam` | `{ from: 1.0, to: 1.03 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/select-blackout.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
