---
name: focus-pill
description: solgrid.ai 动效短片《焦点药丸》：药丸钉在中间不动，内容从它身上穿过，离中心越远越淡越小，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# focus-pill - 焦点药丸

solgrid.ai 动效短片《焦点药丸》：药丸钉在中间不动，内容从它身上穿过，离中心越远越淡越小，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/focus-pill.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 96 帧 / 4.00 s
- `assets/focus-pill.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `focusPill`：列表按拍上移一格，距离焦点越远透明度越低、字号越小、颜色越灰。

## 实现（这一段就是 `spec.js`）

```js
[
      Focus,
      0,
      8,
{
        style: "focusPill",
        title: "焦点药丸",
        sub: "药丸不动，内容从它身上穿过 · 离中心越远越淡 · 示意数据",
        cycle: 0.8,
        items: ["Overview", "Detail", "Settings", "History", "Export"],
        subs: ["总览", "细节", "设置", "历史", "导出"],
        cam: { from: 1.0, to: 1.02 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"focusPill",` |
| `title` | `"焦点药丸",` |
| `sub` | `"药丸不动，内容从它身上穿过 · 离中心越远越淡 · 示意数据",` |
| `cycle` | `0.8,` |
| `items` | `["Overview", "Detail", "Settings", "History", …` |
| `subs` | `["总览", "细节", "设置", "历史", "导出"],` |
| `cam` | `{ from: 1.0, to: 1.02 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/focus-pill.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
