// Project-only drawings for Lesson 13.1 (not a kit file). Part 1: Lesson 12.3's lib/scene.js (window.SC).
// Part 2: the course pipeline strip from Lesson 9.1 (window.STRIP). Part 3: this lesson's own drawings (window.L).
// Project-only drawings for Lesson 12.3 Bulkhead (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Generic helpers (fader, shift, zoom, dashes, arc, glow, dot, along, card, sbox, icons) copied from Lesson 11.3's
// lib/scene.js; moon and coin from Lesson 10.7. New here: ship (hull with bulkheads and flood water), snail
// (a slow part), pool (a box of slots), worker, breaker switch, weight, sun, popDots.
// Visual threads: the ship (s01-s02); the pool board: callers left, the pool of slots middle, downstream parts
// right (s03-s05); question pool vs re-index pool (s06, s09, s10, s13); one row of workers per source (s14-s15).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)', ac = 'var(--accent)';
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
  function zoom(G, s, cx, cy, dx = 0, dy = 0) {
    G.g.setAttribute('transform', `translate(${(dx + cx).toFixed(1)} ${(dy + cy).toFixed(1)}) scale(${s.toFixed(4)}) translate(${-cx} ${-cy})`);
    G.els.forEach((el) => { const L = parseFloat(el.style.left), Tp = parseFloat(el.style.top);
      el.style.transformOrigin = `${(cx - L).toFixed(1)}px ${(cy - Tp).toFixed(1)}px`; el.style.scale = s.toFixed(4);
      el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`; });
  }

  // ---- dashes and curves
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
  // A filled dot (a request) the scene places with along().
  function dot(parent, r = 13, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  function along(d, pts, p) {
    if (p <= 0 || p >= 1) { d.style.opacity = 0; return; }
    const seg = []; let L = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(l); L += l; }
    let s = p * L, i = 0; while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
    const f = seg[i] ? s / seg[i] : 0;
    d.setAttribute('cx', (pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f).toFixed(1));
    d.setAttribute('cy', (pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f).toFixed(1));
    d.style.opacity = 1;
  }
  // A box with an opaque ground fill (hides what is behind it) and an optional tint.
  function card(x, y, w, h, t0, o = {}) {
    const r = WB.rect(x, y, w, h, t0, o.dur || 0.5, P(o)); r.setAttribute('fill', 'var(--ground)');
    if (o.fill) { const f = WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.35, 0.4, 'var(--tint)', { opacity: o.fill === true ? 0.25 : o.fill, parent: o.parent });
      r.parentNode.insertBefore(f, r.nextSibling); }   // above the opaque card, below later strokes
    return r;
  }
  // A box with a centred label (opaque). Returns the label element.
  function sbox(x, y, w, h, label, t0, o = {}) {
    card(x, y, w, h, t0, o);
    if (label) return WB.text(label, x + w / 2, y + h / 2 - (o.size || 42) * 0.62, t0 + 0.3, { align: 'center', size: o.size || 42, color: o.color, dur: o.tdur });
  }

  // ---- icons centred on (cx, cy); s = 1 is about 100 px tall (Lesson 4.3)
  function lock(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 24 * s} ${cy - 14 * s} L${cx - 24 * s} ${cy - 26 * s} A${24 * s} ${24 * s} 0 0 1 ${cx + 24 * s} ${cy - 26 * s} L${cx + 24 * s} ${cy - 14 * s}`, t0, 0.3, P(o));
    WB.rect(cx - 40 * s, cy - 14 * s, 80 * s, 62 * s, t0 + 0.2, 0.35, P(o));
    WB.circle(cx, cy + 12 * s, 7 * s, t0 + 0.5, 0.12, P(o, { w: Math.max(3, (o.w || 6) - 2) }));
  }
  function signpost(cx, cy, s, t0, o = {}) {
    WB.line(cx, cy - 50 * s, cx, cy + 50 * s, t0, 0.25, P(o));
    WB.poly([[cx, cy - 44 * s], [cx + 40 * s, cy - 44 * s], [cx + 56 * s, cy - 30 * s], [cx + 40 * s, cy - 16 * s], [cx, cy - 16 * s]], t0 + 0.2, 0.3, P(o, { amp: 0.6 }));
    WB.poly([[cx, cy - 4 * s], [cx - 40 * s, cy - 4 * s], [cx - 56 * s, cy + 10 * s], [cx - 40 * s, cy + 24 * s], [cx, cy + 24 * s]], t0 + 0.4, 0.3, P(o, { amp: 0.6 }));
  }
  function shield(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx} ${cy - 50 * s} L${cx + 40 * s} ${cy - 36 * s} L${cx + 40 * s} ${cy} Q${cx + 36 * s} ${cy + 34 * s} ${cx} ${cy + 52 * s} Q${cx - 36 * s} ${cy + 34 * s} ${cx - 40 * s} ${cy} L${cx - 40 * s} ${cy - 36 * s} Z`, t0, 0.5, P(o));
    WB.poly([[cx - 18 * s, cy], [cx - 4 * s, cy + 16 * s], [cx + 20 * s, cy - 16 * s]], t0 + 0.45, 0.2, P(o, { amp: 0.4 }));
  }
  // The sign-in token: a ticket with a punched hole.
  function token(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 44 * s, cy - 26 * s, 88 * s, 52 * s, t0, 0.35, P(o, { w: o.w || 5 }));
    WB.circle(cx - 22 * s, cy, 9 * s, t0 + 0.3, 0.12, P(o, { w: 4 }));
    WB.line(cx, cy - 8 * s, cx + 30 * s, cy - 8 * s, t0 + 0.35, 0.1, P(o, { w: 3 }));
    WB.line(cx, cy + 8 * s, cx + 22 * s, cy + 8 * s, t0 + 0.4, 0.1, P(o, { w: 3 }));
  }
  // Rate limit: a stopwatch.
  function stopwatch(cx, cy, s, t0, o = {}) {
    const r = 40 * s;
    WB.circle(cx, cy + 6 * s, r, t0, 0.4, P(o)); WB.line(cx, cy + 6 * s - r, cx, cy - 6 * s - r, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 12 * s, cy - 8 * s - r, cx + 12 * s, cy - 8 * s - r, t0 + 0.35, 0.1, P(o));
    WB.line(cx, cy + 6 * s, cx + r * 0.5, cy + 6 * s - r * 0.45, t0 + 0.45, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 1) }));
  }
  // Upload cap: a file under a bar (the limit) with a small down arrow on it.
  function capFile(cx, cy, s, t0, o = {}) {
    const x = cx - 30 * s, y = cy - 30 * s, w = 60 * s, h = 76 * s, c = 16 * s;
    WB.poly([[x, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x, y + h], [x, y]], t0, 0.4, P(o, { w: o.w || 5, amp: 0.6 }));
    WB.line(cx - 44 * s, cy - 44 * s, cx + 44 * s, cy - 44 * s, t0 + 0.35, 0.2, P(o, { w: (o.w || 5) + 2 }));
    WB.line(cx - 12 * s, cy - 2 * s, cx + 12 * s, cy - 2 * s, t0 + 0.5, 0.1, P(o, { w: 3, color: mu }));
    WB.line(cx - 12 * s, cy + 16 * s, cx + 12 * s, cy + 16 * s, t0 + 0.55, 0.1, P(o, { w: 3, color: mu }));
  }
  const JOBS = [lock, token, stopwatch, capFile];   // the four jobs at the edge (s07, s08, s18)
  function gear(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 30 * s, t0, 0.4, P(o)); WB.circle(cx, cy, 10 * s, t0 + 0.3, 0.15, P(o, { w: 4 }));
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4;
      WB.line(cx + Math.cos(a) * 32 * s, cy + Math.sin(a) * 32 * s, cx + Math.cos(a) * 46 * s, cy + Math.sin(a) * 46 * s, t0 + 0.3 + k * 0.03, 0.08, P(o, { w: (o.w || 6) + 2 })); }
  }
  function bolt(cx, cy, s, t0, o = {}) {
    WB.poly([[cx + 14 * s, cy - 50 * s], [cx - 18 * s, cy + 2 * s], [cx + 12 * s, cy + 6 * s], [cx - 14 * s, cy + 52 * s]], t0, 0.35, P(o, { w: o.w || 7, amp: 0.6 }));
  }
  function bubble(x, y, w, h, t0, o = {}) {
    const tx = o.right ? x + w - 60 : x + 60, tip = o.right ? x + w - 24 : x + 24;
    WB.poly([[x, y], [x + w, y], [x + w, y + h], ...(o.right ? [[tx + 10, y + h], [tip, y + h + 34], [tx - 0, y + h]] : [[tx, y + h], [tip, y + h + 34], [tx - 10, y + h]]), [x, y + h]], t0, o.dur || 0.5, P(o, { closed: true, amp: 1, w: o.w || 5 }));
  }
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  // A browser window: x,y top-left; returns the inner area.
  function windowBox(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    WB.line(x, y + 40, x + w, y + 40, t0 + 0.35, 0.2, P(o, { w: 4 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 22 + k * 24, y + 20, 6, t0 + 0.45 + k * 0.04, 0.08, P(o, { w: 3 })));
    return { x: x + 16, y: y + 56, w: w - 32, h: h - 72 };
  }
  // A phone: rounded tall box with a speaker slit and a home dot.
  function phone(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    WB.line(x + w * 0.35, y + 14, x + w * 0.65, y + 14, t0 + 0.3, 0.1, P(o, { w: 4 }));
    WB.circle(x + w / 2, y + h - 16, 6, t0 + 0.35, 0.1, P(o, { w: 4 }));
  }
  // An ID card (who you are): a card with a face and two lines.
  function idCard(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o, { w: o.w || 5 }));
    WB.circle(x + h * 0.36, y + h * 0.42, h * 0.16, t0 + 0.25, 0.15, P(o, { w: 4 }));
    WB.path(`M${x + h * 0.14} ${y + h * 0.86} Q${x + h * 0.36} ${y + h * 0.5} ${x + h * 0.58} ${y + h * 0.86}`, t0 + 0.35, 0.15, P(o, { w: 4 }));
    WB.line(x + h * 0.75, y + h * 0.36, x + w - 14, y + h * 0.36, t0 + 0.4, 0.1, P(o, { w: 3, color: mu }));
    WB.line(x + h * 0.75, y + h * 0.62, x + w - 30, y + h * 0.62, t0 + 0.45, 0.1, P(o, { w: 3, color: mu }));
  }
  function eye(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 50 * s} ${cy} Q${cx} ${cy - 44 * s} ${cx + 50 * s} ${cy} Q${cx} ${cy + 44 * s} ${cx - 50 * s} ${cy}`, t0, 0.4, P(o));
    WB.circle(cx, cy, 11 * s, t0 + 0.3, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 1) }));
  }
  // A funnel (a filter): top width w, centre cx, top y.
  function funnel(cx, y, w, h, t0, o = {}) {
    WB.poly([[cx - w / 2, y], [cx + w / 2, y], [cx + w * 0.1, y + h * 0.6], [cx + w * 0.1, y + h], [cx - w * 0.1, y + h], [cx - w * 0.1, y + h * 0.6]], t0, 0.5, P(o, { closed: true, amp: 0.8 }));
  }
  // A small brick wall.
  function wall(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o));
    const rows = 3; for (let r = 1; r < rows; r++) WB.line(x, y + (h * r) / rows, x + w, y + (h * r) / rows, t0 + 0.25 + r * 0.05, 0.12, P(o, { w: 4 }));
    for (let r = 0; r < rows; r++) { const off = r % 2 ? 0.25 : 0.5; [off, off + 0.5].filter((f) => f < 1).forEach((f, k) =>
      WB.line(x + w * f, y + (h * r) / rows, x + w * f, y + (h * (r + 1)) / rows, t0 + 0.4 + r * 0.05 + k * 0.03, 0.08, P(o, { w: 4 }))); }
  }
  function robot(x, y, t0, o = {}) {
    const s = o.s || 1, top = y - 200 * s, q = (e = {}) => P(o, { w: o.w || 6, ...e });
    WB.line(x, top, x, top + 22 * s, t0, 0.15, q()); WB.circle(x, top - 6 * s, 7 * s, t0 + 0.1, 0.15, q({ w: 4 }));
    WB.rect(x - 38 * s, top + 22 * s, 76 * s, 60 * s, t0 + 0.15, 0.35, q());
    WB.circle(x - 15 * s, top + 50 * s, 6 * s, t0 + 0.4, 0.12, q({ w: 4 })); WB.circle(x + 15 * s, top + 50 * s, 6 * s, t0 + 0.45, 0.12, q({ w: 4 }));
    WB.rect(x - 46 * s, top + 92 * s, 92 * s, 70 * s, t0 + 0.4, 0.35, q());
    WB.line(x - 46 * s, top + 104 * s, x - 70 * s, top + 140 * s, t0 + 0.6, 0.15, q()); WB.line(x + 46 * s, top + 104 * s, x + 70 * s, top + 140 * s, t0 + 0.6, 0.15, q());
    WB.line(x - 22 * s, top + 162 * s, x - 22 * s, y, t0 + 0.7, 0.12, q()); WB.line(x + 22 * s, top + 162 * s, x + 22 * s, y, t0 + 0.75, 0.12, q());
  }
  function hourglass(cx, cy, h, t0, o = {}) {
    const w = h * 0.62;
    WB.line(cx - w - 8, cy - h, cx + w + 8, cy - h, t0, 0.2, P(o));
    WB.line(cx - w - 8, cy + h, cx + w + 8, cy + h, t0 + 0.1, 0.2, P(o));
    WB.poly([[cx - w, cy - h], [cx - 6, cy - 4], [cx - 6, cy + 4], [cx - w, cy + h]], t0 + 0.2, 0.35, P(o, { amp: 0.8 }));
    WB.poly([[cx + w, cy - h], [cx + 6, cy - 4], [cx + 6, cy + 4], [cx + w, cy + h]], t0 + 0.25, 0.35, P(o, { amp: 0.8 }));
  }
  const tick = (x, y, t0, o = {}) => WB.poly([[x, y], [x + 14 * (o.s || 1), y + 18 * (o.s || 1)], [x + 40 * (o.s || 1), y - 20 * (o.s || 1)]], t0, 0.3, P(o, { w: o.w || 7, amp: 0.5 }));
  function cross(x, y, s, t0, o = {}) { WB.line(x - s, y - s, x + s, y + s, t0, 0.2, P(o, { w: o.w || 8 })); WB.line(x + s, y - s, x - s, y + s, t0 + 0.15, 0.2, P(o, { w: o.w || 8 })); }

  function coin(cx, cy, r, t0, o = {}) { WB.circle(cx, cy, r, t0, 0.3, P(o)); WB.circle(cx, cy, r * 0.62, t0 + 0.25, 0.2, P(o, { w: 4 })); }
  function moon(cx, cy, r, t0, o = {}) { WB.path(`M${cx} ${cy - r} A${r} ${r} 0 1 0 ${cx} ${cy + r} A${r * 1.3} ${r * 1.3} 0 0 1 ${cx} ${cy - r}`, t0, 0.45, P(o, { w: o.w || 5 })); }
  function sun(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o, { w: o.w || 5 }));
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4;
      WB.line(cx + Math.cos(a) * r * 1.35, cy + Math.sin(a) * r * 1.35, cx + Math.cos(a) * r * 1.8, cy + Math.sin(a) * r * 1.8, t0 + 0.3 + k * 0.03, 0.08, P(o, { w: o.w || 5 })); }
  }

  // ---- the ship, drawn in base coordinates (hull 360..1560 x, deck y 420, keel y 640, waterline y 540).
  // Put it in a group and place the group with a transform. walls: draw the bulkheads.
  const HULL = [[360, 420], [1560, 420], [1460, 640], [460, 640]], WALLX = [600, 840, 1080, 1320];
  const xl = (y) => 360 + (y - 420) * 100 / 220, xr = (y) => 1560 - (y - 420) * 100 / 220;
  function ship(g, t0, o = {}) {
    const q = (e = {}) => ({ w: 8, parent: g, ...e });
    const hull = WB.poly(HULL, t0, 0.8, q({ closed: true, amp: 1.2 })); hull.setAttribute('fill', 'var(--ground)');
    WB.rect(700, 300, 420, 120, t0 + 0.6, 0.5, q({ w: 7 }));
    WB.rect(1180, 220, 90, 200, t0 + 0.8, 0.4, q({ w: 7 }));
    [780, 900, 1020].forEach((x, k) => WB.circle(x, 360, 18, t0 + 0.9 + k * 0.06, 0.15, q({ w: 5 })));
    const wt = o.walls == null ? t0 + 1.0 : o.walls;
    if (wt !== false) WALLX.forEach((x, k) => WB.line(x, 424, x, 636, wt + k * 0.18, 0.3, q({ w: 9, amp: 0.6, color: o.wallColor })));
    return hull;
  }
  // Flood water: a polygon in g filling the hull from `level` (y) down to the keel, between x0 and x1.
  function water(g) {
    const el = document.createElementNS(NS, 'path'); el.setAttribute('fill', 'var(--tint)'); el.style.opacity = 0.45;
    g.appendChild(el);
    return (level, x0 = 0, x1 = 2000) => {
      if (level >= 636) { el.setAttribute('d', ''); return; }
      const L = [], R = [];
      for (let k = 0; k <= 8; k++) { const y = level + (636 - level) * k / 8; L.push([Math.max(x0, xl(y) + 6), y]); R.push([Math.min(x1, xr(y) - 6), y]); }
      el.setAttribute('d', 'M' + [...L, ...R.reverse()].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L') + ' Z');
    };
  }

  // ---- a snail (a slow part), centred on its shell
  function snail(cx, cy, s, t0, o = {}) {
    const pts = []; for (let k = 0; k <= 40; k++) { const a = k * 0.42, r = (4 + k * 0.95) * s; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    WB.path(WB.roughD(pts, 0.3), t0, 0.5, P(o, { w: o.w || 5 }));
    WB.path(`M${cx - 44 * s} ${cy + 42 * s} L${cx + 70 * s} ${cy + 42 * s} Q${cx + 86 * s} ${cy + 40 * s} ${cx + 80 * s} ${cy + 18 * s}`, t0 + 0.4, 0.3, P(o, { w: o.w || 5 }));
    WB.line(cx + 74 * s, cy + 18 * s, cx + 84 * s, cy - 14 * s, t0 + 0.65, 0.12, P(o, { w: 4 }));
    WB.line(cx + 80 * s, cy + 20 * s, cx + 100 * s, cy - 6 * s, t0 + 0.7, 0.12, P(o, { w: 4 }));
  }

  // ---- a pool: an outer box split into cols x rows slots. Returns the slot centres (row by row).
  function pool(x, y, cols, rows, cw, ch, t0, o = {}) {
    const W = cols * cw, H = rows * ch, c = [];
    const r = card(x, y, W, H, t0, P(o, { w: o.w || 7, dur: o.dur || 0.5 }));
    for (let i = 1; i < cols; i++) WB.line(x + i * cw, y + 6, x + i * cw, y + H - 6, t0 + 0.3 + i * 0.04, 0.15, P(o, { w: 3, color: mu, amp: 0.5 }));
    for (let j = 1; j < rows; j++) WB.line(x + 6, y + j * ch, x + W - 6, y + j * ch, t0 + 0.35 + j * 0.04, 0.2, P(o, { w: 3, color: mu, amp: 0.5 }));
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) c.push([x + i * cw + cw / 2, y + j * ch + ch / 2]);
    return c;
  }
  // Filled dots at fixed places (slots or a queue); show(t, times) pops dot k in at times[k] (null = hidden),
  // out at outs[k] if given.
  function popDots(parent, pts, r = 16, color = 'var(--ink)') {
    const ds = pts.map(([x, y]) => { const d = dot(parent, r, color); d.setAttribute('cx', x); d.setAttribute('cy', y); return d; });
    return { ds, show(t, ins, outs = []) { ds.forEach((d, k) => { const a = ins[k];
      d.style.opacity = a == null ? 0 : MG.prog(t, a, 0.2) * (outs[k] == null ? 1 : 1 - MG.prog(t, outs[k], 0.25)); }); } };
  }
  // A worker: small cog.
  function worker(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 20 * s, t0, 0.25, P(o, { w: o.w || 5 }));
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3;
      WB.line(cx + Math.cos(a) * 22 * s, cy + Math.sin(a) * 22 * s, cx + Math.cos(a) * 32 * s, cy + Math.sin(a) * 32 * s, t0 + 0.2 + k * 0.02, 0.06, P(o, { w: (o.w || 5) + 1 })); }
  }
  // A circuit breaker: two contacts on a line and a lever group (rotate it about (cx - 40, cy) to open).
  function breaker(cx, cy, t0, o = {}) {
    WB.circle(cx - 40, cy, 9, t0, 0.15, P(o, { w: 5 })); WB.circle(cx + 40, cy, 9, t0 + 0.1, 0.15, P(o, { w: 5 }));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx - 34, cy - 2, cx + 36, cy - 2, t0 + 0.2, 0.2, { w: 7, parent: g });
    WB.rect(cx - 90, cy - 70, 180, 120, t0 - 0.2, 0.4, P(o, { w: 5, color: mu }));
    return g;
  }
  // A weight (kettlebell) standing on y.
  function weight(cx, y, s, t0, o = {}) {
    WB.path(`M${cx - 50 * s} ${y} L${cx + 50 * s} ${y} L${cx + 30 * s} ${y - 64 * s} L${cx - 30 * s} ${y - 64 * s} Z`, t0, 0.4, P(o));
    WB.circle(cx, y - 80 * s, 14 * s, t0 + 0.35, 0.2, P(o, { w: Math.max(4, (o.w || 6) - 1) }));
  }

  function heart(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    return WB.path(`M${k(0, 36)} C${k(-24, 18)} ${k(-44, 4)} ${k(-40, -16)} C${k(-36, -38)} ${k(-8, -40)} ${k(0, -18)} C${k(8, -40)} ${k(36, -38)} ${k(40, -16)} C${k(44, 4)} ${k(24, 18)} ${k(0, 36)}`, t0, 0.6, P(o));
  }

  window.SC = { heart, mu, ac, P, fader, shift, zoom, dashLine, dashArrow, dashRect, arc, glow, dot, along, card, sbox,
    lock, signpost, shield, token, stopwatch, capFile, gear, bolt, bubble, warn, windowBox, phone, idCard, eye, funnel, wall,
    robot, hourglass, tick, cross, coin, moon, sun, ship, water, WALLX, snail, pool, popDots, worker, breaker, weight };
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

