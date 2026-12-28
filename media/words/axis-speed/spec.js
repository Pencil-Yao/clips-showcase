// axis-speed - 速度轴
//
// Single-scene spec: lifted from scene 38 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Words } from "./blocks.js";

export default {
  title: "axis-speed",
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
      Words,
      0,
      3.5,
{
        shots: [
          { at: 0.4, style: "axisType", text: "KINETIC", size: 250, wdth: 100, color: "accent", axis: "speed", copies: 3, gap: 0.11, dist: 900, fx: "hit", echo: false, tumble: false, from: 1 },
        ],
      },
    ],
  ],

  captions: [],
};
