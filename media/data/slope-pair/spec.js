// slope-pair - 斜率对比
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "slope-pair",
  bpm: 120,
  beats: 4.5,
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
      Data,
      0,
      4.5,
{
        style: "slopePair",
        title: "四大区域营收",
        sub: "亿元 · 示意数据",
        left: "2024",
        right: "2025",
        cats: [["华东",48,62],["华北",66,54],["华南",39,35],["西部",22,18]],
        cam: { from: 1.06, to: 1.0 },
      },
    ],
  ],

  captions: [],
};
