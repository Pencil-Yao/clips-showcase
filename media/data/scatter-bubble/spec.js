// scatter-bubble - 散点气泡
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "scatter-bubble",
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
        style: "scatterBubble",
        title: "散点气泡",
        sub: "两个量纲的关系 · 气泡大小是第三个量纲 · 示意数据",
        xLabel: "客单价（元）",
        yLabel: "复购率",
        items: [["杭州",82,61,26],["北京",64,74,20],["上海",93,86,32],["广州",45,49,15],["成都",57,38,17],["深圳",86,69,23],["武汉",49,66,14],["西安",38,29,12],["南京",72,55,19],["重庆",33,17,11]],
        cam: { from: 1.0, to: 1.04 },
      },
    ],
  ],

  captions: [],
};
