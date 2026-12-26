// Lesson 1.7 drawings shared by several shots (project-only; not a kit file, sync.sh leaves it alone).
// Load after wb.js and draw.js. Everything takes a start time t0 and draws with WB, so it stays a function of t.
// Generic helpers copied from l1-6 / l0-3 (dashed shapes, fader, magnifier, stopwatch) and l0-5 (assistant robot).
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)';

  // Word index of the k-th time (1-based) `phrase` is said in scene `key`: use as A(phrase, nth(key, phrase, k)).
  function nth(key, phrase, k) {
    const ws = NARR.words(key).words, p = phrase.toLowerCase().split(/\s+/);
    const norm = (s) => s.toLowerCase().replace(/[^a-z']/g, '');
    let c = 0;
    for (let i = 0; i <= ws.length - p.length; i++)
      if (p.every((x, j) => norm(ws[i + j].w) === norm(x)) && ++c === k) return i;
    throw new Error('occurrence not found: ' + phrase + ' #' + k);
  }

  function dashLine(x1, y1, x2, y2, t0, dur, o = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1), dash = o.dash || 24, gap = o.gap || 16;
    const n = Math.max(1, Math.floor((len + gap) / (dash + gap))), step = (len - n * dash) / Math.max(1, n - 1) + dash;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    for (let k = 0; k < n; k++) {
      const a = k * (n > 1 ? step : 0), b = a + dash;
      WB.line(x1 + ux * a, y1 + uy * a, x1 + ux * Math.min(len, b), y1 + uy * Math.min(len, b), t0 + (dur * k) / n, Math.max(0.06, dur / n), P(o, { amp: 0.6 }));
    }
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

  // Groups that fade out (or dim) together, SVG strokes and HTML labels alike.
  // G.k(el) registers an HTML label; G.o() gives stroke options inside the group; G.then(t, v) adds a later fade.
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }),
          k: (el) => (el && (Array.isArray(el) ? els.push(...el) : els.push(el)), el),
          text: (s, x, y, t0, o) => G.k(WB.text(s, x, y, t0, o)),
          tint: (x, y, w, h, t0, op = 0.3, dur = 0.5) => WB.fill(x, y, w, h, t0, dur, 'var(--tint)', { opacity: op, parent: g }),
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

  // A tinted rect that fades rather than wipes; set .style.opacity in render.
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }

  // The assistant robot (Lesson 0.1 shot 08, Lesson 0.5). cx = centre, top = top of the antenna ball.
  // s scales it; o.head = head only. Size at s = 1: 220 wide, 404 tall (head only: 204).
  function robot(cx, top, s, t0, o = {}) {
    const X = (v) => cx + v * s, Y = (v) => top + v * s, w = (v) => Math.max(3, v * Math.min(1, s * 1.3));
    const sp = o.speed || 1, T = (d) => t0 + d / sp, D = (d) => d / sp, q = (e) => P({ parent: o.parent }, e);
    WB.rect(X(-110), Y(54), 220 * s, 150 * s, T(0), D(0.5), q({ w: w(6) }));
    WB.fill(X(-104), Y(60), 208 * s, 138 * s, T(0.3), 0.5, 'var(--tint)', { opacity: 0.32, parent: o.parent });
    WB.line(X(0), Y(54), X(0), Y(22), T(0.4), D(0.2), q({ w: w(5) }));
    WB.circle(X(0), Y(12), 10 * s, T(0.5), D(0.2), q({ w: w(5) }));
    WB.circle(X(-45), Y(116), 16 * s, T(0.5), D(0.25), q({ w: w(5) }));
    WB.circle(X(45), Y(116), 16 * s, T(0.6), D(0.25), q({ w: w(5) }));
    WB.poly([[X(-38), Y(162)], [X(0), Y(180)], [X(38), Y(162)]], T(0.7), D(0.25), q({ w: w(5) }));
    if (o.head) return;
    WB.rect(X(-85), Y(224), 170 * s, 180 * s, T(0.7), D(0.5), q({ w: w(5) }));
    WB.fill(X(-79), Y(230), 158 * s, 168 * s, T(1.0), 0.5, 'var(--tint)', { opacity: 0.2, parent: o.parent });
    [[-140, 150, -172, 120], [140, 150, 172, 120]].forEach(([a, b, c, d], i) =>
      WB.line(X(a), Y(b), X(c), Y(d), T(0.9 + i * 0.06), D(0.15), q({ w: w(6), color: mu })));
  }

  // Speech / thought bubble with a tail ending at (tx, ty).
  function bubble(x, y, w, h, tx, ty, t0, o = {}) {
    const bx = Math.max(x + 30, Math.min(x + w - 90, tx - 30));
    if (ty > y + h) WB.poly([[bx, y + h], [x, y + h], [x, y], [x + w, y], [x + w, y + h], [bx + 60, y + h], [tx, ty], [bx, y + h]], t0, o.dur || 0.6, P(o, { amp: 1.4 }));
    else WB.poly([[bx, y], [x, y], [x, y + h], [x + w, y + h], [x + w, y], [bx + 60, y], [tx, ty], [bx, y]], t0, o.dur || 0.6, P(o, { amp: 1.4 }));
  }
  function magnifier(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 4 }));
  }
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.35, 0.1, P(o)); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t0 + 0.45, 0.15, P(o, { w: 5 }));
  }
  // An office building (an outside company): outline, a grid of windows, a door. (x, y) top-left.
  function building(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    const cw = w / 3;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++)
      WB.rect(x + cw * 0.45 + c * cw * 1.2, y + h * 0.12 + r * h * 0.2, cw * 0.7, h * 0.11, t0 + 0.35 + (r * 2 + c) * 0.05, 0.15, P(o, { w: 4 }));
    WB.rect(x + w / 2 - w * 0.12, y + h * 0.76, w * 0.24, h * 0.24, t0 + 0.7, 0.2, P(o, { w: 4 }));
  }
  // A label in a box ("chip"), left edge x (or centre if o.center), centred on cy. Width measured from the label.
  function chip(x, cy, str, t0, o = {}) {
    const size = o.size || 40, el = WB.text(str, x + 22, cy - size * 0.62, t0 + 0.15, { size, color: o.color, cls: o.cls, dur: o.ldur });
    const w = Math.ceil(el.getBoundingClientRect().width) + 44, h = size + 30;
    if (o.center) { x -= w / 2; el.style.left = x + 22 + 'px'; }
    if (o.dashed) dashRect(x, cy - h / 2, w, h, t0, o.dur || 0.5, P(o, { w: o.w || 4, color: o.stroke || o.color, dash: 16, gap: 10 }));
    else WB.rect(x, cy - h / 2, w, h, t0, o.dur || 0.4, P(o, { w: o.w || 4, color: o.stroke || o.color }));
    if (o.fill) WB.fill(x + 3, cy - h / 2 + 3, w - 6, h - 6, t0 + 0.3, 0.3, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    return { el, w, x, h };
  }

  // ---- The call map table (s04, s05, s06): same geometry and strokes in every scene, so cuts do not jitter.
  // Columns: name lines and width. Header y 150-250; row 1 250-380; row 2 380-510.
  const TB = { x: 60, y: 150, hh: 100, rh: 130,
    cols: [[['call'], 300], [['style'], 260], [['waits?'], 150], [['path'], 200], [['timeout'], 170], [['too many', 'requests'], 240], [['server', 'errors'], 190], [['assumptions'], 290]] };
  TB.cx = []; { let x = TB.x; TB.cols.forEach(([, w]) => { TB.cx.push(x); x += w; }); TB.right = x; }
  TB.rowY = (k) => TB.y + TB.hh + k * TB.rh;
  // Header columns, each drawn at at[i] (null = not drawn). Verticals span header + row 1.
  // o.d scales durations (small = fast redraw); o.parent; o.accent: column indices drawn in accent; returns labels.
  function header(at, o = {}) {
    const d = o.d == null ? 1 : o.d, els = [], y0 = TB.y, y1 = TB.y + TB.hh, y2 = TB.rowY(1);
    TB.cols.forEach(([name, w], i) => {
      const t = at[i]; if (t == null) return;
      WB.seed(900 + i * 13);
      const x = TB.cx[i], q = (e = {}) => P({ parent: o.parent, w: 5 }, e);
      WB.line(x, y0, x + w, y0, t, 0.3 * d, q());
      WB.line(x, y1, x + w, y1, t + 0.05 * d, 0.3 * d, q());
      WB.line(x, y2, x + w, y2, t + 0.1 * d, 0.3 * d, q({ w: 4, color: mu }));
      if (i === 0) WB.line(x, y0, x, y2, t, 0.3 * d, q());
      WB.line(x + w, y0, x + w, y2, t + 0.15 * d, 0.3 * d, q());
      const two = name.length > 1;
      name.forEach((s, k) => els.push(WB.text(s, x + w / 2, y0 + (two ? 8 + k * 42 : 28), t + 0.2 * d,
        { align: 'center', size: 36, dur: Math.max(0.12, 0.35 * d), cls: (o.accent || []).includes(i) ? 'accent' : '' })));
    });
    WB.seed(o.seed || 77);
    return els;
  }
  // Row 2's frame (verticals extended down, bottom line), drawn at t.
  function row2(t, o = {}) {
    const d = o.d == null ? 1 : o.d, y1 = TB.rowY(1), y2 = TB.rowY(2), n = o.n || TB.cols.length;
    WB.seed(990);
    const q = (e = {}) => P({ parent: o.parent, w: 5 }, e);
    WB.line(TB.cx[0], y1, TB.cx[0], y2, t, 0.25 * d, q());
    for (let i = 0; i < n; i++) WB.line(TB.cx[i] + TB.cols[i][1], y1, TB.cx[i] + TB.cols[i][1], y2, t + 0.04 * i * d, 0.25 * d, q());
    WB.line(TB.cx[0], y2, TB.right, y2, t + 0.2 * d, 0.5 * d, q({ w: 4, color: mu }));
    WB.seed(o.seed || 78);
  }
  // A cell's text: lines written one after another from t0. Row k (0 or 1), column i. Returns the elements.
  function cell(k, i, lines, t0, o = {}) {
    const x = TB.cx[i], w = TB.cols[i][1], y = TB.rowY(k), lh = 42, size = o.size || 34, els = [];
    const top = y + (TB.rh - lines.length * lh) / 2 - 2;
    lines.forEach((s, j) => els.push(WB.text(s, o.left ? x + 16 : x + w / 2, top + j * lh, t0 + j * (o.gap || 0.3),
      { align: o.left ? undefined : 'center', size, color: o.color, cls: o.cls, dur: o.dur })));
    return els;
  }

  // DRAW.title, but inside a fader group G (so the heading and its underline can leave together).
  function title(G, str, t0, o = {}) {
    const size = o.size || 60, x = o.x || 960, y = o.y || 50, cps = o.cps || 24;
    G.k(WB.text(str, x, y, t0, { align: 'center', size, cps }));
    const half = Math.min(700, str.length * size * 0.2);
    WB.line(x - half, y + size * 1.2, x + half, y + size * 1.2, t0 + str.length / cps, 0.4, G.o({ w: 5, color: mu }));
  }

  // ---- Our pipeline (s07, s10): document path on top, question path below. t0 = start, d = time scale.
  // Returns anchor points. G = fader group.
  const PP = { row1: 240, row2: 580, bh: 90, collect: 250, clean: 510, chunk: 770, embed: 1030, index: 1440,
    answer: 260, retrieve: 540, model: 860, person: 140 };
  function pipe(G, t0, o = {}) {
    const d = o.d == null ? 1 : o.d, T = (k) => t0 + k * d, y1 = PP.row1, y2 = PP.row2, bh = PP.bh;
    const box = (x, w, y, label, k) => G.k(DRAW.box(x, y, w, bh, label, T(k), G.o({ size: 40 })));
    const arr = (x1, y, x2, k) => WB.arrow(x1, y, x2, y, T(k), 0.25 * Math.max(d, 0.4), G.o({ w: 5, head: 16 }));
    G.text('document path', 80, 158, T(0), { size: 38, color: mu });
    DRAW.docs(80, 254, 74, 80, 3, T(0.1), { parent: G.g, w: 4 });
    arr(190, y1 + 45, 240, 0.5); box(PP.collect, 200, y1, 'collect', 0.6);
    arr(460, y1 + 45, 500, 0.9); box(PP.clean, 200, y1, 'clean', 1.0);
    arr(720, y1 + 45, 760, 1.3); box(PP.chunk, 200, y1, 'chunk', 1.4);
    arr(980, y1 + 45, 1020, 1.7); box(PP.embed, 200, y1, 'embed', 1.8);
    arr(1240, y1 + 45, 1340, 2.1); DRAW.db(PP.index, y1 + 4, 180, 70, T(2.2), { parent: G.g });
    G.text('index', PP.index + 106, y1 + 18, T(2.5), { size: 40 });
    G.text('question path', 80, 500, T(2.6), { size: 38, color: mu });
    DRAW.person(PP.person, y2 + 120, T(2.7), { parent: G.g, s: 0.75, w: 6 });
    arr(190, y2 + 45, 250, 3.0); box(PP.answer, 210, y2, 'answer', 3.1);
    arr(480, y2 + 45, 530, 3.4); box(PP.retrieve, 220, y2, 'retrieve', 3.5);
    WB.arrow(720, y2 - 6, 1400, 362, T(3.8), 0.4 * Math.max(d, 0.4), G.o({ w: 5, head: 16 }));
    arr(770, y2 + 45, 850, 3.9);
    dashRect(PP.model, y2, 290, bh, T(4.0), 0.6 * Math.max(d, 0.4), G.o({ w: 5, dash: 16, gap: 10 }));
    G.text('model provider', PP.model + 145, y2 + 18, T(4.2), { align: 'center', size: 40 });
    return PP;
  }

  window.S = { title, pipe, PP, nth, dashLine, dashArrow, dashRect, fader, glow, robot, bubble, magnifier, stopwatch, building, chip, TB, header, row2, cell, mu, P };
})();
