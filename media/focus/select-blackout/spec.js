// select-blackout - 一选反黑
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Focus } from "./blocks.js";

export default {
  title: "select-blackout",
  bpm: 120,
  beats: 8,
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
      8,
{
        style: "selectBlackout",
        title: "一选反黑",
        sub: "选中的那一个反黑，其余淡到 18% 但位置锁死 · 示意数据",
        pick: 1,
        price: "$19",
        oldPrice: "$24",
        items: [
          ["Annual billing", 380],
          ["Monthly billing", 400],
          ["Two-year commit", 520],
          ["Student", 300],
          ["Nonprofit rate", 360]
        ],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
  ],

  captions: [],
};
