// Project-only drawings for Lesson 11.4 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// fader, shift, zoom, dashLine, dashArrow, dashRect, arc, glow, place, padlock, bubble, magnifier, stopwatch,
// gear, bolt and grid are copied from sibling lessons (l10-8, l10-5, l10-3, l9-1, l9-3).
// Visual thread: the three frontends (web app, chat-tool bot, admin console) sit in a row at FX, icons centred
// on FY; the gateway bar at GW; one backend box per frontend at BY; the shared core services at CY.
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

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
  function zoom(G, s, cx, cy, dx = 0, dy = 0) {
    G.g.setAttribute('transform', `translate(${(dx + cx).toFixed(1)} ${(dy + cy).toFixed(1)}) scale(${s.toFixed(4)}) translate(${-cx} ${-cy})`);
    G.els.forEach((el) => { const L = parseFloat(el.style.left), Tp = parseFloat(el.style.top);
      el.style.transformOrigin = `${(cx - L).toFixed(1)}px ${(cy - Tp).toFixed(1)}px`; el.style.scale = s.toFixed(4);
      el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`; });
  }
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
    const el = WB.path(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, t0, dur, P(o, { w: o.w || 5 }));
    if (o.head !== false) {
      const a = Math.atan2(y2 - my, x2 - mx), L = o.hl || 18;
      WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { w: o.w || 5, amp: 0.4 }));
    }
    return el;
  }
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  const place = (g, x, y, op = 1, s = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${s !== 1 ? ` scale(${s.toFixed(3)})` : ''}`); g.style.opacity = op; };
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); WB.line(cx, cy + 3 * s, cx, cy + 16 * s, t0 + 0.7, 0.1, P(o, { w: 4 }));
  }
  function bubble(x, y, w, h, t0, o = {}) {
    const pts = o.left ? [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y + h * 0.75], [x - 34, y + h * 0.55], [x, y + h * 0.35]]
      : o.right ? [[x, y], [x + w, y], [x + w, y + h * 0.35], [x + w + 34, y + h * 0.55], [x + w, y + h * 0.75], [x + w, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 36], [x + 40, y + h], [x, y + h]];
    WB.poly(pts, t0, o.dur || 0.5, P(o, { closed: true, amp: 1.0 }));
  }
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.35, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.4, 0.1, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.68, t0 + 0.45, 0.2, P(o, { parent: g, w: 5 }));
    WB.circle(cx, cy, 5, t0 + 0.5, 0.1, P(o, { w: 4 }));
    return g;
  }
  function gear(cx, cy, r, t0, o = {}) {
    const n = 8, pts = [];
    for (let k = 0; k < n * 4; k++) { const a = (k / (n * 4)) * Math.PI * 2, rr = (k % 4 < 2) ? r : r * 0.78; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
    WB.poly(pts, t0, 0.6, P(o, { closed: true, amp: 0.4 }));
    WB.circle(cx, cy, r * 0.3, t0 + 0.5, 0.2, P(o, { w: 5 }));
  }
  function bolt(cx, cy, s, t0, o = {}) {
    const p = (x, y) => [cx + x * s, cy + y * s];
    WB.poly([p(12, -55), p(-26, 6), p(2, 6), p(-14, 55), p(28, -10), p(0, -10), p(12, -55)], t0, o.dur || 0.4, P(o, { closed: false, amp: 0.6, w: o.w || 6 }));
  }
  function grid(x, y, w, h, r, c, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    for (let i = 1; i < r; i++) WB.line(x, y + (h * i) / r, x + w, y + (h * i) / r, t0 + 0.3 + i * 0.08, 0.15, P(o, { w: 4 }));
    for (let j = 1; j < c; j++) WB.line(x + (w * j) / c, y, x + (w * j) / c, y + h, t0 + 0.5 + j * 0.08, 0.15, P(o, { w: 4 }));
  }
  const tick = (x, y, t0, o = {}) => WB.poly([[x, y], [x + 14 * (o.s || 1), y + 18 * (o.s || 1)], [x + 40 * (o.s || 1), y - 20 * (o.s || 1)]], t0, 0.3, P(o, { w: o.w || 7, amp: 0.5 }));
  function cross(x, y, s, t0, o = {}) { WB.line(x - s, y - s, x + s, y + s, t0, 0.2, P(o, { w: o.w || 8 })); WB.line(x + s, y - s, x - s, y + s, t0 + 0.15, 0.2, P(o, { w: o.w || 8 })); }

  // ---- new for this lesson
  // The three frontends. Each icon is centred on (cx, cy); s = 1 is about 240 x 160. d scales the drawing time.
  function web(cx, cy, s, t0, o = {}) {
    const w = 240 * s, h = 160 * s, x = cx - w / 2, y = cy - h / 2, d = o.d || 1;
    WB.rect(x, y, w, h, t0, 0.45 * d, P(o));
    WB.line(x, y + 34 * s, x + w, y + 34 * s, t0 + 0.35 * d, 0.15 * d, P(o, { w: 4 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 20 * s + k * 20 * s, y + 17 * s, 5 * s, t0 + 0.45 * d + k * 0.03, 0.08, P(o, { w: 3, amp: 0.3 })));
    if (o.lines !== false) [0, 1, 2].forEach((k) => WB.line(x + 24 * s, y + (62 + k * 30) * s, x + (k === 2 ? 130 : 210) * s, y + (62 + k * 30) * s, t0 + (0.55 + k * 0.08) * d, 0.12 * d, P(o, { w: 4, color: mu })));
    return { x, y, w, h };
  }
  // A chat window (bubble) with a robot face inside.
  function bot(cx, cy, s, t0, o = {}) {
    const w = 240 * s, h = 150 * s, x = cx - w / 2, y = cy - h / 2 - 10 * s, d = o.d || 1;
    WB.poly([[x, y], [x + w, y], [x + w, y + h], [x + 90 * s, y + h], [x + 50 * s, y + h + 30 * s], [x + 60 * s, y + h], [x, y + h]], t0, 0.5 * d, P(o, { closed: true, amp: 1 }));
    const hx = cx, hy = y + h / 2 + 8 * s;
    WB.rect(hx - 44 * s, hy - 32 * s, 88 * s, 64 * s, t0 + 0.4 * d, 0.3 * d, P(o, { w: 5 }));
    WB.circle(hx - 18 * s, hy - 4 * s, 7 * s, t0 + 0.6 * d, 0.1, P(o, { w: 4, amp: 0.4 })); WB.circle(hx + 18 * s, hy - 4 * s, 7 * s, t0 + 0.62 * d, 0.1, P(o, { w: 4, amp: 0.4 }));
    WB.line(hx - 14 * s, hy + 18 * s, hx + 14 * s, hy + 18 * s, t0 + 0.68 * d, 0.08, P(o, { w: 4 }));
    WB.line(hx, hy - 32 * s, hx, hy - 48 * s, t0 + 0.7 * d, 0.08, P(o, { w: 4 })); WB.circle(hx, hy - 54 * s, 5 * s, t0 + 0.74 * d, 0.08, P(o, { w: 4, amp: 0.3 }));
    return { x, y, w, h };
  }
  // A monitor showing a table.
  function admin(cx, cy, s, t0, o = {}) {
    const w = 240 * s, h = 136 * s, x = cx - w / 2, y = cy - h / 2 - 14 * s, d = o.d || 1;
    WB.rect(x, y, w, h, t0, 0.45 * d, P(o));
    WB.line(cx, y + h, cx, y + h + 22 * s, t0 + 0.35 * d, 0.08, P(o, { w: 5 })); WB.line(cx - 50 * s, y + h + 24 * s, cx + 50 * s, y + h + 24 * s, t0 + 0.4 * d, 0.1, P(o, { w: 5 }));
    [1, 2].forEach((k) => WB.line(x + 18 * s, y + (h * k) / 3, x + w - 18 * s, y + (h * k) / 3, t0 + (0.45 + k * 0.06) * d, 0.12 * d, P(o, { w: 4, color: mu })));
    [1, 2].forEach((k) => WB.line(x + (w * k) / 3, y + 16 * s, x + (w * k) / 3, y + h - 16 * s, t0 + (0.6 + k * 0.06) * d, 0.12 * d, P(o, { w: 4, color: mu })));
    return { x, y, w, h };
  }
  const FE = [web, bot, admin];
  const FEL = ['web app', 'chat-tool bot', 'admin console'];
  const fe = (i, cx, cy, s, t0, o) => FE[i](cx, cy, s, t0, o);

  // The "shape" each frontend wants: 0 circle, 1 triangle, 2 square, centred on (cx, cy), radius r.
  function shape(i, cx, cy, r, t0, o = {}) {
    if (i === 0) return WB.circle(cx, cy, r, t0, 0.35, P(o, { amp: 1 }));
    if (i === 1) return WB.poly([[cx, cy - r], [cx + r * 1.05, cy + r * 0.8], [cx - r * 1.05, cy + r * 0.8]], t0, 0.35, P(o, { closed: true, amp: 0.8 }));
    return WB.rect(cx - r * 0.85, cy - r * 0.85, r * 1.7, r * 1.7, t0, 0.35, P(o, { amp: 0.8 }));
  }

  // A small team: n stick people side by side, centred on x, feet on y.
  function team(x, y, n, s, t0, o = {}) { for (let k = 0; k < n; k++) person(x + (k - (n - 1) / 2) * 56 * s, y, t0 + k * 0.15, { s, parent: o.parent, color: o.color, w: o.w || 5 }); }

  // A link icon (two chain rings), centred on (cx, cy).
  function link(cx, cy, s, t0, o = {}) {
    WB.circle(cx - 14 * s, cy, 18 * s, t0, 0.25, P(o, { ry: 11 * s, w: o.w || 5, amp: 0.6 }));
    WB.circle(cx + 14 * s, cy, 18 * s, t0 + 0.15, 0.25, P(o, { ry: 11 * s, w: o.w || 5, amp: 0.6 }));
  }
  // A speaker with sound waves (a voice assistant), centred on (cx, cy).
  function speaker(cx, cy, s, t0, o = {}) {
    WB.poly([[cx - 60 * s, cy - 22 * s], [cx - 30 * s, cy - 22 * s], [cx, cy - 50 * s], [cx, cy + 50 * s], [cx - 30 * s, cy + 22 * s], [cx - 60 * s, cy + 22 * s]], t0, 0.45, P(o, { closed: true, amp: 0.6 }));
    [26, 50].forEach((r, k) => WB.path(`M${cx + 14 * s + r * s * 0.5} ${cy - r * s * 0.8} Q${cx + 14 * s + r * s * 1.1} ${cy} ${cx + 14 * s + r * s * 0.5} ${cy + r * s * 0.8}`, t0 + 0.4 + k * 0.15, 0.25, P(o, { w: 5 })));
  }


  // A curved two-way arrow from (x1, y1) to (x2, y2) through control point (cx, cy).
  function bend2(x1, y1, x2, y2, cx, cy, t0, dur, o = {}) {
    WB.path(`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`, t0, dur, P(o, { w: o.w || 5 }));
    const L = o.hl || 16, head = (x, y, a, t) => WB.poly([[x - L * Math.cos(a - 0.45), y - L * Math.sin(a - 0.45)], [x, y], [x - L * Math.cos(a + 0.45), y - L * Math.sin(a + 0.45)]], t, 0.12, P(o, { w: o.w || 5, amp: 0.3 }));
    head(x2, y2, Math.atan2(y2 - cy, x2 - cx), t0 + dur); head(x1, y1, Math.atan2(y1 - cy, x1 - cx), t0 + dur);
  }

  // The BFF board (s05, s06): frontends, one BFF each, the shared core. at = start times (missing = not drawn);
  // d scales drawing time. Returns the label elements and the column geometry.
  function bffBoard(at, o = {}) {
    const d = o.d || 1, els = [], q = (e = {}) => ({ w: 6, parent: o.parent, ...e });
    const tx = (s, x, y, t, e = {}) => { const el = WB.text(s, x, y, t, { ...(d < 1 ? { dur: 0.25 } : {}), ...e }); els.push(el); return el; };
    const FX = L.FX, st = (k, i) => at[k] + i * (at.stagger == null ? 0.25 : at.stagger) * d;
    if (at.fe != null) FX.forEach((x, i) => fe(i, x, L.FY, 0.8, st('fe', i), q({ d: 0.7 * d })));
    if (at.fel != null) FX.forEach((x, i) => tx(FEL[i], x, 236, st('fel', i), { align: 'center', size: 40, color: mu }));
    if (at.bff != null) FX.forEach((x, i) => WB.rect(x - 170, 430, 340, 104, st('bff', i), 0.45 * d, q({ w: 7 })));
    if (at.bffl != null) FX.forEach((x, i) => tx('BFF', x, 452, st('bffl', i), { align: 'center', size: 50 }));
    if (at.calls != null) FX.forEach((x, i) => { WB.arrow(x - 22, 300, x - 22, 420, st('calls', i), 0.3 * d, q({ w: 5, head: 16 })); WB.arrow(x + 22, 420, x + 22, 300, st('calls', i) + 0.2 * d, 0.3 * d, q({ w: 5, head: 16 })); });
    if (at.shapes != null) FX.forEach((x, i) => shape(i, x + 90, 362, 24, st('shapes', i), q({ w: 6 })));
    if (at.core != null) WB.rect(300, 680, 1320, 150, at.core, 0.7 * d, q({ w: 7 }));
    if (at.corel != null) tx('core services', 960, 724, at.corel, { align: 'center', size: 52 });
    if (at.down != null) FX.forEach((x, i) => WB.arrow(x, 544, x + (960 - x) * 0.12, 670, st('down', i), 0.3 * d, q({ w: 5, head: 18 })));
    if (at.own != null) FX.forEach((x, i) => dashRect(x - 245, 70, 490, 488, st('own', i), 0.8 * d, q({ w: 4, color: mu })));
    if (at.team != null) FX.forEach((x, i) => [0, 1].forEach((k) => person(x - 150 + k * 34, 412, st('team', i) + k * 0.12 * d, { s: 0.4, w: 4, parent: o.parent })));
    if (at.both != null) FX.forEach((x, i) => bend2(x + 150, 222, x + 190, 430, x + 232, 320, st('both', i), 0.35 * d, q({ w: 5 })));
    return { els, FX };
  }

  // Layout of the board thread.
  const L = { FX: [420, 960, 1500], FY: 150, FLY: 240, GW: { x: 200, y: 316, w: 1520, h: 70 }, BY: 440, BH: 110, BW: 380, CY: 680, CH: 160 };

  window.SC = { fader, shift, zoom, dashLine, dashArrow, dashRect, arc, glow, place, person, padlock, bubble, magnifier, stopwatch, gear, bolt, grid,
    tick, cross, bend2, bffBoard, web, bot, admin, fe, FEL, shape, team, link, speaker, L, mu };
})();
