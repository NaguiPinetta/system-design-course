// Project-only drawings for Lesson 11.7 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Part 1 (SC): generic helpers copied from Lesson 10.4's lib/scene.js (fader, shift, dashes, arcs, glow, place, track,
// ticket, queueBox, clock with a hand, again arrow), Lesson 9.1 (padlock, bubble, warn, tick, cross, heart, robot,
// magnifier, restart) and Lesson 10.4 part 4 (gear, bell, shield, eye).
// Part 2 (L): this lesson's own threads: the night guards, the building with its torch hook (s01-s03), the torch
// (the leadership token, used on every board), and the scheduler board: copies A, B, C in a column, the lease store
// on the left with its lease card, the work / job queue on the right (s06-s16 and later).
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
  // A dashed ellipse (a round trip), drawn as n short arcs.
  function dashEllipse(cx, cy, rx, ry, t0, dur, o = {}) {
    const n = o.n || 22;
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * Math.PI * 2 + (o.a0 || 0), a1 = a0 + (0.6 / n) * Math.PI * 2;
      const pts = [0, 0.5, 1].map((f) => { const a = a0 + (a1 - a0) * f; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
      WB.path(WB.roughD(pts, 0.4), t0 + (dur * k) / n, Math.max(0.05, dur / n), P(o, { w: o.w || 5 }));
    }
  }
  // A tinted rect the scene fades itself (opacity starts at 0).
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  const place = (g, x, y, op = 1, s = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${s !== 1 ? ` scale(${s.toFixed(3)})` : ''}`); g.style.opacity = op; };
  // Keyframed placement: keys [[t, x, y, op, s?], ...]; eased between keys; held before the first and after the last.
  function track(g, keys, t, e = 'inOutCubic') {
    let k = keys.findIndex((q) => q[0] > t), v;
    if (k === 0) v = keys[0]; else if (k < 0) v = keys[keys.length - 1];
    else { const a = keys[k - 1], b = keys[k], p = MG.prog(t, a[0], b[0] - a[0], e); v = a.map((x, i) => (i === 0 ? t : (x == null ? 1 : x) + ((b[i] == null ? 1 : b[i]) - (x == null ? 1 : x)) * p)); }
    place(g, v[1], v[2], v[3] == null ? 1 : v[3], v[4] == null ? 1 : v[4]);
    return v;
  }
  // The ticket (a message / a write request). Centre (0,0). o.label writes a short word on it.
  function ticket(parent, o = {}) {
    const g = document.createElementNS(NS, 'g'), w = o.w || 86, h = o.h || 110, c = o.color || 'var(--ink)';
    const add = (tag, at) => { const e = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); g.appendChild(e); return e; };
    const card = add('path', { d: `M${-w / 2} ${-h / 2} L${w / 2} ${-h / 2} L${w / 2} ${h / 2 - 10} L${w / 2 - 12} ${h / 2} L${-w / 2 + 12} ${h / 2} L${-w / 2} ${h / 2 - 10} Z`,
      fill: 'var(--ground)', stroke: c, 'stroke-width': 5, 'stroke-linejoin': 'round' });
    if (o.fill) { const f = add('path', { d: card.getAttribute('d'), fill: 'var(--tint)', stroke: 'none' }); f.style.opacity = o.fill; }
    if (o.label != null) {
      const tx = add('text', { x: 0, y: (o.ly || 14), 'text-anchor': 'middle', fill: c, 'font-size': o.size || 44, 'font-weight': 700 });
      tx.style.fontFamily = 'var(--hand)'; tx.textContent = o.label;
    } else {
      [-18, 6, 30].map((y) => y * h / 110).forEach((y, k) => add('line', { x1: -w * 0.3, x2: k === 2 ? w * 0.1 : w * 0.3, y1: y, y2: y, stroke: mu, 'stroke-width': 4, 'stroke-linecap': 'round' }));
    }
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // The queue tube with a light tint. o.label writes a label below it.
  function queueBox(x, y, w, h, t0, o = {}) {
    const d = o.d || 1;
    WB.line(x, y, x + w, y, t0, 0.45 * d, P(o, { w: 7 }));
    WB.line(x, y + h, x + w, y + h, t0 + 0.1 * d, 0.45 * d, P(o, { w: 7 }));
    WB.line(x + w, y, x + w, y + h, t0 + 0.4 * d, 0.2 * d, P(o, { w: 4, color: mu }));
    WB.line(x, y, x, y + h, t0 + 0.4 * d, 0.2 * d, P(o, { w: 4, color: mu }));
    if (o.fill !== false) WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.3 * d, 0.4 * d, 'var(--tint)', { opacity: o.fill || 0.12, parent: o.parent });
    if (o.label) return WB.text(o.label, x + w / 2, y + h + 12, t0 + 0.4 * d, { align: 'center', size: o.size || 44, color: o.lc, cls: o.cls });
  }
  // A clock whose hand the scene turns: returns the hand group (rotate about cx, cy). o.hour adds a short fixed hand.
  function clock(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    if (o.hour != null) { const a = (o.hour / 12) * Math.PI * 2 - Math.PI / 2; WB.line(cx, cy, cx + Math.cos(a) * r * 0.45, cy + Math.sin(a) * r * 0.45, t0 + 0.3, 0.15, P(o, { w: 6 })); }
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.72, t0 + 0.35, 0.2, { w: 5, parent: g, color: o.color });
    WB.circle(cx, cy, 4, t0 + 0.4, 0.1, P(o, { w: 5 }));
    return g;
  }
  const spin = (g, cx, cy, deg) => g.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);
  // A circular "again" arrow (repeat / restart). Returns the group, to spin about (cx, cy).
  function again(cx, cy, r, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    const a0 = -0.3, a1 = 4.9, pts = [...Array(25)].map((_, k) => { const a = a0 + (a1 - a0) * k / 24; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.8), t0, o.dur || 0.5, P(o, { parent: g }));
    const [ex, ey] = pts[24], a = a1 + Math.PI / 2, L = o.hl || 18;
    WB.poly([[ex - L * Math.cos(a - 0.5), ey - L * Math.sin(a - 0.5)], [ex, ey], [ex - L * Math.cos(a + 0.5), ey - L * Math.sin(a + 0.5)]], t0 + (o.dur || 0.5), 0.15, P(o, { amp: 0.4, parent: g }));
    return g;
  }
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); WB.line(cx, cy + 3 * s, cx, cy + 16 * s, t0 + 0.7, 0.1, P(o, { w: 4 }));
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
  const tick = (x, y, t0, o = {}) => WB.poly([[x, y], [x + 14 * (o.s || 1), y + 18 * (o.s || 1)], [x + 40 * (o.s || 1), y - 20 * (o.s || 1)]], t0, 0.3, P(o, { w: o.w || 7, amp: 0.5 }));
  function cross(x, y, s, t0, o = {}) { WB.line(x - s, y - s, x + s, y + s, t0, 0.2, P(o, { w: o.w || 8 })); WB.line(x + s, y - s, x - s, y + s, t0 + 0.15, 0.2, P(o, { w: o.w || 8 })); }
  function heart(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    return WB.path(`M${k(0, 36)} C${k(-24, 18)} ${k(-44, 4)} ${k(-40, -16)} C${k(-36, -38)} ${k(-8, -40)} ${k(0, -18)} C${k(8, -40)} ${k(36, -38)} ${k(40, -16)} C${k(44, 4)} ${k(24, 18)} ${k(0, 36)}`, t0, 0.6, P(o));
  }
  function robot(x, y, t0, o = {}) {
    const s = o.s || 1, top = y - 200 * s, q = (e = {}) => P(o, { w: o.w || 6, ...e });
    WB.line(x, top, x, top + 22 * s, t0, 0.15, q()); WB.circle(x, top - 6 * s, 7 * s, t0 + 0.1, 0.15, q({ w: 4 }));
    WB.rect(x - 38 * s, top + 22 * s, 76 * s, 60 * s, t0 + 0.15, 0.35, q());
    WB.circle(x - 15 * s, top + 50 * s, 6 * s, t0 + 0.4, 0.12, q({ w: 4 })); WB.circle(x + 15 * s, top + 50 * s, 6 * s, t0 + 0.45, 0.12, q({ w: 4 }));
    WB.rect(x - 46 * s, top + 92 * s, 92 * s, 70 * s, t0 + 0.4, 0.35, q());
    WB.line(x - 46 * s, top + 104 * s, x - 70 * s, top + 140 * s, t0 + 0.6, 0.15, q()); WB.line(x + 46 * s, top + 104 * s, x + 70 * s, top + 140 * s, t0 + 0.6, 0.15, q());
    WB.line(x - 22 * s, top + 162 * s, x - 22 * s, y, t0 + 0.7, 0.12, q()); WB.line(x + 22 * s, top + 162 * s, x + 22 * s, y, t0 + 0.75, 0.12, q());
  }
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  function gear(cx, cy, r, t0, o = {}) {
    const n = o.n || 8, pts = [];
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, da = Math.PI / n;
      [[a - da * 0.5, r], [a - da * 0.3, r * 1.28], [a + da * 0.3, r * 1.28], [a + da * 0.5, r]].forEach(([b, rr]) => pts.push([cx + rr * Math.cos(b), cy + rr * Math.sin(b)])); }
    WB.poly(pts, t0, o.dur || 0.6, P(o, { closed: true, amp: 0.6 }));
    WB.circle(cx, cy, r * 0.38, t0 + (o.dur || 0.6) * 0.8, 0.2, P(o, { w: 5 }));
  }
  function bell(cx, cy, s, t0, o = {}) {
    const p = (dx, dy) => `${cx + dx * s} ${cy + dy * s}`;
    WB.path(`M${p(-34, 22)} Q${p(-26, 14)} ${p(-26, -6)} Q${p(-26, -36)} ${p(0, -38)} Q${p(26, -36)} ${p(26, -6)} Q${p(26, 14)} ${p(34, 22)} Z`, t0, 0.45, P(o, { w: o.w || 5 }));
    WB.circle(cx, cy + 32 * s, 7 * s, t0 + 0.4, 0.12, P(o, { w: 4 }));
    if (o.ring) [-1, 1].forEach((k) => WB.path(`M${p(k * 42, -24)} Q${p(k * 54, -6)} ${p(k * 44, 14)}`, t0 + 0.5, 0.15, P(o, { w: 4 })));
  }
  function shield(cx, cy, s, t0, o = {}) {
    const p = (dx, dy) => `${cx + dx * s} ${cy + dy * s}`;
    WB.path(`M${p(0, -45)} Q${p(20, -32)} ${p(38, -34)} L${p(38, 0)} Q${p(36, 30)} ${p(0, 46)} Q${p(-36, 30)} ${p(-38, 0)} L${p(-38, -34)} Q${p(-20, -32)} ${p(0, -45)}`, t0, 0.5, P(o));
  }
  function eye(cx, cy, w, t0, o = {}) {
    const h = w * 0.36;
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy - h * 1.4} ${cx + w / 2} ${cy}`, t0, 0.35, P(o));
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy + h * 1.4} ${cx + w / 2} ${cy}`, t0 + 0.25, 0.35, P(o));
    WB.circle(cx, cy, h * 0.55, t0 + 0.5, 0.3, P(o));
  }
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    return WB.text('$', cx, cy - r * 0.78, t0 + 0.25, { align: 'center', size: Math.max(34, Math.round(r * 1.2)), dur: 0.15, color: o.color });
  }
  function moon(cx, cy, r, t0, o = {}) {
    const x = cx + 0.45 * r, y1 = cy - 0.89 * r, y2 = cy + 0.89 * r;
    WB.path(`M${x} ${y1} A${r} ${r} 0 1 0 ${x} ${y2} A${r * 1.05} ${r * 1.05} 0 0 1 ${x} ${y1}`, t0, 0.6, P(o));
  }
  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, dashArc, dashEllipse, glow, place, track, ticket, queueBox, clock, spin, again,
    padlock, bubble, warn, tick, cross, heart, robot, magnifier, gear, bell, shield, eye, coin, moon, mu, P };
})();

// ---- Part 2: Lesson 11.7's own threads (L).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // The torch (a hand lamp): the leadership token. Local coords, grip centre at (0,0), pointing right.
  // Returns { g, beam }: move g with L.tplace; the scene sets beam.style.opacity (0 = off).
  function torch(parent, t0, o = {}) {
    const g = WB.group(); if (parent) parent.appendChild(g);
    const beam = document.createElementNS(NS, 'path'), BL = o.beam || 150;
    beam.setAttribute('d', `M42 -20 L${BL} ${-BL * 0.42} L${BL} ${BL * 0.42} L42 20 Z`); beam.setAttribute('fill', 'var(--tint)');
    beam.style.opacity = 0; g.appendChild(beam);
    const w = o.w || 6, q = { w, color: o.color, parent: g };
    const d = o.d || 1;
    WB.rect(-46, -13, 60, 26, t0, 0.35 * d, { ...q, amp: 0.8 });
    WB.poly([[14, -13], [40, -25], [40, 25], [14, 13]], t0 + 0.25 * d, 0.25 * d, { ...q, amp: 0.6 });
    WB.line(-24, -13, -24, -22, t0 + 0.45 * d, 0.1 * d, { ...q, w: w - 1, amp: 0.3 });
    return { g, beam };
  }
  const tplace = (T, x, y, rot = 0, s = 1, op = 1) => { T.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s.toFixed(3)})`); T.g.style.opacity = op; };

  // A night guard: a person with a peaked cap, drawn in local coords (feet at 0,0) inside its own group.
  function guard(parent, t0, o = {}) {
    const g = WB.group(); if (parent) parent.appendChild(g);
    const s = o.s || 0.9, top = -180 * s, q = { w: o.w || 7, parent: g, color: o.color };
    DRAW.person(0, 0, t0, { s, ...q });
    WB.poly([[-24 * s, top + 8 * s], [-18 * s, top - 10 * s], [20 * s, top - 10 * s], [26 * s, top + 8 * s]], t0 + 0.15, 0.2, { ...q, w: 6, amp: 0.4, closed: true });
    WB.line(-30 * s, top + 8 * s, 40 * s, top + 8 * s, t0 + 0.3, 0.12, { ...q, w: 6, amp: 0.3 });
    return g;
  }
  const gplace = (g, x, y, rot = 0, op = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`); g.style.opacity = op; };

  // The building of s01-s02: walls, roof, a window, the front door (left), the hook by the door.
  const BL = { x: 820, y: 360, w: 540, h: 500, peak: 190, dx: 860, dy: 640, dw: 120, dh: 220, hx: 1050, hy: 600 };
  function building(t0, o = {}) {
    const d = o.d || 1, q = (e = {}) => ({ w: 7, parent: o.parent, ...e });
    WB.rect(BL.x, BL.y, BL.w, BL.h, t0, 0.7 * d, q());
    WB.poly([[BL.x - 30, BL.y + 4], [BL.x + BL.w / 2, BL.peak], [BL.x + BL.w + 30, BL.y + 4]], t0 + 0.5 * d, 0.5 * d, q({ amp: 1 }));
    WB.rect(BL.dx, BL.dy, BL.dw, BL.dh, t0 + 0.8 * d, 0.4 * d, q({ w: 6 }));
    WB.rect(1180, 440, 120, 100, t0 + 1.0 * d, 0.3 * d, q({ w: 5 }));
    WB.line(1240, 440, 1240, 540, t0 + 1.2 * d, 0.12 * d, q({ w: 4, color: mu })); WB.line(1180, 490, 1300, 490, t0 + 1.25 * d, 0.12 * d, q({ w: 4, color: mu }));
  }
  // The hook: a nail and a J.
  function hook(t0, o = {}) {
    WB.circle(BL.hx, BL.hy, 6, t0, 0.15, { w: 5, parent: o.parent });
    WB.path(`M${BL.hx} ${BL.hy + 4} L${BL.hx} ${BL.hy + 34} Q${BL.hx} ${BL.hy + 52} ${BL.hx - 16} ${BL.hy + 44}`, t0 + 0.1, 0.3, { w: 6, parent: o.parent });
  }
  // Torch hanging on the hook (head down): transform values for tplace.
  const ONHOOK = { x: BL.hx - 4, y: BL.hy + 100, rot: 90, s: 1 };

  // ---- the scheduler board
  const B = { x: 760, w: 340, h: 150, ys: { A: 160, B: 400, C: 640 },
    sx: 330, sy: 330, sw: 280, sh: 170,               // the lease store (cylinder, top centre)
    kx: 110, ky: 620, kw: 440, kh: 170,               // the lease card under it
    wx: 1380, wy: 400, ww: 440, wh: 150,              // the work / job queue on the right
    rx: 1380, ry: 640, rw: 440, rh: 160 };            // the run record under it
  const cy = (n) => B.ys[n] + B.h / 2;
  const TS = (n) => [B.x + 250, cy(n)];                // where the torch sits in a copy
  const TSC = 0.85;                                   // and its scale
  // Copies: at = {A: t, B: t, C: t}; o.letters (default true); o.label writes a word in place of the letter.
  function copies(at, o = {}) {
    const els = {}, d = o.d || 1;
    Object.entries(at).forEach(([n, t0]) => { if (t0 == null) return;
      const y = B.ys[n], q = { w: 7, parent: o.parent && (o.parent[n] || o.parent) };
      WB.rect(B.x, y, B.w, B.h, t0, 0.5 * d, q);
      if (o.letters !== false) els[n] = WB.text(o.label || n, B.x + (o.label ? B.w / 2 : 96), y + B.h / 2 - (o.label ? 30 : 46), t0 + 0.3 * d, { align: 'center', size: o.size || 76, dur: Math.max(0.15, 0.3 * d) });
    });
    return els;
  }
  // Arrows from copies to the store (left).
  const toStore = { A: [B.x - 6, cy('A'), B.sx + 148, B.sy + 40], B: [B.x - 6, cy('B'), B.sx + 148, B.sy + 88], C: [B.x - 6, cy('C'), B.sx + 148, B.sy + 136] };
  function storeArrows(at, o = {}) {
    Object.entries(at).forEach(([n, t0]) => { if (t0 == null) return; const [x1, y1, x2, y2] = toStore[n];
      if (o.dashed) SC.dashArrow(x1, y1, x2, y2, t0, 0.4 * (o.d || 1), { w: 5, head: 18, color: o.color, parent: o.parent });
      else WB.arrow(x1, y1, x2, y2, t0, 0.4 * (o.d || 1), { w: 5, head: 18, color: o.color, parent: o.parent }); });
  }
  // The store: cylinder with "lease" written on it. Returns the label.
  function store(t0, o = {}) {
    const d = o.d || 1;
    DRAW.db(B.sx, B.sy, B.sw, B.sh, t0, { w: 7, parent: o.parent });
    if (o.fill) WB.fill(B.sx - B.sw / 2 + 6, B.sy + 10, B.sw - 12, B.sh - 4, t0 + 0.4 * d, 0.4 * d, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    return WB.text(o.label || 'lease', B.sx, B.sy + 48, t0 + 0.5 * d, { align: 'center', size: o.size || 52, dur: Math.max(0.2, 0.4 * d) });
  }
  // The lease card: "leader: X", a number tag, and a time bar (fill width set by the scene with L.bar).
  // Returns { name(n): text el per holder, tag: {n: el}, fill, tags }.
  function card(t0, o = {}) {
    const d = o.d || 1, g = o.parent;
    WB.rect(B.kx, B.ky, B.kw, B.kh, t0, 0.5 * d, { w: 6, parent: g });
    WB.line(B.sx, B.sy + B.sh + 34, B.sx, B.ky - 4, t0 - 0.1, 0.2 * d, { w: 4, color: mu, parent: g });
    const fill = document.createElementNS(NS, 'rect');
    Object.entries({ x: B.kx + 30, y: B.ky + 112, width: 0, height: 34, rx: 4, fill: 'var(--tint)' }).forEach(([k, v]) => fill.setAttribute(k, v));
    fill.style.opacity = 0.55; (g || WB.group()).appendChild(fill);
    WB.rect(B.kx + 26, B.ky + 108, B.kw - 52, 42, t0 + 0.3 * d, 0.3 * d, { w: 4, parent: g });
    return { fill };
  }
  const BARW = B.kw - 60;
  const bar = (C, f) => C.fill.setAttribute('width', Math.max(0, Math.min(1, f)) * BARW);
  // Writes "leader: X" on the card at t0.
  const holder = (n, t0, o = {}) => WB.text(n == null ? 'leader: ?' : 'leader: ' + n, B.kx + 30, B.ky + 18, t0, { size: 54, dur: o.dur || 0.4, color: o.color });
  // A small number tag at the card's top right.
  const tag = (num, t0, o = {}) => WB.text(num, B.kx + B.kw - 64, B.ky + 18, t0, { align: 'center', size: 54, dur: o.dur || 0.3, color: o.color, cls: o.cls });
  // The work box on the right.
  function work(label, t0, o = {}) {
    const d = o.d || 1;
    WB.rect(B.wx, B.wy, B.ww, B.wh, t0, 0.5 * d, { w: 7, parent: o.parent });
    if (label) return WB.text(label, B.wx + B.ww / 2, B.wy + B.wh / 2 - 30, t0 + 0.3 * d, { align: 'center', size: o.size || 50, dur: Math.max(0.2, 0.4 * d) });
  }
  const toWork = (n) => [B.x + B.w + 6, cy(n), B.wx - 8, B.wy + B.wh / 2];
  // A heading with an underline, both inside G (a fader group) when given.
  function title(str, t0, o = {}) {
    const x = o.x || 960, y = o.y || 50, size = o.size || 64, cps = o.cps || 24, G = o.G;
    const el = WB.text(str, x, y, t0, { align: 'center', size, cps, color: o.color, cls: o.cls });
    if (G) G.els.push(el);
    const half = Math.min(700, str.length * size * 0.2);
    WB.line(x - half, y + size * 1.2, x + half, y + size * 1.2, t0 + str.length / cps, 0.4, { w: 5, color: mu, parent: G && G.g });
    return el;
  }
  // The standard board, drawn from t0 with stroke speed d (0.35 = a quick redraw). o.store/o.card false leave them out;
  // o.arrows: which copies get store arrows (default all). Returns { g: {A,B,C} groups, letters, card, dim(n, v) }.
  function board(t0, o = {}) {
    const d = o.d || 0.35, g = { A: WB.group(), B: WB.group(), C: WB.group() };
    const letters = copies({ A: t0, B: t0 + 0.1, C: t0 + 0.2 }, { d, parent: g });
    let card_ = null, slabel = null;
    if (o.store !== false) {
      slabel = store(t0 + 0.2, { d });
      const ar = {}; (o.arrows || ['A', 'B', 'C']).forEach((n, i) => (ar[n] = t0 + 0.35 + i * 0.08));
      storeArrows(ar, { d, parent: null });
    }
    if (o.card !== false && o.store !== false) card_ = card(t0 + 0.45, { d });
    const dim = (n, v) => { g[n].style.opacity = v; if (letters[n]) letters[n].style.opacity = v; };
    return { g, letters, card: card_, slabel, dim };
  }
  window.L = { TSC, board, title, torch, tplace, guard, gplace, BL, building, hook, ONHOOK, B, cy, TS, copies, toStore, storeArrows, store, card, bar, BARW, holder, tag, work, toWork, mu, P };
})();
