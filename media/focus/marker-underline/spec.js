// marker-underline - 一笔点睛
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Focus } from "./blocks.js";

export default {
  title: "marker-underline",
  bpm: 120,
  beats: 7,
  fps: 24,
  palette: {
    bg: "#0B0F14",
    paper: "#F6F8FE",
    accent: "#C6FF3D",
    hot: "#A8E01C",
    ink: "#0B0F14",
  },
  hud: false,
  logo: "log.svg",

  scenes: [
    [
      Focus,
      0,
      7,
{
        style: "markerUnderline",
        title: "一笔点睛",
        sub: "关键词下方一道马克笔下划线 · 一笔，不抢标题的戏 · 示意数据",
        headline: "Make Any Design Possible",
        keyword: "Any",
        size: 112,
        cam: { from: 1.0, to: 1.03 },
      },
    ],
  ],

  captions: [],
};
