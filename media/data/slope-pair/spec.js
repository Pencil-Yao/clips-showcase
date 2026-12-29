// slope-pair - 斜率对比
//
// Single-scene spec: lifted from scene 67 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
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
