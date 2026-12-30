---
name: bottom-push-stack-wipe
description: solgrid.ai 动效短片《底边上推》：新场景连底色从底边整屏上推，把旧场景物理顶出画外，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# bottom-push-stack-wipe - 底边上推

solgrid.ai 动效短片《底边上推》：新场景连底色从底边整屏上推，把旧场景物理顶出画外，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/bottom-push-stack-wipe.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 84 帧 / 3.50 s
- `assets/bottom-push-stack-wipe.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `bottomPush`：转场不做淡入淡出——新页带着自己的底色从底边整屏推入，旧页被顶着走；连推两章，每章内容钉在自己的坐标系里。

## 实现（这一段就是 `spec.js`）

```js
[
      Swap,
      0,
      7,
{
        style: "bottomPush",
        cam: { from: 1.0, to: 1.02 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"bottomPush",` |
| `cam` | `{ from: 1.0, to: 1.02 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/bottom-push-stack-wipe.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 123 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
