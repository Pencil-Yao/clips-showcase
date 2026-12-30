---
name: timeline-travel
description: solgrid.ai 动效短片《时间轴横移》：镜头沿刻度轴一路加速掠过四个版本刻度，里程碑卡片逐个弹立，最后一刻急停推近，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# timeline-travel - 时间轴横移

solgrid.ai 动效短片《时间轴横移》：镜头沿刻度轴一路加速掠过四个版本刻度，里程碑卡片逐个弹立，最后一刻急停推近，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/timeline-travel.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/timeline-travel.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `timelineTravel`：相机位移用「前段加速 + 末段急收」两段拼接，卡片在镜头扫过该刻度的瞬间弹出。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "timelineTravel",
        title: "时间轴横移",
        sub: "四个版本刻度 · 镜头一路掠过 · 示意数据",
        ticks: [["v1.0","2024","首发","工具集上线：模板、素材库与画廊"],["v2.0","2025","镜头","2.5D 运镜与节拍对齐的镜头卡"],["v3.0","2026","工作台","所有片段在一处统一调校"],["Today","今天","一句话成片","说清楚要什么，agent 直接出片"]],
        cam: { from: 1.0, to: 1.06 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"timelineTravel",` |
| `title` | `"时间轴横移",` |
| `sub` | `"四个版本刻度 · 镜头一路掠过 · 示意数据",` |
| `ticks` | `[["v1.0","2024","首发","工具集上线：模板、素材库与画廊"],["v2.0…` |
| `cam` | `{ from: 1.0, to: 1.06 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/timeline-travel.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 123 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
