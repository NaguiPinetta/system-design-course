// Project-only drawings for Lesson 4.6 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the restaurant stations (s01-s03), the front door with the application layer behind it
// (s04-s06), the six-service board (s07-s11), the modular monolith (s12-s14), the two-part pipeline (s15),
// name tags for service discovery (s16-s19). Generic helpers copied from Lessons 3.4 and 0.4.
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // ---- fading groups: SVG group + HTML labels share one opacity (keys: [t, to, dur] applied in order)
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }), k: (el) => (el && els.push(el), el),
          text: (s, x, y, t0, o) => { const el = WB.text(s, x, y, t0, o); els.push(el); return el; },
          then(t1, v, d = 0.6) { G.keys.push([t1, v, d]); return G; } };
        list.push(G); return G;
      },
      apply(t) {
        for (const G of list) {
          let v = 1;
          for (const [t1, to, d] of G.keys) v = v + (to - v) * MG.prog(t, t1, d, 'inOutCubic');
          G.g.style.opacity = v; G.els.forEach((el) => (el.style.opacity = v));
        }
      },
    };
  }
  function shift(G, dx, dy) {
    G.g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
    G.els.forEach((el) => (el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`));
  }

  // ---- small drawings
  function dashLine(x1, y1, x2, y2, t0, dur, o = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1), dash = o.dash || 22, gap = o.gap || 14;
    const n = Math.max(1, Math.floor((len + gap) / (dash + gap))), step = (len - n * dash) / Math.max(1, n - 1) + dash;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    for (let k = 0; k < n; k++) {
      const a = k * (n > 1 ? step : 0), b = a + dash;
      WB.line(x1 + ux * a, y1 + uy * a, x1 + ux * Math.min(len, b), y1 + uy * Math.min(len, b), t0 + (dur * k) / n, Math.max(0.05, dur / n), P(o, { amp: 0.5 }));
    }
  }
  function dashArrow(x1, y1, x2, y2, t0, dur, o = {}) {
    const L = o.head || 18, a = Math.atan2(y2 - y1, x2 - x1);
    dashLine(x1, y1, x2 - Math.cos(a) * 4, y2 - Math.sin(a) * 4, t0, dur, o);
    WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { amp: 0.5 }));
  }
  function dashRect(x, y, w, h, t0, dur, o = {}) {
    const per = 2 * (w + h), d = (s) => (dur * s) / per;
    dashLine(x, y, x + w, y, t0, d(w), o); dashLine(x + w, y, x + w, y + h, t0 + d(w), d(h), o);
    dashLine(x + w, y + h, x, y + h, t0 + d(w + h), d(w), o); dashLine(x, y + h, x, y, t0 + d(2 * w + h), d(h), o);
  }
  // A tinted rect the scene fades itself (opacity starts at 0).
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  // A small moving token: a filled dot the scene places. Returns the circle.
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const place = (el, x, y, op = 1) => { el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1)); el.style.opacity = op; };
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  function bubble(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 40], [x + 40, y + h], [x, y + h]], t0, o.dur || 0.6, P(o, { closed: true, amp: 1.2 }));
  }
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  function heart(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    return WB.path(`M${k(0, 26)} C${k(-40, -2)} ${k(-34, -34)} ${k(-14, -30)} C${k(-6, -28)} ${k(0, -20)} ${k(0, -14)} C${k(0, -20)} ${k(6, -28)} ${k(14, -30)} C${k(34, -34)} ${k(40, -2)} ${k(0, 26)}`,
      t0, o.dur || 0.4, P(o, { w: o.w || 5 }));
  }
  function pulse(x1, y, x2, t0, dur, o = {}) {
    const m = (x1 + x2) / 2;
    return WB.poly([[x1, y], [m - 30, y], [m - 18, y - 10], [m - 8, y + 20], [m + 4, y - 36], [m + 14, y + 12], [m + 24, y], [x2, y]], t0, dur, P(o, { amp: 0.5 }));
  }
  function lock(cx, y, t, o = {}, s = 1) { const a = 30 * s, b = 50 * s, h = 64 * s;
    WB.path(`M${cx - a} ${y} L${cx - a} ${y - 16 * s} A${a} ${a} 0 0 1 ${cx + a} ${y - 16 * s} L${cx + a} ${y}`, t, 0.35, P(o));
    WB.rect(cx - b, y, 2 * b, h, t + 0.25, 0.35, P(o)); WB.circle(cx, y + h * 0.42, 7 * s, t + 0.55, 0.15, P(o, { w: 4 })); }
  function lens(cx, cy, r, t, o = {}) { WB.circle(cx, cy, r, t, 0.4, P(o, { w: o.w || 7 }));
    WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t + 0.35, 0.2, P(o, { w: (o.w || 7) + 2 })); }
  function stopwatch(cx, cy, r, t, o = {}) { WB.circle(cx, cy, r, t, 0.4, P(o));
    WB.line(cx, cy - r, cx, cy - r - 14, t + 0.3, 0.1, P(o)); WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t + 0.35, 0.1, P(o));
    WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t + 0.45, 0.15, P(o, { w: 5 })); }
  // A name tag (a luggage label): pointed left end with a hole. Label written inside if given.
  function tag(x, y, w, h, t, o = {}) {
    WB.poly([[x, y + h / 2], [x + 32, y], [x + w, y], [x + w, y + h], [x + 32, y + h]], t, 0.45, P(o, { w: o.w || 5, closed: true, amp: 1 }));
    WB.circle(x + 26, y + h / 2, 6, t + 0.4, 0.15, P(o, { w: 4 }));
    if (o.label) return WB.text(o.label, x + 40 + (w - 40) / 2, y + h / 2 - (o.size || 38) * 0.6, t + 0.3, { align: 'center', size: o.size || 38, color: o.lc });
  }
  // Release: an arrow up out of a short base line.
  function release(cx, cy, s, t0, o = {}) {
    WB.line(cx - 34 * s, cy + 40 * s, cx + 34 * s, cy + 40 * s, t0, 0.2, P(o));
    WB.arrow(cx, cy + 30 * s, cx, cy - 40 * s, t0 + 0.15, 0.3, P(o, { head: 18 * s }));
  }
  function bell(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 26 * s} ${cy + 20 * s} L${cx - 22 * s} ${cy - 8 * s} Q${cx - 20 * s} ${cy - 32 * s} ${cx} ${cy - 32 * s} Q${cx + 20 * s} ${cy - 32 * s} ${cx + 22 * s} ${cy - 8 * s} L${cx + 26 * s} ${cy + 20 * s} Z`, t0, 0.4, P(o));
    WB.circle(cx, cy + 28 * s, 5 * s, t0 + 0.35, 0.12, P(o, { w: 4 }));
  }
  // A load balancer: a circle with a fork of three arrows.
  function router(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    [-0.6, 0, 0.6].forEach((a, k) => WB.arrow(cx - r * 0.45, cy, cx + r * 0.6 * Math.cos(a), cy + r * 0.6 * Math.sin(a), t0 + 0.35 + k * 0.08, 0.15, P(o, { w: 4, head: 10 })));
  }
  // A cog: circle with eight teeth.
  function cog(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o)); WB.circle(cx, cy, r * 0.35, t0 + 0.3, 0.15, P(o, { w: 4 }));
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4;
      WB.line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r + 14), cy + Math.sin(a) * (r + 14), t0 + 0.3 + k * 0.03, 0.08, P(o, { w: o.w || 7 })); }
  }
  // Code: a few indented lines (muted) starting at (x, y).
  function code(x, y, w, n, t0, o = {}) {
    const ind = [0, 1, 1, 2, 1, 0];
    for (let k = 0; k < n; k++) { const i = ind[k % ind.length], x1 = x + i * 30, x2 = x + w * (0.55 + 0.4 * ((k * 37) % 10) / 10);
      WB.line(x1, y + k * 30, Math.max(x1 + 40, x2), y + k * 30, t0 + k * 0.1, 0.2, P(o, { w: 5, color: o.color || mu })); }
  }
  // A small document.
  function doc(x, y, t0, o = {}) {
    const w = o.dw || 56, h = o.dh || 70;
    if (o.fresh) WB.fill(x + 3, y + 3, w - 14, h - 6, t0 + 0.25, 0.3, 'var(--tint)', { opacity: 0.55, parent: o.parent });
    DRAW.doc(x, y, w, h, t0, { w: o.w || 5, lines: o.lines == null ? 2 : o.lines, parent: o.parent, color: o.color });
  }
  // A small database cylinder.
  const sdb = (cx, y, t0, o = {}) => DRAW.db(cx, y, o.dw || 56, o.dh || 34, t0, P(o, { w: o.w || 5 }));
  // A door: frame, panel and knob. (x, y) top-left.
  function door(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    WB.rect(x + w * 0.16, y + h * 0.1, w * 0.68, h * 0.34, t0 + 0.4, 0.3, P(o, { w: 4, color: mu }));
    WB.rect(x + w * 0.16, y + h * 0.52, w * 0.68, h * 0.34, t0 + 0.5, 0.3, P(o, { w: 4, color: mu }));
    WB.circle(x + w * 0.84, y + h * 0.5, 8, t0 + 0.6, 0.15, P(o, { w: 6 }));
  }
  // A capsule (pill) outline.
  function pill(x, y, w, h, t0, o = {}) {
    const r = h / 2;
    WB.path(`M${x + r} ${y} L${x + w - r} ${y} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} L${x + r} ${y + h} A${r} ${r} 0 0 1 ${x + r} ${y}`, t0, o.dur || 0.8, P(o, { w: o.w || 7 }));
  }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, glow, dot, place, person, bubble, warn, heart, pulse, lock, lens, stopwatch,
    tag, release, bell, router, cog, code, doc, sdb, door, pill, mu, P };
})();

