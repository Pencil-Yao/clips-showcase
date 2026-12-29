// dumbbell - 起止对比
//
// Single-scene spec: lifted from scene 74 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "dumbbell",
  bpm: 120,
  beats: 5.5,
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
      Data,
      0,
      5.5,
{
        style: "dumbbell",
        title: "客单价提升幅度",
        sub: "元 · 示意数据",
        unit: " 元",
        left: "上季度",
        right: "本季度",
        cats: [["餐饮",128,186],["服饰",96,131],["数码",312,398],["家居",74,89],["美妆",55,102]],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
  ],

  captions: [],
};
