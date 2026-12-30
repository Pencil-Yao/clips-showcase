---
name: diagram-cascade
description: solgrid.ai 动效短片《节点连线》：连线先长出来，节点才落位，一棵树从 prompt 长到成片，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# diagram-cascade - 节点连线

solgrid.ai 动效短片《节点连线》：连线先长出来，节点才落位，一棵树从 prompt 长到成片，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/diagram-cascade.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/diagram-cascade.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `diagramCascade`：边用 dashoffset 画出来，节点在自己的边走完之后才弹出。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "diagramCascade",
        title: "节点连线",
        sub: "prompt → 树 → 分镜 · 示意数据",
        nodes: [[6,50,"prompt"],[28,78,"分镜"],[28,22,"风格"],[52,90,"镜头 A"],[52,58,"镜头 B"],[52,26,"配乐"],[78,92,"成片 1"],[78,58,"成片 2"],[78,24,"成片 3"]],
        edges: [[0,1],[0,2],[1,3],[1,4],[2,5],[3,6],[4,7],[5,8]],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"diagramCascade",` |
| `title` | `"节点连线",` |
| `sub` | `"prompt → 树 → 分镜 · 示意数据",` |
| `nodes` | `[[6,50,"prompt"],[28,78,"分镜"],[28,22,"风格"],[52…` |
| `edges` | `[[0,1],[0,2],[1,3],[1,4],[2,5],[3,6],[4,7],[5,…` |
| `cam` | `{ from: 1.0, to: 1.03 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/diagram-cascade.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 123 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
