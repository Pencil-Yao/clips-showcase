// graph-axis - 关键帧曲线
//
// Single-scene spec: lifted from scene 32 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Graph } from "./blocks.js";

export default {
  title: "graph-axis",
  bpm: 120,
  beats: 3.5,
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
      Graph,
      0,
      3.5,
{
        label: "KEYFRAMES",
        ticks: (i) => i * 4 + "f",
        number: false,
        portal: false,
      },
    ],
  ],

  captions: [],
};
