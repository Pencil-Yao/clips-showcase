---
name: fly-through
description: solgrid.ai 动效短片《穿越字门》：Fly 块的相机穿越，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# fly-through - 穿越字门

solgrid.ai 动效短片《穿越字门》：Fly 块的相机穿越，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/fly-through.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 84 帧 / 3.50 s
- `assets/fly-through.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

挤出立体字嵌在倒角传送门里，相机带着侧倾滚转穿过去，落在最后一个词上绕飞。

## 实现（这一段就是 `spec.js`）

```js
[
      Fly,
      0,
      7,
{
        words: [
          ["CAMERA", "paper"],
          ["FLIES", "accent"],
          ["THROUGH", "paper"],
          ["THE TYPE.", "accent"],
        ],
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `words` | `[ ["CAMERA", "paper"], ["FLIES", "accent"], ["…` | |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/fly-through.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 60 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
