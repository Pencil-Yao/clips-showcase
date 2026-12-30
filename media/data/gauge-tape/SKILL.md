---
name: gauge-tape
description: solgrid.ai 动效短片《滚带定针》：刻度带在固定指针后面滚动，先顶住旧上限，再冲刺越限、弹簧刹车停在新上限，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# gauge-tape - 滚带定针

solgrid.ai 动效短片《滚带定针》：刻度带在固定指针后面滚动，先顶住旧上限，再冲刺越限、弹簧刹车停在新上限，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/gauge-tape.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/gauge-tape.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `gaugeTape`：数值决定读数窗里的数字，也决定刻度带滚到哪；冲刺用长尾减速，末尾弹簧回摆一次。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "gaugeTape",
        title: "滚带定针",
        sub: "throughput() · 刻度带滚动 · 示意数据",
        oldLimit: 140,
        newLimit: 420,
        cam: { from: 1.0, to: 1.04 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"gaugeTape",` |
| `title` | `"滚带定针",` |
| `sub` | `"throughput() · 刻度带滚动 · 示意数据",` |
| `oldLimit` | `140,` |
| `newLimit` | `420,` |
| `cam` | `{ from: 1.0, to: 1.04 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/gauge-tape.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
