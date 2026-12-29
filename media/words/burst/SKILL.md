---
name: burst
description: solgrid.ai 品牌动效短片《炸开》：彩色光点爆开、白色射线四散与扩散环，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# burst - 炸开

同样只做一个特效：**一个彩色光点胀大、炸开，白色射线向外四散**，整段没有文字。

## 成片

- `assets/burst.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 36 帧 / 1.50 s
- `assets/burst.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

`burst` 会先画一个发光的点（0.18 s 内胀大），到点炸开：

- 一道品牌色闪光 + 一道白色闪光（`f.flash`）
- 两圈扩散环：黄绿粗环（0.75 s）+ 白色细环（0.9 s）
- 96 条白色射线 + 64 条浅绿射线向外散射（`f.ray`，`screen: true`）

注意 `burst.at` 是**场景内相对拍**，不是绝对拍——写绝对值会让爆点跑到别的场景去。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      3,
{        burst: { at: 0, explode: 0.18, color: "accent", dur: 1.0 },
        shots: [
          { at: 2.9, style: "cut", text: " ", fx: "none" },
        ],
      }
    ],
```

### 可调参数

| `burst.at` | `0` | 场景内相对拍，爆点从场景第一帧开始 |
| `burst.explode` | `0.18` | 胀大到炸开的秒数 |
| `burst.dur` | `1.0` | 射线散射的时长 |
| `burst.color` | `accent` | 光点与粗环的颜色，也可写 `[r,g,b]` |
| `shots[0].at` | `2.9` | 隐形触发镜头，撑住场景长度 |

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/burst.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 100 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
