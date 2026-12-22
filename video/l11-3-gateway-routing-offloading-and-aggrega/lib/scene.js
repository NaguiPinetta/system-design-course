// Project-only drawings for Lesson 11.3 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the hospital front desk (s01, s02); the gateway "front door" (a tinted card with a knob,
// copied from Lesson 4.3's reverse proxy, s02-s18); the job icons lock / signpost / shield / token / stopwatch /
// capped file (s03, s04, s07, s08, s15, s18); the patterns strip "routing · offloading · aggregation" (s04-s12);
// the gateway board: clients left, door middle, services right (s05-s09, s17, s18); the admin overview page
// with three panels (s10-s12, s15).
// fader, shift, zoom, dashes, arc, glow, dot are copied from Lesson 9.1 / 10.5; icons from Lesson 4.3; windowBox,
// warn and hourglass from Lesson 10.5; robot from Lesson 9.1.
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

  // ---- the gateway door: tinted opaque card with a knob; label above. Returns the label element.
  function door(x, y, w, h, t0, o = {}) {
    card(x, y, w, h, t0, P(o, { w: o.w || 8, fill: o.fill == null ? 0.22 : o.fill, dur: o.dur || 0.5 }));
    WB.circle(x + w - 28, y + h * 0.55, 9, t0 + 0.4, 0.12, P(o, { w: 5 }));
    if (o.label !== false) return WB.text(o.label || 'gateway', x + w / 2, y - (o.size || 48) - 26, t0 + 0.3, { align: 'center', size: o.size || 48, cls: o.cls, color: o.color, dur: o.tdur });
  }

  // ---- the patterns strip at the top (s04-s12): three words, the current one ink, tinted and underlined.
  const SX = [560, 960, 1360], SW = ['routing', 'offloading', 'aggregation'];
  function strip(cur, t0, o = {}) {
    WB.seed(1103);
    const g = WB.group(), els = [];
    SW.forEach((s, i) => {
      els.push(WB.text(s, SX[i], 48, t0 + i * 0.1, { align: 'center', size: 48, color: i === cur ? 'var(--ink)' : mu, dur: o.d || 0.35 }));
      if (i < 2) WB.circle(SX[i] + 200, 80, 5, t0 + i * 0.1 + 0.15, 0.1, { w: 5, color: mu, parent: g });
    });
    if (cur != null) { const hi = o.hiAt == null ? t0 + 0.3 : o.hiAt;
      WB.fill(SX[cur] - 150, 44, 300, 70, hi, 0.4, 'var(--tint)', { opacity: 0.3, parent: g });
      WB.line(SX[cur] - 120, 116, SX[cur] + 120, 116, hi + 0.2, 0.3, { w: 5, parent: g }); }
    WB.seed(o.seed || 7);
    return { g, els };
  }

  // ---- the gateway board (s05-s09, s17, s18): clients left, door middle, services right.
  const B = { door: [800, 250, 260, 470], sv: [1440, [190, 405, 620], 300, 120], svLab: ['question', 'upload', 'admin'],
    cl: [[150, 210], [190, 405], [130, 610]], clR: 340, inY: [270, 470, 680] };
  // Clients: laptop, phone, browser window. at: start time; G: fader group (optional). k = which (0-2), default all.
  function clients(t0, G, which = [0, 1, 2], d = 1) {
    const o = (e = {}) => (G ? G.o({ w: 6, ...e }) : { w: 6, ...e });
    which.forEach((k, i) => { const t = t0 + i * 0.3 * d;
      if (k === 0) DRAW.laptop(160, 210, 160, 100, t, o({ w: 6 }));
      if (k === 1) phone(205, 395, 90, 150, t, o());
      if (k === 2) windowBox(140, 620, 200, 130, t, o()); });
  }
  // One service box (k = 0-2) with its label. Returns the label element.
  function service(k, t0, G, o = {}) {
    const [x, ys, w, h] = B.sv, y = ys[k] + (o.dy || 0), lab = o.label || B.svLab[k];
    const el = sbox(x + (o.dx || 0), y, w, h, lab, t0, G ? G.o({ w: 7, size: o.size || 44, dur: o.dur, tdur: o.tdur }) : { w: 7, size: o.size || 44, dur: o.dur, tdur: o.tdur });
    if (G) G.k(el); return el;
  }

  window.SC = { mu, ac, P, fader, shift, zoom, dashLine, dashArrow, dashRect, arc, glow, dot, along, card, sbox,
    lock, signpost, shield, token, stopwatch, capFile, JOBS, gear, bolt, bubble, warn, windowBox, phone, idCard, eye, funnel, wall,
    robot, hourglass, tick, cross, door, strip, SX, B, clients, service };
})();
