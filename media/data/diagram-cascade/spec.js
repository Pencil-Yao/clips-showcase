// diagram-cascade - 节点连线
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "diagram-cascade",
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
        style: "diagramCascade",
        title: "节点连线",
        sub: "prompt → 树 → 分镜 · 示意数据",
        nodes: [[6,50,"prompt"],[28,78,"分镜"],[28,22,"风格"],[52,90,"镜头 A"],[52,58,"镜头 B"],[52,26,"配乐"],[78,92,"成片 1"],[78,58,"成片 2"],[78,24,"成片 3"]],
        edges: [[0,1],[0,2],[1,3],[1,4],[2,5],[3,6],[4,7],[5,8]],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
  ],

  captions: [],
};
