---
name: counters-frames
description: solgrid.ai 动效短片《帧数滚轮》：Counters 块的单计数器版本，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# counters-frames - 帧数滚轮

solgrid.ai 动效短片《帧数滚轮》：Counters 块的单计数器版本，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/counters-frames.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 43 帧 / 1.79 s
- `assets/counters-frames.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

只保留帧数一个滚轮，末位数字定格约 0.5 s。`{frames}` 是真实数据，由引擎从这部影片自己统计——单独渲染这一段时它显示的是这一段自己的帧数（43），母版里显示的是整片帧数（3529）。

## 实现（这一段就是 `spec.js`）

```js
[
      Counters,
      0,
      3.6,
{
        title: "film / film.js",
        counters: [
          ["{frames}", "FRAMES"],
        ],
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `title` | `"film / film.js",` | |
| `counters` | `[ ["{frames}", "FRAMES"], ],` | |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/counters-frames.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 42 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
