// stagger-wave - 中间向两端
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Words } from "./blocks.js";

export default {
  title: "stagger-wave",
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
          { at: 0.3, style: "staggerWave", text: "CONNECT", size: 250, wdth: 104, color: "accent", step: 0.16, fx: "beat", echo: false },
        ],
      },
    ],
  ],

  captions: [],
};
