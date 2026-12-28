---
name: countdown
description: solgrid.ai 动效短片《倒数三二一》：3、2、1 逐拍落下，0 落下时炸开，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# countdown - 倒数三二一

solgrid.ai 动效短片《倒数三二一》：3、2、1 逐拍落下，0 落下时炸开，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/countdown.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/countdown.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

编排层：四个 `cut` 镜头一记一拍，数字越来越大，最后一拍配 `burst` 与满配命中。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      6,
{
        burst: { at: 2.55, explode: 0.16, color: "accent", dur: 0.95 },
        shots: [
          { at: 0.3, style: "cut", text: "3", size: 200, color: "paper", fx: "beat", echo: false, from: 1 },
          { at: 1.05, style: "cut", text: "2", size: 250, color: "paper", fx: "beat", echo: false, from: 1 },
          { at: 1.8, style: "cut", text: "1", size: 300, color: "paper", fx: "beat", echo: false, from: 1 },
          { at: 2.55, style: "cut", text: "0", size: 380, color: "accent", fx: "punch", echo: false, from: 1 },
        ],
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `burst` | `{ at: 2.55, explode: 0.16, color: "accent", du…` | |
| `shots` | `[ { at: 0.3, style: "cut", text: "3", size: 20…` | |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/countdown.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 67 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
