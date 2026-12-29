// beeswarm - 蜂群分布
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "beeswarm",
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
        style: "beeswarm",
        title: "蜂群分布",
        sub: "一次调研的 31 份样本 · 响应时间（毫秒）· 示意数据",
        values: [11,14,17,20,23,26,29,31,32,33,34,34,35,35,36,36,37,37,38,38,39,41,44,48,53,59,66,74,83,95,120],
        cam: { from: 1.0, to: 1.04 },
      },
    ],
  ],

  captions: [],
};
