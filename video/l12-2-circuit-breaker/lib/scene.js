// Project-only drawings for Lesson 12.2 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Parts 1-2 copied from Lesson 11.2's lib/scene.js (SC: fader, dashes, arcs, tokens, tracks; S10: five-question strip,
// hourglass, magnifier, worker, fly, lock, qtoken; S11: key, heart, stopwatch, screen, provider cloud, token).
// Part 3 (S12) is this lesson's own: the breaker switch, fuse panel, kettle, lamp, TV, bell, shield, bolt, flame, pause.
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

// ---- Part 2: this lesson's own drawings (S11).
// Visual threads: the co-driver / sidecar seat (s01-s03); the five-question strip on top of every pattern scene;
// the service box with a small attached helper box inside one dashed outline (sidecar: below the service,
// ambassador: on the right, on the outgoing arrow); the model provider is a big cloud on the right.
(function () {
  const mu = 'var(--muted)', P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // Rally car seen from above, nose to the right, centre (cx, cy). Returns seat positions.
  function car(cx, cy, t0, o = {}) {
    const L = 380, Wd = 170, x0 = cx - L, x1 = cx + L, y0 = cy - Wd, y1 = cy + Wd;
    WB.path(`M${x0 + 40} ${y0} L${x1 - 90} ${y0} Q${x1 + 6} ${y0 + 10} ${x1 + 10} ${cy - 70} L${x1 + 10} ${cy + 70} Q${x1 + 6} ${y1 - 10} ${x1 - 90} ${y1} L${x0 + 40} ${y1} Q${x0} ${y1} ${x0} ${y1 - 40} L${x0} ${y0 + 40} Q${x0} ${y0} ${x0 + 40} ${y0} Z`, t0, 0.9, P(o, { w: 7 }));
    [[x0 + 70, y0 - 26], [x0 + 70, y1 + 2], [x1 - 200, y0 - 26], [x1 - 200, y1 + 2]].forEach(([x, y], k) => WB.rect(x, y, 120, 24, t0 + 0.6 + k * 0.08, 0.25, P(o, { w: 5 })));
    WB.path(`M${cx + 190} ${y0 + 22} Q${cx + 225} ${cy} ${cx + 190} ${y1 - 22}`, t0 + 0.8, 0.3, P(o, { w: 5 }));
    return { driver: [cx + 30, cy - 85], co: [cx + 30, cy + 85], wheel: [cx + 120, cy - 85] };
  }
  // A head seen from above (circle) with a seat back behind it.
  function seat(x, y, t0, o = {}) {
    WB.path(`M${x - 50} ${y - 52} Q${x - 70} ${y} ${x - 50} ${y + 52}`, t0, 0.25, P(o, { w: 5, color: o.seatColor || mu }));
    WB.circle(x, y, 36, t0 + 0.15, 0.3, P(o, { w: 7 }));
  }

  // Motorbike with a sidecar, side view; rear wheel centre at (x, y). s scales. Returns the sidecar's box.
  function bike(x, y, t0, o = {}) {
    const s = o.s || 1, q = (e = {}) => P(o, { w: 7, ...e }), X = (d) => x + d * s, Y = (d) => y + d * s;
    WB.circle(X(0), Y(0), 62 * s, t0, 0.4, q());
    WB.circle(X(330), Y(0), 62 * s, t0 + 0.15, 0.4, q());
    WB.poly([[X(0), Y(0)], [X(110), Y(-110)], [X(240), Y(-110)], [X(330), Y(0)]], t0 + 0.4, 0.4, q({ amp: 0.8 }));
    WB.poly([[X(90), Y(-120)], [X(200), Y(-130)]], t0 + 0.7, 0.2, q({ w: 12, amp: 0.4 }));        // seat
    WB.poly([[X(270), Y(-110)], [X(300), Y(-190)], [X(340), Y(-200)]], t0 + 0.8, 0.25, q({ amp: 0.5 }));   // fork + bar
    return { s };
  }
  // The sidecar: a tub on its own wheel, drawn in front of the bike (to the left in the picture: x0 is its left edge).
  function tub(x0, y, t0, o = {}) {
    const s = o.s || 1, q = (e = {}) => P(o, { w: 7, ...e }), X = (d) => x0 + d * s, Y = (d) => y + d * s;
    WB.path(`M${X(0)} ${Y(-120)} Q${X(10)} ${Y(-20)} ${X(80)} ${Y(-20)} L${X(250)} ${Y(-20)} Q${X(300)} ${Y(-40)} ${X(300)} ${Y(-120)} Z`, t0, 0.6, q());
    WB.circle(X(150), Y(10), 44 * s, t0 + 0.4, 0.35, q());
    WB.poly([[X(30), Y(-120)], [X(60), Y(-170)]], t0 + 0.6, 0.15, q({ w: 5 }));   // screen
  }

  // Service box with a small helper box attached, inside a dashed outline (one machine).
  // side: 'bottom' (sidecar under the service) or 'right' (ambassador on the outgoing side).
  // Returns the geometry: { sx, sy, sw, sh, hx, hy, hw, hh, ox, oy, ow, oh }.
  function unit(x, y, t0, o = {}) {
    const sw = o.sw || 260, sh = o.sh || 130, hw = o.hw || (o.side === 'right' ? 200 : sw), hh = o.hh || 80, pad = o.pad == null ? 22 : o.pad;
    const right = o.side === 'right';
    const hx = right ? x + sw : x, hy = right ? y + (sh - (o.hh || sh)) / 2 : y + sh;
    const H = right ? (o.hh || sh) : hh;
    const g = { sx: x, sy: y, sw, sh, hx, hy, hw, hh: H, cx: x + sw / 2 };
    WB.rect(x, y, sw, sh, t0, 0.45, P(o, { w: o.w || 6 }));
    let lab = null, hlab = null;
    if (o.label) lab = WB.text(o.label, x + sw / 2, y + sh / 2 - (o.size || 42) * 0.62, t0 + 0.3, { align: 'center', size: o.size || 42 });
    if (!o.noHelper) {
      WB.rect(hx, hy, hw, H, (o.ht == null ? t0 + 0.4 : o.ht), 0.4, P(o, { w: o.w || 6, color: o.hc }));
      if (o.hfill !== false) WB.fill(hx + 4, hy + 4, hw - 8, H - 8, (o.ht == null ? t0 + 0.4 : o.ht) + 0.3, 0.4, 'var(--tint)', { opacity: o.hfill || 0.3, parent: o.parent });
      if (o.hlabel) hlab = WB.text(o.hlabel, hx + hw / 2, hy + H / 2 - (o.hsize || 36) * 0.62, (o.ht == null ? t0 + 0.4 : o.ht) + 0.3, { align: 'center', size: o.hsize || 36, color: o.hlc });
    }
    const ox = x - pad, oy = y - pad, ow = (right ? sw + hw : sw) + 2 * pad, oh = (right ? sh : sh + H) + 2 * pad;
    if (o.outline !== false) SC.dashRect(ox, oy, ow, oh, (o.ot == null ? t0 + 0.6 : o.ot), 0.8, { w: 4, color: mu, parent: o.parent });
    return Object.assign(g, { ox, oy, ow, oh, lab, hlab });
  }

  // Chore icons, centred at (cx, cy), s = 1 is about 90 px.
  function logIcon(cx, cy, s, t0, o = {}) { DRAW.doc(cx - 34 * s, cy - 44 * s, 68 * s, 88 * s, t0, P(o, { w: o.w || 5 })); }
  function bars(cx, cy, s, t0, o = {}) {
    WB.poly([[cx - 44 * s, cy - 44 * s], [cx - 44 * s, cy + 40 * s], [cx + 46 * s, cy + 40 * s]], t0, 0.35, P(o, { w: o.w || 5, amp: 0.5 }));
    [[-24, 28], [0, 52], [24, 72]].forEach(([dx, h], k) => WB.line(cx + dx * s, cy + 34 * s, cx + dx * s, cy + (34 - h) * s, t0 + 0.3 + k * 0.1, 0.15, P(o, { w: (o.w || 5) + 5 })));
  }
  function lock(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 18 * s} ${cy - 6 * s} L${cx - 18 * s} ${cy - 22 * s} A${18 * s} ${18 * s} 0 0 1 ${cx + 18 * s} ${cy - 22 * s} L${cx + 18 * s} ${cy - 6 * s}`, t0, 0.3, P(o, { w: o.w || 5 }));
    WB.rect(cx - 30 * s, cy - 6 * s, 60 * s, 46 * s, t0 + 0.25, 0.3, P(o, { w: o.w || 5 }));
    WB.circle(cx, cy + 16 * s, 4 * s, t0 + 0.5, 0.12, P(o, { w: 4 }));
  }
  function chore(i, cx, cy, s, t0, o = {}) { return [logIcon, bars, lock][i](cx, cy, s, t0, o); }
  // A key: bow at (x, y), shaft to the right.
  function key(x, y, s, t0, o = {}) {
    WB.circle(x, y, 18 * s, t0, 0.3, P(o));
    WB.line(x + 18 * s, y, x + 80 * s, y, t0 + 0.25, 0.2, P(o));
    WB.poly([[x + 62 * s, y], [x + 62 * s, y + 16 * s]], t0 + 0.4, 0.1, P(o, { amp: 0.4 }));
    WB.poly([[x + 76 * s, y], [x + 76 * s, y + 20 * s]], t0 + 0.45, 0.1, P(o, { amp: 0.4 }));
  }
  // A heart (alive). Centre (cx, cy), s scale (1 = about 80 px wide).
  function heart(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    return WB.path(`M${k(0, 36)} C${k(-24, 18)} ${k(-44, 4)} ${k(-40, -16)} C${k(-36, -38)} ${k(-8, -40)} ${k(0, -18)} C${k(8, -40)} ${k(36, -38)} ${k(40, -16)} C${k(44, 4)} ${k(24, 18)} ${k(0, 36)}`, t0, 0.6, P(o));
  }
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.35, 0.1, P(o)); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t0 + 0.45, 0.15, P(o, { w: 5 }));
  }
  function noEntry(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    WB.line(cx - r * 0.62, cy + r * 0.62, cx + r * 0.62, cy - r * 0.62, t0 + 0.3, 0.2, P(o));
  }
  function eye(cx, cy, w, t0, o = {}) {
    const h = w * 0.36;
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy - h * 1.4} ${cx + w / 2} ${cy}`, t0, 0.35, P(o));
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy + h * 1.4} ${cx + w / 2} ${cy}`, t0 + 0.25, 0.35, P(o));
    WB.circle(cx, cy, h * 0.55, t0 + 0.5, 0.3, P(o));
  }
  // A monitoring screen with a stand and a little line chart on it.
  function screen(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o, { w: o.w || 6 }));
    WB.line(x + w / 2, y + h, x + w / 2, y + h + 26, t0 + 0.35, 0.12, P(o));
    WB.line(x + w / 2 - 50, y + h + 26, x + w / 2 + 50, y + h + 26, t0 + 0.42, 0.12, P(o));
    WB.poly([[x + w * 0.12, y + h * 0.72], [x + w * 0.35, y + h * 0.45], [x + w * 0.55, y + h * 0.6], [x + w * 0.85, y + h * 0.28]], t0 + 0.5, 0.35, P(o, { w: 4, amp: 0.5 }));
  }
  // An open book (shared code library).
  function book(cx, y, w, h, t0, o = {}) {
    const hw = w / 2;
    WB.poly([[cx, y + 10], [cx - hw * 0.5, y - 6], [cx - hw, y], [cx - hw, y + h], [cx - hw * 0.5, y + h - 6], [cx, y + h + 10]], t0, 0.5, P(o, { amp: 1 }));
    WB.poly([[cx, y + 10], [cx + hw * 0.5, y - 6], [cx + hw, y], [cx + hw, y + h], [cx + hw * 0.5, y + h - 6], [cx, y + h + 10]], t0 + 0.3, 0.5, P(o, { amp: 1 }));
    WB.line(cx, y + 10, cx, y + h + 10, t0 + 0.6, 0.2, P(o, { w: 4 }));
    for (let k = 0; k < 3; k++) { const yy = y + h * (0.28 + k * 0.24);
      WB.line(cx - hw * 0.8, yy, cx - hw * 0.18, yy, t0 + 0.7 + k * 0.08, 0.15, P(o, { w: 4, color: mu }));
      WB.line(cx + hw * 0.18, yy, cx + hw * 0.8, yy, t0 + 0.95 + k * 0.08, 0.15, P(o, { w: 4, color: mu })); }
  }
  // The model provider: a big cloud with a label under it.
  function provider(cx, cy, t0, o = {}) {
    DRAW.cloud(cx, cy, t0, P(o, { r: o.r || 2.1, w: o.w || 7 }));
    if (o.label !== false) return WB.text(o.label || 'model provider', cx, cy + 28 * (o.r || 2.1) + 14, t0 + 0.4, { align: 'center', size: o.size || 42 });
  }
  // A plain token (a call / a log line) for SC.place: a filled dot with a ring.
  function token(parent, o = {}) {
    const NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g'), r = o.r || 14;
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', r); c.setAttribute('fill', o.color || 'var(--ink)'); g.appendChild(c);
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  window.S11 = { car, seat, bike, tub, unit, logIcon, bars, lock, chore, key, heart, stopwatch, noEntry, eye, screen, book, provider, token, mu, P };
})();

// ---- Part 3: this lesson's own drawings (S12).
// Visual threads: the knife-switch symbol is the breaker everywhere (fuse box in s01, the box in front of the call
// from s02 on, the diagram symbol in s12, the pipeline in s13-s16). Its blade is a group the scene rotates:
// 0 = closed, about -38 = open, about -16 = half-open. s04-s07 share one lane (app -> breaker -> service) and
// one row of three states (closed, open, half-open) at the bottom.
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)', P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // Knife switch centred at (cx, cy), contact gap L. Returns { g, set(deg), lx, ly } (blade pivots on the left contact).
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
  // The breaker as a box in front of a call: rect with the switch inside. Returns the switch.
  function box(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o, { w: o.w || 6 }));
    if (o.fill) WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.3, 0.4, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    return sw(x + w / 2, y + h / 2 + (o.dy || 10), Math.min(w * 0.5, 150), o.swAt != null ? o.swAt : t0 + 0.3, { ...o, stub: o.stub == null ? Math.min(w * 0.14, 40) : o.stub, w: o.sw || 6 });
  }
  // Lever angle from keys [[t, deg], ...] with a quick ease between them.
  function lever(S, keys, t, dur = 0.25) {
    let a = keys[0][1];
    for (let i = 1; i < keys.length; i++) a += (keys[i][1] - a) * MG.prog(t, keys[i][0], keys[i][2] || dur, 'outBack');
    S.set(a);
  }

  // ---- the lane for s04-s07: app -> breaker -> service (cloud)
  const LN = { ax: 120, ay: 270, aw: 280, ah: 150, bx: 690, by: 260, bw: 280, bh: 170, y: 345, cx: 1600, cy: 340 };
  function lane(t0, d = 1, o = {}) {
    const g = o.parent;
    DRAW.box(LN.ax, LN.ay, LN.aw, LN.ah, null, t0, { w: 6, parent: g });
    const la = WB.text('app', LN.ax + LN.aw / 2, LN.ay + LN.ah / 2 - 28, t0 + 0.2 * d, { align: 'center', size: 46 });
    WB.arrow(LN.ax + LN.aw + 6, LN.y, LN.bx - 8, LN.y, t0 + 0.3 * d, 0.3 * d, { w: 5, head: 18, parent: g });
    const bt = o.boxAt != null ? o.boxAt : t0 + 0.4 * d;
    const S = box(LN.bx, LN.by, LN.bw, LN.bh, bt, { parent: g, fill: o.fill, swAt: o.swAt != null ? o.swAt : bt + 0.3 * d });
    const lb = WB.text('breaker', LN.bx + LN.bw / 2, LN.by - 68, o.lbAt != null ? o.lbAt : bt + 0.2 * d, { align: 'center', size: 42, color: mu });
    WB.arrow(LN.bx + LN.bw + 8, LN.y, LN.cx - 140, LN.y, t0 + 0.6 * d, 0.35 * d, { w: 5, head: 18, parent: g });
    DRAW.cloud(LN.cx, LN.cy, t0 + 0.7 * d, { r: 2.1, w: 7, parent: g });
    const lc = WB.text('service', LN.cx, LN.cy + 74, t0 + 0.9 * d, { align: 'center', size: 42 });
    return { S, els: [la, lb, lc] };
  }
  // ---- the three states row (s04-s07)
  const ST = { y: 770, xs: [520, 960, 1400], rx: 125, ry: 52, names: ['closed', 'open', 'half-open'] };
  function states(t0, d = 1, o = {}) {
    const g = o.parent || WB.group(), glows = [], els = [];
    ST.xs.forEach((x, i) => {
      const gl = document.createElementNS(NS, 'ellipse');
      Object.entries({ cx: x, cy: ST.y, rx: ST.rx - 6, ry: ST.ry - 5, fill: 'var(--tint)' }).forEach(([k, v]) => gl.setAttribute(k, v));
      gl.style.opacity = 0; g.insertBefore(gl, g.firstChild); glows.push(gl);
      WB.circle(x, ST.y, ST.rx, t0 + i * 0.35 * d, 0.45 * d, { ry: ST.ry, w: 6, amp: 2, parent: g });
      els.push(WB.text(ST.names[i], x, ST.y - 27, t0 + i * 0.35 * d + 0.2, { align: 'center', size: 42 }));
    });
    return { g, glows, els };
  }
  // Arrows between states: 'trip' closed->open, 'wait' open->half-open, 'close' half-open->closed, 'reopen' half-open->open.
  function stArrow(k, t0, o = {}) {
    const [a, b, c] = ST.xs, y = ST.y, q = { w: 5, hl: 18, parent: o.parent, color: o.color };
    if (k === 'trip') WB.arrow(a + ST.rx + 8, y, b - ST.rx - 10, y, t0, 0.35, { w: 5, head: 18, parent: o.parent, color: o.color });
    if (k === 'wait') WB.arrow(b + ST.rx + 8, y, c - ST.rx - 10, y, t0, 0.35, { w: 5, head: 18, parent: o.parent, color: o.color });
    if (k === 'close') SC.arc(c - 40, y - ST.ry - 4, a + 40, y - ST.ry - 6, -110, t0, 0.6, q);
    if (k === 'reopen') SC.arc(c - 60, y + ST.ry, b + 60, y + ST.ry + 2, 46, t0, 0.45, q);
  }

  // ---- small pictures
  // A kettle, base centre (cx, by), s = 1 is about 150 px wide.
  function kettle(cx, by, s, t0, o = {}) {
    const p = (x, y) => [cx + x * s, by + y * s];
    WB.poly([p(-60, 0), p(60, 0), p(46, -110), p(-46, -110), p(-60, 0)], t0, 0.5, P(o, { amp: 0.8 }));
    WB.poly([p(-46, -70), p(-92, -96), p(-104, -120)], t0 + 0.4, 0.25, P(o, { amp: 0.5 }));                    // spout
    WB.path(`M${p(40, -100).join(' ')} Q${p(110, -100).join(' ')} ${p(54, -24).join(' ')}`, t0 + 0.5, 0.3, P(o));   // handle
    WB.line(p(-20, -122)[0], p(-20, -122)[1], p(20, -122)[0], p(20, -122)[1], t0 + 0.65, 0.15, P(o, { w: (o.w || 6) + 2 }));
  }
  // A floor lamp: shade at top, stand down to by. Returns the bulb centre.
  function lamp(cx, by, s, t0, o = {}) {
    const p = (x, y) => [cx + x * s, by + y * s];
    WB.poly([p(-50, -190), p(50, -190), p(70, -130), p(-70, -130), p(-50, -190)], t0, 0.45, P(o, { amp: 0.7 }));
    WB.line(cx, by - 130 * s, cx, by, t0 + 0.35, 0.25, P(o));
    WB.line(cx - 40 * s, by, cx + 40 * s, by, t0 + 0.55, 0.15, P(o));
    return [cx, by - 110 * s];
  }
  // A television on a small stand. (x, y) top-left of the screen.
  function tv(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    WB.poly([[x + w / 2 - 40, y + h + 34], [x + w / 2, y + h], [x + w / 2 + 40, y + h + 34]], t0 + 0.4, 0.2, P(o, { amp: 0.4 }));
  }
  // Light rays round (cx, cy).
  function rays(cx, cy, r, t0, o = {}) {
    [-150, -110, -70, -30].forEach((a, k) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
      WB.line(cx + c * r, cy + s * r, cx + c * (r + 34), cy + s * (r + 34), t0 + k * 0.08, 0.12, P(o, { w: 5 })); });
  }
  // A flame, base centre (cx, by).
  function flame(cx, by, s, t0, o = {}) {
    const p = (x, y) => `${cx + x * s} ${by + y * s}`;
    WB.path(`M${p(0, 0)} C${p(-40, 0)} ${p(-44, -40)} ${p(-20, -70)} C${p(-14, -50)} ${p(-4, -46)} ${p(0, -52)} C${p(-6, -76)} ${p(6, -96)} ${p(20, -110)} C${p(18, -80)} ${p(46, -60)} ${p(38, -30)} C${p(34, -8)} ${p(18, 0)} ${p(0, 0)}`, t0, 0.5, P(o));
  }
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
  // Pause sign: two thick bars.
  function pause(cx, cy, s, t0, o = {}) {
    WB.line(cx - 16 * s, cy - 30 * s, cx - 16 * s, cy + 30 * s, t0, 0.2, P(o, { w: o.w || 12, amp: 0.3 }));
    WB.line(cx + 16 * s, cy - 30 * s, cx + 16 * s, cy + 30 * s, t0 + 0.15, 0.2, P(o, { w: o.w || 12, amp: 0.3 }));
  }
  // A spinner: an open arc in a group the scene turns (rotate about cx, cy).
  function spinner(cx, cy, r, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    const pts = [...Array(17)].map((_, k) => { const a = k / 16 * Math.PI * 1.5; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.5), t0, 0.35, { w: o.w || 6, parent: g, color: o.color });
    return g;
  }
  // A result mark for counting windows: tick or cross centred at (cx, cy).
  function mark(ok, cx, cy, t0, o = {}) {
    if (ok) WB.poly([[cx - 16, cy], [cx - 4, cy + 14], [cx + 18, cy - 16]], t0, 0.2, P(o, { w: o.w || 6, amp: 0.4 }));
    else DRAW.cross(cx, cy, 13, t0, P(o, { w: o.w || 6 }));
  }
  window.S12 = { sw, box, lever, LN, lane, ST, states, stArrow, kettle, lamp, tv, rays, flame, bell, bolt, shield, pause, spinner, mark, mu, P };
})();
