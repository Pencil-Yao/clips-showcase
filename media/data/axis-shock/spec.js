// axis-shock - 轴爆表重标
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "axis-shock",
  bpm: 120,
  beats: 4.5,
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
      4.5,
{
        style: "axisShock",
        title: "日活跃用户",
        sub: "万人 · 示意数据",
        max0: 100,
        max1: 140,
        spike: 118,
        series: [42,48,45,58,63,71,66,84],
        cam: { from: 1.02, to: 0.97 },
      },
    ],
  ],

  captions: [],
};
