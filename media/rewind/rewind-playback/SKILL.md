---
name: rewind-playback
description: solgrid.ai 动效短片《倒放自己》：Rewind 块的嵌套倒放，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# rewind-playback - 倒放自己

solgrid.ai 动效短片《倒放自己》：Rewind 块的嵌套倒放，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/rewind-playback.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 60 帧 / 2.50 s
- `assets/rewind-playback.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

在倾斜的播放窗口里倒放一部**自己的短片**（写进 `spec.js` 的固定 10 幕开场，41.5 拍），落在第一帧时窗口铺满全屏。嵌套片不依赖母版，母版定格后这一段照旧。

## 实现（这一段就是 `spec.js`）

```js
[
      Rewind,
      0,
      5,
{
        label: "PLAYBACK",
        inner: { /* the nested film: 10 scenes / 41.5 beats, in full in spec.js */ },
      },
    ],
```

> `inner` 里是这一段在窗口里倒着播的固定短片：10 幕 / 41.5 拍 = 20.75 s，写在 `spec.js` 里，不依赖母版。

### 可调参数

| 参数 | 当前值 |
|---|---|
| `label` | `"PLAYBACK",` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/rewind-playback.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 100 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
