---
name: sankey
description: solgrid.ai 动效短片《流向图》：三股来源流向两个去处，带子粗细就是量，最粗的那条用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# sankey - 流向图

solgrid.ai 动效短片《流向图》：三股来源流向两个去处，带子粗细就是量，最粗的那条用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/sankey.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/sankey.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `sankey`：左右两列节点按总量分配高度，`links` 决定每条带子的起止与粗细。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "sankey",
        title: "流向图",
        sub: "三股来源流向两个去处 · 示意数据",
        sources: [["官网",42],["应用商店",28],["伙伴渠道",30]],
        sinks: [["订阅",55],["服务",27],["硬件",18]],
        links: [[0,0,28],[0,1,9],[0,2,5],[1,0,20],[1,1,8],[2,0,7],[2,1,10],[2,2,13]],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"sankey",` |
| `title` | `"流向图",` |
| `sub` | `"三股来源流向两个去处 · 示意数据",` |
| `sources` | `[["官网",42],["应用商店",28],["伙伴渠道",30]],` |
| `sinks` | `[["订阅",55],["服务",27],["硬件",18]],` |
| `links` | `[[0,0,28],[0,1,9],[0,2,5],[1,0,20],[1,1,8],[2,…` |
| `cam` | `{ from: 1.0, to: 1.03 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/sankey.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
