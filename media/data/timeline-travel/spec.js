// timeline-travel - 时间轴横移
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "timeline-travel",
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
        style: "timelineTravel",
        title: "时间轴横移",
        sub: "四个版本刻度 · 镜头一路掠过 · 示意数据",
        ticks: [["v1.0","2024","首发","工具集上线：模板、素材库与画廊"],["v2.0","2025","镜头","2.5D 运镜与节拍对齐的镜头卡"],["v3.0","2026","工作台","所有片段在一处统一调校"],["Today","今天","一句话成片","说清楚要什么，agent 直接出片"]],
        cam: { from: 1.0, to: 1.06 },
      },
    ],
  ],

  captions: [],
};
