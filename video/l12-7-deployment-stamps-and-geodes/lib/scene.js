// Project-only drawings for Lesson 12.7 Deployment stamps and geodes (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Part 1 (SC): generic helpers copied from Lesson 11.7's lib/scene.js (fader, shift, dashes, arcs, glow, place, track, ticket,
// queueBox, clock, again, padlock, bubble, warn, tick, cross, heart, robot, magnifier, gear, bell, shield, eye, coin, moon).
// Part 2 (S): this lesson's threads: the bakery shop (s01-s03), the stamp box (two services + a store), router + catalog,
// dashed region boxes with geode nodes, pins, flames, bolts, office buildings; SVG text for moving groups (S.stext + S.render).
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

// ---- Part 2: Lesson 12.7's own threads (S).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)', ac = 'var(--accent)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  // SVG text that fades in at t0 (for labels inside moving groups). S.render(t) drives them.
  const TX = [];
  function stext(parent, str, x, y, t0, o = {}) {
    const el = document.createElementNS(NS, 'text');
    Object.entries({ x, y, 'text-anchor': o.anchor || 'middle', fill: o.color || 'var(--ink)', 'font-size': o.size || 44, 'font-weight': 700 }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.fontFamily = 'var(--hand)'; el.textContent = str; el.style.opacity = 0;
    (parent || WB.group()).appendChild(el); TX.push({ el, t0, d: o.dur || 0.3 }); return el;
  }
  function render(t) { for (const x of TX) x.el.style.opacity = MG.prog(t, x.t0, x.d); }
  // A moving dot and a point along a polyline.
  function dot(parent, r = 13, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  function along(d, pts, p) {
    if (p <= 0 || p >= 1) { d.style.opacity = 0; return; }
    const seg = []; let L = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(l); L += l; }
    let s = p * L, i = 0; while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
    const f = seg[i] ? s / seg[i] : 0;
    d.setAttribute('cx', (pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f).toFixed(1));
    d.setAttribute('cy', (pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f).toFixed(1));
    d.style.opacity = 1;
  }
  // The bakery shop, local coords: base centre (0,0), walls -150..150 x, -200..0 y; awning above. o.d = speed.
  function shop(g, t0, o = {}) {
    const d = o.d || 1, q = (e = {}) => ({ w: 7, parent: g, ...e });
    WB.rect(-150, -200, 300, 200, t0, 0.6 * d, q());
    WB.poly([[-172, -200], [-172, -246], [172, -246], [172, -200]], t0 + 0.4 * d, 0.35 * d, q({ amp: 0.8 }));
    const sc = [...Array(7)].map((_, k) => -172 + k * (344 / 6));
    WB.path('M' + sc.map((x, k) => (k ? `Q${x - 344 / 12} ${-178} ${x} ${-200}` : `${x} -200`)).join(' '), t0 + 0.65 * d, 0.35 * d, q({ w: 6 }));
    WB.rect(40, -120, 64, 120, t0 + 0.8 * d, 0.3 * d, q({ w: 6 }));
    WB.rect(-120, -150, 120, 80, t0 + 0.95 * d, 0.3 * d, q({ w: 5 }));
  }
  // An oven: box with a round window and two knobs. Top-left (x, y), size s (1 = 70 px).
  function oven(x, y, s, t0, o = {}) {
    WB.rect(x, y, 70 * s, 64 * s, t0, 0.3, P(o, { w: o.w || 5 }));
    WB.circle(x + 35 * s, y + 38 * s, 15 * s, t0 + 0.25, 0.2, P(o, { w: 4 }));
    WB.line(x + 12 * s, y + 12 * s, x + 58 * s, y + 12 * s, t0 + 0.4, 0.1, P(o, { w: 4 }));
  }
  function flame(cx, by, s, t0, o = {}) {
    const p = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(by + dy * s).toFixed(1)}`;
    WB.path(`M${p(0, 0)} C${p(-40, 0)} ${p(-44, -40)} ${p(-20, -70)} C${p(-14, -50)} ${p(-4, -46)} ${p(0, -52)} C${p(-4, -80)} ${p(10, -104)} ${p(20, -118)} C${p(24, -86)} ${p(48, -64)} ${p(40, -28)} C${p(36, -8)} ${p(22, 0)} ${p(0, 0)}`, t0, 0.5, P(o, { w: o.w || 6 }));
    WB.path(`M${p(0, -6)} C${p(-16, -8)} ${p(-14, -30)} ${p(2, -44)} C${p(10, -30)} ${p(18, -18)} ${p(0, -6)}`, t0 + 0.4, 0.25, P(o, { w: 4 }));
  }
  function bolt(cx, cy, s, t0, o = {}) {
    WB.poly([[cx + 10 * s, cy - 50 * s], [cx - 22 * s, cy + 6 * s], [cx + 4 * s, cy + 6 * s], [cx - 10 * s, cy + 50 * s], [cx + 26 * s, cy - 10 * s], [cx, cy - 10 * s], [cx + 10 * s, cy - 50 * s]], t0, 0.4, P(o, { amp: 0.5 }));
  }
  function pin(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx} ${cy + 40 * s} C${cx - 10 * s} ${cy + 14 * s} ${cx - 30 * s} ${cy} ${cx - 30 * s} ${cy - 18 * s} A${30 * s} ${30 * s} 0 1 1 ${cx + 30 * s} ${cy - 18 * s} C${cx + 30 * s} ${cy} ${cx + 10 * s} ${cy + 14 * s} ${cx} ${cy + 40 * s}`, t0, 0.5, P(o));
    WB.circle(cx, cy - 18 * s, 10 * s, t0 + 0.4, 0.15, P(o, { w: 4 }));
  }
  // An office building (a company / business unit). Base centre (cx, by).
  function office(cx, by, s, t0, o = {}) {
    const w = 110 * s, h = 150 * s, x = cx - w / 2, y = by - h;
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) WB.rect(x + w * (0.2 + c * 0.38), y + h * (0.12 + r * 0.24), w * 0.22, h * 0.13, t0 + 0.3 + (r * 2 + c) * 0.05, 0.12, P(o, { w: 4 }));
    WB.rect(cx - w * 0.12, by - h * 0.2, w * 0.24, h * 0.2, t0 + 0.6, 0.15, P(o, { w: 4 }));
  }
  // A geode: rough rock with a ring of crystal teeth.
  function geode(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.5, P(o, { amp: 5, w: o.w || 7 }));
    const n = 12, pts = [];
    for (let k = 0; k <= n * 2; k++) { const a = (k / (n * 2)) * Math.PI * 2, rr = k % 2 ? r * 0.38 : r * 0.68; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
    WB.poly(pts, t0 + 0.4, 0.6, P(o, { w: 4, amp: 0.4 }));
  }
  // The stamp: one box holding the whole stack (two services, one store). Local coords, centre (0,0).
  // o.w/o.h size it; o.label writes an SVG label at the top. Returns { w, h, svc: [[x,y,w,h]x2], db: [cx,y,w,h] }.
  function stamp(g, t0, o = {}) {
    const w = o.w || 300, h = o.h || 240, d = o.d || 1, q = (e = {}) => ({ w: o.sw || 7, parent: g, color: o.color, ...e });
    WB.rect(-w / 2, -h / 2, w, h, t0, 0.5 * d, q());
    const top = -h / 2 + (o.label ? 72 : 26), sh = h * 0.22, sw = w * 0.34;
    if (o.label) stext(g, o.label, 0, -h / 2 + 52, o.lt != null ? o.lt : t0 + 0.3 * d, { size: o.size || 44, color: o.lc });
    const svc = [[-w * 0.4, top, sw, sh], [w * 0.06, top, sw, sh]];
    svc.forEach(([x, y, a, b], k) => WB.rect(x, y, a, b, t0 + (0.35 + k * 0.1) * d, 0.3 * d, q({ w: 5 })));
    const dw = w * 0.36, dy = top + sh + 26, dh = Math.max(24, h / 2 - dy - 34 - dw * 0.14);
    DRAW.db(0, dy, dw, dh, t0 + 0.55 * d, { w: 5, parent: g, color: o.color });
    return { w, h, svc, db: [0, dy, dw, dh] };
  }
  // A dashed region box with a label at its top left.
  function region(x, y, w, h, label, t0, o = {}) {
    SC.dashRect(x, y, w, h, t0, o.dur || 0.8, { w: 4, color: mu, parent: o.parent });
    if (label) return WB.text(label, x + 20, y + 10, t0 + 0.3, { size: o.size || 40, color: mu });
  }
  // A catalog card: header and rows of "tenant → stamp". rows: [[left, right], ...]. Returns row text elements.
  function catalog(x, y, w, rows, t0, o = {}) {
    const rh = o.rh || 60, h = 76 + rows.length * rh;
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    WB.line(x, y + 70, x + w, y + 70, t0 + 0.4, 0.2, P(o, { w: 4 }));
    const els = [WB.text(o.title || 'catalog', x + w / 2, y + 8, t0 + 0.3, { align: 'center', size: o.size || 44 })];
    rows.forEach(([a, b], k) => {
      els.push(WB.text(a, x + 30, y + 78 + k * rh, t0 + 0.6 + k * 0.15, { size: 38, color: mu }));
      els.push(WB.text('→ ' + b, x + w - 30 - 76, y + 78 + k * rh, t0 + 0.7 + k * 0.15, { size: 38 }));
    });
    return { els, h };
  }
  window.S = { stext, render, dot, along, shop, oven, flame, bolt, pin, office, geode, stamp, region, catalog, mu, ac, P };
})();

