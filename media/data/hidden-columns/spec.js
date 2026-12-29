// hidden-columns - 隐藏列
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "hidden-columns",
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
        style: "hiddenColumns",
        title: "隐藏列",
        sub: "6 列里折起 3 列 · 第一列固定不动 · 示意数据",
        cols: ["区域","季度","渠道","客单","复购","备注"],
        rows: [["华东","Q1","自然","¥412","38%","—"],["华北","Q1","付费","¥366","24%","—"],["华南","Q2","社交","¥298","31%","—"],["西部","Q2","邮件","¥355","19%","—"],["东北","Q3","门店","¥271","27%","—"]],
        hide: [2,4,5],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
  ],

  captions: [],
};
