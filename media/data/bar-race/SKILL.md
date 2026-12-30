---
name: bar-race
description: solgrid.ai 动效短片《排名竞速》：八根横条依次长出并重新排序，唯一的新榜首被黄绿圈出，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# bar-race - 排名竞速

solgrid.ai 动效短片《排名竞速》：八根横条依次长出并重新排序，唯一的新榜首被黄绿圈出，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/bar-race.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 66 帧 / 2.75 s
- `assets/bar-race.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

新 style `barRace`：先按上月的值长出横条，再在 1.35 s 处整体换值并重排，黄绿只给新的第一名。

## 实现（这一段就是 `spec.js`）

```js
[
      Data,
      0,
      5.5,
{
        style: "barRace",
        title: "渠道转化率",
        sub: "上月 vs 本月 · 示意数据",
        unit: "%",
        cats: [["自然搜索",38],["付费广告",56],["社交裂变",41],["邮件召回",29],["达人合作",64],["应用商店",22],["线下门店",17],["口碑推荐",44]],
        after: [["自然搜索",52],["付费广告",41],["社交裂变",88],["邮件召回",33],["达人合作",47],["应用商店",29],["线下门店",24],["口碑推荐",61]],
        cam: { from: 1.0, to: 1.05 },
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `style` | `"barRace",` |
| `title` | `"渠道转化率",` |
| `sub` | `"上月 vs 本月 · 示意数据",` |
| `unit` | `"%",` |
| `cats` | `[["自然搜索",38],["付费广告",56],["社交裂变",41],["邮件召回",2…` |
| `after` | `[["自然搜索",52],["付费广告",41],["社交裂变",88],["邮件召回",3…` |
| `cam` | `{ from: 1.0, to: 1.05 },` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/bar-race.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 106 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