// ---- Part 3: Lesson 13.1's own drawings (window.L).
// Visual threads: the house folder and its few pages (s01-s03); the kit pieces as tinted cards with one icon each
// (s04, s10, s11, s13, s14); the five-step argument (s03 house pages, s05); the map board: the design document page on the
// right with its ten section rows, numbers written only when said (s06-s09, s11, s20); body page and appendix stack
// (s12-s14); the three failures (s16-s19).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)', ac = 'var(--accent)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  // SVG text (follows its group's transform). Revealed by the scene through opacity (o.op) or left visible.
  function stext(parent, str, x, y, o = {}) {
    const e = document.createElementNS(NS, 'text');
    Object.entries({ x, y, 'text-anchor': o.anchor || 'start', fill: o.color || 'var(--ink)', 'font-size': o.size || 40, 'font-weight': 700 }).forEach(([k, v]) => e.setAttribute(k, v));
    e.style.fontFamily = 'var(--hand)'; e.textContent = str; (parent || WB.group()).appendChild(e); return e;
  }
  // ---- the map board page (s06-s09, s11): the design document, ten section rows.
  const SECT = ['job and users', 'requirements', 'current state', 'estimates', 'design', 'deep dives', 'decisions', 'risks', 'monitoring', 'open questions'];
  const PG = { x: 1240, y: 70, w: 580, h: 800, r0: 176, rh: 68, nx: 1290, lx: 1330 };
  const rowY = (k) => PG.r0 + k * PG.rh;           // top of row k
  const rowC = (k) => rowY(k) + PG.rh / 2;         // centre
  function page(t0, o = {}) {
    const d = o.d || 1, els = [], { x, y, w, h } = PG, c = 70;
    const pg = WB.poly([[x, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x, y + h], [x, y]], t0, 0.6 * d, P(o, { w: 7 }));
    pg.setAttribute('fill', 'var(--ground)'); PG.tg = WB.group(); if (o.parent) o.parent.appendChild(PG.tg);
    WB.poly([[x + w - c, y], [x + w - c, y + c], [x + w, y + c]], t0 + 0.4 * d, 0.2 * d, P(o, { w: 5 }));
    els.push(WB.text('design document', x + 40, y + 22, t0 + 0.3 * d, { size: 46, dur: Math.max(0.2, 0.6 * d) }));
    WB.line(x + 40, y + 92, x + 420, y + 92, t0 + 0.6 * d, 0.3 * d, P(o, { w: 4, color: mu }));
    const rows = o.rows || SECT.map((_, k) => t0 + 0.5 * d + k * 0.12 * d);
    SECT.forEach((s, k) => { if (rows[k] == null) return;
      els.push(WB.text(s, PG.lx, rowY(k) + 10, rows[k], { size: 38, dur: Math.max(0.15, 0.35 * d) }));
      if (o.bullets) WB.circle(PG.nx, rowC(k), 7, rows[k] - 0.1, 0.12, P(o, { w: 5 })); });
    return els;
  }
  // The section number in front of row k (only when it is said).
  const num = (k, t0, o = {}) => WB.text(String(k + 1), PG.nx, rowY(k) + 8, t0, { align: 'center', size: 42, dur: 0.25, cls: o.cls, color: o.color });
  // Tint over row k (focus); returns the fill.
  const rowTint = (k, t0, o = {}) => WB.fill(PG.x + 10, rowY(k) + 4, PG.w - 24, PG.rh - 8, t0, 0.4, 'var(--tint)', { opacity: o.opacity || 0.3, parent: o.parent || PG.tg });

  // ---- kit cards: a tinted card with one icon; label below. kind: callmap, estimate, decision, monitor, placement,
  // caching, job, antipattern, reliability, catalog. (x, y) top-left; default 220 x 170.
  function kit(x, y, kind, label, t0, o = {}) {
    const w = o.w || 220, h = o.h || 170, d = o.d || 1, q = (e = {}) => P(o, { w: 5, ...e });
    const r = WB.rect(x, y, w, h, t0, 0.45 * d, P(o, { w: 6 })); r.setAttribute('fill', 'var(--ground)');
    const f = WB.fill(x + 5, y + 5, w - 10, h - 10, t0 + 0.3 * d, 0.35 * d, 'var(--tint)', { opacity: o.fill || 0.18, parent: o.parent });
    r.parentNode.insertBefore(f, r.nextSibling);
    const cx = x + w / 2, cy = y + h / 2, t1 = t0 + 0.35 * d, s = Math.min(w, h) / 170;
    icon(kind, cx, cy, s, t1, q, d);
    if (label) return WB.text(label, cx, y + h + 8, t0 + 0.4 * d, { align: 'center', size: o.size || 38, dur: Math.max(0.15, 0.45 * d), color: o.lc });
  }
  function icon(kind, cx, cy, s, t1, q, d = 1) {
    const D = (v) => v * d;
    if (kind === 'callmap') {
      [[-60, -35], [10, -35], [10, 35]].forEach(([dx, dy], k) => WB.rect(cx + dx * s - 22 * s, cy + dy * s - 18 * s, 44 * s, 36 * s, t1 + D(k * 0.12), D(0.2), q()));
      WB.arrow(cx - 36 * s, cy - 35 * s, cx - 14 * s, cy - 35 * s, t1 + D(0.3), D(0.12), q({ w: 4, head: 10 }));
      WB.arrow(cx + 10 * s, cy - 15 * s, cx + 10 * s, cy + 14 * s, t1 + D(0.38), D(0.12), q({ w: 4, head: 10 }));
      WB.circle(cx + 62 * s, cy - 35 * s, 14 * s, t1 + D(0.45), D(0.15), q({ w: 4 }));
    } else if (kind === 'estimate') {
      for (let k = 0; k < 3; k++) WB.line(cx - 60 * s, cy - 40 * s + k * 30 * s, cx + 60 * s, cy - 40 * s + k * 30 * s, t1 + D(k * 0.08), D(0.15), q({ w: 3, color: mu }));
      WB.line(cx - 10 * s, cy - 55 * s, cx - 10 * s, cy + 10 * s, t1 + D(0.25), D(0.12), q({ w: 3, color: mu }));
      WB.line(cx - 60 * s, cy + 32 * s, cx + 60 * s, cy + 32 * s, t1 + D(0.35), D(0.15), q({ w: 6 }));
      WB.path(`M${cx - 20 * s} ${cy + 52 * s} q${10 * s} ${-8 * s} ${20 * s} 0 t${20 * s} 0 M${cx - 20 * s} ${cy + 64 * s} q${10 * s} ${-8 * s} ${20 * s} 0 t${20 * s} 0`, t1 + D(0.45), D(0.2), q({ w: 4 }));
    } else if (kind === 'decision' || kind === 'antipattern' || kind === 'reliability') {
      for (let k = 0; k < 3; k++) { const yy = cy - 40 * s + k * 38 * s;
        WB.rect(cx - 62 * s, yy - 12 * s, 24 * s, 24 * s, t1 + D(k * 0.1), D(0.12), q({ w: 4 }));
        WB.line(cx - 26 * s, yy, cx + 60 * s - (k % 2) * 20 * s, yy, t1 + D(0.05 + k * 0.1), D(0.12), q({ w: 3, color: mu }));
        if (kind === 'antipattern') { WB.line(cx - 58 * s, yy - 8 * s, cx - 42 * s, yy + 8 * s, t1 + D(0.35 + k * 0.08), D(0.06), q({ w: 4 })); WB.line(cx - 42 * s, yy - 8 * s, cx - 58 * s, yy + 8 * s, t1 + D(0.38 + k * 0.08), D(0.06), q({ w: 4 })); }
        else WB.poly([[cx - 58 * s, yy], [cx - 51 * s, yy + 8 * s], [cx - 38 * s, yy - 10 * s]], t1 + D(0.35 + k * 0.08), D(0.1), q({ w: 4, amp: 0.3 })); }
    } else if (kind === 'monitor') {
      const r = 52 * s, arc = [...Array(13)].map((_, k) => [cx + r * Math.cos(Math.PI + k * Math.PI / 12), cy + 24 * s + r * Math.sin(Math.PI + k * Math.PI / 12)]);
      WB.path(WB.roughD(arc, 0.8), t1, D(0.3), q());
      WB.line(cx - r - 6 * s, cy + 24 * s, cx + r + 6 * s, cy + 24 * s, t1 + D(0.2), D(0.15), q());
      WB.line(cx, cy + 24 * s, cx + 28 * s, cy - 14 * s, t1 + D(0.35), D(0.15), q({ w: 6 }));
    } else if (kind === 'placement') {
      DRAW.db(cx - 60 * s, cy - 40 * s, 50 * s, 44 * s, t1, q({ w: 4 })); DRAW.db(cx + 60 * s, cy - 40 * s, 50 * s, 44 * s, t1 + D(0.15), q({ w: 4 }));
      WB.circle(cx, cy + 6 * s, 8 * s, t1 + D(0.4), D(0.1), q({ w: 4 }));
      WB.path(`M${cx} ${cy + 36 * s} L${cx - 18 * s} ${cy + 6 * s} A${19 * s} ${19 * s} 0 1 1 ${cx + 18 * s} ${cy + 6 * s} Z`, t1 + D(0.35), D(0.2), q({ w: 4 }));
    } else if (kind === 'caching') {
      WB.rect(cx - 50 * s, cy - 50 * s, 100 * s, 100 * s, t1, D(0.25), q());
      WB.poly([[cx + 10 * s, cy - 36 * s], [cx - 14 * s, cy + 4 * s], [cx + 10 * s, cy + 4 * s], [cx - 10 * s, cy + 38 * s]], t1 + D(0.25), D(0.2), q({ w: 5, amp: 0.4 }));
    } else if (kind === 'job') {
      WB.circle(cx, cy, 30 * s, t1, D(0.25), q()); WB.circle(cx, cy, 10 * s, t1 + D(0.2), D(0.1), q({ w: 4 }));
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; WB.line(cx + Math.cos(a) * 32 * s, cy + Math.sin(a) * 32 * s, cx + Math.cos(a) * 46 * s, cy + Math.sin(a) * 46 * s, t1 + D(0.25 + k * 0.02), D(0.06), q({ w: 7 })); }
    } else if (kind === 'catalog') {
      WB.rect(cx - 50 * s, cy - 56 * s, 100 * s, 112 * s, t1, D(0.25), q());
      WB.line(cx - 34 * s, cy - 56 * s, cx - 34 * s, cy + 56 * s, t1 + D(0.2), D(0.12), q({ w: 4 }));
      [0, 1, 2].forEach((k) => WB.rect(cx + 50 * s, cy - 44 * s + k * 32 * s, 14 * s, 22 * s, t1 + D(0.3 + k * 0.06), D(0.08), q({ w: 4 })));
    } else if (kind === 'note') {
      DRAW.doc(cx - 46 * s, cy - 58 * s, 92 * s, 116 * s, t1, q({ w: 5 }));
    }
  }
  // ---- small things
  function folder(x, y, w, h, t0, o = {}) {
    const d = o.d || 1;
    const b = WB.poly([[x, y + h], [x, y], [x + w * 0.32, y], [x + w * 0.38, y + 26], [x + w, y + 26], [x + w, y + h]], t0, 0.5 * d, P(o, { closed: true, amp: 1, w: o.w || 7 }));
    b.setAttribute('fill', 'var(--ground)');
    const f = WB.poly([[x - 14, y + 60], [x + w + 14, y + 60], [x + w, y + h], [x, y + h]], t0 + 0.4 * d, 0.4 * d, P(o, { closed: true, amp: 1, w: o.w || 7 }));
    if (o.front !== false) f.setAttribute('fill', 'var(--ground)');
    return { back: b, front: f };
  }
  function house(cx, base, s, t0, o = {}) {
    const w = 220 * s, h = 150 * s;
    WB.poly([[cx - w / 2, base], [cx - w / 2, base - h], [cx + w / 2, base - h], [cx + w / 2, base]], t0, 0.45, P(o, { w: o.w || 7 }));
    WB.poly([[cx - w / 2 - 24 * s, base - h], [cx, base - h - 110 * s], [cx + w / 2 + 24 * s, base - h]], t0 + 0.35, 0.35, P(o, { w: o.w || 7, amp: 1 }));
    WB.rect(cx - 24 * s, base - 80 * s, 48 * s, 80 * s, t0 + 0.6, 0.2, P(o, { w: 5 }));
    WB.rect(cx + 44 * s, base - 120 * s, 44 * s, 40 * s, t0 + 0.7, 0.2, P(o, { w: 5 }));
  }
  function ladder(x, y, h, t0, o = {}) {
    WB.line(x, y, x + 30, y + h, t0, 0.3, P(o, { w: 5 })); WB.line(x + 50, y, x + 80, y + h, t0 + 0.1, 0.3, P(o, { w: 5 }));
    for (let k = 1; k < 6; k++) { const f = k / 6; WB.line(x + 30 * f, y + h * f, x + 50 + 30 * f, y + h * f, t0 + 0.3 + k * 0.05, 0.08, P(o, { w: 4 })); }
  }
  function floorplan(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o, { w: o.w || 6 }));
    WB.line(x + w * 0.55, y, x + w * 0.55, y + h * 0.6, t0 + 0.35, 0.15, P(o, { w: 5 }));
    WB.line(x, y + h * 0.55, x + w * 0.3, y + h * 0.55, t0 + 0.45, 0.12, P(o, { w: 5 }));
    WB.line(x + w * 0.42, y + h * 0.55, x + w * 0.55, y + h * 0.55, t0 + 0.5, 0.08, P(o, { w: 5 }));
    WB.path(`M${x + w * 0.3} ${y + h * 0.55} A${w * 0.12} ${w * 0.12} 0 0 1 ${x + w * 0.42} ${y + h * 0.55 - w * 0.12}`, t0 + 0.55, 0.12, P(o, { w: 3, color: mu }));
  }
  function balance(cx, cy, s, t0, o = {}) {
    WB.line(cx, cy - 50 * s, cx, cy + 50 * s, t0, 0.2, P(o)); WB.line(cx - 34 * s, cy + 50 * s, cx + 34 * s, cy + 50 * s, t0 + 0.15, 0.12, P(o));
    WB.line(cx - 64 * s, cy - 40 * s, cx + 64 * s, cy - 40 * s, t0 + 0.25, 0.2, P(o));
    [-1, 1].forEach((k, j) => { const x = cx + k * 64 * s;
      WB.poly([[x - 26 * s, cy + 2 * s], [x, cy - 40 * s], [x + 26 * s, cy + 2 * s]], t0 + 0.4 + j * 0.1, 0.15, P(o, { w: 4, amp: 0.4 }));
      WB.path(`M${x - 30 * s} ${cy + 2 * s} Q${x} ${cy + 26 * s} ${x + 30 * s} ${cy + 2 * s} Z`, t0 + 0.5 + j * 0.1, 0.15, P(o, { w: 4 })); });
  }
  function checklist(x, y, w, n, t0, o = {}) {
    const g = o.gap || 46;
    for (let k = 0; k < n; k++) { const yy = y + k * g;
      WB.rect(x, yy - 13, 26, 26, t0 + k * 0.12, 0.12, P(o, { w: 4 }));
      WB.line(x + 40, yy, x + w - (k % 2) * 30, yy, t0 + 0.06 + k * 0.12, 0.15, P(o, { w: 4, color: mu }));
      if (o.ticks !== false) WB.poly([[x + 4, yy], [x + 11, yy + 8], [x + 24, yy - 10]], t0 + 0.3 + k * 0.12, 0.1, P(o, { w: 4, amp: 0.3 })); }
  }
  function napkin(x, y, s, t0, o = {}) {
    const w = 170 * s, pts = []; for (let k = 0; k <= 10; k++) pts.push([x + w * k / 10, y + (k % 2 ? 5 : -5)]);
    WB.path(WB.roughD([...pts, [x + w, y + w], [x, y + w], [x, y]], 0.8), t0, 0.5, P(o, { w: o.w || 5 }));
    WB.path(WB.roughD([[x + 24, y + 50], [x + 50, y + 40], [x + 80, y + 58], [x + 110, y + 42], [x + 140, y + 54]].map(([a, b]) => [x + (a - x) * s, y + (b - y) * s]), 1), t0 + 0.4, 0.3, P(o, { w: 4, color: mu }));
    WB.path(WB.roughD([[x + 24, y + 90], [x + 60, y + 82], [x + 100, y + 96]].map(([a, b]) => [x + (a - x) * s, y + (b - y) * s]), 1), t0 + 0.6, 0.2, P(o, { w: 4, color: mu }));
  }
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  function hardhat(cx, top, s, t0, o = {}) {   // a builder: person with a hat
    DRAW.person(cx, top + 180 * s, t0, P(o, { s }));
    WB.path(`M${cx - 34 * s} ${top + 8 * s} Q${cx} ${top - 34 * s} ${cx + 34 * s} ${top + 8 * s} Z`, t0 + 0.6, 0.25, P(o, { w: 5 }));
    WB.line(cx - 44 * s, top + 8 * s, cx + 44 * s, top + 8 * s, t0 + 0.8, 0.12, P(o, { w: 6 }));
  }
  function calendar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o)); WB.line(x, y + h * 0.28, x + w, y + h * 0.28, t0 + 0.3, 0.15, P(o, { w: 5 }));
    WB.line(x + w * 0.28, y - 14, x + w * 0.28, y + 14, t0 + 0.4, 0.08, P(o, { w: 6 })); WB.line(x + w * 0.72, y - 14, x + w * 0.72, y + 14, t0 + 0.45, 0.08, P(o, { w: 6 }));
  }
  function grid(x, y, cols, rh, nRows, t0, o = {}) {
    const W = cols.reduce((a, b) => a + b, 0), H = rh * (nRows + 1), d = o.d || 1;
    WB.rect(x, y, W, H, t0, 0.6 * d, P(o, { w: o.w || 6 }));
    WB.line(x, y + rh, x + W, y + rh, t0 + 0.4 * d, 0.3 * d, P(o, { w: 5 }));
    let xx = x; cols.slice(0, -1).forEach((c, i) => { xx += c; WB.line(xx, y, xx, y + H, t0 + 0.5 * d + i * 0.06 * d, 0.25 * d, P(o, { w: 3, color: mu })); });
    for (let j = 2; j <= nRows; j++) WB.line(x, y + j * rh, x + W, y + j * rh, t0 + 0.6 * d + j * 0.05 * d, 0.25 * d, P(o, { w: 3, color: mu }));
    const X = (i) => x + cols.slice(0, i).reduce((a, b) => a + b, 0);
    return { x: X, y: (j) => y + j * rh, cx: (i) => X(i) + cols[i] / 2, cy: (j) => y + j * rh + rh / 2, W, H };
  }
  const scribble = (x, y, w, t0, o = {}) => WB.path(WB.roughD([...Array(9)].map((_, k) => [x + (k / 8) * w, y + (k % 2 ? -6 : 6)]), 1), t0, o.dur || 0.3, P(o, { w: o.w || 4, color: o.color || mu }));
  function tube(x, y, w, h, t0, o = {}) {   // a queue
    WB.line(x, y, x + w, y, t0, 0.3, P(o)); WB.line(x, y + h, x + w, y + h, t0 + 0.08, 0.3, P(o));
    const stp = Math.min(h * 0.7, (w - 20) / 3.3); for (let k = 0; k < 3; k++) WB.rect(x + w - 16 - (k + 1) * stp, y + h * 0.2, stp * 0.72, h * 0.6, t0 + 0.3 + k * 0.08, 0.12, P(o, { w: 4 }));
  }
  function door(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o)); WB.circle(x + w * 0.78, y + h * 0.55, 6, t0 + 0.3, 0.1, P(o, { w: 5 }));
    WB.line(x - 16, y + h, x + w + 16, y + h, t0 + 0.35, 0.12, P(o, { w: 5 }));
  }
  function scissors(cx, cy, s, t0, o = {}) {
    WB.circle(cx - 40 * s, cy - 20 * s, 18 * s, t0, 0.2, P(o, { w: 5 })); WB.circle(cx - 40 * s, cy + 20 * s, 18 * s, t0 + 0.1, 0.2, P(o, { w: 5 }));
    WB.line(cx - 24 * s, cy - 12 * s, cx + 60 * s, cy + 22 * s, t0 + 0.25, 0.2, P(o, { w: 6 })); WB.line(cx - 24 * s, cy + 12 * s, cx + 60 * s, cy - 22 * s, t0 + 0.35, 0.2, P(o, { w: 6 }));
  }
  function flag(x, y, s, t0, o = {}) {
    WB.line(x, y, x, y - 130 * s, t0, 0.25, P(o, { w: 6 }));
    WB.path(`M${x} ${y - 130 * s} Q${x + 40 * s} ${y - 150 * s} ${x + 80 * s} ${y - 125 * s} T${x + 150 * s} ${y - 120 * s} L${x + 150 * s} ${y - 70 * s} Q${x + 110 * s} ${y - 80 * s} ${x + 80 * s} ${y - 72 * s} T${x} ${y - 70 * s}`, t0 + 0.2, 0.4, P(o, { w: 5 }));
  }
  function bulb(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 18 * s} ${cy + 30 * s} Q${cx - 18 * s} ${cy + 10 * s} ${cx - 32 * s} ${cy - 6 * s} A${40 * s} ${40 * s} 0 1 1 ${cx + 32 * s} ${cy - 6 * s} Q${cx + 18 * s} ${cy + 10 * s} ${cx + 18 * s} ${cy + 30 * s} Z`, t0, 0.5, P(o));
    WB.line(cx - 16 * s, cy + 44 * s, cx + 16 * s, cy + 44 * s, t0 + 0.4, 0.1, P(o, { w: 5 }));
    for (let k = 0; k < 5; k++) { const a = Math.PI + (k + 0.5) * Math.PI / 5; WB.line(cx + Math.cos(a) * 62 * s, cy - 30 * s + Math.sin(a) * 62 * s, cx + Math.cos(a) * 80 * s, cy - 30 * s + Math.sin(a) * 80 * s, t0 + 0.5 + k * 0.05, 0.08, P(o, { w: 5 })); }
  }
  // A tag (label with a hole), left edge at x, vertical centre cy. Returns the label.
  function tag(x, cy, w, label, t0, o = {}) {
    const h = o.h || 64;
    const e = WB.poly([[x, cy], [x + 26, cy - h / 2], [x + w, cy - h / 2], [x + w, cy + h / 2], [x + 26, cy + h / 2]], t0, 0.35, P(o, { closed: true, amp: 0.6, w: o.w || 5 }));
    if (o.fill) e.setAttribute('fill', 'var(--ground)');
    WB.circle(x + 22, cy, 6, t0 + 0.3, 0.1, P(o, { w: 4 }));
    if (label) return WB.text(label, x + 26 + (w - 26) / 2, cy - (o.size || 40) * 0.62, t0 + 0.25, { align: 'center', size: o.size || 40, cls: o.cls, color: o.color, dur: 0.3 });
  }
  window.L = { stext, SECT, PG, rowY, rowC, page, num, rowTint, kit, icon, folder, house, ladder, floorplan, balance, checklist, napkin,
    magnifier, hardhat, calendar, grid, scribble, tube, door, scissors, flag, bulb, tag };
})();
