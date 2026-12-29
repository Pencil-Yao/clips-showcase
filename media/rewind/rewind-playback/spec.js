// rewind-playback - 倒放自己
//
// Single-scene spec: lifted from scene 65 of clips/master/spec.js, with the beats
// rebased to zero. The relative timing inside the scene is unchanged, so this scene can be
// previewed and rendered on its own and comes out identical to that scene in the master film.
//
// Palette: 配色板.jpg - 底·浅灰蓝 #F6F8FE / 主体·深黑 #0B0F14 / 强调·黄绿 #C6FF3D
import { Rewind, Words } from "./blocks.js";

export default {
  title: "rewind-playback",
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
      Rewind,
      0,
      5,
{
        label: "PLAYBACK",
        inner:     {
      title: "Solgrid - the opening",
      bpm: 120,
      beats: 41.5,
      fps: 24,
      hud: false,
      logo: "log.svg",

      scenes: [
        [
          Words,
          0,
          3,
{        charge: true,
        shots: [
          { at: 2.9, style: "cut", text: " ", fx: "none" },
        ],
      }
        ],
        [
          Words,
          3,
          6,
{        burst: { at: 0, explode: 0.18, color: "accent", dur: 1.0 },
        shots: [
          { at: 5.9, style: "cut", text: " ", fx: "none" },
        ],
      }
        ],
        [
          Words,
          6,
          10.5,
{        shots: [
          { at: 6.5, style: "punch3d", text: "YOUR AGENT", fx: "hit", big: true },
        ],
      }
        ],
        [
          Words,
          10.5,
          15,
{        shots: [
          { at: 11, style: "slam", text: "COPY A PROMPT", size: 300, fx: "hit", echo: false, big: true },
        ],
      }
        ],
        [
          Words,
          15,
          20,
{        shots: [
          { at: 15.5, style: "cut", text: "VIDEO", color: "accent", size: 420, rot: -3, fx: "beat", echo: false },
          { at: 16.5, style: "cut", text: "IMAGE", ground: "paper", size: 420, rot: 3, fx: "beat", echo: false },
          { at: 17.5, style: "cut", text: "WEBSITE", size: 360, rot: -2, fx: "beat", echo: false },
          { at: 18.5, style: "cut", text: "AUDIO", color: "accent", size: 460, rot: 4, fx: "beat", echo: false },
        ],
        exit: { type: "flash", at: 19.5 },
      }
        ],
        [
          Words,
          20,
          24.5,
{        shots: [
          { at: 20.2, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "cut", fx: "beat", echo: false, from: 1 },
          { at: 21, style: "cut", text: "SOLGRID", size: 300, color: "accent", in: "cut", fx: "beat", echo: false, from: 1 },
          { at: 21.8, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "cut", fx: "beat", echo: false, from: 1 },
          { at: 22.6, style: "cut", text: "SOLGRID", size: 300, color: "accent", in: "cut", fx: "beat", echo: false, from: 1 },
          { at: 23.4, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "cut", fx: "beat", echo: false, from: 1 },
        ],
      }
        ],
        [
          Words,
          24.5,
          29,
{        shots: [
          { at: 24.7, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "whipX", fx: "beat", echo: false, from: 1 },
          { at: 25.5, style: "cut", text: "SOLGRID", size: 300, color: "accent", in: "whipX", fx: "beat", echo: false, from: 1 },
          { at: 26.3, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "whipX", fx: "beat", echo: false, from: 1 },
          { at: 27.1, style: "cut", text: "SOLGRID", size: 300, color: "accent", in: "whipX", fx: "beat", echo: false, from: 1 },
          { at: 27.9, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "whipX", fx: "beat", echo: false, from: 1 },
        ],
      }
        ],
        [
          Words,
          29,
          33.5,
{        shots: [
          { at: 29.2, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "whipXr", fx: "beat", echo: false, from: 1 },
          { at: 30, style: "cut", text: "SOLGRID", size: 300, color: "accent", in: "whipXr", fx: "beat", echo: false, from: 1 },
          { at: 30.8, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "whipXr", fx: "beat", echo: false, from: 1 },
          { at: 31.6, style: "cut", text: "SOLGRID", size: 300, color: "accent", in: "whipXr", fx: "beat", echo: false, from: 1 },
          { at: 32.4, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "whipXr", fx: "beat", echo: false, from: 1 },
        ],
      }
        ],
        [
          Words,
          33.5,
          38,
{        shots: [
          { at: 33.7, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "whipY", fx: "beat", echo: false, from: 1 },
          { at: 34.5, style: "cut", text: "SOLGRID", size: 300, color: "accent", in: "whipY", fx: "beat", echo: false, from: 1 },
          { at: 35.3, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "whipY", fx: "beat", echo: false, from: 1 },
          { at: 36.1, style: "cut", text: "SOLGRID", size: 300, color: "accent", in: "whipY", fx: "beat", echo: false, from: 1 },
          { at: 36.9, style: "cut", text: "CONNECT", size: 300, color: "accent", in: "whipY", fx: "beat", echo: false, from: 1 },
        ],
      }
        ],
        [
          Words,
          38,
          41.5,
{
        shots: [
          { at: 38.4, style: "punch3d", text: "MAKE ANY", size: 280, color: "accent", fx: "hit", echo: false, big: true },
        ],
      },
        ],
      ],

      captions: [],
    },
      },
    ],
  ],

  captions: [],
};
