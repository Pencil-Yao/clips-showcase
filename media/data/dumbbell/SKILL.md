---
name: dumbbell
description: solgrid.ai 动效短片《起止对比》：每个品类一根哑铃，左端是上季度、右端是本季度，提升最大的那根用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# dumbbell - 起止对比

solgrid.ai 动效短片《起止对比》：每个品类一根哑铃，左端是上季度、右端是本季度，提升最大的那根用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/dumbbell.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 66 帧 / 2.75 s
- `assets/dumbbell.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `dumbbell`：起点空心圈 → 连接线画出 → 终点实心点落下，按提升幅度排序，最大的一根用黄绿。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      5.5,
{
        style: "dumbbell",
        title: "客单价提升幅度",
        sub: "元 · 示意数据",
        unit: " 元",
        left: "上季度",
        right: "本季度",
        cats: [["餐饮",128,186],["服饰",96,131],["数码",312,398],["家居",74,89],["美妆",55,102]],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"dumbbell",` |
| `title` | `"客单价提升幅度",` |
| `sub` | `"元 · 示意数据",` |
| `unit` | `" 元",` |
| `left` | `"上季度",` |
| `right` | `"本季度",` |
| `cats` | `[["餐饮",128,186],["服饰",96,131],["数码",312,398],[…` |
| `cam` | `{ from: 1.0, to: 1.03 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/dumbbell.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
