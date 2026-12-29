---
name: style-punch3d
description: solgrid.ai 品牌动效短片《立体飞出》：Words 块 punch3d 样式的 3D 挤出字从深度飞出，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# style-punch3d - 立体飞出

`Words` 块六种镜头样式里的第一种：**挤出立体字从深度里飞出来**，带回声拖影。

## 成片

- `assets/style-punch3d.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 54 帧 / 2.25 s
- `assets/style-punch3d.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

`style: "punch3d"` 的字有真实的 3D 挤出侧面（颜色由 palette 的 `side0/side1` 派生），从 `translateZ` 深处飞向观众，落定时闪光并震动。

这一段刻意用 `fx: "hit"` 而不是 `fx: "punch"`：`punch` 会带一圈射线和火花，那会把字本身的效果盖掉；`hit` 只剩闪光 + 震动。

## 实现（这一段就是 `spec.js`）

```js
[
      Words,
      0,
      4.5,
{        shots: [
          { at: 0.5, style: "punch3d", text: "YOUR AGENT", fx: "hit", big: true },
        ],
      }
    ],
```

### 可调参数

| `style` | `punch3d` | 3D 挤出字从深度飞出 |
| `text` | `YOUR AGENT` | 站点文案 |
| `fx` | `hit` | 闪光 + 震动（不要射线就用 hit 或 beat） |
| `big` | `true` | 更重的冲击与更大的特效 |
| `shots[0].at` | `0.5` | 镜头起始拍 |

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/style-punch3d.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 100 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
