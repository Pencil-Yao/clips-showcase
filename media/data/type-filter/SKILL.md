---
name: type-filter
description: solgrid.ai 动效短片《网格收敛》：搜索框里敲进关键词，二十一张卡片自己收敛成剩下的那几张，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# type-filter - 网格收敛

solgrid.ai 动效短片《网格收敛》：搜索框里敲进关键词，二十一张卡片自己收敛成剩下的那几张，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/type-filter.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 72 帧 / 3.00 s
- `assets/type-filter.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `typeFilter`：卡片按“需要敲到第几个字才匹配”排序，敲字过程中不匹配的卡片淡出缩掉，匹配的涨成大卡。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      6,
{
        style: "typeFilter",
        title: "网格收敛",
        sub: "type & filter · 21 张卡片 · 示意数据",
        query: "转场",
        cols: 6,
        cards: [["硬切转场","剪辑"],["叠化转场","剪辑"],["字幕模板","字幕"],["配乐卡点","音频"],["片头动画","片头"],["转场预设","预设"],["镜头推近","运镜"],["标题入场","文字"],["颗粒质感","质感"],["空镜素材","素材"],["数据图表","图表"],["流程连线","图示"],["品牌落版","片尾"],["转场音效","音频"],["节拍网格","节奏"],["双行字幕","字幕"],["画中画","版式"],["循环动效","动效"],["静帧海报","海报"],["旋转入场","运镜"],["反转镜头","运镜"]],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"typeFilter",` |
| `title` | `"网格收敛",` |
| `sub` | `"type & filter · 21 张卡片 · 示意数据",` |
| `query` | `"转场",` |
| `cols` | `6,` |
| `cards` | `[["硬切转场","剪辑"],["叠化转场","剪辑"],["字幕模板","字幕"],["配…` |
| `cam` | `{ from: 1.0, to: 1.03 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/type-filter.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
