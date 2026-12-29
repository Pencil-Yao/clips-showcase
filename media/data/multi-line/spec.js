// multi-line - 多序列折线
//
// Single-scene spec: lifted from scene 73 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "multi-line",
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
        style: "multiLine",
        title: "四条产品线月活",
        sub: "万人 · 示意数据",
        series: [["Pro",[38,42,45,51,49,58,64]],["Team",[22,25,29,34,38,45,52]],["API",[61,58,60,57,55,58,62]],["Studio",[12,15,19,24,30,37,45]]],
        xLabels: ["1月","2月","3月","4月","5月","6月","7月"],
        cam: { from: 1.05, to: 1.0 },
      },
    ],
  ],

  captions: [],
};
