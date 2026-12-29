// network-draw - 线路生长
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "network-draw",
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
        style: "networkDraw",
        title: "线路生长",
        sub: "三条线路依次长出来 · 换乘站用黄绿 · 示意数据",
        lines: [
          { name: "1 号线", pts: [[6,78],[22,78],[40,78],[58,78],[76,78],[94,78]] },
          { name: "2 号线", pts: [[40,78],[40,54],[58,54],[76,54],[92,54]] },
          { name: "3 号线", pts: [[12,30],[30,30],[52,30],[72,30],[90,30]] }
        ],
        stations: [
          [6,78,"西站",0,0.36,0],
          [22,78,"南门",0,0.5,0],
          [40,78,"中央",1,0.62,0],
          [58,78,"东站",0,0.78,0],
          [76,78,"科创园",0,0.92,0],
          [94,78,"机场",0,1.05,0],
          [40,54,"北苑",0,0.9,1],
          [58,54,"美术馆",0,1.05,1],
          [76,54,"科技城",0,1.2,1],
          [92,54,"保税区",0,1.35,1],
          [12,30,"西港",0,1.05,2],
          [30,30,"河桥",0,1.2,2],
          [52,30,"旧城",0,1.35,2],
          [72,30,"南站",0,1.5,2],
          [90,30,"港区",0,1.65,2]
        ],
        cam: { from: 1.0, to: 1.04 },
      },
    ],
  ],

  captions: [],
};
