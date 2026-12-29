---
name: array-group
description: solgrid.ai 动效短片《数组分组》：九个城市按区域分进四个桶，元素划着弧线落进自己的桶，人最多的那个桶用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# array-group - 数组分组

solgrid.ai 动效短片《数组分组》：九个城市按区域分进四个桶，元素划着弧线落进自己的桶，人最多的那个桶用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/array-group.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 78 帧 / 3.25 s
- `assets/array-group.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `arrayGroup`：按第二个字段分组，桶按出现顺序排开，元素飞进自己的桶并叠好。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6.5,
{
        style: "arrayGroup",
        title: "数组分组",
        sub: "groupBy(region) · 9 个城市 · 示意数据",
        left: "原数组",
        ruleText: "按区域分组",
        items: [["杭州","华东"],["上海","华东"],["南京","华东"],["北京","华北"],["天津","华北"],["广州","华南"],["深圳","华南"],["成都","西南"],["重庆","西南"]],
        cam: { from: 1.04, to: 1.0 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"arrayGroup",` |
| `title` | `"数组分组",` |
| `sub` | `"groupBy(region) · 9 个城市 · 示意数据",` |
| `left` | `"原数组",` |
| `ruleText` | `"按区域分组",` |
| `items` | `[["杭州","华东"],["上海","华东"],["南京","华东"],["北京","华北…` |
| `cam` | `{ from: 1.04, to: 1.0 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/array-group.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 100 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
