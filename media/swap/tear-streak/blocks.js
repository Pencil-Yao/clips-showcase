// blocks.js: the scene blocks a kinetic film is assembled from. Each block is a class placed on the beat grid in
// spec.js as [Block, startBeat, endBeat, options]. Blocks with a nominal length (static N, in beats) scale their
// internal timing to the span they are given; sequencing blocks (Words, Strike, Cuts) take absolute beats.
// v2 rule built into every block: nothing parks. The camera always moves, a new idea lands every beat or half
// beat, and transitions are moves (whip, zoom through a letter, slot reel, collapse), not fades.
import {
  W,
  H,
  B,
  C,
  DUR,
  FPS,
  E,
  clamp,
  lerp,
  tw,
  env,
  rng,
  mixc,
  rgba,
  el,
  vis,
  set,
  at,
  type,
  styleType,
  letters,
  extrude,
  tumble,
  slices,
  glitch,
} from "./core.js";

// ---------- helpers (exported for custom blocks) ----------
const NS = "http://www.w3.org/2000/svg";
export function svg(tag, parent, attrs = {}) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
export const qb = (a, b, c, u) => {
  const v = 1 - u;
  return [
    v * v * a[0] + 2 * v * u * b[0] + u * u * c[0],
    v * v * a[1] + 2 * v * u * b[1] + u * u * c[1],
  ];
};
export const cb = (a, b, c, d, u) => {
  const v = 1 - u;
  return [
    v * v * v * a[0] +
      3 * v * v * u * b[0] +
      3 * v * u * u * c[0] +
      u * u * u * d[0],
    v * v * v * a[1] +
      3 * v * v * u * b[1] +
      3 * v * u * u * c[1] +
      u * u * u * d[1],
  ];
};
// Reparametrise any curve by arc length, so a comet moves at the speed its easing says.
export function arcLen(fn, n = 400) {
  const P = [],
    L = [0];
  for (let i = 0; i <= n; i++) {
    P.push(fn(i / n));
    if (i)
      L.push(
        L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]),
      );
  }
  const tot = L[n];
  const f = (u) => {
    const d = clamp(u) * tot;
    let lo = 0,
      hi = n;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (L[m] < d) lo = m;
      else hi = m;
    }
    const s = (d - L[lo]) / (L[hi] - L[lo] || 1);
    return [lerp(P[lo][0], P[hi][0], s), lerp(P[lo][1], P[hi][1], s)];
  };
  f.len = tot;
  return f;
}
export const polyline = (pts) =>
  arcLen((u) => {
    const n = pts.length - 1,
      x = clamp(u) * n,
      i = Math.min(n - 1, Math.floor(x)),
      s = x - i;
    return [
      lerp(pts[i][0], pts[i + 1][0], s),
      lerp(pts[i][1], pts[i + 1][1], s),
    ];
  }, pts.length * 60);
export const chamferPts = (x, y, w, h, c) => [
  [x + c, y],
  [x + w - c, y],
  [x + w, y + c],
  [x + w, y + h - c],
  [x + w - c, y + h],
  [x + c, y + h],
  [x, y + h - c],
  [x, y + c],
  [x + c, y],
];
export const ptsAttr = (P) =>
  P.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");
export const shake = (a, amp = 10, k = 16, w = 64) =>
  a < 0 ? 0 : amp * Math.exp(-k * a) * Math.sin(w * a);
export const GLYPHS = "{}<>/;=()[]*+".split("");
export const fmt = (n) => n.toLocaleString("en-US");
export const meas = (e) => [e.offsetWidth, e.offsetHeight];
// position of an element relative to an ancestor (offsetLeft alone is relative to the nearest transformed parent)
export function relPos(e, root) {
  let x = 0,
    y = 0;
  for (let n = e; n && n !== root; n = n.offsetParent) {
    x += n.offsetLeft;
    y += n.offsetTop;
    if (n.offsetParent === null) break;
  }
  return [x, y];
}
// {chars}, {lines}, {frames} and {seconds} in on-screen text are filled from the film itself, so the numbers stay true
export const fillVars = (f, v) =>
  String(v)
    .replace("{chars}", fmt(f.src.chars ?? (f.src.code || "").length))
    .replace("{lines}", fmt(f.src.lines || 0))
    .replace("{frames}", fmt(Math.round(DUR * FPS)))
    .replace("{seconds}", String(Math.round(DUR)));
export const punch = (t, t0, k = 9) => (t < t0 ? 0 : Math.exp(-k * (t - t0)));
// palette names ('bg', 'paper', 'accent', 'hot', 'ink') or any CSS colour
export const cc = (c) => (c && C[c]) || c;
const isLight = (g) => !!g && g !== "bg" && g !== C.bg;
const typeOn = (g) => (isLight(g) ? C.ink : C.paper);
export function glowDot(x, cx, cy, r, a = 1, color = C.accent) {
  if (a <= 0) return;
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, r * 3.4);
  g.addColorStop(0, rgba(C.tint, a));
  g.addColorStop(0.22, rgba(C.tint2, 0.95 * a));
  g.addColorStop(0.45, rgba(color, 0.55 * a));
  g.addColorStop(1, rgba(color, 0));
  x.save();
  x.globalCompositeOperation = "lighter";
  x.fillStyle = g;
  x.beginPath();
  x.arc(cx, cy, r * 3.4, 0, 7);
  x.fill();
  x.restore();
}
// slot-reel number: every digit is a column of 0-9 that spins down and settles on its target
export function reel(parent, text, o) {
  const row = el("div", parent, "abs reel");
  styleType(row, o);
  row.cols = [];
  for (const ch of String(text)) {
    if (!/\d/.test(ch)) {
      el("span", row, "rch").textContent = ch;
      continue;
    }
    const c = el("span", row, "rcol"),
      inner = el("span", c, "rin");
    inner.textContent = Array.from({ length: 30 }, (_, i) => i % 10).join("\n");
    const probe = el("span", row, "rch");
    probe.textContent = ch;
    c.style.width = probe.offsetWidth + "px";
    probe.remove();
    row.cols.push({ inner, d: +ch });
  }
  return row;
}
export function spinReel(row, t, t0, dur = 0.7, stagger = 0.07) {
  row.cols.forEach((c, i) => {
    const u = E.outCubic(clamp((t - t0 - i * stagger) / dur)),
      pos = (20 + c.d) * u;
    set(c.inner, "transform", `translateY(${(-pos).toFixed(4)}em)`);
  });
}
// a bright band that sweeps across a face (background-clip text)
export function sheen(face, base) {
  Object.assign(face.style, {
    backgroundImage: `linear-gradient(100deg, ${base} 40%, #FFFFFF 47%, ${C.tint} 50%, ${base} 57%)`,
    backgroundSize: "320% 100%",
    webkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent",
    backgroundPosition: "100% 0",
  });
}
// camera that flies through the counter of a glyph: P = the glyph's centre in stage coordinates
function zoomThrough(t, ta, tb, P, base) {
  const z = tw(t, ta, tb, E.inExpo);
  if (z <= 0) return null;
  const s0 = base.s || 1,
    S = s0 * Math.exp(Math.log(70) * z),
    m = E.inOutCubic(clamp(z * 1.5));
  const tx = lerp(960 + s0 * (P[0] - 960), 960, m),
    ty = lerp(540 + s0 * (P[1] - 540), 540, m);
  return {
    x: P[0] - 960 - (tx - 960) / S,
    y: P[1] - 540 - (ty - 540) / S,
    s: S,
    r: (base.r || 0) * (1 - clamp(z * 3)),
  };
}
// the centre of a glyph's counter (the hole of an O, 0, D...) inside a letters() element placed at (cx, cy)
function counterOf(L, i, cx, cy, size) {
  const sp = L.spans[i],
    [w, h] = meas(L.e);
  return [
    cx - w / 2 + sp.offsetLeft + sp.offsetWidth / 2,
    cy - h / 2 + 0.48 * size,
  ];
}
// punch effects on an entrance: hit 1 = flash and shake, hit 2 = rays, ring and sparks too
function hitFx(f, t0, o = {}) {
  const hit = o.hit ?? 1,
    g = o.ground,
    light = isLight(g);
  if (!hit) return;
  // a big flash and a shake that lasts long enough to read on screen
  // the shake is the camera itself: amplitude in px, k the decay (lower = longer)
  f.shake(t0, hit > 1 ? 34 : 30, hit > 1 ? 5 : 5.5);
  f.shake(t0 + 0.09, hit > 1 ? 16 : 13, 9);
  f.bump(t0, 0.03 + 0.025 * hit);
  f.fast(t0 - 0.03, t0 + 0.28, hit > 1 ? 12 : 8);
  if (hit > 1) {
    const rc = light ? C.ink : o.rayColor ? cc(o.rayColor) : C.paper;
    f.ray({
      t0,
      dur: 0.55,
      color: rc,
      n: 90,
      r0: 120,
      r1: 1600,
      w: 2.6,
      screen: true,
      seed: Math.round(t0 * 97),
      ...(light ? { blend: "source-over", alpha: 0.5 } : {}),
    });
    f.ring({
      t0,
      dur: 0.5,
      r0: 40,
      r1: 1100,
      w: 16,
      color: light ? C.ink : C.accent,
      screen: true,
      ...(light ? { blend: "source-over", alpha: 0.45 } : {}),
    });
    if (o.at)
      f.burst({
        t0,
        x: o.at[0],
        y: o.at[1],
        n: 44,
        speed: 1700,
        life: 0.55,
        w: 3.3,
        seed: Math.round(t0 * 13),
        ...(light ? { color: C.ink, blend: "source-over" } : {}),
      });
    f.flash({
      t0,
      dur: 0.24,
      rise: 0.015,
      color: C.accent,
      peak: light ? 0.12 : 0.24,
    });
  } else {
    f.flash({
      t0,
      dur: 0.22,
      rise: 0.012,
      color: "#FFFFFF",
      peak: light ? 0.36 : 0.58,
    });
    f.flash({
      t0: t0 + 0.07,
      dur: 0.12,
      rise: 0.006,
      color: "#FFFFFF",
      peak: light ? 0.18 : 0.3,
    });
  }
}

// ---------- base ----------
export class Scene {
  static N = 0;
  constructor(f, k0, k1, o = {}) {
    this.f = f;
    this.k0 = k0;
    this.k1 = k1;
    this.o = o;
    this.t0 = B(k0);
    this.t1 = B(k1);
    this.sc = this.constructor.N ? (k1 - k0) / this.constructor.N : 1;
    this.pre = o.pre || 0;
    this.post = o.post || 0;
    this.dir = o.dir || 1;
    this.root = el("div", f.scenesEl, "scene");
    this.build();
    // transitions owned by the spec: whipIn: [dx, dy, dur, roll] lands this block, whipOut leaves it
    if (o.whipIn) f.whip(this.t0, ...o.whipIn);
    if (o.whipOut) f.whip(this.t1, ...o.whipOut);
  }
  // a beat offset inside the scene, scaled to its span, as seconds
  k(rel) {
    return B(this.k0 + rel * this.sc);
  }
  build() {}
  update() {}
  // default camera: a slow push with a little roll, so no shot is ever locked off
  cam(t) {
    const u = clamp((t - this.t0) / (this.t1 - this.t0));
    return { s: 1 + 0.06 * E.inOutCubic(u), r: this.dir * lerp(-0.7, 0.7, u) };
  }
}

// ---------- Words: kinetic type, one idea per beat ----------
// shots: [{ at, style, text, ground, color, size, wdth, in, fx, ... }]
//   style: 'punch3d' (extruded, flies out of depth) | 'slam' (huge, letters tumble, ghost rows) |
//          'stack' ([kicker, word], word slams half a beat later, accent bar) | 'pair' ([line1, line2] from both sides) |
//          'split' ([small, big] big word slams from the right; scramble, glitch, note, code backdrop) | 'cut' (a hard cut word)
//   in: 'cut' | 'whipX' | 'whipY' | 'whipXr'   fx: 'punch' | 'hit' | 'none'
// charge: true = converging speed lines into a glowing point before the first shot
// burst: { at, explode, color, rays, dur } = a coloured point swells, pops, then light rays scatter outward
// exit: { type: 'zoom', at, char } (fly through the counter of a letter of the last shot) | { type: 'collapse', at } | { type: 'flash', at }
export class Words extends Scene {
  build() {
    const f = this.f,
      o = this.o;
    this.root.classList.add("persp");
    this.shots = o.shots.map((s, i) => {
      s = {
        ...s,
        t: B(s.at),
        te: B(i < o.shots.length - 1 ? o.shots[i + 1].at : this.k1),
        i,
      };
      const g = s.ground ? cc(s.ground) : null;
      s.tf = s.flip ? B(s.at + s.flip.at) : null;
      if (g) f.ground(s.t, s.tf ?? s.te, g);
      if (s.flip) {
        if (s.flip.ground) f.ground(s.tf, s.te, cc(s.flip.ground));
        f.cut(s.tf);
        f.shake(s.tf, 10);
        f.bump(s.tf, 0.04);
      }
      s.col = cc(s.color) || typeOn(s.ground);
      const sh = SHOTS[s.style || "slam"](this, s);
      if (s.in === "whipX") f.whip(s.t, 1650, 0, 0.12, 2);
      else if (s.in === "whipXr") f.whip(s.t, -1650, 0, 0.12, -2);
      else if (s.in === "whipY") f.whip(s.t, 0, 1150, 0.12);
      else if (i > 0 || !o.charge) f.cut(s.t);
      const fx = s.fx || "hit",
        ht = sh.hitT ?? s.t;
      if (fx === "beat") {
        const half = s.at % 1 !== 0;
        f.shake(ht, half ? 8 : 12);
        f.bump(ht, half ? 0.03 : 0.05);
        f.fast(ht, ht + 0.12, 8);
      } else
        hitFx(f, ht, {
          hit: fx === "punch" ? 2 : fx === "hit" ? 1 : 0,
          ground: s.ground,
          at: sh.hitAt || [960, s.y || 540],
        });
      if (fx !== "none")
        f.cue(
          ht,
          s.cue || (fx === "punch" ? (s.big ? "impact_big" : "impact") : "hit"),
          s.gain ?? (fx === "punch" ? 1 : s.at % 1 ? 0.7 : 0.9),
        );
      if (fx === "punch") f.cue(ht + 0.02, "sparkle", 0.4);
      return { s, ...sh };
    });
    // handoff: the outgoing shot hands the word over to the next one, letter by letter
    this.handoffs = [];
    if (o.handoff)
      for (let i = 1; i < this.shots.length; i++)
        this.handoffs.push({
          prev: this.shots[i - 1],
          t0: this.shots[i].s.t,
          dur: o.handoffDur ?? 0.34,
          step: o.handoffStep ?? 0.035,
        });
    if (o.charge) {
      const first = this.shots[0].s.t;
      f.ray({
        t0: this.t0,
        dur: first - this.t0,
        inward: true,
        color: C.accent,
        n: 80,
        r0: 26,
        r1: 1150,
        w: 2,
        rate: 2.4,
        screen: true,
        seed: 2,
      });
      f.paint((x, t) => {
        if (t < this.t0 || t > first + 0.03) return;
        const q = clamp((t - this.t0) / (first - this.t0));
        glowDot(
          x,
          960,
          540,
          4 + 10 * q * q + Math.sin(t * 46) * 1.5 * q,
          Math.min(1, (t - this.t0) * 8),
        );
      }, true);
      f.cue(first, "suck", 0.45, { end: first });
    }
    if (o.burst) {
      // opening: a brand-coloured point swells, explodes, then white light rays scatter across the frame
      const col = Array.isArray(o.burst.color)
          ? `rgb(${o.burst.color.join(",")})`
          : cc(o.burst.color) || C.accent,
        b0 = B(this.k0 + (o.burst.at ?? 0)),
        ex = b0 + (o.burst.explode ?? 0.16),
        dur = o.burst.dur ?? 0.95;
      f.paint((x, t) => {
        if (t < b0 || t > ex + 0.5) return;
        if (t <= ex) {
          const q = clamp((t - b0) / Math.max(0.06, ex - b0));
          glowDot(
            x,
            960,
            540,
            3 + 9 * q * q + Math.sin(t * 52) * 1.2,
            clamp(q * 1.6),
            col,
          );
        } else {
          const q = clamp((t - ex) / 0.5);
          glowDot(x, 960, 540, 3 + 26 * (1 - q), (1 - q) * 0.9, col);
        }
      }, true);
      f.flash({ t0: ex, dur: 0.3, rise: 0.01, color: col, peak: 0.18 });
      f.flash({
        t0: ex + 0.02,
        dur: 0.2,
        rise: 0.01,
        color: "#FFFFFF",
        peak: 0.22,
      });
      f.ring({
        t0: ex,
        dur: 0.75,
        cx: 960,
        cy: 540,
        r0: 12,
        r1: 980,
        w: 12,
        color: col,
        alpha: 0.55,
      });
      f.ring({
        t0: ex + 0.05,
        dur: 0.9,
        cx: 960,
        cy: 540,
        r0: 8,
        r1: 760,
        w: 3,
        color: "#FFFFFF",
        alpha: 0.4,
      });
      f.ray({
        t0: ex,
        dur,
        inward: false,
        color: "#FFFFFF",
        n: 96,
        r0: 28,
        r1: 1560,
        w: 2.2,
        alpha: 0.9,
        seed: 17,
        screen: true,
      });
      f.ray({
        t0: ex + 0.05,
        dur: dur * 1.15,
        inward: false,
        color: C.tint,
        n: 64,
        r0: 18,
        r1: 1420,
        w: 1.3,
        alpha: 0.6,
        seed: 23,
        screen: true,
      });
      f.cue(ex, "impact_big", 0.9);
      f.cue(ex + 0.03, "sparkle", 0.5);
    }
    const ex = o.exit;
    if (ex) {
      this.exT = B(ex.at ?? this.k1 - 0.9);
      const last = this.shots[this.shots.length - 1];
      if (ex.type === "zoom") {
        this.zP = last.counter(ex.char ?? 1);
        f.smear(this.exT + 0.1, this.t1, 2.2);
        f.fast(this.exT, this.t1, 12);
        f.cue(this.exT, "whoosh_big", 0.85);
      }
      if (ex.type === "collapse") {
        this.exE = B(ex.end ?? this.k1 - 0.4);
        f.fast(this.exT, this.exE + 0.05, 10);
        f.cue(this.exT, "suck", 0.7, { end: this.exE });
        f.comet({
          t0: this.exE - B(0.1),
          t1: this.exE,
          path: () => [960, 540],
          ease: E.lin,
          tail: 0.01,
          size: 11,
          hold: B(0.4),
          fade: 0.03,
        });
      }
      if (ex.type === "flash") {
        f.flash({
          t0: this.exT,
          dur: this.t1 - this.exT,
          rise: (this.t1 - this.exT) / 2,
          color: "#FFFFFF",
          peak: 1,
        });
        f.cut(this.exT);
        f.cue(this.exT, "whoosh_big", 0.6);
      }
    }
  }
  cam(t) {
    const base = super.cam(t);
    if (this.zP) {
      const z = zoomThrough(t, this.exT, this.t1, this.zP, base);
      if (z) return z;
    }
    return base;
  }
  update(t) {
    const ho = this.handoffs || [];
    for (const sh of this.shots) {
      let on = t >= sh.s.t - 0.01 && t < sh.s.te;
      // an outgoing shot stays alive through its handoff
      for (const h of ho)
        if (h.prev === sh) on = on || (t >= h.t0 - 0.01 && t < h.t0 + h.dur);
      vis(sh.g, on);
      if (on) sh.update(t);
    }
    // the outgoing letters lift away one by one
    for (const h of ho) {
      if (t < h.t0 - 0.01 || t > h.t0 + h.dur) continue;
      const spans = h.prev.g.querySelectorAll(".ch");
      spans.forEach((e, k) => {
        const u = tw(t, h.t0 + k * h.step, h.t0 + k * h.step + 0.28, E.outCubic);
        set(e, "transform", "translateY(" + (-110 * u).toFixed(1) + "px)");
        set(e, "opacity", (1 - clamp(u * 1.25)).toFixed(3));
      });
    }
    if (this.o.exit?.type === "collapse") {
      const last = this.shots[this.shots.length - 1],
        c = tw(t, this.exT, this.exE, E.inExpo);
      set(last.g, "transformOrigin", "960px 540px");
      set(last.g, "transform", `scale(${lerp(1, 0, c).toFixed(4)})`);
      set(last.g, "opacity", (1 - clamp((c - 0.7) / 0.3)).toFixed(3));
    }
  }
}
const fitTo = (w, max = 1760) => Math.min(1, max / Math.max(1, w));
const SHOTS = {
  punch3d(b, s) {
    const size = s.size || 360,
      wd = s.wdth || 118;
    const g = el("div", b.root, "abs p3d", {
      left: "960px",
      top: (s.y || 540) + "px",
    });
    // echo: false drops the three ghost copies behind the word, so the demo shows the effect alone
    const echo =
      s.echo === false
        ? []
        : [3, 2, 1].map((i) =>
            type(g, s.text, {
              size,
              wdth: wd,
              stroke: 2.5,
              color: rgba(s.col, 0.1 + 0.1 * (3 - i)),
              cls: "abs",
            }),
          );
    const X = extrude(g, s.text, {
      size,
      wdth: wd,
      layers: 30,
      depth: size * 0.3,
      face: s.col,
    });
    X.classList.add("abs");
    const [w, h] = meas(X.face),
      fit = fitTo(w);
    return {
      g,
      update(t) {
        const u = tw(t, s.t, s.t + 0.3, E.outExpo),
          dr = clamp((t - s.t) / Math.max(0.3, s.te - s.t)),
          z = lerp(-2600, 0, u) + 160 * dr;
        set(
          g,
          "transform",
          `translateZ(${z.toFixed(1)}px) rotateX(${lerp(14, 2, u).toFixed(2)}deg) rotateY(${(lerp(-18, 0, u) + 9 * dr).toFixed(2)}deg) scale(${fit})`,
        );
        set(X, "transform", `translate(${-w / 2}px,${-h / 2}px)`);
        echo.forEach((e, i) => {
          const ul = tw(t - (3 - i) * 0.05, s.t, s.t + 0.3, E.outExpo),
            zl = lerp(-2600, 0, ul) - (3 - i) * 170;
          set(
            e,
            "transform",
            `translate(${-w / 2}px,${-h / 2}px) translateZ(${(zl - z).toFixed(1)}px)`,
          );
          set(e, "opacity", tw(t, s.t, s.t + 0.12).toFixed(3));
        });
      },
    };
  },
  slam(b, s) {
    const size = s.size || 430,
      wd = s.wdth || 112,
      y = s.y || 540;
    const g = el("div", b.root, "abs full");
    const echo =
      s.echo === false
        ? []
        : [-2, -1, 1, 2].map((k) => ({
            k,
            e: type(g, s.text, {
              size,
              wdth: wd,
              stroke: 3,
              color: rgba(s.col, Math.abs(k) === 1 ? 0.32 : 0.16),
              cls: "abs",
            }),
          }));
    const L = letters(g, s.text, {
      size,
      wdth: wd,
      color: s.col,
      cls: "abs",
      glow: s.glow,
      stroke: s.stroke || 0,
    });
    const fit = fitTo(L.e.offsetWidth),
      text = [...s.text];
    if (s.dot) {
      // the last character becomes a brand-coloured dot
      const last = L.spans[L.spans.length - 1];
      last.textContent = "\u2022";
      last.style.color = C.accent;
      last.style.fontSize = Math.round(size * 0.55) + "px";
      text[text.length - 1] = "\u2022";
    }
    // a comment line typed out under the word, and a one-shot channel tear
    const note = s.note ? el("div", g, "abs mono note") : null,
      glt = s.glitch != null ? B(s.at + s.glitch) : null;
    if (glt) {
      b.f.invert(glt, 0.07);
      b.f.shake(glt, 9);
    }
    const scr = s.scramble
      ? [B(s.at + s.scramble[0]), B(s.at + s.scramble[1])]
      : null;
    (s.inverts || []).forEach((k) => {
      b.f.invert(B(s.at + k) + 1 / 60, 2 / 60);
      b.f.shake(B(s.at + k), 8);
      b.f.bump(B(s.at + k), 0.03);
    });
    if (scr) b.f.cue(scr[0], "glitch", 0.45);
    if (s.glyphs)
      b.f.burst({
        t0: s.t,
        x: 1150,
        y,
        n: 20,
        speed: 1100,
        life: 0.9,
        g: 600,
        glyphs: GLYPHS,
        gsize: 40,
        color: s.col,
        alpha: 0.85,
        seed: 133 + s.i,
        blend: "source-over",
      });
    const fc = s.flip ? cc(s.flip.color) || typeOn(s.flip.ground) : null;
    return {
      g,
      counter: (i) => counterOf(L, i, 960, y, size * fit),
      update(t) {
        const a = t - s.t,
          sl = tw(t, s.t, s.t + 0.16, E.outExpo);
        if (fc) {
          const col = t >= s.tf ? fc : s.col;
          set(L.e, "color", col);
          echo.forEach(({ k, e }) =>
            styleType(e, {
              size,
              wdth: wd,
              stroke: 3,
              color: rgba(col, Math.abs(k) === 1 ? 0.32 : 0.16),
            }),
          );
        }
        if (scr) {
          const rr = rng(Math.floor((t - s.t) * 30) + 3);
          L.spans.forEach((sp, i) => {
            const turn = t > scr[0] + i * B(0.2) && t < scr[1];
            const ch =
              turn && rr() < 0.7
                ? GLYPHS[Math.floor(rr() * GLYPHS.length)]
                : text[i];
            if (sp.textContent !== ch) sp.textContent = ch;
          });
        }
        // the glitch beat tears the channels apart for a fifth of a second
        const gl = glt != null && t >= glt && t < glt + 0.2;
        let jx = 0;
        if (gl) {
          const rg = rng(Math.floor((t - s.t) * 60) + 11);
          jx = (rg() - 0.5) * 30;
          set(
            L.e,
            "textShadow",
            "18px 0 rgba(255,40,70,.85), -18px 0 rgba(40,200,255,.75)",
          );
        } else if (glt != null)
          set(
            L.e,
            "textShadow",
            s.glow
              ? `0 0 ${s.glow}px ${rgba(C.accent, 0.55)}, 0 0 ${s.glow * 2.6}px ${rgba(C.accent, 0.28)}`
              : "",
          );
        if (note) {
          const n = Math.floor(
            tw(
              t,
              B(s.at + (s.noteAt ?? 1)),
              B(s.at + (s.noteAt ?? 1)) + 0.42,
              E.lin,
            ) * s.note.length,
          );
          note.textContent =
            s.note.slice(0, n) + (n > 0 && n < s.note.length ? "\u258d" : "");
          set(note, "transform", at(960, y + (L.e.offsetHeight * fit) / 2 + 64));
        }
        set(
          L.e,
          "transform",
          at(
            960 + jx,
            y,
            `scale(${(lerp(s.from ?? 1.3, 1, sl) * (1 + 0.05 * a) * fit).toFixed(4)})`,
          ),
        );
        if (s.tumble !== false)
          tumble(L.spans, t, s.t, {
            stagger: 0.018,
            dur: 0.2,
            rot: 30,
            dy: -90,
            seed: 12 + s.i,
            from: 0.6,
          });
        echo.forEach(({ k, e }) => {
          const dir = (k > 0 ? 1 : -1) * (Math.abs(k) === 1 ? 1 : -1);
          set(
            e,
            "transform",
            at(
              960 + dir * (60 + a * 460),
              y + k * size * 0.8 * fit,
              `scale(${fit})`,
            ),
          );
          set(
            e,
            "opacity",
            tw(
              t,
              s.t + 0.03 * Math.abs(k),
              s.t + 0.1 + 0.03 * Math.abs(k),
            ).toFixed(3),
          );
        });
      },
    };
  },
  stack(b, s) {
    const [k1t, wt] = s.text,
      size = s.size || 480,
      ks = s.kickerSize || 170,
      y = s.y || 600,
      t2 = B(s.at + (s.second ?? 0.5));
    const g = el("div", b.root, "abs full");
    const K = letters(g, k1t, {
      size: ks,
      wdth: 125,
      color: s.col,
      cls: "abs",
    });
    const Wd = letters(g, wt, {
      size,
      wdth: s.wdth || 100,
      color: s.col,
      cls: "abs",
    });
    const fit = fitTo(Wd.e.offsetWidth),
      ww = Wd.e.offsetWidth * fit;
    const bar = el("div", g, "abs", {
      background: C.accent,
      height: "30px",
      width: "0px",
    });
    b.f.bump(t2, 0.045);
    b.f.shake(t2, 9);
    b.f.cue(t2, "hit", 0.7);
    K.spans.forEach((_, i) => b.f.cue(s.t + 0.08 + i * 0.025, "pop", 0.1));
    return {
      g,
      counter: (i) => counterOf(Wd, i, 960, y, size * fit),
      update(t) {
        set(
          g,
          "transform",
          `rotate(${lerp(-2.5, 1.2, clamp((t - s.t) / Math.max(0.3, s.te - s.t))).toFixed(3)}deg)`,
        );
        const kf = Math.min(fitTo(K.e.offsetWidth), Math.max(0.55, fit * 1.15));
        set(
          K.e,
          "transform",
          at(
            960,
            y - size * 0.5 * fit - ks * 0.5 * kf - 6,
            `scale(${kf.toFixed(4)})`,
          ),
        );
        tumble(K.spans, t, s.t, {
          stagger: 0.025,
          dur: 0.26,
          rot: 80,
          dy: -160,
          seed: 13 + s.i,
        });
        const sl = tw(t, t2, t2 + 0.15, E.outExpo);
        vis(Wd.e, t >= t2 - 0.01);
        set(
          Wd.e,
          "transform",
          at(
            960,
            y,
            `scale(${(lerp(1.7, 1, sl) * (1 + 0.06 * clamp((t - t2) / 0.6)) * fit).toFixed(4)})`,
          ),
        );
        set(Wd.e, "opacity", clamp(sl * 3).toFixed(3));
        const bw = tw(t, t2 + B(0.3), t2 + B(0.7), E.outExpo);
        set(bar, "width", (ww * bw).toFixed(1) + "px");
        set(
          bar,
          "transform",
          `translate(${960 - ww / 2}px, ${y + size * 0.4 * fit}px)`,
        );
      },
    };
  },
  pair(b, s) {
    const [l1, l2] = s.text,
      size = s.size || 320,
      t2 = B(s.at + (s.second ?? 0.5)),
      c2 = cc(s.color2) || C.accent;
    const g = el("div", b.root, "abs full");
    const echo = [-1, 1].map(() =>
      type(g, `${l1} ${l2}`, {
        size: size * 0.68,
        wdth: 115,
        stroke: 2,
        color: rgba(s.col, 0.2),
        cls: "abs",
      }),
    );
    const A = type(g, l1, { size, wdth: 115, color: s.col, cls: "abs" });
    const Bw = type(g, l2, {
      size,
      wdth: 115,
      color: c2,
      glow: isLight(s.ground) ? 0 : 22,
      cls: "abs",
    });
    const fit = Math.min(fitTo(A.offsetWidth), fitTo(Bw.offsetWidth));
    b.f.shake(t2, 12);
    b.f.bump(t2, 0.04);
    b.f.cue(t2, "hit", 0.75);
    b.f.fast(t2, t2 + 0.25, 10);
    return {
      g,
      update(t) {
        const a = tw(t, s.t, s.t + 0.2, E.outExpo),
          c = tw(t, t2, t2 + 0.2, E.outExpo),
          d = t - s.t;
        set(
          A,
          "transform",
          at(
            960 - 900 * (1 - a),
            540 - size * 0.47 * fit,
            `scale(${((1 + 0.04 * d) * fit).toFixed(4)})`,
          ),
        );
        vis(Bw, t >= t2 - 0.01);
        set(
          Bw,
          "transform",
          at(
            960 + 900 * (1 - c),
            540 + size * 0.47 * fit,
            `scale(${((1 + 0.04 * d) * fit).toFixed(4)})`,
          ),
        );
        echo.forEach((e, i) => {
          const sg = i ? 1 : -1;
          set(e, "transform", at(960 + sg * (100 + d * 300), 540 + sg * 420));
          set(e, "opacity", a.toFixed(3));
        });
      },
    };
  },
  split(b, s) {
    const f = b.f,
      [sm, bg] = s.text,
      size = s.size || 420,
      y = s.y || 590;
    const g = el("div", b.root, "abs full");
    let codebg = null;
    if (s.code) {
      codebg = el("div", g, "abs mono codebg");
      codebg.textContent = (f.src.code || "")
        .split("\n")
        .slice(40, 100)
        .join("\n");
    }
    const small = type(g, sm, {
      size: s.smallSize || 170,
      wdth: 110,
      color: typeOn(s.ground),
      cls: "abs",
    });
    const col = cc(s.color) || C.accent;
    const L = letters(g, bg, {
      size,
      wdth: s.wdth || 104,
      color: col,
      glow: isLight(s.ground) ? 0 : 26,
      cls: "abs",
    });
    const fit = fitTo(L.e.offsetWidth + small.offsetWidth * 0.3),
      [lw, lh] = meas(L.e),
      sw = small.offsetWidth;
    const note = s.note ? el("div", g, "abs mono note") : null;
    const scr = s.scramble
        ? [B(s.at + s.scramble[0]), B(s.at + s.scramble[1])]
        : null,
      glt = s.glitch != null ? B(s.at + s.glitch) : null;
    const tb2 = B(s.at + (s.second ?? 0.5));
    f.burst({
      t0: tb2,
      x: 960 + lw * 0.14,
      y,
      n: 18,
      speed: 1050,
      life: 0.9,
      g: 600,
      glyphs: GLYPHS,
      gsize: 38,
      color: typeOn(s.ground),
      alpha: 0.85,
      seed: 6 + s.i,
    });
    f.dot({
      t0: tb2 - 0.02,
      dur: 0.6,
      cx: 960,
      cy: 560,
      rx: 900,
      ry: 400,
      sp: 22,
    });
    if (!isLight(s.ground))
      f.bokeh({
        t0: tb2,
        t1: s.te,
        n: 40,
        color: C.accent,
        size: 2.6,
        vy: -40,
        alpha: 0.5,
        seed: 8 + s.i,
      });
    if (glt) f.cue(glt, "glitch", 0.6);
    if (note)
      for (let i = 0; i < 22; i++)
        f.cue(B(s.at + (s.noteAt ?? 1)) + (0.42 * i) / 22, "key", 0.14);
    const text = [...bg],
      t2 = B(s.at + (s.second ?? 0.5));
    return {
      g,
      hitAt: [960 + lw * 0.14, y],
      hitT: t2,
      counter: (i) => counterOf(L, i, 960, y, size * fit),
      update(t) {
        const a = t - s.t;
        if (codebg) {
          set(
            codebg,
            "transform",
            `translate(${(140 - a * 60).toFixed(1)}px, ${(-60 - a * 210).toFixed(1)}px) rotate(-8deg)`,
          );
          set(codebg, "opacity", (0.09 * tw(t, s.t, s.t + 0.3)).toFixed(3));
        }
        const ui = tw(t, s.t + B(0.1), s.t + B(0.1) + 0.25, E.outExpo);
        set(
          small,
          "transform",
          at(
            960 - (lw * fit) / 2 + (sw * fit) / 2 + 14 - 220 * (1 - ui),
            y - (lh * fit) / 2 - 30,
            `scale(${fit})`,
          ),
        );
        set(small, "opacity", clamp(ui * 2).toFixed(3));
        const sl = tw(t, t2, t2 + 0.2, E.outExpo);
        vis(L.e, t >= t2 - 0.01);
        set(
          L.e,
          "transform",
          at(
            960 + 520 * (1 - sl),
            y,
            `scaleX(${lerp(1.45, 1, sl).toFixed(3)}) scale(${fit})`,
          ),
        );
        set(L.e, "opacity", tw(t, t2 - 0.01, t2 + 0.03).toFixed(3));
        const rr = rng(Math.floor((t - s.t) * 30) + 9),
          gl = glt != null && t >= glt && t < glt + 0.16;
        L.spans.forEach((sp, i) => {
          const turn = scr && t > scr[0] + i * B(0.3) && t < scr[1];
          const ch =
            turn && rr() < 0.7
              ? GLYPHS[Math.floor(rr() * GLYPHS.length)]
              : text[i];
          if (sp.textContent !== ch) sp.textContent = ch;
          set(
            sp,
            "transform",
            gl
              ? `translate(${((rr() - 0.5) * 90).toFixed(1)}px, ${((rr() - 0.5) * 26).toFixed(1)}px)`
              : "none",
          );
        });
        if (!isLight(s.ground))
          set(
            L.e,
            "textShadow",
            gl
              ? `14px 0 rgba(255,40,70,.75), -14px 0 rgba(40,200,255,.6)`
              : `0 0 26px ${rgba(col, 0.55)}, 0 0 68px ${rgba(col, 0.28)}`,
          );
        if (note) {
          const n = Math.floor(
            tw(
              t,
              B(s.at + (s.noteAt ?? 1)),
              B(s.at + (s.noteAt ?? 1)) + 0.42,
              E.lin,
            ) * s.note.length,
          );
          note.textContent =
            s.note.slice(0, n) + (n > 0 && n < s.note.length ? "▍" : "");
          set(note, "transform", at(960, y + (lh * fit) / 2 + 50));
        }
      },
    };
  },
  cut(b, s) {
    const size = s.size || 400,
      wd = s.wdth || 104,
      dy = s.dy || 0,
      rot = s.rot || 0;
    const g = el("div", b.root, "abs full");
    const ec = s.col === C.ink ? rgba(C.ink, 0.25) : rgba(s.col, 0.22);
    const echo =
      s.echo === false
        ? []
        : [-1, 1].map(() =>
            type(g, s.text, {
              size,
              wdth: wd,
              stroke: 3,
              color: ec,
              cls: "abs",
            }),
          );
    const L = letters(g, s.text, {
      size,
      wdth: wd,
      color: s.col,
      glow: s.col === C.accent && !isLight(s.ground) ? 26 : 0,
      stroke: s.stroke || 0,
      cls: "abs",
    });
    const fit = fitTo(L.e.offsetWidth, 1800);
    if (s.rgb) b.f.invert(s.t + 1 / 60, 7 / 60);
    return {
      g,
      counter: (i) => counterOf(L, i, 960, 540 + dy, size * fit),
      update(t) {
        const a = t - s.t,
          p = tw(t, s.t, s.t + 0.14, E.outExpo);
        if (s.rgb) {
          // a strong channel split that decays over the first second, not a one-frame flicker
          const v = 30 * Math.exp(-2.4 * Math.max(0, a)) * (0.6 + 0.4 * Math.sin(34 * a));
          set(
            L.e,
            "textShadow",
            `${v.toFixed(1)}px 0 rgba(255,40,70,.85), ${(-v).toFixed(1)}px 0 rgba(40,200,255,.75)`,
          );
        }
        set(
          L.e,
          "transform",
          at(
            960,
            540 + dy,
            `scale(${(lerp(s.from ?? 1.25, 1, p) * (1 + 0.24 * a) * fit).toFixed(4)}) rotate(${(rot * (1 + 0.5 * (1 - p)) + 6 * a * (rot >= 0 ? 1 : -1)).toFixed(2)}deg)`,
          ),
        );
        echo.forEach((e, i) => {
          const sg = i ? 1 : -1;
          set(
            e,
            "transform",
            at(
              960 + sg * (120 + a * 1100),
              540 + dy + sg * size * 0.86 * fit,
              `rotate(${rot}deg) scale(${fit})`,
            ),
          );
        });
      },
    };
  },
  // ---- strokeGrow: the outline is drawn first, then the fill wipes up from the baseline ----
  strokeGrow(b, s) {
    const size = s.size || 300,
      wd = s.wdth || 100,
      col = cc(s.color) || C.accent,
      y = s.y || 540;
    const g = el("div", b.root, "abs full");
    const e = type(g, s.text, { size, wdth: wd, color: col, cls: "abs" });
    // the fill is a gradient clipped to the glyphs, so it can be wiped upward
    e.style.color = "transparent";
    e.style.webkitTextFillColor = "transparent";
    e.style.webkitTextStroke = "1px " + col;
    e.style.backgroundImage =
      "linear-gradient(to top, " + col + " 0%, " + col + " 50%, transparent 50%, transparent 100%)";
    e.style.backgroundSize = "100% 200%";
    e.style.backgroundPosition = "0% 0%";
    e.style.backgroundClip = "text";
    e.style.webkitBackgroundClip = "text";
    const fit = fitTo(e.offsetWidth);
    const grow = s.grow ?? 0.5,
      fillDur = s.fillDur ?? 0.55,
      max = s.strokeMax ?? 11;
    const tG1 = s.t + grow,
      tF1 = tG1 + fillDur;
    return {
      g,
      hitT: tF1,
      counter: () => [960, y],
      update(t) {
        const w = t < tG1 ? lerp(1, max, tw(t, s.t, tG1, E.outCubic)) : max;
        e.style.webkitTextStroke = w.toFixed(2) + "px " + col;
        const fu = tw(t, tG1, tF1, E.inOutCubic);
        e.style.backgroundPosition = "0% " + (fu * 100).toFixed(2) + "%";
        if (t > tF1) {
          const k = tw(t, tF1, tF1 + 0.2, E.outCubic);
          e.style.webkitTextStroke = lerp(max, 0, k).toFixed(2) + "px " + col;
          e.style.textShadow = "0 0 " + (26 * k).toFixed(1) + "px " + rgba(col, 0.5 * k);
        }
        set(e, "transform", at(960, y, "scale(" + fit.toFixed(4) + ")"));
      },
    };
  },

  // ---- sliceDrop: the word is cut into horizontal bands that fall back into place ----
  sliceDrop(b, s) {
    const size = s.size || 280,
      wd = s.wdth || 100,
      bands = s.bands || 7,
      y = s.y || 540;
    const g = el("div", b.root, "abs full");
    const S = slices(g, s.text, { size, wdth: wd, color: cc(s.color) || C.paper }, bands);
    const fit = fitTo(S.w);
    const fall = s.fall ?? 0.42,
      stag = s.stagger ?? 0.04,
      jit = s.jitter ?? 0.16,
      amp = s.amp ?? 42;
    const tLand = s.t + fall + stag * bands,
      tJ = tLand + 0.1;
    return {
      g,
      hitT: tJ + jit,
      counter: () => [960, y],
      update(t) {
        const rr = rng(Math.floor((t - s.t) * 30) + 17);
        S.parts.forEach((p, i) => {
          const t0 = s.t + i * stag;
          const u = tw(t, t0, t0 + fall, E.outExpo);
          const dy = lerp(-150, 0, u);
          const jx =
            t >= tJ && t < tJ + jit
              ? (rr() - 0.5) * 2 * amp * (1 - (t - tJ) / jit)
              : 0;
          set(p, "transform", "translate(" + jx.toFixed(1) + "px, " + dy.toFixed(1) + "px)");
          set(p, "opacity", clamp(u * 2.2).toFixed(3));
        });
        const k = tw(t, tJ + jit, tJ + jit + 0.28, E.outCubic);
        set(S, "transform", at(960, y, "scale(" + (fit * (1 + 0.03 * Math.sin(Math.PI * k))).toFixed(4) + ")"));
      },
    };
  },

  // ---- condense: the word is crushed into a line, then bursts back out ----
  condense(b, s) {
    const size = s.size || 340,
      wd = s.wdth || 100,
      y = s.y || 540,
      col = cc(s.color) || C.accent;
    const g = el("div", b.root, "abs full");
    const L = letters(g, s.text, { size, wdth: wd, color: col, cls: "abs" });
    const fit = fitTo(L.e.offsetWidth);
    const crush = s.crush ?? 0.03,
      sq = s.squeeze ?? 0.85,
      hold = s.hold ?? 0.14;
    const t1 = s.t + sq,
      t2 = t1 + hold,
      t3 = t2 + 0.45;
    b.f.shake(s.t + 0.22, 5, 10);
    b.f.shake(s.t + 0.55, 10, 8);
    // the burst is the word alone: a flash and a shake, no rays in the background
    b.f.flash({ t0: t2, dur: 0.2, rise: 0.012, color: "#FFFFFF", peak: 0.26 });
    b.f.shake(t2, 16, 7);
    b.f.bump(t2, 0.04);
    b.f.cue(t2, "impact", 0.85);
    return {
      g,
      hitT: t2,
      counter: () => [960, y],
      update(t) {
        let sx = 1,
          sy = 1,
          op = 1;
        if (t < t1) {
          const u = tw(t, s.t, t1, E.inOutCubic);
          sx = lerp(1, crush, u);
          sy = lerp(1, 1.12, u);
          op = lerp(1, 0.94, u);
        } else if (t < t2) {
          sx = crush;
          sy = 1.12;
          op = 0.94;
        } else {
          const u = tw(t, t2, t3, E.outElastic);
          sx = lerp(crush, 1, u);
          sy = lerp(1.12, 1, u);
          op = lerp(0.94, 1, u);
        }
        set(L.e, "transform", at(960, y, "scale(" + sx.toFixed(4) + ", " + sy.toFixed(4) + ")"));
        set(L.e, "opacity", op.toFixed(3));
        set(
          L.e,
          "textShadow",
          t >= t2 ? "0 0 26px " + rgba(col, 0.55) + ", 0 0 68px " + rgba(col, 0.28) : "",
        );
      },
    };
  },

  // ---- arcType: the letters sit on an arc that sways ----
  arcType(b, s) {
    const size = s.size || 170,
      wd = s.wdth || 110,
      col = cc(s.color) || C.paper;
    const g = el("div", b.root, "abs full");
    const L = letters(g, s.text, { size, wdth: wd, color: col, cls: "abs" });
    const n = L.spans.length;
    const R = s.radius ?? 880,
      spread = ((s.spread ?? 108) * Math.PI) / 180,
      cx = 960,
      yTop = s.y ?? 300,
      stag = s.stagger ?? 0.045;
    const geo = L.spans.map((sp, i) => {
      const a = n > 1 ? -spread / 2 + (spread * i) / (n - 1) : 0;
      return {
        sp,
        a,
        x: cx + R * Math.sin(a),
        y: yTop + R * (1 - Math.cos(a)),
      };
    });
    const x0 = Math.min(...geo.map((q) => q.x)) - 70,
      x1 = Math.max(...geo.map((q) => q.x)) + 70;
    const fit = Math.min(1, 1780 / (x1 - x0));
    const sway = s.sway ?? 46;
    const tEnd = s.t + 0.34 + stag * n + 0.45;
    return {
      g,
      hitT: tEnd,
      counter: () => [960, yTop + R * 0.4],
      update(t) {
        const sw = sway * Math.sin((t - s.t) * 1.5);
        geo.forEach((q, i) => {
          const t0 = s.t + i * stag;
          const u = tw(t, t0, t0 + 0.34, E.outExpo);
          const rot = ((-q.a * 180) / Math.PI) * 0.5;
          q.sp.style.position = "absolute";
          q.sp.style.left = (q.x + sw).toFixed(1) + "px";
          q.sp.style.top = q.y.toFixed(1) + "px";
          set(
            q.sp,
            "transform",
            "translate(-50%,-50%) rotate(" +
              rot.toFixed(2) +
              "deg) translateY(" +
              (-70 * (1 - u)).toFixed(1) +
              "px) scale(" +
              (0.62 + 0.38 * u).toFixed(3) +
              ")",
          );
          set(q.sp, "opacity", clamp(u * 1.7).toFixed(3));
        });
        set(L.e, "transform", "scale(" + fit.toFixed(4) + ")");
      },
    };
  },

  // ---- axisType: one word, one axis at a time (wght / wdth / slant / rot / speed) ----
  axisType(b, s) {
    const size = s.size || 250,
      wd = s.wdth || 100,
      col = cc(s.color) || C.accent,
      axis = s.axis || "wght",
      y = s.y || 540;
    const g = el("div", b.root, "abs full");
    if (axis === "speed") {
      const copies = s.copies ?? 3,
        gap = s.gap ?? 0.11,
        dist = s.dist ?? 900;
      const cs = [];
      for (let i = 0; i < copies; i++) {
        const c = type(g, s.text, { size, wdth: wd, color: col, cls: "abs" });
        const fit = fitTo(c.offsetWidth);
        cs.push({ c, fit, t0: s.t + i * gap });
      }
      const fin = s.t + (copies - 1) * gap + 0.45;
      return {
        g,
        hitT: fin,
        counter: () => [960, y],
        update(t) {
          cs.forEach(({ c, fit, t0 }) => {
            const u = tw(t, t0, t0 + 0.45, E.outExpo);
            set(c, "transform", at(960 + dist * (1 - u), y, "scale(" + fit.toFixed(4) + ")"));
            set(c, "opacity", clamp(u * 2).toFixed(3));
          });
        },
      };
    }
    const L = letters(g, s.text, { size, wdth: wd, color: col, cls: "abs" });
    const fit = fitTo(L.e.offsetWidth);
    const n = L.spans.length;
    const from = s.from ?? 900,
      to = s.to ?? 200,
      dur = s.dur ?? 0.9;
    return {
      g,
      hitT: s.t,
      counter: () => [960, y],
      update(t) {
        const u = tw(t, s.t, s.t + dur, E.inOutCubic);
        L.spans.forEach((sp, i) => {
          if (axis === "wght") {
            // the weight sweeps across the word and settles as a gradient
            const p = clamp(u * 1.35 - (i / Math.max(1, n - 1)) * 0.55);
            sp.style.fontVariationSettings =
              "'wght' " + lerp(from, to, p).toFixed(0) + ", 'wdth' " + wd;
          } else if (axis === "wdth") {
            const v = lerp(from, to, u);
            sp.style.fontVariationSettings = "'wght' 900, 'wdth' " + v.toFixed(1);
          } else if (axis === "slant") {
            const v = lerp(from, to, u);
            set(sp, "transform", "skewX(" + v.toFixed(2) + "deg)");
          } else if (axis === "rot") {
            const step = n > 1 ? (to - from) / (n - 1) : 0;
            const v = (from + step * i) * u;
            set(sp, "transform", "rotate(" + v.toFixed(2) + "deg)");
          }
        });
        set(L.e, "transform", at(960, y, "scale(" + fit.toFixed(4) + ")"));
      },
    };
  },
  // ---- fillSwap: the word flips its own colour mid-shot, with a hard cut on every flip ----
  fillSwap(b, s) {
    const size = s.size || 300,
      wd = s.wdth || 100,
      y = s.y || 540,
      c1 = cc(s.color) || C.paper,
      c2 = cc(s.color2) || C.accent;
    const g = el("div", b.root, "abs full");
    const L = letters(g, s.text, { size, wdth: wd, color: c1, cls: "abs" });
    const fit = fitTo(L.e.offsetWidth);
    const t1 = s.t + (s.flipAt ?? 0.9),
      t2 = s.t + (s.flipAt2 ?? 1.7);
    b.f.flash({ t0: t1, dur: 0.12, rise: 0.005, color: "#FFFFFF", peak: 0.35 });
    b.f.shake(t1, 12);
    b.f.bump(t1, 0.04);
    b.f.cut(t1);
    b.f.cue(t1, "hit", 0.8);
    b.f.flash({ t0: t2, dur: 0.1, rise: 0.005, color: "#FFFFFF", peak: 0.25 });
    b.f.shake(t2, 8);
    b.f.bump(t2, 0.03);
    b.f.cue(t2, "hit", 0.6);
    return {
      g,
      hitT: t1,
      counter: () => [960, y],
      update(t) {
        const col = t >= t2 ? c1 : t >= t1 ? c2 : c1;
        styleType(L.e, { size, wdth: wd, color: col });
        set(L.e, "transform", at(960, y, "scale(" + fit.toFixed(4) + ")"));
      },
    };
  },

  // ---- staggerWave: the letters land from the middle outwards ----
  staggerWave(b, s) {
    const size = s.size || 260,
      wd = s.wdth || 104,
      y = s.y || 540;
    const g = el("div", b.root, "abs full");
    const L = letters(g, s.text, { size, wdth: wd, color: cc(s.color) || C.paper, cls: "abs" });
    const fit = fitTo(L.e.offsetWidth);
    const n = L.spans.length,
      c = Math.floor((n - 1) / 2),
      step = s.step ?? 0.06;
    return {
      g,
      hitT: s.t + step * c + 0.3,
      counter: () => [960, y],
      update(t) {
        L.spans.forEach((sp, i) => {
          const t0 = s.t + Math.abs(i - c) * step;
          const u = tw(t, t0, t0 + 0.34, E.outBack);
          const dir = i < c ? -1 : 1;
          set(
            sp,
            "transform",
            "translateY(" +
              (-90 * (1 - u)).toFixed(1) +
              "px) rotate(" +
              ((1 - u) * 18 * dir).toFixed(2) +
              "deg) scale(" +
              (0.55 + 0.45 * u).toFixed(3) +
              ")",
          );
          set(sp, "opacity", clamp(u * 1.6).toFixed(3));
        });
        set(L.e, "transform", at(960, y, "scale(" + fit.toFixed(4) + ")"));
      },
    };
  },

  // ---- ghostStack: the same word stacked in depth, a tunnel of copies ----
  ghostStack(b, s) {
    const size = s.size || 250,
      wd = s.wdth || 100,
      y = s.y || 540,
      col = cc(s.color) || C.accent;
    const g = el("div", b.root, "abs full");
    const layers = s.layers ?? 7;
    const gs = [];
    for (let i = layers - 1; i >= 0; i--) {
      const k = layers > 1 ? i / (layers - 1) : 0;
      const e = type(g, s.text, { size: size * (1 - k * 0.14), wdth: wd, color: col, cls: "abs" });
      gs.push({ e, k });
    }
    return {
      g,
      hitT: s.t + (layers - 1) * 0.05 + 0.4,
      counter: () => [960, y],
      update(t) {
        gs.forEach(({ e, k }) => {
          const t0 = s.t + k * (s.lag ?? 0.05);
          const u = tw(t, t0, t0 + 0.5, E.outExpo);
          const sc = (1 - k * 0.14) * lerp(0.94, 1, u);
          const op = k === 0 ? 1 : Math.pow(1 - k, 1.9) * (0.2 + 0.5 * u);
          set(e, "transform", at(960, y, "scale(" + sc.toFixed(4) + ")"));
          set(e, "opacity", op.toFixed(3));
        });
      },
    };
  },

  // ---- marquee: a strip of type running across the frame, edges faded ----
  marquee(b, s) {
    const size = s.size || 150,
      wd = s.wdth || 110,
      y = s.y || 540;
    const g = el("div", b.root, "abs full");
    const win = el("div", g, "abs full");
    win.style.overflow = "hidden";
    const mask = "linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%)";
    win.style.webkitMaskImage = mask;
    win.style.maskImage = mask;
    const row = el("div", win, "type");
    row.style.position = "absolute";
    row.style.left = "0px";
    row.style.top = (y - size * 0.62).toFixed(0) + "px";
    row.style.whiteSpace = "nowrap";
    const unit = (s.text || "MAKE ANY DESIGN") + "   /   ";
    const reps = s.reps ?? 6;
    row.textContent = unit.repeat(reps);
    styleType(row, { size, wdth: wd, color: cc(s.color) || C.paper });
    const span = Math.max(1, row.offsetWidth / reps);
    const speed = s.speed ?? 430;
    return {
      g,
      hitT: s.t + 0.5,
      counter: () => [960, y],
      update(t) {
        const x = -(((t - s.t) * speed) % span);
        set(row, "transform", "translateX(" + x.toFixed(1) + "px)");
      },
    };
  },

  // ---- wipeIn: a hard vertical edge wipes the word out of nothing ----
  wipeIn(b, s) {
    const size = s.size || 300,
      wd = s.wdth || 100,
      y = s.y || 540,
      col = cc(s.color) || C.accent;
    const g = el("div", b.root, "abs full");
    const L = letters(g, s.text, { size, wdth: wd, color: col, cls: "abs" });
    const fit = fitTo(L.e.offsetWidth);
    const edge = el("div", g, "abs");
    edge.style.background = C.accent;
    edge.style.boxShadow = "0 0 26px " + rgba(C.accent, 0.85) + ", 0 0 60px " + rgba(C.accent, 0.45);
    edge.style.width = "9px";
    edge.style.height = (size * 1.15).toFixed(0) + "px";
    const dur = s.dur ?? 0.6;
    const t1 = s.t + dur;
    return {
      g,
      hitT: t1,
      counter: () => [960, y],
      update(t) {
        const u = tw(t, s.t, t1, E.outExpo);
        const w = L.e.offsetWidth * fit;
        const left = 960 - w / 2;
        set(L.e, "clipPath", "inset(0 " + ((1 - u) * 100).toFixed(2) + "% 0 0)");
        set(L.e, "transform", at(960, y, "scale(" + fit.toFixed(4) + ")"));
        set(edge, "left", (left + u * w).toFixed(1) + "px");
        set(edge, "top", (y - size * 0.58).toFixed(0) + "px");
        set(edge, "opacity", t >= t1 ? "0" : "1");
      },
    };
  },

  // ---- rubberIn: the word lands, stretches and settles back ----
  rubberIn(b, s) {
    const size = s.size || 300,
      wd = s.wdth || 100,
      y = s.y || 540,
      col = cc(s.color) || C.accent;
    const g = el("div", b.root, "abs full");
    const L = letters(g, s.text, { size, wdth: wd, color: col, cls: "abs" });
    const ghosts = [];
    for (let i = 0; i < 3; i++) {
      const e = type(g, s.text, { size, wdth: wd, color: col, cls: "abs" });
      ghosts.push({ e, lag: (i + 1) * 0.05, op: 0.22 - i * 0.06 });
    }
    const dur = s.dur ?? 0.9;
    return {
      g,
      hitT: s.t + 0.55,
      counter: () => [960, y],
      update(t) {
        const u = tw(t, s.t, s.t + dur, E.outElastic);
        const sx = lerp(1.32, 1, u),
          sy = lerp(0.72, 1, u);
        set(L.e, "transform", at(960, y, "scale(" + sx.toFixed(4) + ", " + sy.toFixed(4) + ")"));
        ghosts.forEach(({ e, lag, op }) => {
          const ug = tw(t, s.t + lag, s.t + lag + dur, E.outElastic);
          set(
            e,
            "transform",
            at(960, y, "scale(" + lerp(1.32, 1, ug).toFixed(4) + ", " + lerp(0.72, 1, ug).toFixed(4) + ")"),
          );
          set(e, "opacity", op.toFixed(3));
        });
      },
    };
  },

  // ---- gridType: a grid of short words, cell by cell ----
  gridType(b, s) {
    const g = el("div", b.root, "abs full");
    const cells = s.cells || [];
    const cols = s.cols ?? 3,
      cw = s.cellW ?? 520,
      ch = s.cellH ?? 210,
      gap = 26,
      size = s.size ?? 74;
    const rowsN = Math.ceil(cells.length / cols);
    const x0 = 960 - (cols * cw + (cols - 1) * gap) / 2,
      y0 = 540 - (rowsN * ch + (rowsN - 1) * gap) / 2;
    const items = cells.map((c, i) => {
      const txt = Array.isArray(c) ? c[0] : c;
      const cx = x0 + (i % cols) * (cw + gap),
        cy = y0 + Math.floor(i / cols) * (ch + gap);
      const box = el("div", g, "abs");
      box.style.left = cx.toFixed(0) + "px";
      box.style.top = cy.toFixed(0) + "px";
      box.style.width = cw + "px";
      box.style.height = ch + "px";
      box.style.border = "3px solid " + C.paper;
      const tx = el("div", box, "type abs");
      tx.textContent = txt;
      styleType(tx, { size, wdth: 106, color: C.paper });
      tx.style.left = "50%";
      tx.style.top = "50%";
      set(tx, "transform", "translate(-50%,-50%)");
      const t0 = s.t + i * (s.step ?? 0.26);
      b.f.bump(t0, 0.02);
      b.f.cue(t0, "tick", 0.22);
      return { box, tx, t0 };
    });
    return {
      g,
      hitT: s.t + (items.length - 1) * (s.step ?? 0.26) + 0.3,
      counter: () => [960, 540],
      update(t) {
        items.forEach((it) => {
          const u = tw(t, it.t0, it.t0 + 0.22, E.outExpo);
          set(it.box, "opacity", (0.16 + 0.84 * u).toFixed(3));
          set(it.box, "borderColor", u > 0.5 ? C.accent : C.paper);
          styleType(it.tx, { size, wdth: 106, color: u > 0.5 ? C.accent : C.paper });
        });
      },
    };
  },
  // ---- letterSwap: one letter at a time is swapped for a look-alike ----
  letterSwap(b, s) {
    const size = s.size || 280,
      wd = s.wdth || 104,
      y = s.y || 540;
    const g = el("div", b.root, "abs full");
    const L = letters(g, s.text, { size, wdth: wd, color: cc(s.color) || C.paper, cls: "abs" });
    const fit = fitTo(L.e.offsetWidth);
    const text = [...s.text];
    const MAP = s.map || {
      O: "0QD",
      S: "5$",
      I: "1L",
      L: "1I",
      G: "6C",
      R: "P",
      D: "O",
      B: "8",
      E: "3",
      A: "4",
      T: "7",
      N: "H",
    };
    const every = s.every ?? 0.22;
    return {
      g,
      hitT: s.t + 0.4,
      counter: () => [960, y],
      update(t) {
        const step = Math.floor(Math.max(0, t - s.t) / every);
        const rr = rng(step * 977 + 13);
        L.spans.forEach((sp, i) => {
          const base = text[i];
          const alts = MAP[base] || "";
          const ch = alts && rr() < 0.6 ? alts[Math.floor(rr() * alts.length)] : base;
          if (sp.textContent !== ch) sp.textContent = ch;
        });
        set(L.e, "transform", at(960, y, "scale(" + fit.toFixed(4) + ")"));
      },
    };
  },

  // ---- colorCycle: the word cycles through the brand colours, one step per beat ----
  colorCycle(b, s) {
    const size = s.size || 280,
      wd = s.wdth || 104,
      y = s.y || 540,
      cols = (s.colors || ["accent", "hot", "paper"]).map(cc);
    const g = el("div", b.root, "abs full");
    const L = letters(g, s.text, { size, wdth: wd, color: cols[0], cls: "abs" });
    const fit = fitTo(L.e.offsetWidth);
    const every = s.every ?? 0.5;
    return {
      g,
      hitT: s.t + every,
      counter: () => [960, y],
      update(t) {
        const k = Math.floor(Math.max(0, t - s.t) / every);
        const col = cols[((k % cols.length) + cols.length) % cols.length];
        styleType(L.e, { size, wdth: wd, color: col });
        const ph = (((t - s.t) % every) + every) % every / every;
        const sc = 1 + 0.05 * Math.sin(Math.PI * ph);
        set(L.e, "transform", at(960, y, "scale(" + (fit * sc).toFixed(4) + ")"));
      },
    };
  },

  // ---- typeScale: three levels of type, one per beat ----
  typeScale(b, s) {
    const g = el("div", b.root, "abs full");
    const lines = s.lines || [];
    const base = s.y ?? 540;
    // the block is stacked by real line heights, so a small last line never lands on the one above
    const gap = s.gap ?? 70;
    const sizes = lines.map((ln) => (Array.isArray(ln) && ln[1]) || s.size || 180);
    const offs = [];
    let acc = 0;
    sizes.forEach((sz) => {
      offs.push(acc);
      acc += sz * 0.82 + gap;
    });
    const blockH = acc - gap;
    const items = lines.map((ln, i) => {
      const txt = Array.isArray(ln) ? ln[0] : ln;
      const size = sizes[i];
      const col = Array.isArray(ln) && ln[2] ? cc(ln[2]) : cc(s.color) || C.paper;
      const font = (Array.isArray(ln) && ln[3]) || s.font;
      const y = base - blockH / 2 + offs[i] + size * 0.41;
      const e = type(g, txt, { size, wdth: s.wdth || 100, color: col, font, weight: font ? 700 : undefined, cls: "abs" });
      const fit = fitTo(e.offsetWidth, 1680);
      const t0 = s.t + i * (s.step ?? 0.35);
      b.f.bump(t0, 0.02);
      b.f.cue(t0, "tick", 0.22);
      return { e, fit, t0, y };
    });
    return {
      g,
      hitT: s.t + (items.length - 1) * (s.step ?? 0.35) + 0.35,
      counter: () => [960, base],
      update(t) {
        items.forEach((it) => {
          const u = tw(t, it.t0, it.t0 + 0.4, E.outExpo);
          set(
            it.e,
            "transform",
            at(
              960,
              it.y,
              "scale(" + (it.fit * (0.94 + 0.06 * u)).toFixed(4) + ") translateX(" + ((1 - u) * -240).toFixed(1) + "px)",
            ),
          );
          set(it.e, "opacity", clamp(u * 1.5).toFixed(3));
        });
      },
    };
  },

  // ---- splitOut: the word breaks in half and slides apart, revealing the next one ----
  splitOut(b, s) {
    const size = s.size || 260,
      wd = s.wdth || 104,
      y = s.y || 540;
    const g = el("div", b.root, "abs full");
    const back = letters(g, s.reveal || "SOLGRID", { size, wdth: wd, color: cc(s.revealColor) || C.paper, cls: "abs" });
    const A = letters(g, s.text, { size, wdth: wd, color: cc(s.color) || C.accent, cls: "abs" });
    const B = letters(g, s.text, { size, wdth: wd, color: cc(s.color) || C.accent, cls: "abs" });
    const fit = fitTo(A.e.offsetWidth);
    A.e.style.clipPath = "inset(0 50% 0 0)";
    B.e.style.clipPath = "inset(0 0 0 50%)";
    const dur = s.dur ?? 0.55;
    // pre: the word holds before it breaks
    const t0 = s.t + (s.pre ?? 0);
    const t1 = t0 + dur,
      t2 = t1 + (s.hold ?? 0.75);
    const dx0 = s.split ?? 430;
    b.f.shake(t1, 14, 7);
    b.f.cue(t1, "hit", 0.7);
    return {
      g,
      hitT: t1,
      counter: () => [960, y],
      update(t) {
        const u = tw(t, t0, t1, E.outExpo);
        const v = tw(t, t1, t2, E.inExpo);
        const dx = dx0 * (u + v);
        set(A.e, "transform", at(960 - dx, y, "scale(" + fit.toFixed(4) + ")"));
        set(B.e, "transform", at(960 + dx, y, "scale(" + fit.toFixed(4) + ")"));
        set(back.e, "transform", at(960, y, "scale(" + fit.toFixed(4) + ")"));
        set(back.e, "opacity", clamp(u * 1.7).toFixed(3));
      },
    };
  },

  // ---- stackThree: kicker, main word and a mono footnote, one per beat ----
  stackThree(b, s) {
    const g = el("div", b.root, "abs full");
    const [k1, wd1, fn1] = s.words || ["", "", ""];
    const yMain = s.y ?? 540;
    const kick = type(g, k1, { size: s.kickerSize || 140, wdth: 118, color: cc(s.kickerColor) || C.paper, cls: "abs" });
    const main = type(g, wd1, { size: s.size || 330, wdth: 104, color: cc(s.color) || C.accent, cls: "abs" });
    const note = el("div", g, "abs mono");
    note.textContent = fn1;
    note.style.fontSize = (s.noteSize ?? 58) + "px";
    note.style.color = cc(s.noteColor) || C.paper;
    const fitK = fitTo(kick.offsetWidth, 1700),
      fitM = fitTo(main.offsetWidth, 1700);
    const t0 = s.t,
      t1 = t0 + (s.step ?? 0.4),
      t2 = t1 + (s.step ?? 0.4);
    b.f.shake(t1, 12, 8);
    b.f.bump(t1, 0.04);
    b.f.cue(t1, "hit", 0.75);
    return {
      g,
      hitT: t1,
      counter: () => [960, yMain],
      update(t) {
        const uk = tw(t, t0, t0 + 0.35, E.outExpo);
        const um = tw(t, t1, t1 + 0.22, E.outExpo);
        const un = tw(t, t2, t2 + 0.3, E.outCubic);
        set(kick, "transform", at(960, yMain - 230, "scale(" + fitK.toFixed(4) + ")"));
        set(kick, "opacity", clamp(uk * 1.6).toFixed(3));
        set(main, "transform", at(960, yMain, "scale(" + (fitM * lerp(1.35, 1, um)).toFixed(4) + ")"));
        set(main, "opacity", clamp(um * 1.8).toFixed(3));
        set(note, "transform", at(960, yMain + 220, "translateX(0)"));
        set(note, "opacity", (un * 0.9).toFixed(3));
      },
    };
  },

  // ---- reverseIn: the entrance, played backwards ----
  reverseIn(b, s) {
    const size = s.size || 300,
      wd = s.wdth || 104,
      y = s.y || 540,
      col = cc(s.color) || C.accent;
    const g = el("div", b.root, "abs full");
    const L = letters(g, s.text, { size, wdth: wd, color: col, cls: "abs" });
    const fit = fitTo(L.e.offsetWidth);
    const dist = s.dist ?? 1000,
      inDur = s.inDur ?? 0.45,
      hold = s.hold ?? 0.35;
    const t1 = s.t + inDur,
      t2 = t1 + hold,
      t3 = t2 + inDur;
    b.f.flash({ t0: t2, dur: 0.12, rise: 0.006, color: "#FFFFFF", peak: 0.3 });
    b.f.shake(t2, 12, 8);
    b.f.cue(t2, "whoosh", 0.6);
    return {
      g,
      hitT: s.t + 0.3,
      counter: () => [960, y],
      update(t) {
        let x = 0,
          op = 1;
        if (t < t1) {
          const u = tw(t, s.t, t1, E.outExpo);
          x = dist * (1 - u);
          op = u;
        } else if (t < t2) {
          x = 0;
          op = 1;
        } else {
          const u = tw(t, t2, t3, E.inExpo);
          x = dist * u;
          op = 1 - u * 0.92;
        }
        set(L.e, "transform", at(960 + x, y, "scale(" + fit.toFixed(4) + ")"));
        set(L.e, "opacity", clamp(op).toFixed(3));
      },
    };
  },

  // ---- ticker: a running strip of type under a slot-reel number ----
  ticker(b, s) {
    const size = s.size || 120,
      wd = s.wdth || 108;
    const g = el("div", b.root, "abs full");
    const plate = el("div", g, "abs");
    plate.style.left = "740px";
    plate.style.top = "130px";
    plate.style.width = "440px";
    plate.style.height = "210px";
    plate.style.border = "3px solid " + C.accent;
    const rl = reel(plate, s.number || "60", { size: 120, color: C.accent, glow: 22 });
    rl.style.left = "50%";
    rl.style.top = "50%";
    rl.style.transform = "translate(-50%,-50%)";
    const win = el("div", g, "abs full");
    win.style.overflow = "hidden";
    const mask = "linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%)";
    win.style.webkitMaskImage = mask;
    win.style.maskImage = mask;
    const strip = el("div", win, "type");
    strip.style.position = "absolute";
    strip.style.left = "0px";
    strip.style.top = (s.stripY ?? 760) + "px";
    strip.style.whiteSpace = "nowrap";
    const unit = (s.text || "RENDERED IN CODE") + "   /   ";
    const reps = s.reps ?? 6;
    strip.textContent = unit.repeat(reps);
    styleType(strip, { size, wdth: wd, color: cc(s.color) || C.paper });
    const span = Math.max(1, strip.offsetWidth / reps);
    const speed = s.speed ?? 380,
      // the spin is timed from the shot, not from absolute film time
      spinAt = s.t + (s.spinAt ?? 0.25);
    return {
      g,
      hitT: spinAt,
      counter: () => [960, 235],
      update(t) {
        const x = -(((t - s.t) * speed) % span);
        set(strip, "transform", "translateX(" + x.toFixed(1) + "px)");
        if (t >= spinAt) spinReel(rl, t, spinAt, s.spinDur ?? 1.1, s.spinStagger ?? 0.1);
      },
    };
  },
};

// ---------- Strike: "NO <thing>." over a mock of the thing, then the thing dies ----------
// items: [{ word, ui: { type: 'timeline', title, tag, tracks } | { type: 'tiles', tiles: [[label, icon], ...] } | { type: 'rack', rows: [...] },
//           ground, at, kill: 'slash' | 'topple' | 'power' }]   no: the word that slams beside each item ('NO')
// Each item: mock enters, NO slams at +1 beat, the word fills at +1.5, the mock dies at +2. tvOff: the last item ends in a TV switch-off point.
function timelinePanel(parent, ui) {
  const p = el("div", parent, "panel");
  const hd = el("div", p, "phead");
  for (let i = 0; i < 3; i++) el("span", hd, "pdot");
  el("span", hd, "mono ptitle").textContent =
    ui.title || "sequence_final_v12_FINAL";
  el("span", hd, "mono ptag").textContent =
    ui.tag || "EXPORTING  3%  ·  14 H LEFT";
  const ru = el("div", p, "ruler");
  for (let i = 0; i < 24; i++) {
    el("div", ru, "tick", {
      left: 160 + i * 40 + "px",
      height: i % 4 ? "7px" : "13px",
    });
    if (i % 4 === 0)
      el("div", ru, "mono tlab", { left: 164 + i * 40 + "px" }).textContent =
        `00:${String((i / 4) * 10).padStart(2, "0")}`;
  }
  const names = ui.tracks || ["V3", "V2", "V1", "FX", "CAM", "A1", "A2"],
    r = rng(21);
  p.clips = [];
  names.slice(0, 7).forEach((n, i) => {
    const row = el("div", p, "trow", { top: 82 + i * 46 + "px" });
    el("div", row, "mono tname").textContent = n;
    let x = 160 + r() * 60;
    while (x < 1060) {
      const w = 70 + r() * 210;
      p.clips.push(
        el("div", row, "clip" + (r() < 0.18 ? " hot" : ""), {
          left: x + "px",
          width: Math.min(w, 1090 - x) + "px",
        }),
      );
      x += w + 8 + r() * 50;
    }
  });
  p.ph = el("div", p, "playhead");
  return p;
}
function noRow(no, w, t, tNo, tFill, y, o) {
  if (!no.__w) {
    no.__w = no.offsetWidth;
    w.__w = w.offsetWidth;
  }
  const nw = no.__w,
    ww = w.__w,
    gap = 54,
    tot = nw + gap + ww,
    sc = Math.min(1, 1680 / tot);
  const u = tw(t, tNo, tNo + 0.18, E.outExpo),
    xw = lerp(960, 960 + (tot / 2 - ww / 2) * sc, u),
    xn = 960 + (-tot / 2 + nw / 2) * sc;
  vis(no, t >= tNo - 0.01);
  const dr = Math.max(0, t - tNo) * 70;
  set(w, "transform", at(xw + dr, y, `scale(${sc.toFixed(4)})`));
  set(
    no,
    "transform",
    at(
      xn - 60 * (1 - u) + dr,
      y,
      `scale(${(sc * lerp(1.9, 1, u)).toFixed(4)}) rotate(${lerp(-12, -3, u).toFixed(2)}deg)`,
    ),
  );
  set(no, "opacity", clamp(u * 3).toFixed(3));
  const filled = t >= tFill;
  if (w.__filled !== filled) {
    styleType(w, { ...o, stroke: filled ? 0 : 3 });
    w.__filled = filled;
  }
}
export class Strike extends Scene {
  build() {
    const f = this.f,
      r = this.root,
      o = this.o,
      n = o.items.length,
      span = (this.k1 - this.k0) / n;
    r.classList.add("persp");
    this.items = o.items.map((it, i) => {
      const k = it.at ?? this.k0 + i * span,
        kEnd =
          i < n - 1 ? (o.items[i + 1].at ?? this.k0 + (i + 1) * span) : this.k1;
      const ui = it.ui || { type: "timeline" },
        kill =
          it.kill ||
          { timeline: "slash", tiles: "topple", rack: "power" }[ui.type] ||
          "slash";
      const g = cc(it.ground) || null,
        light = isLight(it.ground);
      const S = {
        it,
        ui,
        kill,
        k,
        kEnd,
        t: B(k),
        te: B(kEnd),
        light,
        tNo: B(k + 1),
        tFill: B(k + 1.5),
        tK: B(k + 2),
      };
      if (g) f.ground(S.t, S.te, g);
      if (i > 0)
        f.whip(S.t, i % 2 ? 1700 : 0, i % 2 ? 0 : 1150, 0.13, i % 2 ? -2 : 0);
      S.box = el("div", r, "abs full p3d");
      S.wo = { size: 170, wdth: 110, color: light ? C.ink : C.paper };
      const mk = (parent) => {
        const no = type(parent, o.no || "NO", {
          size: 170,
          wdth: 110,
          color: C.accent,
          glow: light ? 0 : 18,
          cls: "abs",
        });
        const w = type(parent, it.word, { ...S.wo, stroke: 3, cls: "abs" });
        return { no, w };
      };
      if (kill === "slash") {
        const P1 = [250, 1010],
          P2 = [1700, 110],
          d = [P2[0] - P1[0], P2[1] - P1[1]],
          dl = Math.hypot(...d),
          dn = [d[0] / dl, d[1] / dl],
          nn = [-dn[1], dn[0]];
        S.n = nn;
        const E1 = [P1[0] - dn[0] * 3000, P1[1] - dn[1] * 3000],
          E2 = [P2[0] + dn[0] * 3000, P2[1] + dn[1] * 3000];
        const poly = (sg) =>
          `polygon(${[E1, E2, [E2[0] + sg * nn[0] * 4000, E2[1] + sg * nn[1] * 4000], [E1[0] + sg * nn[0] * 4000, E1[1] + sg * nn[1] * 4000]].map((q) => `${q[0].toFixed(0)}px ${q[1].toFixed(0)}px`).join(",")})`;
        S.halves = [1, -1].map((sg) => {
          const h = el("div", S.box, "abs full");
          h.style.clipPath = poly(sg);
          h.p = timelinePanel(h, ui);
          h.p.style.left = "400px";
          h.p.style.top = "430px";
          Object.assign(h, mk(h));
          return h;
        });
        f.comet({
          t0: S.tK - 0.03,
          t1: S.tK + 0.09,
          path: (u) => [lerp(P1[0], P2[0], u), lerp(P1[1], P2[1], u)],
          ease: E.lin,
          tail: 0.07,
          size: 11,
        });
        f.slash({
          t0: S.tK - 0.03,
          x1: P1[0],
          y1: P1[1],
          x2: P2[0],
          y2: P2[1],
          dur: 0.12,
          hold: 0.1,
          fade: 0.1,
          w: 7,
        });
        f.slash({
          t0: S.tK + 0.07,
          x1: 330,
          y1: 150,
          x2: 1620,
          y2: 980,
          dur: 0.08,
          hold: 0.06,
          fade: 0.1,
          w: 6,
        });
        [0.32, 0.5, 0.68].forEach((q, j) =>
          f.burst({
            t0: S.tK + 0.02 + j * 0.02,
            x: lerp(P1[0], P2[0], q),
            y: lerp(P1[1], P2[1], q),
            n: 20,
            speed: 1000,
            life: 0.5,
            seed: 30 + j,
            w: 2.6,
          }),
        );
        f.flash({
          t0: S.tK,
          dur: 0.2,
          rise: 0.015,
          color: C.accent,
          peak: 0.22,
        });
        f.shake(S.tK, 16);
        f.bump(S.tK, 0.04);
        f.cue(S.tK - 0.03, "slash", 1);
        f.cue(S.tK, "impact", 0.7);
        f.cue(S.tK + 0.07, "slash", 0.6);
        f.fast(S.tK - 0.05, S.tK + 0.8, 10);
      } else {
        Object.assign(S, mk(S.box));
        if (ui.type === "tiles") {
          S.tiles = el("div", S.box, "abs p3d", {
            left: "441px",
            top: "480px",
            width: "1038px",
            height: "274px",
          });
          const rr = rng(17 + i);
          S.tl = (ui.tiles || []).slice(0, 8).map(([nm, ic, ver], j) => {
            const t = el("div", S.tiles, "tile" + (light ? " lt" : ""), {
              left: (j % 4) * 266 + "px",
              top: Math.floor(j / 4) * 150 + "px",
            });
            el("div", t, "ticon").textContent = ic || "◆";
            el("div", t, "mono tlabel").textContent = nm;
            el("div", t, "mono tver").textContent = ver || "";
            t.rz = (rr() - 0.5) * 50;
            t.z0 = -700 - rr() * 900;
            f.cue(S.t + 0.05 + j * 0.035, "pop", 0.2);
            f.cue(S.tK + j * 0.045 + 0.25, "thock", 0.4);
            return t;
          });
          f.slash({
            t0: S.tK + B(0.55),
            x1: 380,
            y1: 900,
            x2: 1560,
            y2: 360,
            dur: 0.1,
            hold: 0.14,
            fade: 0.22,
            w: 6,
          });
          f.cue(S.tK + B(0.55), "slash", 0.6);
          f.fast(S.t, S.t + 0.6, 8);
          f.fast(S.tK, S.tK + 0.9, 8);
        } else {
          S.rack = el("div", S.box, "abs", {
            left: "510px",
            top: "440px",
            width: "900px",
            height: "378px",
          });
          S.units = (ui.rows || ["NODE 01", "NODE 02", "NODE 03"])
            .slice(0, 3)
            .map((nm, j) => {
              const u = el("div", S.rack, "unit", { top: j * 134 + "px" });
              el("div", u, "mono uname").textContent = nm;
              const leds = el("div", u, "leds");
              u.leds = Array.from({ length: 14 }, () =>
                el("span", leds, "led"),
              );
              el("div", u, "vents");
              f.cue(S.t + 0.05 + j * 0.1, "thock", 0.5);
              return u;
            });
          S.tK = B(k + 2.5);
          f.comet({
            t0: S.tK - B(0.6),
            t1: S.tK,
            path: (u) => qb([2050, 380], [1700, 420], [1410, 630], u),
            ease: E.inCubic,
            tail: 0.14,
            size: 9,
          });
          f.burst({
            t0: S.tK,
            x: 1410,
            y: 630,
            n: 22,
            speed: 900,
            life: 0.45,
            seed: 44,
          });
          f.cue(S.tK, "power_down", 0.8);
        }
      }
      f.bump(S.tNo, 0.035);
      f.shake(S.tNo, 8);
      f.cue(S.tNo, "thock", 0.8);
      f.cue(S.tNo, "hit", 0.85);
      return S;
    });
    const L = this.items[n - 1];
    if (o.tvOff !== false) {
      this.tv = [B(this.k1 - 0.7), B(this.k1 - 0.4), this.t1];
      f.paint((x, t) => {
        const a =
          clamp((t - this.tv[1]) / 0.05) *
          (1 - clamp((t - this.t1 - 0.02) / 0.06));
        glowDot(x, 960, 629, 9, a, "#FFFFFF");
      });
      f.fast(this.tv[0], this.t1, 8);
      f.cue(this.tv[0], "glitch", 0.4);
    }
  }
  update(t) {
    this.items.forEach((S, i) => {
      const on = t >= S.t - 0.01 && t < S.te;
      vis(S.box, on);
      if (!on) return;
      if (S.halves) {
        const e = tw(t, S.t, S.t + 0.42, E.outExpo),
          a = t - S.tK - 0.04,
          n = S.n;
        set(
          S.box,
          "transform",
          `translateZ(${lerp(-1500, 0, e).toFixed(1)}px) rotateX(${lerp(28, 0, e).toFixed(2)}deg) rotateZ(${lerp(-5, 0, e).toFixed(2)}deg)`,
        );
        set(S.box, "opacity", clamp(e * 2).toFixed(3));
        S.halves.forEach((h, j) => {
          const sg = j ? -1 : 1,
            u = a > 0 ? E.outCubic(clamp(a / 0.5)) : 0,
            g = a > 0 ? a * a : 0;
          set(
            h,
            "transform",
            `translate(${(sg * n[0] * 120 * u).toFixed(1)}px,${(sg * n[1] * 120 * u + (j ? 820 : 1050) * g).toFixed(1)}px) rotate(${(sg * 8 * u).toFixed(2)}deg)`,
          );
          set(h, "opacity", (1 - clamp((a - 0.35) / 0.4)).toFixed(3));
          set(
            h.p,
            "transform",
            `rotateX(14deg) translateY(${(18 * Math.sin(t * 3)).toFixed(1)}px)`,
          );
          set(
            h.p.ph,
            "left",
            (240 + (((t - S.t) * 900) % 900)).toFixed(1) + "px",
          );
          h.p.clips.forEach((c, q) =>
            set(
              c,
              "opacity",
              (Math.floor(t * 14 + q * 1.7) % 5 === 0 ? 0.45 : 1).toString(),
            ),
          );
          noRow(h.no, h.w, t, S.tNo, S.tFill, 260, S.wo);
        });
        return;
      }
      noRow(S.no, S.w, t, S.tNo, S.tFill, 260, S.wo);
      if (S.tl) {
        const sw = tw(t, S.t, S.tK, E.inOutCubic),
          hot = t >= S.tFill && t < S.tFill + 0.14;
        set(
          S.tiles,
          "transform",
          `rotateX(${lerp(24, 8, sw).toFixed(2)}deg) rotateY(${lerp(-18, 12, sw).toFixed(2)}deg) translateZ(${lerp(-200, 60, sw).toFixed(1)}px)`,
        );
        S.tl.forEach((tile, j) => {
          const p = tw(t, S.t + j * 0.035, S.t + j * 0.035 + 0.38, E.outBack);
          const d = tw(t, S.tK + j * 0.045, S.tK + j * 0.045 + 0.3, E.inCubic),
            fall = Math.max(0, t - S.tK - j * 0.045 - 0.3);
          set(
            tile,
            "transform",
            `translateZ(${lerp(tile.z0, 0, p).toFixed(1)}px) rotateZ(${(tile.rz * (1 - p)).toFixed(2)}deg) translateY(${(d * 70 + 5 * Math.sin(t * 4 + j * 1.3) + 1400 * fall * fall).toFixed(1)}px) rotateX(${(-100 * d).toFixed(2)}deg)`,
          );
          set(
            tile,
            "opacity",
            (clamp(p * 1.6) * (1 - clamp((d - 0.8) / 0.2) * 0.5)).toFixed(3),
          );
          set(tile, "borderColor", hot ? C.accent : "");
        });
      }
      if (S.units) {
        const sw = tw(t, S.t, S.te, E.inOutCubic);
        set(
          S.rack,
          "transform",
          `perspective(1400px) rotateY(${lerp(22, -14, sw).toFixed(2)}deg) rotateX(${lerp(8, -4, sw).toFixed(2)}deg) translateX(${lerp(-60, 60, sw).toFixed(1)}px)`,
        );
        S.units.forEach((u, j) => {
          const p = tw(
              t,
              S.t + 0.05 + j * 0.1,
              S.t + 0.05 + j * 0.1 + 0.3,
              E.outBack,
            ),
            sh = t > S.tK ? shake(t - S.tK - j * 0.03, 6, 10, 70) : 0;
          set(
            u,
            "transform",
            `translateX(${(-1100 * (1 - p) + sh).toFixed(1)}px) translateY(${(t < S.tK ? 2 * Math.sin(t * 47 + j * 2) : 0).toFixed(2)}px)`,
          );
          set(u, "opacity", clamp(p * 1.4).toFixed(3));
          u.leds.forEach((l, q) => {
            const dead = t > S.tK + (13 - q) * 0.018 + j * 0.03,
              blink = Math.floor(t * 12 + q * 3.7 + j * 5.1) % 4 !== 0;
            set(
              l,
              "background",
              dead
                ? "#2A2D31"
                : q % 5 === 0
                  ? blink
                    ? C.accent
                    : C.sideP
                  : blink
                    ? C.paper
                    : "#4A4C50",
            );
          });
        });
      }
      if (this.tv && i === this.items.length - 1) {
        const o1 = tw(t, this.tv[0], this.tv[1], E.inCubic),
          o2 = tw(t, this.tv[1], this.tv[2], E.inExpo);
        set(S.box, "transformOrigin", "960px 629px");
        set(
          S.box,
          "transform",
          `scale(${lerp(1, 0.003, o2).toFixed(4)},${lerp(1, 0.006, o1).toFixed(4)})`,
        );
        set(
          S.box,
          "filter",
          o1 > 0 ? `brightness(${(1 + 3 * o1).toFixed(2)})` : "none",
        );
      }
    });
  }
}

// ---------- Choice: a white cursor clicks through the site: Skill Hub, a case, then the case CTA ----------
// { split: 4, split2: 5.5, web: 'web/en/01.png', webClick: [158, 35], skills: 'web/skills/01.png',
//   skillsClick: [585, 358], cases: [['web/skills/cases/clips/case-01.mp4', x, y, w, h], ...],
//   case2: 'web/case2/01.png', case2Click: [1394.4, 907.2], case2Cases: [[clip, x, y, w, h]],
//   exit: { type: 'collapse', beats: 2 } }
// The page image is the layout, the case clips sit exactly on top of its thumbnails and keep playing.
export class Choice extends Scene {
  build() {
    const f = this.f,
      r = this.root,
      o = this.o,
      s0 = o.split ?? 4,
      s1 = o.split2 ?? 5.5,
      seek = location.search.includes("render"),
      mid0 = B(this.k0 + s0),
      mid1 = B(this.k0 + s0 + s1);
    f.ground(this.t0, this.t1, C.bg);
    this.pages = [
      {
        image: o.web,
        target: o.webClick || [158, 35],
        from: o.webFrom || [1560, 820],
        t0: this.t0,
        t1: mid0,
        cases: o.webCases || [],
      },
      {
        image: o.skills,
        target: o.skillsClick || [585, 358],
        from: o.skillsFrom || [1520, 700],
        t0: mid0,
        t1: mid1,
        cases: o.cases || [],
      },
      {
        image: o.case2,
        target: o.case2Click || [1394.4, 907.2],
        from: o.case2From || [1180, 760],
        t0: mid1,
        t1: this.t1,
        cases: o.case2Cases || [],
      },
    ].filter((p) => p.image);
    this.pages.forEach((p, i) => {
      p.el = el("div", r, "abs full choice-page");
      const img = el("img", p.el, "choice-bg");
      img.src = p.image;
      img.alt = "";
      // The <video> elements are built in update(), the first time the page is on screen:
      // a video created inside a hidden scene never gets past readyState 1 in Chrome, so it never
      // decodes a frame and the window stays black.
      p.vids = p.cases.map(([clip, x, y, w, h]) => {
        const box = el("div", p.el, "choice-case", {
          left: x + "px",
          top: y + "px",
          width: w + "px",
          height: h + "px",
        });
        return { box, clip };
      });
      p.clickT = p.t0 + [1.0, 1.1, 0.95][i];
      const k = (p.clickT - p.t0) / (p.t1 - p.t0),
        s = 1 + 0.018 * k,
        cx = 960 + (p.target[0] - 960) * s,
        cy = 540 + (p.target[1] - 540) * s;
      f.cue(p.clickT, "pop", 0.5);
      // click: a white ring under the tip, then a small white firework
      f.ring({
        t0: p.clickT,
        dur: 0.4,
        cx,
        cy,
        r0: 6,
        r1: 86,
        w: 5,
        color: "#FFFFFF",
        alpha: 0.95,
      });
      f.ring({
        t0: p.clickT + 0.04,
        dur: 0.55,
        cx,
        cy,
        r0: 6,
        r1: 150,
        w: 3,
        color: "#FFFFFF",
        alpha: 0.5,
      });
      f.burst({
        t0: p.clickT + 0.03,
        x: cx,
        y: cy,
        n: 26,
        speed: 430,
        life: 0.5,
        w: 2.6,
        g: 220,
        len: 0.05,
        color: "#FFFFFF",
        seed: 300 + i,
      });
    });
    // exit: { type: 'collapse', beats: 2 } sucks the last page into the centre before the next scene
    if (o.exit?.type === "collapse") {
      this.exT = B(this.k1 - (o.exit.beats ?? 2));
      this.exE = this.t1;
      f.fast(this.exT, this.exE + 0.05, 10);
      f.cue(this.exT, "suck", 0.7, { end: this.exE });
      f.comet({
        t0: this.exE - B(0.1),
        t1: this.exE,
        path: () => [960, 540],
        ease: E.lin,
        tail: 0.01,
        size: 11,
        hold: B(0.4),
        fade: 0.03,
      });
    }
    this.cursor = el("div", r, "choice-cursor");
    this.cursor.innerHTML =
      '<svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><path d="M3 2 L3 19.5 L8.1 15.2 L11.2 21.8 L14.3 20.3 L11.2 13.8 L17.5 13.8 Z" fill="#FFFFFF" stroke="rgba(0,0,0,.6)" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  }
  update(t) {
    const seek = location.search.includes("render"),
      col = this.exT ? tw(t, this.exT, this.exE, E.inExpo) : 0,
      cs = 1 - col,
      co = 1 - clamp((col - 0.7) / 0.3);
    for (const p of this.pages) {
      const on = t >= p.t0 - 0.001 && t < p.t1;
      vis(p.el, on);
      if (!on) continue;
      const s = 1 + 0.018 * tw(t, p.t0, p.t1, E.lin);
      set(p.el, "transform", `scale(${(s * cs).toFixed(4)})`);
      set(p.el, "opacity", co.toFixed(3));
      // travel, arrive just before the click, then hold with a tiny idle bob
      const mv = tw(t, p.t0 + 0.1, p.clickT - 0.12, E.inOutCubic),
        x = lerp(p.from[0], p.target[0], mv),
        y = lerp(p.from[1], p.target[1], mv) + Math.sin(t * 5.2) * 1.4,
        press =
          Math.abs(t - p.clickT) < 0.11 ? 1 - Math.abs(t - p.clickT) / 0.11 : 0;
      set(
        this.cursor,
        "transform",
        `translate(${(960 + (x - 960) * s * cs).toFixed(1)}px, ${(540 + (y - 540) * s * cs).toFixed(1)}px) scale(${(
          (1 - 0.22 * press) *
          cs
        ).toFixed(3)})`,
      );
      set(this.cursor, "opacity", co.toFixed(3));
      // One clip per frame, each after the previous one has decoded a frame: Chrome loads
      // one video at a time here, and the ones started together would stay black.
      for (let j = 0; j < p.vids.length; j++) {
        const c = p.vids[j];
        if (c.v) {
          if (c.v.readyState < 2) break;
          continue;
        }
        const v = el("video", c.box, "choice-vfilm");
        v.src = c.clip;
        v.muted = true;
        v.loop = true;
        v.playsInline = true;
        v.preload = "auto";
        v.setAttribute("muted", "");
        v.setAttribute("playsinline", "");
        v.autoplay = !seek;
        c.v = v;
        break;
      }
      for (const c of p.vids) {
        if (!c.v) continue;                    // the clip starts loading a frame later
        const v = c.v,
          want = Math.max(0, t - p.t0) % (v.duration || 2);
        v.__want = want;
        if (!seek) {
          if (v.paused) v.play().catch(() => {});
          if (v.readyState >= 2 && Math.abs(v.currentTime - want) > 0.25)
            v.currentTime = want;
        }
      }
    }
  }
  // the page must stay aligned with its click targets: no default push/roll, only the slow page zoom
  cam() {
    return { s: 1, r: 0 };
  }
}

// ---------- Round: clips evenly spaced on a ring, the ring orbits, one word in the middle ----------
// { clips: [...], text: 'solgrid', radius: 430, radiusX / radiusY for an ellipse, cardWidth: 180,
//   speed: 10 (seconds per full turn), direction: 1 (clockwise), startAngle: -90 (first card on top),
//   exit: { type: 'collapse', beats: 2 } (suck the ring into the centre before the next scene) }
// Cards stay upright while they travel the circle; every clip keeps playing, seeked per sub-frame.
export class Round extends Scene {
  build() {
    const f = this.f,
      r = this.root,
      o = this.o,
      seek = location.search.includes("render"),
      rx = o.radiusX ?? o.radius ?? 430,
      ry = o.radiusY ?? o.radius ?? 430,
      w = o.cardWidth ?? 180;
    f.ground(this.t0, this.t1, C.bg);
    this.ring = el("div", r, "abs full round-ring");
    this.guide = el("div", this.ring, "round-guide", {
      left: 960 - rx + "px",
      top: 540 - ry + "px",
      width: 2 * rx + "px",
      height: 2 * ry + "px",
    });
    const clips = o.clips || [],
      n = clips.length;
    // The <video> elements are built in update(), the first time the scene is on screen:
    // a video created inside a hidden scene never gets past readyState 1 in Chrome, so it never
    // decodes a frame and the card stays black.
    this.cards = clips.map((src, i) => {
      const card = el("div", this.ring, "round-card", {
          width: w + "px",
          height: (w * 9) / 16 + "px",
        });
      return { card, src, v: null, a0: (o.startAngle ?? -90) + (i * 360) / n, i };
    });
    this.word = type(r, o.text || "solgrid", {
      size: o.textSize || 150,
      wdth: o.textWdth || 108,
      color: cc(o.textColor) || C.paper,
      cls: "abs round-word",
    });
    f.bokeh({
      t0: this.t0,
      t1: this.t1,
      n: 60,
      color: C.paper,
      size: 2,
      vy: -18,
      alpha: 0.25,
      seed: 501,
    });
    f.cue(this.t0, "impact", 0.6);
    f.fast(this.t0, this.t0 + 0.5, 8);
    f.burst({
      t0: this.t0,
      x: 960,
      y: 540,
      n: 26,
      speed: 1000,
      life: 0.45,
      seed: 502,
    });
    this.cards.forEach((c, i) => f.cue(this.t0 + 0.03 + i * 0.02, "pop", 0.16));
    // exit: { type: 'collapse', beats: 2 } sucks the ring and the word into the centre
    if (o.exit?.type === "collapse") {
      this.exT = B(this.k1 - (o.exit.beats ?? 2));
      this.exE = this.t1;
      f.fast(this.exT, this.exE + 0.05, 10);
      f.cue(this.exT, "suck", 0.7, { end: this.exE });
      f.comet({
        t0: this.exE - B(0.1),
        t1: this.exE,
        path: () => [960, 540],
        ease: E.lin,
        tail: 0.01,
        size: 11,
        hold: B(0.4),
        fade: 0.03,
      });
    }
  }
  update(t) {
    const o = this.o,
      seek = location.search.includes("render"),
      rx = o.radiusX ?? o.radius ?? 430,
      ry = o.radiusY ?? o.radius ?? 430,
      rot = (((t - this.t0) * 360) / (o.speed || 10)) * (o.direction || 1),
      a = tw(t, this.t0, this.t0 + 0.35, E.outCubic),
      col = this.exT ? tw(t, this.exT, this.exE, E.inExpo) : 0,
      cs = 1 - col,
      co = 1 - clamp((col - 0.7) / 0.3);
    set(this.guide, "opacity", (0.9 * a).toFixed(3));
    set(this.ring, "transformOrigin", "960px 540px");
    set(this.ring, "transform", `scale(${cs.toFixed(4)})`);
    set(this.ring, "opacity", co.toFixed(3));
    // One clip per frame, each after the previous one has decoded a frame: Chrome loads
    // one video at a time here, and the ones started together would stay black.
    for (const c of this.cards) {
      if (c.v) {
        if (c.v.readyState < 2) break;
        continue;
      }
      const v = el("video", c.card, "round-vfilm");
      v.src = c.src;
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.preload = "auto";
      v.setAttribute("muted", "");
      v.setAttribute("playsinline", "");
      v.autoplay = !seek;
      c.v = v;
      break;
    }
    for (const c of this.cards) {
      const p = tw(
          t,
          this.t0 + c.i * 0.02,
          this.t0 + c.i * 0.02 + 0.5,
          E.outBack,
        ),
        ang = ((c.a0 + rot) * Math.PI) / 180,
        x = 960 + Math.cos(ang) * rx * p,
        y = 540 + Math.sin(ang) * ry * p;
      set(
        c.card,
        "transform",
        `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) translate(-50%,-50%) scale(${lerp(0.35, 1, p).toFixed(4)})`,
      );
      set(c.card, "opacity", clamp(p * 1.6).toFixed(3));
      if (!c.v) continue;                      // the clip starts loading a frame later
      const v = c.v,
        want = Math.max(0, t - this.t0) % (v.duration || 2);
      v.__want = want;
      if (!seek) {
        if (v.paused) v.play().catch(() => {});
        if (v.readyState >= 2 && Math.abs(v.currentTime - want) > 0.25)
          v.currentTime = want;
      }
    }
    const w = this.word,
      ww = w.offsetWidth,
      wh = w.offsetHeight,
      wp = tw(t, this.t0 + 0.12, this.t0 + 0.5, E.outBack);
    set(
      w,
      "transform",
      `translate(${(960 - ww / 2).toFixed(1)}px,${(540 - wh / 2).toFixed(1)}px) scale(${(lerp(0.8, 1, wp) * cs).toFixed(4)})`,
    );
    set(w, "opacity", clamp(wp * 1.5 * co).toFixed(3));
  }
  cam() {
    return { s: 1, r: 0 };
  }
}

// ---------- Perfect: OWN <thing>. over a living mock, the positive counterpart of Strike ----------
// { own: 'OWN', items: [{ at, word, ground: 'paper', in: 'whipY', ui: { type, ... } }] }
// ui.types: agents ({ agents: [{ name, icon }] }), tiles ({ tiles: [[name, icon, version]] }),
// videos ({ videos: ['video1.png', ...] }). Mocks enter and stay alive; there is no kill and no TV-off.
export class Perfect extends Scene {
  build() {
    const f = this.f,
      r = this.root,
      o = this.o,
      n = o.items.length,
      span = (this.k1 - this.k0) / n;
    r.classList.add("persp");
    this.items = o.items.map((it, i) => {
      const k = it.at ?? this.k0 + i * span,
        kEnd =
          i < n - 1 ? (o.items[i + 1].at ?? this.k0 + (i + 1) * span) : this.k1,
        ui = it.ui || { type: "tiles" },
        light = isLight(it.ground || "paper");
      const S = {
        it,
        ui,
        t: B(k),
        te: B(kEnd),
        tOwn: B(k + 0.5),
        tFill: B(k + 1),
        light,
        wo: { size: 170, wdth: 110, color: light ? C.ink : C.paper },
      };
      f.ground(S.t, S.te, cc(it.ground || "paper"));
      if (it.in === "whipY" || (i > 0 && !it.in)) f.whip(S.t, 0, 1150, 0.12);
      else if (it.in === "whipX") f.whip(S.t, 1650, 0, 0.12, 2);
      else if (i > 0) f.cut(S.t);
      S.box = el("div", r, "abs full p3d");
      S.own = type(S.box, o.own || "OWN", {
        size: 170,
        wdth: 110,
        color: C.accent,
        glow: light ? 0 : 18,
        cls: "abs",
      });
      S.w = type(S.box, it.word, { ...S.wo, stroke: 3, cls: "abs" });
      f.bump(S.tOwn, 0.035);
      f.shake(S.tOwn, 8);
      f.cue(S.tOwn, "thock", 0.8);
      f.cue(S.tOwn, "hit", 0.85);
      f.fast(S.t, S.t + 0.6, 8);

      if (ui.type === "agents") {
        S.agents = (ui.agents || []).slice(0, 4).map((a, j) => {
          const card = el("div", S.box, "agent", {
              left: 360 + j * 320 + "px",
              top: "475px",
            }),
            img = el("img", card, "aicon");
          img.src = a.icon;
          img.alt = a.name;
          el("div", card, "mono aname").textContent = a.name;
          f.cue(S.t + 0.05 + j * 0.07, "pop", 0.2);
          return card;
        });
      } else if (ui.type === "videos") {
        // A <video> that is created while its scene is still hidden never gets past readyState 1
        // in Chrome: it buffers metadata only, no frame is ever decoded and the card stays black.
        // The cards are built the first time the scene is on screen instead (see update).
        S.pendingVideos = (ui.videos || []).slice(0, 4);
        for (let j = 0; j < S.pendingVideos.length; j++)
          f.cue(S.t + 0.05 + j * 0.07, "pop", 0.2);
      } else {
        S.tiles = el("div", S.box, "abs p3d", {
          left: "441px",
          top: "480px",
          width: "1038px",
          height: "274px",
        });
        const rr = rng(17 + i);
        S.tl = (ui.tiles || []).slice(0, 8).map(([nm, ic, ver], j) => {
          const t = el("div", S.tiles, "tile" + (light ? " lt" : ""), {
            left: (j % 4) * 266 + "px",
            top: Math.floor(j / 4) * 150 + "px",
          });
          el("div", t, "ticon").textContent = ic || "◆";
          el("div", t, "mono tlabel").textContent = nm;
          el("div", t, "mono tver").textContent = ver || "";
          t.rz = (rr() - 0.5) * 50;
          t.z0 = -700 - rr() * 900;
          f.cue(S.t + 0.05 + j * 0.035, "pop", 0.2);
          return t;
        });
      }
      return S;
    });
  }
  update(t) {
    for (const S of this.items) {
      const on = t >= S.t - 0.01 && t < S.te;
      vis(S.box, on);
      if (!on) continue;
      noRow(S.own, S.w, t, S.tOwn, S.tFill, 250, S.wo);
      if (S.agents)
        S.agents.forEach((card, j) => {
          const p = tw(t, S.t + j * 0.07, S.t + j * 0.07 + 0.42, E.outBack),
            bob = Math.sin(t * 3 + j * 1.4) * 8;
          set(
            card,
            "transform",
            `translateY(${(90 * (1 - p) + bob).toFixed(1)}px) scale(${lerp(0.4, 1, p).toFixed(4)}) rotate(${(
              2 * Math.sin(t * 2 + j)
            ).toFixed(2)}deg)`,
          );
          set(card, "opacity", clamp(p * 1.5).toFixed(3));
        });
      if (S.pendingVideos) {
        // Chrome loads one video at a time here: start all of them at once and the others sit
        // at readyState 1 forever - no frame, a black card. So build one card per frame, each
        // one after the previous card has decoded a frame.
        const seek = location.search.includes("render"),
          prev = S.shots && S.shots[S.shots.length - 1],
          j = S.shots ? S.shots.length : 0;
        if ((!prev || prev.vid.readyState >= 2) && j < S.pendingVideos.length) {
          const src = S.pendingVideos[j],
            shot = el("div", S.box, "vshot", {
              left: 650 + (j % 2) * 620 + "px",
              top: 520 + Math.floor(j / 2) * 330 + "px",
            }),
            vid = el("video", shot, "vfilm");
          vid.src = src;
          vid.muted = true;
          vid.loop = true;
          vid.playsInline = true;
          vid.preload = "auto";
          vid.setAttribute("muted", "");
          vid.setAttribute("playsinline", "");
          vid.autoplay = !seek;
          vid.__t0 = S.t + 0.05 + j * 0.07;
          shot.vid = vid;
          S.shots = S.shots || [];
          S.shots.push(shot);
        }
        if (S.shots && S.shots.length >= S.pendingVideos.length) S.pendingVideos = null;
      }
      if (S.shots) {
        const rot = S.ui.rotate ?? 1,
          seek = location.search.includes("render");
        S.shots.forEach((shot, j) => {
          const p = tw(t, S.t + j * 0.07, S.t + j * 0.07 + 0.45, E.outBack),
            bob = Math.sin(t * 2.6 + j * 1.2) * 7,
            v = shot.vid,
            want = Math.max(0, t - v.__t0) % (v.duration || 2);
          set(
            shot,
            "transform",
            `translate(-50%,-50%) translateY(${(110 * (1 - p) + bob).toFixed(1)}px) rotate(${(
              -rot -
              8 * (1 - p)
            ).toFixed(2)}deg) scale(${lerp(0.65, 1, p).toFixed(4)})`,
          );
          set(shot, "opacity", clamp(p * 1.5).toFixed(3));
          // The renderer seeks to __want for every sub-frame; the live preview plays in real time
          // and only corrects when it drifts. Motion blur then averages real video frames.
          v.__want = want;
          if (!seek) {
            if (v.paused) v.play().catch(() => {});
            if (v.readyState >= 2 && Math.abs(v.currentTime - want) > 0.2)
              v.currentTime = want;
          }
        });
      }
      if (S.tl) {
        const sw = tw(t, S.t, S.te, E.inOutCubic);
        set(
          S.tiles,
          "transform",
          `rotateX(${lerp(24, 8, sw).toFixed(2)}deg) rotateY(${lerp(-18, 12, sw).toFixed(2)}deg) translateZ(${lerp(
            -200,
            60,
            sw,
          ).toFixed(1)}px)`,
        );
        S.tl.forEach((tile, j) => {
          const p = tw(t, S.t + j * 0.035, S.t + j * 0.035 + 0.38, E.outBack);
          set(
            tile,
            "transform",
            `translateZ(${lerp(tile.z0, 0, p).toFixed(1)}px) rotateZ(${(tile.rz * (1 - p)).toFixed(2)}deg) translateY(${(
              5 * Math.sin(t * 4 + j * 1.3)
            ).toFixed(1)}px)`,
          );
          set(tile, "opacity", clamp(p * 1.6).toFixed(3));
        });
      }
    }
  }
}

// ---------- Graph: a comet draws a graph, it folds, a giant number lands, the camera flies through it ----------
// { number: '0', label: 'KEYFRAMES', sub: 'DRAGGED BY HAND', ground: 'paper', ticks: i => i * 4 + 'f', portal: true }
export class Graph extends Scene {
  static N = 6;
  build() {
    const f = this.f,
      r = this.root,
      o = this.o;
    this.s = svg("svg", r, {
      class: "full abs",
      viewBox: "0 0 1920 1080",
      style: "overflow:visible",
    });
    const X0 = 260,
      X1 = 1660,
      Y0 = 210,
      Y1 = 760,
      sp = o.from || [960, 629];
    this.pR = polyline([sp, [sp[0], Y1], [X1, Y1]]);
    this.pL = polyline([
      [sp[0], Y1],
      [X0, Y1],
      [X0, Y0],
    ]);
    this.dropLen = Y1 - sp[1];
    this.axR = svg("polyline", this.s, {
      points: ptsAttr([
        [sp[0], Y1],
        [X1, Y1],
      ]),
      fill: "none",
      stroke: rgba(C.paper, 0.55),
      "stroke-width": 2,
    });
    this.axL = svg("polyline", this.s, {
      points: ptsAttr([
        [sp[0], Y1],
        [X0, Y1],
        [X0, Y0],
      ]),
      fill: "none",
      stroke: rgba(C.paper, 0.55),
      "stroke-width": 2,
    });
    this.lenL = this.pL.len;
    this.ticks = svg("g", this.s);
    const tl = o.ticks || ((i) => i * 4 + "f");
    for (let i = 0; i <= 14; i++) {
      svg("line", this.ticks, {
        x1: X0 + i * 100,
        x2: X0 + i * 100,
        y1: Y1,
        y2: i % 2 ? Y1 + 10 : Y1 + 18,
        stroke: rgba(C.paper, 0.4),
        "stroke-width": 1.5,
      });
      if (i % 2 === 0) {
        const tx = svg("text", this.ticks, {
          x: X0 + i * 100,
          y: Y1 + 46,
          class: "svgmono",
          "text-anchor": "middle",
        });
        tx.textContent = tl(i);
      }
    }
    const curve = (u) => cb([X0, Y1], [720, 770], [780, 190], [1110, 235], u),
      curve2 = (u) => cb([1110, 235], [1380, 272], [1460, 290], [X1, 280], u);
    const pts = [];
    for (let i = 0; i <= 120; i++) pts.push(curve(i / 120));
    for (let i = 1; i <= 60; i++) pts.push(curve2(i / 60));
    this.cpath = polyline(pts);
    this.cv = svg("path", this.s, {
      d: "M" + pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L"),
      fill: "none",
      stroke: C.accent,
      "stroke-width": 4,
      "stroke-linecap": "round",
      class: "glowline",
    });
    this.cvLen = this.cpath.len;
    this.kq = [0, 0.3, 0.56, 0.8, 1];
    this.kd = this.kq.map((q) => {
      const [x, y] = this.cpath(q);
      return svg("rect", this.s, {
        x: -11,
        y: -11,
        width: 22,
        height: 22,
        fill: C.bg,
        stroke: C.accent,
        "stroke-width": 3,
        transform: `translate(${x} ${y}) rotate(45)`,
      });
    });
    this.tA = this.k(0);
    this.tA1 = this.k(1);
    this.tC0 = this.k(1);
    this.tC1 = this.k(2.6);
    this.tPop = this.k(2.9);
    this.tF = [this.k(3.35), this.k(3.9)];
    this.tZ = this.k(4);
    this.tX = this.k(5.2);
    f.comet({
      t0: this.tA,
      t1: this.tA1,
      path: (u) => this.pR(u),
      ease: E.inOutCubic,
      tail: 0.14,
      size: 8,
    });
    f.comet({
      t0: this.tA + 0.12,
      t1: this.tA1,
      path: (u) => this.pL(u),
      ease: E.inOutCubic,
      tail: 0.14,
      size: 8,
    });
    f.comet({
      t0: this.tC0,
      t1: this.tC1,
      path: (u) => this.cpath(u),
      ease: E.inOutCubic,
      tail: 0.16,
      size: 10,
    });
    this.kq.forEach((q, i) => {
      const [x, y] = this.cpath(q);
      f.burst({
        t0: this.tPop + i * 0.065,
        x,
        y,
        n: 12,
        speed: 620,
        life: 0.38,
        seed: 60 + i,
        w: 2.6,
      });
      f.ring({
        t0: this.tPop + i * 0.065,
        dur: 0.35,
        cx: x,
        cy: y,
        r0: 8,
        r1: 70,
        w: 4,
      });
    });
    const gr = o.ground ?? "paper",
      light = isLight(gr),
      ink = light ? C.ink : C.paper;
    this.g = el("div", r, "abs full");
    this.zEcho = [0, 1, 2].map(() =>
      type(this.g, o.number ?? "0", {
        size: 780,
        stroke: 3,
        color: rgba(ink, 0.4),
        cls: "abs",
      }),
    );
    this.portal = el("div", this.g, "abs", {
      background: C.bg,
      borderRadius: "50%",
    });
    vis(this.portal, o.portal !== false);
    this.zero = type(this.g, o.number ?? "0", {
      size: 780,
      color: ink,
      cls: "abs",
    });
    this.kw = type(this.g, o.label || "", {
      size: 128,
      wdth: 100,
      color: ink,
      cls: "abs",
    });
    this.kb = el("div", this.g, "abs mono sub" + (light ? " lt" : ""));
    this.kb.textContent = o.sub || "";
    [this.zW, this.zH] = meas(this.zero);
    this.zfit = fitTo(this.zW + 40 + this.kw.offsetWidth + 60, 1500);
    this.zX = 500;
    this.zY = 540;
    this.oPt = [
      this.zX,
      this.zY - (this.zH / 2) * this.zfit + 0.485 * 780 * this.zfit,
    ];
    // number: false keeps the scene on the dark ground: the big keyframe card, its white
    // background and the flight through it are all skipped
    const noNum = (this.noNum = o.number === false);
    if (gr && !noNum) f.ground(this.tZ, this.t1, cc(gr));
    if (!noNum) {
      f.ray({
        t0: this.tZ,
        dur: 0.5,
        color: ink,
        alpha: light ? 0.5 : 0.8,
        n: 70,
        r0: 280,
        r1: 1500,
        w: 3,
        screen: true,
        seed: 71,
        ...(light ? { blend: "source-over" } : {}),
      });
      f.shake(this.tZ, 18);
      f.bump(this.tZ, 0.06);
      f.bump(this.k(5), 0.03);
    }
    f.fast(this.tZ - 0.03, this.tZ + 0.25, 12);
    f.fast(this.tF[0], this.tZ, 8);
    if (o.portal !== false) {
      f.smear(this.tX + 0.05, this.t1, 2.2);
      f.fast(this.tX, this.t1, 12);
      f.cue(this.tX, "whoosh_big", 0.8);
    }
    f.cue(this.tA, "draw", 0.55);
    f.cue(this.tC0, "draw", 0.5);
    this.kq.forEach((q, i) => f.cue(this.tPop + i * 0.065, "tick", 0.5));
    f.cue(this.tF[0], "suck", 0.45, { end: this.tZ });
    f.cue(this.tZ, "impact", 1);
  }
  head(t) {
    return this.cpath(
      E.inOutCubic(clamp((t - this.tC0) / (this.tC1 - this.tC0))),
    );
  }
  cam(t) {
    const u = clamp((t - this.t0) / (this.t1 - this.t0));
    let s = 1 + 0.05 * u,
      x = 0,
      y = 0,
      r = lerp(0.6, -0.6, u);
    const fin =
      tw(t, this.tC0 - 0.25, this.tC0 + 0.2, E.inOutCubic) *
      (1 - tw(t, this.tC1, this.tC1 + 0.4, E.inOutCubic));
    if (fin > 0) {
      const [hx, hy] = this.head(t - 0.06);
      x = (hx - 960) * 0.8 * fin;
      y = (hy - 540) * 0.8 * fin;
      s *= lerp(1, 1.5, fin);
    }
    if (this.o.portal !== false && this.o.number !== false) {
      const z = zoomThrough(t, this.tX, this.t1, this.oPt, { s, r });
      if (z) return z;
    }
    return { x, y, s, r };
  }
  update(t) {
    const a = tw(t, this.tA, this.tA1, E.inOutCubic),
      aL = tw(t, this.tA + 0.12, this.tA1, E.inOutCubic);
    this.axR.setAttribute(
      "stroke-dasharray",
      `${Math.max(0, this.pR.len * a - this.dropLen).toFixed(1)} 9999`,
    );
    this.axL.setAttribute(
      "stroke-dasharray",
      `${(this.lenL * aL).toFixed(1)} 9999`,
    );
    set(
      this.ticks,
      "opacity",
      tw(t, this.k(0.7), this.k(0.7) + 0.2).toFixed(3),
    );
    const c = tw(t, this.tC0, this.tC1, E.inOutCubic);
    this.cv.setAttribute(
      "stroke-dasharray",
      `${(this.cvLen * c).toFixed(1)} 9999`,
    );
    const fold = this.noNum ? 0 : tw(t, this.tF[0], this.tF[1], E.inCubic);
    set(this.s, "transformOrigin", "960px 760px");
    set(
      this.s,
      "transform",
      `scaleY(${(1 - fold).toFixed(4)}) scaleX(${(1 - fold * 0.3).toFixed(4)})`,
    );
    vis(this.s, this.noNum || t < this.tZ);
    this.kd.forEach((d, i) => {
      const show =
        c >= this.kq[i] - 0.001
          ? tw(
              t,
              this.tC0 + (this.tC1 - this.tC0) * this.kq[i] * 0.9,
              this.tC0 + (this.tC1 - this.tC0) * this.kq[i] * 0.9 + 0.12,
              E.outBack,
            )
          : 0;
      const pop = tw(
          t,
          this.tPop + i * 0.065,
          this.tPop + i * 0.065 + 0.16,
          E.outCubic,
        ),
        [x, y] = this.cpath(this.kq[i]);
      d.setAttribute(
        "transform",
        `translate(${x} ${y}) rotate(45) scale(${(show * (1 + pop * 1.2)).toFixed(3)})`,
      );
      d.setAttribute("opacity", (1 - pop).toFixed(3));
    });
    vis(this.g, !this.noNum && t >= this.tZ - 0.02);
    if (this.noNum || t < this.tZ - 0.02) return;
    const z = tw(t, this.tZ, this.tZ + 0.22, E.outExpo),
      zf = this.zfit;
    set(
      this.zero,
      "transform",
      at(this.zX, this.zY, `scale(${(lerp(2.8, 1, z) * zf).toFixed(3)})`),
    );
    set(this.zero, "opacity", tw(t, this.tZ - 0.02, this.tZ + 0.04).toFixed(3));
    set(this.portal, "width", this.zW * 0.32 + "px");
    set(this.portal, "height", 780 * 0.5 + "px");
    set(
      this.portal,
      "transform",
      at(
        this.oPt[0],
        this.oPt[1],
        `scale(${(lerp(2.8, 1, z) * zf).toFixed(3)})`,
      ),
    );
    this.zEcho.forEach((e, i) => {
      const p0 = this.tZ + i * B(0.5),
        q = clamp((t - p0) / 0.5);
      set(
        e,
        "transform",
        at(
          this.zX,
          this.zY,
          `scale(${(lerp(1, 1.7, E.outCubic(q)) * zf).toFixed(3)})`,
        ),
      );
      set(e, "opacity", (t >= p0 ? (1 - q) * 0.9 : 0).toFixed(3));
    });
    const k1 = tw(t, this.tZ + 0.05, this.tZ + 0.3, E.outExpo),
      k2 = tw(t, this.tZ + 0.12, this.tZ + 0.4, E.outExpo),
      lx = this.zX + (this.zW * zf) / 2 + 60;
    set(
      this.kw,
      "transform",
      `translate(${(lx + 320 * (1 - k1)).toFixed(1)}px, 452px) scale(${zf})`,
    );
    set(this.kw, "transformOrigin", "0 0");
    set(this.kw, "opacity", k1.toFixed(3));
    set(
      this.kb,
      "transform",
      `translate(${(lx + 8 + 220 * (1 - k2)).toFixed(1)}px, 610px)`,
    );
    set(this.kb, "opacity", k2.toFixed(3));
  }
}

// ---------- Hero: a kicker line, then an extruded 3D title flies in, orbits, flips and shines ----------
// { kicker: 'WRITTEN BY', title: 'OPUS 5.5', sub: 'in Claude Code', chevron: '> ' }
export class Hero extends Scene {
  static N = 8;
  build() {
    const f = this.f,
      r = this.root,
      o = this.o;
    r.classList.add("persp");
    this.by = letters(r, o.kicker || "", { size: 120, wdth: 125, cls: "abs" });
    this.byFit = fitTo(this.by.e.offsetWidth, 1500);
    this.w = el("div", r, "abs p3d", { left: "960px", top: "590px" });
    this.ghost = [3, 2, 1].map((i) =>
      type(this.w, o.title, {
        size: 250,
        wdth: 108,
        stroke: 2,
        color: rgba(C.accent, 0.16 * (4 - i)),
        cls: "abs",
      }),
    );
    this.title = extrude(this.w, o.title, {
      size: 250,
      wdth: 108,
      layers: 44,
      depth: 96,
      face: C.paper,
    });
    this.title.classList.add("abs");
    sheen(this.title.face, C.paper);
    [this.tw0, this.th0] = meas(this.title.face);
    this.tfit = fitTo(this.tw0, 1500);
    this.sub = el("div", r, "abs mono chev");
    el("span", this.sub, "chv").textContent = o.chevron ?? "> ";
    this.subT = el("span", this.sub);
    this.subC = el("span", this.sub, "blk");
    this.tL = this.k(2);
    const cx = 960,
      cy = 590;
    f.comet({
      t0: this.k(0.4),
      t1: this.tL,
      path: (u) => {
        const ang = -2.2 + u * Math.PI * 2.4,
          rr = 360 * (1 - u * u * u) + 4;
        return [cx + Math.cos(ang) * rr * 1.3, cy + Math.sin(ang) * rr * 0.62];
      },
      ease: E.inCubic,
      tail: 0.22,
      size: 10,
    });
    f.slash({
      t0: this.tL + 0.03,
      x1: 480,
      y1: 840,
      x2: 1460,
      y2: 330,
      dur: 0.11,
      hold: 0.16,
      fade: 0.25,
      w: 6,
    });
    hitFx(f, this.tL, { hit: 2, at: [960, 590] });
    f.bump(this.k(4), 0.03);
    f.bump(this.k(6), 0.03);
    f.bokeh({
      t0: this.t0,
      t1: this.t1,
      n: 46,
      color: C.accent,
      size: 2.4,
      vx: 24,
      vy: -30,
      alpha: 0.45,
      seed: 84,
    });
    f.fast(this.t0, this.t0 + 0.5, 8);
    f.fast(this.k(4), this.k(4.5), 10);
    f.fast(this.k(6), this.k(6.6), 8);
    this.by.spans.forEach((_, i) =>
      f.cue(this.t0 + 0.06 + i * 0.025, "key", 0.2),
    );
    f.cue(this.k(0.4), "whoosh", 0.6);
    f.cue(this.tL, "impact_big", 1);
    f.cue(this.tL + 0.03, "slash", 0.8);
    f.cue(this.k(3.3), "sparkle", 0.35);
    f.cue(this.k(6.2), "sparkle", 0.35);
    f.cue(this.k(4) + 0.05, "whoosh_big", 0.55);
    f.slash({
      t0: this.k(5.5),
      x1: -100,
      y1: 700,
      x2: 2020,
      y2: 480,
      dur: 0.1,
      hold: 0.05,
      fade: 0.2,
      w: 4,
    });
    f.cue(this.k(5.5), "slash", 0.75);
    const sub = o.sub || "";
    for (let i = 0; i < Math.min(16, sub.length); i++)
      f.cue(this.k(5) + (0.4 * i) / Math.min(16, sub.length), "key", 0.16);
  }
  cam(t) {
    const u = clamp((t - this.t0) / (this.t1 - this.t0)),
      land = tw(t, this.t0, this.t0 + 0.6, E.outExpo);
    return {
      s: lerp(this.o.landZoom ?? 1.7, 1, land) * (1 + 0.08 * E.inOutCubic(u)),
      r: lerp(-1, 1, u) + 4 * (1 - land),
      x: lerp(-30, 30, u),
    };
  }
  update(t) {
    const d = t - this.t0,
      ent = tw(t, this.t0, this.t0 + 0.35, E.outExpo);
    tumble(this.by.spans, t, this.t0, {
      stagger: 0.025,
      dur: 0.3,
      rot: 60,
      dy: -120,
      seed: 25,
    });
    set(
      this.by.e,
      "transform",
      at(960 + 700 * (1 - ent) - d * 90, 270, `scale(${this.byFit})`),
    );
    const u = tw(t, this.tL, this.tL + 0.45, E.outExpo),
      orb = E.inOutCubic(tw(t, this.tL, this.t1, E.lin)),
      flip = 360 * E.inOutCubic(tw(t, this.k(4), this.k(4) + 0.3, E.lin));
    vis(this.w, t >= this.tL - 0.01);
    const z = lerp(-2400, 0, u) + 60 * orb;
    set(
      this.w,
      "transform",
      `translateZ(${z.toFixed(1)}px) rotateX(${(lerp(18, 9, u) - 6 * orb + flip).toFixed(2)}deg) rotateY(${(lerp(-140, -18, u) + 48 * orb).toFixed(2)}deg) scale(${this.tfit})`,
    );
    set(this.w, "opacity", tw(t, this.tL - 0.01, this.tL + 0.05).toFixed(3));
    set(
      this.title,
      "transform",
      `translate(${-this.tw0 / 2}px,${-this.th0 / 2}px)`,
    );
    const sw = Math.max(
      tw(t, this.k(3.3), this.k(3.3) + 0.5, E.inOutCubic) *
        (t < this.k(6.2) ? 1 : 0),
      tw(t, this.k(6.2), this.k(6.2) + 0.5, E.inOutCubic),
    );
    set(
      this.title.face,
      "backgroundPosition",
      `${lerp(100, 0, sw).toFixed(2)}% 0`,
    );
    const gh = tw(t, this.k(6), this.k(6.6), E.outCubic);
    this.ghost.forEach((g, i) => {
      set(
        g,
        "transform",
        `translate(${-this.tw0 / 2}px,${-this.th0 / 2}px) translateZ(${(-(3 - i) * 190 * gh - 100).toFixed(1)}px)`,
      );
      set(g, "opacity", gh.toFixed(3));
    });
    const txt = this.o.sub || "",
      n = Math.floor(tw(t, this.k(5), this.k(5) + 0.4, E.lin) * txt.length);
    this.subT.textContent = txt.slice(0, n);
    set(
      this.subC,
      "opacity",
      t < this.k(5)
        ? "0"
        : n < txt.length || Math.floor(t * 3.4) % 2 === 0
          ? "1"
          : "0",
    );
    set(this.sub, "transform", at(960, 885));
    set(
      this.sub,
      "opacity",
      (txt ? tw(t, this.k(4.8), this.k(5)) : 0).toFixed(3),
    );
  }
}

// ---------- Prompt: a brief types itself (camera on the caret), keywords punch, then a push into Enter = the drop ----------
// { label: 'BRIEF.md', text: [['plain text '], ['keyword', 1], ...], unit: 'CHARS', doodles: true }
// Brief entries can also be token arrays. A number applies to the token before it:
// 1 = keyword highlight + pop, 2 = an arc/pill wrap (markdown-inline-code style, accent ground).
// The Enter key fills the frame with the accent on the block's last beat: start the next block on an accent ground.
function briefLines(items) {
  const lines = [];
  for (const it of items) {
    if (!Array.isArray(it)) {
      lines.push([{ text: String(it), effect: 0 }]);
      continue;
    }
    if (
      it.length === 2 &&
      typeof it[0] === "string" &&
      typeof it[1] === "number"
    ) {
      lines.push([{ text: it[0], effect: it[1] }]);
      continue;
    }
    const line = [];
    let last = null;
    for (const v of it) {
      if (typeof v === "number") {
        if (last) last.effect = v;
      } else if (typeof v === "string") {
        last = { text: v, effect: 0 };
        line.push(last);
      } else if (Array.isArray(v) && typeof v[0] === "string") {
        last = { text: v[0], effect: typeof v[1] === "number" ? v[1] : 0 };
        line.push(last);
      }
    }
    lines.push(line);
  }
  return lines;
}
export class Prompt extends Scene {
  static N = 19;
  build() {
    const f = this.f,
      r = this.root,
      o = this.o;
    r.classList.add("persp");
    this.g = el("div", r, "abs full p3d");
    const X = 340,
      Y = 395,
      Wd = 1240,
      Hd = 330;
    this.X = X;
    this.Y = Y;
    this.panel = el("div", this.g, "abs briefbox", {
      left: X + "px",
      top: Y + "px",
      width: Wd + "px",
      height: Hd + "px",
    });
    this.s = svg("svg", this.g, {
      class: "full abs",
      viewBox: "0 0 1920 1080",
    });
    const P = chamferPts(X, Y, Wd, Hd, 16);
    this.outline = svg("polyline", this.s, {
      points: ptsAttr(P),
      fill: "none",
      stroke: rgba(C.paper, 0.75),
      "stroke-width": 2.2,
    });
    this.oPath = polyline(P);
    this.oLen = this.oPath.len;
    const hd = el("div", this.panel, "bhead");
    const l = el("div", hd, "mono");
    el("span", l, "bdot");
    el("span", l).textContent = o.label || "BRIEF.md";
    this.count = el("div", hd, "mono");
    this.text = el("div", this.panel, "btext mono");
    this.chars = [];
    this.kws = [];
    let prev = "";
    for (const line of briefLines(o.text)) {
      for (const tk of line) {
        if (
          prev &&
          !/\s$/.test(prev) &&
          !/^\s/.test(tk.text) &&
          !/^[,.;:!?)\]]/.test(tk.text)
        ) {
          const sp = el("span", this.text, "bc");
          sp.textContent = " ";
          this.chars.push(sp);
        }
        const effect = tk.effect | 0,
          host =
            effect === 1
              ? el("span", this.text, "kw")
              : effect === 2
                ? el("span", this.text, "code2")
                : this.text,
          i0 = this.chars.length;
        for (const ch of tk.text) {
          const c = el("span", host, "bc");
          c.textContent = ch;
          this.chars.push(c);
        }
        if (effect)
          this.kws.push({ host, i0, i1: this.chars.length - 1, effect });
        prev = tk.text;
      }
    }
    this.caret = el("div", this.text, "caret");
    this.cpos = this.chars.map((c) => [...relPos(c, this.text), c.offsetWidth]);
    // typing fills beats 1.3 to 11.4 of the block, whatever the length of the brief
    const rr = rng(11),
      raw = this.chars.map(
        (c) => 0.55 + 0.9 * rr() + (/[,:.]/.test(c.textContent) ? 3 : 0),
      ),
      tot = raw.reduce((a, b) => a + b, 0);
    const ta = this.k(1.3),
      tb = this.k(11.4);
    let tt = ta;
    this.tc = raw.map((v) => {
      const x = tt;
      tt += (v / tot) * (tb - ta);
      return x;
    });
    this.kws.forEach((k) => {
      k.t = this.tc[k.i1] + 0.04;
    });
    this.enter = el("div", this.panel, "enter");
    this.enter.textContent = "↵";
    this.tE = this.k(13.5);
    this.tP = this.k(16);
    this.tPush = this.k(14.6);
    this.kt = this.kws.map((k) => k.t);
    this.doodles = o.doodles !== false;
    if (this.doodles) {
      const kt = this.kt;
      this.aa = type(this.g, "Aa", { size: 150, cls: "abs" });
      if (kt.length > 1)
        f.comet({
          t0: kt[1],
          t1: this.k(18),
          path: (u, s) => {
            const a = (s - kt[1]) * 4.2 - 1.2;
            return [1695 + Math.cos(a) * 120, 300 + Math.sin(a) * 52];
          },
          ease: E.lin,
          tail: 0.3,
          size: 7,
        });
      this.orb = svg("ellipse", this.s, {
        cx: 1695,
        cy: 300,
        rx: 120,
        ry: 52,
        fill: "none",
        stroke: rgba(C.paper, 0.25),
        "stroke-width": 1.5,
        "stroke-dasharray": "4 7",
      });
      this.cube = Array.from({ length: 12 }, () =>
        svg("line", this.s, {
          stroke: C.accent,
          "stroke-width": 2.4,
          "stroke-linecap": "round",
        }),
      );
      this.tun = [0, 1, 2, 3].map(() =>
        svg("polyline", this.s, {
          fill: "none",
          stroke: rgba(C.paper, 0.6),
          "stroke-width": 1.8,
        }),
      );
      this.cutA = el("div", this.g, "abs cutsq");
      this.cutB = el("div", this.g, "abs cutsq");
      this.cutA.style.clipPath = "polygon(0 0,100% 0,0 100%)";
      this.cutB.style.clipPath = "polygon(100% 0,100% 100%,0 100%)";
    }
    f.comet({
      t0: this.k(0.1),
      t1: this.k(1.3),
      path: (u) => this.oPath(u),
      ease: E.inOutCubic,
      tail: 0.16,
      size: 9,
    });
    this.kws.forEach((k, i) => {
      const [l2, tp, w] = this.cpos[k.i1],
        [l0] = this.cpos[k.i0],
        cx = X + 40 + (l0 + l2 + w) / 2,
        cy = Y + 74 + tp + 20;
      f.burst({
        t0: k.t,
        x: X + 40 + l2 + w,
        y: Y + 74 + tp + 20,
        n: k.effect === 2 ? 24 : 14,
        speed: k.effect === 2 ? 900 : 700,
        life: 0.35,
        seed: 140 + i,
        w: 2.4,
      });
      if (k.effect === 2)
        f.ring({ t0: k.t, dur: 0.5, cx, cy, r0: 40, r1: 380, w: 8, sy: 0.5 });
      f.bump(k.t, 0.02);
      f.cue(k.t + 0.02, "pop", 0.35);
      f.cue(k.t + 0.02, "tick", 0.3);
    });
    this.pulses = this.kws.slice(0, 6).map((kw, i) => {
      const t = this.k(12.5 + i * 0.5),
        [l2, tp, w] = this.cpos[kw.i1],
        [l0] = this.cpos[kw.i0],
        cx = X + 40 + (l0 + l2 + w) / 2,
        cy = Y + 74 + tp + 20;
      f.cue(t, "tick", 0.45);
      f.cue(t, "pop", 0.3);
      f.bump(t, 0.025);
      f.burst({
        t0: t,
        x: cx,
        y: cy,
        n: 18,
        speed: 900,
        life: 0.4,
        seed: 170 + i,
        w: 2.6,
      });
      f.ring({ t0: t, dur: 0.4, cx, cy, r0: 30, r1: 260, w: 6, sy: 0.45 });
      return t;
    });
    f.ray({
      t0: this.tPush,
      dur: this.t1 - this.tPush,
      inward: true,
      color: C.accent,
      n: 110,
      r0: 70,
      r1: 1300,
      w: 2.2,
      rate: 1.9,
      screen: true,
      seed: 151,
    });
    [15, 16, 17, 17.5, 18, 18.25, 18.5].forEach((k) =>
      f.ring({
        t0: this.k(k),
        dur: 0.32,
        r0: 1100,
        r1: 60,
        w: 6,
        color: C.paper,
        alpha: 0.5,
        screen: true,
      }),
    );
    f.ring({ t0: this.tP, dur: 0.45, r0: 40, r1: 900, w: 14, screen: true });
    f.flash({
      t0: this.tP,
      dur: 0.18,
      rise: 0.01,
      color: C.accent,
      peak: 0.25,
    });
    f.shake(this.tP, 12);
    f.fast(this.t0, this.k(1.5), 8);
    f.fast(this.k(11.6), this.k(12.6), 8);
    f.fast(this.tPush, this.t1 + 0.05, 10);
    f.smear(this.k(17.5), this.t1, 1.8);
    f.light(this.k(18.3), this.t1);
    f.cue(this.k(0.1), "draw", 0.6);
    this.tc.forEach((v, i) => {
      if (this.chars[i].textContent !== " " || i % 2) f.cue(v, "key", 0.18);
    });
    f.cue(this.tE, "pop", 0.5);
    f.cue(this.tP, "click", 1);
    f.cue(this.t1 - 1.5, "riser", 0.9, { end: this.t1 });
  }
  nAt(t) {
    let lo = 0,
      hi = this.tc.length;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (this.tc[m] <= t) lo = m + 1;
      else hi = m;
    }
    return lo;
  }
  caretAt(t) {
    const n = this.nAt(t),
      i = Math.min(n, this.chars.length - 1),
      [l, tp, w] = this.cpos[i];
    return [
      this.X + 40 + l + (n >= this.chars.length ? w : 0),
      this.Y + 74 + tp + 20,
    ];
  }
  cam(t) {
    let ax = 0,
      ay = 0;
    for (let q = 0; q < 10; q++) {
      const p = this.caretAt(t - q * 0.05);
      ax += p[0];
      ay += p[1];
    }
    ax /= 10;
    ay /= 10;
    const fin =
      tw(t, this.k(1.3) - 0.35, this.k(1.3) + 0.45, E.inOutCubic) *
      (1 - tw(t, this.k(11.6), this.k(12.5), E.inOutCubic));
    let x = (ax - 960) * 0.78 * fin,
      y = (ay - 540 + 30) * 0.9 * fin,
      s =
        lerp(1, 1.6, fin) *
        (1 -
          0.1 * Math.sin(Math.PI * tw(t, this.k(11.6), this.k(13.6), E.lin)));
    const p1 = tw(t, this.tPush, this.tP, E.inOutCubic),
      p2 = tw(t, this.tP + 0.05, this.t1, E.inExpo);
    const kx = this.X + 1240 - 28 - 35,
      ky = this.Y + 330 - 24 - 24;
    x = lerp(x, kx - 960, p1);
    y = lerp(y, ky - 540, p1);
    s *= lerp(1, 2.6, p1) * Math.exp(Math.log(16) * p2);
    const dr = tw(t, this.t0, this.tPush, E.lin);
    return {
      x,
      y,
      s: s * (1 + 0.03 * dr * (1 - p1)),
      r: lerp(-1.4, 0.9, dr) * (1 - p1),
    };
  }
  update(t) {
    const o = tw(t, this.k(0.1), this.k(1.3), E.inOutCubic);
    this.outline.setAttribute(
      "stroke-dasharray",
      `${(this.oLen * o).toFixed(1)} 99999`,
    );
    set(
      this.panel,
      "opacity",
      tw(t, this.k(1), this.k(1.6), E.outCubic).toFixed(3),
    );
    const n = this.nAt(t);
    this.chars.forEach((c, i) =>
      set(c, "visibility", i < n ? "visible" : "hidden"),
    );
    this.count.textContent = `${String(n).padStart(3, "0")} / 2000 ${this.o.unit || "CHARS"}`;
    this.kws.forEach((k, i) => {
      const h = tw(t, k.t, k.t + 0.13, E.outCubic),
        pt = this.pulses[i],
        pu = pt != null && t >= pt ? punch(t, pt, 10) : 0;
      set(k.host, "backgroundSize", `${(h * 100).toFixed(1)}% 100%`);
      set(k.host, "color", h > 0.5 ? C.ink : C.paper);
      set(k.host, "display", "inline-block");
      const amp = k.effect === 2 ? 0.12 : 0.32;
      set(
        k.host,
        "transform",
        `scale(${(1 + amp * pu + 0.1 * (t >= k.t ? punch(t, k.t, 12) : 0)).toFixed(4)})`,
      );
    });
    const typing = n > 0 && n < this.chars.length,
      ref = this.chars[Math.min(n, this.chars.length - 1)];
    const [rx, ry] = relPos(ref, this.text);
    set(
      this.caret,
      "transform",
      `translate(${n < this.chars.length ? rx : rx + ref.offsetWidth}px,${ry + 4}px)`,
    );
    set(
      this.caret,
      "opacity",
      t < this.k(1.2) || t > this.tP
        ? "0"
        : typing || Math.floor(t * 3.4) % 2 === 0
          ? "1"
          : "0",
    );
    const e1 = tw(t, this.tE, this.tE + 0.25, E.outBack),
      pr = tw(t, this.tP, this.tP + 0.08, E.outCubic),
      rel = tw(t, this.tP + 0.08, this.tP + 0.25, E.outCubic);
    set(
      this.enter,
      "transform",
      `scale(${(e1 * (1 - pr * 0.14 + rel * 0.14) * (1 + 0.06 * Math.sin(t * 18) * (t > this.tPush && t < this.tP ? 1 : 0))).toFixed(3)})`,
    );
    set(this.enter, "background", t >= this.tP ? C.accent : "transparent");
    set(this.enter, "color", t >= this.tP ? C.ink : C.paper);
    set(
      this.enter,
      "borderColor",
      t >= this.tPush ? C.accent : rgba(C.paper, 0.5),
    );
    set(
      this.enter,
      "boxShadow",
      t > this.tPush
        ? `0 0 ${(20 + 30 * tw(t, this.tPush, this.tP)).toFixed(0)}px ${rgba(C.accent, 0.8)}`
        : "none",
    );
    if (this.doodles) {
      const kt = this.kt,
        dm = (i) => (kt[i] == null ? 0 : tw(t, kt[i], kt[i] + 0.3, E.outBack));
      const d0 = dm(0),
        ph = (t - (kt[0] || 0)) * 3.1;
      styleType(this.aa, {
        size: 150,
        wght: Math.round(500 + 400 * Math.sin(ph)),
        wdth: Math.round(93 + 32 * Math.sin(ph * 0.73 + 1)),
      });
      set(this.aa, "transform", at(225, 560, `scale(${d0.toFixed(3)})`));
      set(this.aa, "opacity", clamp(d0).toFixed(3));
      this.orb.setAttribute("opacity", clamp(dm(1)).toFixed(3));
      const d2 = dm(2),
        ca = (t - (kt[2] || 0)) * 1.6,
        cb2 = (t - (kt[2] || 0)) * 1.05 + 0.5;
      const V = [-1, 1]
        .flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z])))
        .map(([x, y, z]) => {
          let X = x * Math.cos(ca) - z * Math.sin(ca),
            Z = x * Math.sin(ca) + z * Math.cos(ca),
            Y = y * Math.cos(cb2) - Z * Math.sin(cb2);
          Z = y * Math.sin(cb2) + Z * Math.cos(cb2);
          const s = (62 * d2 * 4) / (4 + Z);
          return [1700 + X * s, 660 + Y * s];
        });
      [
        [0, 1],
        [2, 3],
        [4, 5],
        [6, 7],
        [0, 2],
        [1, 3],
        [4, 6],
        [5, 7],
        [0, 4],
        [1, 5],
        [2, 6],
        [3, 7],
      ].forEach(([a, b], i) => {
        const l = this.cube[i];
        l.setAttribute("x1", V[a][0].toFixed(1));
        l.setAttribute("y1", V[a][1].toFixed(1));
        l.setAttribute("x2", V[b][0].toFixed(1));
        l.setAttribute("y2", V[b][1].toFixed(1));
        l.setAttribute("opacity", clamp(d2).toFixed(3));
      });
      const d3 = clamp(dm(3));
      this.tun.forEach((p, i) => {
        const q = ((t - (kt[3] || 0)) * 0.9 + i / 4) % 1,
          s = 0.2 + q * 1.1;
        p.setAttribute(
          "points",
          ptsAttr(
            chamferPts(235 - 110 * s, 835 - 62 * s, 220 * s, 124 * s, 10 * s),
          ),
        );
        p.setAttribute("opacity", (d3 * Math.sin(Math.PI * q)).toFixed(3));
      });
      const d4 = clamp(dm(4)),
        cq = ((t - (kt[4] || 0)) * 1.4) % 1,
        sep =
          E.outCubic(clamp((cq - 0.3) / 0.35)) * (1 - clamp((cq - 0.8) / 0.2));
      set(
        this.cutA,
        "transform",
        at(
          228 - 16 * sep,
          292 - 16 * sep,
          `rotate(45deg) scale(${d4.toFixed(3)})`,
        ),
      );
      set(
        this.cutB,
        "transform",
        at(
          228 + 16 * sep,
          292 + 16 * sep,
          `rotate(45deg) scale(${d4.toFixed(3)})`,
        ),
      );
    }
    const dr = tw(t, this.t0, this.k(14.4), E.inOutCubic);
    set(
      this.g,
      "transform",
      `rotateY(${lerp(-7, 0, dr).toFixed(3)}deg) rotateX(${lerp(8, 0, dr).toFixed(3)}deg)`,
    );
  }
}

// ---------- Stretch: a word on the variable width axis, ghost rows, a live ruler and the CSS that drives it ----------
// { word: 'ELASTIC.', grounds: [[0, 'accent'], [4, 'paper'], [5, 'accent']], code: true }
export class Stretch extends Scene {
  static N = 8;
  build() {
    const f = this.f,
      r = this.root,
      o = this.o;
    this.word = o.word || "ELASTIC.";
    this.g = el("div", r, "abs full");
    // echo: false drops the four ghost copies of the word behind the stretched one
    this.echo = (o.echo === false ? [] : [-2, -1, 1, 2]).map((k) => ({
      k,
      e: type(this.g, this.word, {
        size: 240,
        color: rgba(C.ink, Math.abs(k) === 1 ? 0.34 : 0.17),
        wdth: 62,
        stroke: 3,
        cls: "abs",
      }),
    }));
    this.w = type(this.g, this.word, {
      size: 240,
      color: C.ink,
      wdth: 62,
      cls: "abs",
    });
    styleType(this.w, { size: 240, wdth: 125 });
    this.fit = fitTo(this.w.offsetWidth * 1.08, 1780);
    this.rule = el("div", this.g, "abs rule");
    this.px = el("div", this.g, "abs mono pxl");
    this.code = el("div", this.g, "abs mono codel");
    vis(this.code, o.code !== false);
    const gr = o.grounds || [
      [0, "accent"],
      [4, "paper"],
      [5, "accent"],
    ];
    gr.forEach(([k, g], i) => {
      const kb = i < gr.length - 1 ? gr[i + 1][0] : 8;
      f.ground(this.k(k), this.k(kb), cc(g));
      if (i) {
        f.cut(this.k(k));
        f.bump(this.k(k), 0.05);
        f.shake(this.k(k), 10);
        f.cue(this.k(k), "hit", 0.85);
      }
    });
    hitFx(f, this.t0, { hit: 2, ground: "accent", at: [960, 500] });
    [1, 2, 3, 6, 7].forEach((k) => f.bump(this.k(k), 0.03));
    f.fast(this.t0, this.k(0.8), 10);
    f.fast(this.k(1), this.k(2), 8);
    f.fast(this.k(2.4), this.k(3.2), 8);
    f.fast(this.k(4), this.k(5.4), 10);
    f.fast(this.k(6), this.k(7), 8);
    f.cue(this.t0, "drop", 1);
    f.cue(this.k(1), "stretch", 0.8);
    f.cue(this.k(2.5), "squeeze", 0.5);
    f.cue(this.k(4), "squeeze", 0.7);
    f.cue(this.k(5), "stretch", 0.8);
    f.cue(this.k(6), "tick", 0.4);
  }
  wdthAt(t) {
    let v = 62;
    if (t >= this.k(1))
      v =
        62 +
        63 * E.outElastic(clamp((t - this.k(1)) / (this.k(3) - this.k(1))));
    if (t >= this.k(4))
      v = lerp(
        125,
        66,
        E.inOutExpo(clamp((t - this.k(4)) / (this.k(4.8) - this.k(4)))),
      );
    if (t >= this.k(5))
      v =
        66 +
        59 * E.outElastic(clamp((t - this.k(5)) / (this.k(7) - this.k(5))));
    return v;
  }
  wghtAt(t) {
    return (
      900 -
      680 *
        Math.sin(
          Math.PI * clamp((t - this.k(2.5)) / (this.k(3.5) - this.k(2.5))),
        )
    );
  }
  update(t) {
    const v = this.wdthAt(t),
      wd = Math.min(125, v),
      over = Math.max(0, v - 125) / 125;
    const ls =
      0.07 * tw(t, this.k(6), this.k(7), E.outExpo) -
      0.07 * tw(t, this.k(7), this.k(7.6), E.inCubic);
    styleType(this.w, {
      size: 240,
      color: C.ink,
      wdth: wd.toFixed(2),
      wght: Math.round(this.wghtAt(t)),
      ls: ls.toFixed(4),
    });
    const s = tw(t, this.t0, this.t0 + 0.2, E.outExpo),
      a = t - this.t0,
      sc = lerp(1.5, 1, s) * (1 + 0.025 * a) * this.fit;
    set(
      this.w,
      "transform",
      at(
        960 + 26 * Math.sin(a * 2.4),
        500 + 12 * Math.sin(a * 3.1),
        `scale(${(sc * (1 + over)).toFixed(4)},${sc.toFixed(4)}) rotate(${(-2.5 * (t >= this.k(5) ? punch(t, this.k(5), 6) : 0)).toFixed(2)}deg)`,
      ),
    );
    this.echo.forEach(({ k, e }) => {
      const vk = Math.min(125, this.wdthAt(t - Math.abs(k) * 0.08)),
        dir = k > 0 ? 1 : -1;
      styleType(e, {
        size: 240,
        color: rgba(C.ink, Math.abs(k) === 1 ? 0.34 : 0.17),
        wdth: vk.toFixed(2),
        stroke: 3,
      });
      set(
        e,
        "transform",
        at(
          960 + dir * a * 330,
          500 + k * 235 * this.fit,
          `scale(${sc.toFixed(4)})`,
        ),
      );
      set(
        e,
        "opacity",
        tw(
          t,
          this.t0 + 0.04 * Math.abs(k),
          this.t0 + 0.14 + 0.04 * Math.abs(k),
        ).toFixed(3),
      );
    });
    const width = this.w.offsetWidth * (1 + over) * sc;
    set(this.rule, "width", width.toFixed(1) + "px");
    set(this.rule, "transform", at(960, 690));
    this.px.textContent = `${fmt(Math.round(width))} PX`;
    set(this.px, "transform", at(960, 722));
    this.code.textContent = `font-variation-settings: "wdth" ${Math.round(wd)}, "wght" ${Math.round(this.wghtAt(t))};`;
    set(this.code, "transform", at(960, 815));
  }
}

// ---------- Fly: the camera flies through extruded words in depth, then orbits the last one ----------
// { words: [['CAMERA', 'paper'], ['FLIES', 'accent'], ['THROUGH', 'paper'], ['THE TYPE.', 'accent']] }
export class Fly extends Scene {
  static N = 11;
  constructor(f, k0, k1, o) {
    super(f, k0, k1, o);
    this.noGrid = true;
  }
  camZ(t) {
    return lerp(
      this.cz0,
      this.cz1,
      this.ease(tw(t, this.t0, this.k(8), E.lin)),
    );
  }
  build() {
    const f = this.f,
      r = this.root,
      o = this.o;
    r.classList.add("persp", "fly");
    this.world = el("div", r, "abs p3d", { left: "960px", top: "540px" });
    const ws = o.words,
      n = ws.length,
      gap = 6100 / Math.max(1, n - 1),
      off = [
        [0, 0],
        [160, -30],
        [-120, 30],
        [0, 0],
        [140, 20],
        [-140, -20],
      ];
    this.items = ws.map(([s, c], i) => {
      const col = cc(c) || C.paper,
        isA = col === C.accent,
        z = -i * gap,
        [dx, dy] = i === n - 1 ? [0, 0] : off[i % off.length];
      const w = el("div", this.world, "abs p3d");
      const x = extrude(w, s, {
        size: 250,
        wdth: 104,
        layers: 36,
        depth: 90,
        face: col,
        side0: isA ? C.side0 : C.sideP,
        side1: C.side1,
        glow: isA ? 20 : 0,
      });
      x.classList.add("abs");
      const fw = x.face.offsetWidth,
        fh = x.face.offsetHeight,
        fit = fitTo(fw, 1500);
      x.style.transform = `translate(${-fw / 2}px,${-fh / 2}px)`;
      w.fit = fit;
      const pw = el("div", this.world, "abs p3d");
      const ps = svg("svg", pw, {
        width: 1560,
        height: 760,
        viewBox: "0 0 1560 760",
        class: "abs",
        style: "left:-780px;top:-380px;overflow:visible",
      });
      svg("polyline", ps, {
        points: ptsAttr(chamferPts(6, 6, 1548, 748, 40)),
        fill: "none",
        stroke: rgba(C.accent, 0.25),
        "stroke-width": 12,
      });
      svg("polyline", ps, {
        points: ptsAttr(chamferPts(6, 6, 1548, 748, 40)),
        fill: "none",
        stroke: C.accent,
        "stroke-width": 3.5,
      });
      svg("polyline", ps, {
        points: ptsAttr(chamferPts(330, 220, 900, 320, 24)),
        fill: "none",
        stroke: rgba(C.paper, 0.18),
        "stroke-width": 2,
      });
      return { w, pw, z, dx, dy, rot: [-3, 4, -5, 2, -4, 3][i % 6] };
    });
    this.cz0 = -700;
    this.cz1 = (n - 1) * gap - 140;
    this.ease = (u) => 0.4 * u + 0.6 * E.inOutCubic(u);
    this.passes = this.items.slice(0, -1).map((it) => {
      let k = 0;
      while (k < 8 && this.camZ(this.k(k)) + it.z < 950) k += 0.05;
      return k;
    });
    const rr = rng(77);
    this.dust = Array.from({ length: 460 }, () => {
      const a = rr() * Math.PI * 2,
        rad = 380 + rr() * 1300;
      return [
        Math.cos(a) * rad,
        Math.sin(a) * rad * 0.7,
        -(n - 1) * gap - 1300 + rr() * ((n - 1) * gap + 2100),
        0.6 + rr(),
      ];
    });
    f.paint((x, t) => {
      if (t < this.t0 || t >= this.t1) return;
      const c = this.view(t),
        c2 = this.view(t - 0.03);
      x.save();
      x.globalCompositeOperation = "lighter";
      x.lineCap = "round";
      for (const [dx, dy, dz, sz] of this.dust) {
        const p = this.project(dx, dy, dz, c),
          q = this.project(dx, dy, dz, c2);
        if (!p || !q) continue;
        const al = clamp(p[2] * 0.55) * (1 - clamp((t - this.k(10.6)) / 0.3));
        x.strokeStyle = rgba(sz > 1.3 ? C.accent : C.paper, al);
        x.lineWidth = Math.min(8, 2 * sz * p[2]);
        x.beginPath();
        x.moveTo(q[0], q[1]);
        x.lineTo(p[0], p[1]);
        x.stroke();
      }
      x.restore();
    }, true);
    f.fast(this.t0, this.k(8.5), 10);
    f.fast(this.k(8.5), this.t1, 8);
    f.burst({
      t0: this.k(8),
      x: 960,
      y: 560,
      n: 30,
      speed: 1200,
      life: 0.5,
      seed: 91,
    });
    f.shake(this.k(8), 14);
    f.bump(this.k(8), 0.04);
    this.passes.forEach((k, i) => {
      f.cue(this.k(k) - 0.14, "whoosh_big", 0.65 + i * 0.1);
      f.slash({
        t0: this.k(k) - 0.02,
        x1: -100,
        y1: 620 - i * 60,
        x2: 2020,
        y2: 470 + i * 60,
        dur: 0.09,
        hold: 0.06,
        fade: 0.18,
        w: 4,
      });
    });
    f.cue(this.k(8), "impact", 0.9);
    f.cue(this.k(10.4), "whoosh", 0.5);
  }
  view(t) {
    const u = tw(t, this.t0, this.k(8), E.lin),
      e = this.ease(u),
      orb = E.inOutCubic(tw(t, this.k(8), this.k(10.8), E.lin));
    return {
      cz: this.camZ(t),
      roll: lerp(2, -5, e) + 8 * Math.sin(u * Math.PI * 2.2) * (1 - orb),
      yaw: lerp(7, -3, e) + 50 * orb,
    };
  }
  project(x, y, z, c) {
    const rel = z + c.cz,
      d = 1100 - rel;
    if (d < 60) return null;
    const k = 1100 / d,
      a = (c.roll * Math.PI) / 180,
      ca = Math.cos(a),
      sa = Math.sin(a);
    return [960 + (x * ca - y * sa) * k, 540 + (x * sa + y * ca) * k, k];
  }
  update(t) {
    const c = this.view(t),
      land = t - this.k(8),
      zp = -140 * clamp(land / 0.2);
    set(
      this.world,
      "transform",
      `rotateZ(${c.roll.toFixed(3)}deg) translateZ(${zp.toFixed(1)}px) rotateY(${c.yaw.toFixed(3)}deg) translateZ(${(c.cz - zp).toFixed(1)}px)`,
    );
    for (const it of this.items) {
      const rel = it.z + c.cz,
        near = 1 - clamp((rel - 650) / 380),
        far = clamp(1 - (-rel - 900) / 1300);
      vis(it.w, rel < 1080);
      vis(it.pw, rel - 260 < 1080);
      set(
        it.w,
        "transform",
        `translate3d(${it.dx}px,${it.dy}px,${it.z}px) scale(${it.w.fit})`,
      );
      set(it.w, "opacity", Math.min(near, far).toFixed(3));
      const pn = 1 - clamp((rel - 260 - 600) / 420);
      set(
        it.pw,
        "transform",
        `translate3d(${it.dx * 0.6}px,${it.dy * 0.6}px,${it.z - 260}px) rotateZ(${it.rot}deg)`,
      );
      set(
        it.pw,
        "opacity",
        Math.min(
          pn,
          0.15 + 0.85 * clamp(1 - (-(rel - 260) - 900) / 1600),
        ).toFixed(3),
      );
    }
    set(
      this.root,
      "opacity",
      (1 - tw(t, this.k(10.7), this.t1, E.inExpo)).toFixed(3),
    );
  }
  cam(t) {
    return { s: 1 + 0.5 * tw(t, this.k(10.5), this.t1, E.inExpo) };
  }
}

// ---------- Notes: notes typed in a panel, the preview answers each one (camera moves between them) ----------
// { preview: 'ELASTIC.', notes: [['hotter orange', 'recolor'], ['cut the intro in half', 'trim'], ['more punch', 'punch']],
//   segments: [['INTRO', 220], ['BRIEF', 190], ...], tag: 'PREVIEW  ·  00:18', panel: 'NOTES', file: 'film.js' }
export class Notes extends Scene {
  static N = 16;
  build() {
    const f = this.f,
      r = this.root,
      o = this.o;
    r.classList.add("persp");
    this.g = el("div", r, "abs full p3d");
    this.pv = el("div", this.g, "abs pvwin", {
      left: "130px",
      top: "250px",
      width: "1000px",
      height: "562px",
    });
    this.pvIn = el("div", this.pv, "abs full");
    this.burstSvg = svg("svg", this.pvIn, {
      class: "abs",
      width: 1000,
      height: 562,
      viewBox: "0 0 1000 562",
    });
    this.burstPoly = svg("polygon", this.burstSvg, { fill: C.paper });
    this.pvW = type(this.pvIn, o.preview || "ELASTIC.", {
      size: 150,
      color: C.ink,
      wdth: 118,
      cls: "abs",
    });
    this.pvFit = fitTo(this.pvW.offsetWidth, 900);
    this.scan = el("div", this.pv, "abs scanl");
    el("div", this.pv, "abs mono pvtag").textContent = o.tag || "PREVIEW";
    this.strip = el("div", this.g, "abs strip", {
      left: "130px",
      top: "836px",
      width: "1000px",
    });
    const segs = o.segments || [
      ["INTRO", 220],
      ["BRIEF", 190],
      ["STRETCH", 120],
      ["FLY", 150],
      ["CUTS", 90],
      ["NOTES", 230],
    ];
    let x = 0;
    this.segs = segs.map(([nm, w], i) => {
      const s = el("div", this.strip, "seg" + (i === 0 ? " hot" : ""), {
        left: x + "px",
        width: w - 6 + "px",
      });
      s.textContent = nm;
      s.w0 = w;
      x += w;
      return s;
    });
    this.ph = el("div", this.strip, "sph");
    this.np = el("div", this.g, "abs npanel", {
      left: "1190px",
      top: "250px",
      width: "600px",
      height: "650px",
    });
    const hd = el("div", this.np, "nhead");
    el("div", hd, "mono").textContent = o.panel || "NOTES";
    el("div", hd, "mono dimt").textContent = o.file || "";
    this.list = el("div", this.np, "nlist");
    this.inp = el("div", this.np, "ninput mono");
    this.inTxt = el("span", this.inp);
    this.inCar = el("span", this.inp, "ncaret");
    this.send = el("div", this.np, "nsend");
    this.send.textContent = "↑";
    this.bgw = type(r, " ", {
      size: 300,
      wdth: 115,
      stroke: 3.5,
      color: rgba(C.paper, 0.24),
      cls: "abs",
    });
    const slots = [
      [0.7, 2.4],
      [4.5, 7.2],
      [9.6, 11.2],
    ];
    this.notes = (o.notes || []).slice(0, 3).map(([s, fx], i) => {
      const bub = el("div", this.list, "bub");
      el("div", bub, "btxt").textContent = s;
      const rep = el("div", bub, "mono rep");
      rep.textContent = o.done || "✓ re-rendered";
      return {
        s,
        fx,
        ta: this.k(slots[i][0]),
        tb: this.k(slots[i][1]),
        bub,
        rep,
      };
    });
    const shotFor = (fx) => (fx === "trim" ? "S" : fx === "punch" ? "F" : "P");
    this.SH = {
      W: [960, 575, 1],
      I: [1420, 720, 1.42],
      P: [630, 531, 1.42],
      S: [630, 858, 1.75],
      F: [630, 531, 1.87],
    };
    this.shots = [
      [this.t0, "W"],
      [this.k(0.5), "I"],
    ];
    this.notes.forEach((n, i) => {
      this.shots.push([n.tb + 0.1, shotFor(n.fx)]);
      if (i < this.notes.length - 1)
        this.shots.push([this.notes[i + 1].ta - B(0.2), "I"]);
    });
    this.shots.push([this.k(15.4), "W"]);
    this.shots.slice(1).forEach(([k]) => {
      f.smear(k, k + 0.24, 2);
      f.fast(k, k + 0.26, 10);
    });
    this.notes.forEach((n) => {
      const L = n.s.length;
      for (let i = 0; i < L; i++)
        f.cue(n.ta + ((n.tb - 0.15 - n.ta) * (i + 0.5)) / L, "key", 0.2);
      f.cue(n.tb, "send", 1.4);
      f.cue(n.tb, "pop", 0.4);
      f.cue(n.tb + 0.5, "tick", 0.4);
    });
    this.shots.slice(1, -1).forEach(([k]) => f.cue(k - 0.1, "whoosh", 0.4));
    const tr = this.notes.find((n) => n.fx === "trim");
    if (tr) {
      f.slash({
        t0: tr.tb + 0.3,
        x1: 240,
        y1: 805,
        x2: 240,
        y2: 910,
        dur: 0.08,
        hold: 0.1,
        fade: 0.2,
        w: 5,
      });
      f.cue(tr.tb + 0.3, "slash", 0.85);
    }
    const pn = this.notes.find((n) => n.fx === "punch");
    this.punches = pn
      ? [0, 1, 2, 3]
          .map((i) => pn.tb + B(0.8 + i))
          .filter((x) => x < this.k(15.4))
      : [];
    this.punches.forEach((k, i) => {
      f.shake(k, 12);
      f.bump(k, 0.04);
      f.cue(k, i === 3 ? "impact_big" : "impact", i === 3 ? 0.9 : 0.7);
      f.fast(k, k + 0.2, 8);
    });
    if (this.punches[2]) f.invert(this.punches[2] + 1 / 60, 2 / 60);
    f.fast(this.t0, this.k(0.6), 8);
    f.fast(this.k(15.4), this.t1, 8);
    f.cue(this.t0, "whoosh", 0.5);
  }
  cam(t) {
    let i = 0;
    while (i < this.shots.length - 1 && t >= this.shots[i + 1][0]) i++;
    const cur = this.SH[this.shots[i][1]],
      prev = i ? this.SH[this.shots[i - 1][1]] : cur;
    const st = t - this.shots[i][0],
      u = E.inOutCubic(clamp(st / 0.24)),
      drift = 1 + 0.06 * st;
    return {
      x: lerp(prev[0], cur[0], u) - 960 + 16 * Math.sin(t * 2.1) + 45 * st,
      y: lerp(prev[1], cur[1], u) - 540 + 10 * Math.sin(t * 1.7 + 1),
      s: lerp(prev[2], cur[2], u) * drift,
      r: 0.8 * Math.sin(t * 1.3),
    };
  }
  update(t) {
    const e = tw(t, this.t0, this.t0 + 0.45, E.outExpo),
      out = tw(t, this.k(15.4), this.t1, E.inExpo);
    set(
      this.g,
      "transform",
      `translateZ(${lerp(-700, 0, e) - 500 * out}px) rotateY(${lerp(24, 0, e).toFixed(2)}deg) rotateX(${(50 * out).toFixed(2)}deg)`,
    );
    set(this.g, "opacity", (clamp(e * 2) * (1 - out)).toFixed(3));
    const rc = this.notes.find((n) => n.fx === "recolor"),
      tr = this.notes.find((n) => n.fx === "trim"),
      wm = this.notes.find((n) => n.fx === "warm");
    const h = rc ? tw(t, rc.tb + 0.15, rc.tb + 0.55, E.inOutCubic) : 0;
    const wh = wm ? tw(t, wm.tb + 0.15, wm.tb + 0.55, E.inOutCubic) : 0;
    set(this.pvIn, "background", mixc(C.accent, C.hot, h));
    set(
      this.pvIn,
      "filter",
      wh > 0.001
        ? `sepia(${(0.28 * wh).toFixed(3)}) saturate(${(1 + 0.4 * wh).toFixed(3)}) hue-rotate(${(-8 * wh).toFixed(2)}deg) brightness(${(1 + 0.04 * wh).toFixed(3)})`
        : "none",
    );
    let pk = 0,
      rot = 0;
    this.punches.forEach((k, i) => {
      if (t >= k) {
        pk = punch(t, k, 7);
        rot = (i % 2 ? 1 : -1) * 4;
      }
    });
    set(
      this.pvW,
      "transform",
      at(
        500,
        281,
        `scale(${((1 + 0.3 * pk) * this.pvFit).toFixed(4)}) rotate(${(rot * pk).toFixed(2)}deg)`,
      ),
    );
    const bs = this.punches.length
        ? tw(t, this.punches[0], this.punches[0] + 0.2, E.outBack)
        : 0,
      R = 330 * bs * (1 + 0.12 * pk);
    if (bs > 0) {
      const rr = rng(5),
        a0 = (t - this.punches[0]) * 0.8,
        N = 32;
      this.burstPoly.setAttribute(
        "points",
        Array.from({ length: N }, (_, j) => {
          const v = rr(),
            rad = j % 2 ? R * (0.55 - 0.12 * v) : R * (1 + 0.15 * v),
            a = a0 + (j / N) * Math.PI * 2;
          return `${(500 + Math.cos(a) * rad).toFixed(1)},${(281 + Math.sin(a) * rad * 0.78).toFixed(1)}`;
        }).join(" "),
      );
    }
    vis(this.burstSvg, bs > 0);
    let sw = -1;
    for (const n of this.notes) {
      const q = (t - n.tb - 0.1) / 0.5;
      if (q >= 0 && q <= 1) sw = q;
    }
    vis(this.scan, sw >= 0);
    if (sw >= 0)
      set(this.scan, "transform", `translateX(${(sw * 1000).toFixed(1)}px)`);
    const c = tr ? tw(t, tr.tb + 0.35, tr.tb + 0.65, E.outExpo) : 0;
    let x = 0;
    this.segs.forEach((s, i) => {
      const w = i === 0 ? lerp(s.w0, s.w0 / 2, c) : s.w0;
      set(s, "left", x.toFixed(1) + "px");
      set(s, "width", (w - 6).toFixed(1) + "px");
      x += w;
    });
    set(this.ph, "left", (((t - this.t0) * 160) % x).toFixed(1) + "px");
    let typed = "",
      caret = false,
      bt = "",
      b0 = 0;
    for (const n of this.notes) {
      if (t >= n.ta && t < n.tb) {
        typed = n.s.slice(
          0,
          Math.ceil(tw(t, n.ta, n.tb - 0.15, E.lin) * n.s.length),
        );
        caret = true;
      }
      if (t >= n.ta - 0.05 && t < n.tb + 1.4) {
        bt = n.s.toUpperCase();
        b0 = n.ta;
      }
      const b = tw(t, n.tb, n.tb + 0.28, E.outBack),
        rp = tw(t, n.tb + 0.5, n.tb + 0.7, E.outCubic);
      vis(n.bub, t >= n.tb);
      set(
        n.bub,
        "transform",
        `translateY(${(30 * (1 - b)).toFixed(1)}px) scale(${lerp(0.9, 1, b).toFixed(3)})`,
      );
      set(n.bub, "opacity", clamp(b).toFixed(3));
      set(n.rep, "opacity", rp.toFixed(3));
    }
    set(
      this.send,
      "transform",
      `scale(${this.notes.some((n) => t >= n.tb && t < n.tb + 0.12) ? 0.86 : 1})`,
    );
    this.inTxt.textContent = typed || " ";
    set(this.inCar, "opacity", caret || Math.floor(t * 3.4) % 2 ? "1" : "0");
    if (this.bgw.textContent !== (bt || " ")) this.bgw.textContent = bt || " ";
    set(
      this.bgw,
      "transform",
      `translate(${(1500 - (t - b0) * 520).toFixed(1)}px, 360px)`,
    );
  }
}

// ---------- Counters: the source as a plane the camera flies over, giant numbers on slot reels ----------
// { counters: [['1', 'WEB PAGE'], ['{lines}', 'LINES OF CODE'], ['{frames}', 'FRAMES. ALL CODE.']], title: 'film / spec.js' }
// '{lines}' and '{frames}' are filled from the film itself.
export class Counters extends Scene {
  static N = 11;
  build() {
    const f = this.f,
      r = this.root,
      o = this.o;
    r.classList.add("persp");
    this.plane = el("div", r, "abs codewin", {
      left: "180px",
      top: "-560px",
      width: "1560px",
      height: "1740px",
      transformOrigin: "50% 100%",
    });
    const hd = el("div", this.plane, "phead");
    for (let i = 0; i < 3; i++) el("span", hd, "pdot");
    el("span", hd, "mono ptitle").textContent = o.title || "film / spec.js";
    this.body = el("div", this.plane, "cbody");
    this.inner = el("div", this.body, "cinner big");
    this.hlRow = el("div", this.body, "abs hlrow");
    const lines = (o.source || f.src.code || "").split("\n");
    this.nl = lines.length;
    this.html = lines.map(
      (l, i) => `<span class="ln">${i + 1}</span>${hl(l) || " "}`,
    );
    this.LH = 30;
    this.vrows = Array.from({ length: 62 }, () => {
      const d = el("div", this.inner, "cl abs");
      d.style.width = "100%";
      return d;
    });
    const fill = (v) => fillVars(f, v);
    const cs = o.counters || [],
      step = 3;
    this.cnt = cs.map(([v, l], i) => {
      const g = el("div", r, "abs full"),
        k = 2 + i * step,
        k1 = i < cs.length - 1 ? 2 + (i + 1) * step : 11;
      const num = reel(g, fill(v), { size: 360, color: C.accent, glow: 22 });
      const lab = type(g, l, { size: 120, wdth: 122, cls: "abs" });
      num.fit = fitTo(num.offsetWidth, 1700);
      lab.fit = fitTo(lab.offsetWidth, 1700);
      const t0 = this.k(k);
      f.cue(t0, "impact", 0.8);
      f.cue(t0 + 0.05, "tick_run", 0.3, { dur: 0.7 });
      f.fast(t0, t0 + 1, 10);
      f.bump(t0, 0.05);
      f.shake(t0, 12);
      f.flash({ t0, dur: 0.2, rise: 0.01, color: C.accent, peak: 0.18 });
      f.burst({
        t0,
        x: 960,
        y: 450,
        n: 30,
        speed: 1300,
        life: 0.5,
        seed: 160 + i,
      });
      return { g, num, lab, t: t0, t1: this.k(k1) };
    });
    f.fast(this.t0, this.k(2), 10);
    f.cue(this.t0, "scroll", 0.55, { dur: this.t1 - this.t0 });
  }
  update(t) {
    const e = tw(t, this.t0, this.t0 + 0.5, E.outExpo),
      dim = this.cnt.some((c) => t >= c.t && t < c.t1) ? 0.32 : 1;
    set(
      this.plane,
      "transform",
      `translateY(${(500 * (1 - e)).toFixed(1)}px) rotateX(${lerp(70, 56, e).toFixed(2)}deg) rotateZ(${(-4 + 3 * Math.sin((t - this.t0) * 0.9)).toFixed(2)}deg)`,
    );
    set(this.plane, "opacity", (e * dim).toFixed(3));
    const y = Math.pow(Math.max(0, t - this.t0), 1.15) * 3900,
      first = Math.floor(y / this.LH);
    this.vrows.forEach((d, i) => {
      const li = (first + i) % this.nl;
      if (d.__li !== li) {
        d.innerHTML = this.html[li];
        d.__li = li;
      }
      set(
        d,
        "transform",
        `translateY(${((first + i) * this.LH - y).toFixed(1)}px)`,
      );
    });
    set(
      this.hlRow,
      "transform",
      `translateY(${(1080 - (y % this.LH)).toFixed(1)}px)`,
    );
    this.cnt.forEach((c) => {
      const on = t >= c.t - 0.01 && t < c.t1;
      vis(c.g, on);
      if (!on) return;
      const p = tw(t, c.t, c.t + 0.2, E.outExpo),
        x = tw(t, c.t1 - 0.12, c.t1, E.inCubic),
        a = t - c.t;
      set(
        c.num,
        "transform",
        at(
          960,
          450 - 300 * x,
          `scale(${(lerp(1.5, 1, p) * (1 + 0.05 * a) * c.num.fit).toFixed(4)})`,
        ),
      );
      set(
        c.lab,
        "transform",
        at(
          960 + 300 * (1 - tw(t, c.t + 0.08, c.t + 0.35, E.outExpo)),
          720 + 300 * x,
          `scale(${c.lab.fit})`,
        ),
      );
      set(c.lab, "opacity", tw(t, c.t + 0.08, c.t + 0.2).toFixed(3));
      set(c.g, "opacity", (1 - x).toFixed(3));
      spinReel(c.num, t, c.t, 0.75);
    });
  }
}
const KW = new Set(
  "const let var class extends return if else for while new this function import export from of await async super static".split(
    " ",
  ),
);
export function hl(line) {
  const esc = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const re =
    /(\/\/.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)|\b([A-Za-z_]\w*)\b|\b(\d+(?:\.\d+)?)\b/g;
  let out = "",
    last = 0,
    m;
  while ((m = re.exec(line))) {
    out += esc(line.slice(last, m.index));
    if (m[1]) out += `<i class="cm">${esc(m[1])}</i>`;
    else if (m[2]) out += `<i class="st">${esc(m[2])}</i>`;
    else if (m[3])
      out += KW.has(m[3])
        ? `<i class="kw">${m[3]}</i>`
        : /^[A-Z]/.test(m[3])
          ? `<i class="ty">${m[3]}</i>`
          : m[3];
    else if (m[4]) out += `<i class="nu">${m[4]}</i>`;
    last = re.lastIndex;
  }
  return out + esc(line.slice(last));
}

// ---------- Progress: a two-line claim renders itself, frames of the film ride a conveyor past a render head ----------
// { lines: ['RENDERED', 'ON A LAPTOP.'], cards: [['EVERY', 'bg', 'paper'], ['FRAME', 'accent', 'ink'], ...], label: 'RENDER  4K · 60 FPS', doneLabel: 'RENDER  ✓ DONE', doneRight: 'ON A LAPTOP', ground: 'paper' }
export class Progress extends Scene {
  static N = 9;
  build() {
    const f = this.f,
      r = this.root,
      o = this.o,
      [l1, l2] = o.lines || ["RENDERED", "ON A LAPTOP."];
    this.R = el("div", r, "abs full");
    this.r1o = type(this.R, l1, {
      size: 170,
      color: rgba(C.ink, 0.45),
      stroke: 2.5,
      cls: "abs",
    });
    this.r1 = type(this.R, l1, { size: 170, color: C.ink, cls: "abs" });
    this.r2 = type(this.R, l2, { size: 170, color: C.accent, cls: "abs" });
    this.f1 = fitTo(this.r1.offsetWidth, 1700);
    this.f2 = fitTo(this.r2.offsetWidth, 1700);
    this.r1w = this.r1.offsetWidth * this.f1;
    this.r1s = el("div", this.R, "abs rhead");
    this.bar = el("div", this.R, "abs rbar lt");
    this.barFill = el("div", this.bar, "rfill");
    this.big = el("div", this.R, "abs mono bigc");
    this.barL = el("div", this.R, "abs mono rlab lt");
    this.barR = el("div", this.R, "abs mono rlab lt");
    this.belt = el("div", this.R, "abs full");
    this.head = el("div", this.R, "abs rhead");
    const FR = o.cards || [
      ["FRAME", "bg", "paper"],
      ["BY", "accent", "ink"],
      ["FRAME", "paper", "ink"],
      ["IN", "bg", "accent"],
      ["CODE.", "accent", "ink"],
    ];
    this.cards = FR.map(([wd, bg, col], i) => {
      const c = el("div", this.belt, "abs fcard");
      const tx = type(c, wd, {
        size: 50,
        wdth: 110,
        color: cc(col),
        cls: "abs",
      });
      tx.style.left = "50%";
      tx.style.top = "50%";
      tx.style.transform = `translate(-50%,-50%) scale(${fitTo(tx.offsetWidth, 210)})`;
      return { c, tx, bg: cc(bg), col: cc(col), x0: i * 262 };
    });
    this.beltW = Math.max(FR.length, 8) * 262;
    this.frames = Math.round(DUR * FPS);
    this.tR1 = this.t0 + 0.02;
    this.tR2 = this.k(1.7);
    f.ground(this.t0, this.t1, cc(o.ground || "paper"));
    f.burst({
      t0: this.tR2,
      x: 1200,
      y: 520,
      n: 30,
      speed: 1300,
      life: 0.5,
      seed: 111,
      color: C.ink,
      blend: "source-over",
    });
    f.shake(this.tR1, 10);
    f.shake(this.tR2, 16);
    f.bump(this.tR1, 0.035);
    f.bump(this.tR2, 0.05);
    f.bump(this.k(7), 0.05);
    f.fast(this.tR1 - 0.03, this.tR2 + 0.3, 10);
    f.fast(this.k(2), this.k(7), 6);
    f.cue(this.tR1, "impact", 0.8);
    f.cue(this.tR2, "impact_big", 1);
    f.cue(this.k(2), "tick_run", 0.35, { dur: this.k(7) - this.k(2) });
    f.cue(this.k(7), "ding", 0.7);
  }
  cam(t) {
    const u = tw(t, this.t0, this.t1, E.lin);
    return {
      s: 1 + 0.1 * E.inOutCubic(u),
      r: lerp(-1.2, 1.2, u),
      y: lerp(-10, 20, u),
    };
  }
  update(t) {
    const o = this.o,
      a1 = tw(t, this.tR1, this.tR1 + 0.2, E.outExpo),
      a2 = tw(t, this.tR2, this.tR2 + 0.2, E.outExpo);
    vis(this.r2, t >= this.tR2 - 0.01);
    const r1t = at(960, 262 - 300 * (1 - a1), `scale(${this.f1})`),
      wp = tw(t, this.tR1 + 0.1, this.tR2 - 0.05, E.inOutCubic);
    set(this.r1, "transform", r1t);
    set(this.r1o, "transform", r1t);
    set(
      this.r1,
      "clipPath",
      `inset(-20% ${((1 - wp) * 100).toFixed(2)}% -20% 0)`,
    );
    vis(this.r1s, wp > 0 && wp < 1);
    set(
      this.r1s,
      "transform",
      `translate(${(960 - this.r1w / 2 + this.r1w * wp - 2).toFixed(1)}px, ${(262 - 300 * (1 - a1) - 92).toFixed(1)}px)`,
    );
    set(
      this.r2,
      "transform",
      at(
        960 + 800 * (1 - a2),
        432,
        `scaleX(${lerp(1.45, 1, a2).toFixed(3)}) scale(${this.f2})`,
      ),
    );
    set(this.r2, "opacity", clamp(a2 * 2).toFixed(3));
    const b = tw(t, this.k(1.9), this.k(2.3), E.outCubic),
      prog = tw(t, this.k(2), this.k(7), E.inOutCubic),
      done = t >= this.k(7);
    [this.bar, this.barL, this.barR, this.big, this.belt, this.head].forEach(
      (n) => set(n, "opacity", b.toFixed(3)),
    );
    set(this.bar, "transform", at(960, 768));
    const off = Math.max(0, t - this.k(1.9)) * 820;
    this.cards.forEach((cd) => {
      const x =
          ((((cd.x0 - off - 200) % this.beltW) + this.beltW) % this.beltW) -
          300,
        ren = x + 120 < 960 || done;
      set(cd.c, "transform", `translate(${x.toFixed(1)}px, 552px)`);
      if (cd.ren !== ren) {
        cd.ren = ren;
        set(cd.c, "background", ren ? cd.bg : "transparent");
        set(cd.c, "borderStyle", ren ? "solid" : "dashed");
        styleType(cd.tx, {
          size: 50,
          wdth: 110,
          color: ren ? cd.col : rgba(C.ink, 0.35),
          stroke: ren ? 0 : 1.5,
        });
      }
    });
    set(this.head, "transform", "translate(958px, 527px)");
    set(this.barFill, "width", (prog * 100).toFixed(2) + "%");
    this.barL.textContent = done
      ? o.doneLabel || "RENDER  ✓ DONE"
      : o.label || "RENDER  4K · 60 FPS";
    this.barR.textContent = done
      ? o.doneRight || ""
      : `${Math.round(prog * 100)}%`;
    set(this.barL, "transform", "translate(210px, 798px)");
    set(
      this.barR,
      "transform",
      `translate(${1710 - this.barR.offsetWidth}px, 798px)`,
    );
    this.big.textContent = `${String(Math.round(prog * this.frames)).padStart(4, "0")} / ${this.frames}`;
    set(
      this.big,
      "transform",
      at(
        960,
        905,
        `scale(${(1 + 0.12 * (done ? punch(t, this.k(7), 8) : 0)).toFixed(4)})`,
      ),
    );
    set(this.big, "color", done ? C.accent : C.ink);
  }
}

// ---------- Chain: A to B to C as one long world; the camera rides the comet from node to node, then pulls back ----------
// { nodes: [['BRIEF', 'brief.md'], ['CODE', 'film.js'], ['FILM.', '4K · 60 FPS', 'accent']] }
export class Chain extends Scene {
  static N = 12;
  build() {
    const f = this.f,
      r = this.root,
      o = this.o;
    this.g = el("div", r, "abs full");
    this.nodes = o.nodes.slice(0, 3).map(([s, tag, c], i) => {
      const col = cc(c) || (i === o.nodes.length - 1 ? C.accent : C.paper);
      const w = type(this.g, s, {
        size: 300,
        wdth: 110,
        color: col,
        glow: col === C.accent ? 26 : 0,
        cls: "abs",
      });
      const tg = el("div", this.g, "abs mono ctag big");
      tg.textContent = fillVars(f, tag || "");
      const fit = fitTo(w.offsetWidth, 1500);
      return { w, tg, x: 960 + i * 2000, y: 520, ww: w.offsetWidth * fit, fit };
    });
    const [a, b, c] = this.nodes;
    const s1 = arcLen((u) =>
      qb([-200, 160], [300, 140], [a.x - a.ww / 2 - 40, a.y], u),
    );
    const s2 = arcLen((u) =>
      qb(
        [a.x + a.ww / 2 + 40, a.y],
        [1960, 120],
        [b.x - b.ww / 2 - 40, b.y],
        u,
      ),
    );
    const s3 = arcLen((u) =>
      qb(
        [b.x + b.ww / 2 + 40, b.y],
        [3960, 940],
        [c.x - c.ww / 2 - 40, c.y],
        u,
      ),
    );
    this.s2 = s2;
    this.s3 = s3;
    this.tn = [this.k(0.6), this.k(4), this.k(7)];
    this.c2 = [this.k(2.6), this.tn[1]];
    this.c3 = [this.k(5.6), this.tn[2]];
    f.comet({
      t0: this.t0 - 0.05,
      t1: this.tn[0],
      path: s1,
      ease: E.inCubic,
      tail: 0.18,
      size: 10,
    });
    f.comet({
      t0: this.c2[0],
      t1: this.c2[1],
      path: s2,
      ease: E.inOutCubic,
      tail: 0.2,
      size: 10,
      trail: true,
      trailEnd: this.t1,
    });
    f.comet({
      t0: this.c3[0],
      t1: this.c3[1],
      path: s3,
      ease: E.inOutCubic,
      tail: 0.2,
      size: 10,
      trail: true,
      trailEnd: this.t1,
    });
    f.burst({
      t0: this.tn[2],
      x: c.x,
      y: c.y,
      n: 40,
      speed: 1500,
      life: 0.55,
      seed: 121,
    });
    this.nodes.forEach((nd, i) =>
      f.ring({
        t0: this.tn[i],
        dur: i === 2 ? 0.5 : 0.45,
        cx: nd.x,
        cy: nd.y,
        r0: 40,
        r1: i === 2 ? 900 : 700,
        w: i === 2 ? 16 : 12,
      }),
    );
    f.flash({
      t0: this.tn[2],
      dur: 0.25,
      rise: 0.015,
      color: C.accent,
      peak: 0.2,
    });
    f.bokeh({
      t0: this.t0,
      t1: this.t1,
      n: 120,
      x0: -600,
      x1: 5600,
      y0: -300,
      y1: 1400,
      color: C.accent,
      size: 2.4,
      vx: 30,
      vy: -20,
      alpha: 0.45,
      seed: 122,
    });
    this.tn.forEach((k, i) => {
      f.cue(k, i === 2 ? "impact_big" : "impact", i === 2 ? 1 : 0.75);
      f.fast(k - 0.03, k + 0.25, 10);
      f.shake(k, i === 2 ? 18 : 10);
      f.bump(k, i === 2 ? 0.06 : 0.035);
    });
    f.smear(this.c2[0] + 0.1, this.c2[1] - 0.2, 2);
    f.smear(this.c3[0] + 0.1, this.c3[1] - 0.2, 2);
    f.fast(this.c2[0], this.c2[1], 10);
    f.fast(this.c3[0], this.c3[1], 10);
    f.fast(this.k(8), this.k(11.5), 6);
    f.cue(this.t0, "whoosh", 0.5);
    f.cue(this.c2[0] + 0.2, "whoosh_big", 0.6);
    f.cue(this.c3[0] + 0.2, "whoosh_big", 0.7);
  }
  cam(t) {
    const follow = (seg, path) =>
      path(E.inOutCubic(clamp((t - seg[0]) / (seg[1] - seg[0]))));
    const st = tw(t, this.t0, this.c2[0] + 0.1, E.inOutCubic);
    let x = lerp(-90, 60, st),
      y = 0,
      s = 1 + 0.14 * st,
      r = lerp(-1.5, 0.5, st);
    if (t >= this.c2[0]) {
      const [hx, hy] = follow(this.c2, this.s2),
        m = tw(t, this.c2[0], this.c2[0] + 0.25, E.inOutCubic);
      s = lerp(s, 1, m);
      r = lerp(r, 0, m);
      x = lerp(
        x,
        hx -
          960 +
          (2000 - (hx - 960)) * tw(t, this.c2[1] - 0.2, this.c2[1], E.outCubic),
        m,
      );
      y = (hy - 520) * 0.5 * m * (1 - tw(t, this.c2[1] - 0.2, this.c2[1]));
    }
    if (t >= this.c2[1]) {
      const q = tw(t, this.c2[1], this.c3[0] + 0.25, E.inOutCubic);
      x = 2000 + lerp(-50, 70, q);
      y = 0;
      s = 1 + 0.12 * q;
      r = lerp(0, 1, q);
    }
    if (t >= this.c3[0]) {
      const [hx, hy] = follow(this.c3, this.s3),
        m = tw(t, this.c3[0], this.c3[0] + 0.25, E.inOutCubic);
      s = lerp(s, 1, m);
      r = lerp(r, 0, m);
      x = lerp(
        x,
        hx -
          960 +
          (4000 - (hx - 960)) * tw(t, this.c3[1] - 0.2, this.c3[1], E.outCubic),
        m,
      );
      y = (hy - 520) * 0.5 * m * (1 - tw(t, this.c3[1] - 0.2, this.c3[1]));
    }
    if (t >= this.c3[1]) {
      const p = tw(t, this.k(8), this.k(11.4), E.inOutCubic);
      x = lerp(4000, 2000, p);
      y = lerp(0, -20, p);
      s = lerp(1.04, 0.34, p);
      r = lerp(0, -2.5, p);
    }
    return { x, y, s, r };
  }
  update(t) {
    this.nodes.forEach((n, i) => {
      const k = this.tn[i],
        u = tw(t, k, k + 0.22, E.outExpo);
      vis(n.w, t >= k - 0.01);
      set(
        n.w,
        "transform",
        at(
          n.x + 500 * (1 - u) * (i === 2 ? 1 : 0),
          n.y,
          (i === 2
            ? `scaleX(${lerp(1.45, 1, u).toFixed(3)})`
            : `scale(${lerp(1.35, 1, u).toFixed(3)})`) + ` scale(${n.fit})`,
        ),
      );
      set(n.w, "opacity", clamp(u * 2).toFixed(3));
      if (i < 2)
        set(
          n.w,
          "clipPath",
          `inset(-30% ${((1 - tw(t, k - 0.02, k + 0.2, E.outCubic)) * 100).toFixed(1)}% -30% 0)`,
        );
      const g = tw(t, k + 0.25, k + 0.5, E.outCubic);
      set(n.tg, "transform", at(n.x, n.y + 200 + 12 * (1 - g)));
      set(n.tg, "opacity", g.toFixed(3));
    });
  }
}

// ---------- Rewind: the film so far plays backwards inside a tilting playback window ----------
// { from: seconds to rewind from (default: this block's start) }
export class Rewind extends Scene {
  static noNest = true;
  static N = 8;
  build() {
    const f = this.f,
      r = this.root;
    r.classList.add("persp");
    this.w3 = el("div", r, "abs full p3d");
    this.win = el("div", this.w3, "abs pbwin", {
      left: "335px",
      top: "205px",
      width: "1250px",
      height: "703px",
    });
    this.inner = el("div", this.win, "abs", {
      width: "1920px",
      height: "1080px",
      transformOrigin: "0 0",
      transform: `scale(${1250 / 1920})`,
    });
    // the nested film is its own fixed spec (o.inner), not the film this scene happens to sit in:
    // the clip then rewinds the same footage whatever the master film contains
    const innerSpec = this.o.inner || f.spec;
    this.nested = new f.constructor(this.inner, {
      nested: true,
      dsf: 1,
      src: f.src,
      logo: f.logo,
      spec: innerSpec,
    });
    this.innerDur = (innerSpec.beats * 60) / (innerSpec.bpm || 120);
    this.lines = [0, 1, 2].map(() => el("div", this.win, "abs track"));
    this.hd = el("div", this.w3, "abs mono pbhead");
    el("span", this.hd).textContent = this.o.label || "PLAYBACK";
    this.spd = el("span", this.hd, "pbspd");
    this.bar = el("div", this.w3, "abs pbbar");
    this.bph = el("div", this.bar, "pbph");
    this.tc = el("div", this.w3, "abs mono pbtc");
    this.from = this.o.from ?? (this.o.inner ? this.innerDur - 0.05 : this.t0 - 0.05);
    this.endT = this.k(7.2);
    this.rate = (this.from - 0.45) / Math.pow(this.endT - this.t0, 1.1);
    f.fast(this.t0, this.t1, 8);
    f.fast(this.endT, this.t1, 12);
    f.cue(this.t0, "rewind", 0.8, { dur: this.k(7.5) - this.t0 });
    f.cue(this.endT, "whoosh_big", 0.7);
    [2, 4, 6].forEach((k) => f.bump(this.k(k), 0.025));
  }
  tn(t) {
    return clamp(
      this.from - Math.pow(Math.max(0, t - this.t0), 1.1) * this.rate,
      0.45,
      this.from,
    );
  }
  cam(t) {
    const u = tw(t, this.t0, this.t1, E.lin);
    return { s: 1 + 0.06 * u, r: lerp(1, -1, u) };
  }
  update(t) {
    const e = tw(t, this.t0, this.t0 + 0.25, E.outExpo),
      z = tw(t, this.endT, this.t1, E.inExpo),
      u = tw(t, this.t0, this.endT, E.inOutCubic);
    const tn = this.tn(t);
    this.nested.render(tn);
    set(
      this.w3,
      "transform",
      `rotateY(${(lerp(-14, 10, u) * (1 - z)).toFixed(3)}deg) rotateX(${(lerp(8, 3, u) * (1 - z)).toFixed(3)}deg) translateZ(${lerp(-500, 0, e).toFixed(1)}px)`,
    );
    set(this.win, "transform", `scale(${lerp(1, 1.56, z).toFixed(4)})`);
    set(this.win, "transformOrigin", "625px 351px");
    set(
      this.win,
      "opacity",
      (clamp(e * 3) * (1 - clamp((z - 0.7) / 0.3))).toFixed(3),
    );
    const ui = e * (1 - z);
    [this.hd, this.bar, this.tc].forEach((n) =>
      set(n, "opacity", ui.toFixed(3)),
    );
    set(this.hd, "transform", "translate(335px, 160px)");
    set(this.bar, "transform", "translate(335px, 932px)");
    this.spd.textContent = `◀◀  ${Math.round(18 * 1.1 * Math.pow(Math.max(0.05, t - this.t0), 0.1))}×`;
    set(this.bph, "width", ((tn / this.innerDur) * 100).toFixed(2) + "%");
    const s = Math.floor(tn),
      ff = Math.floor((tn % 1) * 60);
    const td = this.innerDur;
    this.tc.textContent = `00:${String(s).padStart(2, "0")}:${String(ff).padStart(2, "0")}  /  00:${Math.floor(td)}:${String(Math.floor((td % 1) * 60)).padStart(2, "0")}`;
    set(
      this.tc,
      "transform",
      `translate(${1585 - this.tc.offsetWidth}px, 952px)`,
    );
    this.lines.forEach((l, i) => {
      set(
        l,
        "transform",
        `translateY(${(((t * (420 + i * 210) + i * 211) % 760) - 30).toFixed(1)}px)`,
      );
      set(l, "opacity", (0.35 + 0.25 * Math.sin(t * 13 + i)).toFixed(3));
    });
  }
}

// ---------- Logo: a line, a slash, the logo builds, the end line; then it holds with a slow push and a sheen ----------
// { mark: ['id', ...] (SVG ids that drop in one by one), word: ['id', ...] (SVG ids wiped in after), tagline, small, width: 840 }
// tagline may be a string or [[text, colour], ...] for a two-colour end line.
// Timing overrides: hitAt, wordAt, wordDur, taglineAt, smallAt, sheenAt, sheenDur (scene-relative beats / seconds).
// reveal: [[id, beat, 'rise' | 'flash' | 'jump', seconds, amplitude], ...] animates marks one by one.
// blink: { ids, from, every, dur } adds a repeating white-hot pulse to the given ids.
// Without mark/word ids the whole logo wipes in. The logo comes from spec.logo (inline SVG text).
export class Logo extends Scene {
  static N = 11;
  build() {
    const f = this.f,
      r = this.root,
      o = this.o;
    this.line = el("div", r, "abs lline");
    const svgEl = (() => {
      const d = document.createElement("div");
      d.innerHTML = f.logo;
      return d.querySelector("svg");
    })();
    const vb = (svgEl?.getAttribute("viewBox") || "0 0 840 207")
        .split(/[\s,]+/)
        .map(Number),
      lw = o.width || 840,
      lh = (lw * vb[3]) / vb[2];
    this.lw0 = lw;
    this.lh0 = lh;
    this.lw = el("div", r, "abs", { left: "960px", top: (o.y || 505) + "px" });
    this.d = el("div", this.lw, "abs logo");
    this.d.innerHTML = f.logo;
    this.wm = el("div", this.lw, "abs logo");
    this.wm.innerHTML = f.logo;
    this.sh = el("div", this.lw, "abs logo sheen");
    this.sh.innerHTML = f.logo;
    const mark = o.mark || [],
      word = o.word || [];
    this.dia = [
      ...new Set(
        mark.map((id) => this.d.querySelector("#" + id)).filter(Boolean),
      ),
    ];
    if (mark.length) {
      word.forEach((id) => {
        const p = this.d.querySelector("#" + id);
        if (p) p.style.display = "none";
      });
      mark.forEach((id) => {
        const p = this.wm.querySelector("#" + id);
        if (p) p.style.display = "none";
      });
    } else vis(this.d, false);
    for (const host of [this.d, this.wm, this.sh]) {
      const s = host.querySelector("svg");
      if (s) {
        s.setAttribute("width", lw);
        s.setAttribute("height", lh);
        s.style.overflow = "visible";
      }
    }
    if (!svgEl) {
      // no logo file: a type wordmark wipes in instead
      [this.wm, this.sh].forEach((h, i) => {
        h.innerHTML = "";
        const t = type(h, o.wordmark || f.spec.title || "", {
          size: 150,
          wdth: 104,
          color: i ? "#FFFFFF" : C.paper,
        });
        t.style.whiteSpace = "nowrap";
      });
      this.lw0 = this.wm.firstChild.offsetWidth;
      this.lh0 = this.wm.firstChild.offsetHeight;
    }
    this.sub = el("div", r, "abs endline");
    if (Array.isArray(o.tagline)) {
      // tagline as [[text, colour], ...] so one line can carry two brand colours
      for (const [txt, col] of o.tagline) {
        const sp = el("span", this.sub);
        sp.textContent = txt;
        if (col != null)
          sp.style.color = Array.isArray(col)
            ? `rgb(${col.join(",")})`
            : cc(col);
      }
    } else this.sub.textContent = o.tagline || "";
    this.made = el("div", r, "abs mono made");
    this.made.textContent = o.small || "";

    // timing: options are scene-relative beats (1 beat = 60 / bpm seconds); the defaults keep the
    // original Logo build (hit on the first beat, word wipe 0.3 s later, end line at 3.5 beats).
    const bt = (k) => B(this.k0 + k);
    this.tS = o.hitAt != null ? bt(o.hitAt) : this.k(1);
    this.w0 =
      o.wordAt != null
        ? bt(o.wordAt)
        : this.tS + (this.dia.length ? 0.3 : 0.05);
    this.w1 = o.wordAt != null ? this.w0 + (o.wordDur ?? 0.65) : this.tS + 0.95;
    this.tSub = o.taglineAt != null ? bt(o.taglineAt) : this.k(3.5);
    this.tMade = o.smallAt != null ? bt(o.smallAt) : this.k(4.6);
    this.tSheen = o.sheenAt != null ? bt(o.sheenAt) : this.k(5.6);
    // optional hand-authored reveal: [id, beat, 'rise' | 'flash' | 'jump', seconds, amplitude]
    this.rev = (o.reveal || [])
      .map(([id, at, fx = "flash", dur, amp]) => {
        const p = this.d.querySelector("#" + id);
        if (!p) return null;
        return {
          p,
          t: bt(at),
          fx,
          d: dur ?? (fx === "rise" ? 0.35 : fx === "flash" ? 0.18 : 0.32),
          amp: amp ?? 55,
        };
      })
      .filter(Boolean);
    this.blink = o.blink || null;
    f.slash({
      t0: this.tS,
      x1: 420,
      y1: 545,
      x2: 1500,
      y2: 535,
      dur: 0.1,
      hold: 0.1,
      fade: 0.3,
      w: 5,
    });
    f.burst({
      t0: this.tS + 0.04,
      x: 960,
      y: 540,
      n: 30,
      speed: 1100,
      life: 0.55,
      seed: 141,
    });
    f.flash({
      t0: this.tS,
      dur: 0.3,
      rise: 0.02,
      color: "#FFFFFF",
      peak: 0.12,
    });
    f.bokeh({
      t0: this.k(1.5),
      t1: this.t1 + 1,
      n: 70,
      color: C.paper,
      size: 2.4,
      vy: -26,
      alpha: 0.3,
      seed: 142,
    });
    f.fast(this.tS - 0.02, this.tS + 0.6, 10);
    f.cue(this.tS, "logo_hit", 1.1);
    if (this.rev.length)
      this.rev.forEach((r) =>
        f.cue(r.t, r.fx === "jump" ? "hit" : "tick", 0.3),
      );
    else
      this.dia.forEach((_, i) => f.cue(this.tS + 0.1 + i * 0.075, "tick", 0.3));
    f.cue(this.tSheen, "sparkle", 0.3);
  }
  cam(t) {
    return { s: 1 + 0.09 * E.outCubic(tw(t, this.tS, this.t1, E.lin)) };
  }
  update(t) {
    const l = tw(t, this.tS - 0.02, this.tS + 0.16, E.outExpo),
      lo = tw(t, this.tS + 0.14, this.tS + 0.45, E.inCubic);
    vis(this.line, t >= this.tS - 0.02);
    set(
      this.line,
      "width",
      (lerp(4, 1100, l) * (1 - lo * 0.6)).toFixed(1) + "px",
    );
    set(this.line, "transform", at(960, 540));
    set(this.line, "opacity", (1 - lo).toFixed(3));
    set(
      this.lw,
      "transform",
      `translate(${-this.lw0 / 2}px,${-this.lh0 / 2}px)`,
    );
    if (this.rev.length) this.updateReveal(t);
    else
      this.dia.forEach((p, i) => {
        const u = tw(
          t,
          this.tS + 0.08 + i * 0.075,
          this.tS + 0.08 + i * 0.075 + 0.4,
          E.outBack,
        );
        set(p, "transform", `translateY(${(-70 * (1 - u)).toFixed(1)}px)`);
        set(p, "visibility", u > 0 ? "visible" : "hidden");
        p.style.transformBox = "fill-box";
      });
    const w = tw(t, this.w0, this.w1, E.inOutCubic);
    set(
      this.wm,
      "clipPath",
      `inset(-20% ${((1 - w) * 100).toFixed(2)}% -20% 0)`,
    );
    set(this.wm, "transform", `translateX(${(26 * (1 - w)).toFixed(1)}px)`);
    const sw = tw(
      t,
      this.tSheen,
      this.tSheen + (this.o.sheenDur ?? 0.9),
      E.inOutCubic,
    );
    vis(this.sh, sw > 0 && sw < 1);
    set(this.sh, "webkitMaskPosition", `${lerp(130, -30, sw).toFixed(2)}% 0`);
    const s1 = tw(t, this.tSub, this.tSub + 0.4, E.outCubic),
      s2 = tw(t, this.tMade, this.tMade + 0.4, E.outCubic),
      ly = (this.o.y || 505) + this.lh0 / 2;
    set(this.sub, "transform", at(960, ly + 60 + 14 * (1 - s1)));
    set(this.sub, "opacity", s1.toFixed(3));
    set(this.made, "transform", at(960, ly + 118 + 10 * (1 - s2)));
    set(this.made, "opacity", (s2 * 0.8).toFixed(3));
  }
  // per-element reveal timeline: rise (from below), flash (scale + brightness), jump (one hop),
  // plus an optional pulse every `blink.every` beats for the ids in `blink.ids`.
  updateReveal(t) {
    const groups = new Map();
    for (const r of this.rev) {
      if (!groups.has(r.p)) groups.set(r.p, []);
      groups.get(r.p).push(r);
    }
    const bl = this.blink,
      blT = bl ? B(this.k0 + (bl.from ?? 0)) : 0,
      blEvery = bl?.every ?? 1,
      blDur = bl?.dur ?? 0.18,
      blSet = new Set(
        bl
          ? (bl.ids || [])
              .map((id) => this.d.querySelector("#" + id))
              .filter(Boolean)
          : [],
      );
    for (const p of this.dia) {
      const rs = groups.get(p);
      if (!rs || t < Math.min(...rs.map((r) => r.t))) {
        set(p, "visibility", "hidden");
        continue;
      }
      set(p, "visibility", "visible");
      let y = 0,
        sc = 1,
        op = 1,
        br = 1,
        glow = 0;
      for (const r of rs) {
        if (r.fx === "rise") {
          const u = tw(t, r.t, r.t + r.d, E.outCubic);
          y += 40 * (1 - u);
          op *= u;
        } else if (r.fx === "flash") {
          const u = tw(t, r.t, r.t + r.d, E.outExpo);
          sc *= lerp(1.18, 1, u);
          op *= u;
          br *= 1 + 2 * (1 - u);
        } else if (r.fx === "jump" && t >= r.t) {
          const u = Math.min(1, (t - r.t) / r.d);
          y -= r.amp * Math.sin(Math.PI * u);
        }
      }
      if (blSet.has(p) && t >= blT) {
        const phase = (((t - blT) % blEvery) + blEvery) % blEvery;
        if (phase < blDur) {
          const u = Math.sin((Math.PI * phase) / blDur);
          sc *= 1 + 0.18 * u;
          br *= 1 + 2.6 * u;
          glow = Math.max(glow, u);
        }
      }
      set(
        p,
        "transform",
        `translateY(${y.toFixed(2)}px) scale(${sc.toFixed(4)})`,
      );
      set(p, "opacity", op.toFixed(3));
      const halo =
          glow > 0.001
            ? ` drop-shadow(0 0 ${(6 + 16 * glow).toFixed(1)}px ${rgba(C.accent, 0.9 * glow)}) drop-shadow(0 0 ${(3 + 7 * glow).toFixed(1)}px #FFFFFF)`
            : "",
        sat = glow > 0.001 ? ` saturate(${(1 - 0.85 * glow).toFixed(2)})` : "";
      p.style.filter =
        br > 1.001 || halo ? `brightness(${br.toFixed(2)})${sat}${halo}` : "";
    }
  }
}

// ---------- Picture: an image (key art, a product, a screenshot) cut in with a slash, pushed, with words slammed over it ----------
// { src: 'art/key.png', words: [[beat, 'TEXT', 'paper'|'accent'], ...], reveal: 'slash' | 'zoom', focus: [x, y] (0-1, where to push in), x, y (word position),
//   tint: 0.35 (darken for type), frame: true (a chamfered frame grows round it), weather: 'rain' | 'snow' | 'dust' | null,
//   cutIns: [[beat, scale, [fx, fy], cue]] (hard punch-in cuts to a detail of the same image, on the beat) }
// A still image parks the frame: the block keeps it moving with a fast push and pan, a slight 3D tilt,
// a punch-in on every word, and a weather layer drawn over it.
// Solgrid MCP is the natural source: generate the image to the brief, upscale it, drop it in the film folder.
export class Picture extends Scene {
  static N = 8;
  build() {
    const f = this.f,
      r = this.root,
      o = this.o;
    r.classList.add("persp");
    this.g = el("div", r, "abs full");
    this.img = el("div", this.g, "abs pic", {
      backgroundImage: `url("${o.src}")`,
      backgroundPosition: `${(o.focus || [0.5, 0.5])[0] * 100}% ${(o.focus || [0.5, 0.5])[1] * 100}%`,
    });
    this.shade = el("div", this.g, "abs full", {
      background: `linear-gradient(180deg, ${rgba(C.bg, 0.1)}, ${rgba(C.bg, o.tint ?? 0.35)} 70%, ${rgba(C.bg, (o.tint ?? 0.35) + 0.25)})`,
    });
    this.halves = null;
    this.s = svg("svg", this.g, {
      class: "full abs",
      viewBox: "0 0 1920 1080",
      style: "overflow:visible",
    });
    this.frame = svg("polyline", this.s, {
      points: ptsAttr(chamferPts(70, 70, 1780, 940, 36)),
      fill: "none",
      stroke: C.accent,
      "stroke-width": 4,
    });
    this.fLen = polyline(chamferPts(70, 70, 1780, 940, 36)).len;
    vis(this.frame, o.frame !== false);
    this.words = (o.words || []).map(([k, text, c], i) => {
      const L = letters(this.g, text, {
        size: o.size || 260,
        wdth: 112,
        color: cc(c) || C.paper,
        glow: cc(c) === C.accent ? 22 : 0,
        cls: "abs",
      });
      L.e.style.textShadow = `0 8px 40px ${rgba(C.bg, 0.6)}`;
      const t = B(this.k0 + k * this.sc),
        fit = fitTo(
          L.e.offsetWidth,
          o.x ? 2 * Math.min(o.x, 1920 - o.x) - 120 : 1600,
        );
      f.shake(t, 10);
      f.bump(t, 0.035);
      f.cue(t, "hit", 0.85);
      f.fast(t, t + 0.2, 8);
      return { L, t, fit, i };
    });
    this.tR = this.t0;
    if ((o.reveal || "slash") === "slash") {
      f.slash({
        t0: this.t0 - 0.02,
        x1: 1800,
        y1: -60,
        x2: 120,
        y2: 1140,
        dur: 0.12,
        hold: 0.08,
        fade: 0.2,
        w: 8,
      });
      f.cue(this.t0 - 0.02, "slash", 1);
      f.flash({
        t0: this.t0,
        dur: 0.2,
        rise: 0.01,
        color: "#FFFFFF",
        peak: 0.35,
      });
    } else {
      f.cue(this.t0, "whoosh_big", 0.7);
    }
    f.cue(this.t0, "impact", 0.9);
    f.shake(this.t0, 14);
    f.bump(this.t0, 0.05);
    f.fast(this.t0, this.t0 + 0.45, 10);
    this.words.forEach((w) => f.fast(w.t, w.t + 0.2, 8));
    this.cutIns = (o.cutIns || []).map(([k, sc, fp, cue]) => {
      const t = B(this.k0 + k * this.sc);
      f.cut(t);
      f.shake(t, 12);
      f.bump(t, 0.04);
      f.fast(t, t + 0.2, 8);
      f.cue(t, cue || "hit", 0.9);
      f.flash({ t0: t, dur: 0.1, rise: 0.005, color: "#FFFFFF", peak: 0.25 });
      return { t, sc, fp };
    });
    const wx = o.weather === undefined ? "dust" : o.weather;
    if (wx) {
      const rr = rng(193),
        P = Array.from({ length: wx === "rain" ? 420 : 160 }, () => [
          rr(),
          rr(),
          0.4 + rr(),
          rr(),
        ]);
      f.paint((x, t) => {
        if (t < this.t0 || t >= this.t1) return;
        const a = Math.min(1, (t - this.t0) / 0.15, (this.t1 - t) / 0.1),
          age = t - this.t0;
        x.save();
        x.globalCompositeOperation = "lighter";
        x.lineCap = "round";
        for (const [px, py, sp, ph] of P) {
          if (wx === "rain") {
            // fast diagonal streaks, longer and brighter when near the lens
            const vy = 2600 * sp,
              y = ((py * 1300 + age * vy) % 1300) - 110,
              xx = ((px * 2100 + age * vy * 0.18) % 2100) - 90,
              L = 40 + 70 * sp;
            x.strokeStyle = rgba(C.paper, (0.14 + 0.26 * sp) * a);
            x.lineWidth = 0.9 + 1.8 * sp * sp;
            x.beginPath();
            x.moveTo(xx, y);
            x.lineTo(xx - L * 0.18, y - L);
            x.stroke();
          } else {
            const vy = wx === "snow" ? 90 * sp : -35 * sp,
              y = ((((py * 1180 + age * vy) % 1180) + 1180) % 1180) - 50,
              xx = px * 1920 + Math.sin(age * (1 + sp) + ph * 7) * 30;
            x.fillStyle = rgba(
              wx === "snow" ? "#FFFFFF" : C.paper,
              (wx === "snow" ? 0.5 : 0.28) * sp * a,
            );
            x.beginPath();
            x.arc(xx, y, (wx === "snow" ? 2.6 : 1.8) * sp + 0.6, 0, 7);
            x.fill();
          }
        }
        x.restore();
      }, true);
    }
  }
  cam(t) {
    const u = tw(t, this.t0, this.t1, E.lin);
    return {
      s: 1 + 0.1 * E.inOutCubic(u),
      r: lerp(-1, 1, u),
      x: lerp(-25, 25, u),
    };
  }
  update(t) {
    const o = this.o,
      u = tw(t, this.t0, this.t1, E.lin),
      rv = tw(t, this.t0, this.t0 + 0.45, E.outExpo);
    const z =
      (o.reveal || "slash") === "zoom" ? lerp(2.4, 1, rv) : lerp(1.18, 1, rv);
    let pk = 0;
    this.words.forEach((w) => {
      if (t >= w.t) pk = punch(t, w.t, 8);
    });
    const f0 = o.focus || [0.5, 0.5],
      pan = (u - 0.5) * 70;
    let ci = null;
    this.cutIns.forEach((c) => {
      if (t >= c.t) ci = c;
    });
    set(
      this.img,
      "transformOrigin",
      ci
        ? `${(ci.fp[0] * 100).toFixed(1)}% ${(ci.fp[1] * 100).toFixed(1)}%`
        : "50% 50%",
    );
    const cz = ci ? ci.sc * (1 + 0.14 * (t - ci.t)) : 1;
    set(
      this.img,
      "transform",
      `scale(${cz.toFixed(4)}) perspective(1600px) rotateY(${lerp(-3, 3, u).toFixed(3)}deg) translate(${(-pan - (f0[0] - 0.5) * 60 * u).toFixed(1)}px, ${(-(f0[1] - 0.5) * 40 * u).toFixed(1)}px) scale(${(z * (1.06 + 0.24 * E.inOutCubic(u)) * (1 + 0.07 * pk)).toFixed(4)})`,
    );
    // slash reveal: the image opens along the diagonal the slash drew
    if ((o.reveal || "slash") === "slash") {
      const p = (1 - rv) * 50;
      set(
        this.g,
        "clipPath",
        `polygon(${50 + p}% ${-p}%, 100% 0, 100% 100%, ${50 - p}% ${100 + p}%, 0 100%, 0 0)`,
      );
    } else set(this.g, "opacity", rv.toFixed(3));
    this.frame.setAttribute(
      "stroke-dasharray",
      `${(this.fLen * tw(t, this.t0 + 0.2, this.t0 + 0.9, E.inOutCubic)).toFixed(1)} 99999`,
    );
    this.words.forEach(({ L, t: tw0, fit, i }) => {
      const nx = this.words[i + 1]?.t ?? this.t1,
        on = t >= tw0 - 0.01 && t < nx;
      vis(L.e, on);
      if (!on) return;
      const sl = tw(t, tw0, tw0 + 0.16, E.outExpo);
      set(
        L.e,
        "transform",
        at(
          o.x || 960,
          o.y || 600,
          `scale(${(lerp(1.4, 1, sl) * (1 + 0.05 * (t - tw0)) * fit).toFixed(4)})`,
        ),
      );
      tumble(L.spans, t, tw0, {
        stagger: 0.02,
        dur: 0.22,
        rot: 30,
        dy: -90,
        seed: 200 + i,
        from: 0.6,
      });
    });
  }
}// ---------- Data: one chart operation per clip, drawn on the light ground ----------
// The data clips are the only light-ground scenes in the film: 底·浅灰蓝 #F6F8FE ground,
// 主体·深黑 #0B0F14 marks and labels, 强调·黄绿 #C6FF3D on exactly one thing per clip.
// Every clip does ONE chart operation (grow / overtake / rescale / regroup / sweep) and nothing else.
const INK = '#0B0F14';
const ACC = '#C6FF3D';
const GRIDC = 'rgba(11,15,20,0.14)';
const MUTE = 'rgba(11,15,20,0.45)';
let DATA_UID = 0;

// SVG attributes need setAttribute, not style
const sa = (e, k, v) => {
  if (e.getAttribute(k) !== v) e.setAttribute(k, v);
};

function dText(parent, str, x, y, o = {}) {
  const e = svg('text', parent, {
    x: x,
    y: y,
    'font-family': o.family || 'JBM',
    'font-size': o.size || 22,
    'font-weight': o.weight || 500,
    fill: o.fill || INK,
    'text-anchor': o.anchor || 'start',
    'letter-spacing': o.ls != null ? o.ls : 0,
  });
  e.textContent = str;
  return e;
}

function dLine(parent, x1, y1, x2, y2, o = {}) {
  return svg('line', parent, {
    x1: x1,
    y1: y1,
    x2: x2,
    y2: y2,
    stroke: o.stroke || GRIDC,
    'stroke-width': o.width || 1.5,
    'stroke-linecap': 'round',
    opacity: o.opacity != null ? o.opacity : 1,
  });
}

function dHead(s, title, sub) {
  dText(s.svg, title || '', 132, 168, { family: 'Archivo', size: 46, weight: 800, fill: INK });
  if (sub) dText(s.svg, sub, 132, 208, { size: 22, fill: MUTE });
}

// ---------- 1. bar race: eight bars grow, then one overtakes the rest ----------
function dBarRace(s, o) {
  const cats = o.cats,
    aft = o.after,
    n = cats.length;
  const X0 = 620,
    X1 = 1690,
    Y0 = 320,
    RH = 66;
  const max = Math.max(...cats.map((c) => c[1]), ...aft.map((c) => c[1]));
  const wid = (v) => ((X1 - X0) * v) / max;
  dHead(s, o.title, o.sub);
  dText(s.svg, o.unit || '', X1, 168, { size: 22, anchor: 'end', fill: MUTE });
  const order1 = cats.map((c, i) => i).sort((a, b) => cats[b][1] - cats[a][1]);
  const order2 = aft.map((c, i) => i).sort((a, b) => aft[b][1] - aft[a][1]);
  const rank1 = {},
    rank2 = {};
  order1.forEach((i, r) => (rank1[i] = r));
  order2.forEach((i, r) => (rank2[i] = r));
  const lead = order2[0];
  const bars = cats.map((c, i) => {
    const g = svg('g', s.svg);
    const rect = svg('rect', g, { x: X0, y: -13, width: 0, height: 26, rx: 4, fill: INK });
    const val = dText(g, '', X0 + 16, 9, { size: 24, weight: 700 });
    const nm = dText(g, c[0], X0 - 24, 9, {
      family: 'Archivo',
      size: 24,
      weight: 600,
      anchor: 'end',
      fill: MUTE,
    });
    return { g, rect, val, nm };
  });
  const ring = svg('circle', s.svg, {
    cx: 0,
    cy: 0,
    r: 26,
    fill: 'none',
    stroke: ACC,
    'stroke-width': 3,
    opacity: 0,
  });
  return {
    update(t) {
      const lt = t - s.t0;
      const mo = tw(lt, 1.35, 2.2, E.inOutCubic);
      const ac = tw(lt, 1.5, 1.95, E.outCubic);
      bars.forEach((b, i) => {
        const gs = 0.12 + rank1[i] * 0.07;
        const gr = tw(lt, gs, gs + 0.55, E.outCubic);
        const v = lerp(cats[i][1], aft[i][1], mo);
        const y = Y0 + lerp(rank1[i], rank2[i], mo) * RH;
        const w = wid(v) * gr;
        const col = i === lead ? mixc(INK, ACC, ac) : INK;
        sa(b.rect, 'width', w.toFixed(1));
        sa(b.rect, 'fill', col);
        sa(b.g, 'transform', `translate(0 ${y.toFixed(1)})`);
        b.val.textContent = Math.round(v) + (o.unit || '');
        sa(b.val, 'x', (X0 + w + 16).toFixed(1));
        sa(b.val, 'fill', col);
        // while the bars swap rows the names would print on top of each other
        sa(b.nm, 'opacity', clamp(1 - tw(lt, 1.3, 1.55) + tw(lt, 2.0, 2.2), 0, 1).toFixed(3));
      });
      const ly = Y0 + rank2[lead] * RH,
        lw = wid(aft[lead][1]);
      sa(ring, 'cx', (X0 + lw).toFixed(1));
      sa(ring, 'cy', ly.toFixed(1));
      const rq = tw(lt, 2.05, 2.45, E.outCubic);
      sa(ring, 'opacity', rq.toFixed(3));
      sa(ring, 'r', (26 - 9 * rq).toFixed(1));
      sa(ring, 'stroke-width', (3 * rq).toFixed(2));
    },
  };
}

// ---------- 2. slope pair: two years, one category rising ----------
function dSlopePair(s, o) {
  const cats = o.cats;
  const XL = 740,
    XR = 1230,
    Y0 = 860,
    TOP = 280;
  const maxV = Math.max(...cats.map((c) => Math.max(c[1], c[2])));
  const yOf = (v) => Y0 - (v / maxV) * (Y0 - TOP);
  dHead(s, o.title, o.sub);
  dText(s.svg, o.left || '', XL, 214, { size: 26, weight: 700, anchor: 'middle', fill: MUTE });
  dText(s.svg, o.right || '', XR, 214, { size: 26, weight: 700, anchor: 'middle', fill: MUTE });
  dLine(s.svg, XL, 290, XL, Y0, { stroke: GRIDC, width: 2 });
  dLine(s.svg, XR, 290, XR, Y0, { stroke: GRIDC, width: 2 });
  const up = cats.map((c, i) => i).filter((i) => cats[i][2] > cats[i][1]);
  const hero = up.length ? up[0] : 0;
  const items = cats.map((c, i) => {
    const y0 = yOf(c[1]),
      y1 = yOf(c[2]);
    const line = svg('line', s.svg, {
      x1: XL,
      y1: y0,
      x2: XL,
      y2: y0,
      stroke: i === hero ? ACC : INK,
      'stroke-width': i === hero ? 6 : 3,
      'stroke-linecap': 'round',
    });
    const dl = svg('circle', s.svg, { cx: XL, cy: y0, r: 0, fill: INK });
    const dr = svg('circle', s.svg, { cx: XR, cy: y1, r: 0, fill: i === hero ? ACC : INK });
    const tl = dText(s.svg, '', XL - 28, y0 + 9, { size: 26, weight: 700, anchor: 'end' });
    const tr = dText(s.svg, '', XR + 28, y1 + 9, {
      size: 26,
      weight: 700,
      fill: i === hero ? ACC : INK,
    });
    dText(s.svg, c[0], XL - 150, y0 + 9, {
      family: 'Archivo',
      size: 22,
      weight: 600,
      anchor: 'end',
      fill: MUTE,
    });
    return { c, y0, y1, line, dl, dr, tl, tr };
  });
  return {
    update(t) {
      const lt = t - s.t0;
      items.forEach((it, i) => {
        const ps = 0.1 + i * 0.08,
          pl = tw(lt, ps, ps + 0.3, E.outBack);
        sa(it.dl, 'r', (12 * pl).toFixed(2));
        it.tl.textContent = it.c[1];
        sa(it.tl, 'opacity', pl.toFixed(3));
        const ls = 0.55 + i * 0.12,
          lu = tw(lt, ls, ls + 0.75, E.inOutCubic);
        sa(it.line, 'x2', (XL + (XR - XL) * lu).toFixed(1));
        sa(it.line, 'y2', (it.y0 + (it.y1 - it.y0) * lu).toFixed(1));
        const rs = ls + 0.75,
          ru = tw(lt, rs, rs + 0.3, E.outBack),
          cu = tw(lt, rs, rs + 0.4);
        sa(it.dr, 'r', (12 * ru).toFixed(2));
        it.tr.textContent = Math.round(lerp(it.c[1], it.c[2], cu));
        sa(it.tr, 'opacity', ru.toFixed(3));
      });
    },
  };
}

// ---------- 3. waffle: 100 squares, filled one by one ----------
function dWaffle(s, o) {
  const pct = o.pct,
    cols = 10,
    rows = 10,
    cell = 64,
    gap = 10;
  const X0 = 300,
    Y0 = 268;
  dHead(s, o.title, o.sub);
  const cells = [];
  for (let i = 0; i < cols * rows; i++) {
    const r = Math.floor(i / cols),
      c = i % cols;
    const x = X0 + c * (cell + gap),
      y = Y0 + r * (cell + gap);
    svg('rect', s.svg, {
      x: x,
      y: y,
      width: cell,
      height: cell,
      rx: 7,
      fill: 'rgba(11,15,20,0.07)',
      stroke: GRIDC,
      'stroke-width': 1.5,
    });
    const fg = svg('rect', s.svg, {
      x: x,
      y: y,
      width: cell,
      height: cell,
      rx: 7,
      fill: INK,
      opacity: 0,
    });
    cells.push({ fg, cx: x + cell / 2, cy: y + cell / 2 });
  }
  dText(s.svg, o.numLabel || '', 1430, 420, {
    family: 'Archivo',
    size: 30,
    weight: 700,
    anchor: 'middle',
    fill: MUTE,
  });
  const num = dText(s.svg, '0', 1430, 600, {
    family: 'Archivo',
    size: 210,
    weight: 800,
    anchor: 'middle',
    fill: ACC,
  });
  dText(s.svg, o.note || '', 1430, 680, { size: 22, anchor: 'middle', fill: MUTE });
  svg('rect', s.svg, { x: 300, y: 1044, width: 22, height: 22, rx: 4, fill: INK });
  dText(s.svg, o.legA || '', 336, 1062, { size: 22, fill: MUTE });
  svg('rect', s.svg, {
    x: 560,
    y: 1044,
    width: 22,
    height: 22,
    rx: 4,
    fill: 'rgba(11,15,20,0.05)',
    stroke: GRIDC,
    'stroke-width': 1.5,
  });
  dText(s.svg, o.legB || '', 596, 1062, { size: 22, fill: MUTE });
  return {
    update(t) {
      const lt = t - s.t0;
      cells.forEach((c, i) => {
        const p = i < pct ? tw(lt, 0.12 + i * 0.021, 0.3 + i * 0.021, E.outCubic) : 0;
        sa(c.fg, 'fill', i === pct - 1 ? ACC : INK);
        sa(c.fg, 'opacity', p.toFixed(3));
        const k = 1 + 0.35 * (1 - p);
        sa(
          c.fg,
          'transform',
          `translate(${c.cx} ${c.cy}) scale(${k.toFixed(3)}) translate(${(-c.cx).toFixed(1)} ${(-c.cy).toFixed(1)})`,
        );
      });
      const cu = tw(lt, 0.12, 0.3 + (pct - 1) * 0.021, E.outCubic);
      num.textContent = Math.round(pct * cu) + (o.unit || '');
    },
  };
}

// ---------- 4. axis shock: a value breaks the frame, the axis has to move ----------
function dAxisShock(s, o) {
  const X0 = 340,
    X1 = 1650,
    Y1 = 810,
    TOP = 250;
  const max0 = o.max0,
    max1 = o.max1,
    spike = o.spike;
  const vals = o.series.concat([spike]);
  const px = (i) => X0 + ((X1 - X0) * i) / (vals.length - 1);
  const yOf = (v, max) => Y1 - (v / max) * (Y1 - TOP);
  dHead(s, o.title, o.sub);
  dLine(s.svg, X0, Y1, X1, Y1, { stroke: 'rgba(11,15,20,0.28)', width: 2 });
  dLine(s.svg, X0, TOP - 10, X0, Y1, { stroke: 'rgba(11,15,20,0.28)', width: 2 });

  const tickGroup = (max) => {
    const g = svg('g', s.svg);
    for (let k = 0; k <= 4; k++) {
      const v = (max / 4) * k,
        y = yOf(v, max);
      dLine(g, X0 - 12, y, X0, y, { stroke: 'rgba(11,15,20,0.28)', width: 1.5 });
      dText(g, String(Math.round(v)), X0 - 22, y + 8, {
        size: 20,
        anchor: 'end',
        fill: k === 4 ? ACC : MUTE,
      });
    }
    return g;
  };
  const g0 = tickGroup(max0),
    g1 = tickGroup(max1);

  const line = svg('polyline', s.svg, {
    points: '',
    fill: 'none',
    stroke: INK,
    'stroke-width': 4,
    'stroke-linejoin': 'round',
    'stroke-linecap': 'round',
  });
  const area = svg('polygon', s.svg, {
    points: '',
    fill: 'rgba(11,15,20,0.08)',
    stroke: 'none',
  });
  const dots = vals.map((v, i) =>
    svg('circle', s.svg, { cx: px(i), cy: yOf(v, max0), r: 0, fill: INK }),
  );
  s.f.shake(s.t0 + 1.46, 9, 13);
  s.f.bump(s.t0 + 1.46, 0.03);
  return {
    update(t) {
      const lt = t - s.t0;
      const drawU = tw(lt, 0.15, 1.05, E.outCubic);
      const spU = tw(lt, 1.05, 1.4, E.inCubic);
      const rsU = tw(lt, 1.45, 1.95, E.inOutCubic);
      const max = lerp(max0, max1, rsU);
      const off = spU * (1 - rsU);
      const pts = vals.map((v, i) => {
        // only the new value breaks the frame; the rest of the series just rescales
        const y = i === vals.length - 1 ? lerp(yOf(v, max), -260, off) : yOf(v, max);
        return [px(i), y];
      });
      const rev = drawU * (vals.length - 1);
      const shown = [];
      for (let i = 0; i < pts.length; i++) {
        if (i <= rev) shown.push(pts[i]);
        else {
          const k = rev - Math.floor(rev);
          const a = pts[Math.floor(rev)],
            b = pts[Math.ceil(rev)];
          shown.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k)]);
          break;
        }
      }
      sa(line, 'points', shown.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" "));
      sa(
        area,
        'points',
        shown.length
          ? shown.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ") +
            ` ${px(shown.length - 1).toFixed(1)},${Y1} ${X0},${Y1}`
          : '',
      );
      dots.forEach((d, i) => {
        const on =
          i < rev ? 1 : i === Math.ceil(rev) && rev < vals.length - 1 ? rev - Math.floor(rev) : 0;
        sa(d, 'cx', px(i).toFixed(1));
        sa(d, 'cy', (pts[i] ? pts[i][1] : yOf(vals[i], max)).toFixed(1));
        sa(d, 'r', (7 * on).toFixed(2));
        sa(d, 'fill', i === vals.length - 1 ? ACC : INK);
      });
      sa(g0, 'opacity', (1 - rsU).toFixed(3));
      sa(g1, 'opacity', rsU.toFixed(3));
    },
  };
}

// ---------- 5. dot swarm: scattered dots regroup into a grid, the good ones in accent ----------
function dDotSwarm(s, o) {
  const total = o.total || 24,
    okN = o.ok || 16;
  const rnd = rng(11);
  const cols = 6,
    rows = Math.ceil(total / cols),
    cell = 148;
  const gx = 960 - ((cols - 1) * cell) / 2,
    gy = 500 - ((rows - 1) * cell) / 2;
  const vals = Array.from({ length: total }, () => rnd());
  const ranked = vals.map((v, i) => i).sort((a, b) => vals[b] - vals[a]);
  const qual = new Set(ranked.slice(0, okN));
  dHead(s, o.title, o.sub);
  const dots = Array.from({ length: total }, (_, i) => {
    const c = i % cols,
      r = Math.floor(i / cols);
    const tx = gx + c * cell,
      ty = gy + r * cell;
    const sx = 240 + rnd() * 1440,
      sy = 260 + rnd() * 580;
    const dot = svg('circle', s.svg, {
      cx: sx,
      cy: sy,
      r: 13,
      fill: INK,
      stroke: 'none',
    });
    return { dot, sx, sy, tx, ty };
  });
  const lab = dText(s.svg, '', 960, 950, {
    family: 'Archivo',
    size: 44,
    weight: 700,
    anchor: 'middle',
    fill: INK,
  });
  return {
    update(t) {
      const lt = t - s.t0;
      dots.forEach((d, i) => {
        const ts = 0.5 + i * 0.045,
          tu = tw(lt, ts, ts + 0.75, E.inOutCubic);
        sa(d.dot, 'cx', lerp(d.sx, d.tx, tu).toFixed(1));
        sa(d.dot, 'cy', lerp(d.sy, d.ty, tu).toFixed(1));
        const q = qual.has(i),
          arr = tw(lt, ts + 0.75, ts + 0.95, E.outBack);
        sa(d.dot, 'r', (q ? lerp(13, 15, arr) : 13).toFixed(2));
        sa(d.dot, 'fill', q ? (arr > 0.12 ? ACC : INK) : 'rgba(11,15,20,0.10)');
        sa(d.dot, 'stroke', q ? 'none' : INK);
        sa(d.dot, 'stroke-width', q ? 0 : 2.5);
      });
      const ap = tw(lt, 2.0, 2.4, E.outCubic);
      lab.textContent = okN + ' / ' + total + ' ' + (o.unit || '');
      sa(lab, 'opacity', ap.toFixed(3));
      sa(lab, 'transform', `translate(0 ${((1 - ap) * 26).toFixed(1)})`);
    },
  };
}

// ---------- 6. slider scrub: one divider wipes the old chart into the new one ----------
function dSliderScrub(s, o) {
  const cats = o.cats,
    before = o.before,
    after = o.after;
  const X0 = 580,
    X1 = 1690,
    Y0 = 340,
    RH = 74;
  const max = Math.max(...before, ...after);
  const wid = (v) => ((X1 - X0) * v) / max;
  const uid = s.uid;
  dHead(s, o.title, o.sub);
  dText(s.svg, o.left || '', X0 - 24, 262, {
    family: 'Archivo',
    size: 26,
    weight: 700,
    anchor: 'end',
    fill: MUTE,
  });
  dText(s.svg, o.right || '', X1 + 24, 262, {
    family: 'Archivo',
    size: 26,
    weight: 700,
    anchor: 'end',
    fill: INK,
  });
  const defs = svg('defs', s.svg);
  const ca = svg('clipPath', defs, { id: 'dclipA' + uid });
  const ra = svg('rect', ca, { x: -800, y: -800, width: 3000, height: 3000 });
  const cb = svg('clipPath', defs, { id: 'dclipB' + uid });
  const rb = svg('rect', cb, { x: -800, y: -800, width: 3000, height: 3000 });
  const gA = svg('g', s.svg, { 'clip-path': `url(#dclipA${uid})` });
  const gB = svg('g', s.svg, { 'clip-path': `url(#dclipB${uid})` });
  cats.forEach((c, i) => {
    const y = Y0 + i * RH;
    const mk = (g, v, fill, op) => {
      const rect = svg('rect', g, { x: X0, y: y - 13, width: wid(v), height: 26, rx: 4, fill: fill });
      sa(rect, 'opacity', op);
      const val = dText(g, v + (o.unit || ''), X0 + wid(v) + 16, y + 9, {
        size: 24,
        weight: 700,
        fill: fill,
      });
      sa(val, 'opacity', op);
      return rect;
    };
    mk(gA, before[i], 'rgba(11,15,20,0.32)', 1);
    mk(gB, after[i], INK, 1);
    dText(gA, c, X0 - 24, y + 9, {
      family: 'Archivo',
      size: 24,
      weight: 600,
      anchor: 'end',
      fill: 'rgba(11,15,20,0.32)',
    });
    dText(gB, c, X0 - 24, y + 9, {
      family: 'Archivo',
      size: 24,
      weight: 600,
      anchor: 'end',
      fill: MUTE,
    });
  });
  const div = svg('line', s.svg, {
    x1: X1,
    y1: 250,
    x2: X1,
    y2: 860,
    stroke: ACC,
    'stroke-width': 5,
  });
  const knob = svg('circle', s.svg, { cx: X1, cy: 555, r: 26, fill: ACC });
  const grip = svg('g', s.svg);
  dText(grip, '◀', X1 - 12, 563, { size: 18, anchor: 'middle', fill: INK, weight: 700 });
  dText(grip, '▶', X1 + 12, 563, { size: 18, anchor: 'middle', fill: INK, weight: 700 });
  return {
    update(t) {
      const lt = t - s.t0;
      const fast = tw(lt, 0.35, 0.95, E.outExpo);
      const slow = tw(lt, 0.95, 2.15, E.inOutCubic);
      const u = lt < 0.35 ? 0 : lt < 0.95 ? fast * 0.45 : lerp(0.45, 1, slow);
      const x = X1 - (X1 - X0) * u;
      sa(ra, 'x', '-800');
      sa(ra, 'width', (x + 800).toFixed(1));
      sa(rb, 'x', x.toFixed(1));
      sa(rb, 'width', '3000');
      sa(div, 'x1', x.toFixed(1));
      sa(div, 'x2', x.toFixed(1));
      sa(knob, 'cx', x.toFixed(1));
      sa(grip, 'transform', `translate(${(x - X1).toFixed(1)} 0)`);
    },
  };
}

// ---------- 7. grouped bars: two periods side by side, one category jumps ----------
function dGroupedBars(s, o) {
  const cats = o.cats,
    n = cats.length,
    X0 = 380,
    X1 = 1700,
    Y0 = 880,
    TOP = 330,
    CW = (X1 - X0) / n,
    BW = Math.min(74, (CW - 90) / 2);
  const max = Math.max(...cats.map((c) => Math.max(c[1], c[2])));
  const hOf = (v) => (v / max) * (Y0 - TOP);
  const jump = cats.reduce((b, c, i) => (c[2] - c[1] > cats[b][2] - cats[b][1] ? i : b), 0);
  dHead(s, o.title, o.sub);
  svg('rect', s.svg, { x: 132, y: 262, width: 22, height: 22, rx: 4, fill: 'rgba(11,15,20,0.3)' });
  dText(s.svg, o.left || '上期', 168, 281, { size: 24, fill: MUTE });
  svg('rect', s.svg, { x: 320, y: 262, width: 22, height: 22, rx: 4, fill: INK });
  dText(s.svg, o.right || '本期', 356, 281, { size: 24, fill: INK });
  dLine(s.svg, X0 - 40, Y0, X1, Y0, { stroke: 'rgba(11,15,20,0.35)', width: 2 });
  const cols = cats.map((c, i) => {
    const cx = X0 + i * CW + CW / 2;
    const a = svg('rect', s.svg, {
      x: cx - BW - 6,
      y: Y0,
      width: BW,
      height: 0,
      rx: 5,
      fill: 'rgba(11,15,20,0.3)',
    });
    const b = svg('rect', s.svg, { x: cx + 6, y: Y0, width: BW, height: 0, rx: 5, fill: INK });
    const va = dText(s.svg, '', cx - BW / 2 - 6, Y0, { size: 22, weight: 700, anchor: 'middle', fill: MUTE });
    const vb = dText(s.svg, '', cx + BW / 2 + 6, Y0, { size: 22, weight: 700, anchor: 'middle', fill: INK });
    dText(s.svg, c[0], cx, Y0 + 46, { family: 'Archivo', size: 24, weight: 600, anchor: 'middle', fill: MUTE });
    return { c, cx, a, b, va, vb };
  });
  const delta = dText(s.svg, '', 0, 0, { family: 'Archivo', size: 34, weight: 800, anchor: 'middle', fill: ACC });
  return {
    update(t) {
      const lt = t - s.t0;
      cols.forEach((it, i) => {
        const pa = tw(lt, 0.12 + i * 0.07, 0.62 + i * 0.07, E.outCubic);
        const pb = tw(lt, 0.62 + i * 0.07, 1.2 + i * 0.07, E.outCubic);
        const ha = hOf(it.c[1]) * pa,
          hb = hOf(it.c[2]) * pb;
        sa(it.a, 'y', (Y0 - ha).toFixed(1));
        sa(it.a, 'height', ha.toFixed(1));
        sa(it.b, 'y', (Y0 - hb).toFixed(1));
        sa(it.b, 'height', hb.toFixed(1));
        sa(it.va, 'y', (Y0 - ha - 14).toFixed(1));
        sa(it.va, 'opacity', pa.toFixed(3));
        it.va.textContent = it.c[1] + (o.unit || '');
        sa(it.vb, 'y', (Y0 - hb - 14).toFixed(1));
        sa(it.vb, 'opacity', pb.toFixed(3));
        it.vb.textContent = it.c[2] + (o.unit || '');
      });
      const at = tw(lt, 1.5, 1.95, E.outBack);
      const j = cols[jump];
      sa(j.b, 'fill', ACC);
      sa(j.vb, 'fill', ACC);
      sa(delta, 'x', j.cx);
      sa(delta, 'y', (Y0 - hOf(j.c[2]) - 58).toFixed(1));
      sa(delta, 'opacity', at.toFixed(3));
      delta.textContent = '+' + (j.c[2] - j.c[1]) + (o.unit || '');
    },
  };
}

// ---------- 8. multi line: four series over time, the leader is one colour ----------
function dMultiLine(s, o) {
  const series = o.series,
    m = series[0][1].length,
    X0 = 460,
    X1 = 1660,
    Y0 = 850,
    TOP = 320,
    STEP = (X1 - X0) / (m - 1);
  const all = series.flatMap((sr) => sr[1]);
  const max = o.yMax || Math.max(...all) * 1.1;
  const xOf = (j) => X0 + j * STEP;
  const yOf = (v) => Y0 - (v / max) * (Y0 - TOP);
  dHead(s, o.title, o.sub);
  for (let g = 0; g <= 4; g++) {
    const y = lerp(TOP, Y0, g / 4);
    dLine(s.svg, X0, y, X1, y, { stroke: GRIDC, width: 1.5 });
  }
  (o.xLabels || []).forEach((t, j) => {
    dText(s.svg, t, xOf(j), Y0 + 40, { size: 22, anchor: 'middle', fill: MUTE });
  });
  const lead = series.reduce((b, sr, i) => (sr[1][m - 1] > series[b][1][m - 1] ? i : b), 0);
  const lines = series.map((sr, i) => {
    const ln = svg('polyline', s.svg, {
      points: '',
      fill: 'none',
      stroke: i === lead ? ACC : INK,
      'stroke-width': i === lead ? 6 : 3,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    });
    const dots = sr[1].map((v, j) =>
      svg('circle', s.svg, { cx: xOf(j), cy: yOf(v), r: 0, fill: i === lead ? ACC : INK }),
    );
    const lab = dText(s.svg, '', 0, 0, { family: 'Archivo', size: 30, weight: 800, fill: i === lead ? ACC : INK });
    const name = dText(s.svg, sr[0], 0, 0, { size: 24, weight: 700, fill: i === lead ? ACC : MUTE });
    return { sr, i, ln, dots, lab, name };
  });
  // the end labels can land on top of each other when two series end close together
  const labelY = {};
  lines
    .map((L, k) => ({ k: k, y: yOf(L.sr[1][m - 1]) }))
    .sort((a, b) => a.y - b.y)
    .reduce((prev, o) => {
      const y = Math.max(o.y, prev + 92);   // the value and the name under it need room
      labelY[o.k] = y;
      return y;
    }, -1e9);
  return {
    update(t) {
      const lt = t - s.t0;
      const p = clamp((lt - 0.25) / 2.1) * (m - 1);
      lines.forEach((L, k) => {
        const st = 0.25 + k * 0.14;
        const u = clamp((lt - st) / 1.5);
        const pp = u * (m - 1);
        const pts = [];
        const full = Math.min(m - 1, Math.floor(pp));
        for (let j = 0; j <= full; j++) pts.push(xOf(j).toFixed(1) + ',' + yOf(L.sr[1][j]).toFixed(1));
        const f = pp - full;
        if (full < m - 1 && f > 0)
          pts.push(
            xOf(full + f).toFixed(1) + ',' + yOf(lerp(L.sr[1][full], L.sr[1][full + 1], f)).toFixed(1),
          );
        sa(L.ln, 'points', pts.join(' '));
        L.dots.forEach((d, j) => {
          const on = j <= full + (f > 0 ? 1 : 0) ? tw(lt, st + (j / (m - 1)) * 1.5, st + (j / (m - 1)) * 1.5 + 0.2) : 0;
          sa(d, 'r', (7 * on).toFixed(2));
        });
        const last = L.sr[1][m - 1];
        const ly = labelY[k];
        sa(L.lab, 'x', (X1 + 26).toFixed(1));
        sa(L.lab, 'y', (ly + 10).toFixed(1));
        sa(L.lab, 'opacity', tw(lt, 2.25 + k * 0.05, 2.5 + k * 0.05).toFixed(3));
        L.lab.textContent = last + (o.unit || '');
        sa(L.name, 'x', (X1 + 26).toFixed(1));
        sa(L.name, 'y', (ly + 46).toFixed(1));
        sa(L.name, 'opacity', tw(lt, 2.25 + k * 0.05, 2.5 + k * 0.05).toFixed(3));
        L.name.textContent = L.sr[0];
      });
    },
  };
}

// ---------- 9. dumbbell: where each category started and where it ended ----------
function dDumbbell(s, o) {
  const cats = o.cats.slice().sort((a, b) => b[2] - b[1] - (a[2] - a[1]));
  const n = cats.length,
    X0 = 700,
    X1 = 1650,
    Y0 = 330,
    RH = 118;
  const max = Math.max(...cats.map((c) => Math.max(c[1], c[2])));
  const wid = (v) => (v / max) * (X1 - X0);
  const hero = 0;
  dHead(s, o.title, o.sub);
  dText(s.svg, o.left || '起点', X0, 288, { size: 24, weight: 700, fill: MUTE });
  dText(s.svg, o.right || '终点', X1, 288, { size: 24, weight: 700, anchor: 'end', fill: INK });
  const rows = cats.map((c, i) => {
    const y = Y0 + i * RH + 40;
    dLine(s.svg, X0 - 30, y, X1 + 20, y, { stroke: GRIDC, width: 1.5 });
    dText(s.svg, c[0], X0 - 60, y + 9, {
      family: 'Archivo',
      size: 26,
      weight: 600,
      anchor: 'end',
      fill: MUTE,
    });
    const bar = svg('line', s.svg, {
      x1: X0,
      y1: y,
      x2: X0,
      y2: y,
      stroke: i === hero ? ACC : 'rgba(11,15,20,0.35)',
      'stroke-width': 6,
      'stroke-linecap': 'round',
    });
    const dl = svg('circle', s.svg, { cx: X0 + wid(c[1]), cy: y, r: 0, fill: 'none', stroke: INK, 'stroke-width': 4 });
    const dr = svg('circle', s.svg, { cx: X0 + wid(c[2]), cy: y, r: 0, fill: i === hero ? ACC : INK });
    const vl = dText(s.svg, '', X0 + wid(c[1]) - 16, y - 26, { size: 24, weight: 700, anchor: 'end', fill: MUTE });
    const vr = dText(s.svg, '', X0 + wid(c[2]) + 16, y - 26, {
      size: 24,
      weight: 700,
      anchor: 'start',
      fill: i === hero ? ACC : INK,
    });
    return { c, y, bar, dl, dr, vl, vr };
  });
  return {
    update(t) {
      const lt = t - s.t0;
      rows.forEach((it, i) => {
        const s0 = 0.12 + i * 0.09,
          s1 = 0.5 + i * 0.09,
          s2 = 1.15 + i * 0.09;
        const pl = tw(lt, s0, s0 + 0.3, E.outBack);
        const pl2 = tw(lt, s1, s1 + 0.55, E.inOutCubic);
        const pr = tw(lt, s2, s2 + 0.3, E.outBack);
        const xa = X0 + wid(it.c[1]),
          xb = X0 + wid(it.c[2]);
        sa(it.dl, 'r', (11 * pl).toFixed(2));
        sa(it.bar, 'x1', xa.toFixed(1));
        sa(it.bar, 'x2', (xa + (xb - xa) * pl2).toFixed(1));
        sa(it.dr, 'cx', (xa + (xb - xa) * pr).toFixed(1));
        sa(it.dr, 'r', (13 * pr).toFixed(2));
        it.vl.textContent = it.c[1] + (o.unit || '');
        sa(it.vl, 'opacity', pl.toFixed(3));
        it.vr.textContent = it.c[2] + (o.unit || '');
        sa(it.vr, 'x', (xa + (xb - xa) * pr + 16).toFixed(1));
        sa(it.vr, 'opacity', pr.toFixed(3));
      });
    },
  };
}

// ---------- 10. diverging bars: above the line, below the line ----------
function dDiverging(s, o) {
  const cats = o.cats,
    n = cats.length,
    X0 = 380,
    X1 = 1790,
    XC = 1085,
    Y0 = 330,
    RH = 118;
  const max = Math.max(...cats.map((c) => Math.abs(c[1])));
  const wid = (v) => (Math.abs(v) / max) * (XC - X0);
  const hero = cats.reduce((b, c, i) => (c[1] > cats[b][1] ? i : b), 0);
  dHead(s, o.title, o.sub);
  dLine(s.svg, XC, Y0 - 40, XC, Y0 + n * RH, { stroke: 'rgba(11,15,20,0.4)', width: 2 });
  const rows = cats.map((c, i) => {
    const y = Y0 + i * RH + 40;
    const w = wid(c[1]);
    const rect = svg('rect', s.svg, {
      x: c[1] >= 0 ? XC : XC - w,
      y: y - 20,
      width: 0,
      height: 40,
      rx: 5,
      fill: i === hero ? ACC : INK,
    });
    const val = dText(s.svg, '', XC, y + 10, {
      size: 26,
      weight: 800,
      anchor: c[1] >= 0 ? 'start' : 'end',
      fill: i === hero ? ACC : INK,
    });
    dText(s.svg, c[0], 300, y + 10, {
      family: 'Archivo',
      size: 26,
      weight: 600,
      anchor: 'end',
      fill: MUTE,
    });
    return { c, y, rect, val, w };
  });
  return {
    update(t) {
      const lt = t - s.t0;
      rows.forEach((it, i) => {
        const p = tw(lt, 0.15 + i * 0.1, 0.75 + i * 0.1, E.outCubic);
        const w = it.w * p;
        sa(it.rect, 'width', w.toFixed(1));
        sa(it.rect, 'x', (it.c[1] >= 0 ? XC : XC - w).toFixed(1));
        const vx = it.c[1] >= 0 ? XC + w + 16 : XC - w - 16;
        sa(it.val, 'x', vx.toFixed(1));
        sa(it.val, 'opacity', p.toFixed(3));
        it.val.textContent = (it.c[1] > 0 ? '+' : '') + it.c[1] + (o.unit || '');
      });
    },
  };
}

// ---------- 11. bump chart: the ranking swaps, the lines cross ----------
function dBumpChart(s, o) {
  const items = o.items,
    m = items[0][1].length,
    X0 = 470,
    X1 = 1650,
    TOP = 340,
    RH = 104,
    STEP = (X1 - X0) / (m - 1);
  const yOf = (r) => TOP + (r - 1) * RH;
  const xOf = (j) => X0 + j * STEP;
  dHead(s, o.title, o.sub);
  const ranks = Math.max(...items.map((it) => Math.max(...it[1])));
  for (let r = 1; r <= ranks; r++) {
    dLine(s.svg, X0 - 40, yOf(r), X1 + 10, yOf(r), { stroke: GRIDC, width: 1.5 });
    dText(s.svg, String(r), X0 - 66, yOf(r) + 9, { size: 24, weight: 700, anchor: 'end', fill: MUTE });
  }
  (o.xLabels || []).forEach((t, j) => {
    dText(s.svg, t, xOf(j), TOP + ranks * RH + 52, { size: 22, anchor: 'middle', fill: MUTE });
  });
  const hero = items.reduce((b, it, i) => (it[1][m - 1] === 1 ? i : b), 0);
  const lines = items.map((it, i) => {
    const ln = svg('polyline', s.svg, {
      points: '',
      fill: 'none',
      stroke: i === hero ? ACC : INK,
      'stroke-width': i === hero ? 6 : 3,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    });
    const dot = svg('circle', s.svg, { cx: xOf(0), cy: yOf(it[1][0]), r: 0, fill: i === hero ? ACC : INK });
    const name = dText(s.svg, it[0], 0, 0, { size: 24, weight: 700, fill: i === hero ? ACC : MUTE });
    return { it, i, ln, dot, name };
  });
  return {
    update(t) {
      const lt = t - s.t0;
      const p = clamp((lt - 0.2) / 2.1) * (m - 1);
      const k = Math.min(m - 2, Math.floor(p));
      const f = E.inOutCubic(clamp(p - k));
      lines.forEach((L) => {
        const r = L.it[1];
        const pts = [];
        for (let j = 0; j <= k; j++) pts.push(xOf(j).toFixed(1) + ',' + yOf(r[j]).toFixed(1));
        pts.push(xOf(p).toFixed(1) + ',' + yOf(lerp(r[k], r[k + 1], f)).toFixed(1));
        sa(L.ln, 'points', pts.join(' '));
        sa(L.dot, 'cx', xOf(p).toFixed(1));
        sa(L.dot, 'cy', yOf(lerp(r[k], r[k + 1], f)).toFixed(1));
        sa(L.dot, 'r', (9 * tw(lt, 0.2, 0.5)).toFixed(2));
        sa(L.name, 'x', (X1 + 26).toFixed(1));
        sa(L.name, 'y', (yOf(r[m - 1]) + 9).toFixed(1));
        sa(L.name, 'opacity', tw(lt, 2.35, 2.6).toFixed(3));
        L.name.textContent = L.it[0];
      });
    },
  };
}

// ---------- 12. stacked area: what the total is made of ----------
function dStackedArea(s, o) {
  const series = o.series,
    m = series[0][1].length,
    X0 = 380,
    X1 = 1700,
    Y0 = 860,
    TOP = 320,
    STEP = (X1 - X0) / (m - 1);
  const totals = series.map((sr) => sr[1].reduce((a, b) => a + b, 0));
  const stack = [];
  for (let j = 0; j < m; j++) stack.push(series.reduce((a, sr) => a + sr[1][j], 0));
  const max = o.yMax || Math.max(...stack) * 1.12;
  const xOf = (j) => X0 + j * STEP;
  const yOf = (v) => Y0 - (v / max) * (Y0 - TOP);
  const lead = totals.reduce((b, v, i) => (v > totals[b] ? i : b), 0);
  dHead(s, o.title, o.sub);
  for (let g = 0; g <= 4; g++) {
    const y = lerp(TOP, Y0, g / 4);
    dLine(s.svg, X0, y, X1, y, { stroke: GRIDC, width: 1.5 });
  }
  (o.xLabels || []).forEach((t, j) => {
    dText(s.svg, t, xOf(j), Y0 + 42, { size: 22, anchor: 'middle', fill: MUTE });
  });
  const uid = s.uid;
  const defs = svg('defs', s.svg);
  const cp = svg('clipPath', defs, { id: 'dclipS' + uid });
  const cr = svg('rect', cp, { x: X0 - 10, y: TOP - 60, width: 0, height: Y0 - TOP + 120 });
  const g = svg('g', s.svg, { 'clip-path': 'url(#dclipS' + uid + ')' });
  const shades = ['rgba(11,15,20,0.85)', 'rgba(11,15,20,0.55)', 'rgba(11,15,20,0.34)', 'rgba(11,15,20,0.2)'];
  let cum = new Array(m).fill(0);
  const bands = series.map((sr, i) => {
    const lower = cum.slice();
    for (let j = 0; j < m; j++) cum[j] += sr[1][j];
    const upper = cum.slice();
    let d = 'M' + xOf(0).toFixed(1) + ',' + yOf(upper[0]).toFixed(1);
    for (let j = 1; j < m; j++) d += ' L' + xOf(j).toFixed(1) + ',' + yOf(upper[j]).toFixed(1);
    for (let j = m - 1; j >= 0; j--) d += ' L' + xOf(j).toFixed(1) + ',' + yOf(lower[j]).toFixed(1);
    d += ' Z';
    const path = svg('path', g, { d: d, fill: i === lead ? ACC : shades[i % shades.length], stroke: C.paper, 'stroke-width': 2 });
    return { sr, i, path, total: totals[i] };
  });
  const legend = series.map((sr, i) => {
    const x = X0 + i * 300;
    svg('rect', s.svg, {
      x: x,
      y: 268,
      width: 22,
      height: 22,
      rx: 4,
      fill: i === lead ? ACC : shades[i % shades.length],
    });
    const t = dText(s.svg, sr[0], x + 34, 287, { size: 24, fill: i === lead ? INK : MUTE, weight: 700 });
    return t;
  });
  const total = dText(s.svg, '', X1 + 26, yOf(stack[m - 1]) + 10, {
    family: 'Archivo',
    size: 34,
    weight: 800,
    fill: INK,
  });
  return {
    update(t) {
      const lt = t - s.t0;
      const u = tw(lt, 0.25, 2.2, E.inOutCubic);
      const w = (X1 - X0) * u + 10;
      sa(cr, 'width', w.toFixed(1));
      legend.forEach((l, i) => sa(l, 'opacity', tw(lt, 0.2 + i * 0.08, 0.5 + i * 0.08).toFixed(3)));
      sa(total, 'opacity', tw(lt, 2.1, 2.45).toFixed(3));
      total.textContent = Math.round(stack[m - 1] * u) + (o.unit || '');
    },
  };
}

// ---------- Data: the array itself, before and after ----------
// The second kind of comparison in this chapter: not a chart of numbers but the array they live in.
// Every clip runs one array operation - sort, filter, map, dedupe, slice, group - with the source
// array on top, the result underneath, and the elements travelling from one to the other.
const CELL_FILL = '#FFFFFF';
const CELL_LINE = 'rgba(11,15,20,0.32)';
const CELL_DIM = '#E5E9F3';

// a cell of an array: one value, one label under it
function aCell(parent, w, h, o = {}) {
  const g = svg('g', parent, {});
  const r = svg('rect', g, {
    x: 0, y: 0, width: w, height: h, rx: 12,
    fill: o.fill || CELL_FILL,
    stroke: o.stroke || CELL_LINE,
    'stroke-width': 2,
  });
  const v = svg('text', g, {
    x: w / 2, y: h / 2 + (o.sub ? 4 : 12),
    'font-family': 'Archivo', 'font-size': o.size || 36, 'font-weight': 800,
    fill: o.color || INK, 'text-anchor': 'middle',
  });
  v.textContent = String(o.value);
  const sub = svg('text', g, {
    x: w / 2, y: h - 15,
    'font-family': 'JBM', 'font-size': 18, 'font-weight': 500,
    fill: o.subColor || MUTE, 'text-anchor': 'middle',
  });
  sub.textContent = o.sub || '';
  return { g, r, v, sub };
}

// the two rows: the source array on top, the result underneath
function aBoard(s, o) {
  const X0 = 132, X1 = 1788, gap = 16;
  const n = o.items.length;
  const w = Math.floor((X1 - X0 - gap * (n - 1)) / n);
  const RA = 356, RB = 668, H = 104;
  dHead(s, o.title, o.sub);
  dText(s.svg, o.left || '原数组', X0, RA - 30, { size: 24, weight: 700, fill: MUTE });
  dText(s.svg, o.right || '结果', X0, RB - 30, { size: 24, weight: 700, fill: INK });
  const xOf = (i) => X0 + i * (w + gap);
  // the source row stays on the page as an outline, so the before and the after can be read together
  const ghosts = o.items.map((_, i) => svg('rect', s.svg, {
    x: xOf(i), y: RA, width: w, height: H, rx: 12,
    fill: 'none', stroke: 'rgba(11,15,20,0.16)', 'stroke-width': 1.5, 'stroke-dasharray': '6 8',
  }));
  return { X0, X1, gap, n, w, H, RA, RB, xOf, ghosts };
}

// a chip in the band between the two rows: the rule the operation runs under
function aChip(s, cx, cy, text, o = {}) {
  const g = svg('g', s.svg, {});
  sa(g, 'transform', 'translate(' + cx + ',' + cy + ')');
  const t = svg('text', g, {
    x: 0, y: 0,
    'font-family': o.family || 'Archivo', 'font-size': o.size || 26, 'font-weight': 700,
    fill: o.color || INK, 'text-anchor': 'middle',
  });
  t.textContent = text;
  const w = t.getComputedTextLength() + 54, h = o.h || 52;
  const r = svg('rect', g, {
    x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2,
    fill: o.bg || ACC, stroke: o.stroke || 'none', 'stroke-width': 1.5,
  });
  g.insertBefore(r, t);
  return { g, t, r };
}

// a travel path between two cells: straight, but lifted off the ground
function arcPos(x0, y0, x1, y1, u, lift) {
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const cx = mx - (dy / len) * lift, cy = my + (dx / len) * lift;
  const iu = 1 - u;
  return [
    iu * iu * x0 + 2 * iu * u * cx + u * u * x1,
    iu * iu * y0 + 2 * iu * u * cy + u * u * y1,
  ];
}

// ---------- array sort: the elements find their place ----------
function dArraySort(s, o) {
  const b = aBoard(s, o);
  const items = o.items, n = items.length;
  const order = items.map((_, i) => i).sort((p, q) => items[p][1] - items[q][1]);
  const pos = new Array(n);
  order.forEach((src, k) => { pos[src] = k; });
  const hero = order[n - 1];
  const cells = items.map((it, i) => aCell(s.svg, b.w, b.H, {
    value: it[1], sub: it[0],
    fill: i === hero ? ACC : CELL_FILL,
    stroke: i === hero ? 'rgba(11,15,20,0.28)' : CELL_LINE,
    subColor: i === hero ? 'rgba(11,15,20,0.6)' : MUTE,
  }));
  const slots = items.map((_, i) => svg('rect', s.svg, {
    x: b.xOf(i), y: b.RB, width: b.w, height: b.H, rx: 12,
    fill: 'none', stroke: 'rgba(11,15,20,0.26)', 'stroke-width': 1.5, 'stroke-dasharray': '7 9',
  }));
  const note = dText(s.svg, '', b.X0, 902, { size: 25, weight: 600, fill: MUTE });
  return {
    update(t) {
      const lt = t - s.t0;
      cells.forEach((c, i) => {
        const st = 0.95 + i * 0.08;
        const u = tw(lt, st, st + 0.9, E.inOutCubic);
        const p = arcPos(b.xOf(i), b.RA, b.xOf(pos[i]), b.RB, u, 130);
        sa(c.g, 'transform', 'translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ')');
        sa(c.g, 'opacity', tw(lt, 0.05 + i * 0.05, 0.4 + i * 0.05).toFixed(3));
      });
      slots.forEach((r) => sa(r, 'opacity', (0.6 * (1 - tw(lt, 0.95, 1.4))).toFixed(3)));
      sa(note, 'opacity', tw(lt, 2.15, 2.5).toFixed(3));
      note.textContent = n + ' 项 · 升序 · 最大值 ' + items[hero][1] + ' 归位';
    },
  };
}

// ---------- array group: the elements fall into their buckets ----------
function dArrayGroup(s, o) {
  const items = o.items, n = items.length;
  const groups = [];
  items.forEach((it) => { if (!groups.includes(it[1])) groups.push(it[1]); });
  const X0 = 132, X1 = 1788, gap = 40;
  const bw = Math.floor((X1 - X0 - gap * (groups.length - 1)) / groups.length);
  const RA = 340, RB = 596, H = 76;
  const cw = Math.floor((X1 - X0 - 16 * (n - 1)) / n);
  const xOf = (i) => X0 + i * (cw + 16);
  const TW = 244, TH = 46;   // the card it becomes once it is in its bucket
  dHead(s, o.title, o.sub);
  dText(s.svg, o.left || '原数组', X0, RA - 26, { size: 24, weight: 700, fill: MUTE });
  const counts = groups.map((g) => items.filter((it) => it[1] === g).length);
  const hero = counts.indexOf(Math.max(...counts));
  const slots = [];
  groups.forEach((g, gi) => {
    const bx = X0 + gi * (bw + gap);
    svg('rect', s.svg, {
      x: bx, y: RB, width: bw, height: 296, rx: 18,
      fill: 'rgba(11,15,20,0.045)',
      stroke: gi === hero ? ACC : 'rgba(11,15,20,0.24)',
      'stroke-width': gi === hero ? 3 : 1.5,
    });
    dText(s.svg, g, bx + 26, RB + 50, { family: 'Archivo', size: 32, weight: 800, fill: gi === hero ? INK : MUTE });
    dText(s.svg, counts[gi] + ' 项', bx + bw - 26, RB + 50, { size: 22, weight: 700, fill: MUTE, anchor: 'end' });
  });
  items.forEach((it, i) => {
    const gi = groups.indexOf(it[1]);
    const j = items.slice(0, i).filter((x) => x[1] === it[1]).length;
    const bx = X0 + gi * (bw + gap);
    slots.push({ x: bx + (bw - TW) / 2, y: RB + 92 + j * 60, w: TW, gi: gi, j: j });
  });
  items.forEach((_, i) => svg('rect', s.svg, {
    x: xOf(i), y: RA, width: cw, height: H, rx: 12,
    fill: 'none', stroke: 'rgba(11,15,20,0.16)', 'stroke-width': 1.5, 'stroke-dasharray': '6 8',
  }));
  const cells = items.map((it) => aCell(s.svg, cw, H, {
    value: it[0], sub: it[1], size: 28, fill: CELL_FILL,
  }));
  const note = dText(s.svg, '', X0, 966, { size: 25, weight: 600, fill: MUTE });
  const chip = aChip(s, 960, 496, o.ruleText || '按区域分组', {
    bg: CELL_FILL, color: INK, stroke: 'rgba(11,15,20,0.28)',
  });
  return {
    update(t) {
      const lt = t - s.t0;
      sa(chip.g, 'opacity', tw(lt, 0.45, 0.75).toFixed(3));
      cells.forEach((c, i) => {
        const st = 0.8 + i * 0.09;
        const u = tw(lt, st, st + 1.0, E.inOutCubic);
        const sl = slots[i];
        const p = arcPos(xOf(i), RA, sl.x, sl.y, u, 150);
        sa(c.g, 'transform', 'translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ')');
        sa(c.g, 'opacity', tw(lt, 0.05 + i * 0.05, 0.4 + i * 0.05).toFixed(3));
        // the group tag has said its piece once the element is in its bucket
        sa(c.sub, 'opacity', (1 - tw(lt, st + 0.55, st + 0.95)).toFixed(3));
        const ww = cw + (TW - cw) * u, hh = H + (TH - H) * u;
        sa(c.r, 'width', ww.toFixed(1));
        sa(c.r, 'height', hh.toFixed(1));
        sa(c.v, 'x', (ww / 2).toFixed(1));
        sa(c.v, 'y', (hh / 2 + 4).toFixed(1));
        sa(c.v, 'font-size', (28 - 6 * u).toFixed(1));
        sa(c.sub, 'x', (ww / 2).toFixed(1));
        sa(c.sub, 'y', (hh - 12).toFixed(1));
      });
      sa(note, 'opacity', tw(lt, 2.2, 2.55).toFixed(3));
      note.textContent = n + ' 项 · 分成 ' + groups.length + ' 组 · 最大的一组 ' + counts[hero] + ' 项';
    },
  };
}

// ---------- Data: instruments that read a number ----------
// A third kind of comparison: not a chart of numbers but the instrument that reads them.
// Every clip runs one reading - a trace that writes itself, a needle that self-tests, a tape
// that scrolls behind a fixed pointer, a list that brakes, an axis that travels.
const RING = 'rgba(11,15,20,0.16)';
const HAIR = 'rgba(11,15,20,0.10)';
const CARD = '#FFFFFF';

// a dial: d in [0,270] from the lower-left, running clockwise
const gPolar = (cx, cy, r, a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
const gArc = (cx, cy, r, d0, d1) => {
  const [x0, y0] = gPolar(cx, cy, r, 135 + d0);
  const [x1, y1] = gPolar(cx, cy, r, 135 + Math.max(d0 + 0.01, d1));
  return 'M ' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' A ' + r + ' ' + r + ' 0 ' + (d1 - d0 > 180 ? 1 : 0) + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2);
};
const pathOf = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
const fmtN = (n) => Math.round(n).toLocaleString('en-US');
// a needle falling back to its value with one visible overshoot
const settle = (u, from, to, k, damp) => {
  if (u <= 0) return from;
  if (u >= 1) return to;
  const d = damp * k;
  return to + (from - to) * Math.exp(-d * u) * Math.cos(Math.sqrt(Math.max(0.01, k * k - d * d)) * u);
};

// ---------- 13. oscilloscope: the trace writes itself, then brakes ----------
function dOscilloscope(s, o) {
  const X0 = 132, X1 = 1788, Y0 = 330, Y1 = 770;
  const HEAD = X0 + (X1 - X0) * 0.86;
  const PH = Y1 - Y0;
  dHead(s, o.title, o.sub);
  const grid = [];
  for (let i = 0; i <= 10; i++) {
    const x = X0 + ((X1 - X0) * i) / 10;
    grid.push(dLine(s.svg, x, Y0, x, Y1, { stroke: HAIR, width: 1 }));
  }
  for (let i = 0; i <= 5; i++) {
    const y = Y0 + (PH * i) / 5;
    grid.push(dLine(s.svg, X0, y, X1, y, { stroke: i === 2 ? RING : HAIR, width: i === 2 ? 1.5 : 1 }));
  }
  const SPEED = 300;
  const S0 = SPEED * 1.0, SW = 300, SC = S0 + SW * 0.5;
  const gauss = (x, c, w) => Math.exp(-Math.pow((x - c) / w, 2));
  const wave = (x) =>
    0.34 * Math.sin(x * 0.016) + 0.27 * Math.sin(x * 0.041 + 1.7) +
    0.18 * Math.sin(x * 0.0095 + 4.2) + 0.11 * Math.sin(x * 0.073 + 2.3);
  const bump = (x) => 2.2 * gauss(x, SC, 44) + 0.45 * gauss(x, SC - 100, 30) + 0.6 * gauss(x, SC + 80, 34);
  const signal = (x) => wave(x) * (1 + 0.6 * gauss(x, SC, SW * 0.45)) + bump(x);
  const MINV = 0, MAXV = 4200;
  const valOf = (x) => 1800 + signal(x) * 540;
  const yOf = (x) => Y1 - ((valOf(x) - MINV) / (MAXV - MINV)) * PH;
  const BRAKE0 = 2.05, BRAKE1 = 2.4;
  const worldAt = (t) => {
    if (t <= BRAKE0) return SPEED * t;
    const u = clamp((t - BRAKE0) / (BRAKE1 - BRAKE0));
    return SPEED * BRAKE0 + SPEED * (BRAKE1 - BRAKE0) * 0.75 * (1 - Math.pow(1 - u, 3));
  };
  const trace = svg('path', s.svg, { fill: 'none', stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  const spike = svg('path', s.svg, { fill: 'none', stroke: ACC, 'stroke-width': 4.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  const headLine = dLine(s.svg, HEAD, Y0, HEAD, Y1, { stroke: 'rgba(11,15,20,0.26)', width: 1.5 });
  const headDot = svg('circle', s.svg, { cx: HEAD, cy: Y1 - PH / 2, r: 6, fill: INK });
  const headRing = svg('circle', s.svg, { cx: HEAD, cy: Y1 - PH / 2, r: 13, fill: 'none', stroke: 'rgba(11,15,20,0.32)', 'stroke-width': 1.5 });
  const ref = dLine(s.svg, HEAD - 300, Y1 - PH / 2, HEAD, Y1 - PH / 2, { stroke: 'rgba(11,15,20,0.16)', width: 1 });
  const peakLine = dLine(s.svg, HEAD, Y1, HEAD, Y1, { stroke: ACC, width: 1.5 });
  const peakTag = dText(s.svg, '', HEAD, Y0 - 14, { size: 22, weight: 700, fill: INK, anchor: 'middle' });
  const big = dText(s.svg, '', X1, 300, { family: 'Archivo', size: 82, weight: 800, fill: INK, anchor: 'end' });
  const cap = dText(s.svg, '实时吞吐', X1, 236, { size: 22, weight: 600, fill: MUTE, anchor: 'end' });
  const unit = dText(s.svg, o.unit || ' fps', X1, 344, { size: 24, weight: 600, fill: MUTE, anchor: 'end' });
  const live = dText(s.svg, '', X0, 300, { family: 'JBM', size: 24, weight: 700, fill: MUTE });
  const liveDot = svg('circle', s.svg, { cx: X0 - 18, cy: 290, r: 6, fill: ACC });
  const r1 = dText(s.svg, '', X0, 836, { family: 'JBM', size: 22, weight: 500, fill: MUTE });
  const r2 = dText(s.svg, '', X0 + 300, 836, { family: 'JBM', size: 22, weight: 500, fill: MUTE });
  const note = dText(s.svg, '', X0, 902, { size: 25, weight: 600, fill: MUTE });
  return {
    update(t) {
      const lt = t - s.t0;
      const T = worldAt(lt);
      const pts = [], hot = [];
      for (let px = 0; px <= HEAD; px += 6) {
        const wx = T - (HEAD - px);
        const p = [px, yOf(wx)];
        pts.push(p);
        if (wx >= S0 && wx <= S0 + SW) hot.push(p);
      }
      sa(trace, 'd', pathOf(pts));
      sa(spike, 'd', hot.length > 1 ? pathOf(hot) : '');
      const on = tw(lt, 0, 0.25, E.outCubic);
      grid.forEach((g) => sa(g, 'opacity', on.toFixed(3)));
      sa(trace, 'opacity', tw(lt, 0.08, 0.3).toFixed(3));
      sa(spike, 'opacity', tw(lt, 0.08, 0.3).toFixed(3));
      const hy = yOf(T);
      sa(headDot, 'cy', hy.toFixed(1));
      sa(headRing, 'cy', hy.toFixed(1));
      sa(headLine, 'y2', hy.toFixed(1));
      sa(ref, 'y1', hy.toFixed(1));
      sa(ref, 'y2', hy.toFixed(1));
      const v = valOf(T);
      big.textContent = fmtN(v);
      const k = clamp(Math.abs(bump(T)) / 2.2);
      sa(big, 'fill', k > 0.04 ? ACC : INK);
      const paused = lt > BRAKE0;
      live.textContent = paused ? 'PAUSED' : 'LIVE';
      sa(liveDot, 'fill', paused ? 'rgba(11,15,20,0.25)' : ACC);
      sa(liveDot, 'opacity', paused ? '0.5' : (0.45 + 0.55 * (0.5 + 0.5 * Math.cos(lt * 6))).toFixed(3));
      r1.textContent = 'p99 ' + Math.round(42 + 84 * k + 2 * Math.sin(lt * 6)) + ' ms';
      r2.textContent = '错误率 ' + (0.02 + 0.12 * k).toFixed(2);
      // the event tag is pinned to the peak and travels left with the flow
      const ppx = HEAD - (T - SC);
      const show = ppx > X0 && ppx < HEAD;
      peakTag.textContent = '突发尖峰 ×2.2';
      sa(peakTag, 'x', ppx.toFixed(1));
      sa(peakTag, 'y', (yOf(SC) - 18).toFixed(1));
      sa(peakTag, 'opacity', show ? tw(lt, 1.05, 1.3).toFixed(3) : '0');
      sa(peakLine, 'x1', ppx.toFixed(1));
      sa(peakLine, 'x2', ppx.toFixed(1));
      sa(peakLine, 'y1', yOf(SC).toFixed(1));
      sa(peakLine, 'y2', Y1.toFixed(1));
      sa(peakLine, 'opacity', show ? (0.5 * tw(lt, 1.05, 1.3)).toFixed(3) : '0');
      sa(note, 'opacity', tw(lt, 2.3, 2.6).toFixed(3));
      note.textContent = '写入头匀速前进 2.0 s，随后刹停；尖峰经过时读数与副读数一起跳';
    },
  };
}

// ---------- 14. gauge needle: three dials run a self-test ----------
function dGaugeNeedle(s, o) {
  const gs = o.gauges;
  const n = gs.length;
  const X0 = 132, X1 = 1788;
  const cw = (X1 - X0) / n;
  const CY = 520, R = 168;
  dHead(s, o.title, o.sub);
  const dials = gs.map((g, i) => {
    const cx = X0 + cw * i + cw / 2;
    svg('path', s.svg, { d: gArc(cx, CY, R, 0, 270), fill: 'none', stroke: 'rgba(11,15,20,0.24)', 'stroke-width': 3 });
    for (let v = 0; v <= 100; v += 5) {
      const dd = (v / 100) * 270;
      const major = v % 25 === 0;
      const [x1, y1] = gPolar(cx, CY, R - (major ? 20 : 10), 135 + dd);
      const [x2, y2] = gPolar(cx, CY, R, 135 + dd);
      dLine(s.svg, x1, y1, x2, y2, { stroke: major ? 'rgba(11,15,20,0.5)' : 'rgba(11,15,20,0.18)', width: major ? 2.5 : 1.2 });
    }
    [[0, '0'], [50, '50'], [100, '100']].forEach(([v, lab]) => {
      const dd = (v / 100) * 270;
      const [x, y] = gPolar(cx, CY, R + 30, 135 + dd);
      dText(s.svg, lab, x, y + 8, { family: 'JBM', size: 20, weight: 500, fill: MUTE, anchor: 'middle' });
    });
    const lit = svg('path', s.svg, { d: gArc(cx, CY, R - 38, 0, 0.01), fill: 'none', stroke: ACC, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0 });
    const needle = dLine(s.svg, cx, CY, cx, CY - R + 40, { stroke: INK, width: 4, opacity: 0 });
    const hub = svg('circle', s.svg, { cx: cx, cy: CY, r: 11, fill: INK, opacity: 0 });
    dText(s.svg, g[0], cx, CY - R - 76, { family: 'Archivo', size: 30, weight: 700, fill: MUTE, anchor: 'middle' });
    const val = dText(s.svg, '', cx, CY + R + 96, { family: 'Archivo', size: 66, weight: 800, fill: INK, anchor: 'middle', opacity: 0 });
    const unit = dText(s.svg, o.unit || '%', cx + 54, CY + R + 96, { size: 24, weight: 600, fill: MUTE, opacity: 0 });
    return { cx: cx, v: g[1], lit: lit, needle: needle, hub: hub, val: val, unit: unit };
  });
  const best = gs.reduce((b, g, i) => (g[1] > gs[b][1] ? i : b), 0);
  const note = dText(s.svg, '', X0, 902, { size: 25, weight: 600, fill: MUTE });
  return {
    update(t) {
      const lt = t - s.t0;
      dials.forEach((g, i) => {
        const ig = 0.3 + i * 0.12;
        const target = (g.v / 100) * 270;
        let d;
        if (lt < ig + 0.45) d = 270 * tw(lt, ig, ig + 0.45, E.outCubic);
        else d = settle(tw(lt, ig + 0.45, ig + 1.2), 270, target, 14, 0.42);
        const a = 135 + d;
        const [nx, ny] = gPolar(g.cx, CY, R - 38, a);
        sa(g.needle, 'x2', nx.toFixed(1));
        sa(g.needle, 'y2', ny.toFixed(1));
        sa(g.needle, 'opacity', tw(lt, ig - 0.05, ig + 0.1).toFixed(3));
        sa(g.hub, 'opacity', tw(lt, ig - 0.05, ig + 0.1).toFixed(3));
        sa(g.lit, 'd', gArc(g.cx, CY, R - 38, 0, d));
        const litK = tw(lt, ig, ig + 0.2) * (1 - tw(lt, ig + 1.2, ig + 1.6) * 0.85);
        sa(g.lit, 'opacity', litK.toFixed(3));
        const pop = tw(lt, ig + 1.2, ig + 1.55, E.outBack);
        g.val.textContent = g.v;
        sa(g.val, 'opacity', pop > 0 ? clamp(pop).toFixed(3) : '0');
        sa(g.val, 'font-size', (66 * (1 + 0.3 * (1 - clamp(pop)))).toFixed(1));
        sa(g.unit, 'opacity', pop > 0 ? clamp(pop).toFixed(3) : '0');
        sa(g.val, 'fill', i === best && lt > ig + 1.6 ? ACC : INK);
      });
      sa(note, 'opacity', tw(lt, 2.3, 2.6).toFixed(3));
      note.textContent = '点火后指针依次甩满全弧，再各自弹回真实值（落过头再回摆一次）';
    },
  };
}

// ---------- 15. gauge tape: the world moves, the pointer does not ----------
function dGaugeTape(s, o) {
  const X0 = 132;
  const TX = 980, TW = 740;
  const CY = 560, UNIT = 4;
  const OLD = o.oldLimit, NEWP = o.newLimit;
  dHead(s, o.title, o.sub);
  svg('rect', s.svg, { x: TX, y: 0, width: TW, height: 1080, fill: 'rgba(11,15,20,0.045)', stroke: 'rgba(11,15,20,0.12)', 'stroke-width': 1.5 });
  dLine(s.svg, TX, 0, TX, 1080, { stroke: 'rgba(11,15,20,0.28)', width: 2 });
  dLine(s.svg, TX + TW, 0, TX + TW, 1080, { stroke: 'rgba(11,15,20,0.28)', width: 2 });
  const tickG = svg('g', s.svg, {});
  const oldLine = dLine(s.svg, TX, CY - (OLD - 100) * UNIT, TX + TW, CY - (OLD - 100) * UNIT, { stroke: 'rgba(11,15,20,0.35)', width: 1.5 });
  const oldTag = dText(s.svg, '旧上限 ' + OLD + 'k', TX - 20, CY - (OLD - 100) * UNIT - 14, { size: 22, weight: 700, fill: MUTE, anchor: 'end' });
  const newMark = svg('path', s.svg, { d: '', fill: ACC, opacity: 0 });
  const newTag = dText(s.svg, '新上限 ' + NEWP + 'k', TX + TW - 142, CY, { size: 22, weight: 700, fill: INK, anchor: 'end', opacity: 0 });
  // the readout window, pinned to the middle of the frame
  const WX = 320, WW = 600, WH = 210;
  svg('rect', s.svg, { x: WX, y: CY - WH / 2, width: WW, height: WH, rx: 16, fill: CARD, stroke: 'rgba(11,15,20,0.24)', 'stroke-width': 2.5 });
  const big = dText(s.svg, '', WX + WW - 40, CY + 34, { family: 'Archivo', size: 104, weight: 800, fill: INK, anchor: 'end' });
  const unit = dText(s.svg, 'k frames / hour', WX + 40, CY + 22, { family: 'JBM', size: 22, weight: 500, fill: MUTE });
  const ptr = dLine(s.svg, WX + WW, CY, TX + TW, CY, { stroke: INK, width: 3 });
  const ptrTip = svg('path', s.svg, { d: 'M ' + (WX + WW) + ' ' + (CY - 9) + ' L ' + (WX + WW - 14) + ' ' + CY + ' L ' + (WX + WW) + ' ' + (CY + 9) + ' Z', fill: INK });
  const note = dText(s.svg, '', X0, 902, { size: 25, weight: 600, fill: MUTE });
  // the value over time
  const valAt = (t) => {
    if (t <= 0.25) return 60;
    if (t <= 1.15) return 60 + (122 - 60) * tw(t, 0.25, 1.15, E.inOutCubic);
    if (t <= 1.35) return 122;
    if (t <= 1.45) return 122 - 5 * tw(t, 1.35, 1.45, E.inOutCubic);
    if (t <= 2.15) return 117 + (444 - 117) * (1 - Math.pow(1 - tw(t, 1.45, 2.15), 3.2));
    if (t <= 2.55) return settle(tw(t, 2.15, 2.55), 444, NEWP, 16, 0.38);
    return NEWP;
  };
  return {
    update(t) {
      const lt = t - s.t0;
      const v = valAt(lt);
      big.textContent = fmtN(v);
      // the tape: ticks scroll behind the fixed pointer
      const lo = Math.floor((v - 320) / 10) * 10;
      const hi = v + 220;
      let y = 0, x = 0, n = 0;
      const kids = tickG.childNodes;
      for (let V = lo; V <= hi; V += 10, n++) {
        const yy = CY - (V - v) * UNIT;
        const major = V % 50 === 0;
        if (!kids[n]) {
          const g = svg('g', tickG, {});
          svg('line', g, { x1: TX + TW, y1: 0, x2: TX + TW, y2: 0, stroke: major ? 'rgba(11,15,20,0.5)' : 'rgba(11,15,20,0.2)', 'stroke-width': major ? 2.5 : 1.2 });
          svg('text', g, { x: TX + TW - 170, y: 0, 'font-family': 'JBM', 'font-size': 22, 'font-weight': 500, fill: MUTE, 'text-anchor': 'end' });
        }
        const g = kids[n];
        const ln = g.childNodes[0], tx = g.childNodes[1];
        sa(ln, 'x1', TX + TW);
        sa(ln, 'x2', TX + TW - (major ? 150 : 70));
        sa(ln, 'y1', yy.toFixed(1));
        sa(ln, 'y2', yy.toFixed(1));
        sa(tx, 'y', (yy + 8).toFixed(1));
        if (major) tx.textContent = String(V);
        else tx.textContent = '';
        x = TX + TW; y = yy;
      }
      for (let i = n; i < kids.length; i++) sa(kids[i], 'opacity', '0');
      for (let i = 0; i < n; i++) sa(kids[i], 'opacity', '1');
      // the old limit breaks when the upgrade takes effect
      const brk = lt > 1.35;
      sa(oldLine, 'opacity', (1 - tw(lt, 1.35, 1.55)).toFixed(3));
      sa(oldTag, 'opacity', (1 - tw(lt, 1.35, 1.55)).toFixed(3));
      // the new limit marker drops into the pointer
      const ny = CY - (NEWP - v) * UNIT;
      const mk = tw(lt, 2.5, 2.8, E.outBack);
      newMark.setAttribute('d', 'M ' + (TX + TW - 132) + ' ' + (ny - 17) + ' L ' + (TX + TW - 80) + ' ' + ny + ' L ' + (TX + TW - 132) + ' ' + (ny + 17) + ' Z');
      sa(newMark, 'opacity', clamp(mk).toFixed(3));
      sa(newTag, 'x', (TX + TW - 142).toFixed(1));
      sa(newTag, 'y', (ny - 34).toFixed(1));
      sa(newTag, 'opacity', clamp(mk).toFixed(3));
      sa(note, 'opacity', tw(lt, 2.6, 2.9).toFixed(3));
      note.textContent = OLD + 'k → ' + NEWP + 'k · 冲刺越限后弹簧刹车，读数停在真实上限';
    },
  };
}

function clRows(s, rows, X0, X1, H) {
  return rows.map((r) => {
    const g = svg('g', s.svg, {});
    const rect = svg('rect', g, { x: X0, y: 0, width: X1 - X0, height: H, rx: 14, fill: CARD, stroke: 'rgba(11,15,20,0.2)', 'stroke-width': 1.5 });
    svg('rect', g, { x: X0 + 24, y: (H - 38) / 2, width: 104, height: 38, rx: 10, fill: 'rgba(11,15,20,0.06)' });
    const chip = svg('text', g, { x: X0 + 76, y: (H - 38) / 2 + 26, 'font-family': 'JBM', 'font-size': 20, 'font-weight': 600, fill: INK, 'text-anchor': 'middle' });
    chip.textContent = r[0];
    const title = svg('text', g, { x: X0 + 152, y: H / 2 + 11, 'font-family': 'Archivo', 'font-size': 30, 'font-weight': 700, fill: INK });
    title.textContent = r[1];
    const date = svg('text', g, { x: X1 - 28, y: H / 2 + 9, 'font-family': 'JBM', 'font-size': 21, 'font-weight': 500, fill: MUTE, 'text-anchor': 'end' });
    date.textContent = r[2];
    return { g: g, rect: rect, chip: chip, title: title, date: date };
  });
}

// ---------- 17. timeline travel: the camera walks the axis ----------
function dTimelineTravel(s, o) {
  const ticks = o.ticks;
  const AX = 700, GAP = 560, FIRST = 960;
  dHead(s, o.title, o.sub);
  // the camera travels segment by segment: it slows down at every tick, so the card that is
  // being read is sharp, and it whips through the gap between two ticks
  const SEGS = ticks.length - 1, SEG_T = 1.9 / SEGS;
  const camAt = (t) => {
    const u = clamp((t - 0.3) / SEG_T, 0, SEGS);
    const i = Math.min(SEGS - 1, Math.floor(u));
    const f = u - i;
    const e = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
    return (i + e) * GAP;
  };
  const axis = dLine(s.svg, 132, AX, 1788, AX, { stroke: 'rgba(11,15,20,0.3)', width: 3 });
  const far = [];
  for (let i = 0; i < ticks.length; i++) {
    far.push(dText(s.svg, ticks[i][1], FIRST + GAP * i + GAP / 2, AX - 60, { family: 'Archivo', size: 170, weight: 800, fill: 'rgba(11,15,20,0.075)', anchor: 'middle' }));
  }
  const cards = ticks.map((tk, i) => {
    const wx = FIRST + GAP * i;
    const g = svg('g', s.svg, {});
    const rect = svg('rect', g, { x: -230, y: -300, width: 460, height: 230, rx: 16, fill: CARD, stroke: i === ticks.length - 1 ? ACC : 'rgba(11,15,20,0.2)', 'stroke-width': i === ticks.length - 1 ? 3 : 1.5 });
    const chip = svg('rect', g, { x: -206, y: -276, width: 120, height: 40, rx: 10, fill: i === ticks.length - 1 ? ACC : 'rgba(11,15,20,0.06)' });
    const chipT = svg('text', g, { x: -146, y: -248, 'font-family': 'JBM', 'font-size': 21, 'font-weight': 700, fill: i === ticks.length - 1 ? INK : INK, 'text-anchor': 'middle' });
    chipT.textContent = tk[0];
    const year = svg('text', g, { x: 206, y: -248, 'font-family': 'JBM', 'font-size': 21, 'font-weight': 500, fill: MUTE, 'text-anchor': 'end' });
    year.textContent = tk[1];
    const title = svg('text', g, { x: -206, y: -170, 'font-family': 'Archivo', 'font-size': 40, 'font-weight': 800, fill: INK });
    title.textContent = tk[2];
    const desc = svg('text', g, { x: -206, y: -118, 'font-family': 'JBM', 'font-size': 21, 'font-weight': 500, fill: MUTE });
    desc.textContent = tk[3];
    const node = svg('circle', g, { cx: 0, cy: 0, r: 9, fill: i === ticks.length - 1 ? ACC : INK });
    const vlabel = svg('text', g, { x: 0, y: 48, 'font-family': 'JBM', 'font-size': 22, 'font-weight': 700, fill: i === ticks.length - 1 ? ACC : MUTE, 'text-anchor': 'middle' });
    vlabel.textContent = tk[0];
    const stem = dLine(s.svg, wx, AX, wx, AX - 60, { stroke: 'rgba(11,15,20,0.18)', width: 1.5 });
    return { g: g, wx: wx, node: node, stem: stem };
  });
  // the moment the camera passes each tick
  const popAt = ticks.map((tk, i) => {
    const wx = FIRST + GAP * i;
    if (i === 0) return 0;
    for (let t = 0.3; t <= 2.3; t += 0.005) if (camAt(t) >= wx - 1560) return t;
    return 2.3;
  });
  const note = dText(s.svg, '', 132, 902, { size: 25, weight: 600, fill: MUTE });
  return {
    update(t) {
      const lt = t - s.t0;
      const cam = camAt(lt);
      far.forEach((f, i) => {
        sa(f, 'x', (FIRST + GAP * i + GAP / 2 - cam * 0.35).toFixed(1));
        sa(f, 'opacity', (0.45 + 0.55 * tw(lt, 0.3 + i * 0.12, 0.7 + i * 0.12)).toFixed(3));
      });
      cards.forEach((c, i) => {
        const sx = c.wx - cam;
        const pop = tw(lt, popAt[i], popAt[i] + 0.35, E.outBack);
        const vis = sx > -320 && sx < 2240;
        sa(c.g, 'transform', 'translate(' + sx.toFixed(1) + ',' + AX + ')');
        sa(c.g, 'opacity', (vis ? clamp(pop) : 0).toFixed(3));
        sa(c.g, 'transform', 'translate(' + sx.toFixed(1) + ',' + (AX + 34 * (1 - clamp(pop))).toFixed(1) + ') scale(' + (0.9 + 0.1 * clamp(pop)).toFixed(4) + ')');
        sa(c.node, 'r', (9 * clamp(pop)).toFixed(1));
        sa(c.stem, 'x1', sx.toFixed(1));
        sa(c.stem, 'x2', sx.toFixed(1));
      });
      sa(note, 'opacity', tw(lt, 2.3, 2.6).toFixed(3));
      note.textContent = ticks.length + ' 个版本刻度 · 镜头一路加速掠过，最后一刻急停推近';
    },
  };
}

// ---------- 18. brake lock: the list brakes and a reticle locks on ----------
function dBrakeLock(s, o) {
  const rows = o.rows;
  const target = o.target;
  const X0 = 300, X1 = 1620, H = 80, PITCH = 104;
  const CY = 560;
  const BRAKE = 1.6;
  dHead(s, o.title, o.sub);
  const els = clRows(s, rows, X0, X1, H);
  const TOP = 300;
  const END = TOP + target * PITCH - CY;
  const scrollAt = (t) => {
    if (t <= 0.3) return 0;
    if (t <= 1.3) {
      const u = (t - 0.3) / 1.0;
      return (END - 40) * Math.pow(u, 2);
    }
    if (t <= BRAKE) {
      const u = (t - 1.3) / (BRAKE - 1.3);
      return (END - 40) + (40 + 30) * (1 - Math.pow(1 - u, 3));
    }
    return END + 30 * (1 - tw(t, BRAKE, BRAKE + 0.22));
  };
  // the four corner brackets
  const corners = [[X0, 0], [X1, 0], [X0, 1], [X1, 1]].map((p) => {
    const g = svg('g', s.svg, { opacity: 0 });
    svg('path', g, { d: 'M 0 0 L 0 62 M 0 0 L 78 0', fill: 'none', stroke: ACC, 'stroke-width': 6, 'stroke-linecap': 'round' });
    return { g: g, x: p[0], bottom: p[1] };
  });
  const tag = dText(s.svg, '', X1 + 26, CY - 40, { family: 'JBM', size: 24, weight: 700, fill: INK, opacity: 0 });
  const note = dText(s.svg, '', 132, 902, { size: 25, weight: 600, fill: MUTE });
  return {
    update(t) {
      const lt = t - s.t0;
      const off = scrollAt(lt);
      els.forEach((e, i) => {
        const y = TOP + i * PITCH - off;
        sa(e.g, 'transform', 'translate(0,' + y.toFixed(1) + ')');
        const vis = y > -H - 40 && y < 1080;
        const keep = i === target && lt > BRAKE - 0.05;
        sa(e.g, 'opacity', (!vis ? '0' : keep ? '1' : '0.34'));
      });
      const te = els[target];
      const ty = TOP + target * PITCH - off;
      sa(te.g, 'transform', 'translate(0,' + ty.toFixed(1) + ')');
      sa(te.g, 'opacity', '1');
      sa(te.rect, 'stroke', ACC);
      sa(te.rect, 'stroke-width', '2.5');
      sa(te.rect, 'fill', mixc(ACC, '#FFFFFF', 0.88));
      // the brackets arrive on the brake frame itself
      const k = tw(lt, BRAKE, BRAKE + 0.45, E.outBack);
      corners.forEach((c, i) => {
        const off2 = (1 - clamp(k)) * 260;
        const cx = c.x + (c.x < X0 + 400 ? -off2 : off2);
        const cy = ty + (c.bottom ? H - off2 : off2);
        sa(c.g, 'transform', 'translate(' + cx.toFixed(1) + ',' + cy.toFixed(1) + ')');
        sa(c.g, 'opacity', (clamp(k) * (i < 2 ? 1 : 1)).toFixed(3));
        const flip = c.bottom ? ' scale(1,-1)' : '';
        const fl = c.x < X0 + 400 ? ' scale(-1,1)' : '';
        sa(c.g, 'transform', 'translate(' + cx.toFixed(1) + ',' + cy.toFixed(1) + ')' + fl + flip);
      });
      const tk = tw(lt, BRAKE + 0.2, BRAKE + 0.5, E.outBack);
      tag.textContent = rows[target][0];
      sa(tag, 'opacity', clamp(tk).toFixed(3));
      sa(tag, 'y', (ty + 8).toFixed(1));
      sa(note, 'opacity', tw(lt, 2.3, 2.6).toFixed(3));
      note.textContent = '急刹帧与准星咬合同帧共振：列表停住的一刻，四角同时合围';
    },
  };
}
// ---------- Data: four chart types the library was missing ----------
// The chart types the chapter had no room for: a scatter with bubbles, a distribution that
// swarms, a flow of value from one column to another, and a series that morphs into stripes.
function dScatterBubble(s, o) {
  const items = o.items;
  const X0 = 300, X1 = 1720, Y0 = 300, Y1 = 790;
  dHead(s, o.title, o.sub);
  for (let i = 0; i <= 5; i++) dLine(s.svg, X0, Y0 + ((Y1 - Y0) * i) / 5, X1, Y0 + ((Y1 - Y0) * i) / 5, { stroke: 'rgba(11,15,20,0.11)', width: 1 });
  for (let i = 0; i <= 6; i++) dLine(s.svg, X0 + ((X1 - X0) * i) / 6, Y0, X0 + ((X1 - X0) * i) / 6, Y1, { stroke: 'rgba(11,15,20,0.11)', width: 1 });
  dLine(s.svg, X0, Y1, X1, Y1, { stroke: 'rgba(11,15,20,0.3)', width: 3 });
  dLine(s.svg, X0, Y0, X0, Y1, { stroke: 'rgba(11,15,20,0.3)', width: 3 });
  const xs = items.map((it) => it[1]), ys = items.map((it) => it[2]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const xOf = (v) => X0 + 60 + ((v - x0) / (x1 - x0 || 1)) * (X1 - X0 - 120);
  const yOf = (v) => Y1 - 50 - ((v - y0) / (y1 - y0 || 1)) * (Y1 - Y0 - 110);
  dText(s.svg, o.xLabel || '', X1, Y1 + 54, { size: 22, weight: 600, fill: MUTE, anchor: 'end' });
  dText(s.svg, o.yLabel || '', X0 - 24, Y0 - 24, { size: 22, weight: 600, fill: MUTE, anchor: 'start' });
  const hero = items.reduce((b, it, i) => (it[2] > items[b][2] ? i : b), 0);
  const dots = items.map((it, i) => {
    const g = svg('g', s.svg, { opacity: 0 });
    const r = 10 + it[3] * 0.55;
    const ring = svg('circle', g, { cx: 0, cy: 0, r: r + 6, fill: 'none', stroke: 'rgba(11,15,20,0.22)', 'stroke-width': 1.5 });
    const dot = svg('circle', g, { cx: 0, cy: 0, r: r, fill: i === hero ? ACC : INK, stroke: '#FFFFFF', 'stroke-width': 2 });
    const lab = dText(g, it[0], 0, -r - 18, { size: 22, weight: 700, fill: i === hero ? INK : MUTE, anchor: 'middle' });
    sa(g, 'transform', 'translate(' + xOf(it[1]).toFixed(1) + ',' + yOf(it[2]).toFixed(1) + ')');
    return { g: g, r: r, ring: ring, dot: dot, lab: lab };
  });
  const note = dText(s.svg, '', 132, 902, { size: 25, weight: 600, fill: MUTE });
  return {
    update(t) {
      const lt = t - s.t0;
      dots.forEach((d2, i) => {
        const st = 0.3 + i * 0.13;
        const u = tw(lt, st, st + 0.55, E.outBack);
        const k = clamp(u);
        sa(d2.g, 'opacity', k.toFixed(3));
        sa(d2.dot, 'r', (d2.r * (0.4 + 0.6 * k)).toFixed(2));
        sa(d2.ring, 'r', (d2.r * (0.4 + 0.6 * k) + (1 - k) * 26).toFixed(2));
        sa(d2.ring, 'opacity', (1 - k).toFixed(3));
        sa(d2.lab, 'opacity', tw(lt, st + 0.45, st + 0.8).toFixed(3));
      });
      sa(note, 'opacity', tw(lt, 2.3, 2.6).toFixed(3));
      note.textContent = items.length + ' 个样本 · 气泡大小是第三个量纲 · 最高的那一个用黄绿';
    },
  };
}

// a distribution that beeswarms: the dots dodge each other instead of overlapping
function dBeeswarm(s, o) {
  const vals = o.values;
  const X0 = 220, X1 = 1740, CY = 540;
  dHead(s, o.title, o.sub);
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const xOf = (v) => X0 + ((v - lo) / (hi - lo || 1)) * (X1 - X0);
  const R = 12;
  const placed = [];
  const order = vals.map((v, i) => ({ v: v, i: i })).sort((a, b) => a.v - b.v);
  const H = R * 2.05;
  order.forEach((p) => {
    const x = xOf(p.v);
    let off = 0;
    for (let step = 0; step < 80; step++) {
      const cand = step === 0 ? 0 : step % 2 === 1 ? Math.ceil(step / 2) * H : -Math.ceil(step / 2) * H;
      const clash = placed.some((q) => Math.abs(q.x - x) < H * 0.95 && Math.abs(q.off - cand) < H * 0.95);
      if (!clash) { off = cand; break; }
    }
    placed.push({ x: x, off: off, i: p.i });
  });
  // the mode: the densest band of the sample
  const BW = (hi - lo) / 12 || 1;
  const bins = {};
  vals.forEach((v) => { const b = Math.floor((v - lo) / BW); bins[b] = (bins[b] || 0) + 1; });
  const modeBin = Object.keys(bins).reduce((a, k) => (bins[k] > bins[a] ? k : a), Object.keys(bins)[0]);
  const inMode = (v) => Math.floor((v - lo) / BW) === Number(modeBin);
  dLine(s.svg, X0 - 40, CY + 250, X1 + 40, CY + 250, { stroke: 'rgba(11,15,20,0.3)', width: 3 });
  [lo, (lo + hi) / 2, hi].forEach((v, k) => {
    dText(s.svg, String(Math.round(v)), xOf(v), CY + 294, { family: 'JBM', size: 22, weight: 500, fill: MUTE, anchor: 'middle' });
  });
  const dots = placed.map((p) => {
    const g = svg('g', s.svg, { opacity: 0 });
    const acc = inMode(vals[p.i]);
    const c = svg('circle', g, { cx: 0, cy: 0, r: R - 1, fill: acc ? ACC : INK, stroke: '#FFFFFF', 'stroke-width': 1.5 });
    sa(g, 'transform', 'translate(' + p.x.toFixed(1) + ',' + (CY + p.off).toFixed(1) + ')');
    return { g: g, c: c, off: p.off, x: p.x };
  });
  const modeTag = dText(s.svg, '', 0, 0, { size: 22, weight: 700, fill: INK, anchor: 'middle', opacity: 0 });
  const note = dText(s.svg, '', 132, 902, { size: 25, weight: 600, fill: MUTE });
  return {
    update(t) {
      const lt = t - s.t0;
      dots.forEach((d2, i) => {
        const st = 0.25 + i * 0.035;
        const u = clamp(tw(lt, st, st + 0.5, E.outCubic));
        const fall = (1 - u) * (1 - u);
        sa(d2.g, 'opacity', clamp(tw(lt, st, st + 0.12)).toFixed(3));
        sa(d2.g, 'transform', 'translate(' + d2.x.toFixed(1) + ',' + (CY + d2.off + 300 * fall).toFixed(1) + ')');
      });
      const mx = xOf(lo + (Number(modeBin) + 0.5) * BW);
      modeTag.textContent = '最密的一段';
      sa(modeTag, 'x', mx.toFixed(1));
      sa(modeTag, 'y', (CY - 250).toFixed(1));
      sa(modeTag, 'opacity', tw(lt, 2.0, 2.3).toFixed(3));
      sa(note, 'opacity', tw(lt, 2.2, 2.5).toFixed(3));
      note.textContent = vals.length + ' 份样本 · 值相近的点自动错开叠成蜂群 · 最密的一段用黄绿';
    },
  };
}

// the flow of value from one column to another
function dSankey(s, o) {
  const src = o.sources, dst = o.sinks, links = o.links;
  const LX = 420, RX = 1500;
  dHead(s, o.title, o.sub);
  const GAPY = 26;
  const total = src.reduce((a, n) => a + n[1], 0);
  const totalD = dst.reduce((a, n) => a + n[1], 0);
  const H = 560;
  const unit = (H - GAPY * (src.length - 1)) / total;
  let y = 320;
  const srcY = src.map((n) => { const h = n[1] * unit; const o2 = { y: y, h: h, label: n[0], v: n[1] }; y += h + GAPY; return o2; });
  let y2 = 320;
  const dstY = dst.map((n) => { const h = n[1] * unit; const o2 = { y: y2, h: h, label: n[0], v: n[1] }; y2 += h + GAPY; return o2; });
  const maxLink = links.reduce((a, l) => (l[2] > links[a][2] ? a : a), 0);
  let best = 0;
  links.forEach((l, i) => { if (l[2] > links[best][2]) best = i; });
  const usedS = {}, usedD = {};
  const ribbons = links.map((l, i) => {
    const si = l[0], di = l[1];
    const sh = l[2] * unit;
    usedS[si] = (usedS[si] || 0);
    usedD[di] = (usedD[di] || 0);
    const sy = srcY[si].y + usedS[si];
    const dy = dstY[di].y + usedD[di];
    usedS[si] += sh;
    usedD[di] += sh;
    const c1 = LX + 220, c2 = RX - 220;
    const d = 'M ' + LX + ' ' + sy + ' C ' + c1 + ' ' + sy + ' ' + c2 + ' ' + dy + ' ' + RX + ' ' + (dy + sh) +
      ' L ' + RX + ' ' + dy + ' C ' + c2 + ' ' + dy + ' ' + c1 + ' ' + sy + ' ' + LX + ' ' + (sy + sh) + ' Z';
    const path = svg('path', s.svg, { d: d, fill: i === best ? ACC : INK, opacity: 0 });
    return { path: path, i: i };
  });
  const nodes = [];
  const drawNode = (x, arr, side) => {
    arr.forEach((n) => {
      const g = svg('g', s.svg, { opacity: 0 });
      svg('rect', g, { x: x - 13, y: n.y, width: 26, height: n.h, rx: 6, fill: INK });
      const lab = dText(g, n.label, side === 'l' ? x - 32 : x + 32, n.y + n.h / 2 + 9, { size: 26, weight: 700, fill: INK, anchor: side === 'l' ? 'end' : 'start' });
      const val = dText(g, String(n.v) + '%', side === 'l' ? x - 32 : x + 32, n.y + n.h / 2 + 42, { family: 'JBM', size: 21, weight: 500, fill: MUTE, anchor: side === 'l' ? 'end' : 'start' });
      nodes.push({ g: g, side: side });
    });
  };
  drawNode(LX, srcY, 'l');
  drawNode(RX, dstY, 'r');
  const note = dText(s.svg, '', 132, 902, { size: 25, weight: 600, fill: MUTE });
  return {
    update(t) {
      const lt = t - s.t0;
      ribbons.forEach((r, i) => {
        const st = 0.5 + i * 0.09;
        sa(r.path, 'opacity', (clamp(tw(lt, st, st + 0.3)) * (i === best ? 0.92 : 0.2)).toFixed(3));
      });
      nodes.forEach((n, i) => {
        const st = 0.2 + (n.side === 'l' ? 0 : i * 0.05);
        sa(n.g, 'opacity', clamp(tw(lt, st, st + 0.35)).toFixed(3));
        sa(n.g, 'transform', 'translate(' + ((1 - clamp(tw(lt, st, st + 0.35))) * (n.side === 'l' ? -60 : 60)).toFixed(1) + ',0)');
      });
      sa(note, 'opacity', tw(lt, 2.2, 2.5).toFixed(3));
      note.textContent = '三股来源流向三个去处 · 最粗的那条带子用黄绿';
    },
  };
}

// a series that turns into stripes: the dots fall to the band, then stretch
function dStripes(s, o) {
  const vals = o.values;
  const n = vals.length;
  const X0 = 132, X1 = 1788;
  const BW = (X1 - X0) / n;
  const BY = 520, BH = 300;
  const mean = vals.reduce((a, v) => a + v, 0) / n;
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const norm = (v) => (v - lo) / (hi - lo || 1);
  const hero = vals.indexOf(hi);
  dHead(s, o.title, o.sub);
  const marks = vals.map((v, i) => {
    const x = X0 + i * BW + BW / 2;
    const dot = svg('circle', s.svg, { cx: x, cy: 0, r: 8, fill: INK, opacity: 0 });
    const stripe = svg('rect', s.svg, {
      x: (X0 + i * BW + 2).toFixed(1), y: BY, width: (BW - 4).toFixed(1), height: 0,
      fill: i === hero ? ACC : INK, opacity: 0,
    });
    return { dot: dot, stripe: stripe, v: v, x: x };
  });
  const note = dText(s.svg, '', 132, 902, { size: 25, weight: 600, fill: MUTE });
  return {
    update(t) {
      const lt = t - s.t0;
      marks.forEach((m, i) => {
        const st = 0.2 + i * 0.035;
        const u = clamp(tw(lt, st, st + 0.45, E.outBack));
        const y = 700 - (m.v - mean) * 190 - 60;
        sa(m.dot, 'cy', y.toFixed(1));
        sa(m.dot, 'opacity', (u * (1 - clamp(tw(lt, 1.15 + i * 0.03, 1.5 + i * 0.03)))).toFixed(3));
        const morph = clamp(tw(lt, 1.15 + i * 0.03, 1.85 + i * 0.03, E.inOutCubic));
        const grow = Math.max(0, (morph - 0.45) / 0.55);
        const h = 26 + (BH - 26) * grow;
        sa(m.stripe, 'height', h.toFixed(1));
        sa(m.stripe, 'y', (y + 13 - h / 2 + (BY + BH / 2 - (y + 13)) * Math.min(1, morph / 0.45)).toFixed(1));
        sa(m.stripe, 'opacity', (i === hero ? clamp(morph * 1.4) : 0.16 + 0.74 * norm(m.v) * clamp(morph * 1.4)).toFixed(3));
      });
      sa(note, 'opacity', tw(lt, 2.3, 2.6).toFixed(3));
      note.textContent = n + ' 个年份 · 点先落成一条线，再一根根塌进色带拉成条纹 · 最热的那根用黄绿';
    },
  };
}

// ---------- map dots: places on a coordinate grid, and the densest patch of them ----------
// No map asset: the ground is a drawn coordinate grid (streets), and the places are dots that
// land on it one by one. The patch where they pile up is found by binning the grid, and that
// is the one thing the accent marks.
function dMapDots(s, o) {
  const pts = o.points;
  const X0 = 190, X1 = 1730, Y0 = 300, Y1 = 850;
  const gx = (v) => X0 + (v / 100) * (X1 - X0);
  const gy = (v) => Y1 - (v / 100) * (Y1 - Y0);
  dHead(s, o.title, o.sub);
  // the street grid
  const grid = [];
  for (let i = 0; i <= 20; i++) {
    const x = gx(i * 5);
    grid.push(dLine(s.svg, x, Y0, x, Y1, { stroke: 'rgba(11,15,20,0.22)', width: 1.2 }));
    const y = gy(i * 5);
    grid.push(dLine(s.svg, X0, y, X1, y, { stroke: 'rgba(11,15,20,0.22)', width: 1.2 }));
  }
  for (let i = 0; i <= 2; i++) {
    grid.push(dLine(s.svg, gx(i * 50), Y0, gx(i * 50), Y1, { stroke: 'rgba(11,15,20,0.28)', width: 3 }));
    grid.push(dLine(s.svg, X0, gy(i * 50), X1, gy(i * 50), { stroke: 'rgba(11,15,20,0.28)', width: 3 }));
  }
  // one diagonal avenue
  grid.push(dLine(s.svg, gx(4), gy(96), gx(96), gy(4), { stroke: 'rgba(11,15,20,0.2)', width: 2.5 }));
  // the densest patch: bin the grid and take the busiest cell
  const BIN = 12;
  const bins = {};
  pts.forEach((p, i) => {
    const k = Math.floor(p[0] / BIN) + '_' + Math.floor(p[1] / BIN);
    (bins[k] = bins[k] || []).push(i);
  });
  const key = Object.keys(bins).reduce((a, k) => (bins[k].length > bins[a].length ? k : a), Object.keys(bins)[0]);
  const hot = bins[key];
  let cx = 0, cy = 0;
  hot.forEach((i) => { cx += pts[i][0]; cy += pts[i][1]; });
  cx /= hot.length;
  cy /= hot.length;
  let rad = 0;
  hot.forEach((i) => { rad = Math.max(rad, Math.hypot(pts[i][0] - cx, pts[i][1] - cy)); });
  const R = (rad + 4) * ((X1 - X0) / 100) * 0.95;
  const ring = svg('circle', s.svg, { cx: gx(cx), cy: gy(cy), r: 0, fill: 'none', stroke: ACC, 'stroke-width': 3, 'stroke-dasharray': '10 9', opacity: 0 });
  const leader = dLine(s.svg, gx(cx), gy(cy), gx(cx), gy(cy), { stroke: ACC, width: 1.5, opacity: 0 });
  const tag = dText(s.svg, '最密的一片', gx(cx), gy(cy), { size: 26, weight: 700, fill: INK, anchor: 'start', opacity: 0 });
  const tagSub = dText(s.svg, '', gx(cx), gy(cy), { family: 'JBM', size: 20, weight: 500, fill: MUTE, anchor: 'start', opacity: 0 });
  // the dots, landed left to right
  const order = pts.map((p, i) => i).sort((a, b) => pts[a][0] - pts[b][0]);
  const dots = pts.map((p, i) => {
    const g = svg('g', s.svg, { opacity: 0 });
    const hotDot = hot.indexOf(i) >= 0;
    const c = svg('circle', g, { cx: 0, cy: 0, r: 9, fill: hotDot ? ACC : INK, stroke: '#FFFFFF', 'stroke-width': 1.5 });
    const ripple = svg('circle', g, { cx: 0, cy: 0, r: 9, fill: 'none', stroke: hotDot ? ACC : 'rgba(11,15,20,0.3)', 'stroke-width': 1.5, opacity: 0 });
    sa(g, 'transform', 'translate(' + gx(p[0]).toFixed(1) + ',' + gy(p[1]).toFixed(1) + ')');
    return { g: g, c: c, ripple: ripple };
  });
  // a scale bar
  const barX = 190, barY = 930, barW = (X1 - X0) * 0.12;
  dLine(s.svg, barX, barY, barX + barW, barY, { stroke: INK, width: 3 });
  dLine(s.svg, barX, barY - 8, barX, barY + 8, { stroke: INK, width: 3 });
  dLine(s.svg, barX + barW, barY - 8, barX + barW, barY + 8, { stroke: INK, width: 3 });
  dText(s.svg, o.scale || '一格 = 2 公里', barX, barY - 20, { family: 'JBM', size: 20, weight: 500, fill: MUTE });
  const note = dText(s.svg, '', 190, 1000, { size: 25, weight: 600, fill: MUTE });
  return {
    update(t) {
      const lt = t - s.t0;
      const on = tw(lt, 0, 0.3, E.outCubic);
      grid.forEach((g) => sa(g, 'opacity', on.toFixed(3)));
      order.forEach((idx, k) => {
        const st = 0.25 + k * 0.036;
        const u = clamp(tw(lt, st, st + 0.4, E.outBack));
        const d2 = dots[idx];
        sa(d2.g, 'opacity', clamp(tw(lt, st, st + 0.1)).toFixed(3));
        sa(d2.c, 'r', (9 * (0.3 + 0.7 * u)).toFixed(2));
        sa(d2.ripple, 'r', (9 + (1 - u) * 22).toFixed(2));
        sa(d2.ripple, 'opacity', ((1 - u) * 0.8).toFixed(3));
      });
      // the annotation locks onto the densest patch
      const ann = tw(lt, 1.95, 2.4, E.outBack);
      sa(ring, 'r', (R * clamp(ann)).toFixed(1));
      sa(ring, 'opacity', (clamp(ann) * 0.95).toFixed(3));
      const lx = gx(cx) + R * 0.72, ly = gy(cy) - R * 0.72;
      sa(leader, 'x1', gx(cx).toFixed(1));
      sa(leader, 'y1', gy(cy).toFixed(1));
      sa(leader, 'x2', lx.toFixed(1));
      sa(leader, 'y2', ly.toFixed(1));
      sa(leader, 'opacity', (clamp(ann) * 0.8).toFixed(3));
      tag.textContent = '最密的一片';
      sa(tag, 'x', (lx + 16).toFixed(1));
      sa(tag, 'y', (ly - 6).toFixed(1));
      sa(tag, 'opacity', clamp(ann).toFixed(3));
      tagSub.textContent = hot.length + ' 个点 · ' + Math.round(cx) + ',' + Math.round(cy);
      sa(tagSub, 'x', (lx + 16).toFixed(1));
      sa(tagSub, 'y', (ly + 26).toFixed(1));
      sa(tagSub, 'opacity', clamp(ann).toFixed(3));
      sa(note, 'opacity', tw(lt, 2.3, 2.6).toFixed(3));
      note.textContent = pts.length + ' 个地点落在坐标网格上 · 最密的一格被圈出来';
    },
  };
}

// ---------- Data: three layouts that a number drives ----------
// A dial that opens the gaps between blocks, a tree whose edges grow before their nodes, and a
// grid that collapses into the one card a query picked.
function dGapDial(s, o) {
  const n = o.blocks || 6;
  const BW = 168, BH = 132, Y = 470;
  dHead(s, o.title, o.sub);
  // the dial
  const DX = 1690, DY = 196, DR = 86;
  svg('path', s.svg, { d: gArc(DX, DY, DR, 0, 270), fill: 'none', stroke: 'rgba(11,15,20,0.26)', 'stroke-width': 3 });
  for (let v = 0; v <= 100; v += 10) {
    const dd = (v / 100) * 270;
    const major = v % 50 === 0;
    const [x1, y1] = gPolar(DX, DY, DR - (major ? 18 : 9), 135 + dd);
    const [x2, y2] = gPolar(DX, DY, DR, 135 + dd);
    dLine(s.svg, x1, y1, x2, y2, { stroke: major ? 'rgba(11,15,20,0.5)' : 'rgba(11,15,20,0.2)', width: major ? 2.5 : 1.2 });
  }
  const needle = dLine(s.svg, DX, DY, DX, DY - DR + 24, { stroke: INK, width: 4, opacity: 0 });
  const hub = svg('circle', s.svg, { cx: DX, cy: DY, r: 10, fill: INK, opacity: 0 });
  const dialVal = dText(s.svg, '', DX, DY + DR + 66, { family: 'Archivo', size: 58, weight: 800, fill: INK, anchor: 'middle', opacity: 0 });
  // the blocks
  const blocks = [];
  for (let i = 0; i < n; i++) {
    const g = svg('g', s.svg, { opacity: 0 });
    svg('rect', g, { x: 0, y: 0, width: BW, height: BH, rx: 14, fill: CARD, stroke: 'rgba(11,15,20,0.22)', 'stroke-width': 1.8 });
    const t = svg('text', g, { x: BW / 2, y: BH / 2 + 11, 'font-family': 'Archivo', 'font-size': 30, 'font-weight': 700, fill: INK, 'text-anchor': 'middle' });
    t.textContent = o.labels ? o.labels[i] : '区块 ' + (i + 1);
    blocks.push(g);
  }
  // the measured gap under the first pair
  const dim = dLine(s.svg, 0, Y + BH + 62, 0, Y + BH + 62, { stroke: ACC, width: 2.5, opacity: 0 });
  const dimA = dLine(s.svg, 0, Y + BH + 50, 0, Y + BH + 74, { stroke: ACC, width: 2.5, opacity: 0 });
  const dimB = dLine(s.svg, 0, Y + BH + 50, 0, Y + BH + 74, { stroke: ACC, width: 2.5, opacity: 0 });
  const dimVal = dText(s.svg, '', 0, Y + BH + 112, { family: 'JBM', size: 24, weight: 700, fill: INK, anchor: 'middle', opacity: 0 });
  const note = dText(s.svg, '', 250, 900, { size: 25, weight: 600, fill: MUTE });
  return {
    update(t) {
      const lt = t - s.t0;
      const p = tw(lt, 0.3, 1.5, E.inOutCubic);
      const gap = 14 + p * 74;
      const total = n * BW + (n - 1) * gap;
      let x = 250 + (1400 - total) / 2;
      blocks.forEach((g, i) => {
        const app = clamp(tw(lt, 0.25 + i * 0.05, 0.6 + i * 0.05));
        sa(g, 'transform', 'translate(' + x.toFixed(1) + ',' + Y + ')');
        sa(g, 'opacity', app.toFixed(3));
        x += BW + gap;
      });
      const dd = 135 + 270 * p;
      const [nx, ny] = gPolar(DX, DY, DR - 24, dd);
      sa(needle, 'x2', nx.toFixed(1));
      sa(needle, 'y2', ny.toFixed(1));
      sa(needle, 'opacity', clamp(tw(lt, 0.2, 0.5)).toFixed(3));
      sa(hub, 'opacity', clamp(tw(lt, 0.2, 0.5)).toFixed(3));
      dialVal.textContent = Math.round(gap) + ' px';
      sa(dialVal, 'opacity', clamp(tw(lt, 0.35, 0.7)).toFixed(3));
      // the dimension line under the first gap
      const gx0 = 250 + (1400 - total) / 2 + BW;
      const dimOn = clamp(tw(lt, 1.5, 1.9));
      sa(dim, 'x1', gx0.toFixed(1));
      sa(dim, 'x2', (gx0 + gap * dimOn).toFixed(1));
      sa(dim, 'opacity', dimOn.toFixed(3));
      sa(dimA, 'x1', gx0.toFixed(1));
      sa(dimA, 'x2', gx0.toFixed(1));
      sa(dimA, 'y1', (Y + BH + 50).toFixed(1));
      sa(dimA, 'y2', (Y + BH + 74).toFixed(1));
      sa(dimA, 'opacity', dimOn.toFixed(3));
      sa(dimB, 'x1', (gx0 + gap * dimOn).toFixed(1));
      sa(dimB, 'x2', (gx0 + gap * dimOn).toFixed(1));
      sa(dimB, 'y1', (Y + BH + 50).toFixed(1));
      sa(dimB, 'y2', (Y + BH + 74).toFixed(1));
      sa(dimB, 'opacity', dimOn.toFixed(3));
      dimVal.textContent = Math.round(gap) + ' px';
      sa(dimVal, 'x', (gx0 + gap / 2).toFixed(1));
      sa(dimVal, 'opacity', dimOn.toFixed(3));
      sa(note, 'opacity', tw(lt, 2.3, 2.6).toFixed(3));
      note.textContent = '拨盘一格，布局就动一次 · 间隙从 14 px 开到 88 px';
    },
  };
}

// a tree whose edges grow first; a node only shows up when its edge has arrived
function dDiagramCascade(s, o) {
  const nodes = o.nodes;
  const edges = o.edges;
  const X0 = 220, X1 = 1700, Y0 = 310, Y1 = 780;
  const px = (v) => X0 + (v / 100) * (X1 - X0);
  const py = (v) => Y1 - (v / 100) * (Y1 - Y0);
  dHead(s, o.title, o.sub);
  const R = 34;
  const es = edges.map((e) => {
    const a = nodes[e[0]], b = nodes[e[1]];
    const x1 = px(a[0]), y1 = py(a[1]), x2 = px(b[0]), y2 = py(b[1]);
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const sx = x1 + (dx / len) * R, sy = y1 + (dy / len) * R;
    const ex = x2 - (dx / len) * R, ey = y2 - (dy / len) * R;
    const cx = (sx + ex) / 2 + dy * 0.12, cy = (sy + ey) / 2 - dx * 0.12;
    const line = svg('path', s.svg, {
      d: 'M ' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ' C ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1),
      fill: 'none', stroke: 'rgba(11,15,20,0.45)', 'stroke-width': 2.5, opacity: 0,
    });
    return { line: line, len: len, sx: sx, sy: sy, ex: ex, ey: ey };
  });
  const ns = nodes.map((nd, i) => {
    const g = svg('g', s.svg, { opacity: 0 });
    const isLeaf = !edges.some((e) => e[0] === i);
    const c = svg('circle', g, { cx: 0, cy: 0, r: R, fill: i === nodes.length - 1 ? ACC : CARD, stroke: i === nodes.length - 1 ? 'rgba(11,15,20,0.3)' : 'rgba(11,15,20,0.4)', 'stroke-width': 2.5 });
    const lab = svg('text', g, { x: 0, y: 8, 'font-family': 'JBM', 'font-size': 22, 'font-weight': 700, fill: INK, 'text-anchor': 'middle' });
    lab.textContent = nd[2];
    const cap = svg('text', g, { x: 0, y: R + 40, 'font-family': 'JBM', 'font-size': 20, 'font-weight': 500, fill: MUTE, 'text-anchor': 'middle' });
    cap.textContent = nd[3] || '';
    sa(g, 'transform', 'translate(' + px(nd[0]).toFixed(1) + ',' + py(nd[1]).toFixed(1) + ')');
    return { g: g, c: c };
  });
  const note = dText(s.svg, '', 250, 900, { size: 25, weight: 600, fill: MUTE });
  return {
    update(t) {
      const lt = t - s.t0;
      es.forEach((e, i) => {
        const st = 0.25 + i * 0.16;
        const u = clamp(tw(lt, st, st + 0.5, E.inOutCubic));
        sa(e.line, 'opacity', '1');
        sa(e.line, 'stroke-dasharray', e.len.toFixed(1));
        sa(e.line, 'stroke-dashoffset', (e.len * (1 - u)).toFixed(1));
      });
      ns.forEach((n, i) => {
        const incoming = edges.find((e) => e[1] === i);
        const st = incoming ? 0.25 + edges.indexOf(incoming) * 0.16 + 0.45 : 0.25;
        const u = clamp(tw(lt, st, st + 0.4, E.outBack));
        sa(n.g, 'opacity', u > 0 ? clamp(u).toFixed(3) : '0');
        sa(n.c, 'r', (R * (0.4 + 0.6 * u)).toFixed(2));
      });
      sa(note, 'opacity', tw(lt, 2.3, 2.6).toFixed(3));
      note.textContent = nodes.length + ' 个节点 · 连线先长出来，节点才落位';
    },
  };
}

// a grid that collapses into the cards the query kept
function dTypeFilter(s, o) {
  const cards = o.cards;
  const query = o.query;
  const cols = o.cols || 6;
  const CW = 240, CH = 92, GAPX = 16, GAPY = 16;
  const GX = 200, GY = 356;                 // the full grid, six across
  dHead(s, o.title, o.sub);
  // the search bar
  const BX = 300, BY = 262, BW2 = 620, BH2 = 58;
  svg('rect', s.svg, { x: BX, y: BY, width: BW2, height: BH2, rx: 29, fill: CARD, stroke: 'rgba(11,15,20,0.32)', 'stroke-width': 2.5 });
  const caret = svg('rect', s.svg, { x: BX + 26, y: BY + 14, width: 4, height: 30, fill: INK });
  const typed = dText(s.svg, '', BX + 26, BY + 39, { family: 'JBM', size: 26, weight: 600, fill: INK });
  svg('circle', s.svg, { cx: BX + BW2 - 36, cy: BY + 27, r: 11, fill: 'none', stroke: 'rgba(11,15,20,0.45)', 'stroke-width': 2.5 });
  // the card, drawn twice: once where it sits in the grid, once where it lands
  const mkCard = (c) => {
    const g = svg('g', s.svg, { opacity: 0 });
    const rect = svg('rect', g, { x: 0, y: 0, width: CW, height: CH, rx: 14, fill: CARD, stroke: 'rgba(11,15,20,0.3)', 'stroke-width': 2.4 });
    const t = svg('text', g, { x: 20, y: 44, 'font-family': 'Archivo', 'font-size': 26, 'font-weight': 700, fill: INK });
    t.textContent = c[0];
    const s2 = svg('text', g, { x: 20, y: 74, 'font-family': 'JBM', 'font-size': 18, 'font-weight': 500, fill: MUTE });
    s2.textContent = c[1];
    return { g: g, rect: rect };
  };
  const hay = cards.map((c) => c[0] + c[1]);
  const finalIds = [];
  for (let i = 0; i < cards.length; i++) if (hay[i].indexOf(query) >= 0) finalIds.push(i);
  const finalCount = finalIds.length;
  // where the survivors land: one row, centred
  const RW = CW * 1.1, RGAP = 30;
  const total = finalCount * RW + (finalCount - 1) * RGAP;
  const RX = (1920 - total) / 2, RY = 520;
  const home = cards.map((c, i) => {
    const m = mkCard(c);
    m.x = GX + (i % cols) * (CW + GAPX);
    m.y = GY + Math.floor(i / cols) * (CH + GAPY);
    return m;
  });
  const dest = cards.map((c, i) => {
    const m = mkCard(c);
    const k = finalIds.indexOf(i);
    m.x = RX + k * (RW + RGAP);
    m.y = RY;
    m.hot = k >= 0;
    return m;
  });
  const note = dText(s.svg, '', 300, 900, { size: 25, weight: 600, fill: MUTE });
  const KEY_T = 0.75, KEY_STEP = 0.3;
  // scale about a card's own centre, so its text never slides
  const place = (m, sc) => {
    sa(m.g, 'transform',
      'translate(' + (m.x + CW / 2).toFixed(1) + ',' + (m.y + CH / 2).toFixed(1) + ') ' +
      'scale(' + sc.toFixed(3) + ',' + sc.toFixed(3) + ') ' +
      'translate(' + (-CW / 2).toFixed(1) + ',' + (-CH / 2).toFixed(1) + ')');
  };
  return {
    update(t) {
      const lt = t - s.t0;
      // one key every KEY_STEP seconds
      const n = Math.max(0, Math.min(query.length, Math.floor((lt - KEY_T) / KEY_STEP) + 1));
      const q = query.slice(0, n);
      typed.textContent = q;
      sa(caret, 'x', (BX + 26 + q.length * 17).toFixed(1));
      sa(caret, 'opacity', n >= query.length ? '0' : (0.4 + 0.6 * Math.abs(Math.sin(lt * 7))).toFixed(3));
      // the character that just landed, and when it landed
      const landed = n > 0 ? KEY_T + (n - 1) * KEY_STEP : -99;
      const done = n >= query.length;
      // the hand-over: the grid empties where it stands, the result appears in its place
      const swapT = done ? landed + 0.35 : 99;
      for (let i = 0; i < cards.length; i++) {
        const app = clamp(tw(lt, 0.05 + i * 0.012, 0.4 + i * 0.012));
        const has = n === 0 ? true : hay[i].indexOf(q) >= 0;
        const h = home[i], d = dest[i];
        // the grid copy
        let hop = app, hsc = 0.92 + 0.08 * app;
        if (n > 0 && !has) {
          const k = clamp(tw(lt, landed, landed + 0.4));
          hop = app * (1 - k);
          hsc = 1 - 0.14 * k;
        }
        if (d.hot && done) {
          // the survivor lifts out of the grid
          const k = clamp(tw(lt, swapT, swapT + 0.3));
          hop = app * (1 - k);
          hsc = 1 + 0.06 * k - 0.14 * k;
        }
        sa(h.g, 'opacity', hop.toFixed(3));
        place(h, hsc);
        // the result copy
        if (d.hot) {
          const k = done ? clamp(tw(lt, swapT + 0.12, swapT + 0.55, E.outBack)) : 0;
          sa(d.g, 'opacity', k.toFixed(3));
          place(d, 0.86 + 0.14 * k);
          sa(d.rect, 'stroke', ACC);
          sa(d.rect, 'stroke-width', '3');
        } else {
          sa(d.g, 'opacity', '0');
        }
      }
      sa(note, 'opacity', tw(lt, 2.4, 2.7).toFixed(3));
      note.textContent = '敲进「' + query + '」· ' + cards.length + ' 张卡片里剩下 ' + finalCount + ' 张';
    },
  };
}

// ---------- Data: six table operations ----------
// Conditional formatting paints a grid, a pivot hops its rows into columns, a column hides
// itself, isotypes count in people, a route grows along its line, and three dials keep one second.
function dCellHeatmap(s, o) {
  const cols = o.cols, rows = o.rows, vals = o.values;
  const X0 = 372, Y0 = 362, CW = 196, CH = 88, GAP = 14;
  const nC = cols.length, nR = rows.length;
  dHead(s, o.title, o.sub);
  cols.forEach((c, j) => {
    dText(s.svg, c, X0 + j * (CW + GAP) + CW / 2, Y0 - 26, { size: 22, weight: 600, anchor: 'middle', fill: MUTE });
  });
  rows.forEach((r, i) => {
    dText(s.svg, r, X0 - 28, Y0 + i * (CH + GAP) + CH / 2 + 10, { size: 25, weight: 700, anchor: 'end', fill: INK });
  });
  const flat = vals.flat();
  const vmax = Math.max.apply(null, flat), vmin = Math.min.apply(null, flat);
  let hotI = 0, hotJ = 0;
  vals.forEach((row, i) => row.forEach((v, j) => { if (v === vmax) { hotI = i; hotJ = j; } }));
  const cells = vals.map((row, i) => row.map((v, j) => {
    const g = svg('g', s.svg, { opacity: 0 });
    const rect = svg('rect', g, { x: 0, y: 0, width: CW, height: CH, rx: 10, fill: '#FFFFFF', stroke: 'rgba(11,15,20,0.34)', 'stroke-width': 2.4 });
    const t = svg('text', g, { x: CW / 2, y: CH / 2 + 11, 'font-family': 'Archivo', 'font-size': 30, 'font-weight': 700, fill: INK, 'text-anchor': 'middle' });
    t.textContent = v;
    sa(g, 'transform', 'translate(' + (X0 + j * (CW + GAP)) + ',' + (Y0 + i * (CH + GAP)) + ')');
    const norm = vmax === vmin ? 0 : (v - vmin) / (vmax - vmin);
    return { g: g, rect: rect, t: t, target: mixc('#FFFFFF', INK, norm * 0.42), hot: i === hotI && j === hotJ };
  }));
  // the scale key
  const keyY = Y0 + nR * (CH + GAP) + 26;
  dText(s.svg, '条件格式', X0 - 28, keyY + 26, { size: 21, weight: 600, anchor: 'end', fill: MUTE });
  for (let k = 0; k < 6; k++) {
    svg('rect', s.svg, { x: X0 + k * 44, y: keyY, width: 40, height: 26, rx: 5, fill: mixc('#FFFFFF', INK, (k / 5) * 0.42), stroke: 'rgba(11,15,20,0.18)', 'stroke-width': 1.5 });
  }
  dText(s.svg, '低', X0 - 6, keyY + 21, { size: 18, weight: 500, fill: MUTE });
  dText(s.svg, '高', X0 + 6 * 44 + 4, keyY + 21, { size: 18, weight: 500, fill: MUTE });
  const note = dText(s.svg, '', X0 - 28, keyY + 92, { size: 25, weight: 600, fill: MUTE });
  return {
    update(t) {
      const lt = t - s.t0;
      cells.forEach((row, i) => row.forEach((c, j) => {
        const st = 0.25 + (i + j) * 0.075;
        const f = clamp(tw(lt, st, st + 0.4));
        sa(c.g, 'opacity', clamp(tw(lt, st, st + 0.12)).toFixed(3));
        sa(c.rect, 'fill', mixc('#FFFFFF', c.target, f));
        if (c.hot) {
          const g = clamp(tw(lt, 2.35, 2.7, E.outBack));
          sa(c.rect, 'fill', mixc(c.target, ACC, clamp(g)));
          sa(c.rect, 'stroke', mixc('rgba(11,15,20,0.34)', ACC, clamp(g)));
          sa(c.rect, 'stroke-width', (2 + 1.6 * clamp(g)).toFixed(2));
        }
      }));
      sa(note, 'opacity', tw(lt, 2.5, 2.8).toFixed(3));
      note.textContent = nR + ' 行 × ' + nC + ' 列 · 值越大铺色越深 · 最高的一格用黄绿';
    },
  };
}

// a pivot table: the rows hop over and become the columns
function dPivotHop(s, o) {
  const rows = o.rows, cols = o.cols, vals = o.values;
  const X0 = 656, Y0 = 386, CW = 226, CH = 92, GAP = 14;
  const nC = cols.length, nR = rows.length;
  dHead(s, o.title, o.sub);
  // the definition chips, in one row above the table
  const defs = [['行', o.rowField || '季度'], ['列', o.colField || '区域'], ['值', o.valField || '营收']];
  const defsG = [];
  defs.forEach((d, i) => {
    const g = svg('g', s.svg, { opacity: 0 });
    svg('rect', g, { x: 0, y: 0, width: 186, height: 50, rx: 25, fill: '#FFFFFF', stroke: 'rgba(11,15,20,0.28)', 'stroke-width': 2.2 });
    const k = svg('text', g, { x: 24, y: 33, 'font-family': 'Archivo', 'font-size': 21, 'font-weight': 700, fill: MUTE });
    k.textContent = d[0];
    const v = svg('text', g, { x: 56, y: 34, 'font-family': 'JBM', 'font-size': 23, 'font-weight': 700, fill: INK });
    v.textContent = d[1];
    sa(g, 'transform', 'translate(' + (132 + i * 200) + ',' + (Y0 - 168) + ')');
    defsG.push(g);
  });
  // the column field chips land on top
  const chips = cols.map((c, j) => {
    const g = svg('g', s.svg, { opacity: 0 });
    svg('rect', g, { x: 0, y: 0, width: CW, height: 46, rx: 10, fill: '#FFFFFF', stroke: 'rgba(11,15,20,0.28)', 'stroke-width': 2 });
    const t = svg('text', g, { x: CW / 2, y: 31, 'font-family': 'JBM', 'font-size': 24, 'font-weight': 700, fill: INK, 'text-anchor': 'middle' });
    t.textContent = c;
    sa(g, 'transform', 'translate(' + (X0 + j * (CW + GAP)) + ',' + (Y0 - 58) + ')');
    return { g: g };
  });
  // the row field chips land on the left
  const rowChips = rows.map((r, i) => {
    const g = svg('g', s.svg, { opacity: 0 });
    svg('rect', g, { x: 0, y: 0, width: 150, height: CH, rx: 10, fill: '#FFFFFF', stroke: 'rgba(11,15,20,0.28)', 'stroke-width': 2 });
    const t = svg('text', g, { x: 75, y: CH / 2 + 9, 'font-family': 'JBM', 'font-size': 24, 'font-weight': 700, fill: INK, 'text-anchor': 'middle' });
    t.textContent = r;
    sa(g, 'transform', 'translate(' + (X0 - 164) + ',' + (Y0 + i * (CH + GAP)) + ')');
    return { g: g };
  });
  // the pivot cells count up
  const flat = vals.flat();
  const vmax = Math.max.apply(null, flat);
  const cells = vals.map((row, i) => row.map((v, j) => {
    const g = svg('g', s.svg, { opacity: 0 });
    const rect = svg('rect', g, { x: 0, y: 0, width: CW, height: CH, rx: 10, fill: '#FFFFFF', stroke: 'rgba(11,15,20,0.34)', 'stroke-width': 2.4 });
    const t = svg('text', g, { x: CW / 2, y: CH / 2 + 11, 'font-family': 'Archivo', 'font-size': 32, 'font-weight': 700, fill: INK, 'text-anchor': 'middle' });
    t.textContent = '0';
    sa(g, 'transform', 'translate(' + (X0 + j * (CW + GAP)) + ',' + (Y0 + i * (CH + GAP)) + ')');
    return { g: g, rect: rect, t: t, v: v, hot: v === vmax };
  }));
  const note = dText(s.svg, '', X0 - 164, Y0 + nR * (CH + GAP) + 40, { size: 25, weight: 600, fill: MUTE });
  return {
    update(t) {
      const lt = t - s.t0;
      defsG.forEach((g, i) => {
        const st = 0.15 + i * 0.16;
        const app = clamp(tw(lt, st, st + 0.3));
        sa(g, 'opacity', app.toFixed(3));
        sa(g, 'transform', 'translate(' + (132 + i * 200) + ',' + (Y0 - 168) + ') scale(' + (0.9 + 0.1 * app).toFixed(3) + ')');
      });
      chips.forEach((c, j) => {
        const st = 0.85 + j * 0.13;
        const u = clamp(tw(lt, st, st + 0.36, E.outBack));
        sa(c.g, 'opacity', clamp(tw(lt, st, st + 0.1)).toFixed(3));
        sa(c.g, 'transform', 'translate(' + (X0 + j * (CW + GAP)) + ',' + (Y0 - 58 - 26 * (1 - u)) + ') scale(' + (0.9 + 0.1 * u).toFixed(3) + ')');
      });
      rowChips.forEach((c, i) => {
        const st = 1.45 + i * 0.13;
        const u = clamp(tw(lt, st, st + 0.36, E.outBack));
        sa(c.g, 'opacity', clamp(tw(lt, st, st + 0.1)).toFixed(3));
        sa(c.g, 'transform', 'translate(' + (X0 - 164 - 26 * (1 - u)) + ',' + (Y0 + i * (CH + GAP)) + ') scale(' + (0.9 + 0.1 * u).toFixed(3) + ')');
      });
      cells.forEach((row, i) => row.forEach((c, j) => {
        const st = 1.85 + i * 0.1 + j * 0.05;
        const u = clamp(tw(lt, st, st + 0.45));
        sa(c.g, 'opacity', clamp(tw(lt, st, st + 0.1)).toFixed(3));
        c.t.textContent = Math.round(c.v * u);
        if (c.hot) {
          const g = clamp(tw(lt, st + 0.5, st + 0.8, E.outBack));
          sa(c.rect, 'fill', mixc('#FFFFFF', ACC, clamp(g)));
          sa(c.rect, 'stroke', mixc('rgba(11,15,20,0.34)', ACC, clamp(g)));
          sa(c.rect, 'stroke-width', (2 + 1.6 * clamp(g)).toFixed(2));
        }
      }));
      sa(note, 'opacity', tw(lt, 2.6, 2.9).toFixed(3));
      note.textContent = nR + ' 个' + (o.rowField || '行') + ' × ' + nC + ' 个' + (o.colField || '列') + ' · 汇总成一张透视表';
    },
  };
}

// a column hides itself: the rest of the table does not move
function dHiddenColumns(s, o) {
  const cols = o.cols, rows = o.rows, hide = o.hide || [];
  const X0 = 132, Y0 = 396, CW = 250, GAP = 16, RH = 84;
  const nC = cols.length, nR = rows.length;
  dHead(s, o.title, o.sub);
  // the field chips at the top
  const chips = cols.map((c, j) => {
    const g = svg('g', s.svg, { opacity: 0 });
    const rect = svg('rect', g, { x: 0, y: 0, width: CW, height: 54, rx: 12, fill: '#FFFFFF', stroke: 'rgba(11,15,20,0.34)', 'stroke-width': 2.4 });
    const t = svg('text', g, { x: CW / 2, y: 36, 'font-family': 'JBM', 'font-size': 24, 'font-weight': 700, fill: INK, 'text-anchor': 'middle' });
    t.textContent = c;
    sa(g, 'transform', 'translate(' + (X0 + j * (CW + GAP)) + ',' + (Y0 - 74) + ')');
    return { g: g, rect: rect, t: t, hid: hide.indexOf(j) >= 0 };
  });
  // the columns themselves, clipped so a hidden one folds away
  let uid = 0;
  const colsG = cols.map((c, j) => {
    const cid = 'hidcol' + (uid++);
    const cp = svg('clipPath', s.svg, { id: cid });
    const cr = svg('rect', cp, { x: X0 + j * (CW + GAP), y: Y0 - 6, width: CW, height: nR * (RH + GAP) + 12 });
    const g = svg('g', s.svg, { opacity: 0, 'clip-path': 'url(#' + cid + ')' });
    svg('rect', g, { x: X0 + j * (CW + GAP), y: Y0 - 6, width: CW, height: nR * (RH + GAP) + 12, fill: '#FFFFFF', stroke: 'rgba(11,15,20,0.32)', 'stroke-width': 2.4 });
    rows.forEach((r, i) => {
      const yy = Y0 + i * (RH + GAP);
      svg('rect', g, { x: X0 + j * (CW + GAP), y: yy, width: CW, height: RH, rx: 10, fill: '#FFFFFF', stroke: 'rgba(11,15,20,0.28)', 'stroke-width': 2.2 });
      const t = svg('text', g, { x: X0 + j * (CW + GAP) + CW / 2, y: yy + RH / 2 + 10, 'font-family': 'Archivo', 'font-size': 28, 'font-weight': 700, fill: INK, 'text-anchor': 'middle' });
      t.textContent = r[j];
    });
    return { g: g, clip: cr, cid: cid, hid: hide.indexOf(j) >= 0 };
  });
  // the place a hidden column used to take, marked out so the gap reads as hidden
  const ghosts = hide.map((j) => {
    const g = svg('g', s.svg, { opacity: 0 });
    svg('rect', g, {
      x: X0 + j * (CW + GAP), y: Y0 - 6, width: CW, height: nR * (RH + GAP) + 12, rx: 10,
      fill: 'none', stroke: 'rgba(11,15,20,0.28)', 'stroke-width': 2, 'stroke-dasharray': '9 9',
    });
    const t = svg('text', g, {
      x: X0 + j * (CW + GAP) + CW / 2, y: Y0 - 30, 'font-family': 'JBM', 'font-size': 22,
      'font-weight': 600, fill: MUTE, 'text-anchor': 'middle',
    });
    t.textContent = '已隐藏';
    return { g: g, j: j };
  });
  // the kept column keeps the accent: it is the one that stays
  const keep = hide.indexOf(0) >= 0 ? 1 : 0;
  const note = dText(s.svg, '', X0, Y0 + nR * (RH + GAP) + 54, { size: 25, weight: 600, fill: MUTE });
  const counter = dText(s.svg, '', X0 + nC * (CW + GAP) - 20, Y0 + nR * (RH + GAP) + 54, { size: 26, weight: 700, fill: MUTE, anchor: 'end' });
  return {
    update(t) {
      const lt = t - s.t0;
      chips.forEach((c, j) => {
        const st = 0.15 + j * 0.1;
        const app = clamp(tw(lt, st, st + 0.3));
        sa(c.g, 'opacity', app.toFixed(3));
        if (c.hid) {
          const k = clamp(tw(lt, 1.35 + hide.indexOf(j) * 0.28, 1.72 + hide.indexOf(j) * 0.28));
          sa(c.g, 'opacity', (app * (1 - k)).toFixed(3));
          sa(c.t, 'fill', mixc(INK, 'rgba(11,15,20,0.28)', k));
        }
        if (j === keep) {
          sa(c.rect, 'stroke', ACC);
          sa(c.rect, 'stroke-width', '3');
          sa(c.t, 'fill', INK);
        }
      });
      colsG.forEach((c, j) => {
        const st = 0.25 + j * 0.1;
        const app = clamp(tw(lt, st, st + 0.32));
        sa(c.g, 'opacity', app.toFixed(3));
        if (c.hid) {
          const k = clamp(tw(lt, 1.35 + hide.indexOf(j) * 0.28, 1.72 + hide.indexOf(j) * 0.28));
          const w = CW * (1 - k);
          sa(c.clip, 'width', w.toFixed(1));
          sa(c.clip, 'x', (X0 + j * (CW + GAP) + (CW - w) / 2).toFixed(1));
        }
      });
      ghosts.forEach((gh, i) => {
        const st = 1.35 + hide.indexOf(gh.j) * 0.28;
        const u = clamp(tw(lt, st, st + 0.35));
        sa(gh.g, 'opacity', (u * 0.9).toFixed(3));
      });
      const shown = nC - hide.length;
      counter.textContent = '显示 ' + shown + ' / ' + nC + ' 列';
      sa(counter, 'opacity', tw(lt, 2.1, 2.4).toFixed(3));
      sa(note, 'opacity', tw(lt, 2.3, 2.6).toFixed(3));
      note.textContent = '把 ' + hide.length + ' 列折起来 · 第一列固定不动';
    },
  };
}

// isotypes: one icon is one unit, so the count is the length of the row
function dIsotypeCount(s, o) {
  const rows = o.rows, unit = o.unit || 1000;
  const X0 = 360, Y0 = 372, STEP = 74, ICON = 52, RH = 152;
  dHead(s, o.title, o.sub);
  let best = 0;
  rows.forEach((r, i) => { if (r[1] > rows[best][1]) best = i; });
  const max = rows[best][1];
  const groups = rows.map((r, i) => {
    const g = svg('g', s.svg, { opacity: 0 });
    const lab = svg('text', g, { x: -40, y: 40, 'font-family': 'JBM', 'font-size': 27, 'font-weight': 700, fill: INK, 'text-anchor': 'end' });
    lab.textContent = r[0];
    const val = svg('text', g, { x: -40, y: 76, 'font-family': 'Archivo', 'font-size': 22, 'font-weight': 600, fill: MUTE, 'text-anchor': 'end' });
    val.textContent = (r[1] * unit).toLocaleString('en-US');
    const icons = [];
    for (let k = 0; k < r[1]; k++) {
      const ig = svg('g', g, { opacity: 0 });
      svg('circle', ig, { cx: ICON / 2, cy: 16, r: 15, fill: i === best ? ACC : INK });
      svg('path', ig, { d: 'M 4 66 A 22 22 0 0 1 48 66 Z', fill: i === best ? ACC : INK });
      sa(ig, 'transform', 'translate(' + (k * STEP) + ',0)');
      icons.push(ig);
    }
    sa(g, 'transform', 'translate(' + X0 + ',' + (Y0 + i * RH) + ')');
    return { g: g, icons: icons, i: i };
  });
  const note = dText(s.svg, '', X0, Y0 + rows.length * RH + 66, { size: 25, weight: 600, fill: MUTE });
  const unitLab = dText(s.svg, '1 个图标 = ' + unit.toLocaleString('en-US') + ' 人', X0, Y0 - 42, { size: 22, weight: 600, fill: MUTE });
  return {
    update(t) {
      const lt = t - s.t0;
      groups.forEach((gr, i) => {
        const st = 0.2 + i * 0.16;
        const app = clamp(tw(lt, st, st + 0.3));
        sa(gr.g, 'opacity', app.toFixed(3));
        gr.icons.forEach((ig, k) => {
          const s2 = st + 0.35 + k * 0.045;
          const u = clamp(tw(lt, s2, s2 + 0.26, E.outBack));
          sa(ig, 'opacity', clamp(tw(lt, s2, s2 + 0.06)).toFixed(3));
          sa(ig, 'transform', 'translate(' + (k * STEP) + ',0) scale(' + (0.3 + 0.7 * u).toFixed(3) + ')');
        });
      });
      sa(unitLab, 'opacity', tw(lt, 0.1, 0.35).toFixed(3));
      sa(note, 'opacity', tw(lt, 2.5, 2.8).toFixed(3));
      note.textContent = '一共 ' + rows.length + ' 组 · 最多的一组 ' + max + ' 个图标，用黄绿';
    },
  };
}

// a route grows along its line; the interchange is the one thing the accent marks
function dNetworkDraw(s, o) {
  const lines = o.lines;
  const X0 = 190, X1 = 1730, Y0 = 330, Y1 = 830;
  const px = (v) => X0 + (v / 100) * (X1 - X0);
  const py = (v) => Y1 - (v / 100) * (Y1 - Y0);
  dHead(s, o.title, o.sub);
  // walk a polyline and return the point at a fraction of its length
  const walk = (pts, f) => {
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(px(pts[i][0]) - px(pts[i - 1][0]), py(pts[i][1]) - py(pts[i - 1][1]));
      segs.push(l);
      total += l;
    }
    let want = total * f;
    for (let i = 0; i < segs.length; i++) {
      if (want <= segs[i] || i === segs.length - 1) {
        const u = segs[i] ? want / segs[i] : 0;
        return [px(pts[i][0]) + (px(pts[i + 1][0]) - px(pts[i][0])) * u,
                py(pts[i][1]) + (py(pts[i + 1][1]) - py(pts[i][1])) * u];
      }
      want -= segs[i];
    }
    return [px(pts[pts.length - 1][0]), py(pts[pts.length - 1][1])];
  };
  const paths = lines.map((L, i) => {
    const pts = L.pts.map((p) => [px(p[0]), py(p[1])]);
    let len = 0;
    for (let k = 1; k < pts.length; k++) len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    const path = svg('path', s.svg, { d: pathOf(pts), fill: 'none', stroke: INK, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 });
    const lab = svg('text', s.svg, { x: px(L.pts[L.pts.length - 1][0]) + 16, y: py(L.pts[L.pts.length - 1][1]) + 8, 'font-family': 'Archivo', 'font-size': 24, 'font-weight': 700, fill: MUTE, opacity: 0 });
    lab.textContent = L.name;
    return { path: path, lab: lab, len: len, i: i };
  });
  const stations = o.stations.map((st) => {
    const g = svg('g', s.svg, { opacity: 0 });
    const c = svg('circle', g, { cx: 0, cy: 0, r: st[3] ? 16 : 11, fill: st[3] ? ACC : '#FFFFFF', stroke: st[3] ? ACC : INK, 'stroke-width': st[3] ? 6 : 4 });
    const t = svg('text', g, { x: 0, y: st[3] ? -32 : 38, 'font-family': 'JBM', 'font-size': 21, 'font-weight': 600, fill: INK, 'text-anchor': 'middle' });
    t.textContent = st[2] || '';
    sa(g, 'transform', 'translate(' + px(st[0]) + ',' + py(st[1]) + ')');
    return { g: g, c: c, t: t, st: st };
  });
  // the key at the bottom: how many stations each line carries
  const legend = lines.map((L, i) => {
    const g = svg('g', s.svg, { opacity: 0 });
    svg('line', g, { x1: 0, y1: 0, x2: 46, y2: 0, stroke: INK, 'stroke-width': 6, 'stroke-linecap': 'round' });
    const t = svg('text', g, { x: 60, y: 8, 'font-family': 'Archivo', 'font-size': 24, 'font-weight': 700, fill: INK });
    t.textContent = L.name;
    const n = stations.filter((s2) => s2.st[5] === i).length;
    const t2 = svg('text', g, { x: 60, y: 38, 'font-family': 'JBM', 'font-size': 21, 'font-weight': 600, fill: MUTE });
    t2.textContent = n + ' 站';
    sa(g, 'transform', 'translate(' + (X0 + i * 300) + ',900)');
    return { g: g };
  });
  const note = dText(s.svg, '', X0, 1000, { size: 25, weight: 600, fill: MUTE });
  const stTimes = stations.map((s2) => s2.st[4]);
  return {
    update(t) {
      const lt = t - s.t0;
      paths.forEach((p, i) => {
        const st = 0.2 + i * 0.42;
        const u = clamp(tw(lt, st, st + 0.75, E.inOutCubic));
        sa(p.path, 'opacity', '1');
        sa(p.path, 'stroke-dasharray', p.len.toFixed(1));
        sa(p.path, 'stroke-dashoffset', (p.len * (1 - u)).toFixed(1));
        sa(p.lab, 'opacity', clamp(tw(lt, st + 0.6, st + 0.9)).toFixed(3));
      });
      stations.forEach((s2, i) => {
        const u = clamp(tw(lt, stTimes[i], stTimes[i] + 0.3, E.outBack));
        sa(s2.g, 'opacity', u > 0 ? clamp(u).toFixed(3) : '0');
        sa(s2.c, 'r', ((s2.st[3] ? 15 : 11) * (0.3 + 0.7 * u)).toFixed(2));
      });
      legend.forEach((l, i) => {
        const st = 1.6 + i * 0.2;
        sa(l.g, 'opacity', clamp(tw(lt, st, st + 0.35)).toFixed(3));
      });
      sa(note, 'opacity', tw(lt, 2.5, 2.8).toFixed(3));
      note.textContent = lines.length + ' 条线路依次长出来 · 换乘站用黄绿';
    },
  };
}

// three dials, three zones, one second
function dOneClock(s, o) {
  const zones = o.zones;
  const R = 148, CY = 520;
  const dials = zones.map((z, i) => {
    const cx = 960 + (i - (zones.length - 1) / 2) * 540;
    const g = svg('g', s.svg, { opacity: 0 });
    svg('circle', g, { cx: 0, cy: 0, r: R, fill: '#FFFFFF', stroke: 'rgba(11,15,20,0.3)', 'stroke-width': 2.5 });
    for (let k = 0; k < 12; k++) {
      const a = 270 + (k / 12) * 360;
      const [x1, y1] = gPolar(0, 0, R - 14, a);
      const [x2, y2] = gPolar(0, 0, R - (k % 3 === 0 ? 30 : 22), a);
      svg('line', g, { x1: x1, y1: y1, x2: x2, y2: y2, stroke: INK, 'stroke-width': k % 3 === 0 ? 4 : 2.4, 'stroke-linecap': 'round' });
    }
    const hour = svg('line', g, { x1: 0, y1: 0, x2: 0, y2: -R * 0.5, stroke: INK, 'stroke-width': 9, 'stroke-linecap': 'round' });
    const min = svg('line', g, { x1: 0, y1: 0, x2: 0, y2: -R * 0.74, stroke: INK, 'stroke-width': 6, 'stroke-linecap': 'round' });
    const sec = svg('line', g, { x1: 0, y1: 0, x2: 0, y2: -R * 0.84, stroke: ACC, 'stroke-width': 4, 'stroke-linecap': 'round' });
    svg('circle', g, { cx: 0, cy: 0, r: 9, fill: INK });
    const name = svg('text', g, { x: 0, y: R + 58, 'font-family': 'Archivo', 'font-size': 27, 'font-weight': 700, fill: INK, 'text-anchor': 'middle' });
    name.textContent = z[0];
    const time = svg('text', g, { x: 0, y: R + 96, 'font-family': 'JBM', 'font-size': 24, 'font-weight': 600, fill: MUTE, 'text-anchor': 'middle' });
    time.textContent = z[1];
    sa(g, 'transform', 'translate(' + cx + ',' + CY + ')');
    return { g: g, cx: cx, hour: hour, min: min, sec: sec, z: z };
  });
  const note = dText(s.svg, '', 190, 940, { size: 25, weight: 600, fill: MUTE });
  const one = dText(s.svg, '', 960, 300, { size: 26, weight: 700, fill: MUTE, anchor: 'middle' });
  return {
    update(t) {
      const lt = t - s.t0;
      one.textContent = '同一秒 · 同一根秒针';
      sa(one, 'opacity', tw(lt, 0.1, 0.4).toFixed(3));
      dials.forEach((d, i) => {
        const st = 0.15 + i * 0.16;
        const app = clamp(tw(lt, st, st + 0.3));
        sa(d.g, 'opacity', app.toFixed(3));
        const h0 = d.z[2] * 30 + d.z[3] * 0.5;
        const m0 = d.z[3] * 6;
        const hs = settle(tw(lt, st + 0.2, st + 0.8), 0, h0, 18, 0.55);
        const ms = settle(tw(lt, st + 0.2, st + 0.8), 0, m0, 26, 0.55);
        const [hx, hy] = gPolar(0, 0, R * 0.5, 270 + hs);
        const [mx, my] = gPolar(0, 0, R * 0.74, 270 + ms);
        sa(d.hour, 'x2', hx.toFixed(1));
        sa(d.hour, 'y2', hy.toFixed(1));
        sa(d.min, 'x2', mx.toFixed(1));
        sa(d.min, 'y2', my.toFixed(1));
        // the same second sweeps across all three dials
        const sdeg = 360 * clamp(tw(lt, 1.1, 3.4, E.lin));
        const [sx, sy] = gPolar(0, 0, R * 0.84, 270 + sdeg);
        sa(d.sec, 'x2', sx.toFixed(1));
        sa(d.sec, 'y2', sy.toFixed(1));
        sa(d.sec, 'opacity', clamp(tw(lt, 1.05, 1.2)).toFixed(3));
      });
      sa(note, 'opacity', tw(lt, 2.6, 2.9).toFixed(3));
      note.textContent = zones.length + ' 个时区 · 时针分针各自不同，秒针却指着同一处';
    },
  };
}

const DATA = {
  barRace: dBarRace,
  slopePair: dSlopePair,
  waffle: dWaffle,
  axisShock: dAxisShock,
  dotSwarm: dDotSwarm,
  sliderScrub: dSliderScrub,
  groupedBars: dGroupedBars,
  multiLine: dMultiLine,
  dumbbell: dDumbbell,
  diverging: dDiverging,
  bumpChart: dBumpChart,
  stackedArea: dStackedArea,
  arraySort: dArraySort,
  arrayGroup: dArrayGroup,
  oscilloscope: dOscilloscope,
  gaugeNeedle: dGaugeNeedle,
  gaugeTape: dGaugeTape,
  timelineTravel: dTimelineTravel,
  brakeLock: dBrakeLock,
  scatterBubble: dScatterBubble,
  beeswarm: dBeeswarm,
  sankey: dSankey,
  stripes: dStripes,
  mapDots: dMapDots,
  gapDial: dGapDial,
  diagramCascade: dDiagramCascade,
  typeFilter: dTypeFilter,
  cellHeatmap: dCellHeatmap,
  pivotHop: dPivotHop,
  hiddenColumns: dHiddenColumns,
  isotypeCount: dIsotypeCount,
  networkDraw: dNetworkDraw,
  oneClock: dOneClock,
};

// Data: a chart clip. The ground is the light ground of the palette board, the marks are the dark
// subject colour, and the accent marks exactly one thing: the leader, the rising line, the last cell.
export class Data extends Scene {
  build() {
    const f = this.f,
      o = this.o,
      r = this.root;
    this.uid = ++DATA_UID;
    // the master cuts the clips on rounded frame numbers, so a scene can start a fraction of a frame
    // after the cut. Coming in this early keeps the light ground on the first frame of every clip.
    this.pre = o.pre ?? 0.03;
    f.ground(this.t0 - this.pre, this.t1, C.paper);
    f.light(this.t0 - this.pre, this.t1);
    this.svg = svg('svg', r, {
      class: 'full abs',
      viewBox: '0 0 1920 1080',
      style: 'overflow:visible',
    });
    // the ground plate is oversized, so a camera push never shows the dark stage behind it
    svg('rect', this.svg, { x: -460, y: -460, width: 2840, height: 2000, fill: C.paper });
    const fn = DATA[o.style || 'barRace'] || DATA.barRace;
    this.d = fn(this, o);
  }
  update(t) {
    this.d.update(t);
  }
  cam(t) {
    const c = this.o.cam || {};
    const u = clamp((t - this.t0) / Math.max(0.001, this.t1 - this.t0));
    return { s: lerp(c.from ?? 1, c.to ?? 1.02, E.inOutCubic(u)), r: c.roll ?? 0 };
  }
}

// ---------- Transition: how a film ends ----------
// The outro block. One ending per card of the outro chapter: the grain that becomes the
// wordmark, the ring that shrinks into the lockup, the neon recap on a brick wall, the group
// photo, the UI that is stripped away, and the icon that turns into the brand.
// The ground is the dark stage, the type is paper white, and the accent marks exactly one
// thing in each clip: the wordmark, the tagline, the lit row, the button, the slash.
const TR_MUTE = 'rgba(246,248,254,0.44)';
const TR_LINE = 'rgba(246,248,254,0.18)';
const TR_SOFT = 'rgba(246,248,254,0.07)';
let TR_UID = 0;

const BRAND_ICON = [
  { d: 'M137.5 155.2C137.5 161.12 134.36 167.48 129.74 171.17C125.84 174.28 120.47 175.99 115.48 175.74C110.5 175.5 105.3 173.32 101.73 169.83C97.5 165.69 95.13 159.07 95.6 153.17C96.07 147.35 99.8 141.42 104.66 138.19C108.76 135.46 114.13 134.19 119.02 134.76C123.9 135.33 128.82 137.86 132.15 141.48C135.47 145.09 137.5 150.29 137.5 155.2ZM131.5 206.9C130.68 207.44 130.63 208.66 130.26 209.57C129.15 212.34 128.67 215.67 126.45 217.67C124.28 219.64 120.77 219.62 117.84 219.46C115.91 219.35 113.48 219.43 112.23 217.95C111.6 217.2 111.36 216.1 111.41 215.12C111.45 214.12 112.08 213.24 112.47 212.32C112.86 211.4 113.35 210.52 113.73 209.59C115.26 205.89 116.37 201.95 116.77 197.97C116.96 195.97 116.89 193.95 116.95 191.95C117.06 187.93 117.42 183.93 117.71 179.92C117.86 177.92 117.87 175.9 118.15 173.91C118.29 172.92 118.36 171.89 118.76 170.97C120.7 166.59 126.54 164.09 131.33 164.02C134.33 163.98 137.32 164.78 140.17 165.71C142.06 166.33 144.09 166.94 145.56 168.28C148.46 170.93 149 175.54 149.27 179.46C149.54 183.47 149.55 187.49 149.58 191.51C149.62 196.53 149.65 201.56 149.23 206.56C148.99 209.54 148.6 212.65 147.22 215.3C146.76 216.19 146.31 217.13 145.58 217.82C144.87 218.48 143.99 219.09 143.03 219.22C142.05 219.36 141 219.06 140.14 218.58C138.4 217.63 137.58 215.54 136.15 214.18C135.43 213.5 134.36 213.2 133.76 212.41C132.57 210.82 133.06 208.12 131.5 206.9ZM136.86 175.35C137.02 172.38 137.29 169.41 137.53 166.44C137.61 165.45 137.48 164.42 137.77 163.47C138.06 162.52 138.73 161.73 139.23 160.87C140.23 159.14 141.32 157.48 142.4 155.81C144.02 153.3 145.67 150.81 146.99 148.13C147.87 146.35 148.5 144.45 149.31 142.63C150.52 139.91 151.77 137.19 152.75 134.38C153.39 132.53 153.74 130.29 155.28 129.08C156.04 128.48 157.06 128.12 158.03 128.13C159.01 128.13 160.03 128.5 160.78 129.12C161.53 129.74 162.04 130.68 162.28 131.62C162.78 133.54 162.05 135.58 161.89 137.56C161.66 140.53 161.64 143.53 161.14 146.46C160.3 151.36 158.6 156.07 157.13 160.81C156.24 163.66 155.66 166.64 154.31 169.31C153.43 171.05 151.96 172.44 150.64 173.89C149.32 175.35 148.21 176.99 147.14 178.65L136.86 175.35ZM140.2 151.47C139.1 148.61 138.05 145.71 137.41 142.71C136.99 140.72 136.51 138.7 136.59 136.67C136.68 134.64 137.43 132.67 138.14 130.76C138.85 128.9 139.54 126.62 141.31 125.7C142.2 125.24 143.31 125.09 144.3 125.29C145.28 125.49 146.24 126.07 146.89 126.83C148.18 128.35 148.02 130.7 148.07 132.7C148.12 134.74 148.32 136.84 147.77 138.81C147.22 140.77 145.99 142.48 145.08 144.3C144.16 146.13 143.52 148.15 142.23 149.74C141.68 150.43 141.09 151.53 140.2 151.47Z' },
  { d: 'M36.96 252.81C49.4 244.44 62.71 237.07 76.79 231.89C96.44 224.66 117.71 220.9 138.65 220.96C160.58 221.03 182.88 225.4 203.19 233.64C211.55 237.03 219.69 241.02 227.42 245.65C231.72 248.23 235.87 251.05 240 253.89C229.74 249.78 219.28 246.09 208.62 243.17C185.41 236.8 161.14 233.5 137.07 233.55C115.01 233.59 92.79 236.34 71.37 241.68C59.67 244.59 48.21 248.48 36.96 252.81Z' },
  { d: 'M97.92 259.09C102.5 257.29 107.14 255.59 111.9 254.36C120.46 252.16 129.37 251 138.2 251.05C147.04 251.1 155.93 252.31 164.47 254.58C169.22 255.85 173.85 257.59 178.41 259.43C165.6 257.38 152.65 255.95 139.68 255.77C125.72 255.57 111.73 257.02 97.92 259.09Z' },
  { d: 'M117.72 271.57C124.12 268.76 131.21 267.02 138.19 267.09C145.18 267.15 152.23 269 158.59 271.88C145.02 270.66 131.31 270.56 117.72 271.57Z' },
  { d: 'M100.63 73.85C101.97 69.28 108.04 67.15 112.71 66.22C116.63 65.44 120.76 65.38 124.47 63.91C126.31 63.18 128.06 62.05 129.37 60.57C132.69 56.84 133.89 51.66 136.42 47.36C137.93 44.8 139.77 42.15 142.38 40.75C144.1 39.83 146.3 39.49 148.18 40.01C153.81 41.56 156.63 48.35 159.31 53.54C160.67 56.19 162.05 59 164.3 60.96C168.76 64.85 175.68 64.25 181.47 65.41C184.39 66 187.48 66.8 189.76 68.7C191.26 69.95 192.47 71.8 192.75 73.73C193.58 79.47 188.03 84.63 183.92 88.72C181.12 91.5 178.03 94.58 177.17 98.43C176.52 101.35 177.2 104.45 177.74 107.39C178.79 113.17 180.77 120.29 177.26 124.99C176.09 126.56 174.14 127.65 172.21 127.98C169.27 128.49 166.18 127.49 163.41 126.38C158.76 124.53 154.62 121.13 149.68 120.25C141.9 118.87 135.05 126.39 127.38 128.28C125.45 128.75 123.34 129.04 121.43 128.51C119.55 127.99 117.79 126.61 116.79 124.93C115.27 122.37 115.17 119.09 115.34 116.12C115.68 110.16 118.35 103.86 116.36 98.23C114.71 93.53 110.13 90.44 106.59 86.94C103.19 83.56 99.28 78.45 100.63 73.85Z' },
  { d: 'M173.16 18.93C173.97 20.84 175.21 22.57 176.59 24.12C178.66 26.43 181.13 28.55 183.98 29.78C181.13 31.01 178.66 33.13 176.59 35.44C175.21 36.99 173.97 38.72 173.16 40.63C172.37 38.71 171.11 36.99 169.72 35.45C167.65 33.14 165.2 30.99 162.34 29.78C165.2 28.57 167.65 26.42 169.72 24.11C171.11 22.57 172.37 20.85 173.16 18.93Z' },
  { d: 'M96.35 69.83C94.33 70.73 92.55 72.18 90.97 73.73C89.38 75.28 87.92 77.03 86.96 79.03C86.02 77.02 84.54 75.28 82.95 73.73C81.37 72.18 79.59 70.75 77.57 69.83C79.59 68.91 81.37 67.48 82.95 65.93C84.54 64.38 86.02 62.64 86.96 60.63C87.92 62.63 89.38 64.38 90.97 65.93C92.55 67.48 94.33 68.93 96.35 69.83Z' },
  { d: 'M215.08 115.37C210.63 117.01 206.54 120.78 204.77 125.18C202.96 120.8 198.92 116.98 194.46 115.37C198.92 113.76 202.96 109.94 204.77 105.56C206.54 109.96 210.63 113.73 215.08 115.37Z' },
];

// measure a piece of type, so the letters can be placed by hand
function tWidth(s, str, o = {}) {
  const e = svg('text', s.svg, {
    x: -4000,
    y: -4000,
    'font-family': o.family || 'Archivo',
    'font-size': o.size || 100,
    'font-weight': o.weight || 800,
    'letter-spacing': o.ls || 0,
  });
  e.textContent = str;
  let w = 0;
  try {
    w = e.getComputedTextLength();
  } catch (err) {
    w = 0;
  }
  e.remove();
  if (!w) w = str.length * (o.size || 100) * 0.62;
  return w;
}

// the letters of a word with the x each one starts at, measured from the font
function tLetters(s, str, o = {}) {
  const size = o.size || 100,
    ls = o.ls || 0;
  const widths = [...str].map((ch) => tWidth(s, ch, { family: o.family, size, weight: o.weight, ls }));
  const total = widths.reduce((a, b) => a + b, 0) + ls * size * Math.max(0, str.length - 1);
  let x = (o.cx != null ? o.cx : 960) - total / 2;
  const out = [];
  [...str].forEach((ch, i) => {
    out.push({ ch: ch, x: x, w: widths[i] });
    x += widths[i] + ls * size;
  });
  return out;
}

// a piece of type drawn as a neon tube: an open stroke with a wide glow behind it
function tTube(parent, str, x, y, o = {}) {
  const g = svg('g', parent, {});
  const common = {
    x: x,
    y: y,
    'font-family': o.family || 'Archivo',
    'font-size': o.size || 120,
    'font-weight': o.weight || 900,
    fill: 'none',
    'letter-spacing': o.ls || 0,
    'text-anchor': o.anchor || 'start',
    'xml:space': 'preserve',
  };
  const halo = svg('text', g, { ...common, stroke: o.color || C.paper, 'stroke-width': (o.width || 5) * 5, opacity: 0.14 });
  const core = svg('text', g, { ...common, stroke: o.color || C.paper, 'stroke-width': o.width || 5 });
  halo.textContent = str;
  core.textContent = str;
  return { g: g, halo: halo, core: core };
}

// the solgrid mark: the figure, the ground arcs and the sparks
function brandIcon(parent, o = {}) {
  // the mark is drawn around its own centre: the caller places it with translate / scale
  const g = svg('g', parent, { opacity: 0 });
  const h = o.h || 220,
    k = h / 260,
    w = 190 * k;
  const inner = svg('g', g, {});
  BRAND_ICON.forEach((p) => {
    svg('path', inner, { d: p.d, fill: o.color || C.paper, transform: 'translate(-30,-15)' });
  });
  sa(inner, 'transform', 'translate(' + (-w / 2).toFixed(1) + ',' + (-h / 2).toFixed(1) + ') scale(' + k.toFixed(4) + ')');
  return g;
}

// ---------- 1. grain dissolve: the line breaks into grain, the grain becomes the wordmark ----------
function tGrainDissolve(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const line = o.line || '{ solgrid.ai. Now Live }';
  const mark = o.mark || 'SOLGRID';
  const CY = 500,
    LS = 52,
    MS = 172;
  const rand = rng(o.seed || 17);
  // the clean line, one element per letter: it is the thing that breaks up
  const lineL = tLetters(s, line, { family: 'Archivo', size: LS, weight: 700, cx: 960 });
  const lineEls = lineL.map((L) => {
    const e = dText(s.svg, L.ch, L.x, CY, { family: 'Archivo', size: LS, weight: 700, fill: C.paper });
    return { e: e, L: L };
  });
  // the selection box: a 45 degree hatch with pixel handles on the corners
  const pid = 'trH' + ++TR_UID;
  const defs = svg('defs', s.svg, {});
  const pat = svg('pattern', defs, {
    id: pid,
    width: 34,
    height: 34,
    patternUnits: 'userSpaceOnUse',
    patternTransform: 'rotate(45)',
  });
  svg('rect', pat, { x: 0, y: 0, width: 34, height: 34, fill: TR_SOFT });
  svg('line', pat, { x1: 0, y1: 0, x2: 0, y2: 34, stroke: C.paper, 'stroke-width': 7, opacity: 0.4 });
  const BW = 1240,
    BH = 104,
    BY = CY - BH / 2 - 8;
  const box = svg('rect', s.svg, {
    x: 960 - BW / 2,
    y: BY,
    width: BW,
    height: BH,
    fill: 'url(#' + pid + ')',
    stroke: C.paper,
    'stroke-width': 2,
    opacity: 0,
  });
  const handles = [];
  for (let i = 0; i < 4; i++) {
    const g = svg('g', s.svg, { opacity: 0 });
    svg('rect', g, { x: 0, y: 0, width: 11, height: 11, fill: C.paper });
    svg('rect', g, { x: 11, y: 11, width: 11, height: 11, fill: C.paper });
    handles.push(g);
  }
  // the sand: deterministic grains that fly out of the line and land in the wordmark
  const markL = tLetters(s, mark, { family: 'Archivo', size: MS, weight: 800, cx: 960 });
  const N = o.grains || 300;
  const parts = [];
  for (let i = 0; i < N; i++) {
    const a = lineL[Math.floor(rand() * lineL.length)],
      b = markL[Math.floor(rand() * markL.length)];
    const ang = rand() * Math.PI * 2,
      sp = 12 + rand() * 52;
    parts.push({
      ox: a.x + rand() * Math.max(8, a.w),
      oy: CY - rand() * LS * 0.74,
      vx: Math.cos(ang) * sp,
      vy: Math.sin(ang) * sp * 0.55,
      tx: b.x + rand() * Math.max(10, b.w * 0.9),
      ty: CY + (rand() - 0.5) * MS * 0.6,
      w: 3 + rand() * 5,
      h: 3 + rand() * 4,
      ph: rand() * 6.283,
      lag: rand() * 0.08,
      sp: 0.6 + rand() * 0.9,
    });
  }
  const dots = parts.map((pp) => svg('rect', s.svg, { x: 0, y: 0, width: pp.w.toFixed(1), height: pp.h.toFixed(1), fill: C.paper, opacity: 0 }));
  // the wordmark that the grain freezes into
  const markEl = dText(s.svg, mark, 960, CY + MS * 0.36, {
    family: 'Archivo',
    size: MS,
    weight: 800,
    fill: C.accent,
    anchor: 'middle',
  });
  sa(markEl, 'style', 'filter: drop-shadow(0 0 13px ' + rgba(C.accent, 0.45) + ') drop-shadow(0 0 40px ' + rgba(C.accent, 0.2) + ')');
  // one horizontal light scar at the moment of the lock
  const scar = svg('rect', s.svg, { x: 300, y: CY - 3, width: 1320, height: 6, fill: C.paper, opacity: 0 });
  return {
    update(t) {
      const p = clamp((t - s.t0) / D);
      const burst = tw(p, 0.10, 0.30, E.outCubic);
      const boxOut = tw(p, 0.55, 0.66, E.inCubic);
      const cond = tw(p, 0.58, 0.72, E.inOutCubic);
      const lock = tw(p, 0.72, 0.94, E.outCubic);
      const markOn = tw(p, 0.78, 0.94, E.outCubic);
      const scarOn = tw(p, 0.68, 0.74, E.outCubic) * (1 - tw(p, 0.74, 0.84, E.inCubic));
      // the clean line comes apart
      lineEls.forEach((L, i) => {
        const u = tw(p, 0.1 + i * 0.003, 0.3, E.outCubic);
        const jx = Math.sin(p * 27 + i * 1.3) * 14 * u,
          jy = Math.cos(p * 22 + i * 1.7) * 10 * u;
        sa(L.e, 'x', (L.L.x + jx).toFixed(1));
        sa(L.e, 'y', (CY + jy).toFixed(1));
        sa(L.e, 'opacity', (1 - u).toFixed(3));
      });
      // the selection box opens on the line and pulls back before the lock
      const bo = burst * (1 - boxOut);
      sa(box, 'x', (960 - (BW * bo) / 2).toFixed(1));
      sa(box, 'width', (BW * bo).toFixed(1));
      sa(box, 'opacity', (Math.min(1, bo * 1.7) * (1 - boxOut)).toFixed(3));
      const hx = [960 - (BW * bo) / 2, 960 + (BW * bo) / 2];
      const hpos = [
        [hx[0], BY],
        [hx[1] - 22, BY],
        [hx[0], BY + BH - 22],
        [hx[1] - 22, BY + BH - 22],
      ];
      handles.forEach((h, i) => {
        sa(h, 'transform', 'translate(' + hpos[i][0].toFixed(1) + ',' + hpos[i][1].toFixed(1) + ')');
        sa(h, 'opacity', (Math.min(1, bo * 1.7) * (1 - boxOut)).toFixed(3));
      });
      // the grain: out of the line, boiling, then pulled into the wordmark
      const fade = 1 - tw(p, 0.82, 0.94, E.inCubic);
      dots.forEach((e, i) => {
        const pp = parts[i];
        const boil = Math.sin(p * 44 * pp.sp + pp.ph) * 7 + Math.cos(p * 33 * pp.sp + pp.ph * 1.3) * 4;
        const sx = pp.ox + pp.vx * (0.35 + 0.65 * burst) + boil;
        const sy = pp.oy + pp.vy * (0.35 + 0.65 * burst) + boil * 0.6;
        const c = clamp((cond - pp.lag) / (1 - pp.lag));
        const x = lerp(sx, pp.tx, c) + (1 - lock) * boil * 0.9;
        const y = lerp(sy, pp.ty, c) + (1 - lock) * boil * 0.55;
        sa(e, 'x', (x - pp.w / 2).toFixed(1));
        sa(e, 'y', (y - pp.h / 2).toFixed(1));
        sa(e, 'opacity', (clamp(burst * 1.8) * fade).toFixed(3));
        sa(e, 'fill', mixc(C.paper, C.accent, c));
      });
      sa(markEl, 'opacity', markOn.toFixed(3));
      sa(scar, 'opacity', (scarOn * 0.85).toFixed(3));
      sa(scar, 'width', (1320 * (0.4 + 0.6 * scarOn)).toFixed(1));
      sa(scar, 'x', (960 - (1320 * (0.4 + 0.6 * scarOn)) / 2).toFixed(1));
    },
  };
}

// ---------- 2. logo lockup: the ring shrinks into the mark, the wordmark slides in ----------
function tLogoLockup(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const CY = 430;
  const mark = o.mark || 'SOLGRID';
  const tag = o.tag || 'Make Any Design Possible';
  const R0 = 330,
    R1 = 46;
  // the neon ring with a cut in it
  const ring = svg('circle', s.svg, {
    cx: 960,
    cy: CY,
    r: R0,
    fill: 'none',
    stroke: C.paper,
    'stroke-width': 11,
    'stroke-linecap': 'round',
    opacity: 0,
  });
  const C0 = 2 * Math.PI * R0;
  sa(ring, 'stroke-dasharray', (C0 * 0.86).toFixed(1) + ' ' + (C0 * 0.14).toFixed(1));
  // the solid O it collapses into
  const disc = svg('circle', s.svg, { cx: 960, cy: CY, r: R1, fill: C.paper, opacity: 0 });
  const discGlow = svg('circle', s.svg, { cx: 960, cy: CY, r: R1, fill: 'none', stroke: C.paper, 'stroke-width': 3, opacity: 0 });
  // the mark and the wordmark
  const icon = brandIcon(s.svg, { h: 300 });
  const WS = 96;
  const wordL = tLetters(s, mark, { family: 'Archivo', size: WS, weight: 800, cx: 960 });
  const wordEls = wordL.map((L) => {
    const e = dText(s.svg, L.ch, L.x, CY + 30, { family: 'Archivo', size: WS, weight: 800, fill: C.paper });
    return { e: e, L: L, w: L.w };
  });
  // the tagline in the accent colour: the one thing this clip emphasises
  const tagEl = dText(s.svg, tag, 960, CY + 250, { family: 'Archivo', size: 34, weight: 600, fill: C.accent, anchor: 'middle' });
  const tagRule = svg('rect', s.svg, { x: 960 - 4, y: CY + 214, width: 8, height: 8, fill: C.accent, opacity: 0 });
  return {
    update(t) {
      const p = clamp((t - s.t0) / D);
      // the ring closes in, overshoots and brakes
      const shrink = tw(p, 0.02, 0.28, E.inOutCubic);
      const over = tw(p, 0.2, 0.3, E.outBack);
      const r = lerp(R0, R1, shrink) - (over - shrink) * 26;
      sa(ring, 'r', r.toFixed(1));
      sa(ring, 'opacity', (tw(p, 0.02, 0.12) * (1 - tw(p, 0.26, 0.34))).toFixed(3));
      sa(ring, 'transform', 'rotate(' + (p * 90).toFixed(1) + ' 960 ' + CY + ')');
      const discOn = tw(p, 0.16, 0.28, E.outCubic) * (1 - tw(p, 0.32, 0.4));
      sa(disc, 'opacity', discOn.toFixed(3));
      sa(discGlow, 'opacity', (discOn * 0.5).toFixed(3));
      sa(discGlow, 'r', (R1 + 8 + 16 * (1 - discOn)).toFixed(1));
      // the mark takes over from the O
      const markOn = tw(p, 0.32, 0.46, E.outCubic);
      sa(icon, 'opacity', markOn.toFixed(3));
      // the mark moves left to make room, the letters slide in from the right
      const shift = tw(p, 0.44, 0.6, E.inOutCubic);
      const iconX = lerp(960, 560, shift);
      const mk = (0.45 + 0.55 * markOn).toFixed(3);
      sa(icon, 'transform', 'translate(' + iconX.toFixed(1) + ',' + CY + ') scale(' + mk + ',' + mk + ')');
      wordEls.forEach((L, i) => {
        const st = 0.46 + i * 0.022;
        const u = clamp(tw(p, st, st + 0.16, E.outCubic));
        const x = L.L.x + (1 - u) * 150;
        sa(L.e, 'x', x.toFixed(1));
        sa(L.e, 'opacity', u.toFixed(3));
      });
      const tagOn = tw(p, 0.72, 0.86, E.outCubic);
      sa(tagEl, 'opacity', tagOn.toFixed(3));
      sa(tagRule, 'opacity', (tagOn * 0.9).toFixed(3));
    },
  };
}

// ---------- 3. neon marquee: three rows of neon recap, lit one row at a time ----------
function tNeonMarquee(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const rows = o.rows || [
    'MAKE ANY DESIGN POSSIBLE  ·  ',
    'SHIP THE VIDEO  ·  ',
    'ONE PROMPT AWAY  ·  ',
  ];
  const wall = svg('g', s.svg, { opacity: 0 });
  const wallG = svg('g', wall, {});
  sa(wallG, 'transform', 'rotate(-3 960 540)');
  // the brick wall
  const BW = 248,
    BH = 72;
  for (let r = 0; r < 20; r++) {
    const y = -160 + r * BH;
    svg('rect', wallG, { x: -260, y: y, width: 2500, height: BH - 6, fill: 'rgba(246,248,254,0.035)' });
    svg('line', wallG, { x1: -260, y1: y + BH - 6, x2: 2240, y2: y + BH - 6, stroke: TR_LINE, 'stroke-width': 2 });
    for (let c = 0; c < 11; c++) {
      const x = -260 + c * BW + (r % 2 ? BW / 2 : 0);
      svg('line', wallG, { x1: x, y1: y, x2: x, y2: y + BH - 6, stroke: TR_LINE, 'stroke-width': 2 });
    }
  }
  // the neon rows
  const FS = 132;
  const bands = rows.map((txt, i) => {
    const y = 300 + i * 268;
    const cid = 'trC' + ++TR_UID;
    const defs = svg('defs', s.svg, {});
    const cp = svg('clipPath', defs, { id: cid });
    svg('rect', cp, { x: -140, y: y - 118, width: 2200, height: 190 });
    const g = svg('g', s.svg, { 'clip-path': 'url(#' + cid + ')', opacity: 0 });
    const mover = svg('g', g, {});
    const tube = tTube(mover, txt, 0, y, { size: FS, width: 5, weight: 900, ls: 2 });
    const w = tWidth(s, txt, { family: 'Archivo', size: FS, weight: 900, ls: 2 });
    // two more copies so the row never runs out of type
    const tube2 = tTube(mover, txt, w, y, { size: FS, width: 5, weight: 900, ls: 2 });
    const tube3 = tTube(mover, txt, w * 2, y, { size: FS, width: 5, weight: 900, ls: 2 });
    return { g: g, mover: mover, y: y, w: w, tubes: [tube, tube2, tube3], i: i };
  });
  return {
    update(t) {
      const p = clamp((t - s.t0) / D);
      sa(wall, 'opacity', tw(p, 0.0, 0.12).toFixed(3));
      const ph = (p * 3) % 3;
      bands.forEach((b, i) => {
        const w = Math.max(0, 1 - Math.abs(ph - (i + 0.5)) / 0.95);
        const off = tw(p, 0.78 + i * 0.05, 0.88 + i * 0.05, E.inCubic);
        const on = (1 - off);
        const dir = i % 2 === 0 ? -1 : 1;
        const scroll = dir * p * 620;
        const x = -scroll % b.w;
        sa(b.mover, 'transform', 'translate(' + x.toFixed(1) + ',0)');
        sa(b.g, 'opacity', (0.3 + 0.7 * w) * on);
        const col = mixc(C.paper, C.accent, w);
        b.tubes.forEach((tb) => {
          sa(tb.core, 'stroke', col);
          sa(tb.halo, 'stroke', col);
          sa(tb.halo, 'opacity', (0.05 + 0.16 * w).toFixed(3));
        });
      });
    },
  };
}

// ---------- 4. group photo: the whole library flies in and gathers around the wordmark ----------
function tGroupPhotoLaunch(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const CX = 960,
    CY = 520;
  const labels = o.labels || ['WORDS', 'DATA', 'STRIKE', 'ROUND', 'HERO', 'LOGO', 'CHAIN', 'FLY', 'PROMPT', 'NOTES', 'PICTURE', 'COUNT', 'REVIEW', 'AXIS', 'CLOCK', 'HEAT', 'MARQUEE', 'LOCKUP'];
  const rand = rng(o.seed || 29);
  // the stage lights
  const cones = [];
  for (let i = 0; i < 3; i++) {
    const g = svg('g', s.svg, { opacity: 0 });
    const top = 260 + i * 250;
    const spread = 300 + i * 90;
    svg('path', g, { d: 'M' + top + ',-140 L' + (top - spread) + ',1200 L' + (top + spread) + ',1200 Z', fill: C.paper, opacity: 0.05 - i * 0.008 });
    cones.push(g);
  }
  // the dust in the beams
  const dust = [];
  for (let i = 0; i < 150; i++) {
    const e = svg('circle', s.svg, { cx: 0, cy: 0, r: 1.4 + rand() * 2.6, fill: C.paper, opacity: 0 });
    dust.push({ e: e, x: 240 + rand() * 1440, y: rand() * 1080, sp: 8 + rand() * 26, ph: rand() * 6.28 });
  }
  // the elements of the film, gathering around the wordmark
  const n = labels.length;
  const chips = labels.map((txt, i) => {
    const g = svg('g', s.svg, { opacity: 0 });
    const w = 118 + txt.length * 15;
    svg('rect', g, { x: -w / 2, y: -26, width: w, height: 52, rx: 12, fill: 'rgba(246,248,254,0.05)', stroke: TR_LINE, 'stroke-width': 2 });
    const t = dText(g, txt, 0, 9, { family: 'Archivo', size: 24, weight: 700, fill: C.paper, anchor: 'middle' });
    // the slot each element takes in the photo
    const ang = (i / n) * Math.PI * 2 + rand() * 0.12;
    const rx = 700 + rand() * 60,
      ry = 370 + rand() * 40;
    const tx = CX + Math.cos(ang) * rx;
    const ty = CY + Math.sin(ang) * ry;
    return { g: g, tx: tx, ty: ty, ang: ang, rot: (rand() - 0.5) * 14, st: 0.05 + i * 0.016 + rand() * 0.025 };
  });
  // the wordmark the photo is taken of
  const wordEl = dText(s.svg, o.mark || 'SOLGRID', CX, CY + 62, { family: 'Archivo', size: 172, weight: 800, fill: C.accent, anchor: 'middle' });
  sa(wordEl, 'style', 'filter: drop-shadow(0 0 15px ' + rgba(C.accent, 0.4) + ')');
  const subEl = dText(s.svg, o.sub || 'the effect library', CX, CY + 128, { family: 'JBM', size: 30, weight: 500, fill: TR_MUTE, anchor: 'middle' });
  return {
    update(t) {
      const p = clamp((t - s.t0) / D);
      cones.forEach((c, i) => {
        sa(c, 'opacity', (tw(p, 0.02 + i * 0.04, 0.3) * (1 - tw(p, 0.86, 1.0) * 0.5)).toFixed(3));
        sa(c, 'transform', 'rotate(' + (Math.sin(p * 2.4 + i) * 2.2).toFixed(2) + ' 960 0)');
      });
      dust.forEach((d, i) => {
        const y = (d.y + p * d.sp * 40) % 1120;
        const x = d.x + Math.sin(p * 1.6 + d.ph) * 26;
        sa(d.e, 'cx', x.toFixed(1));
        sa(d.e, 'cy', y.toFixed(1));
        sa(d.e, 'opacity', (0.06 + 0.12 * Math.abs(Math.sin(p * 1.2 + d.ph))).toFixed(3));
      });
      chips.forEach((c) => {
        const u = clamp(tw(p, c.st, c.st + 0.34, E.outCubic));
        const far = 1500;
        const sx = c.tx + Math.cos(c.ang) * far;
        const sy = c.ty + Math.sin(c.ang) * far * 0.7;
        const x = lerp(sx, c.tx, u);
        const y = lerp(sy, c.ty, u);
        sa(c.g, 'transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') rotate(' + (c.rot * (1 - u)).toFixed(2) + ') scale(' + (0.72 + 0.28 * u).toFixed(3) + ')');
        sa(c.g, 'opacity', (u * 0.92).toFixed(3));
      });
      const wOn = tw(p, 0.56, 0.72, E.outCubic);
      sa(wordEl, 'opacity', wOn.toFixed(3));
      sa(wordEl, 'transform', 'translate(960,520) scale(' + (0.94 + 0.06 * wOn).toFixed(4) + ') translate(-960,-520)');
      sa(subEl, 'opacity', tw(p, 0.66, 0.8).toFixed(3));
    },
  };
}

// ---------- 5. strip away: the editor evaporates, the button takes the screen ----------
function tUiStripAway(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const WX = 250,
    WY = 165,
    WW = 1420,
    WH = 750;
  const panels = [];
  const addPanel = (name, build, order) => {
    const g = svg('g', s.svg, { opacity: 0 });
    build(g);
    panels.push({ g: g, name: name, order: order });
    return g;
  };
  // the window
  addPanel('window', (g) => {
    svg('rect', g, { x: WX, y: WY, width: WW, height: WH, rx: 18, fill: 'rgba(246,248,254,0.035)', stroke: TR_LINE, 'stroke-width': 2 });
    svg('line', g, { x1: WX, y1: WY + 58, x2: WX + WW, y2: WY + 58, stroke: TR_LINE, 'stroke-width': 2 });
    [0, 1, 2].forEach((i) => svg('circle', g, { cx: WX + 34 + i * 26, cy: WY + 29, r: 7, fill: C.paper, opacity: 0.35 }));
    svg('rect', g, { x: WX + 140, y: WY + 18, width: 260, height: 22, rx: 11, fill: C.paper, opacity: 0.1 });
  }, 0);
  // the sidebar
  addPanel('sidebar', (g) => {
    for (let i = 0; i < 6; i++) {
      const y = WY + 96 + i * 54;
      svg('rect', g, { x: WX + 26, y: y, width: 18, height: 18, rx: 5, fill: C.paper, opacity: 0.3 });
      svg('rect', g, { x: WX + 56, y: y + 5, width: 130 - i * 9, height: 9, rx: 4.5, fill: C.paper, opacity: 0.22 });
    }
    svg('line', g, { x1: WX + 262, y1: WY + 58, x2: WX + 262, y2: WY + WH, stroke: TR_LINE, 'stroke-width': 2 });
  }, 3);
  // the canvas
  addPanel('canvas', (g) => {
    svg('rect', g, { x: WX + 286, y: WY + 86, width: 700, height: 470, rx: 12, fill: 'rgba(246,248,254,0.05)', stroke: TR_LINE, 'stroke-width': 2 });
    svg('rect', g, { x: WX + 322, y: WY + 122, width: 300, height: 190, rx: 10, fill: C.paper, opacity: 0.88 });
    svg('rect', g, { x: WX + 348, y: WY + 250, width: 220, height: 14, rx: 7, fill: C.paper, opacity: 0.3 });
    svg('rect', g, { x: WX + 348, y: WY + 278, width: 160, height: 14, rx: 7, fill: C.paper, opacity: 0.22 });
    svg('rect', g, { x: WX + 656, y: WY + 122, width: 290, height: 300, rx: 10, fill: 'rgba(246,248,254,0.08)', stroke: TR_LINE, 'stroke-width': 2 });
    for (let i = 0; i < 5; i++) {
      svg('rect', g, { x: WX + 686, y: WY + 160 + i * 52, width: 230 - i * 24, height: 12, rx: 6, fill: C.paper, opacity: 0.24 });
    }
  }, 4);
  // the inspector
  addPanel('inspector', (g) => {
    svg('line', g, { x1: WX + 1010, y1: WY + 58, x2: WX + 1010, y2: WY + WH, stroke: TR_LINE, 'stroke-width': 2 });
    for (let i = 0; i < 4; i++) {
      const y = WY + 96 + i * 74;
      svg('rect', g, { x: WX + 1042, y: y, width: 120, height: 10, rx: 5, fill: C.paper, opacity: 0.22 });
      svg('rect', g, { x: WX + 1042, y: y + 24, width: 330, height: 26, rx: 8, fill: C.paper, opacity: 0.08, stroke: TR_LINE, 'stroke-width': 1.6 });
    }
  }, 2);
  // the toolbar
  addPanel('toolbar', (g) => {
    svg('line', g, { x1: WX, y1: WY + WH - 66, x2: WX + WW, y2: WY + WH - 66, stroke: TR_LINE, 'stroke-width': 2 });
    for (let i = 0; i < 7; i++) {
      svg('rect', g, { x: WX + 26 + i * 52, y: WY + WH - 46, width: 32, height: 26, rx: 7, fill: C.paper, opacity: 0.16 });
    }
  }, 1);
  // the publish button: the one accent thing in this clip
  const btn = svg('g', s.svg, { opacity: 0 });
  const BW = 208,
    BH = 62,
    BX = WX + WW - BW - 30,
    BY = WY + WH - 54;
  svg('rect', btn, { x: -BW / 2, y: -BH / 2, width: BW, height: BH, rx: 14, fill: C.accent });
  dText(btn, 'Publish', 0, 9, { family: 'Archivo', size: 26, weight: 800, fill: C.bg, anchor: 'middle' });
  // the cursor
  const cur = svg('path', s.svg, { d: 'M0,0 L0,34 L9,26 L15,40 L22,37 L16,23 L28,22 Z', fill: C.paper, stroke: C.bg, 'stroke-width': 2, opacity: 0 });
  // the wordmark that takes over at the end
  const wordEl = dText(s.svg, o.mark || 'SOLGRID', 960, 600, { family: 'Archivo', size: 140, weight: 800, fill: C.paper, anchor: 'middle' });
  const subEl = dText(s.svg, o.sub || 'Make Any Design Possible', 960, 680, { family: 'JBM', size: 30, weight: 500, fill: TR_MUTE, anchor: 'middle' });
  return {
    update(t) {
      const p = clamp((t - s.t0) / D);
      // the cursor walks to the button and clicks
      const click = tw(p, 0.16, 0.21, E.inOutCubic);
      const cxp = lerp(1780, BX + BW / 2 - 10, click);
      const cyp = lerp(980, BY + BH - 12, click);
      sa(cur, 'transform', 'translate(' + cxp.toFixed(1) + ',' + cyp.toFixed(1) + ')');
      sa(cur, 'opacity', (tw(p, 0.02, 0.1) * (1 - tw(p, 0.3, 0.38))).toFixed(3));
      const press = tw(p, 0.18, 0.22, E.outCubic) * (1 - tw(p, 0.22, 0.34, E.inCubic));
      sa(btn, 'opacity', tw(p, 0.0, 0.08).toFixed(3));
      // the interface evaporates from the outside in
      panels.forEach((pn) => {
        const st = 0.2 + pn.order * 0.05;
        const u = clamp(tw(p, st, st + 0.24, E.inCubic));
        const k = 1 - 0.94 * u;
        sa(pn.g, 'transform', 'translate(960,540) scale(' + k.toFixed(4) + ') translate(-960,-540)');
        sa(pn.g, 'opacity', ((1 - u) * 0.95).toFixed(3));
      });
      // the button slides to the centre and takes the frame
      const take = tw(p, 0.42, 0.58, E.inOutCubic);
      const bx = lerp(BX + BW / 2, 960, take);
      const by = lerp(BY + BH / 2, 540, take);
      const scale = lerp(1, 2.5, take) * (1 - press * 0.06);
      sa(btn, 'transform', 'translate(' + bx.toFixed(1) + ',' + by.toFixed(1) + ') scale(' + scale.toFixed(3) + ')');
      const btnOp = tw(p, 0.0, 0.08) * (1 - tw(p, 0.64, 0.72, E.inCubic));
      sa(btn, 'opacity', btnOp.toFixed(3));
      // the wordmark takes the stage
      const wOn = tw(p, 0.64, 0.78, E.outCubic);
      sa(wordEl, 'opacity', wOn.toFixed(3));
      sa(subEl, 'opacity', tw(p, 0.7, 0.84).toFixed(3));
    },
  };
}

// ---------- 6. ui to brand: the icon flips flat, then blooms into the mark ----------
function tUiToBrand(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const CX = 960,
    CY = 420;
  const IS = 168;
  // the app icon
  const icon = svg('g', s.svg, { opacity: 0 });
  svg('rect', icon, { x: CX - IS / 2, y: CY - IS / 2, width: IS, height: IS, rx: 38, fill: 'rgba(246,248,254,0.06)', stroke: C.paper, 'stroke-width': 4 });
  svg('circle', icon, { cx: CX, cy: CY - 18, r: 26, fill: 'none', stroke: C.paper, 'stroke-width': 4, opacity: 0.7 });
  svg('rect', icon, { x: CX - 34, y: CY + 26, width: 68, height: 12, rx: 6, fill: C.paper, opacity: 0.5 });
  const line = svg('rect', s.svg, { x: CX - 5, y: CY - IS / 2, width: 10, height: IS, rx: 5, fill: C.paper, opacity: 0 });
  // the mark the icon turns into
  const mk = brandIcon(s.svg, { h: 320 });
  // the accent slash that cuts across it
  const slash = svg('g', s.svg, { opacity: 0 });
  svg('rect', slash, {
    x: -13,
    y: -118,
    width: 26,
    height: 236,
    rx: 5,
    fill: C.accent,
    transform: 'translate(' + (CX - 26) + ',' + (CY + 76) + ') rotate(38)',
  });
  // the wordmark
  const WS = 92;
  const wordL = tLetters(s, o.mark || 'SOLGRID', { family: 'Archivo', size: WS, weight: 800, cx: CX });
  const wordEls = wordL.map((L) => {
    const e = dText(s.svg, L.ch, L.x, 740, { family: 'Archivo', size: WS, weight: 800, fill: C.paper });
    return { e: e, L: L };
  });
  const tagEl = dText(s.svg, o.tag || 'Make Any Design Possible', CX, 812, { family: 'JBM', size: 28, weight: 500, fill: TR_MUTE, anchor: 'middle' });
  return {
    update(t) {
      const p = clamp((t - s.t0) / D);
      // the icon flips flat on the y axis and becomes a line
      const flat = tw(p, 0.0, 0.2, E.inOutCubic);
      const flip = Math.cos(clamp(p / 0.22) * Math.PI);
      const sx = Math.max(0.06, Math.abs(flip)) * (1 - flat * 0.55);
      sa(icon, 'opacity', (tw(p, 0.0, 0.06) * (1 - tw(p, 0.22, 0.34))).toFixed(3));
      sa(icon, 'transform', 'translate(' + CX + ',' + CY + ') scale(' + sx.toFixed(4) + ',1) translate(' + -CX + ',' + -CY + ')');
      sa(line, 'opacity', (tw(p, 0.12, 0.2) * (1 - tw(p, 0.24, 0.34))).toFixed(3));
      // the mark blooms out of the line
      const bloom = tw(p, 0.22, 0.42, E.outCubic);
      sa(mk, 'opacity', bloom.toFixed(3));
      sa(mk, 'transform', 'translate(' + CX + ',' + CY + ') scale(' + (0.24 + 0.76 * bloom).toFixed(4) + ')');
      // the slash cuts in
      const cut = tw(p, 0.44, 0.6, E.outCubic);
      sa(slash, 'opacity', cut.toFixed(3));
      sa(slash, 'transform', 'translate(' + (-260 * (1 - cut)).toFixed(1) + ',0)');
      // the letters drop into place
      wordEls.forEach((L, i) => {
        const st = 0.58 + i * 0.022;
        const u = clamp(tw(p, st, st + 0.18, E.outCubic));
        sa(L.e, 'y', (740 - (1 - u) * 46).toFixed(1));
        sa(L.e, 'opacity', u.toFixed(3));
      });
      sa(tagEl, 'opacity', tw(p, 0.78, 0.9).toFixed(3));
    },
  };
}

const TRANSITION = {
  grainDissolve: tGrainDissolve,
  logoLockup: tLogoLockup,
  neonMarquee: tNeonMarquee,
  groupPhotoLaunch: tGroupPhotoLaunch,
  uiStripAway: tUiStripAway,
  uiToBrand: tUiToBrand,
};

// Outro: the ending of a film. The ground is the dark stage, the type is paper white and
// the accent marks one thing only.
export class Outro extends Scene {
  build() {
    const f = this.f,
      o = this.o,
      r = this.root;
    this.pre = o.pre ?? 0.03;
    f.ground(this.t0 - this.pre, this.t1, C.bg);
    this.noGrid = true;
    this.svg = svg('svg', r, {
      class: 'full abs',
      viewBox: '0 0 1920 1080',
      style: 'overflow:visible',
    });
    svg('rect', this.svg, { x: -460, y: -460, width: 2840, height: 2000, fill: C.bg });
    const fn = TRANSITION[o.style || 'grainDissolve'] || TRANSITION.grainDissolve;
    this.d = fn(this, o);
  }
  update(t) {
    this.d.update(t);
  }
  cam(t) {
    const c = this.o.cam || {};
    const u = clamp((t - this.t0) / Math.max(0.001, this.t1 - this.t0));
    return {
      s: lerp(c.from ?? 1, c.to ?? 1.02, E.inOutCubic(u)),
      r: c.roll ?? 0,
      x: c.x ?? 0,
      y: c.y ?? 0,
    };
  }
}

// ---------- the stage the swaps play on ----------
// The dark ground is the stage. A page is one scene of the product: the old one in the light ground,
// the new one in its dark twin with the brand accent on it. Every page is alive - a big ghost ticker
// drifts behind it, a selection slides down the list, a caret blinks, bars grow, a chart counts - so a
// handover never parks on a dead frame, and the camera has something to smear.
const STG_THEMES = {
  light: {
    BG: '#F6F8FE', MARK: '#0B0F14', HAIR: 'rgba(11,15,20,0.30)', SOFT: 'rgba(11,15,20,0.06)',
    LINE: 'rgba(11,15,20,0.58)', CARD: '#FFFFFF', EDGE: 'rgba(11,15,20,0.20)', ACC: '#6E9E00',
    DIM: 'rgba(11,15,20,0.50)', GHOST: 'rgba(11,15,20,0.07)',
  },
  dark: {
    BG: '#0B0F14', MARK: '#F6F8FE', HAIR: 'rgba(246,248,254,0.26)', SOFT: 'rgba(246,248,254,0.06)',
    LINE: 'rgba(246,248,254,0.60)', CARD: 'rgba(246,248,254,0.05)', EDGE: 'rgba(246,248,254,0.20)', ACC: '#C6FF3D',
    DIM: 'rgba(246,248,254,0.55)', GHOST: 'rgba(246,248,254,0.07)',
  },
  hot: {
    BG: '#0B0F14', MARK: '#C6FF3D', HAIR: 'rgba(246,248,254,0.24)', SOFT: 'rgba(246,248,254,0.06)',
    LINE: 'rgba(246,248,254,0.55)', CARD: 'rgba(246,248,254,0.05)', EDGE: 'rgba(246,248,254,0.20)', ACC: '#C6FF3D',
    DIM: 'rgba(246,248,254,0.50)', GHOST: 'rgba(246,248,254,0.06)',
  },
};
const STG_HEAD = { editorial: 'WORKSPACE', cards: 'PROJECTS', chart: 'REVENUE' };
const STG_SUB = {
  editorial: '24 项任务在跑',
  cards: '本周交付 6 个版本',
  chart: '季度增长 42%',
};
const STG_ROWS = [
  ['Motion pass', '12.4k'],
  ['Render queue', '3.8k'],
  ['Sound design', '9.1k'],
  ['Color pass', '21.7k'],
  ['Final export', '6.3k'],
];

// one page of the product, full bleed, alive
function stgPage(parent, o = {}) {
  const kind = o.kind || 'editorial';
  const T = STG_THEMES[o.theme || 'light'];
  const g = svg('g', parent, {});
  // the page is exactly one frame: a page that hangs outside the frame would bleed into the next scene
  svg('rect', g, { x: 0, y: 0, width: 1920, height: 1080, fill: T.BG });
  const cid = 'stgPage' + ++TR_UID;
  const defs = svg('defs', g, {});
  const cp = svg('clipPath', defs, { id: cid });
  svg('rect', cp, { x: 0, y: 0, width: 1920, height: 1080 });
  // everything inside the page is clipped to the frame, so nothing ever hangs out of it
  const c = svg('g', g, { 'clip-path': 'url(#' + cid + ')' });

  // the ghost ticker: a huge word drifting behind the interface, the film breathing under the UI
  const ticker = svg('g', c, {});
  const tickEls = [];
  const tickWords = [STG_HEAD[kind], 'SOLGRID', 'KINETIC', 'REVENUE'];
  for (let r = 0; r < 2; r++)
    for (let k = 0; k < 4; k++) {
      const e = svg('text', ticker, {
        x: 0, y: 0, 'font-family': 'Archivo', 'font-size': 300, 'font-weight': 800,
        fill: T.GHOST, 'letter-spacing': -8,
      });
      e.textContent = tickWords[(k + r) % 4];
      tickEls.push(e);
    }
  const TICK_W = 5600;

  // the app bar
  for (let i = 0; i < 3; i++) svg('circle', c, { cx: 54 + i * 38, cy: 34, r: 9, fill: T.EDGE });
  svg('rect', c, { x: 176, y: 20, width: 400, height: 28, rx: 14, fill: T.SOFT, stroke: T.EDGE, 'stroke-width': 1.6 });
  svg('circle', c, { cx: 202, cy: 34, r: 6, fill: T.ACC });
  dText(c, 'solgrid.ai/workspace', 222, 40, { family: 'JBM', size: 16, weight: 500, fill: T.DIM });
  svg('rect', c, { x: 1818, y: 26, width: 46, height: 16, rx: 8, fill: T.ACC });

  // the headline of the page
  dText(c, STG_HEAD[kind], 110, 250, { family: 'Archivo', size: 96, weight: 800, fill: T.MARK });
  dText(c, STG_SUB[kind], 110, 306, { family: 'JBM', size: 28, weight: 500, fill: T.DIM });

  // the list on the left, with a selection that slides down it
  const rows = [];
  for (let i = 0; i < STG_ROWS.length; i++) {
    const y = 400 + i * 74;
    const row = svg('g', c, {});
    const chip = svg('rect', row, { x: 110, y: y - 16, width: 18, height: 18, rx: 5, fill: T.EDGE });
    svg('rect', row, { x: 148, y: y - 16, width: 330 - i * 26, height: 18, rx: 9, fill: T.LINE });
    const val = dText(row, STG_ROWS[i][1], 620, y + 4, { family: 'JBM', size: 24, weight: 600, fill: T.DIM });
    rows.push({ g: row, chip: chip, val: val, y: y });
  }
  // the selection highlight rides the rows
  const sel = svg('rect', c, { x: 96, y: 384, width: 620, height: 64, rx: 12, fill: T.ACC, opacity: 0.16 });
  const selChip = svg('rect', c, { x: 110, y: 384, width: 18, height: 18, rx: 5, fill: T.ACC });
  // the caret blinks at the end of the selected line
  const caret = svg('rect', c, { x: 700, y: 372, width: 4, height: 28, fill: T.ACC });

  // the progress bar at the bottom
  svg('rect', c, { x: 110, y: 1000, width: 900, height: 10, rx: 5, fill: T.HAIR });
  const prog = svg('rect', c, { x: 110, y: 1000, width: 0, height: 10, rx: 5, fill: T.ACC });

  // the right panel: what the scene is about
  const panel = svg('g', c, {});
  const grow = [];
  let num = null,
    arc = null;
  if (kind === 'cards') {
    // six small cards, each with a chart of its own that keeps growing
    for (let i = 0; i < 6; i++) {
      const cx = 1010 + (i % 3) * 300,
        cy = 170 + Math.floor(i / 3) * 330;
      svg('rect', panel, { x: cx, y: cy, width: 262, height: 288, rx: 18, fill: T.CARD, stroke: T.EDGE, 'stroke-width': 2.4 });
      svg('rect', panel, { x: cx + 24, y: cy + 26, width: 110, height: 16, rx: 8, fill: T.MARK });
      svg('rect', panel, { x: cx + 24, y: cy + 58, width: 190, height: 12, rx: 6, fill: T.HAIR });
      for (let k = 0; k < 4; k++) {
        const b = svg('rect', panel, { x: cx + 24 + k * 54, y: cy + 214, width: 38, height: 10, rx: 5, fill: T.ACC });
        grow.push({ e: b, base: 40 + k * 22, ph: i * 0.7 + k * 0.5, mode: 'up', y0: cy + 214 });
      }
    }
  } else if (kind === 'chart') {
    // a donut with an accent arc that keeps turning, bars that grow, a number that counts
    svg('circle', panel, { cx: 1290, cy: 430, r: 190, fill: 'none', stroke: T.HAIR, 'stroke-width': 52 });
    arc = svg('circle', panel, {
      cx: 1290, cy: 430, r: 190, fill: 'none', stroke: T.ACC, 'stroke-width': 52, 'stroke-linecap': 'round',
      'stroke-dasharray': (2 * Math.PI * 190 * 0.34).toFixed(1) + ' ' + (2 * Math.PI * 190).toFixed(1),
    });
    for (let k = 0; k < 5; k++) {
      const b = svg('rect', panel, { x: 1010 + k * 120, y: 890, width: 74, height: 10, rx: 5, fill: T.ACC });
      grow.push({ e: b, base: 120 + k * 34, ph: k * 0.8, mode: 'up', y0: 900 });
    }
    num = dText(panel, '1,284,930', 1010, 1010, { family: 'Archivo', size: 64, weight: 800, fill: T.MARK });
  } else {
    // the editorial panel: a big card with lines that shift and a live caret
    svg('rect', panel, { x: 1010, y: 160, width: 760, height: 700, rx: 22, fill: T.CARD, stroke: T.EDGE, 'stroke-width': 2.4 });
    svg('rect', panel, { x: 1050, y: 206, width: 300, height: 26, rx: 8, fill: T.MARK });
    for (let k = 0; k < 6; k++) {
      const b = svg('rect', panel, { x: 1050, y: 290 + k * 52, width: 660 - k * 44, height: 16, rx: 8, fill: T.LINE });
      grow.push({ e: b, base: 660 - k * 44, ph: k * 0.55, mode: 'w' });
    }
    svg('rect', panel, { x: 1050, y: 640, width: 680, height: 180, rx: 16, fill: T.SOFT, stroke: T.EDGE, 'stroke-width': 2 });
    const pc = svg('rect', panel, { x: 1074, y: 700, width: 4, height: 30, fill: T.ACC });
    grow.push({ e: pc, base: 30, ph: 1.7, mode: 'fixed' });
  }

  // the page carries its own vignette: the film level one would muddle a light page
  const vigId = 'stgVig' + TR_UID;
  const vg = svg('radialGradient', defs, {
    id: vigId, gradientUnits: 'userSpaceOnUse', cx: 960, cy: 497, r: 1536,
    gradientTransform: 'translate(960,497) scale(1,0.55) translate(-960,-497)',
  });
  const edge = T.BG === '#F6F8FE' ? '255,255,255' : '0,0,0';
  const amt = T.BG === '#F6F8FE' ? 0.55 : 0.6;
  svg('stop', vg, { offset: 0.55, 'stop-color': 'rgba(' + edge + ',0)' });
  svg('stop', vg, { offset: 1, 'stop-color': 'rgba(' + edge + ',' + amt + ')' });
  svg('rect', g, { x: 0, y: 0, width: 1920, height: 1080, fill: 'url(#' + vigId + ')' });
  svg('rect', g, { x: 0, y: 0, width: 1920, height: 1080, fill: 'none', stroke: T.EDGE, 'stroke-width': 2 });

  // the scene keeps running: everything below is a pure function of the clock
  return {
    g: g,
    update(t) {
      // the ticker drifts across the page and wraps
      const off = (t * 46) % TICK_W;
      tickEls.forEach((e, i) => {
        const r = Math.floor(i / 4),
          k = i % 4;
        const x = -300 + ((k * 1400 + r * 700 + off) % TICK_W);
        e.setAttribute('x', x.toFixed(1));
        e.setAttribute('y', (1160 + r * 40).toFixed(1));
      });
      // the selection slides down the list
      const si = Math.floor(t / 0.62) % STG_ROWS.length;
      const sf = (t / 0.62) % 1;
      const selY = rows[si].y - 16 + (rows[(si + 1) % STG_ROWS.length].y - rows[si].y) * (sf * sf * (3 - 2 * sf));
      sa(sel, 'y', selY.toFixed(1));
      sa(selChip, 'y', selY.toFixed(1));
      sa(caret, 'y', (selY - 12).toFixed(1));
      sa(caret, 'opacity', (Math.sin(t * 17) > -0.2 ? 1 : 0.12).toFixed(2));
      // the bars keep breathing
      grow.forEach((g2) => {
        const h = g2.base * (0.78 + 0.22 * Math.sin(t * 1.5 + g2.ph));
        if (g2.mode === 'w') sa(g2.e, 'width', h.toFixed(1));
        else if (g2.mode === 'up') {
          sa(g2.e, 'height', h.toFixed(1));
          sa(g2.e, 'y', (g2.y0 - h).toFixed(1));
        }
      });
      // the donut arc turns, the number counts
      if (arc) sa(arc, 'transform', 'rotate(' + ((t * 46) % 360).toFixed(1) + ' 1290 430)');
      if (num) {
        const v = 1284930 + Math.round(Math.sin(t * 1.1) * 42000 + t * 2400);
        num.textContent = v.toLocaleString('en-US');
      }
      // the progress bar fills and empties
      const u = 0.5 - 0.5 * Math.cos(t * 0.85);
      sa(prog, 'width', (900 * u).toFixed(1));
    },
  };
}

// a camera for the stage scenes: a slow push that never quite stops
const stgCam = (sc) => (t) => {
  const c = sc.o.cam || {};
  const u = clamp((t - sc.t0) / Math.max(0.001, sc.t1 - sc.t0));
  const e = E.inOutCubic(u);
  return {
    s: lerp(c.from ?? 1, c.to ?? 1.02, e) * (1 + 0.0035 * Math.sin((t - sc.t0) * 5.1)),
    r: c.roll ?? 0,
    x: lerp(c.x0 ?? 0, c.x1 ?? 0, e) + Math.sin((t - sc.t0) * 0.9) * 7,
    y: lerp(c.y0 ?? 0, c.y1 ?? 0, e) + Math.cos((t - sc.t0) * 0.72) * 5,
  };
};

// the caption of the clip: a chip that carries the explanation
const swNote = (s, parent) => {
  const g = svg('g', parent || s.svg, { opacity: 0 });
  const rect = svg('rect', g, { x: 0, y: 0, width: 10, height: 38, rx: 19, fill: 'rgba(11,15,20,0.74)', stroke: 'rgba(246,248,254,0.28)', 'stroke-width': 1.4 });
  const txt = dText(g, '', 22, 26, { family: 'JBM', size: 23, weight: 600, fill: 'rgba(246,248,254,0.94)' });
  return {
    set(text, u) {
      if (txt.textContent !== text) txt.textContent = text;
      let w = 48;
      for (const ch of text) w += ch.charCodeAt(0) > 0x2e80 ? 24 : 12;
      sa(rect, 'width', w.toFixed(1));
      sa(g, 'transform', 'translate(' + (1836 - w).toFixed(1) + ',986)');
      sa(g, 'opacity', clamp(u).toFixed(3));
    },
  };
};
// ---------- 1. card flip reveal: a card turns on its vertical axis and shows its number ----------
function swCardFlip(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const n = o.count || 3;
  const nums = o.nums || ['42%', '3.2×', '8/10'];
  const labels = o.labels || ['转化率', '播放量', '完播率'];
  const CW = 490,
    CH = 630,
    GAP = 130;
  const x0 = 960 - (n * CW + (n - 1) * GAP) / 2;
  const Y = 540;
  const cards = [];
  for (let i = 0; i < n; i++) {
    const cx = x0 + i * (CW + GAP) + CW / 2;
    const g = svg('g', s.svg, { opacity: 0 });
    const front = svg('g', g, {});
    svg('rect', front, { x: -CW / 2, y: -CH / 2, width: CW, height: CH, rx: 24, fill: '#F6F8FE', stroke: 'rgba(11,15,20,0.22)', 'stroke-width': 2.4 });
    svg('rect', front, { x: -CW / 2 + 34, y: -CH / 2 + 38, width: 190, height: 20, rx: 10, fill: '#0B0F14' });
    for (let k = 0; k < 4; k++)
      svg('rect', front, { x: -CW / 2 + 34, y: -CH / 2 + 100 + k * 40, width: CW - 150 - k * 30, height: 16, rx: 8, fill: 'rgba(11,15,20,0.5)' });
    svg('rect', front, { x: -CW / 2 + 34, y: CH / 2 - 146, width: CW - 68, height: 108, rx: 14, fill: 'rgba(11,15,20,0.06)', stroke: 'rgba(11,15,20,0.26)', 'stroke-width': 2 });
    const back = svg('g', g, { opacity: 0 });
    svg('rect', back, { x: -CW / 2, y: -CH / 2, width: CW, height: CH, rx: 24, fill: '#0B0F14', stroke: 'rgba(246,248,254,0.38)', 'stroke-width': 2.4 });
    const num = dText(back, nums[i], 0, 48, { family: 'Archivo', size: 164, weight: 800, fill: '#F6F8FE', anchor: 'middle' });
    dText(back, labels[i], 0, 118, { family: 'JBM', size: 33, weight: 500, fill: 'rgba(246,248,254,0.62)', anchor: 'middle' });
    const rule = svg('rect', back, { x: -130, y: 154, width: 0, height: 8, rx: 4, fill: C.accent });
    // the card darkens as it turns edge on, and a light runs over it
    const shade = svg('rect', g, { x: -CW / 2, y: -CH / 2, width: CW, height: CH, rx: 24, fill: '#0B0F14', opacity: 0 });
    const sheen = svg('rect', g, { x: -CW / 2, y: -CH / 2, width: 26, height: CH, fill: C.accent, opacity: 0 });
    cards.push({ g: g, front: front, back: back, num: num, rule: rule, shade: shade, sheen: sheen, cx: cx, i: i });
  }
  const note = swNote(s);
  return {
    update(t) {
      const p = clamp((t - s.t0) / D);
      cards.forEach((c, i) => {
        const st = 0.05 + i * 0.17;
        const inU = clamp(tw(p, st, st + 0.22, E.outCubic));
        const u = clamp(tw(p, st + 0.16, st + 0.62, E.inOutCubic));
        const ang = u * 180;
        const sx = Math.abs(Math.cos((ang * Math.PI) / 180));
        const pop = 1 + 0.05 * Math.sin((ang * Math.PI) / 180);
        const ty = Y + (1 - inU) * 120 - Math.sin((ang * Math.PI) / 180) * 12;
        sa(c.g, 'transform', 'translate(' + c.cx.toFixed(1) + ',' + ty.toFixed(1) + ') scale(' + (sx * pop).toFixed(4) + ',' + pop.toFixed(4) + ')');
        // the card arrives, it does not fade in: a half opaque card on the dark stage reads as grey
        sa(c.g, 'opacity', (p >= st ? 1 : 0).toFixed(3));
        const frontOn = ang < 90;
        sa(c.front, 'opacity', frontOn ? '1' : '0');
        sa(c.back, 'opacity', frontOn ? '0' : '1');
        // the edge-on moment is the darkest: that is what sells the turn
        sa(c.shade, 'opacity', frontOn ? '0' : (Math.sin((ang * Math.PI) / 180) * 0.62).toFixed(3));
        sa(c.sheen, 'opacity', (Math.sin((ang * Math.PI) / 180) * 0.55).toFixed(3));
        sa(c.sheen, 'x', (-CW / 2 + (ang / 180) * CW).toFixed(1));
        // once the back is there, the number settles and its rule draws itself
        const held = clamp(tw(p, st + 0.5, st + 0.72, E.outCubic));
        sa(c.num, 'transform', 'translate(0,' + ((1 - held) * 26).toFixed(1) + ') scale(' + (0.9 + 0.1 * held).toFixed(3) + ')');
        sa(c.rule, 'width', (260 * held).toFixed(1));
      });
      note.set('卡片沿竖轴翻面 · 正面是界面，背面是结论', tw(p, 0.78, 0.9));
    },
    cam(t, base) {
      return { ...base, s: base.s * (1 + 0.03 * tw(clamp((t - s.t0) / D), 0, 1, E.outCubic)) };
    },
  };
}

// ---------- 2. card flock tumble: three cards fly in, stand, then rush into the centre ----------
function swCardFlock(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const CW = 360,
    CH = 460;
  const slots = [
    [700, 620],
    [960, 470],
    [1220, 330],
  ];
  const starts = [
    [-1500, -240],
    [1780, 400],
    [-1380, 980],
  ];
  const ctrls = [
    [-560, 80],
    [1560, 40],
    [-420, 640],
  ];
  const cards = slots.map((sl, i) => {
    const g = svg('g', s.svg, { opacity: 0 });
    svg('rect', g, { x: -CW / 2, y: -CH / 2, width: CW, height: CH, rx: 20, fill: '#F6F8FE', stroke: 'rgba(11,15,20,0.22)', 'stroke-width': 2.4 });
    svg('rect', g, { x: -CW / 2 + 28, y: -CH / 2 + 30, width: 140, height: 16, rx: 8, fill: '#0B0F14' });
    for (let k = 0; k < 4; k++)
      svg('rect', g, { x: -CW / 2 + 28, y: -CH / 2 + 80 + k * 30, width: CW - 100 - k * 20, height: 12, rx: 6, fill: 'rgba(11,15,20,0.45)' });
    svg('rect', g, { x: -CW / 2 + 28, y: CH / 2 - 112, width: CW - 56, height: 76, rx: 12, fill: 'rgba(11,15,20,0.06)', stroke: 'rgba(11,15,20,0.24)', 'stroke-width': 2 });
    // the speed lines that trail the card while it flies
    const trails = [];
    for (let k = 0; k < 3; k++)
      trails.push(svg('rect', s.svg, { x: -3 - k * 16, y: -30 - k * 40, width: 6, height: 60 + k * 30, rx: 3, fill: C.accent, opacity: 0 }));
    return { g: g, sl: sl, i: i, trails: trails };
  });
  const rings = [];
  for (let i = 0; i < 5; i++) rings.push(svg('circle', s.svg, { cx: 960, cy: 470, r: 0, fill: 'none', stroke: C.accent, 'stroke-width': 3, opacity: 0 }));
  const word = dText(s.svg, 'SOLGRID', 960, 610, { family: 'Archivo', size: 230, weight: 800, fill: C.accent, anchor: 'middle' });
  const rule = svg('rect', s.svg, { x: 700, y: 760, width: 0, height: 10, rx: 5, fill: C.accent });
  const note = swNote(s);
  return {
    update(t) {
      const p = clamp((t - s.t0) / D);
      const turn = tw(p, 0.45, 0.62, E.lin);
      const rush = tw(p, 0.6, 0.74, E.inCubic);
      cards.forEach((c, i) => {
        const st = 0.04 + i * 0.06;
        const u = clamp(tw(p, st, st + 0.34, E.outCubic));
        const a = starts[i],
          b = ctrls[i],
          d = c.sl;
        const q = qb(a, b, d, u);
        const x = lerp(q[0], 960, rush);
        const y = lerp(q[1], 470, rush);
        const sc = (0.86 + 0.14 * u) * (1 - 0.55 * rush);
        const rot = (1 - u) * (i % 2 ? 26 : -26) + Math.sin(turn * 6 + i) * 3 * (1 - rush);
        sa(c.g, 'transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') rotate(' + rot.toFixed(2) + ') scale(' + sc.toFixed(3) + ')');
        // the cards fly in from outside the frame, so they are never half faded
        sa(c.g, 'opacity', (p >= st ? 1 - clamp((rush - 0.55) / 0.45) : 0).toFixed(3));
        // the trails only live while the card is moving
        const sp = clamp(tw(p, st, st + 0.3) * (1 - tw(p, st + 0.24, st + 0.42)));
        c.trails.forEach((tr, k) => {
          const ang = Math.atan2(q[1] - 470, q[0] - 960) + Math.PI;
          sa(tr, 'opacity', (sp * (0.5 - k * 0.12)).toFixed(3));
          sa(tr, 'transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') rotate(' + ((ang * 180) / Math.PI).toFixed(1) + ') translate(' + (-6 - k * 18) + ',0)');
        });
      });
      // the ring blooms out of the place the cards vanished
      const ringU = tw(p, 0.7, 0.92, E.outCubic);
      rings.forEach((r, i) => {
        const k = clamp((ringU - i * 0.05) / 0.6);
        sa(r, 'r', (60 + k * 620).toFixed(1));
        sa(r, 'opacity', (ringU > 0 ? (1 - k) * 0.7 : 0).toFixed(3));
        sa(r, 'stroke-width', (4 + (1 - k) * 7).toFixed(1));
      });
      const wU = tw(p, 0.74, 0.88, E.outCubic);
      sa(word, 'opacity', wU.toFixed(3));
      sa(word, 'transform', 'translate(' + (-wU * 260).toFixed(1) + ',0) translate(960,610) scale(' + (0.86 + 0.14 * wU).toFixed(3) + ') translate(-960,-610)');
      sa(rule, 'width', (520 * tw(p, 0.78, 0.92, E.outCubic)).toFixed(1));
      note.set('三张卡翻飞聚拢 · 撞进中心炸成光环', tw(p, 0.8, 0.92));
    },
    cam(t, base) {
      return { ...base, s: base.s * (1 - 0.02 * tw(clamp((t - s.t0) / D), 0, 1)) };
    },
  };
}

// ---------- 3. circle match iris: the page opens from the circle of the first one ----------
function swCircleIris(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const CX = 1290,
    CY = 430,
    R0 = 216;
  const cid = 'swIris' + ++TR_UID;
  const defs = svg('defs', s.svg, {});
  const cp = svg('clipPath', defs, { id: cid });
  const iris = svg('circle', cp, { cx: CX, cy: CY, r: 0 });
  const pageA = stgPage(s.svg, { kind: 'chart', theme: 'light' });
  const pageB = svg('g', s.svg, { 'clip-path': 'url(#' + cid + ')', opacity: 0 });
  const inner = stgPage(pageB, { kind: 'chart', theme: 'dark' });
  // the ring that carries over from the first page to the second: same circle, one shape
  const ring = svg('circle', s.svg, { cx: CX, cy: CY, r: R0, fill: 'none', stroke: C.accent, 'stroke-width': 10, opacity: 0 });
  // and the bright rim that rides the opening hole
  const rim = svg('circle', s.svg, { cx: CX, cy: CY, r: R0, fill: 'none', stroke: C.accent, 'stroke-width': 5, opacity: 0 });
  const note = swNote(s);
  return {
    vig: '0', // the page carries its own vignette, the film level one would muddy it
    update(t) {
      const p = clamp((t - s.t0) / D);
      const open = tw(p, 0.2, 0.62, E.inOutCubic);
      const r = R0 + open * (1500 - R0);
      sa(iris, 'r', r.toFixed(1));
      sa(pageB, 'opacity', open > 0 ? 1 : 0);
      // the camera pushes through the circle: the new page rushes up behind the hole
      const push = tw(p, 0.2, 0.62, E.inOutCubic);
      sa(inner.g, 'transform', 'translate(' + CX + ',' + CY + ') scale(' + (1.22 - 0.22 * push).toFixed(4) + ') translate(' + -CX + ',' + -CY + ')');
      // the match circle marks the spot, then the bright rim rides the opening hole
      sa(ring, 'opacity', (clamp(tw(p, 0.08, 0.16)) * (1 - tw(p, 0.24, 0.36))).toFixed(3));
      sa(rim, 'r', r.toFixed(1));
      sa(rim, 'opacity', (clamp(tw(p, 0.16, 0.22)) * (1 - tw(p, 0.3, 0.52))).toFixed(3));
      pageA.update(t);
      inner.update(t);
      note.set('光圈从圆图里炸开 · 同一个圆接在下一个圆上', tw(p, 0.7, 0.84));
    },
    cam(t, base) {
      return { ...base, s: base.s * (1 + 0.04 * tw(clamp((t - s.t0) / D), 0, 1, E.outCubic)) };
    },
  };
}

// ---------- 4. bottom push stack wipe: the next page pushes the last one off the top ----------
function swBottomPush(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const defs = svg('defs', s.svg, {});
  const sh = svg('linearGradient', defs, { id: 'swPush' + TR_UID, x1: 0, y1: 0, x2: 0, y2: 1 });
  svg('stop', sh, { offset: 0, 'stop-color': '#0B0F14', 'stop-opacity': 0.55 });
  svg('stop', sh, { offset: 1, 'stop-color': '#0B0F14', 'stop-opacity': 0 });
  const a = svg('g', s.svg, {});
  const pageA = stgPage(a, { kind: 'editorial', theme: 'light' });
  const b = svg('g', s.svg, {});
  const pageB = stgPage(b, { kind: 'cards', theme: 'dark' });
  const c = svg('g', s.svg, {});
  const pageC = stgPage(c, { kind: 'chart', theme: 'hot' });
  // the shadow the incoming page casts on the one below it
  const shadowA = svg('rect', a, { x: -460, y: 0, width: 2840, height: 180, fill: 'url(#' + sh.id + ')', opacity: 0 });
  const shadowB = svg('rect', b, { x: -460, y: 0, width: 2840, height: 180, fill: 'url(#' + sh.id + ')', opacity: 0 });
  // the bright edge that carries the push
  const edgeA = svg('rect', b, { x: -460, y: 0, width: 2840, height: 12, fill: C.accent, opacity: 0 });
  const edgeB = svg('rect', c, { x: -460, y: 0, width: 2840, height: 12, fill: C.accent, opacity: 0 });
  const note = swNote(s);
  return {
    vig: '0', // the page carries its own vignette, the film level one would muddy it
    update(t) {
      const p = clamp((t - s.t0) / D);
      const p1 = tw(p, 0.06, 0.44, E.inOutCubic);
      const p2 = tw(p, 0.5, 0.88, E.inOutCubic);
      sa(a, 'transform', 'translate(0,' + (-p1 * 1080).toFixed(1) + ')');
      // the page that is pushing in comes slightly too close to the camera, then settles
      // the scale sits around the centre of the frame, so the page never slides out of it
      const kb = 1 + 0.05 * p1 * (1 - p2),
        kc = 1 + 0.05 * p2;
      sa(b, 'transform', 'translate(0,' + ((1 - p1) * 1080 - p2 * 1080).toFixed(1) + ') translate(960,540) scale(' + kb.toFixed(4) + ') translate(-960,-540)');
      sa(c, 'transform', 'translate(0,' + ((1 - p2) * 1080).toFixed(1) + ') translate(960,540) scale(' + kc.toFixed(4) + ') translate(-960,-540)');
      sa(shadowA, 'opacity', (p1 > 0 && p1 < 1 ? 0.9 * Math.min(1, (1 - p1) * 6) : 0).toFixed(3));
      sa(shadowB, 'opacity', (p2 > 0 && p2 < 1 ? 0.9 * Math.min(1, (1 - p2) * 6) : 0).toFixed(3));
      sa(edgeA, 'opacity', (p1 > 0 && p1 < 1 ? 0.95 : 0).toFixed(3));
      sa(edgeB, 'opacity', (p2 > 0 && p2 < 1 ? 0.95 : 0).toFixed(3));
      pageA.update(t);
      pageB.update(t);
      pageC.update(t);
      note.set('新页连底色从底边整屏上推 · 旧页被物理顶出画外', tw(p, 0.88, 0.96));
    },
  };
}

// ---------- 5. barn door split: the old page splits in two and slides away ----------
function swBarnDoor(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const lid = 'swDoor' + ++TR_UID;
  const defs = svg('defs', s.svg, {});
  const grad = svg('linearGradient', defs, { id: 'swDoorSh' + TR_UID, x1: 0, y1: 0, x2: 1, y2: 0 });
  svg('stop', grad, { offset: 0, 'stop-color': '#0B0F14', 'stop-opacity': 0.55 });
  svg('stop', grad, { offset: 1, 'stop-color': '#0B0F14', 'stop-opacity': 0 });
  const grad2 = svg('linearGradient', defs, { id: 'swDoorSh2' + TR_UID, x1: 1, y1: 0, x2: 0, y2: 0 });
  svg('stop', grad2, { offset: 0, 'stop-color': '#0B0F14', 'stop-opacity': 0.55 });
  svg('stop', grad2, { offset: 1, 'stop-color': '#0B0F14', 'stop-opacity': 0 });
  const cl = svg('clipPath', defs, { id: lid + 'L' });
  svg('rect', cl, { x: 0, y: 0, width: 960, height: 1080 });
  const cr = svg('clipPath', defs, { id: lid + 'R' });
  svg('rect', cr, { x: 960, y: 0, width: 960, height: 1080 });
  const back = svg('g', s.svg, {});
  const pageB = stgPage(back, { kind: 'cards', theme: 'hot' });
  const left = svg('g', s.svg, { 'clip-path': 'url(#' + lid + 'L)' });
  const pageL = stgPage(left, { kind: 'editorial', theme: 'light' });
  const right = svg('g', s.svg, { 'clip-path': 'url(#' + lid + 'R)' });
  const pageR = stgPage(right, { kind: 'editorial', theme: 'light' });
  // the shadow each door throws into the opening
  const shL = svg('rect', s.svg, { x: 900, y: 0, width: 60, height: 1080, fill: 'url(#' + grad.id + ')', opacity: 0 });
  const shR = svg('rect', s.svg, { x: 960, y: 0, width: 60, height: 1080, fill: 'url(#' + grad2.id + ')', opacity: 0 });
  const seam = svg('rect', s.svg, { x: 956, y: 0, width: 8, height: 1080, fill: C.accent, opacity: 0 });
  const note = swNote(s);
  return {
    vig: '0', // the page carries its own vignette, the film level one would muddy it
    update(t) {
      const p = clamp((t - s.t0) / D);
      const open = tw(p, 0.1, 0.46, E.outCubic);
      // the doors swing on their edge: a little skew reads as a hinge
      sa(left, 'transform', 'translate(' + (-open * 1120).toFixed(1) + ',0) skewY(' + (-open * 3.2).toFixed(2) + ')');
      sa(right, 'transform', 'translate(' + (open * 1120).toFixed(1) + ',0) skewY(' + (open * 3.2).toFixed(2) + ')');
      sa(shL, 'opacity', (open * 0.9).toFixed(3));
      sa(shR, 'opacity', (open * 0.9).toFixed(3));
      sa(seam, 'opacity', (Math.sin(open * Math.PI) * 0.95).toFixed(3));
      pageL.update(t);
      pageR.update(t);
      pageB.update(t);
      note.set('旧页裂成两半滑出 · 新页从中间迎上', tw(p, 0.62, 0.76));
    },
    cam(t, base) {
      // the camera pushes in behind the doors as they open
      const u = tw(clamp((t - s.t0) / D), 0.1, 0.6, E.outCubic);
      return { ...base, s: base.s * (1 + 0.05 * u) };
    },
  };
}

// ---------- 6. ink bleed reveal: a wet edge eats the old page ----------
function swInkBleed(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const rand = rng(o.seed || 31);
  const N = 200;
  const pts = [];
  const ph = [rand() * 6.28, rand() * 6.28, rand() * 6.28];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const r = 1 + 0.1 * Math.sin(5 * a + ph[0]) + 0.07 * Math.sin(11 * a + ph[1]) + 0.05 * Math.sin(23 * a + ph[2]);
    pts.push([960 + Math.cos(a) * r * 820, 540 + Math.sin(a) * r * 520]);
  }
  const d = 'M' + pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L') + ' Z';
  const cid = 'swBleed' + ++TR_UID;
  const defs = svg('defs', s.svg, {});
  const cp = svg('clipPath', defs, { id: cid });
  const cpPath = svg('path', cp, { d: d });
  const pageA = stgPage(s.svg, { kind: 'editorial', theme: 'light' });
  // the new page lives inside the bleeding edge, and the edge is what grows
  const bleed = svg('g', s.svg, { 'clip-path': 'url(#' + cid + ')', opacity: 0 });
  const pageB = stgPage(bleed, { kind: 'chart', theme: 'dark' });
  // the wet fringe: a wide dark band under the edge, then the bright rim on top of it
  const fringe = svg('path', s.svg, { d: d, fill: 'none', stroke: '#0B0F14', 'stroke-width': 44, 'stroke-linejoin': 'round', opacity: 0.35 });
  const wet = svg('path', s.svg, { d: d, fill: 'none', stroke: C.accent, 'stroke-width': 9, 'stroke-linejoin': 'round' });
  // droplets that run ahead of the edge
  const drops = [];
  for (let i = 0; i < 10; i++) {
    const a = rand() * Math.PI * 2,
      r = 0.7 + rand() * 0.5;
    drops.push({
      e: svg('circle', s.svg, { cx: (960 + Math.cos(a) * r * 820).toFixed(1), cy: (540 + Math.sin(a) * r * 520).toFixed(1), r: (5 + rand() * 16).toFixed(1), fill: C.accent, opacity: 0 }),
      ph: rand(),
    });
  }
  const note = swNote(s);
  return {
    vig: '0', // the page carries its own vignette, the film level one would muddy it
    update(t) {
      const p = clamp((t - s.t0) / D);
      const bleedU = tw(p, 0.14, 0.66, E.outCubic);
      const k = Math.max(0.001, bleedU);
      const wob = Math.sin(p * 9) * 1.4;
      const tf = 'translate(960,540) rotate(' + wob.toFixed(2) + ') scale(' + k.toFixed(4) + ') translate(-960,-540)';
      sa(cpPath, 'transform', tf);
      sa(wet, 'transform', tf);
      sa(fringe, 'transform', tf);
      sa(bleed, 'opacity', bleedU > 0 ? 1 : 0);
      // the old page holds until the ink has eaten it
      sa(pageA.g, 'opacity', (1 - tw(p, 0.6, 0.74)).toFixed(3));
      sa(wet, 'stroke-width', (9 + 8 * (1 - bleedU)).toFixed(1));
      sa(fringe, 'opacity', (0.12 + 0.3 * bleedU).toFixed(3));
      drops.forEach((dr) => {
        const u = clamp((bleedU - 0.35 + dr.ph * 0.2) * 3);
        sa(dr.e, 'opacity', (u * 0.9 * (1 - Math.max(0, bleedU - 0.8) * 5)).toFixed(3));
        sa(dr.e, 'r', (6 + dr.ph * 14).toFixed(1));
      });
      pageA.update(t);
      pageB.update(t);
      note.set('须状渗边洇开 · 旧景被墨吃掉，新景从湿边里长出来', tw(p, 0.74, 0.88));
    },
  };
}

// ---------- 7. tear streak: sixteen strips tear apart and the cut hides inside them ----------
function swTearStreak(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const rand = rng(o.seed || 37);
  const N = 16;
  const H = 1080 / N;
  const back = svg('g', s.svg, {});
  const pageB = stgPage(back, { kind: 'cards', theme: 'hot' });
  const strips = [];
  for (let i = 0; i < N; i++) {
    const cid = 'swTear' + ++TR_UID;
    const defs = svg('defs', s.svg, {});
    const cp = svg('clipPath', defs, { id: cid });
    svg('rect', cp, { x: 0, y: i * H, width: 1920, height: H + 1 });
    const g = svg('g', s.svg, { 'clip-path': 'url(#' + cid + ')' });
    const copy = stgPage(g, { kind: 'editorial', theme: 'light' });
    // the bright seam where the paper is about to give
    const edge = svg('rect', s.svg, { x: -10, y: i * H - 3, width: 1940, height: 6, fill: C.accent, opacity: 0 });
    strips.push({ g: g, copy: copy, edge: edge, dx: (rand() - 0.5) * 2, dy: i % 2 ? 1 : -1, i: i });
  }
  const note = swNote(s);
  return {
    vig: '0', // the page carries its own vignette, the film level one would muddy it
    update(t) {
      const p = clamp((t - s.t0) / D);
      const tear = tw(p, 0.16, 0.52, E.inQuad);
      const cut = tw(p, 0.52, 0.68, E.inCubic);
      strips.forEach((s2) => {
        // the strips shake, then pull apart, then the whole thing gives way
        sa(s2.g, 'opacity', (1 - clamp((p - 0.62) / 0.12)).toFixed(3));
        const j = Math.sin(p * 46 + s2.i * 1.7) * (1 - tear) * 12;
        const dx = s2.dx * tear * 230 + j + s2.dx * cut * 900;
        const dy = s2.dy * tear * 34;
        sa(s2.copy.g, 'transform', 'translate(' + dx.toFixed(1) + ',' + dy.toFixed(1) + ')');
        // the seam lights up just before the tear
        sa(s2.edge, 'opacity', (clamp((tear - 0.45) / 0.55) * 0.95 * (1 - cut)).toFixed(3));
        sa(s2.edge, 'transform', 'translate(' + dx.toFixed(1) + ',' + dy.toFixed(1) + ')');
      });
      // the old page is gone and the new one is under it
      sa(back, 'opacity', (1 - cut * 0.2).toFixed(3));
      pageB.update(t);
      strips.forEach((s2) => s2.copy.update(t));
      note.set('十六横条错位抖动 · 硬切藏在撕开的缝里', tw(p, 0.68, 0.82));
    },
  };
}
// ---------- 8. blinds slice: twelve blades turn into a wave and the page changes ----------
function swBlindsSlice(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const n = o.blades || 12;
  const BW = 1920 / n;
  const pageA = stgPage(s.svg, { kind: 'editorial', theme: 'light' });
  const blades = [];
  for (let i = 0; i < n; i++) {
    const cid = 'swBlind' + ++TR_UID;
    const defs = svg('defs', s.svg, {});
    const cp = svg('clipPath', defs, { id: cid });
    // the blade holds one column of the new page, in the place that column belongs
    svg('rect', cp, { x: i * BW, y: 0, width: BW, height: 1080 });
    const g = svg('g', s.svg, { 'clip-path': 'url(#' + cid + ')', opacity: 0 });
    const turn = svg('g', g, {});
    const inner = stgPage(turn, { kind: 'cards', theme: 'dark' });
    // the page is shifted so that this blade shows its own column, not the first one
    sa(inner.g, 'transform', 'translate(' + (-i * BW).toFixed(1) + ',0)');
    const light = svg('rect', turn, { x: BW - 7, y: 0, width: 7, height: 1080, fill: C.accent, opacity: 0 });
    blades.push({ g: g, turn: turn, inner: inner, light: light, i: i });
  }
  const note = swNote(s);
  return {
    vig: '0', // the page carries its own vignette, the film level one would muddy it
    update(t) {
      const p = clamp((t - s.t0) / D);
      blades.forEach((b, i) => {
        const st = 0.05 + (i / n) * 0.6;
        const u = clamp(tw(p, st, st + 0.26, E.inOutCubic));
        const ang = u * 180;
        const sx = Math.abs(Math.cos((ang * Math.PI) / 180));
        const c = i * BW + BW / 2;
        sa(b.turn, 'transform', 'translate(' + c.toFixed(1) + ',0) scale(' + Math.max(0.015, sx).toFixed(4) + ',1) translate(' + (-BW / 2).toFixed(1) + ',0)');
        sa(b.g, 'opacity', (u > 0.02 ? 1 : 0).toFixed(3));
        sa(b.light, 'opacity', (Math.sin((ang * Math.PI) / 180) * 0.95).toFixed(3));
        b.inner.update(t);
      });
      pageA.update(t);
      note.set('十二根叶片错峰翻面成波 · 波扫过的地方换成新页', tw(p, 0.82, 0.94));
    },
  };
}

// ---------- 9. mosaic reframe: twelve tiles keep changing their layout ----------
function swMosaicReframe(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const TW = 380,
    TH = 250;
  const grid = [];
  for (let i = 0; i < 12; i++) {
    const c = i % 4,
      r = Math.floor(i / 4);
    grid.push([150 + c * (TW + 40), 120 + r * (TH + 40), TW, TH]);
  }
  const mosaic = [
    [150, 300, 760, 500],
    [950, 140, 380, 230],
    [1370, 140, 380, 230],
    [950, 400, 380, 230],
    [1370, 400, 380, 230],
    [950, 660, 380, 230],
    [1370, 660, 380, 230],
    [150, 840, 380, 180],
    [570, 840, 380, 180],
    [990, 920, 380, 110],
    [1410, 920, 340, 110],
    [150, 120, 540, 150],
  ];
  const diagonal = [];
  for (let i = 0; i < 12; i++) diagonal.push([180 + i * 132, 120 + i * 66, 330, 210]);
  const tiles = [];
  for (let i = 0; i < 12; i++) {
    const g = svg('g', s.svg, {});
    const sh = svg('rect', g, { x: 8, y: 12, width: TW, height: TH, rx: 14, fill: '#000000', opacity: 0.4 });
    const r = svg('rect', g, { x: 0, y: 0, width: TW, height: TH, rx: 14, fill: '#0B0F14', stroke: 'rgba(246,248,254,0.22)', 'stroke-width': 2 });
    // the content of the tile: it scales with the tile, so it never stretches
    const inner = svg('g', g, {});
    const bar = svg('rect', inner, { x: 22, y: 22, width: TW * 0.42, height: 14, rx: 7, fill: C.accent });
    const l1 = svg('rect', inner, { x: 22, y: 64, width: TW - 60, height: 10, rx: 5, fill: 'rgba(246,248,254,0.4)' });
    const l2 = svg('rect', inner, { x: 22, y: 90, width: (TW - 60) * 0.62, height: 10, rx: 5, fill: 'rgba(246,248,254,0.24)' });
    tiles.push({ g: g, r: r, sh: sh, inner: inner, bar: bar, l1: l1, l2: l2, i: i });
  }
  const note = swNote(s);
  return {
    update(t) {
      const p = clamp((t - s.t0) / D);
      const u1 = tw(p, 0.14, 0.38, E.outCubic);
      const u2 = tw(p, 0.5, 0.74, E.outCubic);
      const u3 = tw(p, 0.8, 0.96, E.outCubic);
      tiles.forEach((tl, i) => {
        const st = (i % 4) * 0.06 + Math.floor(i / 4) * 0.02;
        const a = clamp((u1 - st) / (1 - st));
        const b = clamp((u2 - st) / (1 - st));
        const A = grid[i],
          B = mosaic[i],
          Cc = diagonal[i];
        const x = lerp(lerp(A[0], B[0], a), Cc[0], b);
        const y = lerp(lerp(A[1], B[1], a), Cc[1], b);
        const w = lerp(lerp(A[2], B[2], a), Cc[2], b);
        const h = lerp(lerp(A[3], B[3], a), Cc[3], b);
        // the last beat: the tile the accent marks swells once more
        const sc3 = 1 + 0.035 * u3 * (i === 0 ? 1 : 0);
        sa(tl.g, 'transform', 'translate(' + (x + w / 2).toFixed(1) + ',' + (y + h / 2).toFixed(1) + ') scale(' + sc3.toFixed(4) + ') translate(' + (-w / 2).toFixed(1) + ',' + (-h / 2).toFixed(1) + ')');
        sa(tl.r, 'width', w.toFixed(1));
        sa(tl.r, 'height', h.toFixed(1));
        sa(tl.sh, 'width', w.toFixed(1));
        sa(tl.sh, 'height', h.toFixed(1));
        // the content keeps its shape: it scales down with the tile
        const sc = Math.min(w / TW, h / TH);
        sa(tl.inner, 'transform', 'scale(' + sc.toFixed(4) + ')');
        // the tile the accent marks is the one that carries the story
        const feature = i === 0 ? a : 0;
        sa(tl.r, 'fill', mixc('#0B0F14', C.accent, feature * 0.88));
        sa(tl.bar, 'fill', feature > 0.2 ? '#0B0F14' : C.accent);
        sa(tl.l1, 'fill', feature > 0.2 ? 'rgba(11,15,20,0.55)' : 'rgba(246,248,254,0.4)');
        sa(tl.l2, 'fill', feature > 0.2 ? 'rgba(11,15,20,0.3)' : 'rgba(246,248,254,0.24)');
      });
      note.set('十二张瓦片在网格、瀑布与对角串之间连续变形', tw(p, 0.9, 0.98));
    },
    cam(t, base) {
      return { ...base, x: base.x - 40 * tw(clamp((t - s.t0) / D), 0, 1) };
    },
  };
}

// ---------- 10. line carry: the progress line carries the camera into the next card ----------
function swLineCarry(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const A = svg('g', s.svg, {});
  const pageA = stgPage(A, { kind: 'editorial', theme: 'light' });
  // the line that carries on, turns the corner and frames the next scene
  const line = svg('path', s.svg, {
    d: 'M110,1005 L2180,1005 L2180,180 L2510,180 L2510,430',
    fill: 'none',
    stroke: C.accent,
    'stroke-width': 8,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    opacity: 0,
  });
  const LEN = 3475;
  sa(line, 'stroke-dasharray', LEN.toFixed(0));
  // the next page waits one frame width to the right; the camera rides the line into it
  const PAN = 1500;
  const B = svg('g', s.svg, { opacity: 0, transform: 'translate(' + PAN + ',0)' });
  const pageB = stgPage(B, { kind: 'cards', theme: 'hot' });
  // the corner the line turns into: the frame of the card it lands on
  const frame = svg('rect', B, { x: 1010, y: 160, width: 760, height: 700, rx: 22, fill: 'none', stroke: C.accent, 'stroke-width': 8, opacity: 0 });
  const note = swNote(s, B);
  return {
    vig: '0', // the page carries its own vignette, the film level one would muddy it
    update(t) {
      const p = clamp((t - s.t0) / D);
      const lineU = tw(p, 0.03, 0.42, E.outCubic);
      sa(line, 'opacity', lineU > 0 ? 1 : 0);
      sa(line, 'stroke-dashoffset', (LEN * (1 - lineU)).toFixed(1));
      sa(B, 'opacity', tw(p, 0.5, 0.68).toFixed(3));
      sa(frame, 'opacity', (tw(p, 0.62, 0.8) * 0.95).toFixed(3));
      pageA.update(t);
      pageB.update(t);
      note.set('进度线冲出画面 · 镜头跟线横移，线拐角围出新场景', tw(p, 0.8, 0.92));
    },
    cam(t, base) {
      // the camera rides the line: the content slides left, the next page comes in
      const u = tw(clamp((t - s.t0) / D), 0.42, 0.8, E.inOutCubic);
      return { ...base, x: base.x + u * PAN };
    },
  };
}

// ---------- 11. gradient transition: the ground changes from linear to radial to conic ----------
function swGradientTransition(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const INKC = '#0B0F14',
    PAPC = '#F6F8FE',
    ACCC = '#C6FF3D';
  const W = 3840;
  const defs = svg('defs', s.svg, {});
  // the mask that eats the old page: a soft edge that moves across the frame
  const mg = svg('linearGradient', defs, { id: 'swWm' + TR_UID, x1: 0, y1: 0, x2: 1, y2: 0 });
  svg('stop', mg, { offset: 0.0, 'stop-color': '#FFFFFF' });
  svg('stop', mg, { offset: 0.6, 'stop-color': '#FFFFFF' });
  svg('stop', mg, { offset: 0.68, 'stop-color': '#000000' });
  svg('stop', mg, { offset: 1.0, 'stop-color': '#000000' });
  const mask = svg('mask', defs, { id: 'swMaskW' + TR_UID, maskUnits: 'userSpaceOnUse' });
  const mrect = svg('rect', mask, { x: -2700, y: -300, width: W, height: 1680, fill: 'url(#' + mg.id + ')' });
  const pageB = stgPage(s.svg, { kind: 'chart', theme: 'dark' });
  const pageA = svg('g', s.svg, { mask: 'url(#' + mask.id + ')' });
  const pA = stgPage(pageA, { kind: 'editorial', theme: 'light' });
  // the band that carries the edge: one accent line inside a soft sweep
  const lin = svg('linearGradient', defs, { id: 'swLin' + TR_UID, x1: 0, y1: 0, x2: 1, y2: 0 });
  const ls = [
    { o: 0, c: INKC },
    { o: 0.34, c: INKC },
    { o: 0.5, c: ACCC },
    { o: 0.66, c: PAPC },
    { o: 1, c: PAPC },
  ];
  const linStops = ls.map((x) => svg('stop', lin, { offset: x.o, 'stop-color': x.c }));
  const rad = svg('radialGradient', defs, { id: 'swRad' + TR_UID, cx: 0.5, cy: 0.5, r: 0.62 });
  const radStops = ls.map((x) => svg('stop', rad, { offset: x.o, 'stop-color': x.c }));
  const band = svg('g', s.svg, {});
  const linBand = svg('rect', band, { x: -160, y: -300, width: 320, height: 1680, fill: 'url(#' + lin.id + ')' });
  const radBand = svg('rect', band, { x: -160, y: -300, width: 320, height: 1680, fill: 'url(#' + rad.id + ')', opacity: 0 });
  // conic: a fan of wedges, the closest an svg can get, cut to the width of the band
  const clipC = svg('clipPath', defs, { id: 'swFan' + TR_UID });
  svg('rect', clipC, { x: -160, y: -300, width: 320, height: 1680 });
  const conic = svg('g', band, { opacity: 0, 'clip-path': 'url(#' + clipC.id + ')' });
  const WED = 24,
    CX = 160,
    CY = 540;
  for (let i = 0; i < WED; i++) {
    const a0 = (i / WED) * Math.PI * 2,
      a1 = ((i + 1.04) / WED) * Math.PI * 2;
    const R = 1500;
    const p0 = [CX + Math.cos(a0) * R, CY + Math.sin(a0) * R];
    const p1 = [CX + Math.cos(a1) * R, CY + Math.sin(a1) * R];
    const k = i / (WED - 1);
    const col = k < 0.34 ? mixc(INKC, ACCC, k / 0.34) : k < 0.67 ? mixc(ACCC, PAPC, (k - 0.34) / 0.33) : mixc(PAPC, INKC, (k - 0.67) / 0.33);
    svg('path', conic, { d: 'M' + CX + ',' + CY + ' L' + p0[0].toFixed(1) + ',' + p0[1].toFixed(1) + ' L' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1) + ' Z', fill: col });
  }
  const core = svg('rect', band, { x: -3, y: -300, width: 6, height: 1680, fill: ACCC });
  const note = swNote(s);
  return {
    vig: '0', // the page carries its own vignette, the film level one would muddy it
    update(t) {
      const p = clamp((t - s.t0) / D);
      // the seam runs from the right edge to the left edge
      const seam = lerp(2120, -200, tw(p, 0.02, 0.82, E.inOutCubic));
      sa(mrect, 'x', (seam - W * 0.65).toFixed(1));
      sa(band, 'transform', 'translate(' + seam.toFixed(1) + ',0)');
      // linear: the angle turns and the accent stop travels
      const a = tw(p, 0.0, 0.26, E.inOutCubic);
      sa(lin, 'gradientTransform', 'rotate(' + (a * 120).toFixed(1) + ' 0.5 0.5)');
      linStops[2].setAttribute('offset', (0.34 + a * 0.32).toFixed(3));
      // radial: the centre slides and the radius breathes
      const b = tw(p, 0.22, 0.5, E.inOutCubic);
      sa(rad, 'cx', (0.2 + b * 0.6).toFixed(3));
      sa(rad, 'cy', (0.3 + b * 0.4).toFixed(3));
      sa(rad, 'r', (0.5 + b * 0.35).toFixed(3));
      radStops[2].setAttribute('offset', (0.34 + b * 0.32).toFixed(3));
      // conic: the fan spins
      const c = tw(p, 0.46, 0.74, E.inOutCubic);
      sa(conic, 'transform', 'translate(' + CX + ',' + CY + ') rotate(' + (c * 220).toFixed(1) + ') translate(' + -CX + ',' + -CY + ')');
      sa(linBand, 'opacity', (1 - tw(p, 0.2, 0.3)).toFixed(3));
      sa(radBand, 'opacity', (tw(p, 0.22, 0.32) * (1 - tw(p, 0.46, 0.58))).toFixed(3));
      sa(conic, 'opacity', tw(p, 0.48, 0.6).toFixed(3));
      sa(core, 'opacity', (0.55 + 0.45 * Math.sin(p * 26)).toFixed(3));
      pA.update(t);
      pageB.update(t);
      note.set('linear → radial → conic · 渐变带着接缝扫过两页之间', tw(p, 0.86, 0.96));
    },
  };
}

// ---------- 12. hidden cut: two pages slam together and the cut hides in the impact ----------
function swHiddenCut(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const A = svg('g', s.svg, {});
  const pageA = stgPage(A, { kind: 'editorial', theme: 'light' });
  const B = svg('g', s.svg, {});
  const pageB = stgPage(B, { kind: 'cards', theme: 'dark' });
  const C = svg('g', s.svg, { opacity: 0 });
  const pageC = stgPage(C, { kind: 'chart', theme: 'hot' });
  const flash = svg('rect', s.svg, { x: -460, y: -460, width: 2840, height: 2000, fill: '#FFFFFF', opacity: 0 });
  const ring = svg('circle', s.svg, { cx: 960, cy: 540, r: 40, fill: 'none', stroke: C.accent, 'stroke-width': 8, opacity: 0 });
  // the shock lines that fly out of the impact
  const rays = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.2;
    rays.push(svg('line', s.svg, {
      x1: 960 + Math.cos(a) * 90, y1: 540 + Math.sin(a) * 90,
      x2: 960 + Math.cos(a) * 90, y2: 540 + Math.sin(a) * 90,
      stroke: C.accent, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0,
    }));
  }
  const note = swNote(s);
  return {
    vig: '0', // the page carries its own vignette, the film level one would muddy it
    update(t) {
      const p = clamp((t - s.t0) / D);
      const a = tw(p, 0.04, 0.46, E.inCubic);
      const b = tw(p, 0.1, 0.5, E.inCubic);
      // both pages are on screen from the first frame, and they slam into each other
      sa(A, 'transform', 'translate(' + (lerp(1180, 0, a)).toFixed(1) + ',0)');
      sa(B, 'transform', 'translate(' + (lerp(-1180, 0, b)).toFixed(1) + ',0)');
      const hit = clamp(tw(p, 0.5, 0.56));
      sa(C, 'opacity', (hit * 0.9).toFixed(3));
      sa(flash, 'opacity', (hit * (1 - tw(p, 0.56, 0.68)) * 0.85).toFixed(3));
      // the shock ring: it is born on the impact, rides over the flash and runs out
      const ringU = tw(p, 0.5, 0.9, E.outCubic);
      sa(ring, 'r', (56 + ringU * 980).toFixed(1));
      sa(ring, 'opacity', (ringU > 0 ? Math.min(1, (1 - ringU) * 6) * 0.95 : 0).toFixed(3));
      sa(ring, 'stroke-width', (13 * (1 - ringU) + 2).toFixed(1));
      rays.forEach((r, i) => {
        const u = clamp((ringU - i * 0.01) * 1.4);
        const a2 = (i / rays.length) * Math.PI * 2 + 0.2;
        const r0 = 90 + u * 140,
          r1 = 90 + u * 620;
        sa(r, 'x1', (960 + Math.cos(a2) * r0).toFixed(1));
        sa(r, 'y1', (540 + Math.sin(a2) * r0).toFixed(1));
        sa(r, 'x2', (960 + Math.cos(a2) * r1).toFixed(1));
        sa(r, 'y2', (540 + Math.sin(a2) * r1).toFixed(1));
        sa(r, 'opacity', (u > 0 && u < 1 ? (1 - u) * 0.8 : 0).toFixed(3));
      });
      pageA.update(t);
      pageB.update(t);
      pageC.update(t);
      note.set('对撞开屏 · 撞击那一帧把剪切藏了起来', tw(p, 0.84, 0.94));
    },
    cam(t, base) {
      const p = clamp((t - s.t0) / D);
      const hit = clamp(tw(p, 0.5, 0.56));
      const sh = hit * (1 - tw(p, 0.56, 0.78)) * 26;
      return {
        ...base,
        s: base.s * (1 + hit * 0.05),
        x: base.x + sh * Math.sin((t - s.t0) * 61),
        y: base.y + sh * 0.7 * Math.sin((t - s.t0) * 73 + 2),
      };
    },
  };
}

// ---------- 13. white flash logo: a flash turns the metal wordmark into a flat one ----------
function swWhiteFlashLogo(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const word = 'SOLGRID';
  const WS = 186;
  const cx = 960,
    cy = 560;
  const letters = tLetters(s, word, { family: 'Archivo', size: WS, weight: 800, cx: cx });
  // the metal wordmark: paper on black, with a band of light running over it
  const metal = svg('g', s.svg, {});
  letters.forEach((L) => {
    const e = svg('text', metal, { x: L.x, y: cy + WS * 0.36, 'font-family': 'Archivo', 'font-size': WS, 'font-weight': 800, fill: '#F6F8FE' });
    e.textContent = L.ch;
  });
  const bandId = 'swBand' + ++TR_UID;
  const defs = svg('defs', s.svg, {});
  const cp = svg('clipPath', defs, { id: bandId });
  const band = svg('rect', cp, { x: -1200, y: cy - 170, width: 160, height: 340, transform: 'rotate(-18 ' + cx + ' ' + cy + ')' });
  const sheen = svg('g', s.svg, { 'clip-path': 'url(#' + bandId + ')' });
  letters.forEach((L) => {
    const e = svg('text', sheen, { x: L.x, y: cy + WS * 0.36, 'font-family': 'Archivo', 'font-size': WS, 'font-weight': 800, fill: C.accent });
    e.textContent = L.ch;
  });
  const icon = brandIcon(s.svg, { h: 250, color: '#F6F8FE' });
  sa(icon, 'transform', 'translate(' + cx + ',' + (cy - 268) + ')');
  // the flat wordmark that the flash leaves behind: the same shape, no metal
  const flat = svg('g', s.svg, { opacity: 0 });
  letters.forEach((L) => {
    const e = svg('text', flat, { x: L.x, y: cy + WS * 0.36, 'font-family': 'Archivo', 'font-size': WS, 'font-weight': 800, fill: C.accent, stroke: 'rgba(11,15,20,0.6)', 'stroke-width': 2.5 });
    e.textContent = L.ch;
  });
  const flatIcon = brandIcon(s.svg, { h: 250, color: C.accent });
  sa(flatIcon, 'transform', 'translate(' + cx + ',' + (cy - 268) + ')');
  const flash = svg('rect', s.svg, { x: -460, y: -460, width: 2840, height: 2000, fill: '#FFFFFF', opacity: 0 });
  const ring = svg('circle', s.svg, { cx: cx, cy: cy, r: 60, fill: 'none', stroke: C.accent, 'stroke-width': 6, opacity: 0 });
  const note = swNote(s);
  return {
    update(t) {
      const p = clamp((t - s.t0) / D);
      const charge = tw(p, 0.02, 0.36, E.inOutCubic);
      const f = tw(p, 0.36, 0.44, E.outQuad);
      const back = tw(p, 0.44, 0.62, E.outCubic);
      // the sheen sweeps in from the right and closes on the centre
      const bx = lerp(cx + 1100, cx, charge);
      sa(band, 'x', bx.toFixed(1));
      sa(sheen, 'opacity', (1 - tw(p, 0.4, 0.5)).toFixed(3));
      sa(flash, 'opacity', (f * (1 - back)).toFixed(3));
      // the flash turns the metal into a flat mark
      sa(metal, 'opacity', (1 - f).toFixed(3));
      sa(icon, 'opacity', (1 - f).toFixed(3));
      // the mark drifts closer while the sheen runs over it
      const drift = 1 + 0.035 * charge;
      sa(metal, 'transform', 'translate(' + cx + ',' + cy + ') scale(' + drift.toFixed(4) + ') translate(' + -cx + ',' + -cy + ')');
      sa(icon, 'transform', 'translate(' + cx + ',' + (cy - 268) + ') scale(' + drift.toFixed(4) + ')');
      sa(flat, 'opacity', f.toFixed(3));
      sa(flatIcon, 'opacity', f.toFixed(3));
      sa(flat, 'transform', 'translate(' + cx + ',' + cy + ') scale(' + (0.94 + 0.06 * f).toFixed(4) + ') translate(' + -cx + ',' + -cy + ')');
      // the bloom ring that runs out of the flash
      const ru = tw(p, 0.4, 0.82, E.outCubic);
      sa(ring, 'r', (60 + ru * 900).toFixed(1));
      sa(ring, 'opacity', (ru > 0 ? Math.min(1, (1 - ru) * 5) * 0.9 : 0).toFixed(3));
      sa(ring, 'stroke-width', (10 * (1 - ru) + 2).toFixed(1));
      note.set('白闪过曝 · 同一位置已经是扁平版字标', tw(p, 0.78, 0.9));
    },
    cam(t, base) {
      const p = clamp((t - s.t0) / D);
      const f = tw(p, 0.36, 0.44, E.outQuad);
      return { ...base, s: base.s * (1 + 0.06 * f) };
    },
  };
}

// ---------- 14. mask wipe: the camera goes through a window in the page ----------
function swMaskWipe(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const cid = 'swMask' + ++TR_UID;
  const defs = svg('defs', s.svg, {});
  const cp = svg('clipPath', defs, { id: cid });
  const win = svg('rect', cp, { x: 640, y: 320, width: 640, height: 440, rx: 28 });
  const pageA = stgPage(s.svg, { kind: 'editorial', theme: 'light' });
  const hole = svg('g', s.svg, { 'clip-path': 'url(#' + cid + ')' });
  const pageB = stgPage(hole, { kind: 'chart', theme: 'dark' });
  const frame = svg('rect', s.svg, { x: 640, y: 320, width: 640, height: 440, rx: 28, fill: 'none', stroke: C.accent, 'stroke-width': 7, opacity: 0 });
  const note = swNote(s);
  return {
    vig: '0', // the page carries its own vignette, the film level one would muddy it
    update(t) {
      const p = clamp((t - s.t0) / D);
      // two moves: the camera flies through the window, then the new scene settles as a page
      const rush = tw(p, 0.16, 0.58, E.inOutCubic);
      const settle = tw(p, 0.58, 0.9, E.inOutCubic);
      const k = lerp(0.14, 1.9, rush) + 1.5 * settle;
      const sc = lerp(1, 2.6, rush) * lerp(1, 1.02 / 2.6, settle);
      sa(win, 'transform', 'translate(960,540) scale(' + k.toFixed(4) + ') translate(-960,-540)');
      sa(pageB.g, 'transform', 'translate(960,540) scale(' + sc.toFixed(4) + ') translate(-960,-540)');
      sa(frame, 'transform', 'translate(960,540) scale(' + k.toFixed(4) + ') translate(-960,-540)');
      sa(frame, 'opacity', (tw(p, 0.16, 0.3) * (1 - tw(p, 0.54, 0.72)) * 0.95).toFixed(3));
      sa(pageA.g, 'opacity', (1 - tw(p, 0.6, 0.84)).toFixed(3));
      pageA.update(t);
      pageB.update(t);
      note.set('镜头穿过窗形遮罩 · 下一场从窗口里接上来', tw(p, 0.86, 0.96));
    },
    cam(t, base) {
      const u = tw(clamp((t - s.t0) / D), 0.18, 0.8, E.inOutCubic);
      return { ...base, s: base.s * (1 + 0.1 * u) };
    },
  };
}
const SWAP = {
  cardFlip: swCardFlip,
  cardFlock: swCardFlock,
  circleIris: swCircleIris,
  bottomPush: swBottomPush,
  barnDoor: swBarnDoor,
  inkBleed: swInkBleed,
  tearStreak: swTearStreak,
  blindsSlice: swBlindsSlice,
  mosaicReframe: swMosaicReframe,
  lineCarry: swLineCarry,
  gradientTransition: swGradientTransition,
  hiddenCut: swHiddenCut,
  whiteFlashLogo: swWhiteFlashLogo,
  maskWipe: swMaskWipe,
};

// Swap: a scene hands over to the next one. Two pages on the dark stage, and the handover
// itself is the effect: a flip, an iris, a push, a tear.
export class Swap extends Scene {
  build() {
    const f = this.f,
      o = this.o,
      r = this.root;
    this.pre = o.pre ?? 0.03;
    f.ground(this.t0 - this.pre, this.t1, C.bg);
    this.noGrid = true;
    this.svg = svg('svg', r, {
      class: 'full abs',
      viewBox: '0 0 1920 1080',
      style: 'overflow:visible',
    });
    svg('rect', this.svg, { x: -460, y: -460, width: 2840, height: 2000, fill: C.bg });
    // the stage grid: the ground the pages stand on
    const grid = svg('g', this.svg, { opacity: 0.55 });
    for (let x = 0; x <= 1920; x += 120)
      svg('line', grid, { x1: x, y1: -460, x2: x, y2: 1540, stroke: 'rgba(246,248,254,0.05)', 'stroke-width': 1.5 });
    for (let y = -460; y <= 1540; y += 120)
      svg('line', grid, { x1: -460, y1: y, x2: 2460, y2: y, stroke: 'rgba(246,248,254,0.05)', 'stroke-width': 1.5 });
    const fn = SWAP[o.style || 'cardFlip'] || SWAP.cardFlip;
    this.d = fn(this, o);
  }
  update(t) {
    this.d.update(t);
  }
  cam(t) {
    const base = stgCam(this)(t);
    // an effect may add its own camera: the push of a handover, the shake of an impact
    return this.d && this.d.cam ? this.d.cam(t, base) : base;
  }
  vigOpacity() {
    // a page of the product paints its own vignette; without a page the stage keeps the film level one
    return this.d && this.d.vig ? this.d.vig : '1';
  }
}

// ---------- 1. fracture fly out: the pieces gather, then leave faster than they came ----------
function otFractureFlyout(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const rand = rng(o.seed || 41);
  const N = o.shards || 150;
  const shards = [];
  for (let i = 0; i < N; i++) {
    const ang = (i / N) * Math.PI * 2;
    const r = 300 + (rand() - 0.5) * 70;
    const tx = 960 + Math.cos(ang) * r;
    const ty = 540 + Math.sin(ang) * r * 0.62;
    const g = svg('g', s.svg, { opacity: 0 });
    const w = 16 + rand() * 26;
    svg('path', g, {
      d: 'M' + (-w / 2).toFixed(1) + ',' + (-w / 2).toFixed(1) + ' L' + (w / 2).toFixed(1) + ',' + (-w / 4).toFixed(1) + ' L' + (w / 6).toFixed(1) + ',' + (w / 2).toFixed(1) + ' Z',
      fill: C.paper,
    });
    shards.push({
      g: g,
      tx: tx,
      ty: ty,
      sx: 160 + rand() * 1700,
      sy: 80 + rand() * 920,
      rot: rand() * 360,
      spin: (rand() - 0.5) * 900,
      st: rand() * 0.1,
    });
  }
  const ring = svg('ellipse', s.svg, { cx: 960, cy: 540, rx: 300, ry: 186, fill: 'none', stroke: C.accent, 'stroke-width': 6, opacity: 0 });
  const note = dText(s.svg, '', 190, 990, { size: 25, weight: 600, fill: 'rgba(246,248,254,0.45)' });
  return {
    update(t) {
      const p = clamp((t - s.t0) / D);
      const inU = tw(p, 0.04, 0.4, E.outCubic);
      const outU = tw(p, 0.52, 0.9, E.inQuad);
      shards.forEach((sh) => {
        const u = clamp((inU - sh.st) / (1 - sh.st));
        const bx = lerp(sh.sx, sh.tx, u);
        const by = lerp(sh.sy, sh.ty, u);
        const dx = bx - 960,
          dy = by - 540;
        const len = Math.max(1, Math.hypot(dx, dy));
        const x = bx + (dx / len) * outU * outU * 1900;
        const y = by + (dy / len) * outU * outU * 1900;
        const rot = sh.rot + sh.spin * (u * 0.6 + outU * outU * 1.4);
        const sc = (0.7 + 0.3 * u) * (1 + outU * 0.6);
        sa(sh.g, 'transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') rotate(' + rot.toFixed(1) + ') scale(' + sc.toFixed(3) + ')');
        sa(sh.g, 'opacity', (clamp(u * 3) * (1 - outU)).toFixed(3));
      });
      sa(ring, 'opacity', (clamp(tw(p, 0.3, 0.42)) * (1 - tw(p, 0.5, 0.62))).toFixed(3));
      sa(note, 'opacity', tw(p, 0.2, 0.34).toFixed(3));
      note.textContent = '碎片先聚成一个形，再反向加速旋转飞出画面';
    },
  };
}

// ---------- 2. text as mask: the wordform takes the screen over ----------
function otTextAsMask(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const word = o.mark || 'SOLGRID';
  const WS = 300;
  const cid = 'otMask' + ++TR_UID;
  const defs = svg('defs', s.svg, {});
  const cp = svg('clipPath', defs, { id: cid });
  const ct = svg('text', cp, { x: 960, y: 660, 'font-family': 'Archivo', 'font-size': WS, 'font-weight': 800, 'text-anchor': 'middle', fill: '#000000' });
  ct.textContent = word;
  // the world that is only visible inside the letters
  const inner = svg('g', s.svg, { 'clip-path': 'url(#' + cid + ')' });
  const rand = rng(o.seed || 53);
  for (let i = 0; i < 90; i++) {
    const x = 120 + rand() * 1680;
    const y = 160 + rand() * 700;
    const w = 30 + rand() * 150;
    const h = 12 + rand() * 26;
    svg('rect', inner, { x: x, y: y, width: w, height: h, rx: 4, fill: i % 9 === 0 ? C.accent : i % 3 === 0 ? '#F6F8FE' : 'rgba(246,248,254,0.46)' });
  }
  const outline = svg('text', s.svg, { x: 960, y: 660, 'font-family': 'Archivo', 'font-size': WS, 'font-weight': 800, 'text-anchor': 'middle', fill: 'none', stroke: C.paper, 'stroke-width': 4, opacity: 0 });
  const note = dText(s.svg, '', 190, 990, { size: 25, weight: 600, fill: 'rgba(246,248,254,0.45)' });
  return {
    update(t) {
      const p = clamp((t - s.t0) / D);
      const zoom = tw(p, 0.24, 0.82, E.inQuad);
      const k = 1 + (Math.pow(2, 10 * zoom) - 1) * 0.019;
      sa(inner, 'transform', 'translate(960,540) scale(' + k.toFixed(4) + ') translate(-960,-540)');
      sa(inner, 'opacity', (0.55 + 0.45 * clamp(tw(p, 0.2, 0.36))).toFixed(3));
      sa(outline, 'opacity', (tw(p, 0.02, 0.14) * (1 - tw(p, 0.2, 0.34)) * 0.8).toFixed(3));
      sa(outline, 'transform', 'translate(960,540) scale(' + (1 + zoom * 0.5).toFixed(4) + ') translate(-960,-540)');
      sa(note, 'opacity', (tw(p, 0.04, 0.16) * (1 - tw(p, 0.22, 0.34))).toFixed(3));
      note.textContent = '字腔里的世界随字形指数冲入 · 最后一帧接管全屏';
    },
  };
}

// ---------- 3. orbit outtake: the title rides the ring, then goes out of focus ----------
function otOrbitOuttake(s, o) {
  const D = Math.max(0.001, s.t1 - s.t0);
  const RX = 640,
    RY = 180;
  const ring = svg('ellipse', s.svg, { cx: 960, cy: 540, rx: RX, ry: RY, fill: 'none', stroke: C.accent, 'stroke-width': 5 });
  const ring2 = svg('ellipse', s.svg, { cx: 960, cy: 540, rx: RX * 0.62, ry: RY * 0.62, fill: 'none', stroke: 'rgba(246,248,254,0.16)', 'stroke-width': 2 });
  const title = svg('g', s.svg, {});
  const t1 = svg('text', title, { x: 0, y: 0, 'font-family': 'Archivo', 'font-size': 120, 'font-weight': 800, fill: C.paper, 'text-anchor': 'middle' });
  t1.textContent = o.title || 'SOLGRID';
  const t2 = svg('text', title, { x: 0, y: 76, 'font-family': 'JBM', 'font-size': 34, 'font-weight': 500, fill: 'rgba(246,248,254,0.55)', 'text-anchor': 'middle' });
  t2.textContent = o.sub || 'the effect library';
  const dot = svg('circle', s.svg, { cx: 0, cy: 0, r: 12, fill: '#F6F8FE' });
  const note = dText(s.svg, '', 190, 990, { size: 25, weight: 600, fill: 'rgba(246,248,254,0.45)' });
  return {
    update(t) {
      const p = clamp((t - s.t0) / D);
      const orbit = tw(p, 0.0, 0.52, E.lin);
      const settle = tw(p, 0.52, 0.72, E.inOutCubic);
      const leave = tw(p, 0.72, 0.94, E.inCubic);
      // the title rides the ring and comes to rest at the front
      const a = lerp(-Math.PI * 1.6, Math.PI * 0.5, orbit);
      const a2 = lerp(a, Math.PI * 0.5, settle);
      const x = 960 + Math.cos(a2) * RX;
      const y = 540 + Math.sin(a2) * RY;
      const depth = (Math.sin(a2) + 1) / 2;
      const sc = lerp(0.72, 1, depth);
      sa(title, 'transform', 'translate(' + x.toFixed(1) + ',' + (y - 60).toFixed(1) + ') scale(' + sc.toFixed(3) + ')');
      sa(title, 'opacity', ((0.4 + 0.6 * depth) * (1 - leave)).toFixed(3));
      sa(title, 'style', 'filter: blur(' + (leave * 16).toFixed(1) + 'px)');
      const da = a2 + Math.PI;
      sa(dot, 'cx', (960 + Math.cos(da) * RX).toFixed(1));
      sa(dot, 'cy', (540 + Math.sin(da) * RY).toFixed(1));
      sa(dot, 'opacity', (1 - leave * 0.8).toFixed(3));
      sa(ring, 'opacity', (0.95 - leave * 0.55).toFixed(3));
      sa(note, 'opacity', (tw(p, 0.06, 0.2) * (1 - tw(p, 0.6, 0.74))).toFixed(3));
      note.textContent = '整行字跟着轨道转 · 末段失焦淡出，把画面交出去';
    },
  };
}

const OUTTAKE = {
  fractureFlyout: otFractureFlyout,
  textAsMask: otTextAsMask,
  orbitOuttake: otOrbitOuttake,
};

// Outtake: the exit of a film. Three ways to leave the frame - the pieces fly out, the
// wordform takes the screen, or the line goes out of focus.
export class Outtake extends Scene {
  build() {
    const f = this.f,
      o = this.o,
      r = this.root;
    this.pre = o.pre ?? 0.03;
    f.ground(this.t0 - this.pre, this.t1, C.bg);
    this.noGrid = true;
    this.svg = svg('svg', r, {
      class: 'full abs',
      viewBox: '0 0 1920 1080',
      style: 'overflow:visible',
    });
    svg('rect', this.svg, { x: -460, y: -460, width: 2840, height: 2000, fill: C.bg });
    const fn = OUTTAKE[o.style || 'fractureFlyout'] || OUTTAKE.fractureFlyout;
    this.d = fn(this, o);
  }
  update(t) {
    this.d.update(t);
  }
  cam(t) {
    return stgCam(this)(t);
  }
}
