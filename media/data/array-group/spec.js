// array-group - 数组分组
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "array-group",
  bpm: 120,
  beats: 6.5,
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
      6.5,
{
        style: "arrayGroup",
        title: "数组分组",
        sub: "groupBy(region) · 9 个城市 · 示意数据",
        left: "原数组",
        ruleText: "按区域分组",
        items: [["杭州","华东"],["上海","华东"],["南京","华东"],["北京","华北"],["天津","华北"],["广州","华南"],["深圳","华南"],["成都","西南"],["重庆","西南"]],
        cam: { from: 1.04, to: 1.0 },
      },
    ],
  ],

  captions: [],
};
