---
name: slope-pair
description: solgrid.ai 动效短片《斜率对比》：两个年份的四个区域连成斜率线，唯一上升的那条用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# slope-pair - 斜率对比

solgrid.ai 动效短片《斜率对比》：两个年份的四个区域连成斜率线，唯一上升的那条用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/slope-pair.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 54 帧 / 2.25 s
- `assets/slope-pair.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `slopePair`：左点先落，线再从左向右画出，右点最后落位；`cats` 里每一项是 [名称, 左值, 右值]。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      4.5,
{
        style: "slopePair",
        title: "四大区域营收",
        sub: "亿元 · 示意数据",
        left: "2024",
        right: "2025",
        cats: [["华东",48,62],["华北",66,54],["华南",39,35],["西部",22,18]],
        cam: { from: 1.06, to: 1.0 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"slopePair",` |
| `title` | `"四大区域营收",` |
| `sub` | `"亿元 · 示意数据",` |
| `left` | `"2024",` |
| `right` | `"2025",` |
| `cats` | `[["华东",48,62],["华北",66,54],["华南",39,35],["西部",…` |
| `cam` | `{ from: 1.06, to: 1.0 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/slope-pair.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 100 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