// ---- the restaurant (s01-s03): three stations, each a box with a label, an icon, a cook, a tool and a fridge.
(function () {
  const SC = window.SC, mu = 'var(--muted)', P = SC.P;
  const STN = { cx: [370, 960, 1550], y: 170, w: 480, h: 470, names: ['grill', 'pastry corner', 'cold kitchen'] };
  function grill(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 60 * s, cy - 30 * s, 120 * s, 50 * s, t0, 0.35, P(o));
    [-30, 0, 30].forEach((d, k) => WB.line(cx + (d - 16) * s, cy + 14 * s, cx + (d + 16) * s, cy - 24 * s, t0 + 0.3 + k * 0.08, 0.12, P(o, { w: 4 })));
    [-36, 0, 36].forEach((d, k) => WB.path(`M${cx + d * s} ${cy + 66 * s} Q${cx + (d - 14) * s} ${cy + 48 * s} ${cx + d * s} ${cy + 32 * s}`, t0 + 0.55 + k * 0.08, 0.15, P(o, { w: 4 })));
  }
  function cake(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 60 * s, cy + 6 * s, 120 * s, 46 * s, t0, 0.35, P(o));
    WB.rect(cx - 38 * s, cy - 32 * s, 76 * s, 38 * s, t0 + 0.3, 0.3, P(o));
    WB.line(cx, cy - 34 * s, cx, cy - 62 * s, t0 + 0.55, 0.12, P(o, { w: 5 }));
    WB.path(`M${cx} ${cy - 66 * s} Q${cx - 8 * s} ${cy - 76 * s} ${cx} ${cy - 88 * s} Q${cx + 8 * s} ${cy - 76 * s} ${cx} ${cy - 66 * s}`, t0 + 0.65, 0.15, P(o, { w: 4 }));
  }
  function snow(cx, cy, s, t0, o = {}) {
    [0, 60, 120].forEach((a, k) => { const r = (a * Math.PI) / 180, dx = Math.cos(r) * 50 * s, dy = Math.sin(r) * 50 * s;
      WB.line(cx - dx, cy - dy, cx + dx, cy + dy, t0 + k * 0.12, 0.2, P(o)); });
    [0, 60, 120, 180, 240, 300].forEach((a, k) => { const r = (a * Math.PI) / 180, ex = cx + Math.cos(r) * 34 * s, ey = cy + Math.sin(r) * 34 * s;
      WB.poly([[ex + Math.cos(r + 0.75) * 14 * s, ey + Math.sin(r + 0.75) * 14 * s], [ex, ey], [ex + Math.cos(r - 0.75) * 14 * s, ey + Math.sin(r - 0.75) * 14 * s]], t0 + 0.4 + k * 0.05, 0.12, P(o, { w: 4, amp: 0.3 })); });
  }
  function pan(cx, cy, t0, o = {}) {
    WB.circle(cx - 10, cy, 34, t0, 0.35, P(o, { ry: 16 })); WB.line(cx + 24, cy - 4, cx + 70, cy - 18, t0 + 0.3, 0.15, P(o, { w: 7 }));
  }
  function oven(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o)); WB.rect(x + w * 0.18, y + h * 0.36, w * 0.64, h * 0.46, t0 + 0.3, 0.25, P(o, { w: 4 }));
    [0.25, 0.5, 0.75].forEach((f, k) => WB.circle(x + w * f, y + h * 0.17, 5, t0 + 0.45 + k * 0.05, 0.1, P(o, { w: 4 })));
  }
  function knife(cx, cy, t0, o = {}) {
    WB.poly([[cx - 60, cy], [cx + 20, cy - 4], [cx + 30, cy + 14], [cx - 60, cy + 14]], t0, 0.3, P(o, { closed: true, amp: 0.6 }));
    WB.line(cx + 30, cy + 6, cx + 70, cy + 6, t0 + 0.25, 0.15, P(o, { w: 9 }));
  }
  function fridge(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o)); WB.line(x, y + h * 0.36, x + w, y + h * 0.36, t0 + 0.3, 0.15, P(o, { w: 5 }));
    WB.line(x + w * 0.2, y + h * 0.12, x + w * 0.2, y + h * 0.26, t0 + 0.4, 0.1, P(o, { w: 5 }));
    WB.line(x + w * 0.2, y + h * 0.46, x + w * 0.2, y + h * 0.64, t0 + 0.45, 0.1, P(o, { w: 5 }));
  }
  const icon = [grill, cake, snow];
  const tool = [(cx, t, o) => pan(cx - 10, 580, t, o), (cx, t, o) => oven(cx - 70, 520, 120, 92, t, o), (cx, t, o) => knife(cx - 10, 570, t, o)];
  // at: { box: [t,t,t], label, icon, cook, tool, fridge } (each an array of three times, or a number for all)
  function stations(at, F, o = {}) {
    const T = (key, i) => (Array.isArray(at[key]) ? at[key][i] : at[key]);
    return STN.cx.map((cx, i) => {
      WB.seed(400 + i * 17);
      const G = F.group(o.tOut == null ? Infinity : o.tOut);
      const x = cx - STN.w / 2;
      WB.rect(x, STN.y, STN.w, STN.h, T('box', i), 0.6, G.o({ w: 7 }));
      G.text(STN.names[i], cx, STN.y + 14, T('label', i), { align: 'center', size: 46 });
      icon[i](cx, 320, 0.8, T('icon', i), G.o({ w: 5 }));
      if (T('cook', i) != null) SC.person(cx - 160, 612, T('cook', i), { s: 0.7, parent: G.g });
      if (T('tool', i) != null) tool[i](cx, T('tool', i), G.o({ w: 5 }));
      if (T('fridge', i) != null) fridge(cx + 90, 430, 110, 182, T('fridge', i), G.o({ w: 5 }));
      return G;
    });
  }
  SC.STN = STN; SC.stations = stations; SC.kitchen = { grill, cake, snow, pan, oven, knife, fridge };
})();

