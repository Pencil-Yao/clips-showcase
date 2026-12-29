// array-sort - 数组排序
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "array-sort",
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
        style: "arraySort",
        title: "数组排序",
        sub: "sort(values) · 8 个城市 · 示意数据",
        left: "原数组",
        right: "排序后",
        items: [["杭州",42],["北京",78],["广州",56],["成都",91],["武汉",33],["西安",67],["南京",25],["上海",48]],
        cam: { from: 1.0, to: 1.05 },
      },
    ],
  ],

  captions: [],
};
