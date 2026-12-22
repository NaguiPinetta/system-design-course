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

// ---- Lesson 12.4's own drawings (TR). Chip, retry arrow, shop, handset copied from Lesson 12.1's lib/scene.js;
// provider from 12.2; limitTag from 11.2; door from 11.3. New: loaf, sack, windmill, sign card, token bucket,
// sticky note, meter bar, frown face.
// Visual threads: the bakery (s01-s02); the throttling board: callers left, our service right with a capacity
// gauge (s03-s08); the token bucket is the counter everywhere (s05, s10, s11, s13, s14, s15); the rate-limiting
// board: workers left, the provider cloud right with its limit tag and allowance bar (s09-s11, s13).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)', P = SC.P;
  const add = (g, tag, at) => { const e = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); g.appendChild(e); return e; };

  // An error chip: rounded tag with a code, centred at (0, 0) in its own group (place with place()).
  function chip(parent, label, o = {}) {
    const g = document.createElementNS(NS, 'g'), size = o.size || 42, w = o.w || Math.max(120, label.length * size * 0.52 + 44), h = o.h || size + 30;
    const c = o.color || 'var(--ink)';
    add(g, 'rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 14, fill: 'var(--ground)', stroke: c, 'stroke-width': 5 });
    if (o.fill) { const f = add(g, 'rect', { x: -w / 2 + 3, y: -h / 2 + 3, width: w - 6, height: h - 6, rx: 12, fill: 'var(--tint)' }); f.style.opacity = o.fill; }
    const tx = add(g, 'text', { x: 0, y: size * 0.36, 'text-anchor': 'middle', fill: c, 'font-size': size, 'font-weight': 700 });
    tx.style.fontFamily = 'var(--hand)'; tx.textContent = label;
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); g.W = w; g.H = h; return g;
  }
  // Place a group at (x, y) with opacity a and scale s.
  function place(g, x, y, a = 1, s = 1) { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`); g.style.opacity = a; }
  // Position along a polyline at p (0..1).
  function at(pts, p) {
    const seg = []; let L = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(l); L += l; }
    let s = Math.max(0, Math.min(1, p)) * L, i = 0; while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
    const f = seg[i] ? s / seg[i] : 0;
    return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
  }
  // The retry arrow: a circular "again" arrow. Returns its group.
  function retry(cx, cy, r, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    const a0 = -0.3, a1 = 4.6, pts = [...Array(25)].map((_, k) => { const a = a0 + (a1 - a0) * k / 24; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    const d = o.dur || 0.5;
    WB.path(WB.roughD(pts, 0.6), t0, d, { w: o.w || 6, color: o.color, parent: g });
    const [ex, ey] = pts[24], a = a1 + Math.PI / 2, L = o.hl || Math.max(14, r * 0.45);
    WB.poly([[ex - L * Math.cos(a - 0.5), ey - L * Math.sin(a - 0.5)], [ex, ey], [ex - L * Math.cos(a + 0.5), ey - L * Math.sin(a + 0.5)]], t0 + d, 0.15, { w: o.w || 6, color: o.color, parent: g, amp: 0.4 });
    return g;
  }
  // A shop: building, awning, door, window; feet on y, centre x. s scales it (1 = 170 px wide).
  function shop(x, y, t0, o = {}) {
    const s = o.s || 1, w = 170 * s, h = 150 * s, d = o.d || 1, q = (e = {}) => P(o, e);
    WB.rect(x - w / 2, y - h, w, h, t0, 0.45 * d, q());
    WB.poly([[x - w / 2 - 14 * s, y - h], [x - w / 2 + 6 * s, y - h - 46 * s], [x + w / 2 - 6 * s, y - h - 46 * s], [x + w / 2 + 14 * s, y - h]], t0 + 0.35 * d, 0.35 * d, q({ amp: 1 }));
    [0.25, 0.5, 0.75].forEach((f, k) => WB.line(x - w / 2 + w * f, y - h - 46 * s, x - w / 2 + w * f - 8 * s, y - h, t0 + (0.6 + k * 0.06) * d, 0.12 * d, q({ w: 4 })));
    WB.rect(x - 26 * s, y - 84 * s, 52 * s, 84 * s, t0 + 0.6 * d, 0.3 * d, q({ w: 5 }));
    WB.rect(x + 40 * s, y - 104 * s, 34 * s, 34 * s, t0 + 0.7 * d, 0.2 * d, q({ w: 4 }));
  }
  function handset(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    WB.path(`M${k(-34, -26)} L${k(-20, -34)} L${k(-10, -14)} L${k(-20, -6)} C${k(-14, 8)} ${k(-8, 16)} ${k(2, 24)} L${k(12, 14)} L${k(32, 26)} L${k(22, 40)} C${k(-10, 40)} ${k(-40, 6)} ${k(-34, -26)}`, t0, 0.5, P(o, { w: o.w || 5 }));
  }
  // The model provider: a big cloud with a label under it.
  function provider(cx, cy, t0, o = {}) {
    DRAW.cloud(cx, cy, t0, P(o, { r: o.r || 2.1, w: o.w || 7 }));
    if (o.label !== false) return WB.text(o.label || 'model provider', cx, cy + 28 * (o.r || 2.1) + 14, t0 + 0.4, { align: 'center', size: o.size || 42 });
  }
  // A "limit" plate hanging under something. Returns the label element.
  function limitTag(cx, y, label, t0, o = {}) {
    const w = o.tw || Math.max(150, label.length * 21 + 40), h = o.th || 64;
    if (o.hang !== false) { WB.line(cx - w / 4, y - 20, cx - w / 4, y, t0, 0.1, P(o, { w: 4 })); WB.line(cx + w / 4, y - 20, cx + w / 4, y, t0 + 0.02, 0.1, P(o, { w: 4 })); }
    const r = WB.rect(cx - w / 2, y, w, h, t0 + 0.1, 0.35, P(o, { w: 5, color: o.color })); r.setAttribute('fill', 'var(--ground)');
    return WB.text(label, cx, y + (h - (o.size || 38) * 1.15) / 2, t0 + 0.3, { align: 'center', size: o.size || 38, color: o.color, dur: o.dur });
  }
  // A gateway door card (Lesson 11.3).
  function door(x, y, w, h, t0, o = {}) {
    SC.card(x, y, w, h, t0, P(o, { w: o.w || 8, fill: o.fill == null ? 0.22 : o.fill, dur: o.dur || 0.5 }));
    WB.circle(x + w - 28, y + h * 0.55, 9, t0 + 0.4, 0.12, P(o, { w: 5 }));
    if (o.label !== false) return WB.text(o.label || 'gateway', x + w / 2, y - (o.size || 46) - 22, t0 + 0.3, { align: 'center', size: o.size || 46, dur: o.tdur });
  }
  // A loaf of bread centred on (cx, cy): dome with three slashes. s = 1 is 120 px wide.
  function loaf(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    WB.path(`M${k(-60, 22)} C${k(-70, -20)} ${k(-40, -34)} ${k(0, -34)} C${k(40, -34)} ${k(70, -20)} ${k(60, 22)} Z`, t0, o.dur || 0.4, P(o, { w: o.w || 5 }));
    [-26, 0, 26].forEach((dx, j) => WB.line(cx + (dx - 8) * s, cy + 2 * s, cx + (dx + 8) * s, cy - 16 * s, t0 + (o.dur || 0.4) + j * 0.05, 0.08, P(o, { w: 4 })));
  }
  // A flour sack standing on y, centre cx. s = 1 is about 90 px wide.
  function sack(cx, y, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(y + dy * s).toFixed(1)}`;
    WB.path(`M${k(-30, -96)} L${k(30, -96)} C${k(52, -70)} ${k(48, -10)} ${k(40, 0)} L${k(-40, 0)} C${k(-48, -10)} ${k(-52, -70)} ${k(-30, -96)}`, t0, o.dur || 0.4, P(o, { w: o.w || 5 }));
    WB.line(cx - 30 * s, y - 84 * s, cx + 30 * s, y - 84 * s, t0 + (o.dur || 0.4), 0.1, P(o, { w: 4 }));
  }
  // A windmill standing on y, centre cx. Returns the blades group (rotate it about (cx, y - 230 s)).
  function mill(cx, y, s, t0, o = {}) {
    const hub = [cx, y - 230 * s];
    WB.poly([[cx - 70 * s, y], [cx - 40 * s, y - 220 * s], [cx + 40 * s, y - 220 * s], [cx + 70 * s, y], [cx - 70 * s, y]], t0, 0.6, P(o, { amp: 1 }));
    WB.rect(cx - 18 * s, y - 60 * s, 36 * s, 60 * s, t0 + 0.5, 0.25, P(o, { w: 5 }));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + 0.4, c = Math.cos(a), sn = Math.sin(a), L = 150 * s;
      WB.line(hub[0], hub[1], hub[0] + c * L, hub[1] + sn * L, t0 + 0.6 + j * 0.1, 0.2, { w: 6, parent: g });
      const px = -sn, py = c;
      WB.poly([[hub[0] + c * 50 * s, hub[1] + sn * 50 * s], [hub[0] + c * 50 * s + px * 34 * s, hub[1] + sn * 50 * s + py * 34 * s], [hub[0] + c * L + px * 34 * s, hub[1] + sn * L + py * 34 * s], [hub[0] + c * L, hub[1] + sn * L]], t0 + 0.75 + j * 0.1, 0.25, { w: 4, parent: g, amp: 0.6 }); }
    WB.circle(hub[0], hub[1], 10 * s, t0 + 1.1, 0.12, { w: 5, parent: g });
    return { g, hub };
  }
  // A token bucket: open-top tub. (cx, top y), top width w, height h. Returns token slots (bottom row first).
  function bucket(cx, y, w, h, t0, o = {}) {
    const bw = w * 0.78, q = (e = {}) => P(o, { w: o.w || 7, ...e });
    const r = WB.poly([[cx - w / 2, y], [cx - bw / 2, y + h], [cx + bw / 2, y + h], [cx + w / 2, y]], t0, o.dur || 0.6, q({ amp: 1 }));
    WB.circle(cx, y, w / 2, t0 + (o.dur || 0.6) * 0.8, 0.35, q({ ry: Math.max(10, w * 0.07), amp: 1, turns: 1.0, w: Math.max(4, (o.w || 7) - 2) }));
    const tr = o.tr || Math.max(14, w * 0.07), slots = [], rows = o.rows || 2, per = o.per || 3;
    for (let j = 0; j < rows; j++) { const yy = y + h - tr * 1.4 - j * tr * 2.3, n = per - (j % 2);
      for (let i = 0; i < n; i++) slots.push([cx + (i - (n - 1) / 2) * tr * 2.5, yy]); }
    return slots;
  }
  // A token: a filled disc with a ring, centred (0, 0) in its own group (place with place()).
  function tok(parent, r = 16, color = 'var(--ink)') {
    const g = document.createElementNS(NS, 'g');
    add(g, 'circle', { r, fill: color }); add(g, 'circle', { r: r * 0.5, fill: 'none', stroke: 'var(--ground)', 'stroke-width': 3 });
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // A sticky note (folded corner, tinted). Returns nothing; write the lines yourself.
  function note(x, y, w, h, t0, o = {}) {
    const c = 34;
    const r = WB.poly([[x, y], [x + w, y], [x + w, y + h - c], [x + w - c, y + h], [x, y + h], [x, y]], t0, 0.5, P(o, { w: o.w || 5, amp: 0.8 }));
    WB.poly([[x + w, y + h - c], [x + w - c, y + h - c], [x + w - c, y + h]], t0 + 0.45, 0.15, P(o, { w: 4, amp: 0.4 }));
    WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.3, 0.5, 'var(--tint)', { opacity: o.fill || 0.18, parent: o.parent });
    return r;
  }
  // A horizontal meter: outline; returns a fill rect the scene sizes with set(frac) (frac may pass 1).
  function meter(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o, { w: o.w || 5 }));
    const g = o.parent || WB.group();
    const f = add(g, 'rect', { x: x + 4, y: y + 4, width: 0, height: h - 8, rx: 4, fill: o.color || 'var(--tint)' });
    f.style.opacity = o.opacity || 0.5;
    return { el: f, set(v) { f.setAttribute('width', Math.max(0, (w - 8) * v).toFixed(1)); } };
  }
  // A face: smile (mood 1) or frown (mood -1).
  function face(cx, cy, r, t0, o = {}) {
    const m = o.mood == null ? -1 : o.mood;
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    WB.circle(cx - r * 0.35, cy - r * 0.2, 4, t0 + 0.3, 0.08, P(o, { w: 7 })); WB.circle(cx + r * 0.35, cy - r * 0.2, 4, t0 + 0.35, 0.08, P(o, { w: 7 }));
    WB.path(`M${cx - r * 0.4} ${cy + r * 0.45 - m * r * 0.12} Q${cx} ${cy + r * 0.45 + m * r * 0.25} ${cx + r * 0.4} ${cy + r * 0.45 - m * r * 0.12}`, t0 + 0.4, 0.2, P(o, { w: 5 }));
  }
  // A dashboard screen with a little line chart. Returns {x, y, w, h} of the chart area.
  function dashboard(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 6 }));
    WB.line(x + w / 2, y + h, x + w / 2, y + h + 40, t0 + 0.4, 0.15, P(o)); WB.line(x + w / 2 - 70, y + h + 40, x + w / 2 + 70, y + h + 40, t0 + 0.5, 0.15, P(o));
    return { x: x + 24, y: y + 24, w: w - 48, h: h - 48 };
  }
  // A stopwatch whose hand the scene may turn (Lesson 12.1): returns the hand group (rotate about (cx, cy)).
  function watch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 16, cy - r - 16, cx + 16, cy - r - 16, t0 + 0.35, 0.1, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.68, t0 + 0.45, 0.15, { w: 5, parent: g, color: o.color });
    return g;
  }
  window.TR = { watch, chip, place, at, retry, shop, handset, provider, limitTag, door, loaf, sack, mill, bucket, tok, note, meter, face, dashboard };
})();
