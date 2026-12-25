// round-collapse - 轨道塌缩
//
// Single-scene spec: lifted from scene 31 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Round } from "./blocks.js";

export default {
  title: "round-collapse",
  bpm: 120,
  beats: 5,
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
      Round,
      0,
      5,
{
        text: "SOLGRID",
        speed: 10,
        radiusX: 760,
        radiusY: 400,
        cardWidth: 360,
        exit: { type: "collapse", beats: 2 },
        clips: [
          "web/skills/cases/clips/case-02.mp4",
          "web/skills/cases/clips/case-03.mp4",
          "web/skills/cases/clips/case-06.mp4",
          "web/skills/cases/clips/case-07.mp4",
          "web/skills/cases/clips/case-08.mp4",
          "web/skills/cases/clips/case-11.mp4",
          "web/skills/cases/clips/case-12.mp4",
          "web/skills/cases/clips/case-13.mp4",
          "web/skills/cases/clips/case-14.mp4",
          "web/skills/cases/clips/case-18.mp4",
          "web/skills/cases/clips/case-19.mp4",
          "web/skills/cases/clips/case-20.mp4",
          "web/skills/cases/clips/case-24.mp4",
          "web/skills/cases/clips/case-25.mp4",
        ],
      },
    ],
  ],

  captions: [],
};
