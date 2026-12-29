// cell-heatmap - 条件格式铺色
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "cell-heatmap",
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
        style: "cellHeatmap",
        title: "条件格式铺色",
        sub: "5 行 × 6 列 · 值越大铺色越深 · 示意数据",
        cols: ["一月","二月","三月","四月","五月","六月"],
        rows: ["华东","华北","华南","西部","东北"],
        values: [[42,68,55,81,73,90],[35,52,47,63,58,71],[48,77,69,58,84,66],[29,44,38,51,47,55],[22,37,31,43,39,48]],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
  ],

  captions: [],
};
