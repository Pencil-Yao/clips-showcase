// focus-bracket - 逐块锁定
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Focus } from "./blocks.js";

export default {
  title: "focus-bracket",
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
        style: "focusBracket",
        title: "逐块锁定",
        sub: "扫描线越过哪块，哪块就被框住并打标签 · 示意数据",
        scanStart: 0.4,
        scanEnd: 3.5,
        blocks: [
          { x: 132, y: 300, w: 400, h: 88, head: "LOGO", detail: "Brand mark" },
          { x: 1360, y: 300, w: 380, h: 88, head: "NAV", detail: "5 items" },
          { x: 132, y: 452, w: 740, h: 232, head: "H1", detail: "Grotesk 850" },
          { x: 1000, y: 452, w: 680, h: 232, head: "HERO", detail: "Sample film" },
          { x: 132, y: 748, w: 420, h: 96, head: "CTA", detail: "Accent button" },
          { x: 600, y: 748, w: 260, h: 96, head: "PALETTE", detail: "4 swatches" }
        ],
        cam: { from: 1.0, to: 1.02 },
      },
    ],
  ],

  captions: [],
};
