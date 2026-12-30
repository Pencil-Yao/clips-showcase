---
name: chain-flight
description: solgrid.ai 动效短片《技能到影片》：Chain 块的三节点链路，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。
---

# chain-flight - 技能到影片

solgrid.ai 动效短片《技能到影片》：Chain 块的三节点链路，1080p24 无音轨。用于展示或复用 solgrid.ai 的动效片段。

## 成片

- `assets/chain-flight.mp4` - 1920x1080 / 24 fps / H.264 Level 4.2 / **无音轨** / 60 帧 / 2.50 s
- `assets/chain-flight.jpg` - 海报帧（取特效最清楚的那一帧）

## 这段是什么

三个词相隔 2000 px 处在同一个世界里，相机骑着彗星从技能飞到 agent，再飞到成片。三个数字（源码的字符数、行数、片子秒数）是**定格值**，写死在 `frozen.py` 里，不再随影片长度变化。

## 实现（这一段就是 `spec.js`）

```js
[
      Chain,
      0,
      5,
{
        nodes: [
          ["SKILL", "SKILL.md 229,747 chars"],
          ["AGENT", "film.js 8,669 lines"],
          ["FILM.", "4K 60 FPS 164 S"],
        ],
      },
    ],
```

### 可调参数

| 参数 | 当前值 |
|---|---|
| `nodes` | `[ ["SKILL", "SKILL.md 229,747 chars"], ["AGENT…` |

> 参数含义见 `references/blocks.md` 的对应块小节。

## 预览与重渲染

```bash
cd <这个 skill 目录>
python3 scripts/serve.py . 5671        # 预览：空格播放，方向键按拍步进
FILM_ANGLE=vulkan python3 scripts/render.py . --res 1080 --workers 3 --out out/chain-flight.mp4
```

> `FILM_ANGLE=vulkan` 让 headless Chrome 用本机 GPU 光栅化（比软件光栅快约 4 倍）；
> 不设也能渲染，只是慢。渲染管线依赖 numpy + opencv-headless、Node + Playwright、ffmpeg。
>
> 素材（网页截图、案例片、图标）以软链接指向 `../../master/`，母版更新后本段自动同步。

---

*母版：`clips/master/` - 全部 123 幕的整片 spec、整片成片 `out/video_1080_full.mp4`、切分与出图脚本。*
