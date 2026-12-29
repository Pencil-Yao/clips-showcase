// diverging-bars - 涨跌对比
//
// Single-scene spec: lifted from scene 75 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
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
