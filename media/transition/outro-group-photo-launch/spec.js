// outro-group-photo-launch - 全员合影收场
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Transition } from "./blocks.js";

export default {
  title: "outro-group-photo-launch",
  bpm: 120,
  beats: 10,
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
      Transition,
      0,
      10,
{
        style: "groupPhotoLaunch",
        labels: ["WORDS","DATA","STRIKE","ROUND","HERO","LOGO","CHAIN","FLY","PROMPT","NOTES","PICTURE","COUNT","REVIEW","AXIS","CLOCK","HEAT","MARQUEE","LOCKUP"],
        mark: "SOLGRID",
        sub: "the effect library",
        cam: { from: 1.16, to: 1.0 },
      },
    ],
  ],

  captions: [],
};
