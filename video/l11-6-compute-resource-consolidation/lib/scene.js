// Project-only drawings for Lesson 11.6 (not a kit file). Parts 1-4 copied from Lesson 10.4 lib/scene.js (its notes below); Part 6 (L6) at the end is this lesson own.
// Parts 1-3 copied from Lesson 10.3's lib/scene.js (its notes below). Part 4 (L4) is this lesson's own.
// --- Lesson 10.3 notes:
// Part 1 copied from Lesson 10.1's lib/scene.js (SC). Part 2 from Lesson 10.1's lib/scene10.js (S10: strip, workers, tokens), without its valley.
// Part 3 (L3) is this lesson's own: laundry, filters and pipes, the ingestion line, trucks.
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

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, dashArc, glow, dot, place, ticket, track, Q, slotX, queueBox, qsim,
    person, srv, box, bubble, warn, coin, clock, spin, again, disk, mu, P };
})();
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
  // (valley removed)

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

  window.S10 = { strip, QS, QX, hourglass, limitTag, magnifier, stack, worker, coin, el, mu, P };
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

// ---- Part 3: this lesson's own drawings (L3).
// Visual threads: the laundry row (s01-s03); the five-question strip on top of every pattern scene (s04-s09,
// s15-s20); the ingestion line fetch -> clean -> chunk -> embed -> index with a small queue between steps (s10-s13,
// small again in s21); tickets with a word on them for messages; trucks for convoys (s14, s17).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  // Washer: front-loading machine, (x, y) top-left, s scales a 200 x 230 body. o.d speeds strokes.
  function washer(x, y, t0, o = {}) {
    const s = o.s || 1, d = o.d || 1, W = 200 * s, H = 230 * s, cx = x + W / 2, cy = y + 135 * s;
    WB.rect(x, y, W, H, t0, 0.5 * d, P(o, { w: o.w || 7 }));
    WB.line(x, y + 44 * s, x + W, y + 44 * s, t0 + 0.35 * d, 0.2 * d, P(o, { w: 5 }));
    WB.circle(x + 30 * s, y + 22 * s, 7 * s, t0 + 0.45 * d, 0.1 * d, P(o, { w: 4 }));
    WB.rect(x + 110 * s, y + 14 * s, 70 * s, 16 * s, t0 + 0.45 * d, 0.15 * d, P(o, { w: 4 }));
    WB.circle(cx, cy, 62 * s, t0 + 0.5 * d, 0.35 * d, P(o, { w: o.w || 7 }));
    // water inside the door
    WB.path(WB.roughD([...Array(9)].map((_, k) => [cx - 44 * s + k * 11 * s, cy + 8 * s + 9 * s * Math.sin(k * 1.2)]), 0.6), t0 + 0.8 * d, 0.25 * d, P(o, { w: 4, color: mu }));
  }
  // Dryer: same body, door with a tumble arrow and heat lines on top.
  function dryer(x, y, t0, o = {}) {
    const s = o.s || 1, d = o.d || 1, W = 200 * s, H = 230 * s, cx = x + W / 2, cy = y + 135 * s;
    WB.rect(x, y, W, H, t0, 0.5 * d, P(o, { w: o.w || 7 }));
    WB.line(x, y + 44 * s, x + W, y + 44 * s, t0 + 0.35 * d, 0.2 * d, P(o, { w: 5 }));
    WB.circle(x + W - 30 * s, y + 22 * s, 9 * s, t0 + 0.45 * d, 0.1 * d, P(o, { w: 4 }));
    WB.circle(cx, cy, 62 * s, t0 + 0.5 * d, 0.35 * d, P(o, { w: o.w || 7 }));
    const a0 = -0.6, a1 = 3.6, r = 30 * s, pts = [...Array(17)].map((_, k) => { const a = a0 + (a1 - a0) * k / 16; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.5), t0 + 0.8 * d, 0.25 * d, P(o, { w: 4, color: mu }));
    if (o.heat !== false) [-40, 0, 40].forEach((dx, k) => WB.path(WB.roughD([...Array(6)].map((_, j) => [cx + dx * s + 7 * s * Math.sin(j * 1.6), y - 14 * s - j * 9 * s]), 0.4),
      t0 + 0.9 * d + k * 0.06, 0.2 * d, P(o, { w: 4, color: mu })));
  }
  // A laundry basket: trapezoid with weave lines, (cx, y) top centre, width w.
  function basket(cx, y, w, t0, o = {}) {
    const d = o.d || 1, h = w * 0.6, s = w / 120;
    WB.poly([[cx - w / 2, y], [cx + w / 2, y], [cx + w / 2 - 14 * s, y + h], [cx - w / 2 + 14 * s, y + h]], t0, 0.35 * d, P(o, { closed: true, w: o.w || 6 }));
    [0.35, 0.68].forEach((f, k) => WB.line(cx - w / 2 + 6 * s + f * 8 * s, y + h * f, cx + w / 2 - 6 * s - f * 8 * s, y + h * f, t0 + 0.3 * d + k * 0.06, 0.15 * d, P(o, { w: 4, color: mu })));
    if (o.clothes) WB.path(WB.roughD([[cx - w / 2 + 10 * s, y + 2], [cx - w / 4, y - 18 * s], [cx, y - 6 * s], [cx + w / 4, y - 22 * s], [cx + w / 2 - 10 * s, y + 2]], 0.8),
      t0 + 0.45 * d, 0.2 * d, P(o, { w: 5 }));
  }
  // A folding table with a stack of folded shirts. (x, y) table top-left, width w.
  function table(x, y, w, t0, o = {}) {
    const d = o.d || 1;
    WB.line(x, y, x + w, y, t0, 0.3 * d, P(o, { w: o.w || 7 }));
    WB.line(x + 20, y, x + 20, y + 150, t0 + 0.25 * d, 0.2 * d, P(o, { w: o.w || 7 }));
    WB.line(x + w - 20, y, x + w - 20, y + 150, t0 + 0.3 * d, 0.2 * d, P(o, { w: o.w || 7 }));
    [0, 1, 2].forEach((k) => WB.rect(x + w / 2 - 60 + k * 4, y - 30 - k * 30, 120, 28, t0 + 0.45 * d + k * 0.12, 0.2 * d, P(o, { w: 5 })));
  }
  // A pressing station: ironing board with an iron on it. (x, y) board top-left, width w.
  function press(x, y, w, t0, o = {}) {
    const d = o.d || 1;
    WB.poly([[x, y + 14], [x + 30, y], [x + w, y], [x + w, y + 28], [x + 30, y + 28]], t0, 0.4 * d, P(o, { closed: true }));
    WB.line(x + w * 0.3, y + 28, x + w * 0.7, y + 150, t0 + 0.3 * d, 0.2 * d, P(o));
    WB.line(x + w * 0.7, y + 28, x + w * 0.3, y + 150, t0 + 0.35 * d, 0.2 * d, P(o));
    WB.poly([[x + w * 0.42, y - 4], [x + w * 0.5, y - 60], [x + w * 0.88, y - 60], [x + w * 0.92, y - 4]], t0 + 0.5 * d, 0.3 * d, P(o, { closed: true }));
    WB.path(WB.roughD([[x + w * 0.58, y - 60], [x + w * 0.6, y - 92], [x + w * 0.82, y - 92], [x + w * 0.84, y - 60]], 0.6), t0 + 0.75 * d, 0.2 * d, P(o, { w: 5 }));
  }
  // A small pipe: an open tube (two long sides), light tint, n slot marks. Same look as Lesson 10.1's queue, smaller.
  function pipe(x, y, w, h, t0, o = {}) {
    const d = o.d || 1;
    WB.line(x, y, x + w, y, t0, 0.3 * d, P(o, { w: o.w || 6 }));
    WB.line(x, y + h, x + w, y + h, t0 + 0.08 * d, 0.3 * d, P(o, { w: o.w || 6 }));
    WB.line(x, y, x, y + h, t0 + 0.25 * d, 0.12 * d, P(o, { w: 3, color: mu }));
    WB.line(x + w, y, x + w, y + h, t0 + 0.25 * d, 0.12 * d, P(o, { w: 3, color: mu }));
    if (o.fill !== false) WB.fill(x + 3, y + 3, w - 6, h - 6, t0 + 0.2 * d, 0.3 * d, 'var(--tint)', { opacity: o.fill || 0.14, parent: o.parent });
    const n = o.n == null ? 0 : o.n;
    for (let k = 1; k < n; k++) WB.line(x + (w * k) / n, y + 8, x + (w * k) / n, y + h - 8, t0 + 0.3 * d + k * 0.05, 0.1 * d, P(o, { w: 3, color: mu }));
  }
  // The ingestion line: five filters and four pipes in one row. LN.bx(i) = box left x; LN.qx(i) = pipe i left x (between box i and i+1).
  const LN = { y: 300, h: 120, bw: 220, step: 360, x0: 100, names: ['fetch', 'clean', 'chunk', 'embed', 'index'] };
  LN.bx = (i) => LN.x0 + i * LN.step; LN.cx = (i) => LN.bx(i) + LN.bw / 2; LN.qx = (i) => LN.bx(i) + LN.bw + 22; LN.qw = LN.step - LN.bw - 44;
  LN.qy = LN.y + 30; LN.qh = 60; LN.my = LN.y + LN.h / 2;
  // Draws the row. at: [box times (5)], qat: [pipe times (4)]; o.d speeds strokes; o.parent; o.names override; o.size label size.
  // Returns { els } (labels, for fading).
  function line(at, qat, o = {}) {
    const d = o.d || 1, els = [], names = o.names || LN.names;
    names.forEach((nm, i) => { if (at[i] == null) return;
      WB.rect(LN.bx(i), LN.y, LN.bw, LN.h, at[i], 0.45 * d, P(o, { w: 7 }));
      els.push(WB.text(nm, LN.cx(i), LN.y + LN.h / 2 - 30, at[i] + 0.25 * d, { align: 'center', size: o.size || 48, dur: Math.max(0.15, 0.35 * d) })); });
    (qat || []).forEach((t, i) => { if (t == null) return; pipe(LN.qx(i), LN.qy, LN.qw, LN.qh, t, P(o, { d, n: 3 })); });
    return { els };
  }
  // A truck facing right: cargo box + cab + two wheels; (x, y) = cargo box top-left, s scales a 200 x 110 body.
  function truck(x, y, t0, o = {}) {
    const s = o.s || 1, d = o.d || 1;
    WB.rect(x, y, 140 * s, 80 * s, t0, 0.35 * d, P(o));
    WB.poly([[x + 140 * s, y + 80 * s], [x + 140 * s, y + 24 * s], [x + 180 * s, y + 24 * s], [x + 200 * s, y + 50 * s], [x + 200 * s, y + 80 * s]], t0 + 0.25 * d, 0.3 * d, P(o, { amp: 0.8 }));
    WB.circle(x + 36 * s, y + 92 * s, 13 * s, t0 + 0.45 * d, 0.15 * d, P(o, { w: 5 }));
    WB.circle(x + 166 * s, y + 92 * s, 13 * s, t0 + 0.5 * d, 0.15 * d, P(o, { w: 5 }));
    if (o.label) return WB.text(o.label, x + 70 * s, y + 40 * s - (o.size || 40) * 0.62, t0 + 0.4 * d, { align: 'center', size: o.size || 40, color: o.lc, dur: 0.2 });
  }
  // A ticket with a word (SVG group, hidden until placed with SC.place / SC.track). Wider than Lesson 10.1's.
  const tag = (parent, label, o = {}) => SC.ticket(parent, { w: o.w || Math.max(90, label.length * 22 + 36), h: o.h || 74, label, size: o.size || 38, ly: o.ly || 12, color: o.color, fill: o.fill });
  // A sticky note: square with a folded corner and a word.
  function note(x, y, w, h, label, t0, o = {}) {
    WB.poly([[x, y], [x + w, y], [x + w, y + h - 26], [x + w - 26, y + h], [x, y + h]], t0, 0.4, P(o, { closed: true, w: o.w || 5 }));
    WB.poly([[x + w, y + h - 26], [x + w - 26, y + h - 26], [x + w - 26, y + h]], t0 + 0.3, 0.15, P(o, { w: 4 }));
    if (o.fill) WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.3, 0.3, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    if (label) return WB.text(label, x + w / 2, y + h / 2 - (o.size || 40) * 0.66, t0 + 0.3, { align: 'center', size: o.size || 40, color: o.lc, cls: o.cls });
  }
  // A spreadsheet icon: grid, (x, y) top-left.
  function sheet(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    [1, 2, 3].forEach((k) => WB.line(x + 4, y + (h * k) / 4, x + w - 4, y + (h * k) / 4, t0 + 0.3 + k * 0.05, 0.12, P(o, { w: 3 })));
    [1, 2].forEach((k) => WB.line(x + (w * k) / 3, y + 4, x + (w * k) / 3, y + h - 4, t0 + 0.45 + k * 0.05, 0.12, P(o, { w: 3 })));
  }
  window.L3 = { washer, dryer, basket, table, press, pipe, LN, line, truck, tag, note, sheet };
})();
// The laundry row of s01-s02: washer, basket, dryer, basket, folding table. at: start times {w, b1, dr, b2, tb}.
// o.tail: SVG group for basket 2 + table (s02 slides it right); o.d speeds strokes. LD = positions.
(function () {
  const LD = { s: 1.3, y: 250, wx: 140, b1: 545, dx: 690, b2: 1095, tx: 1240, tw: 320, ty: 410, by: 410, bw: 150 };
  LD.W = 200 * LD.s; LD.H = 230 * LD.s;
  function laundry(at, o = {}) {
    const d = o.d || 1, P = (e = {}) => ({ d, parent: o.parent, ...e });
    L3.washer(LD.wx, LD.y, at.w, P({ s: LD.s }));
    L3.basket(LD.b1, LD.by, LD.bw, at.b1, P({ clothes: true }));
    L3.dryer(LD.dx, LD.y, at.dr, P({ s: LD.s, heat: !!o.heat }));
    L3.basket(LD.b2, LD.by, LD.bw, at.b2, P({ clothes: true, parent: o.tail || o.parent }));
    L3.table(LD.tx, LD.ty, LD.tw, at.tb, P({ parent: o.tail || o.parent }));
  }
  L3.LD = LD; L3.laundry = laundry;
})();
// ---- Part 4: Lesson 10.4's own drawings (L4).
// Visual threads: the folk dancers (s01, s03, s05); the wedding coordinator with her clipboard (s02, s03, s11);
// the ingestion line fetch ... index on L3.LN positions (s04, s06-s10, s16, s21); the event bus under it (s07-s10,
// s18, s21); the scheduler board: scheduler, state-store table, agents with their clouds, supervisor with its
// clock (s12-s15, cut transitions; again in s19); the five-question strip of Lesson 10.3 (s06-s10, s12-s17).
// bell, bolt, shield, loop (from Lesson 9.6) and book, door, eye (from Lesson 9.3) are copied as they were.
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  // A music note: head at (x, y), stem up, flag.
  function mnote(x, y, s, t0, o = {}) {
    WB.circle(x, y, 15 * s, t0, 0.2, P(o, { ry: 11 * s, w: 5, amp: 1 }));
    WB.line(x + 14 * s, y, x + 14 * s, y - 58 * s, t0 + 0.15, 0.15, P(o, { w: 5 }));
    WB.poly([[x + 14 * s, y - 58 * s], [x + 36 * s, y - 42 * s], [x + 32 * s, y - 26 * s]], t0 + 0.28, 0.12, P(o, { w: 5, amp: 0.4 }));
  }
  // A fiddle tilted by o.rot degrees (default -30): body, neck, scroll, f-holes; and a bow across it. Centre (cx, cy), s (1 = 270 px tall).
  function fiddle(cx, cy, s, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    g.setAttribute('transform', `translate(${cx} ${cy}) rotate(${o.rot == null ? -30 : o.rot}) scale(${s})`);
    const q = { ...o, parent: g, w: (o.w || 6) / s };
    WB.path('M0 -80 C40 -80 48 -50 36 -30 C28 -14 28 -6 40 10 C62 40 54 92 0 92 C-54 92 -62 40 -40 10 C-28 -6 -28 -14 -36 -30 C-48 -50 -40 -80 0 -80 Z', t0, 0.6, q);
    WB.line(0, -80, 0, -170, t0 + 0.5, 0.2, q); WB.circle(0, -180, 10, t0 + 0.65, 0.15, { ...q, w: q.w * 0.8 });
    [-1, 1].forEach((k) => WB.path(`M${k * 18} -10 Q${k * 26} 14 ${k * 18} 38`, t0 + 0.7, 0.15, { ...q, w: q.w * 0.7 }));
    WB.line(0, 60, 0, -150, t0 + 0.75, 0.2, { ...q, w: q.w * 0.5, color: mu });
    const b = WB.group(); g.appendChild(b);
    WB.line(-150, 40, 160, -60, t0 + 0.9, 0.3, { ...q, parent: b });
    WB.line(-146, 54, 164, -46, t0 + 1.0, 0.3, { ...q, parent: b, w: q.w * 0.5, color: mu });
    return { g, bow: b };
  }
  // A dancer in its own group (move it with SC.place / translate): head, body, arms out, legs; o.skirt adds a skirt.
  // (x, y) = feet; s scale (1 = 180 px tall). Returns the group.
  function dancer(x, y, s, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    const q = P(o, { parent: g, w: o.w || 6 }), top = y - 180 * s;
    WB.circle(x, top + 24 * s, 24 * s, t0, 0.25, q);
    WB.line(x, top + 48 * s, x, top + 120 * s, t0 + 0.2, 0.2, q);
    WB.poly([[x - 50 * s, top + 92 * s], [x, top + 70 * s], [x + 50 * s, top + 92 * s]], t0 + 0.3, 0.2, P(q, { amp: 0.6 }));
    if (o.skirt) WB.poly([[x, top + 96 * s], [x - 38 * s, top + 150 * s], [x + 38 * s, top + 150 * s], [x, top + 96 * s]], t0 + 0.35, 0.25, P(q, { amp: 0.6 }));
    WB.poly([[x - 28 * s, y], [x, top + 120 * s], [x + 28 * s, y]], t0 + 0.4, 0.2, P(q, { amp: 0.6 }));
    return g;
  }
  // A clipboard: board, clip at the top, n text lines. (x, y) top-left.
  function clipboard(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    WB.rect(x + w * 0.32, y - 14, w * 0.36, 28, t0 + 0.3, 0.2, P(o, { w: 5 }));
    const n = o.lines == null ? 3 : o.lines;
    for (let k = 0; k < n; k++) WB.line(x + w * 0.16, y + h * (0.3 + k * 0.2), x + w * (k === n - 1 ? 0.6 : 0.84), y + h * (0.3 + k * 0.2), t0 + 0.45 + k * 0.08, 0.15, P(o, { w: 4, color: mu }));
  }
  // The coordinator: a person (feet at x, y; s scale) holding a clipboard at her right side.
  function coordinator(x, y, s, t0, o = {}) {
    DRAW.person(x, y, t0, P(o, { s, w: o.w || 6 }));
    clipboard(x + 40 * s, y - 120 * s, 70 * s, 92 * s, t0 + 0.5, P(o, { lines: 2, w: Math.max(4, (o.w || 6) - 1) }));
  }
  // The event bus: a long tube with a light tint. Returns the label element (o.label, written under its left end).
  const BUS = { x: 100, y: 600, w: 1720, h: 64 };
  function bus(t0, o = {}) {
    const x = o.x != null ? o.x : BUS.x, y = o.y != null ? o.y : BUS.y, w = o.w || BUS.w, h = o.h || BUS.h, d = o.d || 1;
    WB.line(x, y, x + w, y, t0, 0.6 * d, P(o, { w: 7 }));
    WB.line(x, y + h, x + w, y + h, t0 + 0.1 * d, 0.6 * d, P(o, { w: 7 }));
    WB.line(x, y, x, y + h, t0 + 0.5 * d, 0.12 * d, P(o, { w: 4, color: mu })); WB.line(x + w, y, x + w, y + h, t0 + 0.55 * d, 0.12 * d, P(o, { w: 4, color: mu }));
    WB.fill(x + 3, y + 3, w - 6, h - 6, t0 + 0.4 * d, 0.5 * d, 'var(--tint)', { opacity: o.fill || 0.16, parent: o.parent });
    if (o.label) return WB.text(o.label, o.lx != null ? o.lx : x + 20, y + h + 10, t0 + 0.5 * d, { size: o.size || 40, color: mu });
  }
  // A gear (machinery): n teeth, centre (cx, cy), radius r.
  function gear(cx, cy, r, t0, o = {}) {
    const n = o.n || 8, pts = [];
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, da = Math.PI / n;
      [[a - da * 0.5, r], [a - da * 0.3, r * 1.28], [a + da * 0.3, r * 1.28], [a + da * 0.5, r]].forEach(([b, rr]) => pts.push([cx + rr * Math.cos(b), cy + rr * Math.sin(b)])); }
    WB.poly(pts, t0, o.dur || 0.6, P(o, { closed: true, amp: 0.6 }));
    WB.circle(cx, cy, r * 0.38, t0 + (o.dur || 0.6) * 0.8, 0.2, P(o, { w: 5 }));
  }
  // A table: outer frame, header line, column and row lines. cols = widths. Returns { cx(i), cy(j), x(i), y(j) } (j = 0: header).
  function grid(x, y, cols, rh, nRows, t0, o = {}) {
    const W = cols.reduce((a, b) => a + b, 0), H = rh * (nRows + 1), d = o.d || 1;
    WB.rect(x, y, W, H, t0, 0.6 * d, P(o, { w: o.w || 6 }));
    WB.line(x, y + rh, x + W, y + rh, t0 + 0.4 * d, 0.3 * d, P(o, { w: 5 }));
    let xx = x; cols.slice(0, -1).forEach((c, i) => { xx += c; WB.line(xx, y, xx, y + H, t0 + 0.5 * d + i * 0.06 * d, 0.25 * d, P(o, { w: 3, color: mu })); });
    for (let j = 2; j <= nRows; j++) WB.line(x, y + j * rh, x + W, y + j * rh, t0 + 0.6 * d + j * 0.05 * d, 0.25 * d, P(o, { w: 3, color: mu }));
    const X = (i) => x + cols.slice(0, i).reduce((a, b) => a + b, 0);
    return { x: X, y: (j) => y + j * rh, cx: (i) => X(i) + cols[i] / 2, cy: (j) => y + j * rh + rh / 2, W, H };
  }
  // ---- the scheduler board (s12-s15, s19)
  const SB = { sx: 110, sy: 170, sw: 400, sh: 150,
    tx: 90, ty: 460, cols: [200, 200, 200, 200], rh: 84, rows: 3,
    ax: 1060, ay: [170, 320, 470], aw: 250, ah: 104, ccx: 1680,
    vx: 1180, vy: 690, vw: 380, vh: 130, kx: 1720, ky: 755,
    COLS: ['step', 'status', 'attempts', 'deadline'] };
  // Each piece, timed separately; returns its labels. d speeds strokes (0.3 for a quick redraw).
  function scheduler(t0, o = {}) { const d = o.d || 1;
    WB.rect(SB.sx, SB.sy, SB.sw, SB.sh, t0, 0.5 * d, P(o, { w: 7 }));
    if (o.fill) WB.fill(SB.sx + 4, SB.sy + 4, SB.sw - 8, SB.sh - 8, t0 + 0.3 * d, 0.4 * d, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    return [WB.text('scheduler', SB.sx + SB.sw / 2, SB.sy + 18, t0 + 0.3 * d, { align: 'center', size: 50, dur: Math.max(0.2, 0.45 * d) })]; }
  function store(t0, o = {}) { const d = o.d || 1;
    const G = grid(SB.tx, SB.ty, SB.cols, SB.rh, SB.rows, t0, P(o, { d }));
    WB.arrow(260, SB.sy + SB.sh + 8, 260, SB.ty - 10, t0 - 0.2 * d, 0.35 * d, P(o, { w: 5, head: 18 }));
    const els = [WB.text('state store', 300, SB.ty - 74, t0 + 0.1 * d, { size: 44, color: mu, dur: Math.max(0.2, 0.5 * d) })];
    if (o.heads) SB.COLS.forEach((c, i) => els.push(WB.text(c, G.cx(i), SB.ty + 14, (o.heads === true ? t0 + 0.6 * d : o.heads[i]), { align: 'center', size: 40, dur: Math.max(0.15, 0.35 * d) })));
    return { G, els }; }
  function agents(at, o = {}) { const d = o.d || 1, els = [];
    SB.ay.forEach((y, i) => { if (at[i] == null) return; const t0 = at[i];
      WB.rect(SB.ax, y, SB.aw, SB.ah, t0, 0.4 * d, P(o));
      els.push(WB.text('agent', SB.ax + SB.aw / 2, y + 22, t0 + 0.25 * d, { align: 'center', size: 44, dur: Math.max(0.15, 0.3 * d) }));
      if (o.clouds !== false) { DRAW.cloud(SB.ccx, y + SB.ah / 2 + 4, t0 + 0.3 * d, P(o, { r: 1.25, w: 6 }));
        WB.arrow(SB.ax + SB.aw + 12, y + SB.ah / 2, SB.ccx - 90, y + SB.ah / 2, t0 + 0.45 * d, 0.3 * d, P(o, { w: 5, head: 18 })); }
      if (o.calls !== false) WB.arrow(SB.sx + SB.sw + 12, SB.sy + SB.sh / 2, SB.ax - 14, y + SB.ah / 2, t0 - 0.15 * d, 0.35 * d, P(o, { w: 5, head: 18 }));
    });
    return els; }
  function supervisor(t0, o = {}) { const d = o.d || 1;
    WB.rect(SB.vx, SB.vy, SB.vw, SB.vh, t0, 0.5 * d, P(o, { w: 7 }));
    if (o.fill) WB.fill(SB.vx + 4, SB.vy + 4, SB.vw - 8, SB.vh - 8, t0 + 0.3 * d, 0.4 * d, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    const els = [WB.text('supervisor', SB.vx + SB.vw / 2, SB.vy + 18, t0 + 0.3 * d, { align: 'center', size: 50, dur: Math.max(0.2, 0.45 * d) })];
    return els; }
  // ---- small pictures copied from Lessons 9.6 and 9.3
  function bell(cx, cy, s, t0, o = {}) {
    const p = (dx, dy) => `${cx + dx * s} ${cy + dy * s}`;
    WB.path(`M${p(-34, 22)} Q${p(-26, 14)} ${p(-26, -6)} Q${p(-26, -36)} ${p(0, -38)} Q${p(26, -36)} ${p(26, -6)} Q${p(26, 14)} ${p(34, 22)} Z`, t0, 0.45, P(o, { w: o.w || 5 }));
    WB.circle(cx, cy + 32 * s, 7 * s, t0 + 0.4, 0.12, P(o, { w: 4 }));
    if (o.ring) [-1, 1].forEach((k) => WB.path(`M${p(k * 42, -24)} Q${p(k * 54, -6)} ${p(k * 44, 14)}`, t0 + 0.5, 0.15, P(o, { w: 4 })));
  }
  function bolt(cx, cy, s, t0, o = {}) {
    const p = (x, y) => [cx + x * s, cy + y * s];
    WB.poly([p(12, -55), p(-26, 6), p(2, 6), p(-14, 55), p(28, -10), p(0, -10), p(12, -55)], t0, o.dur || 0.4, P(o, { closed: false, amp: 0.6, w: o.w || 6 }));
  }
  function shield(cx, cy, s, t0, o = {}) {
    const p = (dx, dy) => `${cx + dx * s} ${cy + dy * s}`;
    WB.path(`M${p(0, -45)} Q${p(20, -32)} ${p(38, -34)} L${p(38, 0)} Q${p(36, 30)} ${p(0, 46)} Q${p(-36, 30)} ${p(-38, 0)} L${p(-38, -34)} Q${p(-20, -32)} ${p(0, -45)}`, t0, 0.5, P(o));
  }
  function book(cx, y, w, h, t0, o = {}) {
    const hw = w / 2;
    WB.poly([[cx, y + 10], [cx - hw * 0.5, y - 6], [cx - hw, y], [cx - hw, y + h], [cx - hw * 0.5, y + h - 6], [cx, y + h + 10]], t0, 0.5, P(o, { amp: 1 }));
    WB.poly([[cx, y + 10], [cx + hw * 0.5, y - 6], [cx + hw, y], [cx + hw, y + h], [cx + hw * 0.5, y + h - 6], [cx, y + h + 10]], t0 + 0.3, 0.5, P(o, { amp: 1 }));
    WB.line(cx, y + 10, cx, y + h + 10, t0 + 0.6, 0.2, P(o, { w: 4 }));
    const n = o.lines == null ? 3 : o.lines;
    for (let k = 0; k < n; k++) { const yy = y + h * (0.25 + (k * 0.6) / Math.max(1, n - 1));
      WB.line(cx - hw * 0.82, yy, cx - hw * 0.15, yy, t0 + 0.8 + k * 0.12, 0.2, P(o, { w: 4, color: mu }));
      WB.line(cx + hw * 0.15, yy, cx + hw * 0.82, yy, t0 + 0.8 + (k + n) * 0.12, 0.2, P(o, { w: 4, color: mu })); }
  }
  function door(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    WB.circle(x + w * 0.8, y + h * 0.55, Math.max(6, w * 0.05), t0 + 0.45, 0.15, P(o, { w: 5 }));
  }
  function eye(cx, cy, w, t0, o = {}) {
    const h = w * 0.36;
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy - h * 1.4} ${cx + w / 2} ${cy}`, t0, 0.35, P(o));
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy + h * 1.4} ${cx + w / 2} ${cy}`, t0 + 0.25, 0.35, P(o));
    WB.circle(cx, cy, h * 0.55, t0 + 0.5, 0.3, P(o));
  }
  // A static magnifier: lens centre (x, y), radius r, handle down-right.
  function mag(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  window.L4 = { mnote, fiddle, dancer, clipboard, coordinator, BUS, bus, gear, grid, SB, scheduler, store, agents, supervisor, bell, bolt, shield, book, door, eye, mag };
})();
// The scheduler board as s12 leaves it (scheduler with its mini line, state store with headers, first row tinted,
// cell pictures, more rows), drawn at t0 with stroke speed d (0.3 = a quick redraw for a cut). Returns { G, CK, els }.
(function () {
  const mu = 'var(--muted)';
  L4.board = function (t0, o = {}) {
    const SB = L4.SB, d = o.d || 0.3, els = [];
    const sEls = L4.scheduler(t0, { d, parent: o.sparent }); els.push(...sEls);
    const mx = (k) => SB.sx + 48 + k * 66, sp = o.sparent ? { parent: o.sparent } : {};
    [0, 1, 2, 3, 4].forEach((k) => WB.rect(mx(k), 264, 40, 30, t0 + 0.1 + k * 0.03, 0.1, { w: 4, ...sp }));
    [0, 1, 2, 3].forEach((k) => WB.arrow(mx(k) + 44, 279, mx(k + 1) - 4, 279, t0 + 0.2 + k * 0.03, 0.06, { w: 3, head: 9, ...sp }));
    const S = L4.store(t0 + 0.1, { d, heads: true }); els.push(...S.els); const G = S.G;
    WB.fill(SB.tx + 4, G.y(1) + 4, G.W - 8, SB.rh - 8, t0 + 0.3, 0.2, 'var(--tint)', { opacity: 0.3 });
    const cy = G.cy(1);
    WB.rect(G.cx(0) - 30, cy - 20, 60, 40, t0 + 0.3, 0.1, { w: 5 });
    WB.circle(G.cx(1), cy, 16, t0 + 0.32, 0.1, { w: 5 });
    SC.again(G.cx(2), cy, 22, t0 + 0.34, { w: 5, hl: 12 });
    const CK = SC.clock(G.cx(3), cy, 28, t0 + 0.36, { w: 5 });
    [2, 3].forEach((j) => [0, 1, 2, 3].forEach((i) => WB.line(G.cx(i) - 40, G.cy(j), G.cx(i) + 40, G.cy(j), t0 + 0.3 + j * 0.03 + i * 0.02, 0.08, { w: 4, color: mu })));
    return { G, CK, els, sEls };
  };
})();
// ---- Part 6: Lesson 11.6's own drawings (L6).
// Visual threads: the town halls and the community centre with its booking sheet (s01-s03, echoed in s07);
// the compute unit (machine box: header band with two lights) and job chips (small tinted boxes) (s04-s07,
// s11, s13-s17); the five-question strip of Lesson 10.3 on top of the pattern scenes (s06-s11); day bars
// (a strip for one day, busy stretches tinted) (s06-s08, s14).
// padlock, calendar, chart, noEntry, stopwatch, balance, tilt copied from Lesson 10.8; key from Lesson 9.3.
(function () {
  const mu = 'var(--muted)', P = (o, e = {}) => ({ w: 6, ...o, ...e });
  // A small hall: walls, pitched roof, door. (x, y) = bottom-left corner; w x h = walls.
  function hall(x, y, w, h, t0, o = {}) {
    const d = o.d || 1;
    WB.poly([[x, y], [x, y - h], [x + w, y - h], [x + w, y]], t0, 0.5 * d, P(o, { amp: 1, w: o.w || 7 }));
    WB.poly([[x - 22, y - h + 4], [x + w / 2, y - h - w * 0.42], [x + w + 22, y - h + 4]], t0 + 0.35 * d, 0.4 * d, P(o, { amp: 1, w: o.w || 7 }));
    WB.poly([[x + w * 0.38, y], [x + w * 0.38, y - h * 0.42], [x + w * 0.62, y - h * 0.42], [x + w * 0.62, y]], t0 + 0.6 * d, 0.3 * d, P(o, { w: 5, amp: 0.6 }));
    if (o.ground !== false) WB.line(x - 40, y, x + w + 40, y, t0 + 0.1 * d, 0.4 * d, P(o, { w: 5, color: mu }));
  }
  // A chess pawn standing on by.
  function pawn(cx, by, s, t0, o = {}) {
    WB.circle(cx, by - 92 * s, 18 * s, t0, 0.25, P(o));
    WB.poly([[cx - 10 * s, by - 74 * s], [cx - 24 * s, by - 22 * s], [cx + 24 * s, by - 22 * s], [cx + 10 * s, by - 74 * s]], t0 + 0.2, 0.3, P(o, { amp: 0.5 }));
    WB.rect(cx - 34 * s, by - 22 * s, 68 * s, 22 * s, t0 + 0.4, 0.25, P(o, { amp: 0.5 }));
  }
  // Heat: three wavy lines rising from y (bottom), centred on cx.
  function heat(cx, y, s, t0, o = {}) {
    [-1, 0, 1].forEach((k) => { const x = cx + k * 30 * s;
      WB.path(`M${x} ${y} Q${x - 14 * s} ${y - 20 * s} ${x} ${y - 40 * s} Q${x + 14 * s} ${y - 60 * s} ${x} ${y - 80 * s}`, t0 + (k + 1) * 0.1, 0.3, P(o, { w: o.w || 5 })); });
  }
  function key(x, y, s, t0, o = {}) {
    WB.circle(x, y, 18 * s, t0, 0.3, P(o));
    WB.line(x + 18 * s, y, x + 80 * s, y, t0 + 0.25, 0.2, P(o));
    WB.poly([[x + 62 * s, y], [x + 62 * s, y + 16 * s]], t0 + 0.4, 0.1, P(o, { amp: 0.4 }));
    WB.poly([[x + 76 * s, y], [x + 76 * s, y + 20 * s]], t0 + 0.45, 0.1, P(o, { amp: 0.4 }));
  }
  // A wrench: handle from (x, y) up-right, open jaw at the top end.
  function wrench(x, y, s, t0, o = {}) {
    const ex = x + 60 * s, ey = y - 60 * s, r = 20 * s;
    WB.line(x, y, ex, ey, t0, 0.25, P(o, { w: o.w || 9 }));
    WB.path(`M${ex + r * 0.2} ${ey - r * 1.1} A${r} ${r} 0 1 0 ${ex + r * 1.1} ${ey - r * 0.2}`, t0 + 0.2, 0.3, P(o, { w: o.w ? o.w - 2 : 7 }));
  }
  // A compute unit: a machine box with a header band and two lights. Returns nothing.
  function unit(x, y, w, h, t0, o = {}) {
    const d = o.d || 1, hb = o.hb || 40;
    WB.rect(x, y, w, h, t0, 0.5 * d, P(o, { w: o.w || 7 }));
    WB.line(x + 4, y + hb, x + w - 4, y + hb, t0 + 0.35 * d, 0.25 * d, P(o, { w: 4, color: o.color || mu }));
    [0, 1].forEach((k) => WB.circle(x + 26 + k * 28, y + hb / 2, 7, t0 + 0.45 * d + k * 0.05, 0.12 * d, P(o, { w: 4 })));
    if (o.fill) WB.fill(x + 4, y + hb + 3, w - 8, h - hb - 7, t0 + 0.4 * d, 0.4 * d, 'var(--tint)', { opacity: o.fill, parent: o.parent });
  }
  // A job chip: a small tinted box with a label. Returns the label element.
  function job(x, y, w, h, label, t0, o = {}) {
    const d = o.d || 1;
    WB.rect(x, y, w, h, t0, 0.35 * d, P(o, { w: o.w || 5, amp: 1 }));
    WB.fill(x + 3, y + 3, w - 6, h - 6, t0 + 0.2 * d, 0.3 * d, 'var(--tint)', { opacity: o.fill || 0.4, parent: o.parent });
    if (label) return WB.text(label, x + w / 2, y + h / 2 - (o.size || 38) * 0.62, t0 + 0.2 * d, { align: 'center', size: o.size || 38, color: o.lc, dur: o.ld });
  }
  // A day bar: an outlined strip with tinted busy stretches (segs = [[from, to], ...] as fractions). Returns the fills.
  function dayBar(x, y, w, h, segs, t0, o = {}) {
    const d = o.d || 1;
    WB.rect(x, y, w, h, t0, 0.4 * d, P(o, { w: o.w || 4, amp: 0.6 }));
    return segs.map(([a, b], i) => WB.fill(x + 3 + a * (w - 6), y + 3, Math.max(6, (b - a) * (w - 6)), h - 6, (o.at ? o.at[i] : t0 + 0.35 * d + i * 0.1 * d), 0.3 * d, o.color || 'var(--ink)', { opacity: o.op || 0.55, parent: o.parent }));
  }
  // A log page: small document; metric: three small bars.
  function logIcon(x, y, s, t0, o = {}) { DRAW.doc(x, y, 54 * s, 70 * s, t0, P(o, { w: o.w || 5, lines: 3 })); }
  function metric(x, y, s, t0, o = {}) {
    WB.poly([[x, y], [x, y + 64 * s], [x + 70 * s, y + 64 * s]], t0, 0.3, P(o, { w: o.w || 5, amp: 0.5 }));
    [0.4, 0.75, 0.55].forEach((v, i) => WB.line(x + 16 * s + i * 20 * s, y + 60 * s, x + 16 * s + i * 20 * s, y + 60 * s - v * 56 * s, t0 + 0.25 + i * 0.08, 0.15, P(o, { w: 7 })));
  }
  // Copied from Lesson 10.8.
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); WB.line(cx, cy + 3 * s, cx, cy + 16 * s, t0 + 0.7, 0.1, P(o, { w: 4 }));
  }
  function calendar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o)); WB.line(x, y + h * 0.26, x + w, y + h * 0.26, t0 + 0.3, 0.15, P(o, { w: 5 }));
    [0.3, 0.7].forEach((f, k) => WB.line(x + w * f, y - 12, x + w * f, y + 12, t0 + 0.35 + k * 0.05, 0.08, P(o, { w: 5 })));
    if (o.grid !== false) for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) WB.line(x + w * (0.12 + c * 0.21), y + h * (0.48 + r * 0.26), x + w * (0.22 + c * 0.21), y + h * (0.48 + r * 0.26), t0 + 0.4 + (r * 4 + c) * 0.03, 0.06, P(o, { w: 4, color: mu }));
  }
  function chart(x, y, w, h, pts, t0, o = {}) {
    WB.poly([[x, y], [x, y + h], [x + w, y + h]], t0, 0.35, P(o, { w: o.w || 5, amp: 0.6 }));
    WB.poly(pts.map(([a, b]) => [x + 10 + a * (w - 20), y + h - 8 - b * (h - 16)]), t0 + 0.3, o.dur || 0.6, P(o, { w: 5, amp: 0.4 }));
  }
  function noEntry(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    WB.line(cx - r * 0.62, cy + r * 0.62, cx + r * 0.62, cy - r * 0.62, t0 + 0.3, 0.2, P(o));
  }
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.35, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.4, 0.1, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.68, t0 + 0.45, 0.2, P(o, { parent: g, w: 5 }));
    WB.circle(cx, cy, 5, t0 + 0.5, 0.1, P(o, { w: 4 }));
    return g;
  }
  function balance(cx, top, half, t0, o = {}) {
    const g = o.parent || WB.group();
    WB.line(cx, top, cx, top + 170, t0, 0.3, { w: 7, parent: g }); WB.line(cx - 70, top + 172, cx + 70, top + 172, t0 + 0.2, 0.25, { w: 7, parent: g });
    const beam = WB.group(); g.appendChild(beam); WB.line(cx - half, top, cx + half, top, t0 + 0.3, 0.35, { w: 7, parent: beam });
    const pan = (sx) => { const pg = WB.group(); g.appendChild(pg); const x = cx + sx * half;
      WB.poly([[x - 70, top + 90], [x, top + 4], [x + 70, top + 90]], t0 + 0.5, 0.3, { w: 4, color: mu, parent: pg, amp: 0.5 });
      WB.path(`M${x - 84} ${top + 90} Q${x} ${top + 130} ${x + 84} ${top + 90} Z`, t0 + 0.7, 0.3, { w: 6, parent: pg }); return pg; };
    return { beam, L: pan(-1), R: pan(1), cx, top, half };
  }
  function tilt(b, deg) { b.beam.setAttribute('transform', `rotate(${deg} ${b.cx} ${b.top})`);
    const dy = Math.sin(deg * Math.PI / 180) * b.half; b.L.setAttribute('transform', `translate(0 ${-dy})`); b.R.setAttribute('transform', `translate(0 ${dy})`); }
  window.L6 = { hall, pawn, heat, key, wrench, unit, job, dayBar, logIcon, metric, padlock, calendar, chart, noEntry, stopwatch, balance, tilt, mu, P };
})();
