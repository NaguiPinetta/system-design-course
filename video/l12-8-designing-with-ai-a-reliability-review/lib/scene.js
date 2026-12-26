// Project-only drawings for Lesson 10.9 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Part 1: Lesson 10.2's lib/scene.js (window.SC: ticket, queueBox, qsim, track, srv, topic, book ...).
// Part 2: Lesson 10.1's lib/scene10.js (window.S10: worker, stack, limitTag, magnifier, lock, fly ...).
// Part 3: Lesson 9.6's lib/scene.js renamed to window.S9 (bot, bubble, magnifier, padlock, warn, clipboard ...).
// Part 4: this lesson's own threads (window.L), at the end.
// Project-only drawings for Lesson 10.2 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Copied from Lesson 7.1's lib/scene.js (ticket, queue, fader...), plus the pub-sub board (PS, below):
// publisher on the left, topic in the middle, one subscription tube and one subscriber box per row (s05-s11, s18),
// the radio tower and listeners (s01-s03), and the priority lanes (s13-s19).
// --- Lesson 7.1 notes:
// Visual threads: the order rail of the kitchen (s01-s03) sits exactly where the queue box sits on every later
// board (x 600-1320, y 370-560), and the paper ticket clipped to the rail is the message token everywhere after.
// The queue board: producer on the left, queue in the middle, consumers (servers) stacked on the right (s04-s16).
// fader, shift, dashes, arc, glow, dot, place, bubble, warn, coin are copied from Lesson 4.1's lib/scene.js.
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
  function shift(G, dx, dy) {
    G.g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
    G.els.forEach((el) => (el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`));
  }

  // ---- dashes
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
  // A curved arrow (quadratic) from (x1,y1) to (x2,y2) bulging by `bend` (negative = up).
  function arc(x1, y1, x2, y2, bend, t0, dur, o = {}) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend;
    const el = WB.path(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, t0, dur, P(o, { w: o.w || 5 }));
    if (o.head !== false) {
      const a = Math.atan2(y2 - my, x2 - mx), L = o.hl || 18;
      WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { w: o.w || 5, amp: 0.4 }));
    }
    return el;
  }
  function arcAt(x1, y1, x2, y2, bend, p) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend, q = 1 - p;
    return [q * q * x1 + 2 * q * p * mx + p * p * x2, q * q * y1 + 2 * q * p * my + p * p * y2];
  }
  // A dashed quadratic curve with an arrow head.
  function dashArc(x1, y1, x2, y2, bend, t0, dur, o = {}) {
    const n = o.n || 16;
    for (let k = 0; k < n; k++) {
      const [ax, ay] = arcAt(x1, y1, x2, y2, bend, k / n), [bx, by] = arcAt(x1, y1, x2, y2, bend, (k + 0.6) / n);
      WB.line(ax, ay, bx, by, t0 + (dur * k) / n, Math.max(0.05, dur / n), P(o, { amp: 0.4 }));
    }
    const [ex, ey] = arcAt(x1, y1, x2, y2, bend, 0.97), a = Math.atan2(y2 - ey, x2 - ex), L = o.hl || 18;
    WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { amp: 0.4 }));
  }
  // A tinted rect the scene fades itself (opacity starts at 0).
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const place = (g, x, y, op = 1, s = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${s !== 1 ? ` scale(${s.toFixed(3)})` : ''}`); g.style.opacity = op; };

  // ---- the ticket: the paper order on the rail, and the message in the queue. Centre (0,0), 76 x 96.
  // o.label writes a short word on it (hand font, >= 36 px); o.color tints the outline; o.w/o.h resize it.
  function ticket(parent, o = {}) {
    const g = document.createElementNS(NS, 'g'), w = o.w || 86, h = o.h || 110, c = o.color || 'var(--ink)';
    const add = (tag, at) => { const e = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); g.appendChild(e); return e; };
    const card = add('path', { d: `M${-w / 2} ${-h / 2} L${w / 2} ${-h / 2} L${w / 2} ${h / 2 - 10} L${w / 2 - 12} ${h / 2} L${-w / 2 + 12} ${h / 2} L${-w / 2} ${h / 2 - 10} Z`,
      fill: 'var(--ground)', stroke: c, 'stroke-width': 5, 'stroke-linejoin': 'round' });
    if (o.fill) { const f = add('path', { d: card.getAttribute('d'), fill: 'var(--tint)', stroke: 'none' }); f.style.opacity = o.fill; }
    add('rect', { x: -14, y: -h / 2 - 9, width: 28, height: 14, rx: 3, fill: c });   // the clip
    if (o.label != null) {
      const tx = add('text', { x: 0, y: (o.ly || 14), 'text-anchor': 'middle', fill: c, 'font-size': o.size || 44, 'font-weight': 700 });
      tx.style.fontFamily = 'var(--hand)'; tx.textContent = o.label;
    } else {
      [-18, 6, 30].forEach((y, k) => add('line', { x1: -w * 0.3, x2: k === 2 ? w * 0.1 : w * 0.3, y1: y, y2: y, stroke: mu, 'stroke-width': 4, 'stroke-linecap': 'round' }));
    }
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // Keyframed placement: keys [[t, x, y, op, s?], ...]; eased between keys; held before the first and after the last.
  function track(g, keys, t, e = 'inOutCubic') {
    let k = keys.findIndex((q) => q[0] > t);
    let v;
    if (k === 0) v = keys[0]; else if (k < 0) v = keys[keys.length - 1];
    else { const a = keys[k - 1], b = keys[k], p = MG.prog(t, a[0], b[0] - a[0], e); v = a.map((x, i) => (i === 0 ? t : (x == null ? 1 : x) + ((b[i] == null ? 1 : b[i]) - (x == null ? 1 : x)) * p)); }
    place(g, v[1], v[2], v[3] == null ? 1 : v[3], v[4] == null ? 1 : v[4]);
  }

  // ---- the queue (and the kitchen rail in the same place)
  const Q = { x: 600, y: 370, w: 720, h: 190, cy: 465, pitch: 120, front: 1260 };
  const slotX = (i) => Q.front - i * Q.pitch;
  // The queue box: a tube with a light tint and small flow chevrons. o.label writes "queue" below it.
  function queueBox(t0, o = {}) {
    const x = o.x || Q.x, y = o.y || Q.y, w = o.w || Q.w, h = o.h || Q.h, d = o.d || 1;
    WB.line(x, y, x + w, y, t0, 0.45 * d, P(o, { w: o.w2 || 7 }));
    WB.line(x, y + h, x + w, y + h, t0 + 0.1 * d, 0.45 * d, P(o, { w: o.w2 || 7 }));
    WB.line(x + w, y, x + w, y + h, t0 + 0.4 * d, 0.2 * d, P(o, { w: 4, color: mu }));
    WB.line(x, y, x, y + h, t0 + 0.4 * d, 0.2 * d, P(o, { w: 4, color: mu }));
    if (o.fill !== false) WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.3 * d, 0.4 * d, 'var(--tint)', { opacity: o.fill || 0.12, parent: o.parent });
    if (o.label) return WB.text(o.label, x + w / 2, y + h + 12, t0 + 0.4 * d, { align: 'center', size: o.size || 44, color: o.lc, cls: o.cls });
  }
  // Positions in a FIFO queue. msgs: [{arr, leave}] in arrival order (leave in the same order; Infinity = stays).
  // Returns fn(i, t) -> {x, y, op, out} where out is true once the message has left (scene then moves it on).
  function qsim(msgs, o = {}) {
    const sx = o.slotX || slotX, entry = o.entry != null ? o.entry : Q.x - 40, cy = o.cy || Q.cy, dIn = o.dIn || 0.7;
    return (i, t) => {
      const m = msgs[i];
      if (t < m.arr) return { x: entry, y: cy, op: 0, out: false };
      if (t >= m.leave) return { x: sx(0), y: cy, op: 1, out: true };
      let ahead = 0;
      for (let j = 0; j < i; j++) if (msgs[j].arr <= m.arr && msgs[j].leave > m.arr) ahead++;
      let x = entry + (sx(ahead) - entry) * MG.prog(t, m.arr, dIn, 'inOutCubic');
      const step = sx(0) - sx(1);
      for (let j = 0; j < i; j++) if (msgs[j].leave > m.arr && msgs[j].leave < Infinity) x += step * MG.prog(t, msgs[j].leave, 0.45, 'inOutCubic');
      return { x, y: cy, op: Math.min(1, (t - m.arr) / 0.15 + 0.2), out: false };
    };
  }

  // ---- people and machines
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  // A server (consumer / worker), w x h at (x, y), with an optional label to its left or below.
  function srv(x, y, label, t0, o = {}) {
    const w = o.sw || 200, h = o.sh || 120;
    DRAW.server(x, y, w, h, t0, P(o));
    if (o.fill) WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.3, 0.4, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    if (label && o.side) { const el = WB.text(label, x + w + 20, y + h / 2 - 26, t0 + 0.4, { size: o.size || 40, color: o.lc, cls: o.cls }); return el; }
    if (label) return WB.text(label, x + w / 2, y + h + 10, t0 + 0.4, { align: 'center', size: o.size || 40, color: o.lc, cls: o.cls });
  }
  // A labelled box (producer, service).
  function box(x, y, w, h, label, t0, o = {}) { return DRAW.box(x, y, w, h, label, t0, P(o, { size: o.size || 44 })); }
  function bubble(x, y, w, h, t0, o = {}) {
    const pts = o.right ? [[x, y], [x + w, y], [x + w, y + h], [x + w - 40, y + h], [x + w - 30, y + h + 36], [x + w - 70, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 36], [x + 40, y + h], [x, y + h]];
    WB.poly(pts, t0, o.dur || 0.5, P(o, { closed: true, amp: 1.0 }));
  }
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    return WB.text('$', cx, cy - r * 0.78, t0 + 0.25, { align: 'center', size: Math.max(34, Math.round(r * 1.2)), dur: 0.15, color: o.color });
  }
  // A clock whose hand the scene turns: returns the hand group (rotate about cx, cy).
  function clock(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.7, t0 + 0.35, 0.2, { w: 5, parent: g, color: o.color });
    WB.circle(cx, cy, 4, t0 + 0.4, 0.1, P(o, { w: 5 }));
    return g;
  }
  const spin = (g, cx, cy, deg) => g.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);
  // A circular "again" arrow (restart / retry), centre (cx, cy), radius r.
  function again(cx, cy, r, t0, o = {}) {
    const a0 = -0.3, a1 = 4.9, pts = [...Array(25)].map((_, k) => { const a = a0 + (a1 - a0) * k / 24; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.8), t0, 0.5, P(o));
    const [ex, ey] = pts[24], a = a1 + Math.PI / 2, L = o.hl || 18;
    WB.poly([[ex - L * Math.cos(a - 0.5), ey - L * Math.sin(a - 0.5)], [ex, ey], [ex - L * Math.cos(a + 0.5), ey - L * Math.sin(a + 0.5)]], t0 + 0.5, 0.15, P(o, { amp: 0.4 }));
  }
  // A disk: small cylinder.
  function disk(cx, y, w, h, t0, o = {}) { DRAW.db(cx, y, w, h, t0, P(o)); }

  // ---- the kitchen (s01-s03): dining room on the left, rail in the middle, cooks and stove on the right.
  const K = { waiter: [470, 830], cooks: [[1400, 830], [1550, 830]], stove: [1640, 650, 210, 180], table: [90, 690, 220], rail: [600, 1320, 400], s: 1.15 };
  // Draws the kitchen. at: {rail, room, waiter, cooks, stove, labels}; o.d speeds strokes up. Returns {waiter: fader group}.
  function kitchen(F, at, o = {}) {
    const d = o.d || 1, G = o.G || F.group(Infinity), W = o.W || F.group(Infinity), R = o.R || G;
    const [rx0, rx1, ry] = K.rail;
    WB.line(rx0 - 20, ry, rx1 + 20, ry, at.rail, 0.6 * d, R.o({ w: 9 }));
    WB.line(rx0, ry - 70, rx0, ry, at.rail + 0.3 * d, 0.2 * d, R.o({ w: 6 }));
    WB.line(rx1, ry - 70, rx1, ry, at.rail + 0.35 * d, 0.2 * d, R.o({ w: 6 }));
    if (at.railLabel != null) (o.L || G).text('order rail', 960, ry - 92, at.railLabel, { align: 'center', size: 44, color: mu });
    // dining room: a table with two chairs
    const [tx, ty, tw] = K.table;
    WB.line(tx, ty, tx + tw, ty, at.room, 0.3 * d, G.o({ w: 7 }));
    WB.line(tx + 30, ty, tx + 30, ty + 120, at.room + 0.2 * d, 0.15 * d, G.o()); WB.line(tx + tw - 30, ty, tx + tw - 30, ty + 120, at.room + 0.25 * d, 0.15 * d, G.o());
    WB.poly([[tx - 50, ty + 20], [tx - 50, ty + 140], [tx - 10, ty + 140], [tx - 10, ty + 80]], at.room + 0.3 * d, 0.25 * d, G.o({ w: 5, amp: 0.6 }));
    G.text('dining room', 165, 560, at.room + 0.2 * d, { align: 'center', size: 40, color: mu });
    // kitchen: stove with burners and a pot
    const [sx, sy, sw, sh] = K.stove;
    WB.rect(sx, sy, sw, sh, at.stove, 0.4 * d, G.o({ w: 7 }));
    WB.circle(sx + sw / 2, sy + sh * 0.55, 34, at.stove + 0.3 * d, 0.2 * d, G.o({ w: 5 }));
    WB.poly([[sx + 40, sy - 70], [sx + 40, sy - 6], [sx + sw - 40, sy - 6], [sx + sw - 40, sy - 70]], at.stove + 0.4 * d, 0.3 * d, G.o({ w: 6, amp: 0.6 }));
    [sx + 70, sx + 100, sx + 130].forEach((x, k) => WB.poly([[x, sy - 90], [x - 8, sy - 110], [x + 4, sy - 130]], at.stove + 0.6 * d + k * 0.06, 0.15 * d, G.o({ w: 4, color: mu })));
    G.text('kitchen', 1760, 430, at.stove + 0.2 * d, { align: 'center', size: 40, color: mu });
    const s = K.s;
    K.cooks.forEach(([x, y], k) => { person(x, y, at.cooks + k * 0.25 * d, G.o({ s }));
      WB.rect(x - 28, y - 180 * s - 30, 56, 34, at.cooks + 0.4 * d + k * 0.25 * d, 0.2 * d, G.o({ w: 4, amp: 0.4 })); });   // chef hats
    G.text('cooks', 1475, 836, at.cooks + 0.4 * d, { align: 'center', size: 40 });
    const [wx, wy] = K.waiter;
    person(wx, wy, at.waiter, W.o({ s }));
    WB.line(wx + 36 * s, wy - 84 * s, wx + 100 * s, wy - 84 * s, at.waiter + 0.5 * d, 0.15 * d, W.o({ w: 5 }));   // a tray
    W.text('waiter', wx, wy + 6, at.waiter + 0.3 * d, { align: 'center', size: 40 });
    return { G, W };
  }
  // Rail slot centre of a hanging ticket.
  const railY = K.rail[2] + 66;

  // ---- the queue board (s04-s16): producer on the left, consumers on the right.
  const B = { px: 110, py: 390, pw: 280, ph: 150, cx: 1580, cw: 200, ch: 120, cys: [250, 410, 570, 730] };
  function producer(t0, o = {}) { return box(B.px, B.py, B.pw, B.ph, o.label || 'producer', t0, o); }

  // ================= Lesson 10.2 additions =================
  // ---- the pub-sub board
  const PS = { px: 90, py: 395, pw: 300, ph: 140, tx: 520, ty: 395, tw: 280, th: 140, cy: 465,
    qx: 1000, qw: 340, qh: 100, sx: 1430, sw: 400, sh: 110, rows: [215, 465, 715] };
  // The topic: a tinted box with a small broadcast mark (three arcs) on its right edge. Returns the label.
  function topic(t0, o = {}) {
    const x = o.x != null ? o.x : PS.tx, y = o.y != null ? o.y : PS.ty, w = o.w || PS.tw, h = o.h || PS.th, d = o.d || 1;
    WB.rect(x, y, w, h, t0, 0.5 * d, P(o, { w: 7 }));
    WB.fill(x + 5, y + 5, w - 10, h - 10, t0 + 0.3 * d, 0.4 * d, 'var(--tint)', { opacity: o.fill || 0.22, parent: o.parent });
    if (o.label === false) return null;
    return WB.text(o.label || 'topic', x + w / 2, y + h / 2 - (o.size || 48) * 0.62, t0 + 0.35 * d, { align: 'center', size: o.size || 48, color: o.lc, cls: o.cls });
  }
  // A subscription tube (a small queue) at row centre cy.
  function tube(cy, t0, o = {}) {
    const x = o.x != null ? o.x : PS.qx, w = o.w || PS.qw, h = o.h || PS.qh, d = o.d || 1;
    queueBox(t0, { x, y: cy - h / 2, w, h, d, parent: o.parent, fill: o.fill || 0.12, w2: 6, label: o.label, size: o.size, lc: o.lc });
  }
  // Fan arrows from the topic to each row's tube; returns nothing. rows: list of cy; t0s: start per row.
  function fan(rows, t0s, o = {}) {
    const x1 = (o.x1 != null ? o.x1 : PS.tx + PS.tw) + 10, y1 = o.y1 || PS.cy, x2 = (o.x2 != null ? o.x2 : PS.qx) - 14;
    rows.forEach((cy, k) => WB.arrow(x1, y1 + (cy - y1) * 0.12, x2, cy, t0s[k], o.dur || 0.35, P(o, { w: 5, head: 18 })));
  }
  // Ticket position in a tube: slot i counted from the tube's right (front) end.
  const tslot = (i, o = {}) => (o.x != null ? o.x : PS.qx) + (o.w || PS.qw) - 46 - i * (o.pitch || 72);
  const small = (parent, o = {}) => ticket(parent, { w: 50, h: 64, ...o });

  // ---- radio (s01-s03)
  // A radio mast: lattice tower with feet at (x, y), top at y - h. Returns the top point.
  function tower(x, y, h, t0, o = {}) {
    const d = o.d || 1, top = y - h, hw = h * 0.22;
    WB.poly([[x - hw, y], [x, top], [x + hw, y]], t0, 0.6 * d, P(o, { w: o.w || 7, amp: 0.8 }));
    [0.3, 0.55, 0.78].forEach((f, k) => { const yy = top + h * f, ww = hw * f;
      WB.line(x - ww, yy, x + ww, yy, t0 + (0.45 + k * 0.08) * d, 0.15 * d, P(o, { w: 5 })); });
    WB.poly([[x - hw * 0.3, top + h * 0.3], [x + hw * 0.55, top + h * 0.55], [x - hw * 0.78, top + h * 0.78], [x + hw, y]], t0 + 0.7 * d, 0.3 * d, P(o, { w: 4, amp: 0.5, color: mu }));
    WB.circle(x, top - 4, 12, t0 + 0.8 * d, 0.2 * d, P(o, { w: 6 }));
    return [x, top - 4];
  }
  // Broadcast arcs around (cx, cy), facing right (dir 1) or both ways; returns path elements for the scene to pulse.
  function waves(cx, cy, t0, o = {}) {
    const els = [], n = o.n || 3, r0 = o.r0 || 40, dr = o.dr || 36, span = o.span || 0.75;
    for (let k = 0; k < n; k++) { const r = r0 + k * dr;
      for (const side of (o.both ? [0, Math.PI] : [o.a || 0])) {
        const pts = [...Array(9)].map((_, i) => { const a = side - span + (2 * span * i) / 8; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
        els.push(WB.path(WB.roughD(pts, 0.6), t0 + k * 0.12, 0.25, P(o, { w: o.w || 5 })));
      } }
    return els;
  }
  // A small radio set: box, speaker grille circle, antenna. (x, y) top-left, s scale.
  function radio(x, y, s, t0, o = {}) {
    WB.rect(x, y, 90 * s, 60 * s, t0, 0.3, P(o, { w: 5 }));
    WB.circle(x + 30 * s, y + 30 * s, 16 * s, t0 + 0.2, 0.2, P(o, { w: 4 }));
    WB.line(x + 60 * s, y + 18 * s, x + 76 * s, y + 18 * s, t0 + 0.3, 0.1, P(o, { w: 4 }));
    WB.line(x + 60 * s, y + 36 * s, x + 76 * s, y + 36 * s, t0 + 0.32, 0.1, P(o, { w: 4 }));
    WB.line(x + 70 * s, y, x + 90 * s, y - 36 * s, t0 + 0.35, 0.15, P(o, { w: 4 }));
  }
  // A storm cloud with a lightning bolt (the weather warning).
  function storm(cx, cy, r, t0, o = {}) {
    DRAW.cloud(cx, cy, t0, P(o, { r }));
    WB.poly([[cx + 6 * r, cy + 30 * r], [cx - 10 * r, cy + 58 * r], [cx + 6 * r, cy + 58 * r], [cx - 8 * r, cy + 88 * r]], t0 + 0.45, 0.3, P(o, { w: o.w2 || 6, amp: 0.4, color: o.bolt || o.color }));
  }
  // A boat hull with a cabin, on two waves. (cx, y) = waterline centre.
  function boat(cx, y, s, t0, o = {}) {
    WB.poly([[cx - 80 * s, y - 30 * s], [cx + 80 * s, y - 30 * s], [cx + 55 * s, y + 10 * s], [cx - 55 * s, y + 10 * s]], t0, 0.4, P(o, { closed: true, amp: 0.8 }));
    WB.rect(cx - 30 * s, y - 72 * s, 60 * s, 42 * s, t0 + 0.3, 0.25, P(o, { w: 5 }));
    WB.line(cx + 40 * s, y - 30 * s, cx + 40 * s, y - 90 * s, t0 + 0.4, 0.15, P(o, { w: 5 }));
    WB.path(WB.roughD([...Array(13)].map((_, k) => [cx - 100 * s + k * 200 * s / 12, y + 24 * s + 8 * s * Math.sin(k * 1.6)]), 0.4), t0 + 0.5, 0.3, P(o, { w: 4, color: mu }));
  }
  // A school: house shape with a flag and a door.
  function school(cx, y, s, t0, o = {}) {
    WB.poly([[cx - 80 * s, y], [cx - 80 * s, y - 80 * s], [cx, y - 130 * s], [cx + 80 * s, y - 80 * s], [cx + 80 * s, y]], t0, 0.45, P(o, { closed: true, amp: 0.8 }));
    WB.rect(cx - 18 * s, y - 50 * s, 36 * s, 50 * s, t0 + 0.35, 0.2, P(o, { w: 5 }));
    WB.line(cx, y - 130 * s, cx, y - 180 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    WB.poly([[cx, y - 180 * s], [cx + 36 * s, y - 168 * s], [cx, y - 156 * s]], t0 + 0.55, 0.15, P(o, { w: 5, amp: 0.4 }));
  }
  // A field: three wheat stalks on a ground line.
  function wheat(cx, y, s, t0, o = {}) {
    WB.line(cx - 90 * s, y, cx + 90 * s, y, t0, 0.3, P(o, { w: 5, color: mu }));
    [-50, 0, 50].forEach((dx, k) => { const x = cx + dx * s, tk = t0 + 0.2 + k * 0.1;
      WB.line(x, y, x, y - 110 * s, tk, 0.2, P(o, { w: 5 }));
      [0, 1, 2].forEach((j) => { const yy = y - 70 * s - j * 18 * s;
        WB.line(x, yy, x - 16 * s, yy - 16 * s, tk + 0.15, 0.08, P(o, { w: 4 })); WB.line(x, yy, x + 16 * s, yy - 16 * s, tk + 0.18, 0.08, P(o, { w: 4 })); }); });
  }

  // ---- priority marks: a "!" flag drawn on a ticket corner is done in the scene; a lane label helper
  function lane(x, y, w, h, t0, o = {}) {
    queueBox(t0, { x, y, w, h, d: o.d || 1, parent: o.parent, fill: o.fill || 0.12, w2: 6 });
    if (o.label) return WB.text(o.label, o.lx != null ? o.lx : x - 24, y + h / 2 - (o.size || 44) * 0.62, t0 + 0.2, { size: o.size || 44, color: o.lc, cls: o.cls, align: o.align });
  }
  // A rule book: closed book with a ruler line on the cover.
  function book(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    WB.line(x + 16, y, x + 16, y + h, t0 + 0.3, 0.15, P(o, { w: 4 }));
    [0.3, 0.5].forEach((f, k) => WB.line(x + 34, y + h * f, x + w - 16, y + h * f, t0 + 0.4 + k * 0.08, 0.12, P(o, { w: 4, color: mu })));
  }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, dashArc, glow, dot, place, ticket, track, Q, slotX, queueBox, qsim,
    person, srv, box, bubble, warn, coin, clock, spin, again, disk, K, kitchen, railY, B, producer, mu, P,
    PS, topic, tube, fan, tslot, small, tower, waves, radio, storm, boat, school, wheat, lane, book };
})();
// Project-only drawings for Lesson 10.1 (not a kit file). Load after scene.js.
// Visual threads:
// - the valley (s01-s02, small again in s05): mountains, rain, a river, a dam and the lake behind it, a town;
// - the five-question strip at the top of every pattern scene (s07-s17), the current question tinted;
// - the board: sender on the left, queue in the middle, workers, a receiver box with a "limit" tag on the right.
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const el = (tag, at, parent) => { const e = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); (parent || WB.group()).appendChild(e); return e; };

  // ---- the five questions every pattern gets (s04 draws them big; later scenes keep this strip on top)
  const QS = ['problem', 'solution', 'when to use', 'when not', 'on a diagram'];
  const QX = (i) => 360 + i * 300;
  function strip(t0, active, o = {}) {
    WB.seed(1301);
    const g = WB.group(), els = [];
    QS.forEach((s, i) => {
      els.push(WB.text(s, QX(i), 66, t0 + i * 0.08, { align: 'center', size: 36, color: i === active ? 'var(--ink)' : mu, dur: 0.25 }));
      if (i < 4) WB.circle(QX(i) + 150, 90, 4, t0 + i * 0.08 + 0.1, 0.1, { w: 4, color: mu, parent: g });
    });
    let hi = null;
    if (active != null && active >= 0) {
      hi = WB.fill(QX(active) - 125, 60, 250, 64, o.hiAt == null ? t0 + 0.3 : o.hiAt, 0.4, 'var(--tint)', { opacity: 0.3, parent: g });
      WB.line(QX(active) - 100, 122, QX(active) + 100, 122, (o.hiAt == null ? t0 + 0.3 : o.hiAt) + 0.2, 0.3, { w: 5, parent: g });
    }
    WB.seed(o.seed || 7);
    return { g, els, hi };
  }

  // ---- the valley (s01, s02). at: { mount, river, dam, lake, town } start times; storms: [[on, off], ...];
  // dry: [on, off]; lakeAt: [start, dur] of the lake filling; flowAt: when the steady flow marks start.
  // o.d speeds strokes up (a cut redraw). Returns { update(t), parts }.
  const DAMX = 880, X0 = 560, X1 = 1860;
  const cy = (x) => 640 + 40 * Math.sin((x - 520) / 260);
  function valley(at, o = {}) {
    const d = o.d || 1, T = (k) => (at[k] == null ? Infinity : at[k]);
    WB.seed(901);
    const root = WB.group(), els = [];
    // river: tinted band + two edges rebuilt every frame (fixed wobble, so nothing jitters)
    const RG = el('g', {}, root);
    const band = el('path', { fill: 'var(--tint)', stroke: 'none' }, RG); band.style.opacity = 0.28;
    const eTop = el('path', { fill: 'none', stroke: 'var(--ink)', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, RG);
    const eBot = el('path', { fill: 'none', stroke: 'var(--ink)', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, RG);
    const N = 68, xs = [...Array(N + 1)].map((_, k) => X0 + (X1 - X0) * k / N), wob = xs.map((_, k) => [Math.sin(k * 2.7) * 2.2, Math.cos(k * 1.9) * 2.2]);
    // flow marks (steady river below the dam)
    const FG = el('g', {}, root);
    const marks = [...Array(7)].map(() => el('line', { stroke: mu, 'stroke-width': 5, 'stroke-linecap': 'round' }, FG));
    // rain
    const RN = el('g', {}, root), R = MG.rng(77);
    const drops = [...Array(28)].map(() => ({ x: 150 + R() * 520, ph: R() * 290, e: el('line', { stroke: mu, 'stroke-width': 4, 'stroke-linecap': 'round' }, RN) }));
    // mountains
    const mg = (e = {}) => P({ parent: root, w: 7 }, e);
    WB.poly([[60, 480], [220, 260], [320, 360], [470, 190], [660, 480]], T('mount'), 0.9 * d, mg({ amp: 2 }));
    // a stream from the mountains down to where the river starts
    WB.path(WB.roughD([[330, 400], [380, 450], [430, 500], [500, 560], [566, 604]], 1), T('river') - 0.3 * d, 0.4 * d, mg({ w: 5 }));
    // clouds (fade with the storms)
    const CL = el('g', {}, root);
    DRAW.cloud(260, 128, T('cloud'), { r: 1.7, w: 6, parent: CL });
    DRAW.cloud(560, 112, T('cloud') + 0.2, { r: 1.3, w: 6, parent: CL });
    // sun (dry weeks)
    const SN = el('g', {}, root);
    WB.circle(1220, 190, 48, T('sun'), 0.4, { w: 6, parent: SN });
    [...Array(8)].forEach((_, k) => { const a = k * Math.PI / 4; WB.line(1220 + 66 * Math.cos(a), 190 + 66 * Math.sin(a), 1220 + 96 * Math.cos(a), 190 + 96 * Math.sin(a), T('sun') + 0.3 + k * 0.04, 0.12, { w: 5, parent: SN }); });
    // dam (accent) across the river, opaque so the lake ends at it
    const DG = el('g', {}, root);
    const damPts = [[DAMX - 16, cy(DAMX) - 150], [DAMX + 16, cy(DAMX) - 150], [DAMX + 36, cy(DAMX) + 150], [DAMX - 36, cy(DAMX) + 150]];
    const damFill = el('path', { d: 'M' + damPts.map((p) => p.join(' ')).join(' L') + ' Z', fill: 'var(--ground)' }, DG);
    WB.poly(damPts, T('dam'), 0.6 * d, { w: 8, closed: true, amp: 1, color: 'var(--accent)', parent: DG });
    [0, 1, 2].forEach((k) => WB.line(DAMX - 14 - k * 6, cy(DAMX) - 90 + k * 80, DAMX + 14 + k * 6, cy(DAMX) - 90 + k * 80, T('dam') + 0.5 * d + k * 0.08, 0.15, { w: 4, color: 'var(--accent)', parent: DG }));
    // town: three houses
    const TG = el('g', {}, root);
    [[1540, 520, 90], [1660, 520, 110], [1790, 520, 90]].forEach(([x, y, w], k) => { const t = T('town') + k * 0.22 * d;
      WB.rect(x - w / 2, y - 80, w, 80, t, 0.3 * d, { w: 6, parent: TG });
      WB.poly([[x - w / 2 - 10, y - 80], [x, y - 80 - w * 0.5], [x + w / 2 + 10, y - 80]], t + 0.2 * d, 0.25 * d, { w: 6, amp: 0.8, parent: TG });
      WB.rect(x - 12, y - 40, 24, 40, t + 0.4 * d, 0.15, { w: 4, parent: TG }); });
    els.push(WB.text('town', 1660, 320, T('town') + 0.3 * d, { align: 'center', size: 44 }));
    WB.seed(o.seed || 7);
    const storms = o.storms || [], dry = o.dry || [Infinity, Infinity], lakeAt = o.lakeAt || [Infinity, 1], flowAt = o.flowAt == null ? Infinity : o.flowAt;
    const pulse = (t, on, off) => MG.prog(t, on, 0.8, 'inOutCubic') * (1 - MG.prog(t, off, 0.8, 'inOutCubic'));
    function update(t) {
      const flood = storms.length && storms[0][2] !== false ? pulse(t, storms[0][0] + 0.6, storms[0][1]) : 0;
      const dr = pulse(t, dry[0], dry[1]), lk = MG.prog(t, lakeAt[0], lakeAt[1], 'inOutCubic'), dam = T('dam') <= t;
      const hw = (x) => { let h = 26 + 44 * flood - 15 * dr;
        if (x < DAMX && lk > 0) h += 100 * lk * Math.sin(Math.PI / 2 * Math.max(0, (x - X0) / (DAMX - X0)));
        return h; };
      const top = xs.map((x, k) => [x + wob[k][0], cy(x) - hw(x) + wob[k][1]]), bot = xs.map((x, k) => [x - wob[k][1], cy(x) + hw(x) + wob[k][0]]);
      const pd = (pts) => 'M' + pts.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join(' L');
      eTop.setAttribute('d', pd(top)); eBot.setAttribute('d', pd(bot));
      band.setAttribute('d', pd(top) + ' L' + bot.slice().reverse().map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join(' L') + ' Z');
      const rv = MG.prog(t, T('river'), 1.3 * d, 'inOutCubic');
      RG.style.clipPath = `inset(0 ${(100 - 100 * rv).toFixed(2)}% 0 0)`;
      // rain
      let rain = 0; storms.forEach(([on, off]) => (rain = Math.max(rain, pulse(t, on, off))));
      RN.style.opacity = rain; CL.style.opacity = Math.max(rain, o.cloudKeep ? MG.prog(t, T('cloud'), 0.4) * o.cloudKeep : 0);
      drops.forEach((q) => { const y = 180 + ((t * 520 + q.ph) % 290); q.e.setAttribute('x1', q.x); q.e.setAttribute('x2', q.x - 6); q.e.setAttribute('y1', y.toFixed(1)); q.e.setAttribute('y2', (y + 26).toFixed(1)); });
      SN.style.opacity = dr;
      DG.style.opacity = 1; damFill.style.opacity = dam ? 1 : 0;
      // steady flow marks below the dam
      const fo = MG.prog(t, flowAt, 0.6);
      marks.forEach((m, k) => { const x = DAMX + 70 + ((t * 110 + k * 140) % 980), y = cy(x);
        m.setAttribute('x1', (x - 22).toFixed(1)); m.setAttribute('x2', (x + 22).toFixed(1)); m.setAttribute('y1', y.toFixed(1)); m.setAttribute('y2', y.toFixed(1));
        m.style.opacity = fo * Math.min(1, (x - DAMX - 70) / 80, (X1 - x) / 80); });
    }
    return { update, root, els, cy, DAMX };
  }

  // ---- small pictures
  // An hourglass (slow).
  function hourglass(cx, cy0, s, t0, o = {}) {
    WB.poly([[cx - 34 * s, cy0 - 50 * s], [cx + 34 * s, cy0 - 50 * s], [cx - 34 * s, cy0 + 50 * s], [cx + 34 * s, cy0 + 50 * s], [cx - 34 * s, cy0 - 50 * s]], t0, 0.6, P(o, { amp: 0.8 }));
    WB.line(cx - 14 * s, cy0 + 42 * s, cx + 14 * s, cy0 + 42 * s, t0 + 0.6, 0.15, P(o, { w: 7 }));
  }
  // A "limit" sign hanging on a box: a small plate with a word. Returns the label element.
  function limitTag(cx, y, label, t0, o = {}) {
    const w = o.tw || Math.max(150, label.length * 21 + 40);
    WB.rect(cx - w / 2, y, w, 60, t0, 0.35, P(o, { w: 5, color: o.color }));
    if (o.hang !== false) { WB.line(cx - w / 4, y + 60, cx - w / 4, y + 80, t0 + 0.3, 0.1, P(o, { w: 4 })); WB.line(cx + w / 4, y + 60, cx + w / 4, y + 80, t0 + 0.32, 0.1, P(o, { w: 4 })); }
    return WB.text(label, cx, y + 6, t0 + 0.2, { align: 'center', size: o.size || 38, color: o.color, dur: o.dur });
  }
  // Magnifier: returns a group the scene moves with SC.place (lens centre at 0,0).
  function magnifier(t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.circle(0, 0, o.r || 60, t0, 0.4, { w: 7, parent: g });
    WB.line((o.r || 60) * 0.72, (o.r || 60) * 0.72, (o.r || 60) * 1.6, (o.r || 60) * 1.6, t0 + 0.35, 0.2, { w: 11, parent: g });
    return g;
  }
  // A stack of identical boxes (the "x4" sign of competing consumers): n offset rects, back to front.
  function stack(x, y, w, h, n, t0, o = {}) {
    const g = o.parent;
    for (let k = n - 1; k >= 0; k--) {
      const xx = x + k * 18, yy = y - k * 18;
      const f = el('rect', { x: xx, y: yy, width: w, height: h, fill: 'var(--ground)' }, g || WB.group());
      f.style.opacity = 0; (o.fills || []).push([f, t0 + (n - 1 - k) * 0.15]);
      WB.rect(xx, yy, w, h, t0 + (n - 1 - k) * 0.15, 0.35, P(o));
    }
  }
  // A small worker: a server box with one slot and a light. (x, y) top-left.
  function worker(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o));
    WB.line(x + w * 0.18, y + h * 0.5, x + w * 0.58, y + h * 0.5, t0 + 0.3, 0.15, P(o, { w: 4 }));
    WB.circle(x + w * 0.78, y + h * 0.5, 6, t0 + 0.38, 0.12, P(o, { w: 4 }));
  }
  // A coin with a "$".
  const coin = (cx, cy0, r, t0, o = {}) => SC.coin(cx, cy0, r, t0, o);

  window.S10 = { strip, QS, QX, valley, hourglass, limitTag, magnifier, stack, worker, coin, el, mu, P };
})();
// Flight of a token group g from (x1,y1) to (x2,y2) starting at ts over dur, with an arc height h (negative = up).
// Before ts: hidden (or shown at the start when o.pre); after: held at the end (op), or faded if o.fadeAt.
(function () {
  function fly(g, t, ts, x1, y1, x2, y2, dur, h = -60, o = {}) {
    if (t < ts) { SC.place(g, x1, y1, o.pre ? 1 : 0); return; }
    const p = MG.prog(t, ts, dur, o.ease || 'inOutCubic');
    const x = x1 + (x2 - x1) * p, y = y1 + (y2 - y1) * p + h * Math.sin(Math.PI * p);
    let op = Math.min(1, (t - ts) / 0.12 + (o.pre ? 1 : 0));
    if (o.fadeAt != null) op *= 1 - MG.prog(t, o.fadeAt, o.fadeDur || 0.3);
    SC.place(g, x, y, op);
  }
  window.S10.fly = fly;
})();
// A small padlock (from Lesson 0.3's L3.lock): body top-left at (x - 30s, y).
window.S10.lock = function (x, y, s, t0, o = {}) {
  WB.rect(x - 30 * s, y, 60 * s, 46 * s, t0, 0.3, { w: 6, ...o });
  WB.path(`M${x - 18 * s} ${y} L${x - 18 * s} ${y - 16 * s} A${18 * s} ${18 * s} 0 0 1 ${x + 18 * s} ${y - 16 * s} L${x + 18 * s} ${y}`, t0 + 0.25, 0.3, { w: 6, ...o });
};
// A question token: a small circle with "?" (SVG, so SC.place can move it). Hidden until placed.
window.S10.qtoken = function (parent, o = {}) {
  const NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g'), r = o.r || 26;
  const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', r); c.setAttribute('fill', 'var(--ground)'); c.setAttribute('stroke', o.color || 'var(--ink)'); c.setAttribute('stroke-width', 5); g.appendChild(c);
  const tx = document.createElementNS(NS, 'text'); tx.setAttribute('x', 0); tx.setAttribute('y', r * 0.5); tx.setAttribute('text-anchor', 'middle'); tx.setAttribute('font-size', r * 1.5); tx.setAttribute('font-weight', 700);
  tx.setAttribute('fill', o.color || 'var(--ink)'); tx.style.fontFamily = 'var(--hand)'; tx.textContent = '?'; g.appendChild(tx);
  g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
};
// Project-only drawings for Lesson 9.6 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the assistant (robot head, s01, s03-s06, s17, s18); the pager that wakes the on-call person
// (s05, s07, s08, s10, s16, s17); the seven plan sections health ... cost (s05, s14, s18); the reply's alert list
// (s07-s08, cut) and the small reply page at top left with the flaw's row tinted (s09-s12); the plan checklist
// clipboard on the left (s13-s16, cut transitions, lines written as they are read).
// fader ... padlock are copied from Lesson 8.6's lib/scene.js (from 7.7, 6.6, 4.1, 3.4 and 1.6).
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
  function shift(G, dx, dy) {
    G.g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
    G.els.forEach((el) => (el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`));
  }

  // ---- dashes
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
  // A curved arrow (quadratic) from (x1,y1) to (x2,y2) bulging by `bend` (negative = up). Returns the path.
  function arc(x1, y1, x2, y2, bend, t0, dur, o = {}) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend;
    const el = WB.path(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, t0, dur, P(o, { w: o.w || 5 }));
    if (o.head !== false) {
      const a = Math.atan2(y2 - my, x2 - mx), L = o.hl || 18;
      WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { w: o.w || 5, amp: 0.4 }));
    }
    return el;
  }
  function arcAt(x1, y1, x2, y2, bend, p) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend, q = 1 - p;
    return [q * q * x1 + 2 * q * p * mx + p * p * x2, q * q * y1 + 2 * q * p * my + p * p * y2];
  }
  // A tinted rect the scene fades itself (opacity starts at 0).
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  // A small moving envelope (a message) the scene places with translate. Returns the group.
  function envTok(parent, s = 1, color = 'var(--ink)') {
    const g = document.createElementNS(NS, 'g');
    const r = document.createElementNS(NS, 'rect');
    Object.entries({ x: -26 * s, y: -18 * s, width: 52 * s, height: 36 * s, rx: 3, fill: 'var(--ground)', stroke: color, 'stroke-width': 4 }).forEach(([k, v]) => r.setAttribute(k, v));
    const f = document.createElementNS(NS, 'path'); f.setAttribute('d', `M${-26 * s} ${-18 * s} L0 ${4 * s} L${26 * s} ${-18 * s}`);
    f.setAttribute('fill', 'none'); f.setAttribute('stroke', color); f.setAttribute('stroke-width', 4); f.setAttribute('stroke-linejoin', 'round');
    g.appendChild(r); g.appendChild(f); g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  const place = (g, x, y, op = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); g.style.opacity = op; };
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  // ---- small pictures
  // The assistant: a robot head centred at (cx, cy), s scale (1 = 120 px wide).
  function bot(cx, cy, s, t0, o = {}) {
    const w = 120 * s, h = 96 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.45, P(o, { amp: 1 }));
    WB.line(cx, cy - h / 2, cx, cy - h / 2 - 26 * s, t0 + 0.35, 0.15, P(o, { w: 5 }));
    WB.circle(cx, cy - h / 2 - 34 * s, 8 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    [-1, 1].forEach((k) => WB.circle(cx + k * 26 * s, cy - 8 * s, 9 * s, t0 + 0.5, 0.15, P(o, { w: 5 })));
    WB.path(`M${cx - 24 * s} ${cy + 22 * s} Q${cx} ${cy + 36 * s} ${cx + 24 * s} ${cy + 22 * s}`, t0 + 0.6, 0.2, P(o, { w: 5 }));
  }
  function keyIcon(x, y, r, t0, o = {}) {
    const L = o.L || r * 4;
    WB.circle(x, y, r, t0, 0.35, P(o));
    WB.circle(x, y, r * 0.35, t0 + 0.25, 0.15, P(o, { w: 4 }));
    WB.line(x + r, y, x + r + L, y, t0 + 0.3, 0.25, P(o));
    WB.poly([[x + r + L * 0.62, y], [x + r + L * 0.62, y + r * 0.7]], t0 + 0.5, 0.1, P(o));
    WB.poly([[x + r + L * 0.88, y], [x + r + L * 0.88, y + r * 0.9]], t0 + 0.55, 0.1, P(o));
  }
  function fingerprint(cx, cy, r, t0, o = {}) {
    const n = 4, v = o.var || 0;
    for (let k = 0; k < n; k++) { const rr = r * (0.25 + 0.75 * k / (n - 1)), g = 0.35 + 0.25 * ((k + v * 2) % 3) / 2;
      const a0 = Math.PI * (0.5 + g * 0.5 + 0.3 * v), a1 = a0 + Math.PI * (2 - g);
      const pts = [...Array(25)].map((_, i) => { const a = a0 + (a1 - a0) * i / 24; return [cx + rr * 0.78 * Math.cos(a), cy + rr * Math.sin(a)]; });
      WB.path(WB.roughD(pts, 0.5), t0 + k * 0.1, 0.3, P(o, { w: o.w || 5 })); }
  }
  function bubble(x, y, w, h, t0, o = {}) {
    const pts = o.left ? [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y + 90], [x - 40, y + 60], [x, y + 40]]
      : o.right ? [[x, y], [x + w, y], [x + w, y + h], [x + w - 40, y + h], [x + w - 30, y + h + 36], [x + w - 70, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 36], [x + 40, y + h], [x, y + h]];
    WB.poly(pts, t0, o.dur || 0.5, P(o, { closed: true, amp: 1.0 }));
  }
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  function hourglass(cx, cy, h, t0, o = {}) {
    const w = h * 0.62, d = o.d == null ? 1 : o.d;
    WB.line(cx - w - 8, cy - h, cx + w + 8, cy - h, t0, 0.2 * d, P(o));
    WB.line(cx - w - 8, cy + h, cx + w + 8, cy + h, t0 + 0.1 * d, 0.2 * d, P(o));
    WB.poly([[cx - w, cy - h], [cx - 6, cy - 4], [cx - 6, cy + 4], [cx - w, cy + h]], t0 + 0.2 * d, 0.35 * d, P(o, { amp: 0.8 }));
    WB.poly([[cx + w, cy - h], [cx + 6, cy - 4], [cx + 6, cy + 4], [cx + w, cy + h]], t0 + 0.25 * d, 0.35 * d, P(o, { amp: 0.8 }));
    const g = o.parent || WB.group();
    const top = document.createElementNS(NS, 'path'), bot = document.createElementNS(NS, 'path');
    [top, bot].forEach((p) => { p.setAttribute('fill', 'var(--tint)'); p.style.opacity = 0; g.insertBefore(p, g.firstChild); });
    const at0 = t0 + 0.5 * d;
    return (t, f) => {
      const show = MG.prog(t, at0, 0.3);
      const a = 1 - f, hh = (h - 10) * Math.sqrt(Math.max(0.001, a)), ww = (w - 10) * Math.sqrt(Math.max(0.001, a));
      top.setAttribute('d', `M${cx - ww} ${cy - hh} L${cx + ww} ${cy - hh} L${cx} ${cy - 6} Z`);
      const b = Math.max(0.001, f), bh = (h - 10) * (1 - Math.sqrt(1 - b * 0.999));
      bot.setAttribute('d', `M${cx - (w - 8)} ${cy + h - 6} L${cx + (w - 8)} ${cy + h - 6} L${cx + (w - 8) * (1 - bh / h)} ${cy + h - 6 - bh} L${cx - (w - 8) * (1 - bh / h)} ${cy + h - 6 - bh} Z`);
      top.style.opacity = 0.55 * show * (a > 0.01 ? 1 : 0); bot.style.opacity = 0.55 * show * (f > 0.01 ? 1 : 0);
    };
  }
  // A lightning bolt (a crash) centred at (cx, cy), s scale (1 = 110 px tall).
  function bolt(cx, cy, s, t0, o = {}) {
    const p = (x, y) => [cx + x * s, cy + y * s];
    WB.poly([p(12, -55), p(-26, 6), p(2, 6), p(-14, 55), p(28, -10), p(0, -10), p(12, -55)], t0, o.dur || 0.4, P(o, { closed: false, amp: 0.6, w: o.w || 6 }));
  }
  // An envelope (a message), top-left (x, y), w x h.
  // A padlock centred at (cx, cy), s scale (1 = 80 px wide). o.open lifts the shackle off one side.
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    if (o.open) WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 22 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 22 * s} L${cx + r} ${cy - h / 2 - 34 * s}`, t0, 0.4, P(o));
    else WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); WB.line(cx, cy + 3 * s, cx, cy + 16 * s, t0 + 0.7, 0.1, P(o, { w: 4 }));
  }

  // A short label in quotes. Returns the element.
  const quote = (s, x, y, t0, o = {}) => WB.text('“' + s + '”', x, y, t0, { size: o.size || 42, color: o.color || mu, align: o.align, cps: o.cps || 30 });
  // A pager (what wakes the on-call person), centre (cx, cy), s scale (1 = 96 px wide). o.buzz adds buzz lines.
  function pager(cx, cy, s, t0, o = {}) {
    const w = 96 * s, h = 64 * s, d = o.d == null ? 1 : o.d;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.3 * d, P(o, { w: o.w || 5, amp: 0.8 }));
    WB.rect(cx - w / 2 + 12 * s, cy - h / 2 + 12 * s, w * 0.55, h * 0.42, t0 + 0.2 * d, 0.2 * d, P(o, { w: 4, amp: 0.5 }));
    WB.circle(cx + w / 2 - 18 * s, cy + h / 2 - 18 * s, 6 * s, t0 + 0.3 * d, 0.1 * d, P(o, { w: 4 }));
    if (o.buzz) [-1, 1].forEach((k) => { const x = cx + k * (w / 2 + 12 * s);
      WB.line(x, cy - 16 * s, x + k * 10 * s, cy - 24 * s, t0 + 0.35 * d, 0.1, P(o, { w: 4 }));
      WB.line(x, cy + 16 * s, x + k * 10 * s, cy + 24 * s, t0 + 0.4 * d, 0.1, P(o, { w: 4 })); });
  }
  // A bell (an alert), centre (cx, cy), s scale (1 = 80 px tall).
  function bell(cx, cy, s, t0, o = {}) {
    const p = (dx, dy) => `${cx + dx * s} ${cy + dy * s}`;
    WB.path(`M${p(-34, 22)} Q${p(-26, 14)} ${p(-26, -6)} Q${p(-26, -36)} ${p(0, -38)} Q${p(26, -36)} ${p(26, -6)} Q${p(26, 14)} ${p(34, 22)} Z`, t0, 0.45, P(o, { w: o.w || 5 }));
    WB.circle(cx, cy + 32 * s, 7 * s, t0 + 0.4, 0.12, P(o, { w: 4 }));
    if (o.ring) [-1, 1].forEach((k) => WB.path(`M${p(k * 42, -24)} Q${p(k * 54, -6)} ${p(k * 44, 14)}`, t0 + 0.5, 0.15, P(o, { w: 4 })));
  }
  // A processor chip: square with pins.
  function chip(cx, cy, s, t0, o = {}) {
    const h = 34 * s;
    WB.rect(cx - h, cy - h, 2 * h, 2 * h, t0, 0.35, P(o, { amp: 0.8 }));
    WB.rect(cx - h * 0.45, cy - h * 0.45, h * 0.9, h * 0.9, t0 + 0.3, 0.2, P(o, { w: 4, amp: 0.4 }));
    [-0.5, 0, 0.5].forEach((f, k) => { const u = f * h;
      WB.line(cx + u, cy - h, cx + u, cy - h - 14 * s, t0 + 0.35 + k * 0.04, 0.08, P(o, { w: 4 }));
      WB.line(cx + u, cy + h, cx + u, cy + h + 14 * s, t0 + 0.4 + k * 0.04, 0.08, P(o, { w: 4 }));
      WB.line(cx - h, cy + u, cx - h - 14 * s, cy + u, t0 + 0.45 + k * 0.04, 0.08, P(o, { w: 4 }));
      WB.line(cx + h, cy + u, cx + h + 14 * s, cy + u, t0 + 0.5 + k * 0.04, 0.08, P(o, { w: 4 })); });
  }
  // A memory stick: long board with chips and a row of contacts.
  function ram(cx, cy, s, t0, o = {}) {
    const w = 130 * s, h = 54 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.35, P(o, { amp: 0.8 }));
    [0, 1, 2].forEach((k) => WB.rect(cx - w / 2 + 14 * s + k * 38 * s, cy - h / 2 + 10 * s, 26 * s, 22 * s, t0 + 0.3 + k * 0.06, 0.12, P(o, { w: 4, amp: 0.4 })));
    WB.line(cx - w / 2 + 10 * s, cy + h / 2 - 8 * s, cx + w / 2 - 10 * s, cy + h / 2 - 8 * s, t0 + 0.5, 0.15, P(o, { w: 4 }));
  }
  // A disk: platter (circle) with hub and arm.
  function disk(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o)); WB.circle(cx, cy, r * 0.22, t0 + 0.3, 0.12, P(o, { w: 4 }));
    WB.line(cx + r * 0.9, cy + r * 0.9, cx + r * 0.3, cy + r * 0.1, t0 + 0.4, 0.15, P(o, { w: 5 }));
  }
  // A die (a made-up number): square with five dots.
  function die(cx, cy, s, t0, o = {}) {
    const h = 36 * s; WB.rect(cx - h, cy - h, 2 * h, 2 * h, t0, 0.35, P(o, { amp: 0.8 }));
    [[-0.5, -0.5], [0.5, -0.5], [0, 0], [-0.5, 0.5], [0.5, 0.5]].forEach(([a, b], k) => WB.circle(cx + a * h, cy + b * h, 4 * s, t0 + 0.3 + k * 0.05, 0.08, P(o, { w: 6 })));
  }
  // A coin (money): two circles.
  function coin(cx, cy, r, t0, o = {}) { WB.circle(cx, cy, r, t0, 0.3, P(o)); WB.circle(cx, cy, r * 0.62, t0 + 0.25, 0.2, P(o, { w: 4 })); }
  // A calendar page: frame, top band, a grid of short dashes (days).
  function calendar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o)); WB.line(x, y + h * 0.26, x + w, y + h * 0.26, t0 + 0.3, 0.15, P(o, { w: 5 }));
    [0.3, 0.7].forEach((f, k) => WB.line(x + w * f, y - 12, x + w * f, y + 12, t0 + 0.35 + k * 0.05, 0.08, P(o, { w: 5 })));
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) WB.line(x + w * (0.12 + c * 0.21), y + h * (0.48 + r * 0.26), x + w * (0.22 + c * 0.21), y + h * (0.48 + r * 0.26), t0 + 0.4 + (r * 4 + c) * 0.03, 0.06, P(o, { w: 4, color: mu }));
  }
  // A crescent moon (night).
  function moon(cx, cy, r, t0, o = {}) { WB.path(`M${cx} ${cy - r} A${r} ${r} 0 1 0 ${cx} ${cy + r} A${r * 1.3} ${r * 1.3} 0 0 1 ${cx} ${cy - r}`, t0, 0.45, P(o, { w: o.w || 5 })); }
  // A thumb (up, or down with o.down): a fist and a thumb.
  function thumb(cx, cy, s, t0, o = {}) {
    const k = o.down ? -1 : 1, p = (dx, dy) => `${cx + dx * s} ${cy + k * dy * s}`;
    WB.path(`M${p(-30, -4)} L${p(-6, -4)} L${p(-2, -40)} Q${p(10, -44)} ${p(12, -30)} L${p(10, -4)} L${p(30, -4)} Q${p(38, -2)} ${p(34, 8)} L${p(28, 34)} Q${p(26, 40)} ${p(18, 40)} L${p(-30, 40)} Z`, t0, 0.5, P(o, { w: o.w || 5 }));
  }
  // A small line chart in a frame: pts are 0..1 pairs; returns nothing. o.spike tints nothing.
  function chart(x, y, w, h, pts, t0, o = {}) {
    WB.poly([[x, y], [x, y + h], [x + w, y + h]], t0, 0.35, P(o, { w: o.w || 5, amp: 0.6 }));
    WB.poly(pts.map(([a, b]) => [x + 10 + a * (w - 20), y + h - 8 - b * (h - 16)]), t0 + 0.3, o.dur || 0.6, P(o, { w: 5, amp: 0.4 }));
  }
  // A threshold line across a chart: dashed, with a label tag at its right end.
  // A shield (protection), centre (cx, cy), s scale (1 = 90 px tall). Copied from Lesson 8.6.
  function shield(cx, cy, s, t0, o = {}) {
    const p = (dx, dy) => `${cx + dx * s} ${cy + dy * s}`;
    WB.path(`M${p(0, -45)} Q${p(20, -32)} ${p(38, -34)} L${p(38, 0)} Q${p(36, 30)} ${p(0, 46)} Q${p(-36, 30)} ${p(-38, 0)} L${p(-38, -34)} Q${p(-20, -32)} ${p(0, -45)}`, t0, 0.5, P(o));
  }
  // A circular arrow (a loop), centre (cx, cy), radius r. Copied from Lesson 8.6.
  function loop(cx, cy, r, t0, o = {}) {
    const a0 = Math.PI * 0.85, a1 = Math.PI * 2.25, pts = [...Array(21)].map((_, k) => { const a = a0 + (a1 - a0) * k / 20; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.6), t0, o.dur || 0.4, P(o, { w: o.w || 5 }));
    const [x2, y2] = pts[20], [x1, y1] = pts[18], a = Math.atan2(y2 - y1, x2 - x1), L = 16;
    WB.poly([[x2 - L * Math.cos(a - 0.5), y2 - L * Math.sin(a - 0.5)], [x2, y2], [x2 - L * Math.cos(a + 0.5), y2 - L * Math.sin(a + 0.5)]], t0 + (o.dur || 0.4), 0.12, P(o, { w: o.w || 5, amp: 0.3 }));
  }
  // ---- the seven sections of the plan (s05, s14, s18): health ... cost.
  const SECT = ['health', 'performance', 'quality', 'freshness', 'security', 'usage', 'cost'];
  // Seven tiles in a row from x0, width W, top y, tile height h. t0: first tile; dt: gap between tiles.
  // Returns { els, cx(i) }.
  function sections(x0, W, y, t0, o = {}) {
    const n = 7, gap = o.gap || 14, tw = (W - gap * (n - 1)) / n, h = o.h || 80, dt = o.dt == null ? 0.15 : o.dt, els = [], sz = o.size || 34;
    const cx = (i) => x0 + i * (tw + gap) + tw / 2;
    SECT.forEach((s, i) => { const t = (Array.isArray(t0) ? t0[i] : t0 + i * dt);
      WB.rect(x0 + i * (tw + gap), y, tw, h, t, 0.3, P(o, { w: o.w || 5, amp: 0.8 }));
      els.push(WB.text(s, cx(i), y + h / 2 - sz * 0.62, t + 0.15, { align: 'center', size: sz, dur: 0.25, color: o.color })); });
    return { els, cx, tw };
  }

  // ---- the reply's alert list (s07, s08): page frame and rows.
  const RL = { x: 90, y: 110, w: 1740, h: 760, rx: 150, ry: (i) => 160 + i * 112, px: 1650 };
  // ---- the flaw being read (s09-s12): small reply page at top left with row k tinted, number + name at the top.
  const MR = { x: 80, y: 70, w: 92, h: 118, hx: 200, hy: 70 };
  function miniReply(k, t0, o = {}) {
    const m = MR;
    DRAW.doc(m.x, m.y, m.w, m.h, t0, P(o, { w: 5, lines: 0 }));
    for (let i = 0; i < 5; i++) { const yy = m.y + 32 + i * 17;
      if (i === k) WB.fill(m.x + 8, yy - 8, m.w - 20, 16, t0 + 0.3, 0.3, 'var(--tint)', { opacity: 0.6, parent: o.parent });
      WB.line(m.x + 14, yy, m.x + m.w - 22, yy, t0 + 0.25 + i * 0.04, 0.1, P(o, { w: 3, color: i === k ? 'var(--ink)' : mu })); }
  }
  function flaw(n, name, t0, o = {}) {
    const m = MR; miniReply(n - 1, t0 - 0.4, o);
    const c = WB.circle(m.hx + 34, m.hy + 44, 34, t0 - 0.2, 0.35, P(o, { w: 6 }));
    return [WB.text(String(n), m.hx + 34, m.hy + 10, t0, { align: 'center', size: 56, dur: 0.15 }),
      WB.text(name, m.hx + 92, m.hy + 6, t0 + 0.1, { size: 58, cps: 24 })];
  }

  // ---- the plan checklist clipboard (s13-s16): left side, seven lines.
  const CL = { x: 80, y: 130, w: 720, h: 740, rows: 7, y0: 236, dy: 94, bx: 120 };
  const CL_LABELS = ['all seven sections', 'quality measured', 'freshness end to end', 'cost per question', 'thresholds sourced', 'count the pages', 'owner, first step'];
  function clipboard(t0, done, o = {}) {
    const q = o.quick ? 0.4 : 1, c = CL, els = [];
    WB.rect(c.x, c.y, c.w, c.h, t0, 0.6 * q, { w: 7, parent: o.parent });
    WB.rect(c.x + c.w / 2 - 90, c.y - 26, 180, 52, t0 + 0.3 * q, 0.3 * q, { w: 6, parent: o.parent });
    for (let k = 0; k < c.rows; k++) { const y = c.y0 + k * c.dy;
      WB.rect(c.bx, y - 22, 44, 44, t0 + (0.4 + k * 0.08) * q, 0.2 * q, { w: 5, amp: 0.6, parent: o.parent });
      if (k < done) { els.push(WB.text(CL_LABELS[k], c.bx + 72, y - 26, t0 + 0.2 * q, { size: 42, color: mu, dur: 0.25 }));
        DRAW.tick(c.bx + 2, y - 2, t0 + (0.5 + k * 0.05) * q, { w: 6, color: mu, parent: o.parent }); }
      else if (!(o.skip || []).includes(k)) WB.line(c.bx + 72, y, c.bx + 72 + (k % 2 ? 300 : 380), y, t0 + (0.45 + k * 0.08) * q, 0.25 * q, { w: 4, color: mu, amp: 0.8, parent: o.parent }); }
    return els;
  }
  // Write checklist line k at t0 (tinted while it is read), tick it at tTick. Returns {hl, lab}.
  function clipLine(k, t0, tTick) {
    const c = CL, y = c.y0 + k * c.dy;
    const hl = WB.fill(c.x + 14, y - 40, c.w - 28, 80, t0 - 0.3, 0.4, 'var(--tint)', { opacity: 0.3 });
    const lab = WB.text(CL_LABELS[k], c.bx + 72, y - 26, t0, { size: 42 });
    if (tTick != null) DRAW.tick(c.bx + 2, y - 2, tTick, { w: 7 });
    return { hl, lab, k };
  }
  // Line tint off: from tOff (default: just before the scene ends).
  function lineOut(L, t, tOff) { L.hl.style.opacity = 0.3 * (1 - MG.prog(t, tOff, 0.5, 'inOutCubic')); }

  window.S9 = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, envTok, place, person, bot, keyIcon, bubble, warn, magnifier,
    hourglass, bolt, padlock, shield, loop, quote, pager, bell, chip, ram, disk, die, coin, calendar, moon, thumb, chart, SECT, sections, RL, MR, miniReply, flaw,
    CL, CL_LABELS, clipboard, clipLine, lineOut, mu, P };
})();

