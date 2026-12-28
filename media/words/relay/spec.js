// relay - 词与词交接
//
// Single-scene spec: lifted from scene 33 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Words } from "./blocks.js";

export default {
  title: "relay",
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
        handoff: true,
        shots: [
          { at: 0.3, style: "slam", text: "CUT", size: 420, color: "paper", fx: "hit", echo: false, tumble: false, from: 1 },
          { at: 1.6, style: "slam", text: "CUT", size: 420, color: "accent", fx: "beat", echo: false, tumble: false, from: 1 },
          { at: 2.9, style: "slam", text: "CUT", size: 420, color: "paper", fx: "punch", echo: false, tumble: false, from: 1 },
        ],
      },
    ],
  ],

  captions: [],
};
