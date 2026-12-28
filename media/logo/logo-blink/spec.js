// logo-blink - 标记闪烁
//
// Single-scene spec: lifted from scene 51 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Logo } from "./blocks.js";

export default {
  title: "logo-blink",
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
      Logo,
      0,
      6,
{
        mark: ["l7", "l6", "l5", "l4", "l7", "l0", "l1", "l2", "l3"],
        word: ["s0", "s1", "s2", "s3", "s4", "s5", "s6"],
        reveal: [
          ["l7", 0.5, "rise", 0.35],
          ["l6", 0.875, "rise", 0.35],
          ["l5", 1.25, "rise", 0.35],
          ["l4", 2.2, "flash", 0.2],
          ["l0", 3, "flash", 0.2],
          ["l1", 3.25, "flash", 0.2],
          ["l2", 3.25, "flash", 0.2],
          ["l3", 3.25, "flash", 0.2],
        ],
        blink: { ids: ["l1", "l2", "l3"], from: 3.25, every: 2, dur: 0.25 },
        hitAt: 0.125,
        wordAt: 4,
        wordDur: 0.65,
        taglineAt: 5.75,
        smallAt: 6.25,
        sheenAt: 6.5,
        sheenDur: 0.8,
        tagline: [
          ["Make Any ", [242, 241, 234]],
          ["Design Possible", [223, 255, 0]],
        ],
        small: "MADE WITH DeepSeek Flash V4",
      },
    ],
  ],

  captions: [],
};
