// type-scale - 三级排版
//
// Single-scene spec: lifted from scene 49 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Words } from "./blocks.js";

export default {
  title: "type-scale",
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
          { at: 0.3, style: "typeScale", lines: [["MAKE ANY", 290, "accent"], ["design that moves", 108, "paper"], ["// film.js - render(t)", 54, "paper", "JBM"]], step: 0.4, gap: 80, fx: "none", echo: false },
        ],
      },
    ],
  ],

  captions: [],
};
