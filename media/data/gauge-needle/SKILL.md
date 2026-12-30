---
name: gauge-needle
description: solgrid.ai 动效短片《满弧扫针》：三个仪表盘点火自检，指针依次甩满全弧再弹回真实值，扫过量程用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# gauge-needle - 满弧扫针

solgrid.ai 动效短片《满弧扫针》：三个仪表盘点火自检，指针依次甩满全弧再弹回真实值，扫过量程用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/gauge-needle.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/gauge-needle.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `gaugeNeedle`：270° 表盘，三表错峰点火；去程甩满，回程用带阻尼的弹簧落回真值，落过头一次再回摆。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "gaugeNeedle",
        title: "满弧扫针",
        sub: "self-test() · 三个渲染节点 · 示意数据",
        unit: "%",
        gauges: [["CPU",78],["GPU",46],["网络",91]],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"gaugeNeedle",` |
| `title` | `"满弧扫针",` |
| `sub` | `"self-test() · 三个渲染节点 · 示意数据",` |
| `unit` | `"%",` |
| `gauges` | `[["CPU",78],["GPU",46],["网络",91]],` |
| `cam` | `{ from: 1.0, to: 1.03 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/gauge-needle.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 123 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
