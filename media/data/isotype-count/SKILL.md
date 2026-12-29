---
name: isotype-count
description: solgrid.ai 动效短片《图标计数》：一个图标代表一千人，四组小人逐个落位，最多的一组用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# isotype-count - 图标计数

solgrid.ai 动效短片《图标计数》：一个图标代表一千人，四组小人逐个落位，最多的一组用黄绿，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/isotype-count.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/isotype-count.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `isotypeCount`：isotype 图——不用柱长，用小人的个数表示数量；数量最大的那一组整组换成黄绿。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "isotypeCount",
        title: "图标计数",
        sub: "一个图标代表一千人 · 最多的一组用黄绿 · 示意数据",
        unit: 1000,
        rows: [["一线城市",13],["新一线",10],["二线",7],["其他",4]],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"isotypeCount",` |
| `title` | `"图标计数",` |
| `sub` | `"一个图标代表一千人 · 最多的一组用黄绿 · 示意数据",` |
| `unit` | `1000,` |
| `rows` | `[["一线城市",13],["新一线",10],["二线",7],["其他",4]],` |
| `cam` | `{ from: 1.0, to: 1.03 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/isotype-count.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 100 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
