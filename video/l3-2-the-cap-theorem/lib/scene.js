// Lesson 3.2 drawings shared by several shots (project file; sync.sh leaves it alone). Load after wb.js and draw.js.
// The lesson's one recurring picture is the "two buildings" board: replica A and replica B, each in its own
// building, joined by a network link that breaks. Every helper takes a start time and draws with WB, so the
// scenes stay functions of t. Groups (SVG strokes + HTML labels) fade together through SC.fader().
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // ---- fading groups: SVG group + HTML labels share one opacity
  function fader() {
    const list = [];
    return {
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
  // Move an SVG group and its HTML labels together.
  function shift(G, dx, dy) {
    G.g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
    G.els.forEach((el) => (el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`));
  }

  // ---- small drawings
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
  // A tinted rect that the scene fades (not wiped). Returns the element (opacity starts at 0).
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  // A small document; o.fresh tints it (the new version).
  function doc(x, y, t0, o = {}) {
    const w = o.dw || 56, h = o.dh || 70;
    if (o.fresh) WB.fill(x + 3, y + 3, w - 14, h - 6, t0 + 0.25, 0.3, 'var(--tint)', { opacity: 0.55, parent: o.parent });
    DRAW.doc(x, y, w, h, t0, { w: o.w || 5, lines: 2, parent: o.parent, color: o.color });
  }
  // Speech bubble with a tail pointing to (tx, ty).
  function bubble(x, y, w, h, tx, ty, t0, o = {}) {
    const bx = Math.max(x + 30, Math.min(x + w - 80, tx - 25));
    const pts = ty > y + h ? [[x, y], [x + w, y], [x + w, y + h], [bx + 50, y + h], [tx, ty], [bx, y + h], [x, y + h]]
      : [[x, y + h], [x, y], [bx, y], [tx, ty], [bx + 50, y], [x + w, y], [x + w, y + h]];
    WB.poly(pts, t0, o.dur || 0.6, P(o, { closed: true, amp: 1.2 }));
  }
  // Warning triangle with "!" (an error). Returns the label.
  function errorSign(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  // No-entry sign: circle with a bar.
  function noEntry(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(cx - r * 0.62, cy, cx + r * 0.62, cy, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  // Hourglass.
  function hourglass(cx, cy, s, t0, o = {}) {
    WB.line(cx - 34 * s, cy - 50 * s, cx + 34 * s, cy - 50 * s, t0, 0.15, P(o, { w: 7 }));
    WB.line(cx - 34 * s, cy + 50 * s, cx + 34 * s, cy + 50 * s, t0 + 0.1, 0.15, P(o, { w: 7 }));
    WB.poly([[cx - 26 * s, cy - 50 * s], [cx + 26 * s, cy + 50 * s], [cx - 26 * s, cy + 50 * s], [cx + 26 * s, cy - 50 * s]], t0 + 0.2, 0.5, P(o, { amp: 0.8, closed: true }));
  }
  // A spinner: an open arc inside its own group, so the scene can rotate it about (cx, cy).
  function spinner(cx, cy, r, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    const pts = [...Array(15)].map((_, k) => [cx + r * Math.cos(k * 0.36), cy + r * Math.sin(k * 0.36)]);
    WB.path(WB.roughD(pts, 0.6), t0, 0.4, { w: o.w || 8, parent: g, color: o.color });
    return g;
  }
  // Lightning bolt (the break).
  function bolt(cx, cy, s, t0, o = {}) {
    WB.poly([[cx + 14 * s, cy - 70 * s], [cx - 20 * s, cy - 4 * s], [cx + 16 * s, cy + 4 * s], [cx - 14 * s, cy + 70 * s]], t0, 0.35, P(o, { w: o.w || 8, amp: 0.6 }));
  }
  // Padlock.
  function lock(cx, y, s, t0, o = {}) {
    const a = 26 * s, b = 42 * s, h = 56 * s;
    WB.path(`M${cx - a} ${y} L${cx - a} ${y - 14 * s} A${a} ${a} 0 0 1 ${cx + a} ${y - 14 * s} L${cx + a} ${y}`, t0, 0.35, P(o));
    WB.rect(cx - b, y, 2 * b, h, t0 + 0.25, 0.35, P(o)); WB.circle(cx, y + h * 0.45, 6 * s, t0 + 0.55, 0.15, P(o, { w: 4 }));
  }
  // A letter in a circle (C, A, P). Returns the label.
  function letter(ch, cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.5, P(o, { w: o.w || 7, amp: 2 }));
    if (o.fill) WB.fill(cx - r * 0.7, cy - r * 0.7, r * 1.4, r * 1.4, t0 + 0.3, 0.4, 'var(--tint)', { opacity: o.fill, parent: o.parent, rx: r });
    const size = o.size || Math.round(r * 1.25);
    return WB.text(ch, cx, cy - size * 0.62, t0 + 0.25, { align: 'center', size, dur: 0.25, color: o.tcolor });
  }
  // A tag (label hung on a system): pointed left end with a hole. Returns the label.
  function tag(str, x, y, w, t0, o = {}) {
    const h = o.h || 84;
    WB.poly([[x, y + h / 2], [x + 36, y], [x + w, y], [x + w, y + h], [x + 36, y + h]], t0, 0.5, P(o, { closed: true, amp: 1 }));
    WB.circle(x + 34, y + h / 2, 8, t0 + 0.4, 0.15, P(o, { w: 4 }));
    if (o.fill) WB.fill(x + 50, y + 6, w - 56, h - 12, t0 + 0.4, 0.4, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    const size = o.size || 52;
    return WB.text(str, x + 20 + w / 2, y + h / 2 - size * 0.62, t0 + 0.3, { align: 'center', size });
  }
  // A small stick person (feet at y). s = scale.
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });

  // ---- the two-buildings board
  // Building A at x 140, building B at x 1220; replicas in each; link along y 490 between them.
  const B = { A: { x: 140, y: 230, w: 560, h: 590, rx: 470, px: 250, side: -1 }, B: { x: 1220, y: 230, w: 560, h: 590, rx: 1450, px: 1670, side: 1 } };
  const LINK = { x1: 555, x2: 1365, y: 490, gap: [918, 1002] };
  const DOCY = 408;   // top of a travelling document
  // at: { bldA, bldB, repA, repB, link, writer, reader, newA, oldB, cut, stuck } -> start times (omit to skip).
  // Returns parts { name: { g, els, o, k } } so a scene can fade or move each part.
  function board(at, opt = {}) {
    const parts = {}, sc = opt.scale || 1, labels = opt.labels !== false;
    const part = (n) => { const g = WB.group(); if (opt.parent) opt.parent.appendChild(g); const els = [];
      return (parts[n] = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }), k: (el) => (el && els.push(el), el) }); };
    const d = opt.d || 1;
    const bld = (b, name, t, p) => {
      WB.rect(b.x, b.y, b.w, b.h, t, 0.7 * d, p.o({ w: 7 }));
      WB.line(b.x - 24, b.y, b.x + b.w + 24, b.y, t + 0.4 * d, 0.3 * d, p.o({ w: 7 }));
      WB.rect(b.x + 40, b.y + 34, 64, 50, t + 0.5 * d, 0.3 * d, p.o({ w: 5, color: mu }));
      WB.rect(b.x + b.w - 104, b.y + 34, 64, 50, t + 0.55 * d, 0.3 * d, p.o({ w: 5, color: mu }));
      const dx = b.side < 0 ? b.x + 230 : b.x + b.w - 300;
      WB.poly([[dx, b.y + b.h], [dx, b.y + b.h - 110], [dx + 70, b.y + b.h - 110], [dx + 70, b.y + b.h]], t + 0.6 * d, 0.3 * d, p.o({ w: 5 }));
      if (labels) p.k(WB.text(name, b.x + b.w / 2, b.y - 84, t + 0.3 * d, { align: 'center', size: 46, dur: 0.5 * d }));
    };
    const rep = (b, name, t, p) => {
      DRAW.db(b.rx, 430, 170, 120, t, p.o());
      if (labels) p.k(WB.text(name, b.rx, 588, t + 0.5 * d, { align: 'center', size: 40, dur: 0.4 * d }));
    };
    const order = ['bldA', 'bldB', 'link', 'repA', 'repB', 'docA', 'writer', 'reader', 'newA', 'newLab', 'oldB', 'cut', 'stuck'];
    const draw = {
      bldA: (t, p) => bld(B.A, 'building A', t, p), bldB: (t, p) => bld(B.B, 'building B', t, p),
      repA: (t, p) => rep(B.A, 'replica A', t, p), repB: (t, p) => rep(B.B, 'replica B', t, p),
      link: (t, p) => WB.line(LINK.x1, LINK.y, LINK.x2, LINK.y, t, 0.7 * d, p.o({ w: 6 })),
      writer: (t, p) => { person(B.A.px, 740, t, p.o({ s: 0.85 })); if (labels) p.k(WB.text('writer', B.A.px, 750, t + 0.4, { align: 'center', size: 38, color: mu, dur: 0.4 * d })); },
      reader: (t, p) => { person(B.B.px, 740, t, p.o({ s: 0.85 })); if (labels) p.k(WB.text('reader', B.B.px, 750, t + 0.4, { align: 'center', size: 38, color: mu, dur: 0.4 * d })); },
      docA: (t, p) => doc(B.A.rx + 40, 316, t, p.o()),
      newA: (t, p) => doc(B.A.rx + 40, 316, t, p.o({ fresh: true })),
      newLab: (t, p) => { if (labels) p.k(WB.text('new', B.A.rx + 150, 326, t, { align: 'center', size: 40, dur: 0.3 })); },
      oldB: (t, p) => doc(B.B.rx + 40, 316, t, p.o()),
      // the broken link: a ground-coloured gap with jagged ends
      cut: (t, p) => { const [a, b] = LINK.gap, y = LINK.y;
        const gap = document.createElementNS(NS, 'rect');
        Object.entries({ x: a, y: y - 14, width: b - a, height: 28, fill: 'var(--ground)' }).forEach(([k, v]) => gap.setAttribute(k, v));
        p.g.appendChild(gap); p.gapEl = gap; p.gapAt = t;
        WB.poly([[a - 4, y - 16], [a + 8, y - 4], [a - 2, y + 6], [a + 6, y + 16]], t, 0.15, p.o({ w: 5, amp: 0.3 }));
        WB.poly([[b + 4, y - 16], [b - 8, y - 4], [b + 2, y + 6], [b - 6, y + 16]], t + 0.05, 0.15, p.o({ w: 5, amp: 0.3 })); },
      // the change that never arrived: the new document stopped at the gap
      stuck: (t, p) => doc(LINK.gap[0] - 74, DOCY, t, p.o({ fresh: true })),
    };
    order.forEach((n, i) => { if (at[n] != null) { WB.seed(300 + i * 41); draw[n](at[n], part(n)); } });
    WB.seed(opt.seed || 5);
    const op = (names, f) => [].concat(names).forEach((n) => { const p = parts[n]; if (!p) return; p.g.style.opacity = f; p.els.forEach((el) => (el.style.opacity = f)); });
    // the cut's gap is shown from its start time on
    const render = (t) => { if (parts.cut) parts.cut.gapEl.style.opacity = t >= parts.cut.gapAt ? 1 : 0; };
    return { parts, op, render, sc };
  }
  // Everything on the board, already drawn (for scenes that continue the previous drawing after a cut).
  const before = (names) => Object.fromEntries(names.map((n) => [n, -5]));

  // ---- the fork board (s05-s08): replica B on the left, two options in the middle, the reader on the right
  const FK = { rx: 300, p1: { x: 640, y: 130, w: 700, h: 320 }, p2: { x: 640, y: 530, w: 700, h: 320 }, px: 1660 };
  function fork(at, opt = {}) {
    const parts = {};
    const part = (n) => { const g = WB.group(); const els = [];
      return (parts[n] = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }), k: (el) => (el && els.push(el), el) }); };
    const draw = {
      rep: (t, p) => { DRAW.db(FK.rx, 420, 190, 130, t, p.o()); p.k(WB.text('replica B', FK.rx, 586, t + 0.4, { align: 'center', size: 42, dur: 0.4 }));
        WB.line(60, 490, 112, 490, t + 0.3, 0.2, p.o()); WB.line(156, 490, 205, 490, t + 0.4, 0.2, p.o());
        WB.poly([[108, 474], [120, 486], [110, 496], [118, 506]], t + 0.45, 0.12, p.o({ w: 5, amp: 0.3 }));
        WB.poly([[160, 474], [148, 486], [158, 496], [150, 506]], t + 0.5, 0.12, p.o({ w: 5, amp: 0.3 })); },
      reader: (t, p) => { person(FK.px, 640, t, p.o({ s: 1 })); p.k(WB.text('reader', FK.px, 650, t + 0.4, { align: 'center', size: 40, color: mu, dur: 0.4 }));
        bubble(FK.px - 10, 250, 150, 110, FK.px - 20, 430, t + 0.3, p.o({ w: 5 })); },
      rq: (t, p) => p.k(WB.text('?', FK.px + 65, 262, t, { align: 'center', size: 72, dur: 0.2 })),
      p1: (t, p) => { WB.rect(FK.p1.x, FK.p1.y, FK.p1.w, FK.p1.h, t, 0.6, p.o()); WB.arrow(405, 400, 630, 300, t + 0.1, 0.35, p.o({ w: 5, head: 20 }));
        WB.arrow(1350, 300, 1580, 410, t + 0.3, 0.35, p.o({ w: 5, head: 20 })); },
      p2: (t, p) => { WB.rect(FK.p2.x, FK.p2.y, FK.p2.w, FK.p2.h, t, 0.6, p.o()); WB.arrow(405, 520, 630, 680, t + 0.1, 0.35, p.o({ w: 5, head: 20 }));
        WB.arrow(1350, 680, 1580, 560, t + 0.3, 0.35, p.o({ w: 5, head: 20 })); },
      q1: (t, p) => p.k(WB.text('?', 990, 210, t, { align: 'center', size: 110, color: mu, dur: 0.2 })),
      q2: (t, p) => p.k(WB.text('?', 990, 610, t, { align: 'center', size: 110, color: mu, dur: 0.2 })),
    };
    ['rep', 'p1', 'p2', 'reader', 'rq', 'q1', 'q2'].forEach((n, i) => { if (at[n] != null) { WB.seed(600 + i * 29); draw[n](at[n], part(n)); } });
    WB.seed(opt.seed || 5);
    const op = (names, f) => [].concat(names).forEach((n) => { const p = parts[n]; if (!p) return; p.g.style.opacity = f; p.els.forEach((el) => (el.style.opacity = f)); });
    return { parts, op };
  }

  // ---- a balance: beam pivot at (cx, cy); the scene tilts it with set(angleDeg). Heavier side goes down.
  function balance(cx, cy, half, t0, lab, o = {}) {
    const beam = WB.group(), L = WB.group(), R = WB.group(), els = { L: [], R: [] };
    if (o.parent) [beam, L, R].forEach((g) => o.parent.appendChild(g));
    WB.seed(o.seed || 77);
    WB.poly([[cx - 64, cy + 150], [cx, cy + 4], [cx + 64, cy + 150]], t0, 0.4, { w: 7, parent: o.parent, closed: true, amp: 0.8 });
    WB.line(cx - half, cy, cx + half, cy, t0 + 0.3, 0.4, { w: 8, parent: beam, color: o.color });
    const pan = (x, g, t) => { WB.line(x, cy, x - 70, cy + 120, t, 0.2, { w: 4, parent: g }); WB.line(x, cy, x + 70, cy + 120, t + 0.05, 0.2, { w: 4, parent: g });
      WB.path(WB.roughD([...Array(9)].map((_, k) => [x - 90 + k * 22.5, cy + 120 + 34 * Math.sin(Math.PI * k / 8)]), 0.8), t + 0.15, 0.3, { w: 6, parent: g }); };
    pan(cx - half, L, t0 + 0.6); pan(cx + half, R, t0 + 0.7);
    if (lab) { els.L.push(WB.text(lab[0], cx - half, cy + 170, lab[2] != null ? lab[2] : t0 + 0.8, { align: 'center', size: 42 }));
      els.R.push(WB.text(lab[1], cx + half, cy + 170, lab[3] != null ? lab[3] : t0 + 0.9, { align: 'center', size: 42 })); }
    function set(a) {
      const r = (a * Math.PI) / 180, dy = Math.sin(r) * half, dx = half - Math.cos(r) * half;
      beam.setAttribute('transform', `rotate(${a.toFixed(2)} ${cx} ${cy})`);
      L.setAttribute('transform', `translate(${dx.toFixed(1)} ${(-dy).toFixed(1)})`); R.setAttribute('transform', `translate(${(-dx).toFixed(1)} ${dy.toFixed(1)})`);
      els.L.forEach((e) => (e.style.translate = `${dx.toFixed(1)}px ${(-dy).toFixed(1)}px`)); els.R.forEach((e) => (e.style.translate = `${(-dx).toFixed(1)}px ${dy.toFixed(1)}px`));
    }
    return { set, els: [...els.L, ...els.R] };
  }

  // ---- the five-machine board for C P / A P (s17, s18): a bigger group and a smaller group split by a partition
  const M5 = { big: [[300, 330], [560, 330], [430, 560]], small: [[1400, 330], [1660, 330]], cutX: 1000 };

  // ---- the two-zones board for the pipeline (s24-s27)
  const Z = { A: { x: 150, y: 330, w: 700, h: 500, cx: 500 }, B: { x: 1070, y: 330, w: 700, h: 500, cx: 1420 }, y: 560, gap: [920, 1000] };
  function zones(at, opt = {}) {
    const parts = {};
    const part = (n) => { const g = WB.group(); const els = [];
      return (parts[n] = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }), k: (el) => (el && els.push(el), el) }); };
    const d = opt.d || 1;
    const zone = (z, t, p) => { dashRect(z.x, z.y, z.w, z.h, t, 0.8 * d, p.o({ w: 4, color: mu, dash: 20, gap: 14 }));
      p.k(WB.text('zone', z.x + 70, z.y + 14, t + 0.3, { align: 'center', size: 40, color: mu, dur: 0.3 * d })); };
    const idx = (z, t, p) => { DRAW.db(z.cx, 500, 180, 110, t, p.o()); p.k(WB.text('index', z.cx, 650, t + 0.4 * d, { align: 'center', size: 42, dur: 0.3 * d })); };
    const draw = {
      zA: (t, p) => zone(Z.A, t, p), zB: (t, p) => zone(Z.B, t, p), iA: (t, p) => idx(Z.A, t, p), iB: (t, p) => idx(Z.B, t, p),
      link: (t, p) => WB.line(Z.A.cx + 92, Z.y, Z.B.cx - 92, Z.y, t, 0.6 * d, p.o()),
      cut: (t, p) => { const [a, b] = Z.gap, y = Z.y;
        const gap = document.createElementNS(NS, 'rect');
        Object.entries({ x: a, y: y - 14, width: b - a, height: 28, fill: 'var(--ground)' }).forEach(([k, v]) => gap.setAttribute(k, v));
        p.g.appendChild(gap); p.gapEl = gap; p.gapAt = t;
        WB.poly([[a - 4, y - 16], [a + 8, y - 4], [a - 2, y + 6], [a + 6, y + 16]], t, 0.15, p.o({ w: 5, amp: 0.3 }));
        WB.poly([[b + 4, y - 16], [b - 8, y - 4], [b + 2, y + 6], [b - 6, y + 16]], t + 0.05, 0.15, p.o({ w: 5, amp: 0.3 })); },
      clock: (t, p) => { DRAW.clock(960, 400, 56, t, p.o({ w: 6 })); p.k(WB.text('ten minutes', 960, 252, t + 0.3, { align: 'center', size: 40, dur: 0.4 * d })); },
    };
    ['zA', 'zB', 'link', 'iA', 'iB', 'cut', 'clock'].forEach((n, i) => { if (at[n] != null) { WB.seed(800 + i * 31); draw[n](at[n], part(n)); } });
    WB.seed(opt.seed || 5);
    const op = (names, f) => [].concat(names).forEach((n) => { const p = parts[n]; if (!p) return; p.g.style.opacity = f; p.els.forEach((el) => (el.style.opacity = f)); });
    const render = (t) => { if (parts.cut) parts.cut.gapEl.style.opacity = t >= parts.cut.gapAt ? 1 : 0; };
    return { parts, op, render };
  }


  // ---- the contents of the two option panels (s06-s08). G: a fader group. Returns { spin } (rotate it).
  function opt1(at, G) {
    WB.seed(651); const r = {};
    if (at.head != null) G.k(WB.text('option one', 990, 142, at.head, { align: 'center', size: 40, color: mu }));
    if (at.refuse != null) { noEntry(740, 290, 46, at.refuse, G.o()); G.k(WB.text('refuse', 740, 350, at.refuse + 0.2, { align: 'center', size: 38 })); }
    if (at.wait != null) { hourglass(905, 290, 0.9, at.wait, G.o()); G.k(WB.text('wait', 905, 350, at.wait + 0.2, { align: 'center', size: 38 })); }
    if (at.q1 != null) { bubble(70, 100, 500, 160, 300, 382, at.q1, G.o({ w: 5 }));
      G.k(WB.text("can't confirm the latest", 320, 120, at.q1 + 0.4, { align: 'center', size: 38 })); }
    if (at.q2 != null) G.k(WB.text('so: no answer', 320, 180, at.q2, { align: 'center', size: 38 }));
    if (at.error != null) { errorSign(1090, 285, 0.85, at.error, G.o()); G.k(WB.text('error', 1090, 350, at.error + 0.2, { align: 'center', size: 38 })); }
    if (at.spin != null) { r.spin = spinner(1250, 290, 40, at.spin, G.o()); G.k(WB.text('spinner', 1250, 350, at.spin + 0.2, { align: 'center', size: 38 })); }
    WB.seed(5); return r;
  }
  // D: a separate fader group for the travelling document (the scene moves it).
  function opt2(at, G, D) {
    WB.seed(661);
    if (at.head != null) G.k(WB.text('option two', 990, 542, at.head, { align: 'center', size: 40, color: mu }));
    if (at.doc != null) doc(700, 640, at.doc, (D || G).o({ dw: 70, dh: 88 }));
    if (at.old != null) G.k(WB.text('old version', 905, 654, at.old, { align: 'center', size: 40 }));
    if (at.tick != null) DRAW.tick(FK.px + 42, 312, at.tick, G.o({ w: 7 }));
    if (at.stale != null) G.k(WB.text('stale', 1232, 650, at.stale, { align: 'center', size: 46, cls: 'accent' }));
    if (at.clock != null) DRAW.clock(1232, 772, 42, at.clock, G.o({ w: 5 }));
    if (at.ring != null) WB.circle(1232, 680, 72, at.ring, 0.6, G.o({ ry: 42, w: 6, amp: 3 }));
    WB.seed(5);
  }

  // ---- a seesaw: pivot under (cx, cy); riders (letter circles) on both ends. set(a) tilts it (a > 0: right side down).
  function seesaw(at, G, o = {}) {
    WB.seed(o.seed || 721);
    const cx = 960, cy = 660, half = 400, pv = WB.group(), beam = WB.group(), L = WB.group(), R = WB.group();
    [pv, beam, L, R].forEach((g) => G.g.appendChild(g));
    const els = { L: [], R: [] };
    if (at.pivot != null) WB.poly([[cx - 64, cy + 120], [cx, cy + 4], [cx + 64, cy + 120]], at.pivot, 0.4, { w: 7, closed: true, amp: 0.8, parent: pv });
    if (at.beam != null) WB.line(cx - half - 40, cy, cx + half + 40, cy, at.beam, 0.5, { w: 8, parent: beam });
    if (at.C != null) els.L.push(letter('C', cx - half, cy - 78, 70, at.C, { parent: L, fill: 0.3 }));
    if (at.A != null) els.R.push(letter('A', cx + half, cy - 78, 70, at.A, { parent: R, fill: 0.3 }));
    if (at.wc != null) els.L.push(WB.text('consistency', cx - half, cy + 26, at.wc, { align: 'center', size: 40 }));
    if (at.wa != null) els.R.push(WB.text('availability', cx + half, cy + 26, at.wa, { align: 'center', size: 40 }));
    [...els.L, ...els.R].forEach((e) => G.k(e));
    WB.seed(5);
    let off = { L: [0, 0], R: [0, 0] };
    function set(a, move = {}) {
      const r = (a * Math.PI) / 180, dy = Math.sin(r) * half, dx = half - Math.cos(r) * half;
      beam.setAttribute('transform', `rotate(${a.toFixed(2)} ${cx} ${cy})`);
      const l = [dx + (move.L ? move.L[0] : 0), -dy + (move.L ? move.L[1] : 0)], rr = [-dx + (move.R ? move.R[0] : 0), dy + (move.R ? move.R[1] : 0)];
      L.setAttribute('transform', `translate(${l[0].toFixed(1)} ${l[1].toFixed(1)})`); R.setAttribute('transform', `translate(${rr[0].toFixed(1)} ${rr[1].toFixed(1)})`);
      els.L.forEach((e) => (e.style.translate = `${l[0].toFixed(1)}px ${l[1].toFixed(1)}px`)); els.R.forEach((e) => (e.style.translate = `${rr[0].toFixed(1)}px ${rr[1].toFixed(1)}px`));
    }
    return { set, beam, pivot: pv };
  }

  // A gap in a horizontal line from a to b at y (ground-coloured cover + jagged ends). Returns the cover; its
  // opacity is set by the scene (0 before the break, 1 after).
  function gapMark(a, b, y, t, o = {}) {
    const gap = document.createElementNS(NS, 'rect');
    Object.entries({ x: a, y: y - 14, width: b - a, height: 28, fill: 'var(--ground)' }).forEach(([k, v]) => gap.setAttribute(k, v));
    (o.parent || WB.group()).appendChild(gap); gap.style.opacity = 0;
    WB.poly([[a - 4, y - 16], [a + 8, y - 4], [a - 2, y + 6], [a + 6, y + 16]], t, 0.15, P(o, { w: 5, amp: 0.3 }));
    WB.poly([[b + 4, y - 16], [b - 8, y - 4], [b + 2, y + 6], [b - 6, y + 16]], t + 0.05, 0.15, P(o, { w: 5, amp: 0.3 }));
    return gap;
  }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, glow, doc, bubble, errorSign, noEntry, hourglass, spinner, bolt, lock, letter, tag, person,
    B, LINK, DOCY, board, before, FK, fork, opt1, opt2, seesaw, gapMark, balance, M5, Z, zones, mu };
})();
