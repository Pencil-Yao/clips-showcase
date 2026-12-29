---
name: stripes
description: solgrid.ai 动效短片《暖条纹带》：二十四年的数值先落成一条线，再一根根塌进色带拉成条纹，最热的那根用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# stripes - 暖条纹带

solgrid.ai 动效短片《暖条纹带》：二十四年的数值先落成一条线，再一根根塌进色带拉成条纹，最热的那根用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/stripes.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/stripes.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `stripes`：前半段点按值高低排开，后半段点塌向色带中心再拉满成条纹，条纹的墨色深浅就是值。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "stripes",
        title: "暖条纹带",
        sub: "24 年的夏季气温距平 · 示意数据",
        values: [-0.3,-0.2,-0.4,-0.1,0.0,0.1,-0.2,0.2,0.3,0.1,0.4,0.2,0.5,0.3,0.6,0.4,0.7,0.5,0.8,0.6,0.9,0.7,1.0,1.3],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"stripes",` |
| `title` | `"暖条纹带",` |
| `sub` | `"24 年的夏季气温距平 · 示意数据",` |
| `values` | `[-0.3,-0.2,-0.4,-0.1,0.0,0.1,-0.2,0.2,0.3,0.1,…` |
| `cam` | `{ from: 1.0, to: 1.03 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/stripes.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 100 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
