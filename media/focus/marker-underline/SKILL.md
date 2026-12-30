---
name: marker-underline
description: solgrid.ai 动效短片《一笔点睛》：大标题落定后，关键词下方一道马克笔下划线从左到右描出来，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# marker-underline - 一笔点睛

solgrid.ai 动效短片《一笔点睛》：大标题落定后，关键词下方一道马克笔下划线从左到右描出来，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/marker-underline.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 84 帧 / 3.50 s
- `assets/marker-underline.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `markerUnderline`：先量出每个词的真实字宽再落笔，笔迹两笔叠出粗细差别，随标题一起显影。

## 实现（这一段就是 `spec.js`）

```js
[
      Focus,
      0,
      7,
{
        style: "markerUnderline",
        title: "一笔点睛",
        sub: "关键词下方一道马克笔下划线 · 一笔，不抢标题的戏 · 示意数据",
        headline: "Make Any Design Possible",
        keyword: "Any",
        size: 112,
        cam: { from: 1.0, to: 1.03 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"markerUnderline",` |
| `title` | `"一笔点睛",` |
| `sub` | `"关键词下方一道马克笔下划线 · 一笔，不抢标题的戏 · 示意数据",` |
| `headline` | `"Make Any Design Possible",` |
| `keyword` | `"Any",` |
| `size` | `112,` |
| `cam` | `{ from: 1.0, to: 1.03 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/marker-underline.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
