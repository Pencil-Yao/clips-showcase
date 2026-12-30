---
name: style-cut
description: solgrid.ai 品牌动效短片《四连硬切》：Words 块 cut 样式一拍一个硬切词，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# style-cut - 四连硬切

`cut` 样式：**一拍一个词，硬切，没有进出场动画。**四个词是站点的四个内容品类。

## 成片

- `assets/style-cut.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 60 帧 / 2.50 s
- `assets/style-cut.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

`cut` 是节奏点连切用的样式：字直接出现在画面上，靠 `rot`（倾斜）、`size`、`ground` 的变化制造节奏，用 `fx: "beat"`（只震不闪）就不会盖掉字形。

收尾用 `exit: { type: "flash" }` 闪白。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      5,
{        shots: [
          { at: 0.5, style: "cut", text: "VIDEO", color: "accent", size: 420, rot: -3, fx: "beat", echo: false },
          { at: 1.5, style: "cut", text: "IMAGE", ground: "paper", size: 420, rot: 3, fx: "beat", echo: false },
          { at: 2.5, style: "cut", text: "WEBSITE", size: 360, rot: -2, fx: "beat", echo: false },
          { at: 3.5, style: "cut", text: "AUDIO", color: "accent", size: 460, rot: 4, fx: "beat", echo: false },
        ],
        exit: { type: "flash", at: 4.5 },
      }
    ],
```

### 可调参数

| `style` | `cut` | 硬切词 |
| `shots[].at` | `0.5 / 1.5 / 2.5 / 3.5` | 一拍一个词 |
| `rot` | `-3 ~ 4` | 每词的倾斜角（度） |
| `ground` | 第二个词 `paper` | 浅底换节奏 |
| `exit` | `flash` @ 4.5 | 收尾闪白 |

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/style-cut.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
