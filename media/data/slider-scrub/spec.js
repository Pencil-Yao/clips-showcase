// slider-scrub - 前后拉杆
//
// Single-scene spec: lifted from scene 71 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "slider-scrub",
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
      Data,
      0,
      5,
{
        style: "sliderScrub",
        title: "改版前后转化率",
        sub: "% · 示意数据",
        left: "改版前",
        right: "改版后",
        cats: ["首页","搜索","详情页","购物车","结算","复购"],
        before: [12,18,26,31,24,9],
        after: [19,22,34,38,33,15],
        cam: { from: 1.0, to: 1.02 },
      },
    ],
  ],

  captions: [],
};
