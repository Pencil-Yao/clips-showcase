---
name: focus-sweep
description: solgrid.ai 动效短片《光带扫读》：一条带尾迹的光带在文档上往复扫五趟，文档全程静止，只有光在读它，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# focus-sweep - 光带扫读

solgrid.ai 动效短片《光带扫读》：一条带尾迹的光带在文档上往复扫五趟，文档全程静止，只有光在读它，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/focus-sweep.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 108 帧 / 4.50 s
- `assets/focus-sweep.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `focusSweep`：光带位置是时间的纯函数，拖尾长度跟瞬时速度走；行被光芯扫过就变亮，文档自己不动。

## 实现（这一段就是 `spec.js`）

```js
[
      Focus,
      0,
      9,
{
        style: "focusSweep",
        title: "光带扫读",
        sub: "光带往复扫过全文 · 文档全程静止 · 示意数据",
        passes: 5,
        sweepEnd: 3.9,
        heads: ["Shot", "Recipe", "Cue", "Frames"],
        rows: [
          ["Cold open", "Text mask", "0:00", "96 f"],
          ["Hero reveal", "Spotlight", "0:03", "120 f"],
          ["Feature tour", "Graze tour", "0:07", "150 f"],
          ["Data beat", "Riso hit", "0:12", "120 f"],
          ["Workbench", "Crash zoom", "0:16", "90 f"],
          ["Gallery pass", "Flyover", "0:19", "144 f"],
          ["Logo sting", "Brand snap", "0:24", "108 f"]
        ],
        cam: { from: 1.0, to: 1.02 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"focusSweep",` |
| `title` | `"光带扫读",` |
| `sub` | `"光带往复扫过全文 · 文档全程静止 · 示意数据",` |
| `passes` | `5,` |
| `sweepEnd` | `3.9,` |
| `heads` | `["Shot", "Recipe", "Cue", "Frames"],` |
| `rows` | `[ ["Cold open", "Text mask", "0:00", "96 f"], …` |
| `cam` | `{ from: 1.0, to: 1.02 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/focus-sweep.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
