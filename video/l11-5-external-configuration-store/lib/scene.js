// Project-only drawings for Lesson 11.5 (not a kit file). Base copied from Lesson 10.8's lib/scene.js; key/eye/bell from 9.3.
// fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, place, person, magnifier, padlock, calendar,
// chart, bubble, warn are copied from Lesson 9.6's lib/scene.js; eye and noEntry from Lesson 9.3; stopwatch from
// Lesson 9.2; monitor from Lesson 9.5 (without the heartbeat line).
// Visual threads: the bank statement's lines (s01-s02) become the event log (s03-s09, s16-s17): a row of
// cards at LOG (y 300-450) with an append arrow on its right end. The CQRS board (s11-s13, s15) keeps the write
// model on the left (x ~ 560) and the read models on the right (x ~ 1360).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g, k: (el) => (el && els.push(el), el) }), k: (el) => (el && els.push(el), el),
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
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  const place = (g, x, y, op = 1, s = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${s !== 1 ? ` scale(${s.toFixed(3)})` : ''}`); g.style.opacity = op; };
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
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
  function eye(cx, cy, w, t0, o = {}) {
    const h = w * 0.36;
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy - h * 1.4} ${cx + w / 2} ${cy}`, t0, 0.35, P(o));
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy + h * 1.4} ${cx + w / 2} ${cy}`, t0 + 0.25, 0.35, P(o));
    WB.circle(cx, cy, h * 0.55, t0 + 0.5, 0.3, P(o));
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
  function monitor(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    WB.line(x + w / 2, y + h, x + w / 2, y + h + 40, t0 + 0.4, 0.15, P(o, { w: o.w || 7 }));
    WB.line(x + w * 0.3, y + h + 40, x + w * 0.7, y + h + 40, t0 + 0.5, 0.15, P(o, { w: o.w || 7 }));
  }

  // ---- new for this lesson
  // A card in the log: box with one or two short lines of text (hand font). Returns the label elements.
  function card(x, y, w, h, lines, t0, o = {}) {
    WB.rect(x, y, w, h, t0, o.dur || 0.45, P(o));
    if (o.fill) WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.3, 0.4, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    const sz = o.size || 38, lh = sz * 1.18, y0 = y + h / 2 - (lines.length * lh) / 2 - sz * 0.05, els = [];
    lines.forEach((s, i) => els.push(WB.text(s, x + w / 2, y0 + i * lh, t0 + 0.3 + i * 0.25, { align: 'center', size: sz, color: i && o.c2 ? o.c2 : o.color, cls: o.cls })));
    return els;
  }
  // A filled card the scene moves (an event travelling). Centre (0,0). SVG text so it moves with the group.
  function chipTok(parent, label, o = {}) {
    const g = document.createElementNS(NS, 'g'), w = o.w || 120, h = o.h || 64, c = o.color || 'var(--ink)';
    const r = document.createElementNS(NS, 'rect');
    Object.entries({ x: -w / 2, y: -h / 2, width: w, height: h, rx: 8, fill: 'var(--ground)', stroke: c, 'stroke-width': 5 }).forEach(([k, v]) => r.setAttribute(k, v));
    g.appendChild(r);
    if (o.fill) { const f = r.cloneNode(); f.setAttribute('fill', 'var(--tint)'); f.setAttribute('stroke', 'none'); f.style.opacity = o.fill; g.appendChild(f); }
    if (label) { const tx = document.createElementNS(NS, 'text'); Object.entries({ x: 0, y: (o.size || 36) * 0.36, 'text-anchor': 'middle', fill: c, 'font-size': o.size || 36, 'font-weight': 700 }).forEach(([k, v]) => tx.setAttribute(k, v));
      tx.style.fontFamily = 'var(--hand)'; tx.textContent = label; g.appendChild(tx); }
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // Keyframed placement: keys [[t, x, y, op?, s?], ...].
  function track(g, keys, t, e = 'inOutCubic') {
    let k = keys.findIndex((q) => q[0] > t), v;
    if (k === 0) v = keys[0]; else if (k < 0) v = keys[keys.length - 1];
    else { const a = keys[k - 1], b = keys[k], p = MG.prog(t, a[0], b[0] - a[0], e); v = a.map((x, i) => (i === 0 ? t : (x == null ? 1 : x) + ((b[i] == null ? 1 : b[i]) - (x == null ? 1 : x)) * p)); }
    place(g, v[1], v[2], v[3] == null ? 1 : v[3], v[4] == null ? 1 : v[4]);
  }
  // A bar chart: hs are 0..1 heights.
  function bars(x, y, w, h, hs, t0, o = {}) {
    WB.poly([[x, y], [x, y + h], [x + w, y + h]], t0, 0.35, P(o, { w: o.w || 5, amp: 0.6 }));
    const bw = (w - 20) / hs.length;
    hs.forEach((v, i) => { const bh = v * (h - 10), bx = x + 14 + i * bw;
      WB.rect(bx, y + h - bh, bw * 0.62, bh, t0 + 0.3 + i * 0.12, 0.25, P(o, { w: 4, amp: 0.5 })); });
  }
  // A gear (a worker), centre (cx, cy), radius r.
  function gear(cx, cy, r, t0, o = {}) {
    const n = 8, pts = [];
    for (let k = 0; k < n * 4; k++) { const a = (k / (n * 4)) * Math.PI * 2, rr = (k % 4 < 2) ? r : r * 0.78; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
    WB.poly(pts, t0, 0.6, P(o, { closed: true, amp: 0.4 }));
    WB.circle(cx, cy, r * 0.3, t0 + 0.5, 0.2, P(o, { w: 5 }));
  }
  // A bucket (object storage).
  function bucket(cx, y, w, h, t0, o = {}) {
    const ry = w * 0.12;
    WB.circle(cx, y, w / 2, t0, 0.35, P(o, { ry, amp: 1, turns: 1 }));
    WB.poly([[cx - w / 2, y], [cx - w * 0.38, y + h], [cx + w * 0.38, y + h], [cx + w / 2, y]], t0 + 0.3, 0.45, P(o, { amp: 0.8 }));
  }
  // A pencil, tip at (x, y), pointing down-left.
  function pencil(x, y, s, t0, o = {}) {
    const p = (dx, dy) => [x + dx * s, y + dy * s];
    WB.poly([p(0, 0), p(10, -30), p(80, -100), p(100, -80), p(30, -10), p(0, 0)], t0, 0.45, P(o, { amp: 0.4 }));
    WB.line(...p(10, -30), ...p(30, -10), t0 + 0.4, 0.1, P(o, { w: 4 }));
  }

  // Small icon of an event log: n cards in a row from (x, y), each w x h, then an append arrow. d scales timing.
  function miniLog(x, y, t0, o = {}) {
    const w = o.cw || 120, h = o.ch || 90, gap = o.gap || 22, n = o.n || 4, d = o.d || 1;
    for (let k = 0; k < n; k++) { WB.rect(x + k * (w + gap), y, w, h, t0 + k * 0.25 * d, 0.3 * d, P(o));
      WB.line(x + k * (w + gap) + w * 0.2, y + h * 0.4, x + k * (w + gap) + w * 0.8, y + h * 0.4, t0 + (k * 0.25 + 0.2) * d, 0.12 * d, P(o, { w: 4, color: mu }));
      WB.line(x + k * (w + gap) + w * 0.2, y + h * 0.65, x + k * (w + gap) + w * 0.55, y + h * 0.65, t0 + (k * 0.25 + 0.28) * d, 0.1 * d, P(o, { w: 4, color: mu })); }
    const ax = x + n * (w + gap);
    WB.arrow(ax + 70, y + h / 2, ax + 4, y + h / 2, t0 + n * 0.25 * d, 0.3 * d, P(o, { w: 5, head: 18 }));
    return ax + 70;
  }
  // Small icon of CQRS: one write box on the left, two read boxes on the right, an arrow between.
  function miniCQRS(x, y, t0, o = {}) {
    const d = o.d || 1, sz = o.size || 40;
    WB.rect(x, y + 50, 220, 150, t0, 0.4 * d, P(o)); const a = WB.text('write', x + 110, y + 100, t0 + 0.3 * d, { align: 'center', size: sz });
    WB.arrow(x + 232, y + 125, x + 330, y + 125, t0 + 0.4 * d, 0.3 * d, P(o, { w: 5, head: 18 }));
    WB.rect(x + 345, y, 220, 110, t0 + 0.5 * d, 0.35 * d, P(o)); const b = WB.text('read', x + 455, y + 30, t0 + 0.75 * d, { align: 'center', size: sz });
    WB.rect(x + 345, y + 140, 220, 110, t0 + 0.65 * d, 0.35 * d, P(o)); const c = WB.text('read', x + 455, y + 170, t0 + 0.9 * d, { align: 'center', size: sz });
    return [a, b, c];
  }

  // A balance (copied from Lesson 9.4): returns { beam, L, R, cx, top, half }; tilt(b, deg) tips it (+ = right side down).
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

  // A lightning bolt (speed), copied from Lesson 9.6.
  function bolt(cx, cy, s, t0, o = {}) {
    const p = (x, y) => [cx + x * s, cy + y * s];
    WB.poly([p(12, -55), p(-26, 6), p(2, 6), p(-14, 55), p(28, -10), p(0, -10), p(12, -55)], t0, o.dur || 0.4, P(o, { closed: false, amp: 0.6, w: o.w || 6 }));
  }
  // A small table (tidy structure): r rows x c columns.
  function grid(x, y, w, h, r, c, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    for (let i = 1; i < r; i++) WB.line(x, y + (h * i) / r, x + w, y + (h * i) / r, t0 + 0.3 + i * 0.08, 0.15, P(o, { w: 4 }));
    for (let j = 1; j < c; j++) WB.line(x + (w * j) / c, y, x + (w * j) / c, y + h, t0 + 0.5 + j * 0.08, 0.15, P(o, { w: 4 }));
  }

  // The CQRS board of s12, drawn quickly from t0 (for the scene that continues it). Same positions as s12.
  function cqrsBoard(t0, o = {}) {
    const g = o.parent, q = (e = {}) => ({ w: 6, parent: g, ...e }), els = [], tx = (s, x, y, t, e) => { const el = WB.text(s, x, y, t, { dur: 0.3, ...e }); els.push(el); return el; };
    const split = WB.group(); if (g) g.appendChild(split); split.style.opacity = 0.3;
    dashLine(1010, 130, 1010, 860, t0, 0.4, { w: 6, color: 'var(--accent)', parent: split });
    tx('write side', 540, 60, t0, { align: 'center', size: 56 }); tx('read side', 1480, 60, t0, { align: 'center', size: 56 });
    person(160, 470, t0, { s: 0.9, parent: g }); WB.arrow(225, 385, 555, 385, t0 + 0.1, 0.25, q({ head: 22 }));
    tx('command', 390, 320, t0 + 0.1, { align: 'center', size: 46 }); tx('request to change', 390, 410, t0 + 0.1, { align: 'center', size: 38, color: mu });
    DRAW.db(700, 300, 260, 170, t0, q({ w: 7 })); tx('write model', 700, 530, t0 + 0.1, { align: 'center', size: 50 });
    person(1780, 470, t0, { s: 0.9, parent: g });
    WB.arrow(1730, 360, 1535, 275, t0 + 0.1, 0.25, q({ head: 22 })); WB.arrow(1730, 400, 1535, 505, t0 + 0.1, 0.25, q({ head: 22 }));
    tx('query', 1740, 210, t0 + 0.1, { align: 'center', size: 46 }); tx('request to read', 1700, 500, t0 + 0.1, { align: 'center', size: 38, color: mu });
    WB.rect(1180, 200, 340, 140, t0, 0.3, q({ w: 7 })); WB.rect(1180, 440, 340, 140, t0, 0.3, q({ w: 7 }));
    tx('read model', 1350, 212, t0 + 0.1, { align: 'center', size: 42 }); tx('read model', 1350, 452, t0 + 0.1, { align: 'center', size: 42 });
    magnifier(1330, 296, 18, t0 + 0.1, q({ w: 5 })); WB.rect(1250, 280, 60, 30, t0 + 0.1, 0.2, q({ w: 4 }));
    bars(1300, 506, 100, 60, [0.4, 0.9, 0.6], t0 + 0.1, q({ w: 4 }));
    WB.arrow(840, 360, 1170, 280, t0 + 0.2, 0.25, q({ head: 22 })); WB.arrow(840, 400, 1170, 500, t0 + 0.2, 0.25, q({ head: 22 }));
    tx('kept up to date', 1005, 600, t0 + 0.2, { align: 'center', size: 44 });
    return { els, split };
  }

  // A small robot head (an AI assistant), copied from Lesson 9.6.
  function bot(cx, cy, s, t0, o = {}) {
    const w = 120 * s, h = 96 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.45, P(o, { amp: 1 }));
    WB.line(cx, cy - h / 2, cx, cy - h / 2 - 26 * s, t0 + 0.35, 0.15, P(o, { w: 5 }));
    WB.circle(cx, cy - h / 2 - 34 * s, 8 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    [-1, 1].forEach((k) => WB.circle(cx + k * 26 * s, cy - 8 * s, 9 * s, t0 + 0.5, 0.15, P(o, { w: 5 })));
    WB.path(`M${cx - 24 * s} ${cy + 22 * s} Q${cx} ${cy + 36 * s} ${cx + 24 * s} ${cy + 22 * s}`, t0 + 0.6, 0.2, P(o, { w: 5 }));
  }
  // A name tag: a label shape with a hole, w x h at (x, y).
  function tag(x, y, w, h, t0, o = {}) {
    WB.poly([[x + 22, y], [x + w, y], [x + w, y + h], [x + 22, y + h], [x, y + h / 2]], t0, o.dur || 0.3, P(o, { closed: true, amp: 0.6, w: o.w || 5 }));
    WB.circle(x + 22, y + h / 2, 6, t0 + (o.dur || 0.3), 0.1, P(o, { w: 4 }));
    if (o.lines !== false) WB.line(x + 42, y + h / 2, x + w - 18, y + h / 2, t0 + (o.dur || 0.3) * 0.8, 0.12, P(o, { w: 4, color: mu }));
  }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, place, person, magnifier, padlock, calendar, chart, bubble, warn,
    eye, noEntry, stopwatch, monitor, card, chipTok, track, bars, gear, bucket, pencil, miniLog, miniCQRS, balance, tilt, bolt, grid, cqrsBoard, bot, tag, mu, P };
})();

// ---- Lesson 11.5 additions. Visual thread: the restaurant chalkboard (s02-s03) becomes the settings store, drawn
// with SC.store as a framed board with key = value rows, in every later scene.
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // Rows of "key = value" lines inside a box (muted). Returns the rows' y positions.
  function rows(x, y, w, h, n, t0, o = {}) {
    const ys = [], gap = h / (n + 1), d = o.rowGap == null ? 0.15 : o.rowGap;
    for (let i = 0; i < n; i++) {
      const yy = y + gap * (i + 1); ys.push(yy);
      const kw = (o.kw || [0.34, 0.26, 0.4, 0.3])[i % 4], vw = (o.vw || [0.22, 0.3, 0.18, 0.26])[i % 4];
      WB.line(x + w * 0.1, yy, x + w * (0.1 + kw), yy, t0 + i * d, 0.18, P(o, { w: 4, color: o.color || mu }));
      WB.line(x + w * 0.56, yy - 6, x + w * 0.6, yy - 6, t0 + i * d + 0.12, 0.06, P(o, { w: 4, color: o.color || mu }));
      WB.line(x + w * 0.56, yy + 6, x + w * 0.6, yy + 6, t0 + i * d + 0.15, 0.06, P(o, { w: 4, color: o.color || mu }));
      WB.line(x + w * 0.66, yy, x + w * (0.66 + vw), yy, t0 + i * d + 0.18, 0.15, P(o, { w: 4, color: o.color || mu }));
    }
    return ys;
  }
  // The settings store: a framed board (like the restaurant chalkboard) with key = value rows. o.rows (default 3),
  // o.label written below. Returns the label element (or null).
  function store(x, y, w, h, t0, o = {}) {
    const d = o.d || 1;
    WB.rect(x, y, w, h, t0, 0.5 * d, P(o, { w: o.w || 7 }));
    WB.rect(x + 16, y + 16, w - 32, h - 32, t0 + 0.35 * d, 0.4 * d, P(o, { w: 4, color: mu }));
    if (o.fill) WB.fill(x + 18, y + 18, w - 36, h - 36, t0 + 0.4 * d, 0.4, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    const n = o.rows == null ? 3 : o.rows;
    if (n) rows(x + 16, y + 16, w - 32, h - 32, n, t0 + 0.6 * d, { parent: o.parent, rowGap: 0.15 * d, kw: o.kw, vw: o.vw });
    if (o.label) { const el = WB.text(o.label, x + w / 2, y + h + 10, t0 + 0.4 * d, { align: 'center', size: o.size || 44, dur: o.ldur }); if (o.k) o.k(el); return el; }
    return null;
  }
  // Restaurant A-frame chalkboard: board, frame, two legs.
  function chalk(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    WB.rect(x + 14, y + 14, w - 28, h - 28, t0 + 0.35, 0.35, P(o, { w: 4, color: mu }));
    WB.line(x + 30, y + h, x - 10, y + h + 120, t0 + 0.6, 0.2, P(o, { w: o.w || 7 }));
    WB.line(x + w - 30, y + h, x + w + 10, y + h + 120, t0 + 0.7, 0.2, P(o, { w: o.w || 7 }));
  }
  // A folded menu: card, fold line, title line, item lines.
  function menu(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o));
    WB.line(x + w * 0.25, y + h * 0.18, x + w * 0.75, y + h * 0.18, t0 + 0.3, 0.12, P(o, { w: 5 }));
    const n = o.lines == null ? 3 : o.lines;
    for (let k = 0; k < n; k++) WB.line(x + w * 0.15, y + h * (0.38 + k * 0.17), x + w * (k % 2 ? 0.7 : 0.85), y + h * (0.38 + k * 0.17), t0 + 0.4 + k * 0.08, 0.12, P(o, { w: 4, color: mu }));
  }
  // A round table seen from the side: top ellipse and a leg.
  function table(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o, { ry: r * 0.28, amp: 1, turns: 1 }));
    WB.line(cx, cy + r * 0.28, cx, cy + r * 0.9, t0 + 0.3, 0.15, P(o));
    WB.line(cx - r * 0.4, cy + r * 0.9, cx + r * 0.4, cy + r * 0.9, t0 + 0.4, 0.12, P(o));
  }
  // A service box with its label. Returns the label.
  function svc(x, y, w, h, label, t0, o = {}) {
    WB.rect(x, y, w, h, t0, o.dur || 0.4, P(o));
    if (o.fill) WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.3, 0.4, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    const sz = o.size || 42;
    const el = label ? WB.text(label, x + w / 2, y + h / 2 - sz * 0.62, t0 + 0.25, { align: 'center', size: sz, color: o.color, dur: o.ldur }) : null;
    if (el && o.k) o.k(el); return el;
  }
  // A key: bow at (x, y), shaft to the right.
  function key(x, y, s, t0, o = {}) {
    WB.circle(x, y, 18 * s, t0, 0.3, P(o));
    WB.line(x + 18 * s, y, x + 80 * s, y, t0 + 0.25, 0.2, P(o));
    WB.poly([[x + 62 * s, y], [x + 62 * s, y + 16 * s]], t0 + 0.4, 0.1, P(o, { amp: 0.4 }));
    WB.poly([[x + 76 * s, y], [x + 76 * s, y + 20 * s]], t0 + 0.45, 0.1, P(o, { amp: 0.4 }));
  }
  // A bell (alert): dome, lip, clapper. Draw it inside a group to wiggle it.
  function bell(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 44 * s} ${cy + 30 * s} Q${cx - 36 * s} ${cy + 18 * s} ${cx - 34 * s} ${cy - 10 * s} Q${cx - 30 * s} ${cy - 52 * s} ${cx} ${cy - 54 * s} Q${cx + 30 * s} ${cy - 52 * s} ${cx + 34 * s} ${cy - 10 * s} Q${cx + 36 * s} ${cy + 18 * s} ${cx + 44 * s} ${cy + 30 * s} Z`, t0, 0.5, P(o));
    WB.circle(cx, cy + 42 * s, 9 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    WB.line(cx, cy - 54 * s, cx, cy - 66 * s, t0 + 0.5, 0.1, P(o, { w: 5 }));
  }
  // An undo arrow: a three-quarter circle turning anticlockwise, head at the end.
  function undo(cx, cy, r, t0, o = {}) {
    const pts = []; for (let k = 0; k <= 24; k++) { const a = (-20 - k * 11) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    WB.path(WB.roughD(pts, 0.6), t0, o.dur || 0.5, P(o));
    const [x2, y2] = pts[24], a = (-20 - 24 * 11) * Math.PI / 180, tx = Math.sin(a), ty = -Math.cos(a), L = o.head || 20, ang = Math.atan2(ty, tx);
    WB.poly([[x2 - L * Math.cos(ang - 0.5), y2 - L * Math.sin(ang - 0.5)], [x2, y2], [x2 - L * Math.cos(ang + 0.5), y2 - L * Math.sin(ang + 0.5)]], t0 + (o.dur || 0.5), 0.15, P(o, { amp: 0.4 }));
  }
  // A vault (secret store): box, inner door, dial with spokes, handle.
  function vault(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    WB.rect(x + 18, y + 18, w - 36, h - 36, t0 + 0.4, 0.4, P(o, { w: 4, color: mu }));
    const cx = x + w * 0.5, cy = y + h * 0.5, r = Math.min(w, h) * 0.2;
    WB.circle(cx, cy, r, t0 + 0.6, 0.3, P(o));
    [0, 1, 2, 3].forEach((k) => { const a = k * Math.PI / 2 + 0.4; WB.line(cx + r * Math.cos(a), cy + r * Math.sin(a), cx + r * 1.45 * Math.cos(a), cy + r * 1.45 * Math.sin(a), t0 + 0.85 + k * 0.05, 0.1, P(o, { w: 5 })); });
    WB.circle(cx, cy, 6, t0 + 0.9, 0.1, P(o, { w: 5 }));
  }
  // A small on/off switch: pill outline at (x, y) w x h; returns the knob group (translate it by w - h to switch on).
  function toggle(x, y, w, h, t0, o = {}) {
    const r = h / 2;
    WB.path(`M${x + r} ${y} L${x + w - r} ${y} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} L${x + r} ${y + h} A${r} ${r} 0 0 1 ${x + r} ${y}`, t0, 0.4, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.circle(x + r, y + r, r - 10, t0 + 0.35, 0.2, P(o, { parent: g, w: 6 }));
    return g;
  }
  // A power symbol (start).
  function power(cx, cy, r, t0, o = {}) {
    const pts = []; for (let k = 0; k <= 20; k++) { const a = (-50 + k * 14) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    WB.path(WB.roughD(pts, 0.5), t0, 0.35, P(o));
    WB.line(cx, cy - r - 6, cx, cy - r * 0.15, t0 + 0.3, 0.12, P(o));
  }
  // An eye (watching).
  function eye(cx, cy, w, t0, o = {}) {
    const h = w * 0.36;
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy - h * 1.4} ${cx + w / 2} ${cy}`, t0, 0.35, P(o));
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy + h * 1.4} ${cx + w / 2} ${cy}`, t0 + 0.25, 0.35, P(o));
    WB.circle(cx, cy, h * 0.55, t0 + 0.5, 0.3, P(o));
  }
  // A risk gauge for s14-s17: half dial; returns the needle group. lvl(g, cx, cy, f) turns it, f 0 (low) .. 1 (high).
  function risk(cx, cy, r, t0, o = {}) { return DRAW.gauge(cx, cy, r, t0, P(o, { w: o.w || 6 })); }
  // Needle drawn pointing low-left at about 30 degrees above the axis; f 0..1 sweeps it to high-right.
  const lvl = (g, cx, cy, f) => g.setAttribute('transform', `rotate(${(-18 + f * 150).toFixed(1)} ${cx} ${cy})`);

  Object.assign(window.SC, { rows, store, chalk, menu, table, svc, key, bell, undo, vault, toggle, power, eye, risk, lvl });
})();
// A filled dot the scene moves (a request or a change travelling). Returns the circle; place it with SC.at.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  function dot(parent, r = 14, color = 'var(--ink)') {
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', r); c.setAttribute('fill', color); c.style.opacity = 0;
    (parent || WB.group()).appendChild(c); return c;
  }
  // Move dot c from (x1,y1) to (x2,y2) between t0 and t0+dur; hidden outside unless o.stay.
  function run(c, t, t0, dur, x1, y1, x2, y2, o = {}) {
    if (t < t0 || (t > t0 + dur && !o.stay)) return false;
    const p = MG.prog(t, t0, dur, o.ease || 'inOutCubic');
    c.setAttribute('cx', (x1 + (x2 - x1) * p).toFixed(1)); c.setAttribute('cy', (y1 + (y2 - y1) * p).toFixed(1)); c.style.opacity = o.op == null ? 1 : o.op; return true;
  }
  // Several runs for one dot: list of [t0, dur, x1, y1, x2, y2].
  function runs(c, t, list, o = {}) { c.style.opacity = 0; for (const r of list) if (run(c, t, ...r, o)) return; }
  Object.assign(window.SC, { dot, run, runs });
})();