// ---- the front door board (s04-s06): a person outside, the door with its three parts, the application layer.
(function () {
  const SC = window.SC, mu = 'var(--muted)';
  const FD = { px: 150, py: 640, door: [420, 280, 170, 320], app: { x: 800, y: 190, w: 980, h: 620 }, items: [1030, 1300, 1570] };
  // at: { person, door, cdn, proxy, lb, app, code, access, chunks, model }; F a fader. Returns the groups.
  function frontBoard(at, F, opt = {}) {
    const out = {};
    WB.seed(611);
    const GP = (out.person = F.group());
    SC.person(FD.px, FD.py, at.person, { s: 0.95, parent: GP.g });
    WB.arrow(220, 470, 400, 470, at.person + 0.5, 0.35, GP.o({ w: 5, head: 18 }));
    const GD = (out.door = F.group());
    const [dx, dy, dw, dh] = FD.door;
    SC.door(dx, dy, dw, dh, at.door, GD.o());
    GD.text('front door', dx + dw / 2, 196, at.door + 0.2, { align: 'center', size: 48 });
    [['CDN', at.cdn], ['reverse proxy', at.proxy], ['load balancer', at.lb]].forEach(([s, t], k) => {
      if (t == null) return; GD.text(s, dx + dw / 2, 640 + k * 62, t, { align: 'center', size: 40, color: mu }); });
    if (at.app != null) {
      WB.seed(612);
      const GA = (out.app = F.group());
      const A = FD.app;
      WB.rect(A.x, A.y, A.w, A.h, at.app, 0.7, GA.o({ w: 7 }));
      GA.text('application layer', A.x + A.w / 2, A.y + 20, at.app + 0.3, { align: 'center', size: 56 });
      WB.arrow(610, 470, 780, 470, at.app - 0.2, 0.3, GA.o({ w: 5, head: 18 }));
      if (opt.workSeed) WB.seed(opt.workSeed);
      const GW = (out.work = F.group());
      if (at.code != null) { SC.code(A.x + 120, A.y + 140, 420, 5, at.code, GW.o());
        SC.cog(A.x + 720, A.y + 190, 44, at.code + 0.3, GW.o({ w: 6 })); SC.cog(A.x + 830, A.y + 250, 30, at.code + 0.5, GW.o({ w: 5 })); }
      const I = FD.items, iy = 560;
      if (at.access != null) { SC.lock(I[0], iy, at.access, GW.o()); GW.text('access', I[0], 660, at.access + 0.3, { align: 'center', size: 42 }); }
      if (at.chunks != null) { SC.doc(I[1] - 50, iy - 30, at.chunks, { dw: 76, dh: 96, parent: GW.g, lines: 3 }); SC.lens(I[1] + 30, iy + 40, 28, at.chunks + 0.3, GW.o({ w: 6 }));
        GW.text('chunks', I[1], 660, at.chunks + 0.3, { align: 'center', size: 42 }); }
      if (at.model != null) { DRAW.cloud(I[2], iy + 30, at.model, GW.o({ r: 1.1, w: 6 })); GW.text('model', I[2], 660, at.model + 0.3, { align: 'center', size: 42 }); }
    }
    WB.seed(99);
    return out;
  }
  // s05's additions: the split line, door copies, a cog on the door, the calm person's bubble.
  function frontExtras(at, F) {
    const out = {}; WB.seed(631);
    const S = (out.split = F.group());
    if (at.split != null) SC.dashLine(700, 170, 700, 870, at.split, 0.8, S.o({ w: 7, color: 'var(--accent)' }));
    const C = (out.copies = F.group());
    const [dx, dy, dw, dh] = FD.door;
    if (at.copies != null) [1, 2].forEach((k) => { WB.poly([[dx + dw, dy + 0], [dx + dw + 22 * k, dy - 10 * k], [dx + 22 * k, dy - 10 * k], [dx, dy]], at.copies + k * 0.25, 0.35, C.o({ w: 5, color: 'var(--muted)', amp: 0.6 }));
      WB.line(dx + dw + 22 * k, dy - 10 * k, dx + dw + 22 * k, dy + dh - 10 * k, at.copies + 0.2 + k * 0.25, 0.3, C.o({ w: 5, color: 'var(--muted)' })); });
    if (at.cog != null) SC.cog(345, 330, 24, at.cog, C.o({ w: 5 }));
    const B = (out.calm = F.group());
    if (at.calm != null) { SC.bubble(70, 290, 170, 110, at.calm, B.o({ w: 5 })); DRAW.tick(130, 345, at.calm + 0.5, { w: 7, parent: B.g }); }
    WB.seed(97); return out;
  }
  SC.FD = FD; SC.frontBoard = frontBoard; SC.frontExtras = frontExtras;
})();

