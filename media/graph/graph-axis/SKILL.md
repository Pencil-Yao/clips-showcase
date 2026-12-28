---
name: graph-axis
description: solgrid.ai 动效短片《关键帧曲线》：Graph 块的曲线与关键帧，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# graph-axis - 关键帧曲线

solgrid.ai 动效短片《关键帧曲线》：Graph 块的曲线与关键帧，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/graph-axis.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 42 帧 / 1.75 s
- `assets/graph-axis.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

两颗彗星从关机点画出坐标轴，相机骑着画曲线的彗星走，关键帧弹出，数字带着回声环落下。

## 实现（这一段就是 `spec.js`）

```js
[
      Graph,
      0,
      3.5,
{
        label: "KEYFRAMES",
        ticks: (i) => i * 4 + "f",
        number: false,
        portal: false,
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `label` | `"KEYFRAMES",` | |
| `ticks` | `(i) => i * 4 + "f",` | |
| `number` | `false,` | |
| `portal` | `false,` | |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/graph-axis.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 67 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
