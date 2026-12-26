// Project-only drawings for Lesson 5.7 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the vector strip (a row of cells with bars, no digits), and the meaning map: a square frame on
// the right with twenty dots in four clumps and the question point Q (s03-s10, s13, s15). Some helpers are copied
// from Lesson 4.5 (lib/scene.js there) and Lesson 0.3 (lib/l03.js).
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
  // Word index of a phrase in a scene's text (for A(phrase, n) on repeated words).
  function idx(key, phrase) {
    const n = (s) => s.toLowerCase().replace(/[^a-z']/g, ''), W = NARR.NARR[key].text.split(/\s+/).map(n), p = phrase.split(/\s+/).map(n);
    for (let i = 0; i <= W.length - p.length; i++) if (p.every((x, j) => W[i + j] === x)) return i;
    throw new Error('phrase not found: ' + phrase);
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
  // A tinted circle the scene fades itself.
  function glowC(cx, cy, r, parent) {
    const el = document.createElementNS(NS, 'circle');
    Object.entries({ cx, cy, r, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  // A moving token: a filled dot the scene places. Returns the circle.
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  // A speech bubble with a tail at the lower left (o.right: tail at the lower right).
  function bubble(x, y, w, h, t0, o = {}) {
    const pts = o.right
      ? [[x, y], [x + w, y], [x + w, y + h], [x + 0.8 * w, y + h], [x + 0.75 * w, y + h + 0.4 * h], [x + 0.6 * w, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 0.4 * w, y + h], [x + 0.25 * w, y + h + 0.4 * h], [x + 0.2 * w, y + h], [x, y + h]];
    WB.poly(pts, t0, o.dur || 0.5, P(o, { closed: true, amp: 0.8 }));
  }
  // A small padlock: body top-left at (x - 30s, y).
  function lock(x, y, s, t0, o = {}) {
    WB.rect(x - 30 * s, y, 60 * s, 46 * s, t0, 0.3, P(o));
    WB.path(`M${x - 18 * s} ${y} L${x - 18 * s} ${y - 16 * s} A${18 * s} ${18 * s} 0 0 1 ${x + 18 * s} ${y - 16 * s} L${x + 18 * s} ${y}`, t0 + 0.25, 0.3, P(o));
  }
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7, amp: 1 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  // A small document (o.fresh tints it).
  function doc(x, y, t0, o = {}) {
    const w = o.dw || 56, h = o.dh || 70;
    if (o.fresh) WB.fill(x + 3, y + 3, w - 14, h - 6, t0 + 0.25, 0.3, 'var(--tint)', { opacity: 0.45, parent: o.parent });
    DRAW.doc(x, y, w, h, t0, { w: o.w || 5, lines: o.lines == null ? 2 : o.lines, parent: o.parent, color: o.color });
  }
  // A filled point (radius o.R, default 11): a round fill that wipes in.
  // Points without a parent go into one layer, made on first use (so tints made earlier stay under them).
  let dotLayer = null;
  function pt(x, y, t0, o = {}) { const r = o.R || 11;
    const parent = o.parent || dotLayer || (dotLayer = WB.group());
    return WB.fill(x - r, y - r, 2 * r, 2 * r, t0, o.dur || 0.2, o.color || 'var(--ink)', { rx: r, opacity: 1, parent }); }
  // The question point: an accent dot with a ring (counts as one accent element).
  function qpt(x, y, t0, o = {}) {
    pt(x, y, t0, P(o, { R: 13, color: o.color || 'var(--accent)' }));
    WB.circle(x, y, o.ring || 24, t0 + 0.15, 0.3, P(o, { w: 5, amp: 0.6, color: o.color || 'var(--accent)' }));
  }
  // A pencil, tip at (x, y), pointing down-left. s scales (1 = 240 px long).
  function pencil(x, y, s, t0, o = {}) {
    const a = -Math.PI / 4, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, L = 240 * s, W = 22 * s, tip = 50 * s;
    const p = (u, v) => [x + ux * u + nx * v, y + uy * u + ny * v];
    WB.poly([p(tip, -W), p(L, -W), p(L, W), p(tip, W)], t0, 0.5, P(o, { closed: true, amp: 0.8 }));
    WB.poly([p(tip, -W), p(0, 0), p(tip, W)], t0 + 0.4, 0.25, P(o, { amp: 0.5 }));
    WB.line(...p(L - 36 * s, -W), ...p(L - 36 * s, W), t0 + 0.55, 0.12, P(o, { w: 4 }));
  }
  // A coin with a currency-free mark (cost).
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o, { amp: 0.8 })).setAttribute('fill', 'var(--ground)'); WB.circle(cx, cy, r * 0.62, t0 + 0.25, 0.25, P(o, { w: 4, amp: 0.6 }));
  }
  // A snail (slow): shell spiral and body.
  function snail(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    WB.path(`M${k(0, 0)} m${-0} 0 A${10 * s} ${10 * s} 0 1 1 ${k(10, 8)} A${22 * s} ${22 * s} 0 1 1 ${k(-14, -12)} A${36 * s} ${36 * s} 0 1 1 ${k(34, 20)}`, t0, 0.6, P(o));
    WB.path(`M${k(-44, 36)} L${k(70, 36)} Q${k(96, 36)} ${k(92, 6)} L${k(98, -18)} M${k(86, 10)} L${k(80, -16)}`, t0 + 0.5, 0.4, P(o));
  }
  // A tag (price tag / label): pointed left end with a hole. Size w x h at (x, y).
  function tag(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y + h / 2], [x + 26, y], [x + w, y], [x + w, y + h], [x + 26, y + h]], t0, 0.4, P(o, { w: o.w || 5, closed: true, amp: 0.8 }));
    WB.circle(x + 24, y + h / 2, 6, t0 + 0.35, 0.12, P(o, { w: 4, amp: 0.3 }));
  }
  // A funnel (filter): wide top at y, centre x, s scales (1 = 160 wide, 170 tall).
  function funnel(cx, y, s, t0, o = {}) {
    const k = (dx, dy) => [cx + dx * s, y + dy * s];
    WB.poly([k(-80, 0), k(80, 0), k(18, 90), k(18, 170), k(-18, 150), k(-18, 90)], t0, 0.6, P(o, { closed: true, amp: 0.8 }));
  }
  // A calendar page.
  function calendar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o)); WB.line(x, y + h * 0.28, x + w, y + h * 0.28, t0 + 0.3, 0.15, P(o, { w: 4 }));
    [0.3, 0.7].forEach((f, k) => WB.line(x + w * f, y - 12, x + w * f, y + 12, t0 + 0.35 + k * 0.05, 0.1, P(o, { w: 5 })));
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) WB.rect(x + w * (0.14 + c * 0.27), y + h * (0.42 + r * 0.27), w * 0.16, h * 0.16, t0 + 0.45 + (r * 3 + c) * 0.04, 0.1, P(o, { w: 3, color: mu }));
  }
  // An hourglass (slow): two triangles between two bars, sand in the lower half. s scales (1 = 100 x 150).
  function hourglass(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => [cx + dx * s, cy + dy * s];
    WB.line(...k(-50, -75), ...k(50, -75), t0, 0.15, P(o, { w: (o.w || 6) + 2 })); WB.line(...k(-50, 75), ...k(50, 75), t0 + 0.1, 0.15, P(o, { w: (o.w || 6) + 2 }));
    WB.poly([k(-38, -75), k(38, -75), k(4, 0), k(38, 75), k(-38, 75), k(-4, 0)], t0 + 0.2, 0.6, P(o, { closed: true, amp: 0.6 }));
    WB.poly([k(-26, 70), k(0, 40), k(26, 70)], t0 + 0.7, 0.25, P(o, { w: 5, amp: 0.4 }));
    WB.line(...k(0, 4), ...k(0, 36), t0 + 0.8, 0.2, P(o, { w: 3 }));
  }
  // A stopwatch.
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o, { amp: 1 })); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.35, 0.1, P(o)); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t0 + 0.45, 0.15, P(o, { w: 5 }));
  }
  // A robot head (the language model).
  function robot(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 70 * s, cy - 55 * s, 140 * s, 110 * s, t0, 0.5, P(o));
    pt(cx - 30 * s, cy - 10 * s, t0 + 0.4, P(o, { R: 9 })); pt(cx + 30 * s, cy - 10 * s, t0 + 0.45, P(o, { R: 9 }));
    WB.line(cx - 28 * s, cy + 28 * s, cx + 28 * s, cy + 28 * s, t0 + 0.5, 0.15, P(o, { w: 5 }));
    WB.line(cx, cy - 55 * s, cx, cy - 85 * s, t0 + 0.55, 0.15, P(o, { w: 5 })); pt(cx, cy - 92 * s, t0 + 0.65, P(o, { R: 8 }));
  }

  // ---- the vector strip: a row of n cells, each with a bar (a number without digits). hs: bar heights 0..1.
  function bars(n, seed) { const r = MG.rng(seed); return [...Array(n)].map(() => 0.2 + 0.75 * r()); }
  function near(hs, seed, amt = 0.1) { const r = MG.rng(seed); return hs.map((h) => Math.max(0.15, Math.min(0.95, h + (r() - 0.5) * 2 * amt))); }
  function vec(x, y, hs, t0, o = {}) {
    const cw = o.cw || 46, h = o.h || 80, n = hs.length, w = cw * n, d = o.dur || 0.9;
    WB.rect(x, y, w, h, t0, 0.4, P(o, { w: o.w || 5 }));
    for (let k = 1; k < n; k++) WB.line(x + k * cw, y, x + k * cw, y + h, t0 + 0.3 + (k / n) * 0.3, 0.08, P(o, { w: 3, color: mu, amp: 0.5 }));
    hs.forEach((v, k) => { const bx = x + k * cw + cw / 2;
      WB.line(bx, y + h - 10, bx, y + h - 10 - v * (h - 20), t0 + 0.4 + (k / n) * (d - 0.3), 0.12, P(o, { w: o.bw || 9, amp: 0.3, color: o.barColor })); });
    if (o.dots) WB.text('…', x + w + 14, y + h / 2 - 40, t0 + d, { size: 48, color: mu, dur: 0.2 });
    return { x, y, w, h };
  }

  // ---- the meaning map: square frame at (x, y), side s. Twenty dots in four clumps (unit coords); Q is the
  // question point at the edge of clump A, nearer to B's outlier dot (index 9) than to anything in A.
  const CL = [
    { c: [0.26, 0.30], r: 0.135, d: [[0.26, 0.30], [0.20, 0.25], [0.31, 0.23], [0.21, 0.37], [0.32, 0.345]] },
    { c: [0.67, 0.30], r: 0.165, d: [[0.70, 0.28], [0.76, 0.35], [0.66, 0.37], [0.78, 0.23], [0.545, 0.31]] },
    { c: [0.30, 0.72], r: 0.13, d: [[0.30, 0.72], [0.24, 0.67], [0.36, 0.66], [0.25, 0.79], [0.37, 0.77]] },
    { c: [0.72, 0.72], r: 0.13, d: [[0.72, 0.70], [0.79, 0.66], [0.66, 0.76], [0.78, 0.79], [0.65, 0.65]] },
  ];
  const DOTS = CL.flatMap((c) => c.d), Q = [0.44, 0.30];
  // at: { frame, dots (t or [t per dot]), stagger } ; o.parent, o.noFrame. Returns helpers.
  function map(x, y, s, at, o = {}) {
    const px = ([u, v]) => [x + u * s, y + v * s];
    if (at.frame != null && !o.noFrame) WB.rect(x, y, s, s, at.frame, o.frameDur || 0.7, P(o, { w: 6 }));
    if (at.dots != null) DOTS.forEach((d, i) => {
      const t0 = Array.isArray(at.dots) ? at.dots[i] : at.dots + (at.stagger == null ? 0.06 : at.stagger) * i;
      if (t0 != null) pt(...px(d), t0, P(o, { color: o.dotColor }));
    });
    return {
      x, y, s, px, q: px(Q), dot: (i) => px(DOTS[i]), centre: (k) => px(CL[k].c), rad: (k) => CL[k].r * s,
      // a district circle round clump k
      circle(k, t0, e = {}) { const [cx, cy] = px(CL[k].c); return WB.circle(cx, cy, CL[k].r * s, t0, e.dur || 0.5, P(o, { w: 5, ...e })); },
      // a small + at a district centre
      plus(k, t0, e = {}) { const [cx, cy] = px(CL[k].c), r = e.r || 12;
        WB.line(cx - r, cy, cx + r, cy, t0, 0.1, P(o, { w: 5, ...e })); WB.line(cx, cy - r, cx, cy + r, t0 + 0.08, 0.1, P(o, { w: 5, ...e })); },
    };
  }
  // Dots nearest to unit point u (indices, closest first).
  function nearest(u, n, among) { const L = (among || DOTS.map((_, i) => i)).slice();
    return L.sort((a, b) => Math.hypot(DOTS[a][0] - u[0], DOTS[a][1] - u[1]) - Math.hypot(DOTS[b][0] - u[0], DOTS[b][1] - u[1])).slice(0, n); }
  // The standard map position (right half of the board).
  const M = { x: 1060, y: 110, s: 750 };

  window.SC = { fader, idx, dashLine, dashRect, glow, glowC, dot, person, bubble, lock, magnifier, doc, pt, qpt, pencil, coin, snail, stopwatch, robot,
    hourglass, tag, funnel, calendar, bars, near, vec, CL, DOTS, Q, map, nearest, M, mu, P };
})();
