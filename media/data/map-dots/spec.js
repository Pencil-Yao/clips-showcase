// map-dots - 地图落点
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "map-dots",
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
        style: "mapDots",
        title: "地图落点",
        sub: "地点落在坐标网格上 · 最密的一片被圈出来 · 示意数据",
        scale: "一格 = 2 公里",
        points: [[20,28],[22,29],[21,31],[23,32],[20,33],[22,35],[21,27],[24,30],[60,56],[63,60],[61,62],[65,57],[8,80],[12,84],[10,76],[40,14],[44,18],[42,22],[78,20],[82,24],[80,16],[88,40],[85,44],[90,38],[35,58],[38,62],[33,66],[48,80],[52,84],[50,76],[15,12],[18,8],[70,86],[74,82],[76,88],[55,40],[58,36],[30,78],[28,84],[45,60],[12,50],[16,46],[68,30],[66,34],[90,80],[86,84],[20,60],[24,56],[46,30],[50,26],[80,60],[84,64]],
        cam: { from: 1.0, to: 1.04 },
      },
    ],
  ],

  captions: [],
};
