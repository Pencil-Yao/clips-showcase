// diverging-bars - 涨跌对比
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "diverging-bars",
  bpm: 120,
  beats: 5,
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
      5,
{
        style: "diverging",
        title: "各区域同比变化",
        sub: "% · 示意数据",
        unit: "%",
        cats: [["华东",18],["华北",-7],["华南",26],["西部",-14],["华中",4],["东北",-3]],
        cam: { from: 1.04, to: 1.0 },
      },
    ],
  ],

  captions: [],
};
