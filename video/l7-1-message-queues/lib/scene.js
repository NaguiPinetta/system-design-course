// Project-only drawings for Lesson 7.1 (not a kit file; sync.sh leaves it alone). Load after draw.js.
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

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, dashArc, glow, dot, place, ticket, track, Q, slotX, queueBox, qsim,
    person, srv, box, bubble, warn, coin, clock, spin, again, disk, K, kitchen, railY, B, producer, mu, P };
})();
