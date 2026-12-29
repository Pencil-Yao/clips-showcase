// sankey - 流向图
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "sankey",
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
        style: "sankey",
        title: "流向图",
        sub: "三股来源流向两个去处 · 示意数据",
        sources: [["官网",42],["应用商店",28],["伙伴渠道",30]],
        sinks: [["订阅",55],["服务",27],["硬件",18]],
        links: [[0,0,28],[0,1,9],[0,2,5],[1,0,20],[1,1,8],[2,0,7],[2,1,10],[2,2,13]],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
  ],

  captions: [],
};
