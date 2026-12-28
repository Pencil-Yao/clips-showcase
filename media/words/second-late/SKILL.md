---
name: second-late
description: solgrid.ai 动效短片《大字晚 1.5 拍》：stack 的延迟对照段，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# second-late - 大字晚 1.5 拍

solgrid.ai 动效短片《大字晚 1.5 拍》：stack 的延迟对照段，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/second-late.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 54 帧 / 2.25 s
- `assets/second-late.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

`second` 控制 stack 第二元素（大字）晚几拍落下，默认 0.5 拍，这里放到 1.5 拍。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      4.5,
{
        shots: [
          { at: 0.4, style: "stack", text: ["60 SECONDS", "CLEAR IDEAS"], ground: "paper", color: "ink", second: 1.5, fx: "beat" },
        ],
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `shots` | `[ { at: 0.4, style: "stack", text: ["60 SECOND…` | |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/second-late.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 67 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
