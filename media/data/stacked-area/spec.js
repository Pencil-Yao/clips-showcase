// stacked-area - 构成对比
//
// Single-scene spec: lifted from scene 77 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "stacked-area",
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
        style: "stackedArea",
        title: "收入构成",
        sub: "万元 · 示意数据",
        unit: " 万",
        series: [["订阅",[32,38,44,51,58,66]],["服务",[18,21,25,27,31,34]],["广告",[22,20,23,26,28,31]],["硬件",[14,16,17,19,21,24]]],
        xLabels: ["1月","2月","3月","4月","5月","6月"],
        cam: { from: 1.06, to: 1.0 },
      },
    ],
  ],

  captions: [],
};
