---
name: outro-group-photo-launch
description: solgrid.ai 动效短片《全员合影收场》：全片元素从四面八方飞来围住字标合影，舞台光与金尘落定，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# outro-group-photo-launch - 全员合影收场

solgrid.ai 动效短片《全员合影收场》：全片元素从四面八方飞来围住字标合影，舞台光与金尘落定，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/outro-group-photo-launch.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 120 帧 / 5.00 s
- `assets/outro-group-photo-launch.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `groupPhotoLaunch`：十八个块名从画面外飞进来，减速后围成一圈站定；镜头同时落机位，三束舞台光压下来，金尘在光里飘。

## 实现（这一段就是 `spec.js`）

```js
[
      Transition,
      0,
      10,
{
        style: "groupPhotoLaunch",
        labels: ["WORDS","DATA","STRIKE","ROUND","HERO","LOGO","CHAIN","FLY","PROMPT","NOTES","PICTURE","COUNT","REVIEW","AXIS","CLOCK","HEAT","MARQUEE","LOCKUP"],
        mark: "SOLGRID",
        sub: "the effect library",
        cam: { from: 1.16, to: 1.0 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"groupPhotoLaunch",` |
| `labels` | `["WORDS","DATA","STRIKE","ROUND","HERO","LOGO"…` |
| `mark` | `"SOLGRID",` |
| `sub` | `"the effect library",` |
| `cam` | `{ from: 1.16, to: 1.0 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/outro-group-photo-launch.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
