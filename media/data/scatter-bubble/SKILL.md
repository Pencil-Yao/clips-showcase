---
name: scatter-bubble
description: solgrid.ai 动效短片《散点气泡》：十个样本各自落点，气泡大小是第三个量纲，最高的那一个用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# scatter-bubble - 散点气泡

solgrid.ai 动效短片《散点气泡》：十个样本各自落点，气泡大小是第三个量纲，最高的那一个用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/scatter-bubble.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/scatter-bubble.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `scatterBubble`：横纵两个量纲定位置，`items` 的第三个数定气泡大小；点带涟漪落下，最后一个（复购率最高）用黄绿。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "scatterBubble",
        title: "散点气泡",
        sub: "两个量纲的关系 · 气泡大小是第三个量纲 · 示意数据",
        xLabel: "客单价（元）",
        yLabel: "复购率",
        items: [["杭州",82,61,26],["北京",64,74,20],["上海",93,86,32],["广州",45,49,15],["成都",57,38,17],["深圳",86,69,23],["武汉",49,66,14],["西安",38,29,12],["南京",72,55,19],["重庆",33,17,11]],
        cam: { from: 1.0, to: 1.04 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"scatterBubble",` |
| `title` | `"散点气泡",` |
| `sub` | `"两个量纲的关系 · 气泡大小是第三个量纲 · 示意数据",` |
| `xLabel` | `"客单价（元）",` |
| `yLabel` | `"复购率",` |
| `items` | `[["杭州",82,61,26],["北京",64,74,20],["上海",93,86,3…` |
| `cam` | `{ from: 1.0, to: 1.04 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/scatter-bubble.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 123 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
