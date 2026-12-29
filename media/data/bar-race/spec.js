// bar-race - 排名竞速
//
// Single-scene spec: lifted from scene 66 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "bar-race",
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
        style: "barRace",
        title: "渠道转化率",
        sub: "上月 vs 本月 · 示意数据",
        unit: "%",
        cats: [["自然搜索",38],["付费广告",56],["社交裂变",41],["邮件召回",29],["达人合作",64],["应用商店",22],["线下门店",17],["口碑推荐",44]],
        after: [["自然搜索",52],["付费广告",41],["社交裂变",88],["邮件召回",33],["达人合作",47],["应用商店",29],["线下门店",24],["口碑推荐",61]],
        cam: { from: 1.0, to: 1.05 },
      },
    ],
  ],

  captions: [],
};
