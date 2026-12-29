---
name: charge-true
description: solgrid.ai 品牌动效短片《汇聚到一点》：kinetic typography 的 charge 汇聚射线特效，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# charge-true - 汇聚到一点

一句一拍的动态字体影片，这一版只做 Words 块的一个特效：**速度线由外向内汇聚成一个发光点**。整段没有文字。

## 成片

- `assets/charge-true.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 36 帧 / 1.50 s
- `assets/charge-true.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

`charge: true` 让 80 条速度线从画面外缘向中心收敛，收成一个发光的黄绿色点。

引擎用 `this.shots[0].s.t` 决定射线的持续时间，所以必须有一个 shot 作为触发器——这里用一个 `text: " "` 的隐形镜头放在场景末尾，`fx: "none"`，屏幕上不出现任何字。

发光的点在中心保持明暗跳动（`glowDot` 里的 `sin(t*46)` 项），射线是屏幕空间的白色描边。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      3,
{        charge: true,
        shots: [
          { at: 2.9, style: "cut", text: " ", fx: "none" },
        ],
      }
    ],
```

### 可调参数

| `charge` | `true` | 开启汇聚速度线 |
| `shots[0].at` | `2.9` | 决定射线持续到第几拍（场景内相对拍） |
| `burst` | 无 | 若同时写 `burst`，会先炸开再汇聚 |
| `fx` | `none` | 触发镜头不产生任何命中特效 |

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/charge-true.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 100 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
