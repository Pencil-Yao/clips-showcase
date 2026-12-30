// focus-sweep - 光带扫读
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Focus } from "./blocks.js";

export default {
  title: "focus-sweep",
  bpm: 120,
  beats: 9,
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
      9,
{
        style: "focusSweep",
        title: "光带扫读",
        sub: "光带往复扫过全文 · 文档全程静止 · 示意数据",
        passes: 5,
        sweepEnd: 3.9,
        heads: ["Shot", "Recipe", "Cue", "Frames"],
        rows: [
          ["Cold open", "Text mask", "0:00", "96 f"],
          ["Hero reveal", "Spotlight", "0:03", "120 f"],
          ["Feature tour", "Graze tour", "0:07", "150 f"],
          ["Data beat", "Riso hit", "0:12", "120 f"],
          ["Workbench", "Crash zoom", "0:16", "90 f"],
          ["Gallery pass", "Flyover", "0:19", "144 f"],
          ["Logo sting", "Brand snap", "0:24", "108 f"]
        ],
        cam: { from: 1.0, to: 1.02 },
      },
    ],
  ],

  captions: [],
};
