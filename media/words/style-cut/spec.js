// style-cut - 四连硬切
//
// Single-scene spec: lifted from scene 4 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Words } from "./blocks.js";

export default {
  title: "style-cut",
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
      Words,
      0,
      5,
{        shots: [
          { at: 0.5, style: "cut", text: "VIDEO", color: "accent", size: 420, rot: -3, fx: "beat", echo: false },
          { at: 1.5, style: "cut", text: "IMAGE", ground: "paper", size: 420, rot: 3, fx: "beat", echo: false },
          { at: 2.5, style: "cut", text: "WEBSITE", size: 360, rot: -2, fx: "beat", echo: false },
          { at: 3.5, style: "cut", text: "AUDIO", color: "accent", size: 460, rot: 4, fx: "beat", echo: false },
        ],
        exit: { type: "flash", at: 4.5 },
      }
    ],
  ],

  captions: [],
};
