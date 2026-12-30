// spotlight-reveal - 聚光显影
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Focus } from "./blocks.js";

export default {
  title: "spotlight-reveal",
  bpm: 120,
  beats: 8,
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
      Focus,
      0,
      8,
{
        style: "spotlightReveal",
        title: "聚光显影",
        sub: "一束光从角落匀速扩张 · 页面从暗处被点亮 · 示意数据",
        origin: [0.12, 0.86],
        revealEnd: 3.3,
        blocks: [
          [132, 300, 460, 150, "PROJECT", "Film A"],
          [628, 300, 460, 150, "PROJECT", "Film B"],
          [1124, 300, 664, 150, "PROJECT", "Film C"],
          [132, 486, 460, 150, "STYLE", "Grain"],
          [628, 486, 460, 150, "STYLE", "Riso"],
          [1124, 486, 664, 150, "STYLE", "Hologram"],
          [132, 672, 1656, 120, "NOTE", "one clip, one effect"]
        ],
        cam: { from: 1.0, to: 1.02 },
      },
    ],
  ],

  captions: [],
};
