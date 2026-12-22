// Lesson 0.3 drawings shared by several shots (project-local; not a kit file, sync.sh leaves it alone).
// Load after wb.js and draw.js. Everything takes a start time t0 and draws with WB, so it stays a function of t.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // Dashed line: short strokes drawn one after another over dur seconds.
  function dashLine(x1, y1, x2, y2, t0, dur, o = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1), dash = o.dash || 24, gap = o.gap || 16;
    const n = Math.max(1, Math.floor((len + gap) / (dash + gap))), step = (len - n * dash) / Math.max(1, n - 1) + dash;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len, out = [];
    for (let k = 0; k < n; k++) {
      const a = k * (n > 1 ? step : 0), b = a + dash;
      out.push(WB.line(x1 + ux * a, y1 + uy * a, x1 + ux * Math.min(len, b), y1 + uy * Math.min(len, b), t0 + (dur * k) / n, Math.max(0.06, dur / n), P(o, { amp: 0.6 })));
    }
    return out;
  }
  function dashArrow(x1, y1, x2, y2, t0, dur, o = {}) {
    const L = o.head || 20, a = Math.atan2(y2 - y1, x2 - x1);
    dashLine(x1, y1, x2 - Math.cos(a) * 4, y2 - Math.sin(a) * 4, t0, dur, o);
    WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.18, P(o, { amp: 0.6 }));
  }
  function dashRect(x, y, w, h, t0, dur, o = {}) {
    const per = 2 * (w + h), d = (s) => (dur * s) / per;
    dashLine(x, y, x + w, y, t0, d(w), o); dashLine(x + w, y, x + w, y + h, t0 + d(w), d(h), o);
    dashLine(x + w, y + h, x, y + h, t0 + d(w + h), d(w), o); dashLine(x, y + h, x, y, t0 + d(2 * w + h), d(h), o);
  }

  // A queue: a long box with n slots (vertical dividers).
  function queue(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    for (let k = 1; k < n; k++) WB.line(x + (w * k) / n, y + 6, x + (w * k) / n, y + h - 6, t0 + 0.4 + k * 0.06, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 2) }));
  }

  // A browser window: frame, top bar, three dots, address bar. Returns the content area.
  function browser(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.7, P(o, { w: o.w || 7 }));
    WB.line(x, y + 70, x + w, y + 70, t0 + 0.5, 0.3, P(o));
    [0, 1, 2].forEach((k) => WB.circle(x + 40 + k * 36, y + 35, 10, t0 + 0.6 + k * 0.08, 0.15, P(o, { w: 4 })));
    WB.rect(x + 170, y + 16, Math.min(620, w - 220), 38, t0 + 0.7, 0.3, P(o, { w: 4, color: 'var(--muted)' }));
    return { x: x + 20, y: y + 90, w: w - 40, h: h - 110 };
  }

  // A small padlock.
  function lock(x, y, s, t0, o = {}) {
    WB.rect(x - 30 * s, y, 60 * s, 46 * s, t0, 0.3, P(o));
    WB.path(`M${x - 18 * s} ${y} L${x - 18 * s} ${y - 16 * s} A${18 * s} ${18 * s} 0 0 1 ${x + 18 * s} ${y - 16 * s} L${x + 18 * s} ${y}`, t0 + 0.25, 0.3, P(o));
  }

  // Magnifying glass: lens centre (x, y), radius r, handle down-right.
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }

  // A tinted filled shape (rect) that fades rather than wipes, for highlights; returns the element.
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }

  // Groups that fade out (or dim) together, SVG strokes and HTML labels alike.
  function fader() {
    const list = [];
    return {
      // tOut: when the group starts fading; to: final opacity (0 = gone); dur: fade length
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }), k: (el) => (el && els.push(el), el),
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

  // The vocabulary strip at the top of scenes s02-s09: seven symbols with short labels.
  // active: index of the symbol this scene is about (tinted). k: how many symbols to show. dt: time between symbols.
  const LEG = ['part', 'store', 'flow', 'sometimes', 'queue', 'boundary', 'edges'];
  const LX = (i) => 330 + i * 210;
  function legend(t0, active = -1, o = {}) {
    const n = o.k == null ? 7 : o.k, dt = o.dt == null ? 0.1 : o.dt, q = { w: 5, parent: o.parent };
    const T = (i) => t0 + i * dt;
    const labels = [];
    for (let i = 0; i < n; i++) {
      const cx = LX(i), t = T(i);
      if (i === 0) WB.rect(cx - 50, 82, 100, 54, t, 0.3, q);
      if (i === 1) DRAW.db(cx, 86, 74, 38, t, q);
      if (i === 2) WB.arrow(cx - 62, 110, cx + 62, 110, t, 0.25, { ...q, head: 16 });
      if (i === 3) dashArrow(cx - 62, 110, cx + 62, 110, t, 0.25, { ...q, head: 16, dash: 16, gap: 12 });
      if (i === 4) queue(cx - 68, 88, 136, 42, 4, t, q);
      if (i === 5) dashRect(cx - 62, 80, 124, 60, t, 0.35, { ...q, dash: 14, gap: 10 });
      if (i === 6) DRAW.person(cx, 142, t, { ...q, s: 0.36, w: 5 });
      labels.push(WB.text(LEG[i], cx, 146, t + 0.1, { align: 'center', size: 34, color: 'var(--muted)', dur: 0.25 }));
    }
    let hi = null;
    if (active >= 0) hi = WB.fill(LX(active) - 100, 70, 200, 132, o.hiAt == null ? t0 + 0.4 : o.hiAt, 0.5, 'var(--tint)', { opacity: 0.3, parent: o.parent });
    return { labels, hi, x: LX };
  }

  // The sample diagram used in s12-s13: "Search (v2)", a key, a user, an outside system, three boxes, a store.
  // Returns named points. o.dx/o.dy shift it; o.d = draw duration scale (small = fast redraw).
  function sample(t0, o = {}) {
    const dx = o.dx || 0, dy = o.dy || 0, s = o.d == null ? 1 : o.d, g = o.parent, m = 'var(--muted)';
    const q = (e = {}) => ({ w: 6, parent: g, ...e }), X = (x) => x + dx, Y = (y) => y + dy, at = (k) => t0 + k * s;
    const els = [];
    const tx = (str, x, y, t, e = {}) => { const el = WB.text(str, X(x), Y(y), t, { align: 'center', size: 40, dur: Math.max(0.15, 0.4 * s), ...e }); els.push(el); return el; };
    // title + key
    tx('Search (v2)', 1300, 70, at(0), { size: 52 });
    WB.rect(X(1500), Y(690), 300, 170, at(0.3), 0.5 * s, q({ w: 4 }));
    tx('key', 1650, 694, at(0.4), { size: 36, color: m });
    WB.line(X(1525), Y(770), X(1615), Y(770), at(0.5), 0.2 * s, q({ w: 5 })); tx('request', 1700, 746, at(0.55), { size: 34, color: m });
    dashLine(X(1525), Y(825), X(1615), Y(825), at(0.6), 0.2 * s, q({ w: 5, dash: 14, gap: 10 })); tx('nightly', 1700, 801, at(0.65), { size: 34, color: m });
    // user -> web app -> search service -> index ; docs site -> ingest job -> index
    DRAW.person(X(860), Y(420), at(0.6), { s: 0.8, parent: g });
    tx('user', 860, 430, at(0.8), { size: 36, color: m });
    WB.arrow(X(910), Y(340), X(1010), Y(340), at(0.9), 0.3 * s, q({ w: 5, head: 18 }));
    WB.rect(X(1020), Y(290), 210, 100, at(1.0), 0.4 * s, q()); tx('web app', 1125, 312, at(1.2));
    WB.arrow(X(1240), Y(340), X(1390), Y(340), at(1.3), 0.3 * s, q({ w: 5, head: 18 }));
    WB.rect(X(1400), Y(290), 210, 100, at(1.4), 0.4 * s, q()); tx('search', 1505, 312, at(1.6));
    WB.arrow(X(1505), Y(400), X(1505), Y(500), at(1.7), 0.3 * s, q({ w: 5, head: 18 }));
    DRAW.db(X(1505), Y(530), 150, 70, at(1.8), { parent: g });
    tx('index', 1505, 628, at(2.1));
    dashRect(X(780), Y(500), 260, 140, at(1.9), 0.6 * s, q({ w: 4, color: m }));
    tx('docs site', 910, 540, at(2.1), { color: m });
    WB.arrow(X(1050), Y(570), X(1150), Y(570), at(2.2), 0.3 * s, q({ w: 5, head: 18 }));
    WB.rect(X(1160), Y(520), 190, 100, at(2.3), 0.4 * s, q()); tx('ingest', 1255, 542, at(2.5));
    dashArrow(X(1360), Y(570), X(1418), Y(570), at(2.6), 0.3 * s, { w: 5, head: 18, parent: g, dash: 14, gap: 10 });
    return { els, pt: { user: [X(860), Y(330)], app: [X(1125), Y(340)], search: [X(1505), Y(340)], index: [X(1505), Y(560)],
      docs: [X(910), Y(570)], ingest: [X(1255), Y(570)], key: [X(1650), Y(775)], title: [X(1300), Y(100)] } };
  }

  // The course pipeline as a container diagram (s16, s17, s21). Returns named box centres.
  function pipeline(t0, o = {}) {
    const s = o.d == null ? 1 : o.d, g = o.parent, at = (k) => t0 + k * s, q = (e = {}) => ({ w: 6, parent: g, ...e }), els = [];
    const tx = (str, x, y, t, e = {}) => { const el = WB.text(str, x, y, t, { align: 'center', size: 40, dur: Math.max(0.15, 0.45 * s), ...e }); els.push(el); return el; };
    const B = (x, y, w, label, t) => { WB.rect(x, y, w, 100, t, 0.4 * s, q()); tx(label, x + w / 2, y + 24, t + 0.2 * s); };
    const ts = o.times || {};
    const T = (k, d) => (ts[k] != null ? ts[k] : at(d));
    // row 1: the document path
    DRAW.docs(120, 300, 90, 110, 3, T('sources', 0), { parent: g, w: 5 });
    tx('sources', 190, 420, T('sources', 0) + 0.3 * s, { size: 38 });
    WB.arrow(250, 340, 330, 340, T('ingestion', 0.5) - 0.1, 0.25 * s, q({ w: 5, head: 18 }));
    B(340, 290, 250, 'ingestion', T('ingestion', 0.5));
    WB.arrow(600, 340, 680, 340, T('chunking', 1.0) - 0.1, 0.25 * s, q({ w: 5, head: 18 }));
    B(690, 290, 250, 'chunking', T('chunking', 1.0));
    WB.arrow(950, 340, 1030, 340, T('embedding', 1.5) - 0.1, 0.25 * s, q({ w: 5, head: 18 }));
    B(1040, 290, 260, 'embedding', T('embedding', 1.5));
    WB.arrow(1310, 340, 1480, 340, T('index', 2.0) - 0.1, 0.3 * s, q({ w: 5, head: 18 }));
    DRAW.db(1580, 300, 170, 90, T('index', 2.0), { parent: g });
    tx('index', 1580, 422, T('index', 2.0) + 0.4 * s);
    // row 2: the question path
    DRAW.person(560, 700, T('user', 2.3), { s: 0.8, parent: g });
    WB.arrow(620, 620, 760, 620, T('answering', 2.8) - 0.1, 0.25 * s, q({ w: 5, head: 18 }));
    B(770, 570, 280, 'answering', T('answering', 2.8));
    WB.arrow(1060, 620, 1190, 620, T('retrieval', 2.5) + 0.3 * s, 0.25 * s, q({ w: 5, head: 18 }));
    B(1200, 570, 260, 'retrieval', T('retrieval', 2.5));
    WB.arrow(1470, 600, 1560, 500, T('retrieval', 2.5) + 0.4 * s, 0.25 * s, q({ w: 5, head: 18 }));
    return { els, c: { sources: [190, 340], ingestion: [465, 340], chunking: [815, 340], embedding: [1170, 340], index: [1580, 345],
      user: [560, 610], answering: [910, 620], retrieval: [1330, 620] } };
  }

  // Pointer highlight (same idea as l0-4's STRIP.hl): a light tint that wipes in over the thing the voice names at t0,
  // stays `hold` s, then fades. Thin strokes barely change pixels; a tint in and out reads as motion. Call L3.marks(t)
  // in the scene's render. Every mark is gone ~2 s after t0, so scene ends (and cut joins) stay clean.
  const HL = [];
  // A mark must change enough pixels to count as motion (inspector: ffmpeg freezedetect n=0.002): area x opacity is
  // kept at >= 50 000 px (raise opacity up to 0.45, then grow the rect about its centre).
  function hl(x, y, w, h, t0, o = {}) { const MIN = 50000; let op = Math.min(0.45, Math.max(o.opacity || 0.45, MIN / (w * h)));
    if (w * h * op < MIN) { const k = Math.sqrt(MIN / (w * h * op)), nw = w * k, nh = h * k; x -= (nw - w) / 2; y -= (nh - h) / 2; w = nw; h = nh;
      x = Math.max(60, Math.min(x, 1860 - w)); y = Math.max(60, Math.min(y, 880 - h)); } // grown marks stay inside the content area
    const el = WB.fill(x, y, w, h, t0, 0.35, o.color || 'var(--tint)', { opacity: op, parent: o.parent, rx: o.rx });
    HL.push({ el, t0, hold: o.hold != null ? o.hold : 1.0, op }); return el; }
  function marks(t) { for (const m of HL) m.el.style.opacity = m.op * (1 - MG.prog(t, m.t0 + 0.35 + m.hold, 0.4, 'inOutCubic')); }

  window.L3 = { dashLine, dashArrow, dashRect, queue, browser, lock, magnifier, glow, fader, legend, sample, pipeline, LX, hl, marks };
})();
