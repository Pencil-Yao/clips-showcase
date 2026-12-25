---
name: round-collapse
description: solgrid.ai 动效短片《轨道塌缩》：Round 块的收尾塌缩，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# round-collapse - 轨道塌缩

solgrid.ai 动效短片《轨道塌缩》：Round 块的收尾塌缩，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/round-collapse.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 60 帧 / 2.50 s
- `assets/round-collapse.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

同一套环轨，`exit: { type: "collapse" }` 在最后两拍把整环和字标吸进中心。

## 实现（这一段就是 `spec.js`）

```js
[
      Round,
      0,
      5,
{
        text: "SOLGRID",
        speed: 10,
        radiusX: 760,
        radiusY: 400,
        cardWidth: 360,
        exit: { type: "collapse", beats: 2 },
        clips: [
          "web/skills/cases/clips/case-02.mp4",
          "web/skills/cases/clips/case-03.mp4",
          "web/skills/cases/clips/case-06.mp4",
          "web/skills/cases/clips/case-07.mp4",
          "web/skills/cases/clips/case-08.mp4",
          "web/skills/cases/clips/case-11.mp4",
          "web/skills/cases/clips/case-12.mp4",
          "web/skills/cases/clips/case-13.mp4",
          "web/skills/cases/clips/case-14.mp4",
          "web/skills/cases/clips/case-18.mp4",
          "web/skills/cases/clips/case-19.mp4",
          "web/skills/cases/clips/case-20.mp4",
          "web/skills/cases/clips/case-24.mp4",
          "web/skills/cases/clips/case-25.mp4",
        ],
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `text` | `"SOLGRID",` | |
| `speed` | `10,` | |
| `radiusX` | `760,` | |
| `radiusY` | `400,` | |
| `cardWidth` | `360,` | |
| `exit` | `{ type: "collapse", beats: 2 },` | |
| `clips` | `[ "web/skills/cases/clips/case-02.mp4", "web/s…` | |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/round-collapse.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 42 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
