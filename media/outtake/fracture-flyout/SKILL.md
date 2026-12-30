---
name: fracture-flyout
description: solgrid.ai 动效短片《碎片飞散》：碎片先聚成一个形，再反向加速旋转飞出画面，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# fracture-flyout - 碎片飞散

solgrid.ai 动效短片《碎片飞散》：碎片先聚成一个形，再反向加速旋转飞出画面，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/fracture-flyout.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/fracture-flyout.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `fractureFlyout`：一百五十片碎片从画面外聚成一个环，停一拍后反向加速、边转边飞出画外；聚成时的那道黄绿轮廓标出它的形状。

## 实现（这一段就是 `spec.js`）

```js
[
      Outtake,
      0,
      6,
{
        style: "fractureFlyout",
        shards: 150,
        seed: 41,
        cam: { from: 1.04, to: 1.0 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"fractureFlyout",` |
| `shards` | `150,` |
| `seed` | `41,` |
| `cam` | `{ from: 1.04, to: 1.0 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/fracture-flyout.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 123 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
