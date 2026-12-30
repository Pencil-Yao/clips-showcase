---
name: style-slam
description: solgrid.ai 品牌动效短片《巨字砸落》：Words 块 slam 样式的巨字带翻滚与残影行，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# style-slam - 巨字砸落

`slam` 样式：**超大字从上方砸落，字母翻滚进场，画面上下有滚动的残影行。**

## 成片

- `assets/style-slam.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 54 帧 / 2.25 s
- `assets/style-slam.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

残影行是同字号的描边副本，以不同速度上下滚动（`echo`）；`tumble: false` 可以关掉字母翻滚，`echo: false` 可以关掉残影行。

字号用 `size` 控制，落字时会顶一下镜头（`bump`）并震动（`shake`）。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      4.5,
{        shots: [
          { at: 0.5, style: "slam", text: "COPY A PROMPT", size: 300, fx: "hit", echo: false, big: true },
        ],
      }
    ],
```

### 可调参数

| `style` | `slam` | 巨字砸落 |
| `size` | `300` | 字号（px） |
| `fx` | `hit` | 闪光 + 震动 |
| `echo` | 默认开 | `false` 关掉残影行 |
| `tumble` | 默认开 | `false` 关掉字母翻滚 |
| `from` | `1.3` | 落字前的起始缩放 |

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/style-slam.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 123 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
