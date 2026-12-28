// prompt-enter - 推进 Enter
//
// Single-scene spec: lifted from scene 52 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Prompt } from "./blocks.js";

export default {
  title: "prompt-enter",
  bpm: 120,
  beats: 7,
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
      Prompt,
      0,
      7,
{
        label: "PROMPT.md",
        text: [
          ["Colossal titan awakens, "],
          ["camera slowly", 1],
          [" zooms in, "],
          ["hard cut", 1],
          [" to sweeping aerial shot, "],
          ["dust explosions", 1],
          ["."],
        ],
        doodles: true,
      },
    ],
  ],

  captions: [],
};
