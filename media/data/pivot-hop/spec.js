// pivot-hop - 透视跳格
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "pivot-hop",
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
        style: "pivotHop",
        title: "透视跳格",
        sub: "季度 × 区域 · 汇总成一张透视表 · 示意数据",
        rowField: "季度",
        colField: "区域",
        valField: "营收",
        rows: ["Q1","Q2","Q3","Q4"],
        cols: ["华东","华北","华南"],
        values: [[128,96,74],[142,88,81],[135,104,69],[151,92,77]],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
  ],

  captions: [],
};
