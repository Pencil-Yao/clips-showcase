// wdth-ladder - 变宽轴阶梯
//
// Single-scene spec: lifted from scene 24 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Words } from "./blocks.js";

export default {
  title: "wdth-ladder",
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
{
        shots: [
          { at: 0.3, style: "slam", text: "SOLGRID", size: 230, wdth: 62, color: "accent", fx: "beat", echo: false, tumble: false, from: 1 },
          { at: 1.4, style: "slam", text: "SOLGRID", size: 230, wdth: 100, color: "accent", fx: "beat", echo: false, tumble: false, from: 1 },
          { at: 2.5, style: "slam", text: "SOLGRID", size: 230, wdth: 125, color: "accent", fx: "beat", echo: false, tumble: false, from: 1 },
        ],
      },
    ],
  ],

  captions: [],
};
