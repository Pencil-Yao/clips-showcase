// bump-chart - 排名变化
//
// Single-scene spec: lifted from scene 76 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "bump-chart",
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
        style: "bumpChart",
        title: "品牌声量排名",
        sub: "按周 · 示意数据",
        items: [["甲",[3,2,1,2,1,1]],["乙",[1,1,2,1,2,3]],["丙",[2,3,2,3,3,2]],["丁",[4,4,3,4,4,4]]],
        xLabels: ["W1","W2","W3","W4","W5","W6"],
        cam: { from: 1.0, to: 1.05 },
      },
    ],
  ],

  captions: [],
};
