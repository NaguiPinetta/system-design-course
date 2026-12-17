// Project-only drawings for Lesson 9.1 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the hotel board (s01, s02, s05, s10), the service box with its health door (s06-s08, s10),
// the robot that plays a person (s09, s10, s17-s20), the SLI/SLO/SLA cards (s12-s15), the question stairs
// (s04, s23) and the course pipeline strip (s17-s20, copied from Lesson 0.4's strip.js).
// fader, shift, dashes, glow, bubble, padlock, coin and warn are copied from Lesson 4.1's scene.js.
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
  // Scale a fader group about (cx, cy) by s, then move it by (dx, dy): strokes and HTML labels alike.
  function zoom(G, s, cx, cy, dx = 0, dy = 0) {
    G.g.setAttribute('transform', `translate(${(dx + cx).toFixed(1)} ${(dy + cy).toFixed(1)}) scale(${s.toFixed(4)}) translate(${-cx} ${-cy})`);
    G.els.forEach((el) => { const L = parseFloat(el.style.left), Tp = parseFloat(el.style.top);
      el.style.transformOrigin = `${(cx - L).toFixed(1)}px ${(cy - Tp).toFixed(1)}px`; el.style.scale = s.toFixed(4);
      el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`; });
  }

  // ---- dashes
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
  // A curved arrow (quadratic) bulging by `bend` (negative = up).
  function arc(x1, y1, x2, y2, bend, t0, dur, o = {}) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend;
    const el = WB.path(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, t0, dur, P(o, { w: o.w || 5 }));
    if (o.head !== false) { const a = Math.atan2(y2 - my, x2 - mx), L = o.hl || 18;
      WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { w: o.w || 5, amp: 0.4 })); }
    return el;
  }
  // A tinted rect the scene fades itself (opacity starts at 0).
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  // A filled dot the scene places itself.
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }

  // ---- small icons
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); WB.line(cx, cy + 3 * s, cx, cy + 16 * s, t0 + 0.7, 0.1, P(o, { w: 4 }));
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
  const tick = (x, y, t0, o = {}) => WB.poly([[x, y], [x + 14 * (o.s || 1), y + 18 * (o.s || 1)], [x + 40 * (o.s || 1), y - 20 * (o.s || 1)]], t0, 0.3, P(o, { w: o.w || 7, amp: 0.5 }));
  function cross(x, y, s, t0, o = {}) { WB.line(x - s, y - s, x + s, y + s, t0, 0.2, P(o, { w: o.w || 8 })); WB.line(x + s, y - s, x - s, y + s, t0 + 0.15, 0.2, P(o, { w: o.w || 8 })); }
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.35, 0.1, P(o)); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t0 + 0.45, 0.15, P(o, { w: 5 }));
  }
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  // A heart (alive). Centre (cx, cy), s scale (1 = about 80 px wide).
  function heart(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    return WB.path(`M${k(0, 36)} C${k(-24, 18)} ${k(-44, 4)} ${k(-40, -16)} C${k(-36, -38)} ${k(-8, -40)} ${k(0, -18)} C${k(8, -40)} ${k(36, -38)} ${k(40, -16)} C${k(44, 4)} ${k(24, 18)} ${k(0, 36)}`, t0, 0.6, P(o));
  }
  // A circular "restart" arrow around (cx, cy). Returns the group to spin (rotate about cx, cy).
  function restart(cx, cy, r, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    const a0 = -0.3, a1 = a0 + Math.PI * 1.6, pt = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    WB.path(WB.roughD([...Array(25)].map((_, k) => pt(a0 + (a1 - a0) * k / 24)), 0.6), t0, 0.5, { w: o.w || 6, color: o.color, parent: g });
    const [ex, ey] = pt(a1), ta = a1 + Math.PI / 2, L = o.head || 18;
    WB.poly([[ex - L * Math.cos(ta - 0.5), ey - L * Math.sin(ta - 0.5)], [ex, ey], [ex - L * Math.cos(ta + 0.5), ey - L * Math.sin(ta + 0.5)]], t0 + 0.5, 0.15, { w: o.w || 6, color: o.color, parent: g, amp: 0.4 });
    return g;
  }
  // A robot that plays a person (the synthetic check): feet at y, centre x, s scale (1 = 200 px tall).
  function robot(x, y, t0, o = {}) {
    const s = o.s || 1, top = y - 200 * s, q = (e = {}) => P(o, { w: o.w || 6, ...e });
    WB.line(x, top, x, top + 22 * s, t0, 0.15, q()); WB.circle(x, top - 6 * s, 7 * s, t0 + 0.1, 0.15, q({ w: 4 }));
    WB.rect(x - 38 * s, top + 22 * s, 76 * s, 60 * s, t0 + 0.15, 0.35, q());
    WB.circle(x - 15 * s, top + 50 * s, 6 * s, t0 + 0.4, 0.12, q({ w: 4 })); WB.circle(x + 15 * s, top + 50 * s, 6 * s, t0 + 0.45, 0.12, q({ w: 4 }));
    WB.rect(x - 46 * s, top + 92 * s, 92 * s, 70 * s, t0 + 0.4, 0.35, q());
    WB.line(x - 46 * s, top + 104 * s, x - 70 * s, top + 140 * s, t0 + 0.6, 0.15, q()); WB.line(x + 46 * s, top + 104 * s, x + 70 * s, top + 140 * s, t0 + 0.6, 0.15, q());
    WB.line(x - 22 * s, top + 162 * s, x - 22 * s, y, t0 + 0.7, 0.12, q()); WB.line(x + 22 * s, top + 162 * s, x + 22 * s, y, t0 + 0.75, 0.12, q());
  }
  // A telephone handset (a C shape) centred at (cx, cy).
  function handset(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    WB.path(`M${k(-34, -26)} L${k(-20, -34)} L${k(-10, -14)} L${k(-20, -6)} C${k(-14, 8)} ${k(-8, 16)} ${k(2, 24)} L${k(12, 14)} L${k(32, 26)} L${k(22, 40)} C${k(-10, 40)} ${k(-40, 6)} ${k(-34, -26)}`, t0, 0.5, P(o, { w: o.w || 5 }));
  }
  // Ring marks: two short arcs either side of (cx, cy). Returns nothing; draw at t0.
  function rings(cx, cy, r, t0, o = {}) {
    [-1, 1].forEach((sd) => [0, 1].forEach((k) => { const R = r + k * 18, a = sd < 0 ? Math.PI : 0;
      WB.path(`M${(cx + R * Math.cos(a - 0.5) * 1).toFixed(1)} ${(cy + R * Math.sin(a - 0.5)).toFixed(1)} A${R} ${R} 0 0 ${sd < 0 ? 0 : 1} ${(cx + R * Math.cos(a + 0.5)).toFixed(1)} ${(cy + R * Math.sin(a + 0.5)).toFixed(1)}`,
        t0 + k * 0.1, 0.15, P(o, { w: o.w || 5 })); }));
  }
  // A certificate: a page with a round seal and two ribbons.
  function certificate(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    [0.28, 0.46].forEach((f, k) => WB.line(x + w * 0.14, y + h * f, x + w * 0.86, y + h * f, t0 + 0.3 + k * 0.08, 0.15, P(o, { w: 4, color: mu })));
    const cx = x + w * 0.7, cy = y + h * 0.74, r = Math.min(w, h) * 0.13;
    WB.circle(cx, cy, r, t0 + 0.45, 0.25, P(o, { w: 5 }));
    WB.poly([[cx - r * 0.6, cy + r * 0.8], [cx - r, cy + r * 2.1]], t0 + 0.6, 0.1, P(o, { w: 5 })); WB.poly([[cx + r * 0.6, cy + r * 0.8], [cx + r, cy + r * 2.1]], t0 + 0.65, 0.1, P(o, { w: 5 }));
  }
  // A small brick wall (a network rule that blocks).
  function wall(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o));
    const rows = 3; for (let r = 1; r < rows; r++) WB.line(x, y + (h * r) / rows, x + w, y + (h * r) / rows, t0 + 0.25 + r * 0.05, 0.12, P(o, { w: 4 }));
    for (let r = 0; r < rows; r++) { const off = r % 2 ? 0.25 : 0.5; [off, off + 0.5].filter((f) => f < 1).forEach((f, k) =>
      WB.line(x + w * f, y + (h * r) / rows, x + w * f, y + (h * (r + 1)) / rows, t0 + 0.4 + r * 0.05 + k * 0.03, 0.08, P(o, { w: 4 }))); }
  }
  // A small bird (the canary) facing right, body centre (cx, cy), s scale (1 = 90 px long).
  function bird(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    WB.path(`M${k(-44, -4)} L${k(-22, -2)} C${k(-16, -22)} ${k(10, -24)} ${k(18, -14)} C${k(20, -32)} ${k(44, -32)} ${k(42, -12)} L${k(56, -8)} L${k(40, -2)} C${k(36, 16)} ${k(4, 24)} ${k(-14, 14)} L${k(-44, -4)}`, t0, 0.6, P(o, { w: o.w || 5 }));
    WB.circle(cx + 32 * s, cy - 18 * s, 3 * s, t0 + 0.5, 0.1, P(o, { w: 4 }));
    WB.path(`M${k(-6, 0)} C${k(2, 10)} ${k(14, 8)} ${k(20, -2)}`, t0 + 0.55, 0.2, P(o, { w: 4 }));
  }
  // A ruler (measurement).
  function ruler(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    const n = 10; for (let k = 1; k < n; k++) WB.line(x + (w * k) / n, y, x + (w * k) / n, y + h * (k % 5 ? 0.35 : 0.6), t0 + 0.3 + k * 0.03, 0.08, P(o, { w: 4 }));
  }
  // A bullseye target.
  function target(cx, cy, r, t0, o = {}) {
    [1, 0.64, 0.28].forEach((f, k) => WB.circle(cx, cy, r * f, t0 + k * 0.15, 0.35, P(o)));
  }

  // ---- the hotel board (s01, s02, s10). Full size: roof peak at y 96, floor at y 830.
  const H = { door: [240, 560, 170, 270], lift: [1460, 520, 220, 310], lamps: [640, 960, 1280], desk: [470, 740, 190, 90], floor: 830, sign: [830, 168, 260, 74] };
  // at: { roof, walls, sign, door, lamps, lift, desk } times; G: fader group to draw into. Returns the label elements.
  function hotel(at, G, o = {}) {
    const q = (e = {}) => G.o({ w: 7, ...e });
    if (at.roof != null) WB.poly([[140, 270], [960, 96], [1780, 270]], at.roof, 0.6 * (o.d || 1), q({ amp: 1.5 }));
    if (at.walls != null) { WB.line(190, 270, 190, H.floor, at.walls, 0.3 * (o.d || 1), q()); WB.line(1730, 270, 1730, H.floor, at.walls + 0.1, 0.3 * (o.d || 1), q());
      WB.line(80, H.floor, 1840, H.floor, at.walls + 0.2, 0.5 * (o.d || 1), q()); WB.line(190, 270, 1730, 270, at.walls + 0.3, 0.4 * (o.d || 1), q({ w: 5 })); }
    if (at.sign != null) { const [x, y, w, h] = H.sign; WB.rect(x, y, w, h, at.sign, 0.4 * (o.d || 1), q({ w: 5 }));
      G.k(WB.text('HOTEL', x + w / 2, y + 2, at.sign + 0.2, { align: 'center', size: 56, dur: o.d ? 0.2 : undefined })); }
    if (at.door != null) { const [x, y, w, h] = H.door; WB.poly([[x, y + h], [x, y], [x + w, y], [x + w, y + h]], at.door, 0.45 * (o.d || 1), q());
      WB.circle(x + w - 26, y + h * 0.55, 8, at.door + 0.4, 0.12, q({ w: 5 })); }
    if (at.lamps != null) H.lamps.forEach((x, k) => { const t = at.lamps + k * 0.25 * (o.d || 1);
      WB.line(x, 270, x, 330, t, 0.15, q({ w: 5 })); WB.poly([[x - 44, 384], [x - 22, 330], [x + 22, 330], [x + 44, 384]], t + 0.12, 0.3 * (o.d || 1), q({ closed: true, w: 6 })); });
    if (at.lift != null) { const [x, y, w, h] = H.lift; WB.poly([[x, y + h], [x, y], [x + w, y], [x + w, y + h]], at.lift, 0.45 * (o.d || 1), q());
      WB.line(x + w / 2, y, x + w / 2, y + h, at.lift + 0.3, 0.2, q({ w: 5 }));
      WB.poly([[x + w / 2 - 20, y - 26], [x + w / 2, y - 46], [x + w / 2 + 20, y - 26]], at.lift + 0.4, 0.15, q({ w: 5, amp: 0.4 }));
      WB.circle(x + w + 24, y + 140, 11, at.lift + 0.45, 0.15, q({ w: 5 })); }
    if (at.desk != null) { const [x, y, w, h] = H.desk; WB.poly([[x, y + h], [x, y], [x + w, y], [x + w, y + h]], at.desk, 0.4 * (o.d || 1), q());
      WB.rect(x + w / 2 - 34, y - 34, 68, 34, at.desk + 0.3, 0.2, q({ w: 5 })); WB.line(x + w / 2 - 40, y - 42, x + w / 2 + 40, y - 42, at.desk + 0.45, 0.12, q({ w: 7 })); }
  }
  // Light rays under each lamp (drawn at t0 into G).
  function rays(t0, G) { H.lamps.forEach((x, k) => [-1, 0, 1].forEach((d, j) =>
    WB.line(x + d * 30, 400, x + d * 58, 450, t0 + k * 0.12 + j * 0.05, 0.15, G.o({ w: 5, color: mu })))); }

  // ---- a service box with a small health door on its right side (s06-s08, s10).
  function service(x, y, w, h, label, t0, G, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, G.o({ w: 7 }));
    if (label) G.k(WB.text(label, x + w / 2, y + h / 2 - (o.size || 42) * 0.62, t0 + 0.3, { align: 'center', size: o.size || 42 }));
    if (o.door) { WB.rect(x + w - 6, y + h / 2 - 34, 30, 68, t0 + 0.45, 0.25, G.o({ w: 5 })); }
  }

  // ---- the question stairs (s04, s23): three steps rising to the right. Step k top-left corner.
  const STEP = (k) => [260 + k * 460, 680 - k * 170];
  function stairs(t0, G, d = 1) {
    const pts = [[200, 840], [260, 840], STEP(0), STEP(1), STEP(2), [STEP(2)[0] + 460, STEP(2)[1]], [STEP(2)[0] + 460, 840]];
    const out = [pts[0], pts[1]]; for (let k = 2; k < pts.length; k++) { const [px, py] = out[out.length - 1], [x, y] = pts[k];
      if (k >= 3 && k <= 4) out.push([x, py]); out.push([x, y]); }
    WB.poly(out, t0, 1.0 * d, G.o({ w: 7, amp: 1.2, closed: true }));
  }

  // ---- the SLI / SLO / SLA cards (s12-s15)
  const CARD = { y: 110, w: 360, h: 150, x: [280, 780, 1280] };
  function card(i, label, t0, G, o = {}) {
    const x = CARD.x[i];
    WB.rect(x, CARD.y, CARD.w, CARD.h, t0, 0.5 * (o.d || 1), G.o({ w: 7 }));
    return G.k(WB.text(label, x + CARD.w / 2, CARD.y + 24, t0 + 0.25 * (o.d || 1), { align: 'center', size: 80, cps: 10, dur: o.d ? 0.2 : undefined, cls: o.cls }));
  }

  // The three cards with their icons below (ruler, target, signed page). at = { box: [t,t,t], txt: [t,t,t], ic: [t,t,t] }.
  // Same seed and call order in s12-s15, so a cut between them does not jitter. Returns { G: [3 fader groups], els }.
  function slBoard(at, F, d = 1) {
    WB.seed(121);
    const G = [0, 1, 2].map(() => F.group(Infinity));
    const L = ['SLI', 'SLO', 'SLA'];
    [0, 1, 2].forEach((i) => { const x = CARD.x[i];
      WB.rect(x, CARD.y, CARD.w, CARD.h, at.box[i], 0.5 * d, G[i].o({ w: 7 }));
      G[i].k(WB.text(L[i], x + CARD.w / 2, CARD.y + 22, at.txt[i], { align: 'center', size: 84, dur: d < 1 ? 0.2 : 0.5 })); });
    const ic = at.ic;
    ruler(330, 310, 260, 60, ic[0], G[0].o({ w: 5 }));
    target(960, 350, 58, ic[1], G[1].o({ w: 5 }));
    WB.rect(1410, 290, 100, 120, ic[2], 0.4 * d, G[2].o({ w: 5 }));
    [0, 1].forEach((k) => WB.line(1428, 318 + k * 22, 1492, 318 + k * 22, ic[2] + 0.2 * d + k * 0.05, 0.12, G[2].o({ w: 4, color: mu })));
    WB.path(WB.roughD([[1428, 384], [1440, 372], [1452, 390], [1466, 370], [1478, 388], [1492, 380]], 0.6), ic[2] + 0.35 * d, 0.3 * d, G[2].o({ w: 4 }));
    return G;
  }

  window.SC = { mu, fader, shift, zoom, dashLine, dashArrow, dashRect, arc, glow, dot, padlock, bubble, warn, tick, cross, stopwatch, magnifier,
    heart, restart, robot, handset, rings, certificate, wall, bird, ruler, target, H, hotel, rays, service, STEP, stairs, CARD, card, slBoard };
})();

// The course pipeline strip, copied from Lesson 0.4's lib/strip.js (one layout across the course).
// STRIP.make({ part: t0, ... }) draws only the parts listed; parts are SVG groups + HTML labels (S.op fades them).
(function () {
  const mu = 'var(--muted)';
  const BOX = { collect: [286, 200], clean: [512, 200], chunk: [738, 200], embed: [964, 200], retrieve: [1456, 200], answer: [1456, 420] };
  const BW = 180, BH = 100, IDX = { x: 1200, y: 160, w: 200, h: 180 }, PX = 1772, PY = 470;
  const RECT = { sources: { x: 70, y: 180, w: 160, h: 200 }, index: IDX, ask: { x: 1690, y: 285, w: 170, h: 240 } };
  Object.entries(BOX).forEach(([k, [x, y]]) => (RECT[k] = { x, y, w: BW, h: BH }));
  const LABEL = { collect: 'collect', clean: 'clean', chunk: 'chunk', embed: 'embed', retrieve: 'retrieve', answer: 'answer' };
  function make(at, opt = {}) {
    const parts = {}, d = opt.d || 1;
    function part(name) { const g = WB.group(); const els = [];
      return (parts[name] = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }), k: (el) => (el && els.push(el), el) }); }
    const arrow = (p, x1, y1, x2, y2, t, e = {}) => WB.arrow(x1, y1, x2, y2, t, 0.3 * d, p.o({ w: 5, head: 16, ...e }));
    const draw = {
      docLabel(t, p) { p.k(WB.text('document path', 610, 62, t, { align: 'center', size: 48, dur: opt.d ? 0.3 : undefined }));
        WB.line(440, 130, 780, 130, t + 0.55 * d, 0.4 * d, p.o({ w: 5, color: mu })); },
      qLabel(t, p) { p.k(WB.text('question path', 1658, 62, t, { align: 'center', size: 48, dur: opt.d ? 0.3 : undefined }));
        WB.line(1490, 130, 1826, 130, t + 0.55 * d, 0.4 * d, p.o({ w: 5, color: mu })); },
      sources(t, p) { DRAW.docs(84, 214, 92, 112, 3, t, p.o({ w: 5 }));
        p.k(WB.text('sources', 150, 336, t + 0.5 * d, { align: 'center', size: 40, dur: opt.d ? 0.2 : undefined })); },
      index(t, p) { WB.rect(IDX.x, IDX.y, IDX.w, IDX.h, t, 0.5 * d, p.o({ w: 7 }));
        p.k(WB.text('index', IDX.x + IDX.w / 2, IDX.y + 14, t + 0.35 * d, { align: 'center', size: 46, dur: opt.d ? 0.2 : undefined }));
        arrow(p, 1150, 250, 1194, 250, t + 0.2 * d); },
      vec(t, p) { DRAW.db(1253, 248, 62, 54, t, p.o({ w: 5 })); DRAW.db(1347, 248, 62, 54, t + 0.3 * d, p.o({ w: 5 })); },
      ask(t, p) { if (!opt.noPerson) DRAW.person(PX, PY, t, p.o({ s: 0.95, w: 6 })); arrow(p, 1722, 345, 1646, 268, t + 0.6 * d); },
      ret(t, p) { arrow(p, 1646, 470, 1722, 420, t); },
    };
    const into = { collect: [236, 250], clean: [472, 250], chunk: [698, 250], embed: [924, 250] };
    Object.keys(LABEL).forEach((k) => (draw[k] = (t, p) => {
      const [x, y] = BOX[k];
      WB.rect(x, y, BW, BH, t, 0.5 * d, p.o());
      p.k(WB.text(LABEL[k], x + BW / 2, y + BH / 2 - 26, t + 0.35 * d, { align: 'center', size: 42, dur: opt.d ? 0.2 : undefined }));
      if (into[k]) arrow(p, into[k][0], into[k][1], x - 6, y + 50, t - 0.2 * d);
      if (k === 'retrieve') arrow(p, 1404, 250, x - 6, 250, t - 0.2 * d);
      if (k === 'answer') arrow(p, 1546, 304, 1546, 414, t - 0.2 * d);
    }));
    ['docLabel', 'qLabel', 'sources', 'collect', 'clean', 'chunk', 'embed', 'index', 'vec', 'retrieve', 'ask', 'answer', 'ret']
      .forEach((n, i) => { if (at[n] != null) { WB.seed(500 + i * 37); draw[n](at[n], part(n)); } });
    WB.seed(opt.seed || 9);
    const op = (names, f) => [].concat(names).forEach((n) => { const p = parts[n]; if (!p) return;
      p.g.style.opacity = f; p.els.forEach((el) => (el.style.opacity = f)); });
    return { parts, op, rect: (n) => RECT[n], PX, PY };
  }
  // All parts at once, fast (the strip already on the board): t0 + small offsets.
  function all(t0, d = 0.3) { const n = ['docLabel', 'qLabel', 'sources', 'collect', 'clean', 'chunk', 'embed', 'index', 'vec', 'retrieve', 'ask', 'answer', 'ret'];
    return make(Object.fromEntries(n.map((k, i) => [k, t0 + i * 0.05])), { d }); }
  window.STRIP = { make, all, RECT };
})();

// ---- Lesson 12.6's own drawings (K). Icons copied from Module 12 siblings (shield, bolt, hourglass from 12.1;
// bucket, bell from 11.5; coin from 12.5) plus the kitchen board (s01-s03), the monitor screen, the load balancer,
// the quarantine table, a bug, a wrench, a globe and a stamp.
(function () {
  const mu = 'var(--muted)', NS = 'http://www.w3.org/2000/svg';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  function shield(cx, cy, s, t0, o = {}) {
    const p = (dx, dy) => `${cx + dx * s} ${cy + dy * s}`;
    WB.path(`M${p(0, -45)} Q${p(20, -32)} ${p(38, -34)} L${p(38, 0)} Q${p(36, 30)} ${p(0, 46)} Q${p(-36, 30)} ${p(-38, 0)} L${p(-38, -34)} Q${p(-20, -32)} ${p(0, -45)}`, t0, 0.5, P(o));
  }
  function bolt(cx, cy, s, t0, o = {}) {
    const p = (x, y) => [cx + x * s, cy + y * s];
    WB.poly([p(12, -55), p(-26, 6), p(2, 6), p(-14, 55), p(28, -10), p(0, -10), p(12, -55)], t0, o.dur || 0.4, P(o, { amp: 0.6, w: o.w || 6 }));
  }
  function hourglass(cx, cy0, s, t0, o = {}) {
    WB.poly([[cx - 34 * s, cy0 - 50 * s], [cx + 34 * s, cy0 - 50 * s], [cx - 34 * s, cy0 + 50 * s], [cx + 34 * s, cy0 + 50 * s], [cx - 34 * s, cy0 - 50 * s]], t0, 0.6, P(o, { amp: 0.8 }));
    WB.line(cx - 14 * s, cy0 + 42 * s, cx + 14 * s, cy0 + 42 * s, t0 + 0.6, 0.15, P(o, { w: 7 }));
  }
  function bucket(cx, y, w, h, t0, o = {}) {
    const ry = w * 0.12;
    WB.circle(cx, y, w / 2, t0, 0.35, P(o, { ry, amp: 1, turns: 1 }));
    WB.poly([[cx - w / 2, y], [cx - w * 0.38, y + h], [cx + w * 0.38, y + h], [cx + w / 2, y]], t0 + 0.3, 0.45, P(o, { amp: 0.8 }));
  }
  function bell(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 44 * s} ${cy + 30 * s} Q${cx - 36 * s} ${cy + 18 * s} ${cx - 34 * s} ${cy - 10 * s} Q${cx - 30 * s} ${cy - 52 * s} ${cx} ${cy - 54 * s} Q${cx + 30 * s} ${cy - 52 * s} ${cx + 34 * s} ${cy - 10 * s} Q${cx + 36 * s} ${cy + 18 * s} ${cx + 44 * s} ${cy + 30 * s} Z`, t0, 0.5, P(o));
    WB.circle(cx, cy + 42 * s, 9 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    WB.line(cx, cy - 54 * s, cx, cy - 66 * s, t0 + 0.5, 0.1, P(o, { w: 5 }));
  }
  // A coin with an SVG "$" (so it can sit in a moving group).
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o, { w: o.w || 5 }));
    WB.path(`M${cx + r * 0.32} ${cy - r * 0.38} Q${cx} ${cy - r * 0.6} ${cx - r * 0.3} ${cy - r * 0.3} Q${cx - r * 0.3} ${cy} ${cx} ${cy} Q${cx + r * 0.34} ${cy + r * 0.04} ${cx + r * 0.3} ${cy + r * 0.34} Q${cx} ${cy + r * 0.62} ${cx - r * 0.34} ${cy + r * 0.38} M${cx} ${cy - r * 0.68} L${cx} ${cy + r * 0.68}`, t0 + 0.3, 0.35, P(o, { w: 4 }));
  }
  // A clock or stopwatch whose hand the scene turns: returns the hand group (rotate about cx, cy).
  function dial(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    if (o.watch) { WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o)); WB.line(cx - 16, cy - r - 16, cx + 16, cy - r - 16, t0 + 0.35, 0.1, P(o)); }
    else WB.line(cx, cy, cx + r * 0.42, cy, t0 + 0.35, 0.15, P(o, { w: 5 }));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.7, t0 + 0.4, 0.15, { w: 5, parent: g, color: o.color });
    return g;
  }
  const spin = (g, cx, cy, deg) => g.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);
  function sun(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; WB.line(cx + Math.cos(a) * (r + 10), cy + Math.sin(a) * (r + 10), cx + Math.cos(a) * (r + 30), cy + Math.sin(a) * (r + 30), t0 + 0.3 + k * 0.04, 0.1, P(o, { w: 5 })); }
  }
  function bulb(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 20 * s, t0, 0.3, P(o, { w: 5 }));
    WB.rect(cx - 9 * s, cy + 20 * s, 18 * s, 12 * s, t0 + 0.25, 0.15, P(o, { w: 4 }));
  }
  function rays(cx, cy, r, t0, o = {}) {
    [-2.4, -1.57, -0.74, 0, Math.PI].forEach((a, k) => WB.line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r + 22), cy + Math.sin(a) * (r + 22), t0 + k * 0.05, 0.1, P(o, { w: 4 })));
  }
  function thermo(cx, cy, s, t0, o = {}) {   // bulb at the bottom (cx, cy)
    WB.circle(cx, cy, 16 * s, t0, 0.25, P(o, { w: 5 }));
    WB.poly([[cx - 8 * s, cy - 14 * s], [cx - 8 * s, cy - 120 * s], [cx + 8 * s, cy - 120 * s], [cx + 8 * s, cy - 14 * s]], t0 + 0.2, 0.35, P(o, { w: 5, amp: 0.4 }));
    WB.line(cx, cy - 10 * s, cx, cy - 70 * s, t0 + 0.5, 0.25, P(o, { w: 6, color: o.fillColor || 'var(--accent)' }));
  }
  function pot(cx, cy, s, t0, o = {}) {   // pot body top at cy
    WB.poly([[cx - 70 * s, cy], [cx - 62 * s, cy + 80 * s], [cx + 62 * s, cy + 80 * s], [cx + 70 * s, cy]], t0, 0.45, P(o, { amp: 0.8 }));
    WB.line(cx - 84 * s, cy, cx + 84 * s, cy, t0 + 0.35, 0.2, P(o));
    WB.line(cx - 84 * s, cy + 18 * s, cx - 106 * s, cy + 18 * s, t0 + 0.45, 0.1, P(o)); WB.line(cx + 84 * s, cy + 18 * s, cx + 106 * s, cy + 18 * s, t0 + 0.5, 0.1, P(o));
  }
  function steam(cx, cy, t0, o = {}) {
    [-30, 0, 30].forEach((dx, k) => WB.path(`M${cx + dx} ${cy} Q${cx + dx - 14} ${cy - 22} ${cx + dx} ${cy - 40} Q${cx + dx + 14} ${cy - 58} ${cx + dx} ${cy - 76}`, t0 + k * 0.1, 0.3, P(o, { w: 4, color: mu })));
  }
  function spoon(x, y, s, t0, o = {}) {   // bowl at (x, y), handle up-right
    WB.circle(x, y, 14 * s, t0, 0.2, P(o, { ry: 10 * s, w: 5 }));
    WB.line(x + 12 * s, y - 6 * s, x + 80 * s, y - 60 * s, t0 + 0.15, 0.2, P(o, { w: 5 }));
  }
  function clipboard(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o, { w: 5 }));
    WB.rect(x + w * 0.3, y - 10, w * 0.4, 20, t0 + 0.25, 0.15, P(o, { w: 4 }));
    const n = o.lines == null ? 3 : o.lines;
    for (let k = 0; k < n; k++) WB.line(x + w * 0.18, y + h * (0.3 + k * 0.2), x + w * 0.82, y + h * (0.3 + k * 0.2), t0 + 0.35 + k * 0.08, 0.12, P(o, { w: 3, color: mu }));
  }
  function crate(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o, { w: o.w || 5 }));
    WB.line(x + w / 2, y, x + w / 2, y + h, t0 + 0.3, 0.12, P(o, { w: 4 }));
    WB.line(x, y + h * 0.35, x + w, y + h * 0.35, t0 + 0.35, 0.12, P(o, { w: 4 }));
  }
  // A table seen from the front: top at y, legs down to y + h.
  function table(x, y, w, h, t0, o = {}) {
    WB.line(x, y, x + w, y, t0, 0.35, P(o, { w: o.w || 7 }));
    WB.line(x + 20, y, x + 20, y + h, t0 + 0.3, 0.15, P(o)); WB.line(x + w - 20, y, x + w - 20, y + h, t0 + 0.35, 0.15, P(o));
  }
  function fridge(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: 7 }));
    WB.line(x, y + h * 0.32, x + w, y + h * 0.32, t0 + 0.4, 0.2, P(o, { w: 5 }));
    WB.line(x + w - 24, y + h * 0.12, x + w - 24, y + h * 0.24, t0 + 0.5, 0.1, P(o, { w: 7 }));
    WB.line(x + w - 24, y + h * 0.4, x + w - 24, y + h * 0.6, t0 + 0.55, 0.1, P(o, { w: 7 }));
  }
  function bug(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 26 * s, t0, 0.3, P(o, { ry: 34 * s, w: 5 }));
    WB.circle(cx, cy - 44 * s, 13 * s, t0 + 0.25, 0.2, P(o, { w: 5 }));
    [-1, 1].forEach((sd) => [-16, 0, 16].forEach((dy, k) => WB.line(cx + sd * 24 * s, cy + dy * s, cx + sd * 48 * s, cy + dy * s + (k - 1) * 12 * s, t0 + 0.4 + k * 0.05, 0.1, P(o, { w: 4 }))));
    WB.line(cx - 6 * s, cy - 54 * s, cx - 18 * s, cy - 72 * s, t0 + 0.6, 0.1, P(o, { w: 4 })); WB.line(cx + 6 * s, cy - 54 * s, cx + 18 * s, cy - 72 * s, t0 + 0.6, 0.1, P(o, { w: 4 }));
  }
  function wrench(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 60 * s} ${cy + 60 * s} L${cx + 14 * s} ${cy - 14 * s}`, t0, 0.3, P(o, { w: 9 }));
    WB.path(`M${cx + 6 * s} ${cy - 30 * s} A${30 * s} ${30 * s} 0 1 1 ${cx + 30 * s} ${cy - 6 * s} L${cx + 36 * s} ${cy - 24 * s} L${cx + 24 * s} ${cy - 36 * s} Z`, t0 + 0.25, 0.4, P(o, { w: 6 }));
  }
  // The monitor: a screen on a stand with a pulse line (the thing that calls health endpoints).
  function monitor(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o, { w: 7 }));
    WB.line(x + w / 2, y + h, x + w / 2, y + h + 26, t0 + 0.35, 0.1, P(o)); WB.line(x + w / 2 - 40, y + h + 28, x + w / 2 + 40, y + h + 28, t0 + 0.4, 0.12, P(o));
    const yy = y + h * 0.55, pts = [[x + 16, yy], [x + w * 0.35, yy], [x + w * 0.45, yy - h * 0.3], [x + w * 0.55, yy + h * 0.25], [x + w * 0.63, yy], [x + w - 16, yy]];
    WB.path(WB.roughD(pts, 0.6), t0 + 0.45, 0.4, P(o, { w: 5, color: o.pulse || mu }));
  }
  // The load balancer: a box with three fan-out strokes.
  function lb(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o, { w: 7 }));
    const cx = x + w * 0.3, cy = y + h / 2;
    [-0.6, 0, 0.6].forEach((a, k) => WB.line(cx, cy, cx + w * 0.4 * Math.cos(a), cy + w * 0.4 * Math.sin(a), t0 + 0.35 + k * 0.06, 0.12, P(o, { w: 5 })));
    WB.circle(cx, cy, 8, t0 + 0.3, 0.1, P(o, { w: 5 }));
  }
  function eye(cx, cy, w, t0, o = {}) {
    const h = w * 0.36;
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy - h * 1.4} ${cx + w / 2} ${cy}`, t0, 0.3, P(o));
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy + h * 1.4} ${cx + w / 2} ${cy}`, t0 + 0.2, 0.3, P(o));
    WB.circle(cx, cy, h * 0.55, t0 + 0.4, 0.25, P(o));
  }
  function calendar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o, { w: 5 })); WB.line(x, y + h * 0.28, x + w, y + h * 0.28, t0 + 0.3, 0.12, P(o, { w: 5 }));
    [0.3, 0.7].forEach((f, k) => WB.line(x + w * f, y - 12, x + w * f, y + 12, t0 + 0.35 + k * 0.05, 0.1, P(o, { w: 5 })));
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) WB.circle(x + w * (0.17 + c * 0.22), y + h * (0.5 + r * 0.26), 3, t0 + 0.45 + (r * 4 + c) * 0.02, 0.06, P(o, { w: 4, color: mu }));
  }
  function globe(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    WB.circle(cx, cy, r * 0.42, t0 + 0.35, 0.35, P(o, { ry: r, w: 4, turns: 1 }));
    WB.line(cx - r, cy, cx + r, cy, t0 + 0.5, 0.2, P(o, { w: 4 }));
    WB.path(WB.roughD([...Array(13)].map((_, k) => [cx - r * 0.86 + k * r * 0.1435, cy - r * 0.5]), 0.5), t0 + 0.6, 0.2, P(o, { w: 4 }));
    WB.path(WB.roughD([...Array(13)].map((_, k) => [cx - r * 0.86 + k * r * 0.1435, cy + r * 0.5]), 0.5), t0 + 0.65, 0.2, P(o, { w: 4 }));
  }
  // A rubber stamp, face down at (cx, y).
  function stamp(cx, y, s, t0, o = {}) {
    WB.rect(cx - 60 * s, y - 30 * s, 120 * s, 30 * s, t0, 0.3, P(o));
    WB.poly([[cx - 18 * s, y - 30 * s], [cx - 14 * s, y - 80 * s], [cx + 14 * s, y - 80 * s], [cx + 18 * s, y - 30 * s]], t0 + 0.25, 0.25, P(o, { amp: 0.5 }));
    WB.circle(cx, y - 100 * s, 24 * s, t0 + 0.45, 0.25, P(o, { ry: 18 * s }));
  }
  // A small "doc" made of SVG only (for moving groups), w x h at (x, y).
  function sdoc(x, y, w, h, t0, o = {}) {
    const c = Math.min(w, h) * 0.25;
    WB.poly([[x, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x, y + h], [x, y]], t0, 0.35, P(o, { w: o.w || 5, amp: 0.8 }));
    for (let k = 0; k < 2; k++) WB.line(x + w * 0.2, y + h * (0.45 + k * 0.22), x + w * 0.78, y + h * (0.45 + k * 0.22), t0 + 0.3 + k * 0.06, 0.1, P(o, { w: 3, color: mu }));
  }
  // An SVG label (for moving groups): <text> in the hand font.
  function stext(str, x, y, t0, o = {}) {
    const el = document.createElementNS(NS, 'text');
    el.textContent = str; el.setAttribute('x', x); el.setAttribute('y', y);
    el.setAttribute('font-family', '"Noteworthy", "Chalkboard SE", "Marker Felt", "Comic Sans MS", cursive');
    el.setAttribute('font-weight', '700'); el.setAttribute('font-size', o.size || 40); el.setAttribute('text-anchor', o.anchor || 'middle');
    el.setAttribute('fill', o.color || 'var(--ink)');
    (o.parent || WB.group()).appendChild(el); return el;   // the scene sets its opacity

  }

  // ---- the kitchen board (s01-s03). Regions: fridges x 100-560, inspector x 620-1260, door + table x 1300-1850.
  // at: times per part; F: SC.fader(). Each part has its own seed so a cut redraws it the same.
  // Returns { A: fridge group, B: inspector group, C: door group, crates: SVG group of the two crates }.
  const FL = 780;
  function kitchen(at, F, d = 1) {
    const out = {};
    const A = (out.A = F.group()), B = (out.B = F.group()), C = (out.C = F.group()), Hd = (out.H = F.group()), Fl = (out.Fl = F.group());
    const q = (G, e = {}) => G.o({ w: 6, ...e }), D = (x) => x * d;
    if (at.title != null) { WB.seed(601); Hd.k(WB.text('a restaurant kitchen', 960, 50, at.title, { align: 'center', size: 60, dur: d < 1 ? 0.3 : undefined }));
      WB.line(80, FL, 1840, FL, at.title + D(0.4), D(0.8), q(Fl, { w: 6, color: mu })); }
    if (at.sun != null) { WB.seed(602); sun(170, 220, 34, at.sun, q(A, { w: 5 })); }
    if (at.fridges != null) { WB.seed(603); fridge(130, 360, 170, 420, at.fridges, q(A)); fridge(330, 360, 170, 420, at.fridges + D(0.35), q(A)); }
    if (at.glance != null) { WB.seed(604); DRAW.person(590, FL, at.glance, q(A, { s: 0.95 }));
      SC.dashLine(560, 618, 505, 540, at.glance + D(0.5), D(0.3), q(A, { w: 4, dash: 14, gap: 10 })); SC.dashLine(560, 628, 305, 470, at.glance + D(0.6), D(0.4), q(A, { w: 4, dash: 14, gap: 10 })); }
    if (at.light != null) { WB.seed(605); [215, 415].forEach((x, k) => { bulb(x, 400, 0.9, at.light + D(k * 0.15), q(A)); rays(x, 400, 26, at.light + D(0.3 + k * 0.15), q(A, { color: 'var(--ink)' })); }); }
    if (at.shut != null) { WB.seed(606); [130, 330].forEach((x, k) => SC.tick(x + 40, 620, at.shut + D(k * 0.2), q(A, { w: 7 }))); }
    if (at.watch != null) { WB.seed(607); out.watch = dial(420, 230, 46, at.watch, q(A, { watch: true }));
      A.k(WB.text('seconds', 420, 290, at.watch + D(0.3), { align: 'center', size: 42, dur: d < 1 ? 0.2 : undefined })); }
    if (at.cal != null) { WB.seed(608); calendar(680, 190, 110, 96, at.cal, q(B));
      B.k(WB.text('a week', 735, 298, at.cal + D(0.3), { align: 'center', size: 40, dur: d < 1 ? 0.2 : undefined })); }
    if (at.insp != null) { WB.seed(609); DRAW.person(760, FL, at.insp, q(B, { s: 1.15 }));
      WB.rect(940, 600, 300, 180, at.insp + D(0.3), D(0.4), q(B, { w: 6 })); }
    if (at.thermo != null) { WB.seed(610); pot(1040, 520, 0.85, at.thermo, q(B)); thermo(1070, 500, 0.9, at.thermo + D(0.4), q(B)); }
    if (at.sauce != null) { WB.seed(611); pot(1185, 540, 0.55, at.sauce, q(B)); steam(1150, 520, at.sauce + D(0.3), q(B)); spoon(1205, 548, 0.9, at.sauce + D(0.5), q(B)); }
    if (at.log != null) { WB.seed(612); clipboard(800, 600, 84, 110, at.log, q(B)); }
    if (at.hour != null) { WB.seed(613); out.clock = dial(1000, 238, 50, at.hour, q(B));
      B.k(WB.text('an hour', 1110, 210, at.hour + D(0.3), { size: 42, dur: d < 1 ? 0.2 : undefined })); }
    if (at.find != null) { WB.seed(614); SC.magnifier(870, 440, 42, at.find, q(B, { w: 7 })); SC.warn(1190, 372, 0.7, at.find + D(0.5), q(B, { color: 'var(--accent)' })); }
    // s02: door, shelves, table, the checker
    if (at.door != null) { WB.seed(620); WB.poly([[1720, FL], [1720, 380], [1850, 380], [1850, FL]], at.door, D(0.45), q(C, { w: 7 }));
      WB.poly([[1720, 380], [1690, 410], [1690, FL - 14], [1720, FL]], at.door + D(0.35), D(0.3), q(C, { w: 5 })); }
    if (at.shelves != null) { WB.seed(621); [300, 400].forEach((y, k) => WB.line(1320, y, 1600, y, at.shelves + D(k * 0.15), D(0.3), q(C, { w: 6 })));
      WB.line(1330, 300, 1330, 410, at.shelves + D(0.3), D(0.15), q(C, { w: 5 })); WB.line(1590, 300, 1590, 410, at.shelves + D(0.35), D(0.15), q(C, { w: 5 }));
      [[1360, 300, 40, 56], [1420, 300, 50, 70], [1500, 300, 44, 50], [1380, 400, 60, 60], [1470, 400, 40, 74], [1530, 400, 44, 50]].forEach(([x, y, w, h], k) =>
        WB.rect(x, y - h, w, h, at.shelves + D(0.4 + k * 0.08), D(0.2), q(C, { w: 4 })));
      C.k(WB.text('shelves', 1460, 150, at.shelves + D(0.4), { align: 'center', size: 40, dur: d < 1 ? 0.2 : undefined })); }
    if (at.table != null) { WB.seed(622); table(1290, 640, 270, 140, at.table, q(C)); }
    if (at.crates != null) { WB.seed(623); const g = (out.crates = WB.group()); C.g.appendChild(g);
      crate(1310, 556, 110, 84, at.crates, { w: 5, parent: g }); crate(1440, 566, 100, 74, at.crates + D(0.2), { w: 5, parent: g }); }
    if (at.checker != null) { WB.seed(624); DRAW.person(1620, FL, at.checker, q(C, { s: 0.85 })); }
    return out;
  }

  // ---- the depth board (s06-s08): heading, a ruler down the left edge, the shallow column (x 300-780) and the
  // deep column (x 1060-1540). at: times per part. Returns groups and the pulse dots / dials the scene animates.
  function depth(at, F, d = 1) {
    const out = {}, D = (x) => x * d, q = (G, e = {}) => G.o({ w: 6, ...e }), fast = d < 1 ? 0.2 : undefined;
    const H = (out.H = F.group()), L = (out.L = F.group()), R = (out.R = F.group());
    if (at.title != null) { WB.seed(701); H.k(WB.text('depth', 960, 46, at.title, { align: 'center', size: 64, dur: fast }));
      WB.line(860, 128, 1060, 128, at.title + D(0.4), D(0.4), q(H, { w: 5, color: mu })); }
    if (at.ruler != null) { WB.seed(702); WB.arrow(120, 190, 120, 830, at.ruler, D(0.8), q(H, { w: 6, head: 22 }));
      for (let k = 0; k < 8; k++) WB.line(120, 230 + k * 80, 146, 230 + k * 80, at.ruler + D(0.3 + k * 0.06), D(0.1), q(H, { w: 4 })); }
    // shallow column
    if (at.sHead != null) { WB.seed(711); L.k(WB.text('shallow check', 540, 140, at.sHead, { align: 'center', size: 48, dur: fast })); }
    if (at.sBox != null) { WB.seed(712); WB.rect(300, 290, 480, 150, at.sBox, D(0.5), q(L, { w: 7 })); WB.rect(500, 270, 80, 20, at.sBox + D(0.4), D(0.2), q(L, { w: 5 })); }
    if (at.sProbe != null) { WB.seed(713); SC.dashArrow(540, 205, 540, 264, at.sProbe, D(0.3), q(L, { w: 5, head: 14 })); }
    if (at.sRun != null) { WB.seed(714); out.sHeart = WB.group(); L.g.appendChild(out.sHeart); SC.heart(380, 365, 0.7, at.sRun, { w: 6, parent: out.sHeart });
      L.k(WB.text('running?', 590, 314, at.sRun + D(0.1), { align: 'center', size: 42, dur: fast })); }
    if (at.sAns != null) { WB.seed(715); L.k(WB.text('answering?', 590, 368, at.sAns, { align: 'center', size: 42, dur: fast })); SC.tick(802, 362, at.sAns + D(0.6), q(L, { w: 7 })); }
    if (at.sCheap != null) { WB.seed(716); coin(420, 560, 34, at.sCheap, q(L)); L.k(WB.text('cheap', 480, 528, at.sCheap + D(0.2), { size: 44, dur: fast })); }
    if (at.sOften != null) { WB.seed(717); out.sClock = dial(420, 700, 46, at.sOften, q(L, { w: 5 })); L.k(WB.text('every few seconds', 490, 672, at.sOften + D(0.2), { size: 42, dur: fast })); }
    out.sDot = SC.dot(L.g, 11);
    // deep column
    if (at.dHead != null) { WB.seed(721); R.k(WB.text('deep check', 1300, 140, at.dHead, { align: 'center', size: 48, dur: fast })); }
    if (at.dBox != null) { WB.seed(722); WB.rect(1060, 290, 480, 150, at.dBox, D(0.5), q(R, { w: 7 })); WB.rect(1260, 270, 80, 20, at.dBox + D(0.4), D(0.2), q(R, { w: 5 }));
      SC.heart(1140, 365, 0.7, at.dBox + D(0.4), q(R)); }
    if (at.dProbe != null) { WB.seed(723); SC.dashArrow(1300, 205, 1300, 264, at.dProbe, D(0.3), q(R, { w: 5, head: 14 })); }
    if (at.dIn != null) { WB.seed(724); SC.dashLine(1300, 300, 1300, 440, at.dIn, D(0.4), q(R, { w: 5 })); }
    if (at.dDeps != null) { WB.seed(725); DRAW.db(1170, 580, 150, 90, at.dDeps, q(R, { w: 6 })); DRAW.db(1430, 580, 150, 90, at.dDeps + D(0.3), q(R, { w: 6 }));
      SC.dashArrow(1300, 445, 1185, 545, at.dDeps + D(0.5), D(0.35), q(R, { w: 5, head: 14 })); SC.dashArrow(1300, 445, 1415, 545, at.dDeps + D(0.6), D(0.35), q(R, { w: 5, head: 14 })); }
    if (at.dSearch != null) { WB.seed(726); SC.magnifier(1278, 622, 20, at.dSearch, q(R, { w: 5 })); }
    if (at.dIdx != null) R.k(WB.text('index', 1170, 704, at.dIdx, { align: 'center', size: 40, dur: fast }));
    if (at.dRead != null) { WB.seed(727); sdoc(1522, 590, 50, 64, at.dRead, q(R)); }
    if (at.dMeta != null) R.k(WB.text('metadata store', 1430, 704, at.dMeta, { align: 'center', size: 40, dur: fast }));
    if (at.dSlow != null) { WB.seed(728); out.hg = WB.group(); R.g.appendChild(out.hg); hourglass(1700, 360, 0.8, at.dSlow, { w: 6, parent: out.hg }); }
    if (at.dCost != null) { WB.seed(729); coin(1170, 806, 26, at.dCost, q(R)); coin(1430, 806, 26, at.dCost + D(0.3), q(R)); }
    if (at.dOften != null) { WB.seed(730); out.dClock = dial(1700, 610, 46, at.dOften, q(R, { w: 5 })); R.k(WB.text('less often', 1700, 668, at.dOften + D(0.2), { align: 'center', size: 42, dur: fast })); }
    out.dDot = SC.dot(R.g, 11);
    return out;
  }
  // Move a pulse dot along a polyline: period p seconds from t0, travel fraction tr of the period.
  function pulse(el, t, t0, p, tr, pts) {
    if (t < t0) { el.style.opacity = 0; return; }
    const f = ((t - t0) % p) / p; if (f > tr) { el.style.opacity = 0; return; }
    let u = f / tr, segs = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
    let dd = u * tot, i = 0; while (i < segs.length - 1 && dd > segs[i]) { dd -= segs[i]; i++; }
    const g = Math.min(1, dd / segs[i]), x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * g, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * g;
    el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1)); el.style.opacity = 1;
  }

  // A pencil, tip at (x, y), pointing down-left.
  function pencil(x, y, s, t0, o = {}) {
    const p = (dx, dy) => [x + dx * s, y + dy * s];
    WB.poly([p(0, 0), p(10, -30), p(80, -100), p(100, -80), p(30, -10), p(0, 0)], t0, 0.45, P(o, { amp: 0.4 }));
    WB.line(...p(10, -30), ...p(30, -10), t0 + 0.4, 0.1, P(o, { w: 4 }));
  }
  // A door seen from the front with a handle: frame x, y, w, h.
  function door(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y + h], [x, y], [x + w, y], [x + w, y + h]], t0, 0.5, P(o, { w: o.w || 7 }));
    WB.rect(x + 20, y + 20, w - 40, h - 20, t0 + 0.4, 0.4, P(o, { w: 5 }));
    WB.circle(x + w - 46, y + h * 0.55, 10, t0 + 0.7, 0.15, P(o, { w: 5 }));
  }

  // Tints sized for the hold check: each [x, y, w, h, t0, hold?] gets opacity so that area x opacity ~ 65 000.
  function hls(list, MK) { list.forEach(([x, y, w, h, t0, hold]) => MARK.hl(x, y, w, h, t0, { hold: hold == null ? 0.5 : hold, opacity: Math.max(0.12, Math.min(0.45, 65000 / (w * h))), parent: MK })); }

  window.K = { hls, depth, pulse, pencil, door, mu, shield, bolt, hourglass, bucket, bell, coin, dial, spin, sun, bulb, rays, thermo, pot, steam, spoon, clipboard, crate, table, fridge,
    bug, wrench, monitor, lb, eye, calendar, globe, stamp, sdoc, stext, kitchen, FL };
})();