// ================= Lesson 10.9: this lesson's threads (window.L) =================
// - the assistant (S9.bot) in s02-s05, s12, s17;
// - the design board (s06-s08, s11): detector -> queue (tickets) -> four workers; files store under the queue
//   (messages carry the path); indexes under the workers. Same coordinates in every scene (B, below);
//   the bottom-left corner (x 80-440, y 330-860) is left free for each scene's own part (dashboard, model switch);
// - the reply page on the right (s05-s09): "already present" rows 0-3, "suggested" rows 4-6, ticked or struck;
// - the pattern catalog book (s04, s18); the checklist clipboard (s12-s16, cut transitions).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const B = { det: [90, 190, 200, 100], q: [350, 190, 280, 100], qcy: 240, slots: [590, 530, 470],
    wx: 740, wy: [150, 240, 330, 420], ww: 170, wh: 70, files: [560, 470, 170, 80], idx: [825, 640, 170, 80] };
  // The design board. F: an S9.fader(); t0: start; o.d: stroke-time factor (0.4 for a cut redraw); o.tOut: fade.
  // Returns { core, files, idx, tk: [ticket groups], update(t) }; groups are fader groups (fade with .then()).
  function board(F, t0, o = {}) {
    const d = o.d || 1, tOut = o.tOut == null ? Infinity : o.tOut;
    WB.seed(1009);
    const core = F.group(tOut), files = F.group(tOut), idx = F.group(tOut);
    const [dx, dy, dw, dh] = B.det;
    WB.rect(dx, dy, dw, dh, t0, 0.4 * d, core.o());
    core.text('detector', dx + dw / 2, dy + dh / 2 - 24, t0 + 0.2 * d, { align: 'center', size: 38, dur: 0.3 * d });
    WB.arrow(dx + dw + 6, B.qcy, B.q[0] - 8, B.qcy, t0 + 0.35 * d, 0.2 * d, core.o({ w: 5, head: 16 }));
    SC.queueBox(t0 + 0.4 * d, { x: B.q[0], y: B.q[1], w: B.q[2], h: B.q[3], d, parent: core.g, fill: 0.14, w2: 6 });
    core.text('queue', 420, B.q[1] + B.q[3] + 10, t0 + 0.6 * d, { align: 'center', size: 38, color: mu, dur: 0.3 * d });
    B.wy.forEach((y, k) => {
      S10.worker(B.wx, y, B.ww, B.wh, t0 + (0.6 + k * 0.12) * d, P(core.o(), { w: 5 }));
      WB.arrow(B.q[0] + B.q[2] + 8, B.qcy, B.wx - 8, y + B.wh / 2, t0 + (0.7 + k * 0.1) * d, 0.2 * d, core.o({ w: 4, head: 14, color: mu }));
    });
    core.text('workers', B.wx + B.ww + 16, 290, t0 + 1.0 * d, { size: 38, color: mu, dur: 0.3 * d });
    const [fx, fy, fw, fh] = B.files;
    S9.dashArrow(fx, B.q[1] + B.q[3] + 6, fx, fy - 22, t0 + 0.9 * d, 0.3 * d, files.o({ w: 4, color: mu, dash: 12, gap: 10, head: 14 }));
    DRAW.db(fx, fy, fw, fh, t0 + 1.0 * d, files.o({ w: 6 }));
    files.text('files', fx, fy + fh + 34, t0 + 1.2 * d, { align: 'center', size: 38, dur: 0.3 * d });
    const [ix, iy, iw, ih] = B.idx;
    WB.arrow(ix, B.wy[3] + B.wh + 8, ix, iy - 26, t0 + 1.1 * d, 0.25 * d, idx.o({ w: 5, head: 16 }));
    DRAW.db(ix, iy, iw, ih, t0 + 1.2 * d, idx.o({ w: 6 }));
    idx.text('indexes', ix, iy + ih + 34, t0 + 1.4 * d, { align: 'center', size: 38, dur: 0.3 * d });
    const tk = B.slots.map(() => SC.ticket(core.g, { w: 44, h: 56 }));
    WB.seed(o.seed || 7);
    const tIn = t0 + 0.7 * d;
    return { core, files, idx, tk, update(t, skip = []) {
      tk.forEach((g, k) => { if (!skip.includes(k)) SC.place(g, B.slots[k], B.qcy + 4, MG.prog(t, tIn + k * 0.1 * d, 0.2)); });
    } };
  }
  // ---- the reply page (right): page outline, two headers, rows.
  const R = { x: 1190, mx: 1150, px: 1110, py: 100, pw: 740, ph: 740, hy: [128, 508], ry: [204, 280, 356, 432, 584, 660, 736],
    names: ['competing consumers', 'claim check', 'pipes and filters', 'choreography', 'materialized view', 'event sourcing', 'CQRS'] };
  function page(F, t0, o = {}) {
    const d = o.d || 1, G = o.G || F.group(o.tOut == null ? Infinity : o.tOut), c = 44, { px: x, py: y, pw: w, ph: h } = R;
    WB.poly([[x, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x, y + h], [x, y]], t0, 0.5 * d, G.o({ w: 6 }));
    WB.poly([[x + w - c, y], [x + w - c, y + c], [x + w, y + c]], t0 + 0.4 * d, 0.15 * d, G.o({ w: 4 }));
    return G;
  }
  function head(G, k, t0, o = {}) {
    const el = G.text(k ? 'suggested' : 'already present', R.px + 30, R.hy[k], t0, { size: 46, color: mu, cps: o.cps || 22, dur: o.dur });
    WB.line(R.px + 30, R.hy[k] + 60, R.px + 30 + (k ? 200 : 330), R.hy[k] + 60, t0 + (o.dur || 0.6), 0.3, G.o({ w: 4, color: mu }));
    return el;
  }
  function row(G, i, t0, o = {}) { return G.text(R.names[i], R.x, R.ry[i], t0, { size: 42, cps: o.cps || 22, dur: o.dur }); }
  const tickRow = (G, i, t0, o = {}) => DRAW.tick(R.mx - 22, R.ry[i] + 26, t0, G.o({ w: 7, ...o }));
  // Strike a row's text through (accent unless o.color).
  function strike(G, i, el, t0, o = {}) {
    const w = el ? el.offsetWidth : 300, y = R.ry[i] + 30;
    WB.line(R.x - 12, y, R.x + w + 12, y - 4, t0, o.dur || 0.35, G.o({ w: 7, color: o.color || 'var(--accent)' }));
  }
  // ---- the pattern catalog book (s04, s18): a thick book with tabs on its edge. (x, y) top-left.
  function catalog(x, y, w, h, t0, o = {}) {
    const d = o.d || 1;
    WB.rect(x, y, w, h, t0, 0.45 * d, P(o, { w: o.w || 6 }));
    WB.line(x + 22, y, x + 22, y + h, t0 + 0.35 * d, 0.2 * d, P(o, { w: 4 }));
    [0.2, 0.42, 0.64].forEach((f, k) => WB.rect(x + w, y + h * f, 22, h * 0.14, t0 + (0.45 + k * 0.08) * d, 0.15 * d, P(o, { w: 4, amp: 0.4 })));
    [0.32, 0.5].forEach((f, k) => WB.line(x + 46, y + h * f, x + w - 24, y + h * f, t0 + (0.55 + k * 0.08) * d, 0.15 * d, P(o, { w: 4, color: mu })));
  }
  // A name tag (a pattern name): rounded label box around a word, with a hole. Returns the text element.
  function nameTag(G, s, x, y, t0, o = {}) {
    const size = o.size || 42, w = o.w || Math.max(160, s.length * size * 0.5 + 70), h = size * 1.6;
    WB.poly([[x + 30, y], [x + w, y], [x + w, y + h], [x + 30, y + h], [x, y + h / 2]], t0, 0.4, G.o({ w: o.lw || 5, closed: true, amp: 0.8, color: o.color }));
    WB.circle(x + 26, y + h / 2, 6, t0 + 0.35, 0.1, G.o({ w: 4, color: o.color }));
    return G.text(s, x + 40 + (w - 40) / 2, y + h / 2 - size * 0.62, t0 + 0.2, { align: 'center', size, cps: o.cps || 30, color: o.tc, cls: o.cls });
  }
  // ---- the checklist clipboard (s12-s16): S9.clipboard with this lesson's six lines.
  Object.assign(S9.CL, { rows: 6, y0: 250, dy: 112 });
  S9.CL_LABELS.splice(0, S9.CL_LABELS.length, 'points at a box or arrow', 'names a problem', 'states its cost', 'nothing simpler?', 'big ones: a written reason', 'permissions');
  window.L = { B, board, R, page, head, row, tickRow, strike, catalog, nameTag, mu, P };
})();

