// focus-pill - 焦点药丸
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Focus } from "./blocks.js";

export default {
  title: "focus-pill",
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
        style: "focusPill",
        title: "焦点药丸",
        sub: "药丸不动，内容从它身上穿过 · 离中心越远越淡 · 示意数据",
        cycle: 0.8,
        items: ["Overview", "Detail", "Settings", "History", "Export"],
        subs: ["总览", "细节", "设置", "历史", "导出"],
        cam: { from: 1.0, to: 1.02 },
      },
    ],
  ],

  captions: [],
};
