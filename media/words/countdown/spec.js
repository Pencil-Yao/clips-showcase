// countdown - 倒数三二一
//
// Single-scene spec: lifted from scene 44 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Words } from "./blocks.js";

export default {
  title: "countdown",
  bpm: 120,
  beats: 6,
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
      Words,
      0,
      6,
{
        burst: { at: 2.55, explode: 0.16, color: "accent", dur: 0.95 },
        shots: [
          { at: 0.3, style: "cut", text: "3", size: 200, color: "paper", fx: "beat", echo: false, from: 1 },
          { at: 1.05, style: "cut", text: "2", size: 250, color: "paper", fx: "beat", echo: false, from: 1 },
          { at: 1.8, style: "cut", text: "1", size: 300, color: "paper", fx: "beat", echo: false, from: 1 },
          { at: 2.55, style: "cut", text: "0", size: 380, color: "accent", fx: "punch", echo: false, from: 1 },
        ],
      },
    ],
  ],

  captions: [],
};
