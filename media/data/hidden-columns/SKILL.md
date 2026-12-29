---
name: hidden-columns
description: solgrid.ai 动效短片《隐藏列》：三列依次折起来，第一列固定不动，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# hidden-columns - 隐藏列

solgrid.ai 动效短片《隐藏列》：三列依次折起来，第一列固定不动，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/hidden-columns.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/hidden-columns.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `hiddenColumns`：被隐藏的列用 clip 收窄到零宽并居中折叠，剩下的列不挪位置——所以表格没有跳格。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "hiddenColumns",
        title: "隐藏列",
        sub: "6 列里折起 3 列 · 第一列固定不动 · 示意数据",
        cols: ["区域","季度","渠道","客单","复购","备注"],
        rows: [["华东","Q1","自然","¥412","38%","—"],["华北","Q1","付费","¥366","24%","—"],["华南","Q2","社交","¥298","31%","—"],["西部","Q2","邮件","¥355","19%","—"],["东北","Q3","门店","¥271","27%","—"]],
        hide: [2,4,5],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"hiddenColumns",` |
| `title` | `"隐藏列",` |
| `sub` | `"6 列里折起 3 列 · 第一列固定不动 · 示意数据",` |
| `cols` | `["区域","季度","渠道","客单","复购","备注"],` |
| `rows` | `[["华东","Q1","自然","¥412","38%","—"],["华北","Q1",…` |
| `hide` | `[2,4,5],` |
| `cam` | `{ from: 1.0, to: 1.03 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/hidden-columns.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 100 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
