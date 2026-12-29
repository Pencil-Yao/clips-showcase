// grouped-bars - 分组对比
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "grouped-bars",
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
        style: "groupedBars",
        title: "各渠道订单量",
        sub: "上周 vs 本周 · 示意数据",
        unit: " 单",
        left: "上周",
        right: "本周",
        cats: [["自然",52,61],["付费",74,68],["社交",41,77],["邮件",33,29],["达人",58,66]],
        cam: { from: 1.0, to: 1.04 },
      },
    ],
  ],

  captions: [],
};
