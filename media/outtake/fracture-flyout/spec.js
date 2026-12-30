// fracture-flyout - 碎片飞散
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Outtake } from "./blocks.js";

export default {
  title: "fracture-flyout",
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
      Outtake,
      0,
      6,
{
        style: "fractureFlyout",
        shards: 150,
        seed: 41,
        cam: { from: 1.04, to: 1.0 },
      },
    ],
  ],

  captions: [],
};
