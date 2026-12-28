// stack-three - 三层落版
//
// Single-scene spec: lifted from scene 51 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Words } from "./blocks.js";

export default {
  title: "stack-three",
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
          { at: 0.3, style: "stackThree", words: ["INTRODUCING", "SOLGRID", "// solgrid.ai - make any design possible"], size: 330, kickerSize: 140, noteSize: 50, step: 0.4, fx: "none", echo: false },
        ],
      },
    ],
  ],

  captions: [],
};
