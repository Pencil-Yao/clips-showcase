---
name: multi-line
description: solgrid.ai 动效短片《多序列折线》：四条产品线的月活依次画出，终点最高的那条用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# multi-line - 多序列折线

solgrid.ai 动效短片《多序列折线》：四条产品线的月活依次画出，终点最高的那条用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/multi-line.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/multi-line.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `multiLine`：四条折线依次从左往右画，终点值与系列名排在右边，最后领先的那条用黄绿。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "multiLine",
        title: "四条产品线月活",
        sub: "万人 · 示意数据",
        series: [["Pro",[38,42,45,51,49,58,64]],["Team",[22,25,29,34,38,45,52]],["API",[61,58,60,57,55,58,62]],["Studio",[12,15,19,24,30,37,45]]],
        xLabels: ["1月","2月","3月","4月","5月","6月","7月"],
        cam: { from: 1.05, to: 1.0 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"multiLine",` |
| `title` | `"四条产品线月活",` |
| `sub` | `"万人 · 示意数据",` |
| `series` | `[["Pro",[38,42,45,51,49,58,64]],["Team",[22,25…` |
| `xLabels` | `["1月","2月","3月","4月","5月","6月","7月"],` |
| `cam` | `{ from: 1.05, to: 1.0 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/multi-line.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 123 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
