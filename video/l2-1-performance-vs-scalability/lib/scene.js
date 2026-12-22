// Project-only file for Lesson 2.1 (sync.sh never touches it). Part 1: the course pipeline strip, copied from
// l0-4-meet-the-case-our-knowledge-pipeline/lib/strip.js. Part 2: this lesson's drawings (bakery, machines, stopwatch).
(function () {
  const mu = 'var(--muted)';
  const BOX = { collect: [286, 200], clean: [512, 200], chunk: [738, 200], embed: [964, 200], retrieve: [1456, 200], answer: [1456, 420] };
  const BW = 180, BH = 100, IDX = { x: 1200, y: 160, w: 200, h: 180 }, PX = 1772, PY = 470;
  const SUP = { meta: 270, queue: 720, monitor: 1170, acl: 1620 };
  const RECT = { sources: { x: 70, y: 180, w: 160, h: 200 }, index: IDX, ask: { x: 1690, y: 285, w: 170, h: 240 },
    meta: { x: 120, y: 600, w: 300, h: 270 }, queue: { x: 570, y: 600, w: 300, h: 270 }, monitor: { x: 1020, y: 600, w: 300, h: 270 }, acl: { x: 1470, y: 600, w: 300, h: 270 } };
  Object.entries(BOX).forEach(([k, [x, y]]) => (RECT[k] = { x, y, w: BW, h: BH }));
  const LABEL = { collect: 'collect', clean: 'clean', chunk: 'chunk', embed: 'embed', retrieve: 'retrieve', answer: 'answer' };

  function make(at, opt = {}) {
    const parts = {};
    const sub = opt.sub !== false, SA = opt.subAt || {};
    const subText = (n, str, c, t) => { const a = SA[n]; return WB.text(str, c, 808, a ? a[0] : t, { align: 'center', size: 34, color: mu, dur: a ? a[1] : undefined }); };
    function part(name) {
      const g = WB.group(); const els = [];
      return (parts[name] = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }), k: (el) => (el && els.push(el), el) });
    }
    const arrow = (p, x1, y1, x2, y2, t, e = {}) => WB.arrow(x1, y1, x2, y2, t, 0.3, p.o({ w: 5, head: 16, ...e }));
    const draw = {
      docLabel(t, p) { p.k(WB.text('document path', 610, 62, t, { align: 'center', size: 48 }));
        WB.line(440, 130, 780, 130, t + 0.55, 0.4, p.o({ w: 5, color: mu })); },
      qLabel(t, p) { p.k(WB.text('question path', 1658, 62, t, { align: 'center', size: 48 }));
        WB.line(1490, 130, 1826, 130, t + 0.55, 0.4, p.o({ w: 5, color: mu })); },
      sources(t, p) { DRAW.docs(84, 214, 92, 112, 3, t, p.o({ w: 5 }));
        p.k(WB.text('sources', 150, 336, t + 0.5, { align: 'center', size: 40 })); },
      index(t, p) { WB.rect(IDX.x, IDX.y, IDX.w, IDX.h, t, 0.5, p.o({ w: 7 }));
        p.k(WB.text('index', IDX.x + IDX.w / 2, IDX.y + 14, t + 0.35, { align: 'center', size: 46 }));
        arrow(p, 1150, 250, 1194, 250, t + 0.2); },
      vec(t, p) { DRAW.db(1253, 248, 62, 54, t, p.o({ w: 5 })); DRAW.db(1347, 248, 62, 54, opt.vec2 != null ? opt.vec2 : t + 0.5, p.o({ w: 5 })); },
      ask(t, p) { DRAW.person(PX, PY, t, p.o({ s: 0.95, w: 6 }));
        arrow(p, 1722, 345, 1646, 268, t + 0.6);
        p.k(WB.text('people & tools', PX - 14, PY + 6, t + 0.7, { align: 'center', size: 34, color: mu })); },
      ret(t, p) { arrow(p, 1646, 470, 1722, 420, t); },
      meta(t, p) { const c = SUP.meta; DRAW.db(c, 628, 150, 84, t, p.o());
        p.k(WB.text('metadata store', c, 752, t + 0.5, { align: 'center', size: 42 }));
        if (sub) p.k(subText('meta', 'what · when · where', c, t + 0.9)); },
      queue(t, p) { const c = SUP.queue;
        [0, 1, 2, 3].forEach((k) => WB.rect(c - 150 + k * 66, 650, 52, 64, t + k * 0.12, 0.3, p.o({ w: 5 })));
        WB.arrow(c + 116, 682, c + 168, 682, t + 0.5, 0.25, p.o({ w: 5, head: 16 }));
        p.k(WB.text('job queue', c, 752, t + 0.5, { align: 'center', size: 42 }));
        if (sub) p.k(subText('queue', 'work waiting', c, t + 0.9)); },
      monitor(t, p) { const c = SUP.monitor; p.needle = DRAW.gauge(c, 728, 92, t, p.o());
        p.k(WB.text('monitoring', c, 752, t + 0.6, { align: 'center', size: 42 }));
        if (sub) p.k(subText('monitor', 'up? fast? good? cost?', c, t + 1.0)); },
      acl(t, p) { const c = SUP.acl;
        WB.path(`M${c - 36} 672 L${c - 36} 650 A36 36 0 0 1 ${c + 36} 650 L${c + 36} 672`, t, 0.4, p.o());
        WB.rect(c - 60, 672, 120, 76, t + 0.3, 0.4, p.o());
        WB.circle(c, 702, 9, t + 0.6, 0.2, p.o({ w: 5 })); WB.line(c, 711, c, 728, t + 0.7, 0.15, p.o({ w: 5 }));
        p.k(WB.text('access control', c, 752, t + 0.5, { align: 'center', size: 42 }));
        if (sub) p.k(subText('acl', 'who may see what', c, t + 0.9)); },
    };
    const into = { collect: [236, 250], clean: [472, 250], chunk: [698, 250], embed: [924, 250] };
    Object.keys(LABEL).forEach((k) => (draw[k] = (t, p) => {
      const [x, y] = BOX[k];
      p.k(DRAW.box(x, y, BW, BH, LABEL[k], t, p.o({ size: 42 })));
      if (into[k]) arrow(p, into[k][0], into[k][1], x - 6, y + 50, t - 0.2);
      if (k === 'retrieve') arrow(p, 1404, 250, x - 6, 250, t - 0.2);
      if (k === 'answer') arrow(p, 1546, 304, 1546, 414, t - 0.2);
    }));
    // fixed drawing order, so strokes do not depend on the order of `at`
    ['docLabel', 'qLabel', 'sources', 'collect', 'clean', 'chunk', 'embed', 'index', 'vec', 'retrieve', 'ask', 'answer', 'ret',
      'meta', 'queue', 'monitor', 'acl'].forEach((n, i) => { if (at[n] != null) { WB.seed(500 + i * 37); draw[n](at[n], part(n)); } });
    WB.seed(opt.seed || 9);
    const op = (names, f) => [].concat(names).forEach((n) => { const p = parts[n]; if (!p) return;
      p.g.style.opacity = f; p.els.forEach((el) => (el.style.opacity = f)); });
    // A light tint behind a part, revealed at t0 (the scene controls its opacity afterwards).
    const tint = (n, t0, o = {}) => { const r = RECT[n];
      return WB.fill(r.x + 4, r.y + 4, r.w - 8, r.h - 8, t0, 0.4, 'var(--tint)', { opacity: o.opacity || 0.3, parent: o.parent }); };
    return { parts, op, tint, rect: (n) => RECT[n] };
  }

  // Fade groups: an SVG group plus HTML labels that leave together at tOut (over 0.6 s).
  function phase(tOut, list) {
    const g = WB.group(), els = [];
    const P = { g, els, tOut, o: (e = {}) => ({ w: 6, parent: g, ...e }), k: (el) => (el && els.push(el), el) };
    if (list) list.push(P); return P;
  }
  function fade(t, list) { for (const P of list) { const f = 1 - MG.prog(t, P.tOut, 0.6, 'inOutCubic');
    P.g.style.opacity = f; P.els.forEach((el) => (el.style.opacity = f)); } }
  // Small icons used by several scenes. o.parent puts them in a group.
  const ICON = {
    browser(x, y, w, h, t, o = {}) { WB.rect(x, y, w, h, t, 0.45, { w: 6, ...o }); WB.line(x, y + 34, x + w, y + 34, t + 0.35, 0.2, { w: 5, ...o });
      [0, 1, 2].forEach((k) => WB.circle(x + 20 + k * 22, y + 17, 6, t + 0.45 + k * 0.05, 0.12, { w: 4, ...o })); },
    folder(cx, cy, t, o = {}) { WB.poly([[cx - 100, cy - 60], [cx - 40, cy - 60], [cx - 24, cy - 40], [cx + 100, cy - 40], [cx + 100, cy + 60], [cx - 100, cy + 60]], t, 0.6, { w: 6, closed: true, amp: 1.2, ...o }); },
    bubble(x, y, w, h, t, o = {}) { WB.poly([[x, y], [x + w, y], [x + w, y + h], [x + 60, y + h], [x + 24, y + h + 34], [x + 34, y + h], [x, y + h]], t, 0.6, { w: 6, closed: true, amp: 1.2, ...o }); },
    tag(x, y, w, h, t, o = {}) { WB.poly([[x, y + h / 2], [x + 32, y], [x + w, y], [x + w, y + h], [x + 32, y + h]], t, 0.45, { w: 5, closed: true, amp: 1, ...o });
      WB.circle(x + 30, y + h / 2, 7, t + 0.4, 0.15, { w: 4, ...o }); },
    lens(cx, cy, r, t, o = {}) { WB.circle(cx, cy, r, t, 0.4, { w: 7, ...o }); WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t + 0.35, 0.2, { w: 9, ...o }); },
    lock(cx, y, t, o = {}, s = 1) { const a = 30 * s, b = 50 * s, h = 64 * s;
      WB.path(`M${cx - a} ${y} L${cx - a} ${y - 16 * s} A${a} ${a} 0 0 1 ${cx + a} ${y - 16 * s} L${cx + a} ${y}`, t, 0.35, { w: 6, ...o });
      WB.rect(cx - b, y, 2 * b, h, t + 0.25, 0.35, { w: 6, ...o }); WB.circle(cx, y + h * 0.42, 7 * s, t + 0.55, 0.15, { w: 4, ...o }); },
    stopwatch(cx, cy, r, t, o = {}) { WB.circle(cx, cy, r, t, 0.4, { w: 6, ...o }); WB.line(cx, cy - r, cx, cy - r - 14, t + 0.3, 0.1, { w: 6, ...o });
      WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t + 0.35, 0.1, { w: 6, ...o }); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t + 0.45, 0.15, { w: 5, ...o }); },
  };
  // Every part, already drawn before the scene starts (for scenes that continue the previous drawing).
  const ALL = ['docLabel', 'qLabel', 'sources', 'collect', 'clean', 'chunk', 'embed', 'index', 'vec', 'retrieve', 'ask', 'answer', 'ret', 'meta', 'queue', 'monitor', 'acl'];
  const before = (names) => Object.fromEntries(names.map((n) => [n, -3]));
  window.STRIP = { make, ALL, before, RECT, phase, fade, ICON };
})();
(function () {
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)';

  // Groups that fade (or dim) together: SVG strokes and HTML labels alike (from Lesson 0.3's fader).
  // G = F.group(tOut, to, dur).then(t1, v, d); G.o() = stroke options in the group; G.text() = a label in it.
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }),
          k: (el) => (el && els.push(el), el), text: (s, x, y, t0, o) => G.k(WB.text(s, x, y, t0, o)),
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
  // A group the scene moves or scales: inside a parent group (o.parent) if given.
  function holder(parent) { const g = WB.group(); if (parent) parent.appendChild(g); return g; }
  const move = (g, x, y, s = 1, cx = 0, cy = 0) => g.setAttribute('transform', `translate(${(x + cx).toFixed(1)} ${(y + cy).toFixed(1)}) scale(${s.toFixed(4)}) translate(${-cx} ${-cy})`);

  // A stopwatch. Returns the hand group: rotate it about (cx, cy) to sweep the hand.
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    WB.line(cx, cy - r, cx, cy - r - 16, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 16, cy - r - 18, cx + 16, cy - r - 18, t0 + 0.35, 0.1, P(o));
    WB.line(cx + r * 0.72, cy - r * 0.72, cx + r * 0.86, cy - r * 0.86, t0 + 0.38, 0.1, P(o, { w: 5 }));
    const h = holder(o.parent);
    WB.line(cx, cy, cx, cy - r * 0.72, t0 + 0.45, 0.15, { w: 6, color: o.color, parent: h });
    WB.circle(cx, cy, 5, t0 + 0.5, 0.1, { w: 5, color: o.color, parent: h });
    return h;
  }
  const turn = (h, deg, cx, cy) => h.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);

  // A wrench: horizontal handle, open jaw on the right.
  function wrench(cx, cy, s, t0, o = {}) {
    const q = P(o, { w: o.w || 10 });
    WB.line(cx - 90 * s, cy, cx + 14 * s, cy, t0, 0.3, q);
    const hx = cx + 46 * s, r = 34 * s;
    const pts = [...Array(15)].map((_, k) => { const a = 0.8 + k * (2 * Math.PI - 1.6) / 14; return [hx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.8), t0 + 0.25, 0.35, q);
  }
  // Bakery: a shop front with a scalloped awning, a window and a door. Returns the door rect.
  function shop(x, y, w, h, t0, o = {}) {
    const aw = 70, n = 6, sw = (w + 40) / n;
    WB.rect(x, y + aw, w, h - aw, t0, 0.6, P(o, { w: 7 }));
    WB.line(x - 20, y, x + w + 20, y, t0 + 0.3, 0.3, P(o, { w: 7 }));
    WB.line(x - 20, y, x - 20, y + aw - 20, t0 + 0.4, 0.15, P(o)); WB.line(x + w + 20, y, x + w + 20, y + aw - 20, t0 + 0.45, 0.15, P(o));
    let d = `M${x - 20} ${y + aw - 20}`;
    for (let k = 0; k < n; k++) d += ` A${sw / 2} ${26} 0 0 0 ${(x - 20 + (k + 1) * sw).toFixed(1)} ${y + aw - 20}`;
    WB.path(d, t0 + 0.5, 0.5, P(o));
    for (let k = 1; k < n; k++) WB.line(x - 20 + k * sw, y, x - 20 + k * sw, y + aw - 20, t0 + 0.6 + k * 0.05, 0.1, P(o, { w: 4, color: mu }));
    const wx = x + 40, wy = y + aw + 60, ww = w * 0.38, wh = (h - aw) * 0.36;
    WB.rect(wx, wy, ww, wh, t0 + 0.8, 0.4, P(o));
    WB.line(wx + ww / 2, wy, wx + ww / 2, wy + wh, t0 + 1.1, 0.15, P(o, { w: 4 }));
    const door = { x: x + w * 0.58, y: y + h - (h - aw) * 0.62, w: w * 0.3, h: (h - aw) * 0.62 };
    WB.rect(door.x, door.y, door.w, door.h, t0 + 1.0, 0.4, P(o));
    return door;
  }
  // A chef's hat on a head whose top is at (cx, top): band plus a puffy crown.
  function hat(cx, top, s, t0, o = {}) {
    const bw = 30 * s, by = top - 4 * s;
    WB.rect(cx - bw, by - 16 * s, 2 * bw, 16 * s, t0, 0.2, P(o, { w: 5 }));
    WB.path(`M${cx - bw} ${by - 16 * s} A${18 * s} ${18 * s} 0 1 1 ${cx - 6 * s} ${by - 46 * s} A${20 * s} ${20 * s} 0 0 1 ${cx + 22 * s} ${by - 40 * s} A${16 * s} ${16 * s} 0 1 1 ${cx + bw} ${by - 16 * s}`, t0 + 0.15, 0.35, P(o, { w: 5 }));
  }
  function baker(x, y, t0, o = {}) { const s = o.s || 1; DRAW.person(x, y, t0, o); hat(x, y - 180 * s, s, t0 + 0.5, o); }
  // A loaf: a dome with three cuts.
  function loaf(cx, cy, s, t0, o = {}) {
    const w = 70 * s, h = 34 * s;
    WB.path(`M${cx - w} ${cy + h * 0.4} C${cx - w} ${cy - h * 1.4} ${cx + w} ${cy - h * 1.4} ${cx + w} ${cy + h * 0.4} Z`, t0, 0.4, P(o));
    [-0.4, 0, 0.4].forEach((f, k) => WB.line(cx + f * w - 10 * s, cy - h * 0.1, cx + f * w + 10 * s, cy - h * 0.6, t0 + 0.35 + k * 0.06, 0.1, P(o, { w: 4 })));
  }
  const dough = (cx, cy, s, t0, o = {}) => WB.circle(cx, cy, 60 * s, t0, 0.45, P(o, { ry: 36 * s, amp: 3 }));
  // An oven: box, door with a window, two knobs. Returns the door window rect.
  function oven(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    WB.line(x, y + h * 0.24, x + w, y + h * 0.24, t0 + 0.4, 0.15, P(o, { w: 5 }));
    [0.25, 0.45].forEach((f, k) => WB.circle(x + w * f, y + h * 0.12, Math.min(9, h * 0.05), t0 + 0.5 + k * 0.05, 0.12, P(o, { w: 4 })));
    const win = { x: x + w * 0.14, y: y + h * 0.36, w: w * 0.72, h: h * 0.48 };
    WB.rect(win.x, win.y, win.w, win.h, t0 + 0.55, 0.3, P(o, { w: 5 }));
    return win;
  }
  // A shelf with brackets.
  function shelf(x, y, w, t0, o = {}) {
    WB.line(x, y, x + w, y, t0, 0.3, P(o, { w: 7 }));
    [0.15, 0.85].forEach((f, k) => WB.poly([[x + w * f, y], [x + w * f, y + 30], [x + w * f + 24, y]], t0 + 0.2 + k * 0.05, 0.15, P(o, { w: 4, amp: 0.5 })));
  }
  // A row of small people (a queue or a crowd).
  function crowd(x0, feet, n, dx, s, t0, dt, o = {}) {
    for (let k = 0; k < n; k++) DRAW.person(x0 + k * dx, feet, t0 + k * dt, P(o, { s, w: o.w || 5 }));
  }
  // A stack of coins (ellipses).
  function coins(cx, y, n, t0, o = {}) {
    const s = o.s || 1;
    for (let k = 0; k < n; k++) {
      const yy = y - k * 24 * s;
      WB.path(WB.roughD([...Array(13)].map((_, i) => [cx - 46 * s + i * 92 * s / 12, yy + 16 * s * 0 + 13 * s * Math.sin(Math.PI * i / 12) + 12 * s]), 0.8), t0 + k * 0.15 + 0.1, 0.15, P(o, { w: 5 }));
      WB.line(cx - 46 * s, yy, cx - 46 * s, yy + 12 * s, t0 + k * 0.15 + 0.2, 0.06, P(o, { w: 5 }));
      WB.line(cx + 46 * s, yy, cx + 46 * s, yy + 12 * s, t0 + k * 0.15 + 0.2, 0.06, P(o, { w: 5 }));
      WB.circle(cx, yy, 46 * s, t0 + k * 0.15, 0.25, P(o, { ry: 13 * s, amp: 1, w: 5 })).setAttribute('fill', 'var(--ground)');
    }
  }
  // A warning triangle with "!" (the label is returned for fading).
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx - 60 * s, cy + 48 * s], [cx, cy - 56 * s], [cx + 60 * s, cy + 48 * s]], t0, 0.45, P(o, { closed: true, amp: 1, w: 7 }));
    return WB.text('!', cx, cy - 34 * s, t0 + 0.35, { align: 'center', size: Math.round(60 * s), color: o.color, dur: 0.15 });
  }
  // Machine parts for "scale up": a chip, a memory stick, a disk.
  function chip(cx, cy, r, t0, o = {}) {
    WB.rect(cx - r, cy - r, 2 * r, 2 * r, t0, 0.25, P(o, { w: 5 }));
    [-0.45, 0.45].forEach((f, k) => { const d = f * r, q = P(o, { w: 4 }), tt = t0 + 0.2 + k * 0.04;
      WB.line(cx + d, cy - r, cx + d, cy - r - 10, tt, 0.06, q); WB.line(cx + d, cy + r, cx + d, cy + r + 10, tt, 0.06, q);
      WB.line(cx - r, cy + d, cx - r - 10, cy + d, tt, 0.06, q); WB.line(cx + r, cy + d, cx + r + 10, cy + d, tt, 0.06, q); });
  }
  function stick(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.25, P(o, { w: 5 }));
    for (let k = 0; k < 3; k++) WB.rect(x + 10 + k * (w - 20) / 3, y + 10, (w - 20) / 3 - 10, h - 24, t0 + 0.15 + k * 0.05, 0.12, P(o, { w: 3 }));
  }
  const disk = (cx, y, w, t0, o = {}) => DRAW.db(cx, y, w, w * 0.5, t0, P(o, { w: 5 }));
  // A speech bubble (tail down-left). From Lesson 0.3.
  function bubble(x, y, w, h, t0, o = {}) { WB.poly([[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 40], [x + 40, y + h], [x, y + h]], t0, 0.6, P(o, { closed: true, amp: 1.2 })); }
  function bubbleR(x, y, w, h, t0, o = {}) { WB.poly([[x, y], [x + w, y], [x + w, y + h], [x + w - 40, y + h], [x + w - 30, y + h + 40], [x + w - 70, y + h], [x, y + h]], t0, 0.6, P(o, { closed: true, amp: 1.2 })); }
  // A tinted rect that fades (not wipes), for highlights; returns the element (set style.opacity yourself).
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  // A small square work item (a token), drawn into its own group so the scene can move it.
  function token(x, y, s, t0, o = {}) { const g = holder(o.parent); WB.rect(x - s / 2, y - s / 2, s, s, t0, 0.2, { w: 5, color: o.color, parent: g }); return g; }

  // A robot head: the language model (from Lesson 1.1).
  function robot(cx, cy, s, t0, o = {}) {
    const w = 120 * s, h = 96 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.45, P(o));
    WB.line(cx, cy - h / 2, cx, cy - h / 2 - 26 * s, t0 + 0.35, 0.15, P(o, { w: 5 }));
    WB.circle(cx, cy - h / 2 - 34 * s, 8 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    WB.circle(cx - 26 * s, cy - 8 * s, 11 * s, t0 + 0.5, 0.15, P(o, { w: 5 }));
    WB.circle(cx + 26 * s, cy - 8 * s, 11 * s, t0 + 0.55, 0.15, P(o, { w: 5 }));
    WB.line(cx - 24 * s, cy + 24 * s, cx + 24 * s, cy + 24 * s, t0 + 0.6, 0.15, P(o, { w: 5 }));
  }
  window.SC = { robot, fader, holder, move, stopwatch, turn, wrench, shop, hat, baker, loaf, dough, oven, shelf, crowd, coins, warn, chip, stick, disk, bubble, bubbleR, glow, token, mu };
})();