// ================= Lesson 11.8: this lesson's threads (window.M) =================
// Parts above are Lesson 10.9's lib/scene.js unchanged (SC, S10, S9, L): the assistant (S9.bot), bubbles, name tags
// (L.nameTag), the catalog book (L.catalog), the checklist clipboard (S9.clipboard / clipLine).
// Module 11 pictures copied here: gateway door and icons (Lesson 11.3), settings store (Lesson 11.5), sidecar
// helper box under a service (Lesson 11.2), compute unit (Lesson 11.6).
// Visual threads of this lesson:
// - the prompt page on the left (s04-s06): one row per thing given (team, clients, design, problems, catalog, ask);
// - the team card (two people, part-time clock, moon with a crossed pager) in s04, s10, s11, s12, s13;
// - the reply page (s06) with four rows; from s07 to s10 the small reply at top left with the current row tinted,
//   its number in a circle and its name (M.flaw);
// - the checklist clipboard (s12), the catalog book (s05, s14).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  // A box with an opaque ground fill and an optional tint (Lesson 11.3).
  function card(x, y, w, h, t0, o = {}) {
    const r = WB.rect(x, y, w, h, t0, o.dur || 0.5, P(o)); r.setAttribute('fill', 'var(--ground)');
    if (o.fill) { const f = WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.35, 0.4, 'var(--tint)', { opacity: o.fill === true ? 0.25 : o.fill, parent: o.parent });
      r.parentNode.insertBefore(f, r.nextSibling); }
    return r;
  }
  // The gateway door (Lesson 11.3): tinted card with a knob. No label unless o.label.
  function door(x, y, w, h, t0, o = {}) {
    card(x, y, w, h, t0, P(o, { w: o.w || 7, fill: o.fill == null ? 0.22 : o.fill, dur: o.dur || 0.5 }));
    WB.circle(x + w - 26, y + h * 0.55, 9, t0 + 0.4, 0.12, P(o, { w: 5 }));
    if (o.label) return (o.G ? o.G.text : WB.text)(o.label, x + w / 2, y - (o.size || 44) - 22, t0 + 0.3, { align: 'center', size: o.size || 44 });
  }
  // Settings store (Lesson 11.5): framed board with key = value rows.
  function rows(x, y, w, h, n, t0, o = {}) {
    const gap = h / (n + 1), d = o.rowGap == null ? 0.12 : o.rowGap;
    for (let i = 0; i < n; i++) { const yy = y + gap * (i + 1), kw = [0.34, 0.26, 0.4, 0.3][(i + (o.v || 0)) % 4], vw = [0.22, 0.3, 0.18, 0.26][(i + (o.v || 0)) % 4];
      WB.line(x + w * 0.1, yy, x + w * (0.1 + kw), yy, t0 + i * d, 0.15, P(o, { w: 4, color: o.color || mu }));
      WB.line(x + w * 0.56, yy - 5, x + w * 0.6, yy - 5, t0 + i * d + 0.1, 0.05, P(o, { w: 4, color: o.color || mu }));
      WB.line(x + w * 0.56, yy + 5, x + w * 0.6, yy + 5, t0 + i * d + 0.12, 0.05, P(o, { w: 4, color: o.color || mu }));
      WB.line(x + w * 0.66, yy, x + w * (0.66 + vw), yy, t0 + i * d + 0.15, 0.12, P(o, { w: 4, color: o.color || mu })); }
  }
  function store(x, y, w, h, t0, o = {}) {
    const d = o.d || 1;
    WB.rect(x, y, w, h, t0, 0.45 * d, P(o, { w: o.w || 6 }));
    if (o.inner !== false) WB.rect(x + 12, y + 12, w - 24, h - 24, t0 + 0.3 * d, 0.35 * d, P(o, { w: 4, color: mu }));
    if (o.fill) WB.fill(x + 14, y + 14, w - 28, h - 28, t0 + 0.4 * d, 0.4, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    rows(x + 12, y + 12, w - 24, h - 24, o.rows || 3, t0 + 0.5 * d, { parent: o.parent, v: o.v, rowGap: 0.12 * d });
  }
  // A crown (the leader), centre-bottom (cx, by), s scale (1 = 110 px wide).
  function crown(cx, by, s, t0, o = {}) {
    const p = (dx, dy) => [cx + dx * s, by + dy * s];
    WB.poly([p(-55, 0), p(-55, -50), p(-28, -22), p(0, -62), p(28, -22), p(55, -50), p(55, 0)], t0, o.dur || 0.5, P(o, { closed: true, amp: 0.5, w: o.w || 6 }));
  }
  // A browser window (Lesson 11.3). Returns the inner area.
  function win(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    WB.line(x, y + 40, x + w, y + 40, t0 + 0.35, 0.2, P(o, { w: 4 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 22 + k * 24, y + 20, 6, t0 + 0.45 + k * 0.04, 0.08, P(o, { w: 3 })));
    return { x: x + 16, y: y + 56, w: w - 32, h: h - 72 };
  }
  // Chat app: a browser window with two chat bubbles in it.
  function chatApp(x, y, w, h, t0, o = {}) {
    const a = win(x, y, w, h, t0, o);
    WB.rect(a.x, a.y + 4, a.w * 0.62, a.h * 0.32, t0 + 0.5, 0.25, P(o, { w: 4, amp: 0.6 }));
    WB.rect(a.x + a.w * 0.38, a.y + a.h * 0.5, a.w * 0.62, a.h * 0.32, t0 + 0.65, 0.25, P(o, { w: 4, amp: 0.6 }));
  }
  // A phone (Lesson 11.3).
  function phone(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    WB.line(x + w * 0.35, y + 14, x + w * 0.65, y + 14, t0 + 0.3, 0.1, P(o, { w: 4 }));
    WB.circle(x + w / 2, y + h - 16, 6, t0 + 0.35, 0.1, P(o, { w: 4 }));
  }
  // A wrench, handle end at (x, y) (Lesson 11.6).
  function wrench(x, y, s, t0, o = {}) {
    const ex = x + 60 * s, ey = y - 60 * s, r = 20 * s;
    WB.line(x, y, ex, ey, t0, 0.25, P(o, { w: o.w || 8 }));
    WB.path(`M${ex + r * 0.2} ${ey - r * 1.1} A${r} ${r} 0 1 0 ${ex + r * 1.1} ${ey - r * 0.2}`, t0 + 0.2, 0.3, P(o, { w: o.w ? o.w - 1 : 7 }));
  }
  // Internal tool: a box with a wrench in it.
  function tool(x, y, w, h, t0, o = {}) { WB.rect(x, y, w, h, t0, 0.4, P(o)); wrench(x + w / 2 - 36, y + h / 2 + 36, 1.1, t0 + 0.3, o); }
  // An eye (Lesson 11.5).
  function eye(cx, cy, w, t0, o = {}) {
    const h = w * 0.36;
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy - h * 1.4} ${cx + w / 2} ${cy}`, t0, 0.3, P(o));
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy + h * 1.4} ${cx + w / 2} ${cy}`, t0 + 0.2, 0.3, P(o));
    WB.circle(cx, cy, h * 0.55, t0 + 0.4, 0.25, P(o));
  }
  // Gear (Lesson 11.5), signpost and stopwatch (Lesson 11.3).
  function gear(cx, cy, r, t0, o = {}) {
    const n = 8, pts = [];
    for (let k = 0; k < n * 4; k++) { const a = (k / (n * 4)) * Math.PI * 2, rr = (k % 4 < 2) ? r : r * 0.78; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
    WB.poly(pts, t0, 0.5, P(o, { closed: true, amp: 0.4 }));
    WB.circle(cx, cy, r * 0.3, t0 + 0.4, 0.2, P(o, { w: 5 }));
  }
  function signpost(cx, cy, s, t0, o = {}) {
    WB.line(cx, cy - 50 * s, cx, cy + 50 * s, t0, 0.25, P(o));
    WB.poly([[cx, cy - 44 * s], [cx + 40 * s, cy - 44 * s], [cx + 56 * s, cy - 30 * s], [cx + 40 * s, cy - 16 * s], [cx, cy - 16 * s]], t0 + 0.2, 0.3, P(o, { amp: 0.6 }));
    WB.poly([[cx, cy - 4 * s], [cx - 40 * s, cy - 4 * s], [cx - 56 * s, cy + 10 * s], [cx - 40 * s, cy + 24 * s], [cx, cy + 24 * s]], t0 + 0.4, 0.3, P(o, { amp: 0.6 }));
  }
  function stopwatch(cx, cy, s, t0, o = {}) {
    const r = 40 * s;
    WB.circle(cx, cy + 6 * s, r, t0, 0.4, P(o)); WB.line(cx, cy + 6 * s - r, cx, cy - 6 * s - r, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 12 * s, cy - 8 * s - r, cx + 12 * s, cy - 8 * s - r, t0 + 0.35, 0.1, P(o));
    WB.line(cx, cy + 6 * s, cx + r * 0.5, cy + 6 * s - r * 0.45, t0 + 0.45, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 1) }));
  }
  // Aggregation: three short arrows merging into one.
  function merge(cx, cy, s, t0, o = {}) {
    [-1, 0, 1].forEach((k, i) => WB.line(cx - 50 * s, cy + k * 34 * s, cx, cy, t0 + i * 0.08, 0.2, P(o, { w: 5 })));
    WB.arrow(cx, cy, cx + 50 * s, cy, t0 + 0.3, 0.2, P(o, { w: 5, head: 16 }));
  }
  // A machine box with a header band and two lights (Lesson 11.6).
  function machine(x, y, w, h, t0, o = {}) {
    const d = o.d || 1, hb = o.hb || 36;
    WB.rect(x, y, w, h, t0, 0.5 * d, P(o, { w: o.w || 6 }));
    WB.line(x + 4, y + hb, x + w - 4, y + hb, t0 + 0.35 * d, 0.2 * d, P(o, { w: 4, color: mu }));
    [0, 1].forEach((k) => WB.circle(x + 24 + k * 26, y + hb / 2, 6, t0 + 0.45 * d + k * 0.05, 0.1 * d, P(o, { w: 4 })));
  }
  // Part-time: a clock with its right half tinted.
  function halfClock(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    const g = o.parent || WB.group(), f = document.createElementNS(NS, 'path');
    f.setAttribute('d', `M${cx} ${cy - r + 6} A${r - 6} ${r - 6} 0 0 1 ${cx} ${cy + r - 6} Z`); f.setAttribute('fill', 'var(--tint)'); f.style.opacity = 0;
    g.insertBefore(f, g.firstChild);
    WB.line(cx, cy, cx, cy - r * 0.62, t0 + 0.3, 0.15, P(o, { w: 5 })); WB.line(cx, cy, cx + r * 0.45, cy, t0 + 0.4, 0.15, P(o, { w: 5 }));
    return (t) => (f.style.opacity = 0.4 * MG.prog(t, t0 + 0.5, 0.4));
  }
  // The team card: two people, a part-time clock, a moon with a crossed pager (nobody on call at night).
  // ts = [people, clock, moon] start times (or one number). o.s scales (1 = 520 x 260). o.G: fader group for labels.
  // Returns an updater (t) for the clock tint.
  function team(x, y, ts, o = {}) {
    const s = o.s || 1, T3 = Array.isArray(ts) ? ts : [ts, ts + 0.4, ts + 0.8], q = (e = {}) => P(o, { w: 5, ...e });
    if (o.frame !== false) WB.rect(x, y, 520 * s, 260 * s, (o.tf == null ? T3[0] - 0.3 : o.tf), 0.45, q({ w: 6, amp: 1 }));
    DRAW.person(x + 80 * s, y + 220 * s, T3[0], { s: 0.85 * s, w: 6, parent: o.parent });
    DRAW.person(x + 170 * s, y + 220 * s, T3[0] + 0.2, { s: 0.85 * s, w: 6, parent: o.parent });
    const up = halfClock(x + 290 * s, y + 130 * s, 48 * s, T3[1], q());
    S9.moon(x + 400 * s, y + 90 * s, 30 * s, T3[2], q());
    S9.pager(x + 430 * s, y + 175 * s, 0.8 * s, T3[2] + 0.3, q({ d: 0.6 }));
    DRAW.cross(x + 430 * s, y + 175 * s, 34 * s, T3[2] + 0.6, q({ w: 6, color: o.cc }));
    return up;
  }
  // ---- the reply's four suggestions (s06-s11)
  const SUG = ['config store', 'leader election', 'gateway + BFF', 'sidecars'];
  // The small reply page at top left with row k tinted, the row's number in a circle and its name.
  const MR = { x: 80, y: 70, w: 92, h: 118, hx: 200, hy: 70 };
  function flaw(n, t0, o = {}) {
    const m = MR, d0 = t0 - 0.4;
    DRAW.doc(m.x, m.y, m.w, m.h, d0, P(o, { w: 5, lines: 0 }));
    for (let i = 0; i < 4; i++) { const yy = m.y + 38 + i * 20;
      if (i === n - 1) WB.fill(m.x + 8, yy - 9, m.w - 20, 18, d0 + 0.3, 0.3, 'var(--tint)', { opacity: 0.6, parent: o.parent });
      WB.line(m.x + 14, yy, m.x + m.w - 22, yy, d0 + 0.25 + i * 0.04, 0.1, P(o, { w: 3, color: i === n - 1 ? 'var(--ink)' : mu })); }
    WB.circle(m.hx + 34, m.hy + 44, 34, t0 - 0.2, 0.35, P(o, { w: 6 }));
    return [WB.text(String(n), m.hx + 34, m.hy + 10, t0, { align: 'center', size: 56, dur: 0.15 }),
      WB.text(SUG[n - 1], m.hx + 92, m.hy + 6, t0 + 0.1, { size: 58, cps: 24 })];
  }
  // ---- the prompt page (s04-s06): page on the left, a title, rows written as things are given.
  const PP = { x: 90, y: 110, w: 400, h: 740, ry: (i) => 250 + i * 92 };
  const PROWS = ['team', 'clients', 'design', 'problems', 'catalog', 'ask'];
  function prompt(G, t0, o = {}) {
    const d = o.d || 1;
    DRAW.doc(PP.x, PP.y, PP.w, PP.h, t0, G.o({ w: 6, lines: 0, dur: 0.5 * d }));
    G.text('prompt', PP.x + PP.w / 2 - 30, PP.y + 24, t0 + 0.3 * d, { align: 'center', size: 50, dur: 0.4 * d });
    WB.line(PP.x + 60, PP.y + 100, PP.x + PP.w - 120, PP.y + 100, t0 + 0.6 * d, 0.25 * d, G.o({ w: 4, color: mu }));
  }
  // Row i of the prompt page: a bullet dot and the word.
  function prow(G, i, t0, o = {}) {
    const y = PP.ry(i);
    WB.circle(PP.x + 50, y + 30, 6, t0, 0.1, G.o({ w: 6 }));
    return G.text(PROWS[i], PP.x + 76, y, t0 + 0.05, { size: 44, dur: o.dur || 0.35 });
  }
  window.M = { card, door, store, rows, crown, win, chatApp, phone, wrench, tool, eye, gear, signpost, stopwatch, merge, machine, halfClock, team,
    SUG, MR, flaw, PP, PROWS, prompt, prow, mu, P };
})();

