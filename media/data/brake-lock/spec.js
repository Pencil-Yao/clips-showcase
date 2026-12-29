// brake-lock - 急刹准星咬合
//
// Single-scene spec: this one scene on its own, with the beats rebased to zero.
// The relative timing inside the scene is unchanged, so the clip can be previewed and
// rendered on its own; the master film is an archive and is not part of this any more.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Data } from "./blocks.js";

export default {
  title: "brake-lock",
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
        style: "brakeLock",
        title: "急刹准星咬合",
        sub: "长卷 × 准星 · 同帧共振 · 示意数据",
        target: 10,
        rows: [["v1.4","模板预览","05-06"],["v1.5","资产标签","05-13"],["v1.6","离线渲染","05-20"],["v1.7","快捷键面板","05-27"],["v1.8","字幕轨","06-03"],["v1.9","镜头预设","06-10"],["v2.0","渲染农场","06-17"],["v2.1","音频混合","06-24"],["v2.2","导出规格","07-01"],["v2.3","批量命名","07-08"],["v2.4","动效工作台","07-15"],["v2.5","案例片自动生成","07-22"],["v2.6","参数继承","07-29"],["v2.7","质检报告","08-05"],["v2.8","体积压缩","08-12"],["v2.9","发布预演","08-19"],["v3.0","一句话成片","08-26"]],
        cam: { from: 1.0, to: 1.02 },
      },
    ],
  ],

  captions: [],
};
