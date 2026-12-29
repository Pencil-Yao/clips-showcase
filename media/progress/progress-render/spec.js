// progress-render - 渲染流水线
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Progress } from "./blocks.js";

export default {
  title: "progress-render",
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
      Progress,
      0,
      5,
{
        lines: ["RENDERED", "ON A LAPTOP."],
        label: "RENDER 4K 60 FPS",
        ground: "paper",
        cards: [
          ["EVERY", "bg", "paper"],
          ["FRAME", "accent", "ink"],
          ["FILM", "paper", "ink"],
          ["CODE.", "bg", "accent"],
        ],
      },
    ],
  ],

  captions: [],
};