// ================= Lesson 12.8: this lesson's threads (window.N) =================
// Parts above are Lesson 11.8's lib/scene.js unchanged (SC, S10, S9, L, M): the assistant (S9.bot), bubbles, name
// tags (L.nameTag), the catalog book (L.catalog), the prompt page (M.prompt / M.prow, rows renamed below).
// Module 12 pictures copied here: the retry arrow and "no retry" (Lesson 12.1 R12.retry / noRetry), the error chip
// (R12.chip), the idempotency key (R12.key), the knife switch breaker (Lesson 12.2 S12.sw), step and undo boxes of a
// saga (Lesson 12.5 S5.step / undo). Lesson 12.7 had no drawings yet: the stamp is drawn here.
// Visual threads of this lesson:
// - the prompt page on the left (s02, s03): design, call map, monitoring, incidents, checklist, rule;
// - the call chain (s01, s07, s08, s11): person -> chat app -> service -> provider cloud, same y in s07 and s08;
// - the reply page (s04, s06) with five rows; s05 ticks rows 1-2; s07-s09 the small reply at top left with the
//   flaw's row tinted, its number in a circle and its name (N.flaw);
// - the checklist clipboard (s02, s10, s12), the catalog book (s12).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const add = (g, tag, at) => { const e = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); g.appendChild(e); return e; };
  M.PROWS.splice(0, M.PROWS.length, 'design', 'call map', 'monitoring', 'incidents', 'checklist', 'rule');
  // Retry arrow (Lesson 12.1): circular arrow, centre (cx, cy), radius r. Returns its group.
  function retry(cx, cy, r, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    const a0 = -0.3, a1 = 4.6, pts = [...Array(25)].map((_, k) => { const a = a0 + (a1 - a0) * k / 24; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    const d = o.dur || 0.5;
    WB.path(WB.roughD(pts, 0.6), t0, d, { w: o.w || 6, color: o.color, parent: g });
    const [ex, ey] = pts[24], a = a1 + Math.PI / 2, L = o.hl || Math.max(14, r * 0.45);
    WB.poly([[ex - L * Math.cos(a - 0.5), ey - L * Math.sin(a - 0.5)], [ex, ey], [ex - L * Math.cos(a + 0.5), ey - L * Math.sin(a + 0.5)]], t0 + d, 0.15, { w: o.w || 6, color: o.color, parent: g, amp: 0.4 });
    return g;
  }
  function noRetry(cx, cy, r, t0, o = {}) {
    const g = retry(cx, cy, r, t0, o), ts = o.tSlash == null ? t0 + 0.6 : o.tSlash;
    WB.line(cx - r * 1.15, cy + r * 1.15, cx + r * 1.15, cy - r * 1.15, ts, 0.25, { w: (o.w || 6) + 2, color: o.slash || o.color, parent: o.parent || g });
    return g;
  }
  // Error chip (Lesson 12.1): rounded tag centred at (0, 0) in its own group; place it with S9.place.
  function chip(parent, label, o = {}) {
    const g = document.createElementNS(NS, 'g'), size = o.size || 42, w = o.w || Math.max(120, label.length * size * 0.52 + 44), h = o.h || size + 30;
    const c = o.color || 'var(--ink)';
    add(g, 'rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 14, fill: 'var(--ground)', stroke: c, 'stroke-width': 5 });
    const tx = add(g, 'text', { x: 0, y: size * 0.36, 'text-anchor': 'middle', fill: c, 'font-size': size, 'font-weight': 700 });
    tx.style.fontFamily = 'var(--hand)'; tx.textContent = label;
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // Idempotency key (Lesson 12.1): ring at (cx, cy), blade to the right.
  function key(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 30 * s, t0, 0.35, P(o));
    WB.line(cx + 30 * s, cy, cx + 150 * s, cy, t0 + 0.3, 0.25, P(o));
    WB.line(cx + 120 * s, cy, cx + 120 * s, cy + 28 * s, t0 + 0.5, 0.12, P(o));
    WB.line(cx + 144 * s, cy, cx + 144 * s, cy + 22 * s, t0 + 0.58, 0.12, P(o));
  }
  // Knife switch (Lesson 12.2): contacts L apart, centred (cx, cy). Returns { g, set(deg) }: 0 closed, -38 open.
  function sw(cx, cy, L, t0, o = {}) {
    const lx = cx - L / 2, rx = cx + L / 2, st = o.stub == null ? L * 0.35 : o.stub, w = o.w || 6;
    if (st > 0) { WB.line(lx - st, cy, lx - 9, cy, t0, 0.2, P(o, { w })); WB.line(rx + 9, cy, rx + st, cy, t0 + 0.1, 0.2, P(o, { w })); }
    WB.circle(lx, cy, 9, t0 + 0.15, 0.2, P(o, { w: 5 })); WB.circle(rx, cy, 9, t0 + 0.2, 0.2, P(o, { w: 5 }));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(lx + 6, cy, rx - 4, cy - 2, t0 + 0.3, 0.25, { w: o.bw || w + 1, parent: g, color: o.bc, amp: 0.6 });
    const set = (deg) => g.setAttribute('transform', `rotate(${deg.toFixed(2)} ${lx} ${cy})`);
    set(o.a || 0);
    return { g, set, lx, ly: cy };
  }
  // The breaker as a box with the switch inside (Lesson 12.2). Returns the switch.
  function breaker(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o, { w: o.w || 6 }));
    if (o.fill) WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.3, 0.4, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    return sw(x + w / 2, y + h / 2 + 10, Math.min(w * 0.5, 150), t0 + 0.3, { ...o, stub: Math.min(w * 0.14, 40), w: 6 });
  }
  // A deployment stamp: a framed copy of the whole stack (double frame, app box, arrow, store). (x, y) top-left.
  function stamp(x, y, w, h, t0, o = {}) {
    const d = o.d || 1;
    WB.rect(x, y, w, h, t0, 0.45 * d, P(o, { w: o.w || 6 }));
    WB.rect(x + 12, y + 12, w - 24, h - 24, t0 + 0.3 * d, 0.35 * d, P(o, { w: 3, color: mu }));
    WB.rect(x + w * 0.12, y + h * 0.3, w * 0.34, h * 0.4, t0 + 0.45 * d, 0.3 * d, P(o, { w: 5 }));
    WB.arrow(x + w * 0.48, y + h * 0.5, x + w * 0.6, y + h * 0.5, t0 + 0.6 * d, 0.15 * d, P(o, { w: 4, head: 12 }));
    DRAW.db(x + w * 0.76, y + h * 0.32, w * 0.24, h * 0.26, t0 + 0.65 * d, P(o, { w: 5 }));
  }
  // A small building (an office). (x, y) top-left.
  function office(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) WB.rect(x + w * (0.14 + c * 0.27), y + h * (0.1 + r * 0.22), w * 0.18, h * 0.12, t0 + 0.3 + (r * 3 + c) * 0.03, 0.08, P(o, { w: 4 }));
    WB.rect(x + w * 0.4, y + h * 0.76, w * 0.2, h * 0.24, t0 + 0.6, 0.12, P(o, { w: 4 }));
  }
  // An envelope (x, y) top-left (Lesson 12.5).
  function envelope(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o, { w: o.w || 5 }));
    WB.poly([[x, y], [x + w / 2, y + h * 0.55], [x + w, y]], t0 + 0.3, 0.2, P(o, { w: o.w || 5, amp: 0.5 }));
  }
  // ---- the call chain (s07, s08): person -> chat app -> service -> [gap] -> provider cloud. y: centre line.
  const CH = { y: 430, px: 150, ax: 270, aw: 240, sx: 680, sw: 270, cx: 1600, h: 120 };
  // Draws the chain; o.gap leaves room between service and provider (breaker). Returns { els: [labels] }.
  function chain(t0, o = {}) {
    const c = CH, y = c.y, d = o.d || 1, q = (e = {}) => ({ w: 6, parent: o.parent, ...e }), els = [];
    DRAW.person(c.px, y + 80, t0, { s: 0.85, w: 6, parent: o.parent });
    WB.arrow(c.px + 46, y, c.ax - 10, y, t0 + 0.4 * d, 0.2 * d, q({ w: 5, head: 16 }));
    WB.rect(c.ax, y - c.h / 2, c.aw, c.h, t0 + 0.5 * d, 0.4 * d, q());
    els.push(WB.text('chat app', c.ax + c.aw / 2, y - 26, t0 + 0.7 * d, { align: 'center', size: 42, dur: 0.3 }));
    WB.arrow(c.ax + c.aw + 10, y, c.sx - 10, y, t0 + 0.8 * d, 0.25 * d, q({ w: 5, head: 18 }));
    WB.rect(c.sx, y - c.h / 2, c.sw, c.h, t0 + 0.9 * d, 0.4 * d, q());
    els.push(WB.text('service', c.sx + c.sw / 2, y - 26, t0 + 1.1 * d, { align: 'center', size: 42, dur: 0.3 }));
    if (!o.gap) WB.arrow(c.sx + c.sw + 10, y, c.cx - 146, y, t0 + 1.2 * d, 0.3 * d, q({ w: 5, head: 18 }));
    DRAW.cloud(c.cx, y - 4, t0 + 1.3 * d, q({ r: 2.3, w: 7, parent: o.cg || o.parent }));
    els.push(WB.text('provider', c.cx, y + 72, t0 + 1.5 * d, { align: 'center', size: 42, dur: 0.3 }));
    return { els };
  }
  // ---- the reply's five rows (s04, s06) and the small reply header (s07-s09)
  const ROWS = ['access check', 'vector index', 'provider retries', 'provider breaker', 'stamps'];
  const RP = { x: 1000, y: 150, w: 820, h: 660, ry: (i) => 290 + i * 98 };
  function reply(t0, o = {}) {
    const { x, y, w, h } = RP, c = 50, d = o.d || 1, q = (e = {}) => ({ w: 6, parent: o.parent, ...e }), els = [];
    WB.poly([[x, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x, y + h], [x, y]], t0, 0.5 * d, q());
    WB.poly([[x + w - c, y], [x + w - c, y + c], [x + w, y + c]], t0 + 0.4 * d, 0.15 * d, q({ w: 4 }));
    els.push(WB.text('reply', x + 60, y + 30, t0 + 0.3 * d, { size: 52, dur: 0.3 * d + 0.1 }));
    WB.line(x + 60, y + 100, x + 220, y + 100, t0 + 0.6 * d, 0.2 * d, q({ w: 4, color: mu }));
    const r0 = o.r0 == null ? t0 + 0.8 * d : o.r0, dt = o.dt == null ? 0.25 : o.dt;
    ROWS.forEach((s, i) => { const yy = RP.ry(i);
      WB.circle(x + 80, yy + 30, 8, r0 + i * dt, 0.12, q({ w: 7 }));
      els.push(WB.text(s, x + 120, yy, r0 + i * dt + 0.05, { size: 48, cps: 50, color: (o.muted || []).includes(i) ? mu : undefined })); });
    return els;
  }
  const MR = { x: 80, y: 70, w: 92, h: 118, hx: 200, hy: 70 };
  // Flaw n (1-3) = reply row n + 1: the small reply with that row tinted, the number circled, the row's name.
  function flaw(n, t0, o = {}) {
    const m = MR, d0 = t0 - 0.4, k = n + 1;
    DRAW.doc(m.x, m.y, m.w, m.h, d0, P(o, { w: 5, lines: 0 }));
    for (let i = 0; i < 5; i++) { const yy = m.y + 34 + i * 17;
      if (i === k) WB.fill(m.x + 8, yy - 8, m.w - 20, 16, d0 + 0.3, 0.3, 'var(--tint)', { opacity: 0.6, parent: o.parent });
      WB.line(m.x + 14, yy, m.x + m.w - 22, yy, d0 + 0.25 + i * 0.04, 0.1, P(o, { w: 3, color: i === k ? 'var(--ink)' : mu })); }
    WB.circle(m.hx + 34, m.hy + 44, 34, t0 - 0.2, 0.35, P(o, { w: 6 }));
    // the hand font's "1" reads like an "l": draw it as strokes (Lesson 12.1 R12.one)
    const num = n === 1 ? WB.poly([[m.hx + 24, m.hy + 34], [m.hx + 38, m.hy + 22], [m.hx + 38, m.hy + 68]], t0, 0.25, P(o, { w: 6, amp: 0.4 }))
      : WB.text(String(n), m.hx + 34, m.hy + 10, t0, { align: 'center', size: 56, dur: 0.15 });
    return [num, WB.text(ROWS[k], m.hx + 92, m.hy + 6, t0 + 0.1, { size: 58, cps: 24 })];
  }
  window.N = { retry, noRetry, chip, key, sw, breaker, stamp, office, envelope, CH, chain, ROWS, RP, reply, MR, flaw, mu, P };
})();
