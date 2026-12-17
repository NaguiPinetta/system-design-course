// Project-only drawings for Lesson 7.4 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads:
//   - the dry cleaner (s01, s02): counter, cleaning machine, the ticket, the three ways to hear back.
//   - the job board (s02-s04, s10): a job box with a spinning gear in the middle, what starts it on the left,
//     the result going back on the right (to a person). The gear is "a job" in every later scene.
//   - the event board (s05, s06, s09): sources on the left, a queue, a worker gear, the results store.
//   - the schedule board (s07-s09, s16): a scheduler clock with a moon (nightly), the worker gear.
//   - the results board (s11-s13): the caller (laptop) on the left, the job service (server + gear) on the right,
//     the status store (s13) in between.
//   - "twice" (s12, s16, s20): two copies of the same thing.
// Helpers copied from Lessons 4.1 and 6.3 (fader, shift, dashes, arc, glow, dot, token, place, travel, gear,
// bell, hourglass, bubble, warn, eye, restart, padlock).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); if (parent) parent.appendChild(e); return e; };

  // Start index for NARR.at: a word index, or a phrase said earlier (the search starts at that phrase).
  function from(key, f) {
    if (typeof f !== 'string') return f || 0;
    const ws = NARR.words(key).words, n = (s) => s.toLowerCase().replace(/[^a-z']/g, ''), ps = f.split(/\s+/).map(n);
    for (let i = 0; i <= ws.length - ps.length; i++) if (ps.every((x, j) => n(ws[i + j].w) === x)) return i;
    throw new Error('phrase not found: ' + f);
  }

  // ---- fading groups: SVG group + HTML labels share one opacity (keys: [t, to, dur] applied in order)
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }), k: (e) => (e && els.push(e), e),
          text: (s, x, y, t0, o) => { const e = WB.text(s, x, y, t0, o); els.push(e); return e; },
          then(t1, v, d = 0.6) { G.keys.push([t1, v, d]); return G; } };
        list.push(G); return G;
      },
      apply(t) {
        for (const G of list) {
          let v = 1;
          for (const [t1, to, d] of G.keys) v = v + (to - v) * MG.prog(t, t1, d, 'inOutCubic');
          G.g.style.opacity = v; G.els.forEach((e) => (e.style.opacity = v));
        }
      },
    };
  }
  function shift(G, dx, dy) {
    G.g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
    G.els.forEach((e) => (e.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`));
  }

  // ---- dashes and arcs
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
  function arc(x1, y1, x2, y2, bend, t0, dur, o = {}) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend;
    const e = WB.path(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, t0, dur, P(o, { w: o.w || 5 }));
    if (o.head !== false) {
      const a = Math.atan2(y2 - my, x2 - mx), L = o.hl || 18;
      WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { w: o.w || 5, amp: 0.4 }));
    }
    return e;
  }
  function arcAt(x1, y1, x2, y2, bend, p) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend, q = 1 - p;
    return [q * q * x1 + 2 * q * p * mx + p * p * x2, q * q * y1 + 2 * q * p * my + p * p * y2];
  }

  // ---- tokens the scene moves itself
  function glow(x, y, w, h, parent, rx = 8) {
    const e = el('rect', { x, y, width: w, height: h, rx, fill: 'var(--tint)' });
    e.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(e, p.firstChild); return e;
  }
  function dot(parent, r = 14, color = 'var(--ink)') {
    const e = el('circle', { r, fill: color }, parent || WB.group()); e.style.opacity = 0; return e;
  }
  const placeDot = (e, x, y, op = 1) => { e.setAttribute('cx', x.toFixed(1)); e.setAttribute('cy', y.toFixed(1)); e.style.opacity = op; };
  // A small document token (centred on 0,0).
  function token(parent, s = 1, color = 'var(--ink)', tinted = false) {
    const g = el('g', {});
    el('path', { d: `M${-16 * s} ${-20 * s} L${8 * s} ${-20 * s} L${16 * s} ${-12 * s} L${16 * s} ${20 * s} L${-16 * s} ${20 * s} Z`,
      fill: tinted ? 'var(--tint)' : 'var(--ground)', 'fill-opacity': tinted ? 0.35 : 1, stroke: color, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
    [-6, 4].forEach((y) => el('line', { x1: -9 * s, x2: 9 * s, y1: y * s, y2: y * s, stroke: mu, 'stroke-width': 3 }, g));
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // A small envelope token (a message), w x h centred on 0,0.
  function msg(parent, s = 1, color = 'var(--ink)') {
    const g = el('g', {}), w = 56 * s, h = 38 * s;
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 4, fill: 'var(--ground)', stroke: color, 'stroke-width': 4 }, g);
    el('path', { d: `M${-w / 2} ${-h / 2} L0 ${h * 0.1} L${w / 2} ${-h / 2}`, fill: 'none', stroke: color, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  const place = (g, x, y, op = 1, s = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`); g.style.opacity = op; };
  function travel(g, t, t0, t1, a, b, tEnd = Infinity, s = 1) {
    if (t < t0 || t > tEnd) { g.style.opacity = 0; return; }
    const p = MG.prog(t, t0, t1 - t0, 'inOutCubic');
    place(g, a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, Math.min(1, (t - t0) / 0.15, tEnd < Infinity ? (tEnd - t) / 0.15 : 1), s);
  }

  // ---- pictures
  function gearPts(cx, cy, r) {
    const pts = [], n = 8;
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, b = a + Math.PI / n * 0.5, c = a + Math.PI / n, d2 = c + Math.PI / n * 0.5;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(b) * r * 1.3, cy + Math.sin(b) * r * 1.3],
        [cx + Math.cos(c) * r * 1.3, cy + Math.sin(c) * r * 1.3], [cx + Math.cos(d2) * r, cy + Math.sin(d2) * r]); }
    return pts;
  }
  // A gear that can spin: returns spin(t, angleDeg). Drawn in its own group (inside o.parent).
  function gear(cx, cy, r, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.poly(gearPts(cx, cy, r), t0, o.d || 0.6, { w: o.w || 6, color: o.color, closed: true, amp: 0.6, parent: g });
    WB.circle(cx, cy, r * 0.38, t0 + (o.d || 0.6) * 0.8, 0.2, { w: 5, color: o.color, parent: g });
    return (deg) => g.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);
  }
  // The job box: a rounded box with a spinning gear and a label under it. Returns { spin, label }.
  function jobBox(cx, cy, t0, o = {}) {
    const w = o.bw || 280, h = o.bh || 220, d = o.d || 1;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.5 * d, P(o, { w: o.w || 7 }));
    const spin = gear(cx, cy - 6, o.r || 56, t0 + 0.3 * d, { parent: o.parent, d: 0.5 * d, color: o.gc });
    const label = o.label === false ? null : WB.text(o.label || 'job', cx, cy + h / 2 + 12, t0 + 0.4 * d, { align: 'center', size: o.size || 46 });
    return { spin, label };
  }
  function bell(cx, cy, s, t0, o = {}) {
    const X = (v) => cx + v * s, Y = (v) => cy + v * s;
    WB.path(`M${X(-60)} ${Y(50)} L${X(-46)} ${Y(30)} L${X(-44)} ${Y(-14)} C${X(-44)} ${Y(-70)} ${X(44)} ${Y(-70)} ${X(44)} ${Y(-14)} L${X(46)} ${Y(30)} L${X(60)} ${Y(50)} Z`, t0, 0.5, P(o));
    WB.circle(X(0), Y(64), 12 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    WB.line(X(0), Y(-56), X(0), Y(-70), t0 + 0.55, 0.1, P(o, { w: 5 }));
  }
  function hourglass(cx, cy, h, t0, o = {}) {
    const w = h * 0.62, d = o.d == null ? 1 : o.d;
    WB.line(cx - w - 8, cy - h, cx + w + 8, cy - h, t0, 0.2 * d, P(o));
    WB.line(cx - w - 8, cy + h, cx + w + 8, cy + h, t0 + 0.1 * d, 0.2 * d, P(o));
    WB.poly([[cx - w, cy - h], [cx - 6, cy - 4], [cx - 6, cy + 4], [cx - w, cy + h]], t0 + 0.2 * d, 0.35 * d, P(o, { amp: 0.8 }));
    WB.poly([[cx + w, cy - h], [cx + 6, cy - 4], [cx + 6, cy + 4], [cx + w, cy + h]], t0 + 0.25 * d, 0.35 * d, P(o, { amp: 0.8 }));
    const g = o.parent || WB.group();
    const top = el('path', { fill: 'var(--tint)' }), bot = el('path', { fill: 'var(--tint)' });
    [top, bot].forEach((p) => { p.style.opacity = 0; g.insertBefore(p, g.firstChild); });
    const at0 = t0 + 0.5 * d;
    return (t, f) => {
      const show = MG.prog(t, at0, 0.3);
      const a = 1 - f, hh = (h - 10) * Math.sqrt(Math.max(0.001, a)), ww = (w - 10) * Math.sqrt(Math.max(0.001, a));
      top.setAttribute('d', `M${cx - ww} ${cy - hh} L${cx + ww} ${cy - hh} L${cx} ${cy - 6} Z`);
      const b = Math.max(0.001, f), bh = (h - 10) * (1 - Math.sqrt(1 - b * 0.999));
      bot.setAttribute('d', `M${cx - (w - 8)} ${cy + h - 6} L${cx + (w - 8)} ${cy + h - 6} L${cx + (w - 8) * (1 - bh / h)} ${cy + h - 6 - bh} L${cx - (w - 8) * (1 - bh / h)} ${cy + h - 6 - bh} Z`);
      top.style.opacity = 0.55 * show * (a > 0.01 ? 1 : 0); bot.style.opacity = 0.55 * show * (f > 0.01 ? 1 : 0);
    };
  }
  function bubble(x, y, w, h, t0, o = {}) {
    const pts = o.right ? [[x, y], [x + w, y], [x + w, y + h], [x + w - 40, y + h], [x + w - 30, y + h + 36], [x + w - 70, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 36], [x + 40, y + h], [x, y + h]];
    WB.poly(pts, t0, o.dur || 0.5, P(o, { closed: true, amp: 1.0 }));
  }
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  function eye(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 50 * s} ${cy} Q${cx} ${cy - 44 * s} ${cx + 50 * s} ${cy} Q${cx} ${cy + 44 * s} ${cx - 50 * s} ${cy}`, t0, 0.4, P(o));
    WB.circle(cx, cy, 11 * s, t0 + 0.3, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 1) }));
  }
  function restart(cx, cy, r, t0, o = {}) {
    const pts = [...Array(15)].map((_, k) => { const a = -0.3 + (k / 14) * Math.PI * 1.6; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.6), t0, 0.5, P(o));
    const [ex, ey] = pts[pts.length - 1], a = -0.3 + Math.PI * 1.6 + Math.PI / 2;
    WB.poly([[ex - 18 * Math.cos(a - 0.6), ey - 18 * Math.sin(a - 0.6)], [ex, ey], [ex - 18 * Math.cos(a + 0.6), ey - 18 * Math.sin(a + 0.6)]], t0 + 0.5, 0.15, P(o, { amp: 0.4 }));
  }
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); WB.line(cx, cy + 3 * s, cx, cy + 16 * s, t0 + 0.7, 0.1, P(o, { w: 4 }));
  }
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  const tick = (x, y, t0, o = {}) => DRAW.tick(x, y, t0, o);
  const cross = (x, y, s, t0, o = {}) => DRAW.cross(x, y, s, t0, o);
  // A lightning bolt (an event), centre (cx, cy), s scale (1 = 120 px tall).
  function bolt(cx, cy, s, t0, o = {}) {
    const X = (v) => cx + v * s, Y = (v) => cy + v * s;
    WB.poly([[X(12), Y(-60)], [X(-30), Y(6)], [X(2), Y(6)], [X(-12), Y(60)], [X(32), Y(-10)], [X(0), Y(-10)], [X(12), Y(-60)]], t0, 0.5, P(o, { amp: 0.4 }));
  }
  // A crescent moon (night), centre (cx, cy), radius r.
  function moon(cx, cy, r, t0, o = {}) {
    WB.path(`M${cx + r * 0.3} ${cy - r} A${r} ${r} 0 1 0 ${cx + r * 0.3} ${cy + r} A${r * 0.78} ${r * 0.78} 0 1 1 ${cx + r * 0.3} ${cy - r}`, t0, 0.5, P(o, { w: o.w || 5 }));
  }
  // A clock with hands set by hand: h (0-12), m (0-60). Returns a function (deg) to turn the minute hand group.
  function clock(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    const hr = ((o.h || 0) % 12) / 12 * Math.PI * 2 - Math.PI / 2, mn = ((o.m || 0) / 60) * Math.PI * 2 - Math.PI / 2;
    WB.line(cx, cy, cx + Math.cos(hr) * r * 0.45, cy + Math.sin(hr) * r * 0.45, t0 + 0.35, 0.15, P(o, { w: 6 }));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx + Math.cos(mn) * r * 0.72, cy + Math.sin(mn) * r * 0.72, t0 + 0.45, 0.15, { w: 5, color: o.color, parent: g });
    return (deg) => g.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);
  }
  // A queue: a long box with n slots. Returns slot centres.
  function queue(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 6 }));
    const c = [];
    for (let k = 1; k < n; k++) WB.line(x + (w * k) / n, y + 8, x + (w * k) / n, y + h - 8, t0 + 0.4 + k * 0.05, 0.12, P(o, { w: 4, color: mu }));
    for (let k = 0; k < n; k++) c.push([x + (w * (k + 0.5)) / n, y + h / 2]);
    return c;
  }
  // A database cylinder (kit) with optional rows marks.
  const db = (cx, y, w, h, t0, o = {}) => DRAW.db(cx, y, w, h, t0, P(o));
  // A folder: (x, y) top-left, w x h.
  function folder(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y + h * 0.16], [x, y + h], [x + w, y + h], [x + w, y + h * 0.16], [x + w * 0.5, y + h * 0.16], [x + w * 0.42, y], [x + w * 0.06, y], [x, y + h * 0.16]], t0, 0.6, P(o, { amp: 0.8 }));
  }
  // A push button with a label, centre (cx, cy). Returns the label.
  function button(cx, cy, label, t0, o = {}) {
    const w = o.bw || 220, h = o.bh || 80;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.4, P(o, { amp: 0.8 }));
    WB.line(cx - w / 2 + 10, cy + h / 2 + 10, cx + w / 2 + 6, cy + h / 2 + 10, t0 + 0.3, 0.2, P(o, { w: 5, color: mu }));
    return WB.text(label, cx, cy - (o.size || 38) * 0.62, t0 + 0.3, { align: 'center', size: o.size || 38 });
  }
  // A phone, (x, y) top-left, w x h.
  function phone(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    WB.line(x + w * 0.35, y + h * 0.08, x + w * 0.65, y + h * 0.08, t0 + 0.35, 0.1, P(o, { w: 4 }));
    WB.circle(x + w / 2, y + h * 0.9, Math.max(5, w * 0.06), t0 + 0.4, 0.12, P(o, { w: 4 }));
  }
  // A browser window, (x, y) top-left.
  function browser(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    WB.line(x, y + 44, x + w, y + 44, t0 + 0.35, 0.2, P(o, { w: 4 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 26 + k * 24, y + 22, 6, t0 + 0.4 + k * 0.04, 0.1, P(o, { w: 3 })));
  }
  // A magnifier, lens centre (cx, cy), radius r.
  function magnifier(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.7, cy + r * 1.7, t0 + 0.3, 0.2, P(o, { w: (o.w || 6) + 2 }));
  }
  // A progress bar outline; returns fill(t, f) to set its tinted fill (0..1).
  function bar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    const f = el('rect', { x: x + 5, y: y + 5, height: h - 10, width: 0, rx: 3, fill: 'var(--tint)' });
    const g = o.parent || WB.group(); g.insertBefore(f, g.firstChild); f.style.opacity = 0;
    return (t, v, op = 0.55) => { f.setAttribute('width', Math.max(0, (w - 10) * v).toFixed(1)); f.style.opacity = v > 0.001 ? op : 0; };
  }
  // A flag (checkpoint) planted at (x, y) (pole foot), s scale.
  function flag(x, y, s, t0, o = {}) {
    WB.line(x, y, x, y - 90 * s, t0, 0.2, P(o, { w: o.w || 5 }));
    WB.poly([[x, y - 90 * s], [x + 50 * s, y - 74 * s], [x, y - 58 * s]], t0 + 0.18, 0.25, P(o, { w: o.w || 5, closed: true, amp: 0.4 }));
  }
  // A dashboard: screen with bars, (x, y) top-left.
  function dashboard(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    [0.45, 0.7, 0.3].forEach((f, k) => { const bx = x + w * (0.18 + k * 0.26);
      WB.line(bx, y + h * 0.85, bx, y + h * (0.85 - f), t0 + 0.35 + k * 0.08, 0.15, P(o, { w: 10, color: mu })); });
  }
  // A status record: a card with n short rows. Returns the row y centres.
  function record(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    const ys = [];
    for (let k = 0; k < n; k++) { const yy = y + h * (k + 0.5) / n; ys.push(yy);
      if (k) WB.line(x + 10, y + (h * k) / n, x + w - 10, y + (h * k) / n, t0 + 0.3 + k * 0.05, 0.15, P(o, { w: 3, color: mu })); }
    return ys;
  }
  // A ticket: a stub with notches, (x, y) top-left.
  function ticket(x, y, w, h, t0, o = {}) {
    const r = h * 0.16;
    WB.path(`M${x} ${y} L${x + w} ${y} L${x + w} ${y + h / 2 - r} A${r} ${r} 0 0 0 ${x + w} ${y + h / 2 + r} L${x + w} ${y + h} L${x} ${y + h} L${x} ${y + h / 2 + r} A${r} ${r} 0 0 0 ${x} ${y + h / 2 - r} Z`, t0, 0.5, P(o, { w: o.w || 5 }));
    dashLine(x + w * 0.28, y + 8, x + w * 0.28, y + h - 8, t0 + 0.4, 0.2, P(o, { w: 3, color: mu, dash: 10, gap: 8 }));
  }
  // A coat on a hanger, hook top at (cx, y), s scale (1 = about 200 px tall).
  function coat(cx, y, s, t0, o = {}) {
    const X = (v) => cx + v * s, Y = (v) => y + v * s;
    WB.path(`M${X(0)} ${Y(26)} L${X(0)} ${Y(12)} Q${X(0)} ${Y(0)} ${X(10)} ${Y(0)} Q${X(20)} ${Y(4)} ${X(16)} ${Y(14)}`, t0, 0.2, P(o, { w: 4 }));
    WB.poly([[X(-70), Y(56)], [X(0), Y(26)], [X(70), Y(56)]], t0 + 0.15, 0.2, P(o, { w: 4, amp: 0.4 }));
    WB.poly([[X(-22), Y(34)], [X(-64), Y(56)], [X(-80), Y(150)], [X(-58), Y(152)], [X(-50), Y(96)], [X(-50), Y(200)], [X(50), Y(200)], [X(50), Y(96)], [X(58), Y(152)], [X(80), Y(150)], [X(64), Y(56)], [X(22), Y(34)], [X(0), Y(80)], [X(-22), Y(34)]],
      t0 + 0.3, 0.7, P(o, { amp: 0.6 }));
    WB.line(X(0), Y(80), X(0), Y(196), t0 + 0.9, 0.2, P(o, { w: 4 }));
    [110, 140, 170].forEach((v, k) => WB.circle(X(10), Y(v), 4, t0 + 1 + k * 0.05, 0.08, P(o, { w: 4 })));
  }
  // A washing machine: box, a round door with a swirl. Returns spin(deg) for the swirl.
  function washer(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    WB.line(x, y + h * 0.2, x + w, y + h * 0.2, t0 + 0.3, 0.15, P(o, { w: 4 }));
    const cx = x + w / 2, cy = y + h * 0.6, r = Math.min(w, h) * 0.3;
    WB.circle(cx, cy, r, t0 + 0.4, 0.3, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.path(`M${cx - r * 0.6} ${cy} Q${cx - r * 0.3} ${cy - r * 0.5} ${cx} ${cy} T${cx + r * 0.6} ${cy}`, t0 + 0.6, 0.25, { w: 4, color: mu, parent: g });
    return (deg) => g.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);
  }
  // A small horizontal run bar on a timeline (x1..x2), height h, tinted. Returns nothing.
  function runBar(x1, x2, y, h, t0, dur, o = {}) {
    WB.rect(x1, y, x2 - x1, h, t0, dur, P(o, { w: o.w || 5, amp: 0.8 }));
    if (o.fill !== false) WB.fill(x1 + 4, y + 4, x2 - x1 - 8, h - 8, t0 + dur * 0.6, dur, 'var(--tint)', { opacity: o.fill || 0.35, parent: o.parent });
  }

  // ---- the job board (s02, s03, s10): start trigger (play circle) on the left, the job box in the middle, the result
  // going back to a person on the right. at: { trig, box, res, person }; o.parent / o.d (speed, small = quick).
  const JB = { bx: 960, by: 450, tx: 280, px: 1700, py: 560, a1: [360, 800], a2: [1120, 1560] };
  function jobBoard(at, o = {}) {
    const d = o.d || 1, q = (e = {}) => P(o, e), els = [], B = JB;
    let spin = () => {};
    if (at.trig != null) {
      WB.circle(B.tx, B.by, 64, at.trig, 0.4 * d, q({ w: 6 }));
      WB.poly([[B.tx - 18, B.by - 28], [B.tx + 30, B.by], [B.tx - 18, B.by + 28]], at.trig + 0.3 * d, 0.25 * d, q({ w: 6, closed: true, amp: 0.4 }));
      WB.arrow(B.a1[0], B.by, B.a1[1], B.by, at.trig + 0.45 * d, 0.45 * d, q({ w: 6, head: 22 }));
    }
    if (at.box != null) { const J = jobBox(B.bx, B.by, at.box, q({ d, bw: 300, bh: 230, label: 'job' })); spin = J.spin; els.push(J.label); }
    if (at.res != null) WB.arrow(B.a2[0], B.by, B.a2[1], B.by, at.res, 0.45 * d, q({ w: 6, head: 22 }));
    if (at.person != null) person(B.px, B.py, at.person, q({ s: 1, w: 7, parent: o.parent }));
    return { spin, els };
  }

  // ---- the event board (s05, s06): three sources (a document, a folder, a button) -> an event (bolt) -> a queue
  // -> a worker (gear) -> the results store. at: { doc, folder, btn, bolt, queue, worker, db }.
  const EV = { doc: [170, 180, 120, 150], folder: [140, 420, 190, 130], btn: [235, 720], jx: 540, jy: 470, q: [680, 420, 380, 100],
    gx: 1300, gy: 470, dbx: 1660, dby: 400 };
  function evBoard(at, o = {}) {
    const d = o.d || 1, q = (e = {}) => P(o, e), B = EV, els = [];
    const T_ = (s, x, y, t0, oo) => { const e = WB.text(s, x, y, t0, oo); els.push(e); return e; };
    let spin = () => {}, slots = [];
    if (at.doc != null) { const [x, y, w, h] = B.doc; DRAW.doc(x, y, w, h, at.doc, q({ w: 6 }));
      WB.arrow(x + w + 14, y + h / 2 + 20, B.jx - 60, B.jy - 40, at.doc + 0.5 * d, 0.35 * d, q({ w: 5, head: 18 })); }
    if (at.folder != null) { const [x, y, w, h] = B.folder; folder(x, y, w, h, at.folder, q({ w: 6 }));
      WB.arrow(x + w + 14, y + h / 2 + 10, B.jx - 66, B.jy, at.folder + 0.5 * d, 0.3 * d, q({ w: 5, head: 18 })); }
    if (at.btn != null) { const [cx, cy] = B.btn; els.push(button(cx, cy, 're-index', at.btn, q({ w: 6, bw: 230, bh: 80, size: 40 })));
      WB.arrow(cx + 130, cy - 20, B.jx - 60, B.jy + 44, at.btn + 0.5 * d, 0.35 * d, q({ w: 5, head: 18 })); }
    if (at.bolt != null) { bolt(B.jx, B.jy, 0.8, at.bolt, q({ w: 6 })); T_('event', B.jx, B.jy - 118, at.bolt + 0.3 * d, { align: 'center', size: 42 }); }
    if (at.queue != null) { const [x, y, w, h] = B.q; WB.arrow(B.jx + 50, B.jy, x - 10, B.jy, at.queue, 0.3 * d, q({ w: 5, head: 18 }));
      slots = queue(x, y, w, h, 4, at.queue + 0.2 * d, q({ w: 6 })); T_('queue', x + w / 2, y + h + 14, at.queue + 0.4 * d, { align: 'center', size: 42 }); }
    else { const [x, y, w, h] = B.q; for (let k = 0; k < 4; k++) slots.push([x + (w * (k + 0.5)) / 4, y + h / 2]); }
    if (at.worker != null) { const [x, , w] = B.q; WB.arrow(x + w + 12, B.gy, B.gx - 84, B.gy, at.worker, 0.3 * d, q({ w: 5, head: 18 }));
      spin = gear(B.gx, B.gy, 54, at.worker + 0.2 * d, { parent: o.parent, d: 0.5 * d }); T_('worker', B.gx, B.gy + 84, at.worker + 0.4 * d, { align: 'center', size: 42 }); }
    if (at.db != null) { WB.arrow(B.gx + 84, B.gy, B.dbx - 112, B.gy, at.db, 0.3 * d, q({ w: 5, head: 18 }));
      db(B.dbx, B.dby, 190, 140, at.db + 0.2 * d, q({ w: 6 })); T_('results', B.dbx, B.dby + 176, at.db + 0.5 * d, { align: 'center', size: 42 }); }
    return { spin, slots, els };
  }

  // A quadratic arrow with an explicit control point; qAt gives the point at p.
  function qarc(x1, y1, cx, cy, x2, y2, t0, dur, o = {}) {
    WB.path(`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`, t0, dur, P(o, { w: o.w || 5 }));
    const a = Math.atan2(y2 - cy, x2 - cx), L = o.hl || 18;
    WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { w: o.w || 5, amp: 0.4 }));
  }
  const qAt = (x1, y1, cx, cy, x2, y2, p) => { const q = 1 - p; return [q * q * x1 + 2 * q * p * cx + p * p * x2, q * q * y1 + 2 * q * p * cy + p * p * y2]; };

  // ---- the results board (s11, s12): the caller (laptop) on the left, the job (box + gear) on the right.
  const RB = { lx: 170, ly: 300, lw: 260, lh: 160, jx: 1640, jy: 380, ask: 350, ans: 420, a: 480, b: 1490 };
  function resBoard(at, o = {}) {
    const B = RB, els = [], d = o.d || 1;
    let spin = () => {};
    if (at.caller != null) { DRAW.laptop(B.lx, B.ly, B.lw, B.lh, at.caller, P(o, { w: 7 }));
      els.push(WB.text('caller', B.lx + B.lw / 2, B.ly + B.lh * 1.18 + 12, at.caller + 0.4 * d, { align: 'center', size: 44 })); }
    if (at.job != null) { const J = jobBox(B.jx, B.jy, at.job, P(o, { bw: 260, bh: 200, label: 'job', d })); spin = J.spin; els.push(J.label); }
    return { spin, els };
  }
  // An address tag (luggage tag) centred at (cx, cy), w x h, with a hole on the left; returns nothing.
  function tag(cx, cy, w, h, t0, o = {}) {
    const x = cx - w / 2, y = cy - h / 2, n = h * 0.35;
    WB.poly([[x + n, y], [x + w, y], [x + w, y + h], [x + n, y + h], [x, y + h / 2]], t0, 0.4, P(o, { closed: true, amp: 0.6, w: o.w || 5 }));
    WB.circle(x + n * 0.9, cy, 6, t0 + 0.35, 0.1, P(o, { w: 4 }));
  }
  // A waste bin, top centre (cx, y), width w (from Lesson 6.3).
  function bin(cx, y, w, t0, o = {}) {
    const h = w * 1.1;
    WB.line(cx - w / 2 - 10, y, cx + w / 2 + 10, y, t0, 0.2, P(o));
    WB.poly([[cx - w / 2, y], [cx - w * 0.4, y + h], [cx + w * 0.4, y + h], [cx + w / 2, y]], t0 + 0.15, 0.4, P(o, { amp: 0.8 }));
    [-0.18, 0, 0.18].forEach((f, k) => WB.line(cx + f * w, y + h * 0.2, cx + f * w * 0.85, y + h * 0.85, t0 + 0.45 + k * 0.06, 0.12, P(o, { w: 4 })));
  }
  // A calendar page with a header band and dots (from Lesson 4.1).
  function calendar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    WB.line(x, y + h * 0.26, x + w, y + h * 0.26, t0 + 0.35, 0.2, P(o, { w: 4 }));
    [0.3, 0.7].forEach((f, k) => WB.line(x + w * f, y - 14, x + w * f, y + 14, t0 + 0.4 + k * 0.05, 0.12, P(o, { w: 5 })));
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++)
      WB.circle(x + w * (c + 0.5) / 4, y + h * 0.26 + h * 0.74 * (r + 0.5) / 2, 3, t0 + 0.5 + (r * 4 + c) * 0.02, 0.08, P(o, { w: 4, color: mu }));
  }

  window.SC = { from, fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, placeDot, token, msg, place, travel,
    gear, jobBox, bell, hourglass, bubble, warn, eye, restart, padlock, person, tick, cross, bolt, moon, clock, queue, db, folder,
    button, phone, browser, JB, jobBoard, RB, resBoard, tag, bin, calendar, qarc, qAt, EV, evBoard, magnifier, bar, flag, dashboard, record, ticket, coat, washer, runBar, mu, P };
})();
