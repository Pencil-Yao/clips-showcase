---
name: bump-chart
description: solgrid.ai 动效短片《排名变化》：四条线在名次之间穿来穿去，最后拿到第一的那条用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# bump-chart - 排名变化

solgrid.ai 动效短片《排名变化》：四条线在名次之间穿来穿去，最后拿到第一的那条用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/bump-chart.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/bump-chart.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `bumpChart`：名次在纵轴上，横轴是周次；换名次时两条线交叉，线上带一个随时间移动的点。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "bumpChart",
        title: "品牌声量排名",
        sub: "按周 · 示意数据",
        items: [["甲",[3,2,1,2,1,1]],["乙",[1,1,2,1,2,3]],["丙",[2,3,2,3,3,2]],["丁",[4,4,3,4,4,4]]],
        xLabels: ["W1","W2","W3","W4","W5","W6"],
        cam: { from: 1.0, to: 1.05 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"bumpChart",` |
| `title` | `"品牌声量排名",` |
| `sub` | `"按周 · 示意数据",` |
| `items` | `[["甲",[3,2,1,2,1,1]],["乙",[1,1,2,1,2,3]],["丙",…` |
| `xLabels` | `["W1","W2","W3","W4","W5","W6"],` |
| `cam` | `{ from: 1.0, to: 1.05 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/bump-chart.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 100 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
