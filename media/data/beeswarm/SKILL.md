---
name: beeswarm
description: solgrid.ai 动效短片《蜂群分布》：三十一份样本沿一条轴铺开，值相近的点自动错开叠成蜂群，最密的一段用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# beeswarm - 蜂群分布

solgrid.ai 动效短片《蜂群分布》：三十一份样本沿一条轴铺开，值相近的点自动错开叠成蜂群，最密的一段用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/beeswarm.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/beeswarm.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `beeswarm`：按值排序后逐点找空位错开（dodge），点从上方落下；值域分箱后最密的一箱是黄绿。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "beeswarm",
        title: "蜂群分布",
        sub: "一次调研的 31 份样本 · 响应时间（毫秒）· 示意数据",
        values: [11,14,17,20,23,26,29,31,32,33,34,34,35,35,36,36,37,37,38,38,39,41,44,48,53,59,66,74,83,95,120],
        cam: { from: 1.0, to: 1.04 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"beeswarm",` |
| `title` | `"蜂群分布",` |
| `sub` | `"一次调研的 31 份样本 · 响应时间（毫秒）· 示意数据",` |
| `values` | `[11,14,17,20,23,26,29,31,32,33,34,34,35,35,36,…` |
| `cam` | `{ from: 1.0, to: 1.04 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/beeswarm.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 100 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
