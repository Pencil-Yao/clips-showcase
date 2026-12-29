// one-clock - 同一时钟
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "one-clock",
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
        style: "oneClock",
        title: "同一时钟",
        sub: "三个时区 · 秒针指着同一处 · 示意数据",
        zones: [["北京","UTC+8 · 14:20",14,20],["伦敦","UTC+0 · 06:20",6,20],["纽约","UTC-5 · 01:20",1,20]],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
  ],

  captions: [],
};
