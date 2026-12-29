// waffle - 百格占比
//
// Single-scene spec: lifted from scene 68 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "waffle",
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
      Data,
      0,
      6,
{
        style: "waffle",
        title: "年度预算投放",
        sub: "每格 = 1% 预算 · 示意数据",
        pct: 63,
        unit: "%",
        numLabel: "已投放",
        note: "100 格 = 100% 计划预算",
        legA: "已投放",
        legB: "未投放",
        cam: { from: 1.12, to: 1.0 },
      },
    ],
  ],

  captions: [],
};
