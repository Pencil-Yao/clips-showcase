---
name: in-whipy
description: solgrid.ai 品牌动效短片《从上甩入》：shot 的 in: whipY 入口，竖向从上方甩进画面，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# in-whipy - 从上甩入

同一个 `in` 值连做五次，用来比较四种入口的差别。这一段是 `in: "whipY"`：**镜头竖甩，字从上往下扫进来。**

## 成片

- `assets/in-whipy.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 54 帧 / 2.25 s
- `assets/in-whipy.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

竖向甩镜的相机位移是 1150 px（横向是 1650 px），拖影因此是**竖条**而不是横带——这是四段里最容易被认出来的一帧。

甩镜在极值点会有一帧近黑（相机已移出画面），这是引擎「先甩出再甩回」的实现方式。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      4.5,
{        shots: [
          { at: 0.2, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "whipY", fx: "beat", echo: false, from: 1 },
          { at: 1, style: "cut", text: "SOLGRID", size: 300, color: "accent", in: "whipY", fx: "beat", echo: false, from: 1 },
          { at: 1.8, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "whipY", fx: "beat", echo: false, from: 1 },
          { at: 2.6, style: "cut", text: "SOLGRID", size: 300, color: "accent", in: "whipY", fx: "beat", echo: false, from: 1 },
          { at: 3.4, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "whipY", fx: "beat", echo: false, from: 1 },
        ],
      }
    ],
```

### 可调参数

| `in` | `whipY` | 竖向从上甩入 |
| `shots[].at` | 每 `0.8` 拍一个 | 甩镜间隔 0.4 s |
| `style` | `cut` | 字直接出现，不做翻滚 |
| `size` | `300` | 字号（px） |

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/in-whipy.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 100 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
