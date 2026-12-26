// Project-only drawings for Lesson 1.1 (load after draw.js). Reused across scenes so the lesson reads as one board.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)';

  // A fade layer: an SVG group plus the HTML labels drawn in it. L.o() = stroke options in the group.
  function layer() {
    const g = WB.group(), els = [];
    const L = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }),
      text: (s, x, y, t0, o) => { const el = WB.text(s, x, y, t0, o); els.push(el); return el; },
      k: (el) => { if (el) els.push(el); return el; },
      set(op, tf) { g.style.opacity = op; els.forEach((el) => (el.style.opacity = op));
        if (tf) { g.setAttribute('transform', tf); } } };
    return L;
  }

  // A window: frame, title bar and three little dots. Returns the inside area.
  function win(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    WB.line(x, y + 40, x + w, y + 40, t0 + 0.4, 0.25, P(o, { w: 4 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 22 + k * 22, y + 20, 5, t0 + 0.5 + k * 0.05, 0.12, P(o, { w: 4 })));
    return { x: x + 12, y: y + 52, w: w - 24, h: h - 64 };
  }
  // A chat window: a window with two message bubbles.
  function chat(x, y, w, h, t0, o = {}) {
    const a = win(x, y, w, h, t0, o);
    WB.rect(a.x + 4, a.y + 6, a.w * 0.62, a.h * 0.3, t0 + 0.6, 0.3, P(o, { w: 4 }));
    WB.rect(a.x + a.w * 0.34, a.y + a.h * 0.52, a.w * 0.62, a.h * 0.3, t0 + 0.75, 0.3, P(o, { w: 4 }));
  }
  // A phone.
  function phone(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    WB.line(x + w * 0.38, y + h - 18, x + w * 0.62, y + h - 18, t0 + 0.4, 0.15, P(o, { w: 5 }));
    WB.line(x + 8, y + 22, x + w - 8, y + 22, t0 + 0.45, 0.15, P(o, { w: 3, color: mu }));
  }
  // A small program: curly braces in a box.
  function program(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    return WB.text('{ }', x + w / 2, y + h / 2 - 34, t0 + 0.35, { align: 'center', size: 56, color: o.color });
  }
  // A robot head: the language model.
  function robot(cx, cy, s, t0, o = {}) {
    const w = 120 * s, h = 96 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.45, P(o));
    WB.line(cx, cy - h / 2, cx, cy - h / 2 - 26 * s, t0 + 0.35, 0.15, P(o, { w: 5 }));
    WB.circle(cx, cy - h / 2 - 34 * s, 8 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    WB.circle(cx - 26 * s, cy - 8 * s, 11 * s, t0 + 0.5, 0.15, P(o, { w: 5 }));
    WB.circle(cx + 26 * s, cy - 8 * s, 11 * s, t0 + 0.55, 0.15, P(o, { w: 5 }));
    WB.line(cx - 24 * s, cy + 24 * s, cx + 24 * s, cy + 24 * s, t0 + 0.6, 0.15, P(o, { w: 5 }));
  }
  // A memory chip: square with pins.
  function chip(cx, cy, s, t0, o = {}) {
    const r = 46 * s;
    WB.rect(cx - r, cy - r, 2 * r, 2 * r, t0, 0.4, P(o));
    [-0.5, 0, 0.5].forEach((f, k) => {
      const d = f * r * 1.2, tt = t0 + 0.35 + k * 0.05, q = P(o, { w: 4 });
      WB.line(cx + d, cy - r, cx + d, cy - r - 16 * s, tt, 0.1, q); WB.line(cx + d, cy + r, cx + d, cy + r + 16 * s, tt, 0.1, q);
      WB.line(cx - r, cy + d, cx - r - 16 * s, cy + d, tt, 0.1, q); WB.line(cx + r, cy + d, cx + r + 16 * s, cy + d, tt, 0.1, q);
    });
  }
  // A disk: a drive box with a platter.
  function disk(cx, cy, s, t0, o = {}) {
    const w = 110 * s, h = 80 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.4, P(o));
    WB.circle(cx - 10 * s, cy, 26 * s, t0 + 0.35, 0.3, P(o, { w: 5 }));
    WB.circle(cx - 10 * s, cy, 5 * s, t0 + 0.55, 0.1, P(o, { w: 4 }));
    WB.line(cx + 40 * s, cy - 26 * s, cx + 4 * s, cy + 8 * s, t0 + 0.6, 0.15, P(o, { w: 5 }));
  }
  // A globe.
  function globe(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    WB.circle(cx, cy, r, t0 + 0.35, 0.35, P(o, { w: 4, ry: r * 0.32, amp: 1 }));
    WB.circle(cx, cy, r * 0.42, t0 + 0.5, 0.35, P(o, { w: 4, ry: r, amp: 1 }));
  }
  // An hourglass.
  function hourglass(cx, cy, s, t0, o = {}) {
    const w = 34 * s, h = 46 * s;
    WB.line(cx - w - 6, cy - h, cx + w + 6, cy - h, t0, 0.15, P(o));
    WB.line(cx - w - 6, cy + h, cx + w + 6, cy + h, t0 + 0.1, 0.15, P(o));
    WB.poly([[cx - w, cy - h], [cx + w, cy + h], [cx - w, cy + h], [cx + w, cy - h], [cx - w, cy - h]], t0 + 0.2, 0.5, P(o, { amp: 0.8 }));
  }
  // A gear (processing).
  function gear(cx, cy, r, t0, o = {}) {
    const pts = [], n = 8;
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, b = a + Math.PI / n, d = Math.PI / n * 0.35;
      pts.push([cx + r * Math.cos(a - d), cy + r * Math.sin(a - d)], [cx + r * 1.3 * Math.cos(a - d * 0.6), cy + r * 1.3 * Math.sin(a - d * 0.6)],
        [cx + r * 1.3 * Math.cos(a + d * 0.6 + 0.12), cy + r * 1.3 * Math.sin(a + d * 0.6 + 0.12)], [cx + r * Math.cos(b - d), cy + r * Math.sin(b - d)]); }
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.poly(pts, t0, 0.6, P(o, { parent: g, closed: true, amp: 0.6 }));
    WB.circle(cx, cy, r * 0.38, t0 + 0.5, 0.2, P(o, { parent: g, w: 5 }));
    return g;
  }
  // A stopwatch; returns the hand group (rotate it about cx, cy).
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    WB.line(cx, cy - r, cx, cy - r - 16, t0 + 0.35, 0.1, P(o));
    WB.line(cx - 16, cy - r - 18, cx + 16, cy - r - 18, t0 + 0.4, 0.1, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.7, t0 + 0.45, 0.2, P(o, { parent: g, w: 5 }));
    WB.circle(cx, cy, 6, t0 + 0.5, 0.1, P(o, { w: 5 }));
    return g;
  }
  // A speech bubble with a tail at the bottom ('l' or 'r').
  function bubble(x, y, w, h, t0, o = {}) {
    const c = 22, tl = o.tail === 'r' ? x + w * 0.7 : x + w * 0.22, dx = o.tail === 'r' ? 30 : -30;
    WB.poly([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [tl + 24, y + h], [tl + dx, y + h + 40], [tl - 6, y + h],
      [x + c, y + h], [x, y + h - c], [x, y + c], [x + c, y]], t0, 0.6, P(o, { amp: 1 }));
  }
  // A magnifier.
  function magnifier(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.3, 0.2, P(o, { w: (o.w || 6) + 3 }));
  }
  // A building (another company).
  function building(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++)
      WB.rect(x + w * (0.2 + c * 0.38), y + h * (0.14 + r * 0.26), w * 0.22, h * 0.14, t0 + 0.3 + (r * 2 + c) * 0.04, 0.12, P(o, { w: 4 }));
  }
  const dotFn = (...a) => dot(...a);
  // A filled dot that the scene moves (a request travelling). Returns {set(x, y, show)}.
  function dot(r = 14, color = 'var(--accent)', parent) {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.visibility = 'hidden'; (parent || document.querySelector('svg')).appendChild(el);
    return { el, set(x, y, show = true) { el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1)); el.style.visibility = show ? 'visible' : 'hidden'; } };
  }
  // Point at fraction p (0..1) along a polyline.
  function along(pts, p) {
    const seg = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
    let s = Math.max(0, Math.min(1, p)) * tot;
    for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const f = seg[i] ? Math.min(1, s / seg[i]) : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; } s -= seg[i]; }
    return pts[pts.length - 1];
  }
  // A bar whose width the scene sets each frame (tinted fill, ink outline). Returns {set(w, show)}.
  function liveBar(x, y, h, o = {}) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, height: h, rx: 6, fill: o.fill || 'var(--tint)', 'fill-opacity': o.op == null ? 0.4 : o.op,
      stroke: o.color || 'var(--ink)', 'stroke-width': o.w || 5 }).forEach(([k, v]) => el.setAttribute(k, v));
    el.setAttribute('width', 0); (o.parent || document.querySelector('svg')).appendChild(el);
    return { el, set(w, show = true) { el.setAttribute('width', Math.max(0, w).toFixed(1)); el.style.visibility = show && w > 0.5 ? 'visible' : 'hidden'; } };
  }
  // A keyboard key with a label.
  function key(x, y, w, label, t0, o = {}) {
    WB.rect(x, y, w, 90, t0, 0.4, P(o)); WB.line(x + 8, y + 76, x + w - 8, y + 76, t0 + 0.3, 0.15, P(o, { w: 4, color: mu }));
    return WB.text(label, x + w / 2, y + 12, t0 + 0.3, { align: 'center', size: 46 });
  }

  // A name tag (label in a rounded box) that the scene can move: tag.at(x, y) re-centres it.
  function tag(label, x, y, t0, o = {}) {
    const size = o.size || 44, w = o.w0 || label.length * size * 0.46 + 44, h = size * 1.45;
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.rect(-w / 2, -h / 2, w, h, t0, 0.45, { w: 5, parent: g, color: o.color });
    const el = WB.text(label, 0, -size * 0.66, t0 + 0.25, { align: 'center', size, cls: o.cls, dur: o.dur });
    const T = { g, el, x, y, at(nx, ny) { T.x = nx; T.y = ny; g.setAttribute('transform', `translate(${nx.toFixed(1)} ${ny.toFixed(1)})`);
      el.style.left = nx + 'px'; el.style.top = (ny - size * 0.66) + 'px'; }, op(v) { g.style.opacity = v; el.style.opacity = v; } };
    T.at(x, y); return T;
  }

  // s13-s16: the three lessons. A lesson card (number + icon); big in s13, small top-left in s14-s16.
  const LESSON_ICON = [(cx, cy, s, t0, o) => chip(cx, cy, 0.9 * s, t0, o), (cx, cy, s, t0, o) => globe(cx, cy, 56 * s, t0, o),
    (cx, cy, s, t0, o) => robot(cx, cy + 8 * s, 0.85 * s, t0, o)];
  function lessonCard(i, x, y, s, t0, L, o = {}) {
    if (o.mini) {   // small card in the top-left corner: number, then icon
      WB.rect(x, y, 220, 110, t0, 0.45, L.o({ w: 5 }));
      L.text(String(i + 1), x + 52, y + 18, t0 + 0.25, { align: 'center', size: 60, dur: 0.15 });
      LESSON_ICON[i](x + 150, y + 55, 0.62, t0 + 0.35, L.o({ w: 5 }));
      return;
    }
    const w = 300 * s, h = 320 * s;
    WB.rect(x, y, w, h, t0, 0.5, L.o({ w: o.w || 6 }));
    L.text(String(i + 1), x + w / 2, y + 14 * s, t0 + 0.3, { align: 'center', size: Math.max(44, 84 * s), dur: 0.15 });
    LESSON_ICON[i](x + w / 2, y + h * 0.66, s, t0 + 0.4, L.o({ w: o.w || 6 }));
  }
  // land masses for the distance lesson (left one; the right one is its mirror)
  const LAND = [[70, 300], [200, 250], [380, 268], [500, 330], [520, 450], [470, 560], [490, 650], [350, 690], [180, 660], [90, 560], [60, 420]];

  // ---- shared pieces of the lesson board ----
  // s01-s03: the client (laptop, left) and the server (right), a request on top and a response below.
  // L = {h: heading, c: client side, s: server side, a: request arrow, b: response arrow} (fade layers).
  const CS = { req: [[600, 430], [1370, 430]], res: [[1370, 530], [600, 530]] };
  function csBoard(tm, L) {
    const f = tm.fast ? 0.3 : 1, d = tm.fast ? 0.2 : undefined;
    if (tm.head != null) { L.h.text('the same shape', 960, 50, tm.head, { align: 'center', size: 64, dur: tm.fast ? 0.3 : undefined });
      WB.line(770, 136, 1150, 136, tm.head + (tm.fast ? 0.1 : 0.7), 0.4 * f, L.h.o({ w: 5, color: mu })); }
    DRAW.laptop(200, 360, 340, 200, tm.lap, L.c.o());
    DRAW.server(1400, 350, 280, 110, tm.srv, L.s.o());
    DRAW.server(1400, 470, 280, 110, tm.srv + 0.2 * f, L.s.o());
    bubble(470, 170, 170, 120, tm.ask - 0.3 * f, L.c.o({ tail: 'l' }));
    L.c.text('?', 555, 172, tm.ask, { align: 'center', size: 88, dur: 0.15 });
    WB.arrow(...CS.req[0], ...CS.req[1], tm.ask + 0.2 * f, 0.5 * f, L.a.o({ w: 6, head: 22 }));
    bubble(1280, 170, 170, 120, tm.ans - 0.3 * f, L.s.o({ tail: 'r' }));
    L.s.text('!', 1365, 172, tm.ans, { align: 'center', size: 88, dur: 0.15 });
    WB.arrow(...CS.res[0], ...CS.res[1], tm.ans + 0.2 * f, 0.5 * f, L.b.o({ w: 6, head: 22 }));
  }
  const csLayers = () => ({ h: layer(), c: layer(), s: layer(), a: layer(), b: layer(), x: layer() });
  // s02-s03: the kinds of client, in a row under the laptop (layer L). Returns the program-to-program path.
  function clientKinds(tm, L) {
    const d = tm.fast ? 0.2 : undefined, f = tm.fast ? 0.3 : 1;
    win(110, 690, 190, 120, tm.br - 0.2 * f, L.o());
    L.text('browser', 205, 822, tm.br + 0.2 * f, { align: 'center', size: 40, dur: d });
    phone(405, 680, 80, 132, tm.ph - 0.2 * f, L.o());
    L.text('phone app', 445, 822, tm.ph + 0.2 * f, { align: 'center', size: 40, dur: d });
    chat(590, 690, 190, 120, tm.ch - 0.2 * f, L.o());
    L.text('chat window', 685, 822, tm.ch + 0.2 * f, { align: 'center', size: 40, dur: d });
    L.k(program(880, 705, 130, 96, tm.pr - 0.2 * f, L.o()));
    WB.arrow(1022, 753, 1112, 753, tm.an, 0.3 * f, L.o({ w: 5, head: 16 }));
    L.k(program(1124, 705, 130, 96, tm.an + 0.2 * f, L.o()));
    L.text('our programs', 1067, 822, tm.pr + 0.2 * f, { align: 'center', size: 40, dur: d });
    return [[1022, 753], [1112, 753]];
  }

  // s17-s18 (and s04): the pipeline parts at fixed places. Returns the anchor points.
  const PIPE = { chat: [80, 330, 300, 200], ret: [740, 360, 360, 140], idx: [1580, 160], mdl: [1590, 690] };
  function pipeParts(tm, L, o = {}) {
    const lo = L.o, d = tm.fast ? 0.2 : undefined;
    const [cx, cy, cw, ch] = PIPE.chat; chat(cx, cy, cw, ch, tm.chat, lo());
    L.text('chat window', cx + cw / 2, cy + ch + 14, tm.chat + 0.3, { align: 'center', size: 42, dur: d });
    const [rx, ry, rw, rh] = PIPE.ret;
    DRAW.box(rx, ry, rw, rh, null, tm.ret, lo());
    L.text('retrieval', rx + rw / 2, ry + rh / 2 - 30, tm.ret + 0.3, { align: 'center', size: 48, dur: d });
    if (tm.idx != null) { DRAW.db(PIPE.idx[0], PIPE.idx[1], 200, 100, tm.idx, lo());
      L.text('index', PIPE.idx[0], PIPE.idx[1] + 140, tm.idx + 0.5, { align: 'center', size: 42, dur: d }); }
    if (tm.mdl != null) { robot(PIPE.mdl[0], PIPE.mdl[1], 1.0, tm.mdl, lo());
      L.text('language model', PIPE.mdl[0], PIPE.mdl[1] + 70, tm.mdl + 0.5, { align: 'center', size: 42, dur: d }); }
  }
  // hop paths between the pipeline parts (each a polyline from one part to the next)
  const HOPS = [
    [[392, 410], [728, 410]],          // chat -> retrieval
    [[1112, 380], [1462, 214]],        // retrieval -> index
    [[1470, 262], [1120, 420]],        // index -> retrieval
    [[1112, 470], [1500, 650]],        // retrieval -> model
    [[1500, 718], [1100, 510]],        // model -> retrieval
    [[728, 480], [392, 480]],          // retrieval -> chat
  ];

  // s17-s18: the question's hops through the pipeline. tm.hop[k] = when hop k is walked; tm.clock = when the clocks
  // appear; tm.slow = when one hop is marked slow. L = {p: parts, h: hops, c: clocks, s: slow mark}. Returns {dot, walk(t)}.
  const HOP_CLOCK = [[560, 366], [1240, 262], [1370, 384], [1404, 548], [1300, 680], [560, 524]];
  function hopsBoard(tm, L) {
    const f = !!tm.fast, d = f ? 0.2 : undefined;
    L.p.text('hops', 960, 50, tm.head, { align: 'center', size: 64, dur: f ? 0.2 : undefined });
    WB.line(860, 136, 1060, 136, tm.head + (f ? 0.1 : 0.6), f ? 0.15 : 0.4, L.p.o({ w: 5, color: mu }));
    pipeParts({ chat: tm.chat, ret: tm.ret, idx: tm.idx, mdl: tm.mdl, fast: f }, L.p);
    HOPS.forEach((h, k) => WB.arrow(...h[0], ...h[1], tm.hop[k] - 0.1, f ? 0.15 : 0.5, L.h.o({ w: 5, head: 18 })));
    L.p.text('hops', 160, 780, tm.hop[0] + 0.2, { align: 'center', size: 44, dur: d });
    HOPS.forEach((h, k) => WB.line(260 + k * 30 + (k === 4 ? 0 : 0), 790, 260 + k * 30, 850, tm.hop[k] + 0.3, 0.15, L.p.o({ w: 6 })));
    WB.line(244, 840, 392, 798, tm.hop[4] + 0.5, 0.2, L.p.o({ w: 6 }));   // the fifth mark crosses the first four
    HOP_CLOCK.forEach(([x, y], k) => DRAW.clock(x, y, 22, tm.clock + k * 0.2, L.c.o({ w: 4 })));
    WB.arrow(...HOPS[1][0], ...HOPS[1][1], tm.slow, f ? 0.15 : 0.5, L.s.o({ w: 8, head: 20, color: 'var(--accent)' }));
    L.s.text('slow?', 1230, 160, tm.slow + 0.2, { align: 'center', size: 48, cls: 'accent', dur: d });
    const dot = dotFn(13);
    return { walk(t) {
      const k = tm.hop.findIndex((t0) => t >= t0 && t < t0 + 0.8);
      if (k >= 0) dot.set(...along(HOPS[k], (t - tm.hop[k]) / 0.8)); else dot.set(0, 0, false);
    } };
  }

  // s20-s21: the question path, one row per hop (example timings). tm.row[k] = {n, a, b, time} times.
  const PATH = { Y: [218, 348, 478, 608, 738], BW: 280, BH: 70,
    rows: [['chat window', 'retrieval', 'tens of milliseconds'], ['retrieval', 'embedding', 'tens to hundreds of ms'],
      ['retrieval', 'index', 'tens of milliseconds'], ['retrieval', 'language model', 'one to several seconds'], ['retrieval', 'chat window', 'tens of milliseconds']] };
  function pathRows(tm, L) {
    const d = tm.fast ? 0.2 : undefined, out = [];
    L.text('our question path', 960, 30, tm.head, { align: 'center', size: 60, dur: d });
    L.text('example timings: rough guesses, not measurements', 960, 112, tm.sub, { align: 'center', size: 40, color: mu, dur: tm.fast ? 0.2 : 1.6 });
    PATH.rows.forEach(([a, b, tl], k) => {
      const y = PATH.Y[k], r = tm.row[k];
      WB.circle(110, y + 35, 32, r.n - 0.2, 0.3, L.o({ w: 5 }));
      L.text(String(k + 1), 110, y + 6, r.n, { align: 'center', size: 46, dur: 0.12 });
      WB.rect(170, y, PATH.BW, PATH.BH, r.a - 0.2, 0.35, L.o({ w: 5 }));
      L.text(a, 170 + PATH.BW / 2, y + 12, r.a, { align: 'center', size: 38, dur: d });
      WB.arrow(460, y + 35, 576, y + 35, r.b - 0.3, 0.3, L.o({ w: 5, head: 16 }));
      WB.rect(586, y, PATH.BW, PATH.BH, r.b - 0.2, 0.35, L.o({ w: 5 }));
      L.text(b, 586 + PATH.BW / 2, y + 12, r.b, { align: 'center', size: 38, dur: d });
      out.push(L.text(tl, 900, y + 10, r.time, { size: 44, cls: k === 3 ? 'accent' : '', color: k === 3 ? undefined : mu, dur: d }));
    });
    return out;
  }

  // s23-s24: a browser with its developer tools open on the Network tab. Returns the request rows' bar boxes.
  const DEV = { rowY: (k) => 560 + k * 38, bars: [[0, 120], [20, 70], [40, 260], [60, 90], [70, 430], [110, 60], [130, 150]] };
  function devtools(tm, L, R = L) {
    const d = tm.fast ? 0.2 : undefined, f = tm.fast ? 0.3 : 1;
    win(80, 150, 1100, 700, tm.page - 0.3, L.o());
    // the page itself: a heading line, an image, text lines
    WB.line(130, 230, 560, 230, tm.page + 0.2 * f, 0.3 * f, L.o({ w: 8 }));
    WB.rect(130, 262, 300, 170, tm.page + 0.35 * f, 0.4 * f, L.o({ w: 5 }));
    WB.poly([[150, 410], [230, 330], [290, 390], [330, 350], [410, 410]], tm.page + 0.6 * f, 0.3 * f, L.o({ w: 4, amp: 0.8 }));
    [280, 320, 360, 400].forEach((y, k) => WB.line(470, y, k === 3 ? 880 : 1120, y, tm.page + (0.5 + k * 0.08) * f, 0.25 * f, L.o({ w: 4, color: mu })));
    // developer tools panel along the bottom, with tabs
    WB.line(80, 458, 1180, 458, tm.dev - 0.2, 0.4 * f, L.o({ w: 6 }));
    WB.fill(84, 462, 1092, 384, tm.dev, 0.5, 'var(--tint)', { opacity: 0.08, parent: L.g });
    [[100, 150], [270, 210], [500, 150]].forEach(([x, w], k) => WB.rect(x, 470, w, 52, tm.dev + (0.1 + k * 0.1) * f, 0.3 * f, L.o({ w: 4 })));
    L.text('Network', 375, 474, tm.net, { align: 'center', size: 38, dur: d });
    WB.fill(274, 474, 202, 44, tm.net + 0.2, 0.4, 'var(--tint)', { opacity: 0.4, parent: L.g });
    // reload: a turning arrow in the toolbar
    WB.path(WB.roughD([...Array(12)].map((_, k) => [1130 + 14 * Math.cos(-0.6 + k * 0.45), 170 + 14 * Math.sin(-0.6 + k * 0.45)]), 0.3), tm.rl - 0.2, 0.3 * f, L.o({ w: 4 }));
    WB.arrow(1141, 162, 1143, 158, tm.rl + 0.05, 0.05, L.o({ w: 4, head: 9 }));
    // request rows: a name, then a timing bar further along (the waterfall)
    const boxes = DEV.bars.map(([x0, w], k) => { const y = DEV.rowY(k), t0 = tm.rl + 0.2 + k * 0.18 * f;
      WB.line(110, y + 14, 110 + 120 + (k % 3) * 30, y + 14, t0, 0.15, R.o({ w: 4, color: mu }));
      WB.rect(420 + x0, y + 2, w, 24, t0 + 0.1, 0.2, R.o({ w: 4 }));
      WB.fill(422 + x0, y + 4, w - 4, 20, t0 + 0.2, 0.3, 'var(--tint)', { opacity: 0.45, parent: R.g });
      return [420 + x0, y + 2, w, 24]; });
    return boxes;
  }

  // s06-s12: the human-scale ladder. Each row is its own layer (so a scene can dim one).
  const LADDER = {
    X: 760, L: 1000, Y: [240, 360, 480, 600, 720], H: 56,
    rows: [
      { name: 'memory', time: 'under 2 minutes', sec: 120 },
      { name: 'fast disk', time: 'about a day', sec: 86400 },
      { name: 'same data centre', time: 'about 6 days', sec: 518400 },
      { name: 'other continent', time: 'about 5 years', sec: 157.8e6 },
      { name: 'language model', time: 'a century or more', sec: 3.156e9 },
    ],
  };
  function ladderHead(t0, L, dur) {
    L.text('pretend one billionth of a second', 520, 60, t0, { align: 'center', size: 46, color: mu, dur });
    WB.arrow(890, 92, 1010, 92, t0 + (dur ? 0.1 : 1.4), 0.25, L.o({ w: 5, head: 16 }));
    L.text('takes one whole second', 1390, 60, t0 + (dur ? 0.15 : 1.6), { align: 'center', size: 46, dur });
  }
  // rows 0..n-1; times.rows[i] = when row i appears; times.timeAt[i] = when its time label is written.
  function ladder(n, times) {
    const rows = [], icon = [
      (cx, cy, t0, lo) => chip(cx, cy, 0.62, t0, lo()),
      (cx, cy, t0, lo) => disk(cx, cy, 0.75, t0, lo()),
      (cx, cy, t0, lo) => { DRAW.server(cx - 52, cy - 30, 42, 60, t0, lo({ w: 5 })); DRAW.server(cx + 6, cy - 30, 42, 60, t0 + 0.1, lo({ w: 5 })); },
      (cx, cy, t0, lo) => globe(cx, cy, 40, t0, lo()),
      (cx, cy, t0, lo) => robot(cx, cy + 8, 0.55, t0, lo()),
    ];
    for (let i = 0; i < n; i++) {
      const L = layer(), r = LADDER.rows[i], y = LADDER.Y[i], t0 = times.rows[i], d = times.fast && times.fast[i] ? 0.2 : undefined;
      icon[i](120, y + LADDER.H / 2, t0 - 0.2, L.o);
      L.text(r.name, 190, y - 8, t0, { size: 44, dur: d });
      L.text(r.time, 190, y + 44, (times.timeAt && times.timeAt[i]) || t0 + 0.3, { size: 38, color: mu, dur: d });
      WB.line(LADDER.X, y - 10, LADDER.X, y + LADDER.H + 10, t0, 0.15, L.o({ w: 4, color: mu }));
      const bar = liveBar(LADDER.X, y, LADDER.H, { parent: L.g, op: 0.3 });
      rows.push({ L, bar, t0, grow: times.grow ? times.grow[i] : 0.3 });
    }
    // scaleSec: seconds that fill the full bar length L (may change over time); bars under 10 px show as a stub
    function update(t, scaleSec) {
      rows.forEach((R, i) => {
        let w = LADDER.L * LADDER.rows[i].sec / scaleSec; w = Math.min(LADDER.L, Math.max(10, w));
        R.bar.set(w * MG.prog(t, R.t0 + 0.1, R.grow, 'outCubic'), t >= R.t0 + 0.1);
      });
    }
    return { rows, update };
  }
  // log-interpolated scale between two maxima
  const logLerp = (a, b, p) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * p);

  window.S = { DEV, devtools, PATH, pathRows, hopsBoard, lessonCard, LAND, tag, layer, win, chat, phone, program, robot, chip, disk, globe, hourglass, gear, stopwatch, bubble, magnifier, building,
    dot, along, liveBar, key, CS, csBoard, csLayers, clientKinds, PIPE, pipeParts, HOPS, LADDER, ladderHead, ladder, logLerp, mu };
})();
