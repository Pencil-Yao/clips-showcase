// dot-swarm - 点阵重组
//
// Single-scene spec: lifted from scene 70 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "dot-swarm",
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
        style: "dotSwarm",
        title: "体验指标达标情况",
        sub: "24 项指标 · 示意数据",
        total: 24,
        ok: 16,
        unit: "项达标",
        cam: { from: 1.0, to: 1.04 },
      },
    ],
  ],

  captions: [],
};
