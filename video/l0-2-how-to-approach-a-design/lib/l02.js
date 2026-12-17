// Lesson 0.2 shared drawings (project-local, not a kit file). Load after wb.js and draw.js.
// Keeps the visual threads identical across scenes: the five-step strip and the handbook chain.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const { prog } = MG;

  // A fadeable, movable layer: an SVG group plus the HTML labels written into it.
  function layer(parent) {
    const g = WB.group(); if (parent) parent.g.appendChild(g);
    const L = {
      g, els: [], kids: [], op: 1, eff: 1, parent,
      o: (e = {}) => ({ w: 6, parent: g, ...e }),
      text(s, x, y, t0, o = {}) { const el = WB.text(s, x, y, t0, o); L.els.push(el); el.style.transformOrigin = '0 0'; return el; },
      keep(el) { if (el) { L.els.push(el); el.style.transformOrigin = '0 0'; } return el; },
      apply() { L.eff = L.op * (L.parent ? L.parent.eff : 1); g.style.opacity = L.op; L.els.forEach((el) => (el.style.opacity = L.eff)); L.kids.forEach((k) => k.apply()); },
      set(v) { L.op = v; L.apply(); },
      // scale k about (cx, cy), then move by (dx, dy); labels follow (do not nest moved layers)
      xf(k = 1, cx = 960, cy = 540, dx = 0, dy = 0) {
        g.setAttribute('transform', `translate(${dx} ${dy}) translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`);
        L.els.forEach((el) => { const x = parseFloat(el.style.left), y = parseFloat(el.style.top);
          el.style.translate = `${((x - cx) * k + cx + dx - x).toFixed(1)}px ${((y - cy) * k + cy + dy - y).toFixed(1)}px`; el.style.scale = k.toFixed(4); });
      },
    };
    if (parent) parent.kids.push(L);
    return L;
  }

  // ---------- the five-step strip (top of the board) ----------
  const STEPS = ['1 requirements', '2 estimates', '3 high-level', '4 deep dive', '5 trade-offs'];
  const SW = 310, SH = 96, SY = 70, SX = (i) => 161 + i * 322;
  // t0: start; o.gap: seconds between boxes (0 = all at once); o.done: indices ticked at rest.
  function strip(t0, o = {}) {
    const gap = o.gap || 0;
    const boxes = STEPS.map((s, i) => {
      const L = layer(o.parent), x = SX(i), y = o.y || SY, ti = t0 + i * gap;
      WB.rect(x, y, SW, SH, ti, 0.45, L.o({ w: 5 }));
      const label = L.text(s, x + SW / 2 - 18, y + SH / 2 - 25, ti + 0.2, { align: 'center', size: 40, cps: 40 });
      return { L, x, y, w: SW, h: SH, i, label, cx: x + SW / 2, cy: y + SH / 2 };
    });
    (o.done || []).forEach((i) => tickBox(boxes[i], t0 - 1));
    (o.lit || []).forEach((i) => hl(boxes[i], t0 - 1, 0.18));
    return boxes;
  }
  // Dim every box but `cur` (cur = -1: none) from opacity `from` (number or array) to 1 / dimTo, starting at `at`.
  function focus(S, cur, t, at, from = 1, dimTo = 0.45) {
    const p = prog(t, at, 0.6, 'inOutCubic');
    S.forEach((b, i) => { const f = Array.isArray(from) ? from[i] : from, to = i === cur || cur === 'all' ? 1 : dimTo; b.L.set(f + (to - f) * p); });
  }
  const hl = (b, t0, op = 0.42) => WB.fill(b.x + 4, b.y + 4, b.w - 8, b.h - 8, t0, 0.5, 'var(--tint)', { opacity: op, parent: b.L.g });
  const tickBox = (b, t0, o = {}) => WB.poly([[b.x + b.w - 50, b.y + 50], [b.x + b.w - 38, b.y + 64], [b.x + b.w - 14, b.y + 30]], t0, 0.3, b.L.o({ w: 6, amp: 0.4, ...o }));

  // ---------- the handbook chain (scenes 12-18) ----------
  // t0: a number (all from t0, staggered by o.gap) or an object of start times per part.
  const ORDER = ['files', 'a1', 'job', 'a2', 'index', 'a3', 'service', 'a4', 'model', 'a5', 'chat'];
  function chain(t0, o = {}) {
    const gap = o.gap || 0, T = (k) => (typeof t0 === 'object' ? t0[k] : t0 + gap * ORDER.indexOf(k));
    const N = {}, mk = (k) => (N[k] = layer(o.parent));
    let L = mk('files'); DRAW.docs(130, 300, 130, 160, 3, T('files'), { parent: L.g, w: 5 });
    L.label = L.text('handbook', 215, 478, T('files') + 0.4, { align: 'center', size: 40 });
    L = mk('job'); L.label = L.keep(DRAW.box(450, 320, 300, 120, 'nightly job', T('job'), { parent: L.g }));
    L = mk('index'); L.label = L.keep(DRAW.db(1010, 318, 200, 110, T('index'), { parent: L.g, label: 'index' }));
    L = mk('service'); L.label = L.keep(DRAW.box(1290, 320, 320, 120, 'service', T('service'), { parent: L.g }));
    L = mk('model'); L.label = L.keep(DRAW.box(1270, 640, 360, 120, 'language model', T('model'), { parent: L.g, size: 40 }));
    L = mk('chat'); DRAW.laptop(830, 620, 220, 140, T('chat'), { parent: L.g, w: 6 });
    L.label = L.text('chat page', 940, 800, T('chat') + 0.5, { align: 'center', size: 40 });
    const ar = (k, x1, y1, x2, y2, back) => { const A = mk(k); DRAW.arrow(x1, y1, x2, y2, T(k), { parent: A.g });
      if (back) WB.arrow(x2, y2, back[0], back[1], T(k) + 0.3, 0.3, A.o({ w: 5, head: 20 })); };
    ar('a1', 306, 380, 440, 380); ar('a2', 760, 380, 896, 380); ar('a3', 1122, 380, 1280, 380);
    ar('a4', 1420, 450, 1420, 630, [1480, 450]);
    ar('a5', 1280, 446, 1072, 630, null);
    N.box = { files: [110, 260, 200, 270], job: [450, 320, 300, 120], index: [910, 290, 200, 220], service: [1290, 320, 320, 120],
      model: [1270, 640, 360, 120], chat: [800, 610, 280, 250] };
    return N;
  }

  // The chain as scene 12 leaves it (with its small extras), all at rest from t0.
  function chainRest(t0 = -3, o = {}) {
    const N = chain(t0, o); t0 += (o.gap || 0) * 11;
    [0, 1, 2, 3].forEach((k) => WB.rect(480 + k * 64, 470, 48, 34, t0, 0.15, { w: 4, parent: N.job.g }));
    N.job.sub = N.job.text('split + index', 600, 520, t0, { align: 'center', size: 40, color: 'var(--muted)' });
    [0, 1].forEach((k) => WB.rect(1150 + k * 56, 410, 44, 30, t0, 0.15, { w: 4, color: 'var(--accent)', parent: N.a3.g }));
    N.model.sub = N.model.text('writes the answer', 1450, 780, t0, { align: 'center', size: 40, color: 'var(--muted)' });
    return N;
  }

  // ---------- a generic first diagram (scenes 6-7) ----------
  // t0: number (staggered by o.gap in ORDER2) or object of times per part. Returns layers by name + path points.
  const ORDER2 = ['chat', 'service', 'search', 'index', 'model', 'ingest', 'docs', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6'];
  function generic(t0, o = {}) {
    const gap = o.gap || 0, T = (k) => (typeof t0 === 'object' ? t0[k] : t0 + gap * ORDER2.indexOf(k));
    const N = {}, mk = (k) => (N[k] = layer(o.parent));
    let L;
    L = mk('chat'); L.keep(DRAW.box(120, 300, 220, 100, 'chat', T('chat'), { parent: L.g }));
    L = mk('service'); L.keep(DRAW.box(480, 300, 240, 100, 'service', T('service'), { parent: L.g }));
    L = mk('search'); L.keep(DRAW.box(860, 300, 240, 100, 'search', T('search'), { parent: L.g }));
    L = mk('model'); L.keep(DRAW.box(480, 540, 240, 100, 'model', T('model'), { parent: L.g }));
    L = mk('index'); DRAW.db(1360, 300, 200, 90, T('index'), { parent: L.g }); L.text('index', 1530, 320, T('index') + 0.5, { size: 44 });
    L = mk('ingest'); L.keep(DRAW.box(1240, 610, 240, 100, 'ingest', T('ingest'), { parent: L.g }));
    L = mk('docs'); DRAW.docs(1600, 610, 100, 120, 3, T('docs'), { parent: L.g, w: 5 }); L.text('docs', 1680, 760, T('docs') + 0.5, { align: 'center', size: 40 });
    const ar = (k, x1, y1, x2, y2) => { const A = mk(k); DRAW.arrow(x1, y1, x2, y2, T(k), { parent: A.g }); };
    ar('b1', 345, 350, 472, 350); ar('b2', 725, 350, 852, 350); ar('b3', 1105, 350, 1252, 350);
    ar('b4', 600, 405, 600, 532); ar('b5', 1590, 660, 1488, 660); ar('b6', 1360, 604, 1360, 432);
    N.qpath = [[230, 350], [600, 350], [980, 350], [1360, 345], [980, 350], [600, 350], [600, 590], [600, 350], [230, 350]];
    N.dpath = [[1660, 680], [1360, 660], [1360, 345]];
    return N;
  }

  // ---------- small icons used in this lesson ----------
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  // Speech bubble with a tail ending at (tx, ty).
  function bubble(x, y, w, h, tx, ty, t0, o = {}) {
    const bx = Math.max(x + 30, Math.min(x + w - 90, tx - 30));
    WB.poly([[bx, y + h], [x, y + h], [x, y], [x + w, y], [x + w, y + h], [bx + 60, y + h], [tx, ty], [bx, y + h]], t0, 0.6, P(o, { amp: 1.4 }));
  }
  function lock(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 34 * s, cy - 10 * s, 68 * s, 56 * s, t0, 0.35, P(o));
    WB.path(`M${cx - 20 * s} ${cy - 10 * s} L${cx - 20 * s} ${cy - 30 * s} A${20 * s} ${20 * s} 0 0 1 ${cx + 20 * s} ${cy - 30 * s} L${cx + 20 * s} ${cy - 10 * s}`, t0 + 0.3, 0.3, P(o));
    WB.circle(cx, cy + 16 * s, 5 * s, t0 + 0.55, 0.15, P(o, { w: 4 }));
  }
  function refresh(cx, cy, r, t0, o = {}) {
    const a0 = -0.3, a1 = a0 + 5.0;
    const pts = [...Array(25)].map((_, k) => { const a = a0 + (a1 - a0) * k / 24; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.8), t0, 0.5, P(o));
    const [ex, ey] = pts[24], ta = a1 + Math.PI / 2, L = r * 0.45;
    WB.poly([[ex - L * Math.cos(ta - 0.6), ey - L * Math.sin(ta - 0.6)], [ex, ey], [ex - L * Math.cos(ta + 0.6), ey - L * Math.sin(ta + 0.6)]], t0 + 0.5, 0.15, P(o, { amp: 0.4 }));
  }
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    return WB.text('$', cx, cy - r * 0.62, t0 + 0.3, { align: 'center', size: Math.round(r * 1.1) });
  }
  function calendar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o)); WB.line(x, y + h * 0.28, x + w, y + h * 0.28, t0 + 0.3, 0.2, P(o, { w: 5 }));
    [0.3, 0.7].forEach((f, k) => WB.line(x + w * f, y - 12, x + w * f, y + 12, t0 + 0.4 + k * 0.08, 0.12, P(o, { w: 5 })));
  }
  function magnifier(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 4 }));
  }
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 46 * s], [cx + 52 * s, cy + 40 * s], [cx - 52 * s, cy + 40 * s]], t0, 0.45, P(o, { closed: true, amp: 1 }));
    return WB.text('!', cx, cy - 34 * s, t0 + 0.35, { align: 'center', size: Math.round(60 * s), color: o.color, dur: 0.15 });
  }
  function envelope(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.6, P(o, { w: o.w || 7 }));
    WB.poly([[x, y], [x + w / 2, y + h * 0.48], [x + w, y]], t0 + 0.5, 0.4, P(o, { amp: 1 }));
  }
  // An open book seen from above: two pages with lines.
  function book(cx, y, w, h, t0, o = {}) {
    const hw = w / 2;
    WB.poly([[cx, y + 12], [cx - hw * 0.5, y], [cx - hw, y + 10], [cx - hw, y + h], [cx - hw * 0.5, y + h - 10], [cx, y + h]], t0, 0.5, P(o, { amp: 1 }));
    WB.poly([[cx, y + 12], [cx + hw * 0.5, y], [cx + hw, y + 10], [cx + hw, y + h], [cx + hw * 0.5, y + h - 10], [cx, y + h]], t0 + 0.3, 0.5, P(o, { amp: 1 }));
    WB.line(cx, y + 12, cx, y + h, t0 + 0.6, 0.2, P(o, { w: 4 }));
    [0.3, 0.48, 0.66].forEach((f, k) => { WB.line(cx - hw * 0.8, y + h * f, cx - hw * 0.2, y + h * f - 4, t0 + 0.7 + k * 0.08, 0.15, P(o, { w: 4, color: 'var(--muted)' }));
      WB.line(cx + hw * 0.2, y + h * f - 4, cx + hw * 0.8, y + h * f, t0 + 0.75 + k * 0.08, 0.15, P(o, { w: 4, color: 'var(--muted)' })); });
  }
  // A stick person (DRAW.person, small), feet at y.
  const person = (x, y, s, t0, o = {}) => DRAW.person(x, y, t0, { s, ...o, w: o.w || 6 });

  // A dot that travels along a polyline: returns update(t, t0, dur).
  function dot(pts, o = {}) {
    const g = o.parent || WB.group(), c = document.createElementNS(NS, 'circle');
    c.setAttribute('r', o.r || 14); c.setAttribute('fill', o.color || 'var(--accent)'); g.appendChild(c);
    const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = seg.reduce((a, b) => a + b, 0);
    return (t, t0, dur, stopAt = 1) => {
      const p = Math.min(stopAt, prog(t, t0, dur, 'inOutSine'));
      c.style.visibility = t >= t0 && (o.stay || t <= t0 + dur + 0.25) ? 'visible' : 'hidden';
      let d = p * tot, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const f = seg[i] ? Math.min(1, d / seg[i]) : 0;
      c.setAttribute('cx', pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f); c.setAttribute('cy', pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f);
      return c;
    };
  }

  window.L2 = { layer, strip, focus, hl, tickBox, chain, chainRest, generic, STEPS, SX, SW, SH, SY, bubble, lock, refresh, coin, calendar, magnifier, warn, envelope, book, person, dot };
})();