// ---- the six-service board (s07-s11): two rows of three boxes joined by a network line between the rows,
// each with its own small database. at: { box, db, bus, name } (numbers or arrays of six).
(function () {
  const SC = window.SC, mu = 'var(--muted)';
  const MS = { cx: [480, 960, 1440, 480, 960, 1440], cy: [320, 320, 320, 650, 650, 650], w: 300, h: 130, bus: 485,
    names: ['ingestion', 'chunking', 'embedding', 'retrieval', 'answer', 'access'] };
  function services(at, F, o = {}) {
    const T = (key, i) => (Array.isArray(at[key]) ? at[key][i] : at[key]);
    const out = { boxes: [], net: null };
    MS.cx.forEach((cx, i) => {
      WB.seed(700 + i * 13);
      const G = F.group(), cy = MS.cy[i], top = i < 3;
      WB.rect(cx - MS.w / 2, cy - MS.h / 2, MS.w, MS.h, T('box', i), 0.5, G.o({ w: 7 }));
      if (T('name', i) != null) G.text(MS.names[i], cx, cy - 26, T('name', i), { align: 'center', size: 42 });
      if (T('db', i) != null) SC.sdb(cx + MS.w / 2 + 50, cy - 14, T('db', i), G.o({ dw: 54, dh: 30 }));
      out.boxes.push(G);
    });
    if (at.bus != null) {
      WB.seed(790);
      const N = (out.net = F.group());
      WB.line(260, MS.bus, 1700, MS.bus, at.bus, 0.7, N.o({ w: 5, color: mu }));
      MS.cx.forEach((cx, i) => { const top = i < 3;
        WB.line(cx, top ? MS.cy[i] + MS.h / 2 : MS.cy[i] - MS.h / 2, cx, MS.bus, at.bus + 0.3 + i * 0.06, 0.2, N.o({ w: 5, color: mu })); });
      if (o.netLabel !== false) N.text('network', 150, MS.bus - 26, at.bus + 0.4, { align: 'center', size: 38, color: mu });
    }
    WB.seed(98);
    return out;
  }
  // A token moving from service a to service b along the network (p 0..1). Returns [x, y].
  function route(a, b, p) {
    const ya = MS.cy[a] + (a < 3 ? MS.h / 2 : -MS.h / 2), yb = MS.cy[b] + (b < 3 ? MS.h / 2 : -MS.h / 2);
    const pts = [[MS.cx[a], ya], [MS.cx[a], MS.bus], [MS.cx[b], MS.bus], [MS.cx[b], yb]];
    const L = [0]; for (let k = 1; k < pts.length; k++) L.push(L[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    const d = p * L[L.length - 1]; let k = 1; while (k < pts.length - 1 && L[k] < d) k++;
    const f = (d - L[k - 1]) / Math.max(1, L[k] - L[k - 1]);
    return [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f];
  }
  SC.MS = MS; SC.services = services; SC.route = route;
})();

// ---- the modular monolith (s12-s14): one big box split into modules by thick lines, entry points on the borders.
(function () {
  const SC = window.SC, mu = 'var(--muted)';
  // box {x,y,w,h}; names (or n); at: { box, div, names, code, ports }.
  function monolith(B, n, at, G, o = {}) {
    const W = B.w / n, s = o.s || 1;
    WB.rect(B.x, B.y, B.w, B.h, at.box, 0.7, G.o({ w: o.w || 8 }));
    for (let k = 1; k < n; k++) if (at.div != null) WB.line(B.x + k * W, B.y + 6, B.x + k * W, B.y + B.h - 6, at.div + k * 0.15, 0.3, G.o({ w: o.dw || 6 }));
    if (o.names && at.names != null) o.names.forEach((s2, k) => G.text(s2, B.x + W * (k + 0.5), B.y + 22, (Array.isArray(at.names) ? at.names[k] : at.names + k * 0.2), { align: 'center', size: o.size || 40 }));
    if (at.code != null) for (let k = 0; k < n; k++) SC.code(B.x + k * W + 30, B.y + B.h * 0.36, W - 60, 4, at.code + k * 0.12, G.o());
    if (at.ports != null) for (let k = 1; k < n; k++) { const x = B.x + k * W, y = B.y + B.h * 0.8;
      WB.circle(x, y, 16 * s, at.ports + k * 0.12, 0.2, G.o({ w: 5 }));
      WB.arrow(x - W * 0.35, y, x - 22, y, at.ports + 0.4 + k * 0.12, 0.2, G.o({ w: 5, head: 14 })); }
  }
  SC.monolith = monolith;
})();

// ---- pointer highlights (copied from Lesson 3.4's lib/marks.js): a light tint in and out over a named thing.
(function () {
  const HL = [];
  function hl(x, y, w, h, t0, o = {}) { const MIN = 50000; let hold = o.hold != null ? o.hold : 1.0;
    if (MARK.T) { const last = MARK.T - 0.3 - 0.75; if (t0 + hold > last) { hold = Math.max(0.2, last - t0); t0 = Math.min(t0, last - hold); } }
    let op = Math.min(0.45, Math.max(o.opacity || 0.35, MIN / (w * h)));
    const el = WB.fill(x, y, w, h, t0, 0.35, o.color || 'var(--tint)', { opacity: op, parent: o.parent, rx: o.rx });
    HL.push({ el, t0, hold, op }); return el; }
  function marks(t) { for (const m of HL) m.el.style.opacity = m.op * (1 - MG.prog(t, m.t0 + 0.35 + m.hold, 0.4, 'inOutCubic')); }
  window.MARK = { hl, marks, T: 0 };
})();
