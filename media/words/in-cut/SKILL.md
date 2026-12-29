---
name: in-cut
description: solgrid.ai 品牌动效短片《硬切进场》：shot 的 in: cut 入口，连续五次演示硬切换字，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# in-cut - 硬切进场

同一个 `in` 值连做五次，用来比较四种入口的差别。这一段是 `in: "cut"`：**硬切，没有拖影。**

## 成片

- `assets/in-cut.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 54 帧 / 2.25 s
- `assets/in-cut.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

`in` 是 shot 级的入场方式，取值 `cut` / `whipX` / `whipXr` / `whipY`。

一次甩镜只有 0.12 s（24 fps 下 3 帧），单镜头版本里四段看起来一模一样，所以每段用同一个 `in` 连甩五次（间隔 0.4 s），方向特征贯穿整段。

`in: "cut"` 的画面：字直接出现，没有拖影；三个甩镜段分别有横向左、横向右、竖向的拖影。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      4.5,
{        shots: [
          { at: 0.2, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "cut", fx: "beat", echo: false, from: 1 },
          { at: 1, style: "cut", text: "SOLGRID", size: 300, color: "accent", in: "cut", fx: "beat", echo: false, from: 1 },
          { at: 1.8, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "cut", fx: "beat", echo: false, from: 1 },
          { at: 2.6, style: "cut", text: "SOLGRID", size: 300, color: "accent", in: "cut", fx: "beat", echo: false, from: 1 },
          { at: 3.4, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "cut", fx: "beat", echo: false, from: 1 },
        ],
      }
    ],
```

### 可调参数

| `in` | `cut` | 硬切进场 |
| `shots[].at` | 每 `0.8` 拍一个 | 甩镜间隔 0.4 s |
| `style` | `cut` | 字直接出现，不做翻滚 |
| `size` | `300` | 字号（px） |
| `fx` | `beat` | 只震不闪 |

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/in-cut.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 100 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
