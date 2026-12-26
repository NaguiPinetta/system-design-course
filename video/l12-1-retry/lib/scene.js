// Project-only drawings for Lesson 12.1 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Part 1 (SC) copied from Lesson 10.4's lib/scene.js (fader, dashes, arcs, track, ticket, queue, clock, again ...),
// plus small icons from Lessons 9.1 (handset, stopwatch, restart) and 10.4 (bolt, hourglass, magnifier, five-question strip).
// Part 2 (R12) is Module 12's own visual thread, meant for 12.2-12.4 to copy: the caller -> service call line,
// error chips, the retry arrow and its crossed-out form, the backoff timeline, the circuit-breaker switch, a key.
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
  function dashArc(x1, y1, x2, y2, bend, t0, dur, o = {}) {
    const n = o.n || 16;
    for (let k = 0; k < n; k++) {
      const [ax, ay] = arcAt(x1, y1, x2, y2, bend, k / n), [bx, by] = arcAt(x1, y1, x2, y2, bend, (k + 0.6) / n);
      WB.line(ax, ay, bx, by, t0 + (dur * k) / n, Math.max(0.05, dur / n), P(o, { amp: 0.4 }));
    }
    if (o.head === false) return;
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
  // Keyframed placement: keys [[t, x, y, op, s?], ...]; eased between keys; held before the first and after the last.
  function track(g, keys, t, e = 'inOutCubic') {
    let k = keys.findIndex((q) => q[0] > t);
    let v;
    if (k === 0) v = keys[0]; else if (k < 0) v = keys[keys.length - 1];
    else { const a = keys[k - 1], b = keys[k], p = MG.prog(t, a[0], b[0] - a[0], e); v = a.map((x, i) => (i === 0 ? t : (x == null ? 1 : x) + ((b[i] == null ? 1 : b[i]) - (x == null ? 1 : x)) * p)); }
    place(g, v[1], v[2], v[3] == null ? 1 : v[3], v[4] == null ? 1 : v[4]);
  }
  // The queue box: a tube with a light tint. o.label writes a word below it.
  function queueBox(x, y, w, h, t0, o = {}) {
    const d = o.d || 1;
    WB.line(x, y, x + w, y, t0, 0.45 * d, P(o, { w: 7 }));
    WB.line(x, y + h, x + w, y + h, t0 + 0.1 * d, 0.45 * d, P(o, { w: 7 }));
    WB.line(x + w, y, x + w, y + h, t0 + 0.4 * d, 0.2 * d, P(o, { w: 4, color: mu }));
    WB.line(x, y, x, y + h, t0 + 0.4 * d, 0.2 * d, P(o, { w: 4, color: mu }));
    if (o.fill !== false) WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.3 * d, 0.4 * d, 'var(--tint)', { opacity: o.fill || 0.12, parent: o.parent });
  }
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
  // A clock whose hand the scene turns: returns the hand group (rotate about cx, cy with SC.spin).
  function clock(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.7, t0 + 0.35, 0.2, { w: 5, parent: g, color: o.color });
    WB.circle(cx, cy, 4, t0 + 0.4, 0.1, P(o, { w: 5 }));
    return g;
  }
  const spin = (g, cx, cy, deg) => g.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);
  // A stopwatch (time limit) whose hand the scene may turn: returns the hand group.
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 16, cy - r - 16, cx + 16, cy - r - 16, t0 + 0.35, 0.1, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.68, t0 + 0.45, 0.15, { w: 5, parent: g, color: o.color });
    return g;
  }
  // A telephone handset (a C shape) centred at (cx, cy).
  function handset(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    WB.path(`M${k(-34, -26)} L${k(-20, -34)} L${k(-10, -14)} L${k(-20, -6)} C${k(-14, 8)} ${k(-8, 16)} ${k(2, 24)} L${k(12, 14)} L${k(32, 26)} L${k(22, 40)} C${k(-10, 40)} ${k(-40, 6)} ${k(-34, -26)}`, t0, 0.5, P(o, { w: o.w || 5 }));
  }
  function bolt(cx, cy, s, t0, o = {}) {
    const p = (x, y) => [cx + x * s, cy + y * s];
    WB.poly([p(12, -55), p(-26, 6), p(2, 6), p(-14, 55), p(28, -10), p(0, -10), p(12, -55)], t0, o.dur || 0.4, P(o, { closed: false, amp: 0.6, w: o.w || 6 }));
  }
  function shield(cx, cy, s, t0, o = {}) {
    const p = (dx, dy) => `${cx + dx * s} ${cy + dy * s}`;
    WB.path(`M${p(0, -45)} Q${p(20, -32)} ${p(38, -34)} L${p(38, 0)} Q${p(36, 30)} ${p(0, 46)} Q${p(-36, 30)} ${p(-38, 0)} L${p(-38, -34)} Q${p(-20, -32)} ${p(0, -45)}`, t0, 0.5, P(o));
  }
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); WB.line(cx, cy + 3 * s, cx, cy + 16 * s, t0 + 0.7, 0.1, P(o, { w: 4 }));
  }
  function hourglass(cx, cy0, s, t0, o = {}) {
    WB.poly([[cx - 34 * s, cy0 - 50 * s], [cx + 34 * s, cy0 - 50 * s], [cx - 34 * s, cy0 + 50 * s], [cx + 34 * s, cy0 + 50 * s], [cx - 34 * s, cy0 - 50 * s]], t0, 0.6, P(o, { amp: 0.8 }));
    WB.line(cx - 14 * s, cy0 + 42 * s, cx + 14 * s, cy0 + 42 * s, t0 + 0.6, 0.15, P(o, { w: 7 }));
  }
  function mag(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  const tick = (x, y, t0, o = {}) => WB.poly([[x, y], [x + 14 * (o.s || 1), y + 18 * (o.s || 1)], [x + 40 * (o.s || 1), y - 20 * (o.s || 1)]], t0, 0.3, P(o, { w: o.w || 7, amp: 0.5 }));
  function cross(x, y, s, t0, o = {}) { WB.line(x - s, y - s, x + s, y + s, t0, 0.2, P(o, { w: o.w || 8 })); WB.line(x + s, y - s, x - s, y + s, t0 + 0.15, 0.2, P(o, { w: o.w || 8 })); }

  // ---- the five questions every pattern gets (Module 10's strip, kept on top of the pattern scenes)
  const QS = ['problem', 'solution', 'when to use', 'when not', 'on a diagram'];
  const QX = (i) => 360 + i * 300;
  function strip(t0, active, o = {}) {
    WB.seed(1301);
    const g = WB.group(), els = [];
    QS.forEach((s, i) => {
      els.push(WB.text(s, QX(i), 66, t0 + i * 0.08, { align: 'center', size: 36, color: i === active ? 'var(--ink)' : mu, dur: 0.25 }));
      if (i < 4) WB.circle(QX(i) + 150, 90, 4, t0 + i * 0.08 + 0.1, 0.1, { w: 4, color: mu, parent: g });
    });
    if (active != null && active >= 0) {
      const ha = o.hiAt == null ? t0 + 0.3 : o.hiAt;
      WB.fill(QX(active) - 125, 60, 250, 64, ha, 0.4, 'var(--tint)', { opacity: 0.3, parent: g });
      WB.line(QX(active) - 100, 122, QX(active) + 100, 122, ha + 0.2, 0.3, { w: 5, parent: g });
    }
    WB.seed(o.seed || 7);
    return { g, els };
  }

  window.SC = { mu, P, NS, fader, shift, dashLine, dashArrow, arc, arcAt, dashArc, glow, dot, place, track, queueBox, bubble, warn,
    clock, spin, stopwatch, handset, bolt, shield, padlock, hourglass, mag, tick, cross, strip, QS, QX };
})();

