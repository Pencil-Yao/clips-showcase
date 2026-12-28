// split-out - 一分为二
//
// Single-scene spec: lifted from scene 50 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Words } from "./blocks.js";

export default {
  title: "split-out",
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
      Words,
      0,
      4.5,
{
        shots: [
          { at: 0.3, style: "splitOut", text: "CUT", reveal: "SOLGRID", size: 260, wdth: 104, color: "accent", revealColor: "paper", split: 430, dur: 0.55, pre: 0.5, fx: "none", echo: false },
        ],
      },
    ],
  ],

  captions: [],
};
