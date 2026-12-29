// type-filter - 网格收敛
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "type-filter",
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
        style: "typeFilter",
        title: "网格收敛",
        sub: "type & filter · 21 张卡片 · 示意数据",
        query: "转场",
        cols: 6,
        cards: [["硬切转场","剪辑"],["叠化转场","剪辑"],["字幕模板","字幕"],["配乐卡点","音频"],["片头动画","片头"],["转场预设","预设"],["镜头推近","运镜"],["标题入场","文字"],["颗粒质感","质感"],["空镜素材","素材"],["数据图表","图表"],["流程连线","图示"],["品牌落版","片尾"],["转场音效","音频"],["节拍网格","节奏"],["双行字幕","字幕"],["画中画","版式"],["循环动效","动效"],["静帧海报","海报"],["旋转入场","运镜"],["反转镜头","运镜"]],
        cam: { from: 1.0, to: 1.03 },
      },
    ],
  ],

  captions: [],
};