// ---- Part 2: Module 12's thread (R12)
(function () {
  const NS = SC.NS, mu = SC.mu, P = SC.P;
  const add = (g, tag, at) => { const e = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); g.appendChild(e); return e; };

  // The retry arrow: a circular "again" arrow, centre (cx, cy), radius r. Returns the group (spin it with SC.spin).
  function retry(cx, cy, r, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    const a0 = -0.3, a1 = 4.6, pts = [...Array(25)].map((_, k) => { const a = a0 + (a1 - a0) * k / 24; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    const d = o.dur || 0.5;
    WB.path(WB.roughD(pts, 0.6), t0, d, { w: o.w || 6, color: o.color, parent: g });
    const [ex, ey] = pts[24], a = a1 + Math.PI / 2, L = o.hl || Math.max(14, r * 0.45);
    WB.poly([[ex - L * Math.cos(a - 0.5), ey - L * Math.sin(a - 0.5)], [ex, ey], [ex - L * Math.cos(a + 0.5), ey - L * Math.sin(a + 0.5)]], t0 + d, 0.15, { w: o.w || 6, color: o.color, parent: g, amp: 0.4 });
    return g;
  }
  // "Do not retry": the retry arrow with a slash through it (slash drawn at tSlash, default t0 + 0.6).
  function noRetry(cx, cy, r, t0, o = {}) {
    const g = retry(cx, cy, r, t0, o);
    const ts = o.tSlash == null ? t0 + 0.6 : o.tSlash;
    WB.line(cx - r * 1.15, cy + r * 1.15, cx + r * 1.15, cy - r * 1.15, ts, 0.25, { w: (o.w || 6) + 2, color: o.slash || o.color, parent: o.parent });
    return g;
  }
  // An error chip: rounded tag with a code or word, centred at (0, 0) in its own group (place it with SC.place/track).
  function chip(parent, label, o = {}) {
    const g = document.createElementNS(NS, 'g'), size = o.size || 42, w = o.w || Math.max(120, label.length * size * 0.52 + 44), h = o.h || size + 30;
    const c = o.color || 'var(--ink)';
    add(g, 'rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 14, fill: 'var(--ground)', stroke: c, 'stroke-width': 5 });
    if (o.fill) { const f = add(g, 'rect', { x: -w / 2 + 3, y: -h / 2 + 3, width: w - 6, height: h - 6, rx: 12, fill: 'var(--tint)' }); f.style.opacity = o.fill; }
    const tx = add(g, 'text', { x: 0, y: size * 0.36, 'text-anchor': 'middle', fill: c, 'font-size': size, 'font-weight': 700 });
    tx.style.fontFamily = 'var(--hand)'; tx.textContent = label;
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); g.W = w; g.H = h; return g;
  }
  // A shop: a small building with an awning and a door; feet on y, centre x. s scales it (1 = 170 px wide).
  function shop(x, y, t0, o = {}) {
    const s = o.s || 1, w = 170 * s, h = 150 * s, d = o.d || 1, q = (e = {}) => P(o, e);
    WB.rect(x - w / 2, y - h, w, h, t0, 0.45 * d, q());
    WB.poly([[x - w / 2 - 14 * s, y - h], [x - w / 2 + 6 * s, y - h - 46 * s], [x + w / 2 - 6 * s, y - h - 46 * s], [x + w / 2 + 14 * s, y - h]], t0 + 0.35 * d, 0.35 * d, q({ amp: 1 }));
    [0.25, 0.5, 0.75].forEach((f, k) => WB.line(x - w / 2 + w * f, y - h - 46 * s, x - w / 2 + w * f - 8 * s, y - h, t0 + (0.6 + k * 0.06) * d, 0.12 * d, q({ w: 4 })));
    WB.rect(x - 26 * s, y - 84 * s, 52 * s, 84 * s, t0 + 0.6 * d, 0.3 * d, q({ w: 5 }));
    WB.rect(x + 40 * s, y - 104 * s, 34 * s, 34 * s, t0 + 0.7 * d, 0.2 * d, q({ w: 4 }));
  }
  // The circuit breaker: two terminals and a lever; returns the lever group (rotate about (cx - 60s, cy): 0 closed, -35 open).
  function breaker(cx, cy, s, t0, o = {}) {
    const L = cx - 60 * s, R = cx + 60 * s, d = o.d || 1;
    if (o.wires !== false) { WB.line(L - 70 * s, cy, L - 12 * s, cy, t0, 0.2 * d, P(o)); WB.line(R + 12 * s, cy, R + 70 * s, cy, t0 + 0.1 * d, 0.2 * d, P(o)); }
    WB.circle(L, cy, 11 * s, t0 + 0.2 * d, 0.2 * d, P(o, { w: 5 })); WB.circle(R, cy, 11 * s, t0 + 0.25 * d, 0.2 * d, P(o, { w: 5 }));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(L + 8 * s, cy - 6 * s, R - 6 * s, cy - 10 * s, t0 + 0.4 * d, 0.25 * d, { w: (o.w || 6) + 1, color: o.color, parent: g });
    return g;
  }
  // A key (idempotency key): ring on the left, blade to the right. (cx, cy) ring centre.
  function key(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 30 * s, t0, 0.35, P(o));
    WB.line(cx + 30 * s, cy, cx + 150 * s, cy, t0 + 0.3, 0.25, P(o));
    WB.line(cx + 120 * s, cy, cx + 120 * s, cy + 28 * s, t0 + 0.5, 0.12, P(o));
    WB.line(cx + 144 * s, cy, cx + 144 * s, cy + 22 * s, t0 + 0.58, 0.12, P(o));
  }
  // A white flag (giving up) on a pole whose foot is (x, y).
  function flag(x, y, s, t0, o = {}) {
    WB.line(x, y, x, y - 120 * s, t0, 0.25, P(o));
    WB.path(`M${x} ${y - 120 * s} Q${x + 30 * s} ${y - 132 * s} ${x + 60 * s} ${y - 118 * s} Q${x + 80 * s} ${y - 110 * s} ${x + 96 * s} ${y - 116 * s} L${x + 96 * s} ${y - 70 * s} Q${x + 70 * s} ${y - 62 * s} ${x + 50 * s} ${y - 72 * s} Q${x + 24 * s} ${y - 84 * s} ${x} ${y - 74 * s}`, t0 + 0.25, 0.4, P(o, { w: 5 }));
  }
  // A small bar on a timeline: a range [x, x + w] at height y, tinted (the wait range of a backoff step).
  function range(x, y, w, t0, o = {}) {
    const h = o.h || 34, d = o.dur || 0.5;
    WB.line(x, y - h / 2, x, y + h / 2, t0, 0.12, P(o, { w: o.w || 4 }));
    WB.line(x, y, x + w, y, t0 + 0.05, d, P(o, { w: o.w || 4, color: o.color || mu }));
    WB.line(x + w, y - h / 2, x + w, y + h / 2, t0 + d, 0.12, P(o, { w: o.w || 4 }));
    if (o.fill !== false) WB.fill(x, y - h / 2, w, h, t0 + 0.05, d, 'var(--tint)', { opacity: o.fill || 0.2, parent: o.parent });
  }

  // ---- the phone board (s01, s02): three panels, the same seed and call order in both scenes.
  // Panel centres X[i]; person feet and shop feet on FY; the call line at LY. at: times; d: stroke speed.
  const PB = { X: [330, 960, 1590], FY: 560, LY: 420 };
  function phoneBoard(at, d = 1) {
    WB.seed(1201);
    const G = { g: WB.group(), els: [] }, o = (e = {}) => ({ w: 6, parent: G.g, ...e }), k = (el) => (G.els.push(el), el);
    const sp = { s: 0.8, w: 6 };
    const D = (t) => t;   // times pass through; d only shortens stroke durations
    PB.X.slice(0, 2).forEach((x, i) => SC.dashLine(x + 315, 160, x + 315, 760, at.div + i * 0.1, 0.5 * d, o({ w: 3, color: mu, dash: 14, gap: 16 })));
    // panel 1: a busy tone, wait a minute, through
    const [x1, x2, x3] = PB.X, FY = PB.FY, LY = PB.LY;
    DRAW.person(x1 - 190, FY, D(at.p1), o(sp));
    SC.handset(x1 - 130, LY - 10, 0.9, at.p1 + 0.4 * d, o({ w: 5 }));
    shop(x1 + 180, FY, at.shop1, o({ s: 0.85, d }));
    SC.dashArc(x1 - 100, LY - 30, x1 + 100, LY - 30, -70, at.line1, 0.5 * d, o({ w: 4, head: false, n: 10 }));
    k(WB.text('busy', x1, LY - 170, at.busy, { align: 'center', size: 40, color: mu, dur: 0.35 * d }));
    [-24, 0, 24].forEach((dx, j) => WB.line(x1 + dx * 2.2 - 14, LY - 96, x1 + dx * 2.2 + 14, LY - 96, at.busy + 0.25 * d + j * 0.12 * d, 0.1, o({ w: 7 })));
    const h1 = SC.clock(x1, FY + 90, 46, at.clock1, o({ w: 5 }));
    k(WB.text('a minute', x1 + 70, FY + 66, at.clock1 + 0.2 * d, { size: 38, color: mu, dur: 0.4 * d }));
    SC.arc(x1 - 100, LY + 20, x1 + 96, LY + 20, -40, at.call2, 0.4 * d, o({ w: 5 }));
    SC.tick(x1 + 150, 330, at.through, o({ w: 7 }));
    k(WB.text('through', x1 + 180, FY + 12, at.through + 0.1 * d, { align: 'center', size: 38, dur: 0.35 * d }));
    // panel 2: disconnected; calling every minute for an hour; pointless
    DRAW.person(x2 - 190, FY, at.p2, o(sp));
    SC.handset(x2 - 130, LY - 10, 0.9, at.p2 + 0.4 * d, o({ w: 5 }));
    shop(x2 + 180, FY, at.p2 + 0.2 * d, o({ s: 0.85, d }));
    WB.line(x2 - 100, LY - 30, x2 - 30, LY - 30, at.p2 + 0.5 * d, 0.2 * d, o({ w: 5 }));
    WB.line(x2 + 30, LY - 30, x2 + 100, LY - 30, at.p2 + 0.6 * d, 0.2 * d, o({ w: 5 }));
    SC.cross(x2, LY - 30, 16, at.disc, o({ w: 6 }));
    k(WB.text('disconnected', x2, LY - 150, at.disc + 0.1 * d, { align: 'center', size: 40, color: mu, dur: 0.5 * d }));
    const h2 = SC.clock(x2 - 150, FY + 90, 46, at.hour, o({ w: 5 }));
    k(WB.text('an hour', x2 - 150, FY + 146, at.hour + 1.0 * d, { align: 'center', size: 38, color: mu, dur: 0.35 * d }));
    for (let j = 0; j < 8; j++) { const xx = x2 - 60 + j * 26 + (j >= 4 ? 18 : 0), t = at.hour + 0.15 + j * 0.2 * d;
      if (j === 4 || j === 9) continue;
      WB.line(xx, FY + 56, xx, FY + 124, t, 0.1, o({ w: 5 })); }
    WB.line(x2 - 72, FY + 116, x2 + 36, FY + 64, at.hour + 0.15 + 4 * 0.2 * d, 0.15, o({ w: 5 }));
    SC.cross(x2 + 50, FY + 90, 70, at.pointless, o({ w: 9, color: 'var(--accent)' }));
    // panel 3: everyone calls back at the same second; the line is busy again
    const people = [0, 1, 2, 3, 4].map((j) => [x3 - 220, 300 + j * 110]);
    people.forEach(([px, py], j) => DRAW.person(px, py + 90, at.crowd + j * 0.12 * d, o({ s: 0.5, w: 5 })));
    shop(x3 + 180, FY, at.crowd + 0.3 * d, o({ s: 0.85, d }));
    people.forEach(([px, py], j) => WB.arrow(px + 40, py + 30, x3 + 86, FY - 70, at.calls, 0.3 * d, o({ w: 4, head: 14 })));
    const sw = SC.stopwatch(x3 - 20, 300, 40, at.same, o({ w: 5 }));
    k(WB.text('busy', x3 + 180, 250, at.again, { align: 'center', size: 44, cls: 'accent', dur: 0.35 * d }));
    [-1, 0, 1].forEach((j) => WB.line(x3 + 180 + j * 40 - 12, 330, x3 + 180 + j * 40 + 12, 330, at.again + 0.3 * d + (j + 1) * 0.1 * d, 0.1, o({ w: 7, color: 'var(--accent)' })));
    WB.seed(9);
    return { G, h1, h2, sw };
  }

  // The four parts of the solution as small icons (s05 cards; s06-s09 headings). Centre (cx, cy), s scale (1 = about 200 px wide).
  const PART_NAMES = ['sort', 'wait', 'budget', 'one place'];
  function partIcon(i, cx, cy, s, t0, o = {}) {
    const q = (e = {}) => P(o, { w: o.w || 5, ...e });
    if (i === 0) { [-1, 1].forEach((sd, k) => { const x = cx + sd * 55 * s;
        WB.poly([[x - 40 * s, cy - 20 * s], [x - 34 * s, cy + 50 * s], [x + 34 * s, cy + 50 * s], [x + 40 * s, cy - 20 * s]], t0 + k * 0.15, 0.4, q({ amp: 0.8 })); });
      SC.tick(cx - 74 * s, cy - 45 * s, t0 + 0.4, q({ s: s * 0.9 })); SC.cross(cx + 55 * s, cy - 50 * s, 16 * s, t0 + 0.5, q()); }
    if (i === 1) { [1, 2, 4].forEach((wd, k) => { const y = cy - 40 * s + k * 40 * s, x0 = cx - 90 * s;
        WB.line(x0, y, x0 + wd * 45 * s, y, t0 + k * 0.15, 0.3, q({ w: (o.w || 5) + 3 })); }); }
    if (i === 2) SC.stopwatch(cx, cy + 6 * s, 50 * s, t0, q());
    if (i === 3) { [-1, 0, 1].forEach((k) => WB.rect(cx + k * 70 * s - 26 * s, cy - 6 * s, 52 * s, 44 * s, t0 + (k + 1) * 0.1, 0.3, q()));
      retry(cx + 70 * s, cy - 44 * s, 18 * s, t0 + 0.4, q({ color: o.rc })); }
  }

  // Heading of a solution part (s06-s09): circled numeral, the part's icon, the heading text.
  function partHead(i, label, tNum, tText) {
    const cx = 540, cy = 196;
    WB.circle(cx, cy, 42, tNum - 0.1, 0.4, { w: 5 });
    if (i === 0) WB.poly([[cx - 14, cy - 12], [cx + 4, cy - 26], [cx + 4, cy + 24]], tNum, 0.25, { w: 6, amp: 0.4 });
    else WB.text(String(i + 1), cx, cy - 32, tNum, { align: 'center', size: 52, dur: 0.2 });
    partIcon(i, 690, 222, 0.55, tNum + 0.1, { w: 5 });
    return WB.text(label, 1100, 156, tText, { align: 'center', size: 60, cps: 22 });
  }

  // A hand-drawn numeral one (the hand font's "1" reads like an "l"): top-left (x, y), height h.
  function one(x, y, h, t0, o = {}) {
    WB.poly([[x, y + h * 0.28], [x + h * 0.26, y + h * 0.05], [x + h * 0.26, y + h]], t0, 0.25, P(o, { w: o.w || 6, amp: 0.4 }));
  }

  window.R12 = { one, partHead, partIcon, PART_NAMES,  retry, noRetry, chip, shop, breaker, key, flag, range, PB, phoneBoard };
})();