// ---- the geode board (s09-s11, s13): three dashed regions, people at the bottom, a node top left, a store top right.
(function () {
  const RG = [120, 710, 1300], RW = 500, RY = 330, RH = 530;
  const cx = (i) => RG[i] + RW / 2;
  const node = (i) => [cx(i) - 210, 400, 170, 110];           // x, y, w, h of the node server
  const store = (i) => [cx(i) + 110, 410, 140, 70];            // cx, y, w, h of the store
  const folk = (i) => [cx(i) - 140, cx(i), cx(i) + 140];       // people x, feet at 840
  function regions(t0, o = {}) { const d = o.d || 1; RG.forEach((x, i) => S.region(x, RY, RW, RH, 'region', t0 + i * 0.25 * d, { dur: 0.8 * d, parent: o.parent })); }
  function people(i, t0, o = {}) { folk(i).forEach((x, k) => DRAW.person(x, 840, t0 + k * 0.12 * (o.d || 1), { s: 0.55, w: 5, parent: o.parent })); }
  function nodeAt(i, t0, o = {}) { const [x, y, w, h] = node(i); DRAW.server(x, y, w, h, t0, { w: 6, parent: o.parent });
    if (o.label !== false) return WB.text(o.label || 'node', x + w / 2, y + h + 6, t0 + 0.4, { align: 'center', size: 40, color: o.lc }); }
  function storeAt(i, t0, o = {}) { const [c, y, w, h] = store(i); DRAW.db(c, y, w, h, t0, { w: 6, parent: o.parent, color: o.color }); }
  window.GEO = { RG, RW, RY, RH, cx, node, store, folk, regions, people, nodeAt, storeAt };
})();
