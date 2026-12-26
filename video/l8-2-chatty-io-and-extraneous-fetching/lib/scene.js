// Project-only drawings for Lesson 8.2 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the errand board (house on the left, shop on the right, a walker between: s01, s02, s04, s06),
// the fruit stall, lemon and bin (s03, s04, s11, s14), the call board (a service box and its store, with calls
// as arrows or as a sequence diagram: s05-s10, s12, s15, s16) and the question path (index, question service,
// metadata store, model: s17-s19, s21, s22).
// Helpers copied from Lesson 4.1's scene.js: fader, shift, dashes, arc, arcAt, glow, dot, token, place, srv,
// bubble, funnel, hourglass.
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
  function shift(G, dx, dy, s = 1) {
    G.g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)}) scale(${s})`);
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
  // A curved arrow (quadratic) bulging by `bend` (negative = up). Returns the path.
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
  // A moving dot (filled), placed by the scene with cx/cy. o.stroke gives it an ink outline.
  function dot(parent, r = 14, color = 'var(--ink)', stroke) {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    if (stroke) { el.setAttribute('stroke', stroke); el.setAttribute('stroke-width', 4); }
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const setDot = (el, x, y, op = 1) => { el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1)); el.style.opacity = op; };
  // A small moving document (filled page) placed with translate. Returns the group.
  function token(parent, s = 1, color = 'var(--ink)') {
    const g = document.createElementNS(NS, 'g'), p = document.createElementNS(NS, 'path');
    p.setAttribute('d', `M${-16 * s} ${-20 * s} L${8 * s} ${-20 * s} L${16 * s} ${-12 * s} L${16 * s} ${20 * s} L${-16 * s} ${20 * s} Z`);
    p.setAttribute('fill', 'var(--ground)'); p.setAttribute('stroke', color); p.setAttribute('stroke-width', 4); p.setAttribute('stroke-linejoin', 'round');
    g.appendChild(p);
    [-6, 4].forEach((y) => { const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', -9 * s); l.setAttribute('x2', 9 * s);
      l.setAttribute('y1', y * s); l.setAttribute('y2', y * s); l.setAttribute('stroke', mu); l.setAttribute('stroke-width', 3); g.appendChild(l); });
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // A parcel (box with a cross tape), w x h centred on its translate point. Returns the group.
  function parcel(parent, w = 60, h = 44) {
    const g = document.createElementNS(NS, 'g');
    const r = document.createElementNS(NS, 'rect');
    Object.entries({ x: -w / 2, y: -h / 2, width: w, height: h, rx: 4, fill: 'var(--ground)', stroke: 'var(--ink)', 'stroke-width': 5 }).forEach(([k, v]) => r.setAttribute(k, v));
    g.appendChild(r);
    [[-w / 2, 0, w / 2, 0], [0, -h / 2, 0, h / 2]].forEach(([a, b, c, d]) => { const l = document.createElementNS(NS, 'line');
      Object.entries({ x1: a, y1: b, x2: c, y2: d, stroke: 'var(--accent)', 'stroke-width': 4 }).forEach(([k, v]) => l.setAttribute(k, v)); g.appendChild(l); });
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  const place = (g, x, y, op = 1, s = 1, rot = 0) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s})`); g.style.opacity = op; };

  // A server with an optional label below.
  function srv(x, y, label, t0, o = {}) {
    const w = o.sw || 170, h = o.sh || 120;
    DRAW.server(x, y, w, h, t0, P(o));
    if (label) return WB.text(label, x + w / 2, y + h + 10, t0 + 0.4, { align: 'center', size: o.size || 40, color: o.lc, cls: o.cls });
  }
  function bubble(x, y, w, h, t0, o = {}) {
    const pts = o.right ? [[x, y], [x + w, y], [x + w, y + h], [x + w - 40, y + h], [x + w - 30, y + h + 36], [x + w - 70, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 36], [x + 40, y + h], [x, y + h]];
    WB.poly(pts, t0, o.dur || 0.5, P(o, { closed: true, amp: 1.0 }));
  }
  // A thought bubble (cloud-ish) with two small trailing circles towards (tx, ty).
  function thought(cx, cy, rx, ry, tx, ty, t0, o = {}) {
    WB.circle(cx, cy, rx, t0, 0.5, P(o, { ry, amp: 3 }));
    const dx = tx - cx, dy = ty - cy;
    WB.circle(cx + dx * 0.62, cy + dy * 0.62, 12, t0 + 0.4, 0.15, P(o, { w: 4 }));
    WB.circle(cx + dx * 0.82, cy + dy * 0.82, 7, t0 + 0.5, 0.12, P(o, { w: 4 }));
  }
  function funnel(cx, y, w, t0, o = {}) {
    WB.poly([[cx - w / 2, y], [cx + w / 2, y], [cx + w * 0.1, y + w * 0.55], [cx + w * 0.1, y + w * 0.9], [cx - w * 0.1, y + w * 0.9], [cx - w * 0.1, y + w * 0.55]],
      t0, 0.5, P(o, { closed: true, amp: 0.8 }));
  }
  // An hourglass centred at (cx, cy), height 2h. Returns sand(t, f) with f 0..1 run out.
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

  // ---- the errand board
  // A house: base centre (cx, y), width w.
  function house(cx, y, w, t0, o = {}) {
    const h = w * 0.72, x = cx - w / 2;
    WB.rect(x, y - h, w, h, t0, 0.45, P(o, { w: o.w || 7 }));
    WB.poly([[x - 24, y - h + 4], [cx, y - h - w * 0.5], [x + w + 24, y - h + 4]], t0 + 0.35, 0.35, P(o, { w: o.w || 7, amp: 1 }));
    WB.rect(cx - w * 0.12, y - h * 0.5, w * 0.24, h * 0.5, t0 + 0.6, 0.2, P(o, { w: 5, amp: 0.5 }));
    WB.rect(x + w * 0.1, y - h * 0.78, w * 0.2, w * 0.18, t0 + 0.7, 0.15, P(o, { w: 4, amp: 0.4 }));
  }
  // A shop: base centre (cx, y), width w. Striped awning.
  function shop(cx, y, w, t0, o = {}) {
    const h = w * 0.7, x = cx - w / 2, aw = h * 0.28;
    WB.rect(x, y - h, w, h, t0, 0.45, P(o, { w: o.w || 7 }));
    const sc = [...Array(6)].map((_, k) => `Q${(x - 16 + (w + 32) * (k + 0.5) / 6).toFixed(1)} ${y - h + aw + 26} ${(x - 16 + (w + 32) * (k + 1) / 6).toFixed(1)} ${y - h + aw}`).join(' ');
    WB.path(`M${x - 16} ${y - h - 10} L${x + w + 16} ${y - h - 10} L${x + w + 16} ${y - h + aw} L${x - 16} ${y - h + aw} Z`, t0 + 0.3, 0.4, P(o, { w: 6 }));
    WB.path(`M${x - 16} ${y - h + aw} ${sc}`, t0 + 0.55, 0.3, P(o, { w: 5 }));
    if (!o.plain) WB.fill(x - 12, y - h - 6, w + 24, aw + 2, t0 + 0.5, 0.4, 'var(--tint)', { opacity: 0.35, parent: o.parent });
    WB.rect(cx + w * 0.12, y - h * 0.46, w * 0.22, h * 0.46, t0 + 0.7, 0.2, P(o, { w: 5, amp: 0.5 }));
    WB.rect(x + w * 0.12, y - h * 0.44, w * 0.32, h * 0.24, t0 + 0.8, 0.2, P(o, { w: 4, amp: 0.4 }));
  }
  // A recipe card with n ingredient lines. Returns the y of each line (for highlights).
  function recipe(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o, { w: o.w || 6 }));
    const ys = [];
    for (let k = 0; k < n; k++) { const yy = y + 34 + k * ((h - 60) / (n - 1)); ys.push(yy);
      WB.circle(x + 28, yy, 4, t0 + 0.35 + k * 0.05, 0.08, P(o, { w: 4 }));
      WB.line(x + 46, yy, x + w * (0.55 + 0.3 * ((k * 37) % 10) / 10), yy, t0 + 0.38 + k * 0.05, 0.12, P(o, { w: 4, color: mu })); }
    return ys;
  }
  // A walker: a person drawn at the origin (feet at 0) inside a group; the scene moves it with place().
  function walker(t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    DRAW.person(0, 0, t0, { s: o.s || 0.7, w: o.w || 6, parent: g });
    return g;
  }
  // A walker's bob while moving: small vertical offset from phase p.
  const bob = (p) => -Math.abs(Math.sin(p * Math.PI * 8)) * 8;
  // A flour sack centred at (cx, cy).
  function sack(cx, cy, s, t0, o = {}) {
    WB.poly([[cx - 26 * s, cy - 34 * s], [cx + 26 * s, cy - 34 * s], [cx + 36 * s, cy + 34 * s], [cx - 36 * s, cy + 34 * s]], t0, 0.4, P(o, { closed: true, amp: 0.8, w: o.w || 5 }));
    WB.line(cx - 26 * s, cy - 20 * s, cx + 26 * s, cy - 20 * s, t0 + 0.35, 0.12, P(o, { w: 4 }));
  }
  // Three eggs in a row centred at (cx, cy).
  function eggs(cx, cy, s, t0, o = {}) {
    [-1, 0, 1].forEach((k) => WB.circle(cx + k * 30 * s, cy, 13 * s, t0 + k * 0.08 + 0.08, 0.2, P(o, { w: 4, ry: 18 * s, amp: 0.5 })));
    WB.poly([[cx - 52 * s, cy + 4 * s], [cx - 46 * s, cy + 26 * s], [cx + 46 * s, cy + 26 * s], [cx + 52 * s, cy + 4 * s]], t0 + 0.3, 0.3, P(o, { w: 4, amp: 0.5 }));
  }
  // Tally marks: n marks from (x, y), in fives; mark k appears at times[k] (or t0 + k*step).
  function tally(x, y, n, t0, step, o = {}) {
    const h = o.h || 60;
    for (let k = 0; k < n; k++) { const grp = Math.floor(k / 5), i = k % 5, gx = x + grp * (o.gap || 130), tk = Array.isArray(t0) ? t0[k] : t0 + k * step;
      if (i === 4) WB.line(gx - 10, y + h - 6, gx + 4 * 22 + 10, y + 6, tk, 0.12, P(o, { w: 5 }));
      else WB.line(gx + i * 22, y, gx + i * 22, y + h, tk, 0.1, P(o, { w: 5 })); }
  }

  // ---- fruit stall, lemon, bin
  function lemon(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 48 * s} ${cy} Q${cx - 42 * s} ${cy - 38 * s} ${cx} ${cy - 36 * s} Q${cx + 42 * s} ${cy - 38 * s} ${cx + 48 * s} ${cy}` +
      ` Q${cx + 42 * s} ${cy + 38 * s} ${cx} ${cy + 36 * s} Q${cx - 42 * s} ${cy + 38 * s} ${cx - 48 * s} ${cy}`, t0, 0.45, P(o, { w: o.w || 6 }));
    WB.line(cx + 48 * s, cy, cx + 60 * s, cy - 3 * s, t0 + 0.4, 0.1, P(o, { w: 5 })); WB.line(cx - 48 * s, cy, cx - 60 * s, cy + 3 * s, t0 + 0.45, 0.1, P(o, { w: 5 }));
    if (o.fill !== false) WB.fill(cx - 38 * s, cy - 28 * s, 76 * s, 56 * s, t0 + 0.4, 0.3, 'var(--tint)', { opacity: 0.4, parent: o.parent, rx: 26 * s });
  }
  // A fruit: a filled round SVG element the scene can move (place()). kind 0..2 changes the shape a little.
  function fruit(parent, r = 18, kind = 0) {
    const g = document.createElementNS(NS, 'g'), c = document.createElementNS(NS, 'ellipse');
    Object.entries({ cx: 0, cy: 0, rx: kind === 1 ? r * 1.25 : r, ry: r, fill: kind === 2 ? 'var(--ground)' : 'var(--tint)', 'fill-opacity': kind === 2 ? 1 : 0.4,
      stroke: 'var(--ink)', 'stroke-width': 4 }).forEach(([k, v]) => c.setAttribute(k, v));
    g.appendChild(c);
    const st = document.createElementNS(NS, 'line');
    Object.entries({ x1: 0, y1: -r, x2: 4, y2: -r - 9, stroke: 'var(--ink)', 'stroke-width': 4, 'stroke-linecap': 'round' }).forEach(([k, v]) => st.setAttribute(k, v));
    g.appendChild(st); g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // A fruit stall: counter (x, y, w, h) with posts and a striped roof above. Returns slots for fruits on the counter.
  function stall(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o, { w: o.w || 7 }));
    WB.line(x + 14, y, x + 14, y - h * 1.5, t0 + 0.3, 0.25, P(o, { w: 6 })); WB.line(x + w - 14, y, x + w - 14, y - h * 1.5, t0 + 0.35, 0.25, P(o, { w: 6 }));
    WB.poly([[x - 30, y - h * 1.5], [x + w + 30, y - h * 1.5], [x + w, y - h * 1.95], [x, y - h * 1.95]], t0 + 0.5, 0.4, P(o, { closed: true, w: 6, amp: 1 }));
    for (let k = 1; k < 5; k++) WB.line(x - 30 + (w + 60) * k / 5, y - h * 1.5, x + w * k / 5, y - h * 1.95, t0 + 0.75 + k * 0.04, 0.12, P(o, { w: 4 }));
    if (o.fill !== false) WB.fill(x - 26, y - h * 1.93, w + 52, h * 0.42, t0 + 0.8, 0.4, 'var(--tint)', { opacity: 0.3, parent: o.parent });
    const slots = [], cols = o.cols || 7, rows = o.rows || 3;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols - (r % 2); c++)
      slots.push([x + 40 + (c + (r % 2) * 0.5) * ((w - 80) / (cols - 1)), y - 22 - r * 32]);
    return slots;
  }
  // A bin: base centre (cx, y), width w.
  function bin(cx, y, w, t0, o = {}) {
    const h = w * 1.15;
    WB.poly([[cx - w / 2, y - h], [cx - w * 0.4, y], [cx + w * 0.4, y], [cx + w / 2, y - h]], t0, 0.45, P(o, { w: o.w || 7, amp: 0.8 }));
    WB.line(cx - w / 2 - 14, y - h - 6, cx + w / 2 + 14, y - h - 6, t0 + 0.4, 0.2, P(o, { w: o.w || 7 }));
    WB.line(cx - 18, y - h - 20, cx + 18, y - h - 20, t0 + 0.5, 0.12, P(o, { w: 6 }));
    [-0.2, 0, 0.2].forEach((f, k) => WB.line(cx + w * f, y - h + 24, cx + w * f * 0.85, y - 18, t0 + 0.55 + k * 0.05, 0.15, P(o, { w: 4, color: mu })));
  }

  // ---- the call board
  // A service: a box with a small window bar (a program). Returns the label element.
  function service(x, y, w, h, label, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o, { w: o.w || 7 }));
    WB.line(x, y + 34, x + w, y + 34, t0 + 0.35, 0.2, P(o, { w: 4 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 20 + k * 20, y + 17, 5, t0 + 0.4 + k * 0.04, 0.1, P(o, { w: 3 })));
    if (label) return WB.text(label, x + w / 2, o.labelBelow ? y + h + 10 : y + 34 + (h - 34) / 2 - (o.size || 42) * 0.6, t0 + 0.4, { align: 'center', size: o.size || 42, color: o.lc });
  }
  // A store: DRAW.db with a label below. Returns the label element.
  function store(cx, y, w, h, label, t0, o = {}) {
    DRAW.db(cx, y, w, h, t0, P(o, { w: o.w || 7 }));
    if (label) return WB.text(label, cx, y + h + Math.max(12, w * 0.14) + 10, t0 + 0.5, { align: 'center', size: o.size || 42, color: o.lc });
  }
  // A memory chip centred at (cx, cy), w x h, with pins.
  function chip(cx, cy, w, h, t0, o = {}) {
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.4, P(o, { w: o.w || 5 }));
    const n = Math.max(3, Math.round(w / 40));
    for (let k = 0; k < n; k++) { const x = cx - w / 2 + w * (k + 0.5) / n;
      WB.line(x, cy - h / 2, x, cy - h / 2 - 12, t0 + 0.3 + k * 0.03, 0.08, P(o, { w: 4 }));
      WB.line(x, cy + h / 2, x, cy + h / 2 + 12, t0 + 0.32 + k * 0.03, 0.08, P(o, { w: 4 })); }
  }
  // A gear centred at (cx, cy). Drawn inside its own group so the scene can spin it. Returns the group.
  function gear(cx, cy, r, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    const n = o.teeth || 8, pts = [];
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, d = Math.PI / n * 0.5;
      [[a - d * 1.4, r], [a - d * 0.8, r * 1.28], [a + d * 0.8, r * 1.28], [a + d * 1.4, r]].forEach(([aa, rr]) => pts.push([cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr])); }
    WB.poly(pts, t0, 0.6, { w: o.w || 5, color: o.color, closed: true, amp: 0.3, parent: g });
    WB.circle(cx, cy, r * 0.35, t0 + 0.5, 0.2, { w: o.w || 5, color: o.color, parent: g });
    return g;
  }
  const spin = (g, cx, cy, deg) => g.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);
  // A stopwatch centred at (cx, cy); returns the hand group (rotate it about cx, cy).
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.35, 0.1, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.7, t0 + 0.45, 0.15, { w: 5, parent: g, color: o.hand });
    return g;
  }
  // A card listing ids: rect with n short rows (no numbers). Returns nothing.
  function idCard(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o, { w: o.w || 5 }));
    for (let k = 0; k < n; k++) { const yy = y + 18 + (k + 0.5) * ((h - 36) / n);
      WB.line(x + 16, yy, x + w - 16 - ((k * 23) % 3) * 12, yy, t0 + 0.3 + k * 0.03, 0.08, P(o, { w: 3, color: mu })); }
  }
  // A curly brace under a span (x1..x2) at y, opening downward toward the label.
  function brace(x1, x2, y, t0, o = {}) {
    const m = (x1 + x2) / 2, d = o.d || 22;
    WB.path(`M${x1} ${y} Q${x1} ${y + d} ${x1 + 30} ${y + d} L${m - 20} ${y + d} Q${m} ${y + d} ${m} ${y + d * 2} Q${m} ${y + d} ${m + 20} ${y + d} L${x2 - 30} ${y + d} Q${x2} ${y + d} ${x2} ${y}`,
      t0, o.dur || 0.5, P(o, { w: o.w || 5 }));
  }

  // ---- the question path (s17-s19): index, question service, metadata store, model
  const QP = { idx: [70, 300, 220, 170], svc: [470, 300, 300, 170], st: [1100, 268, 240, 140], model: [470, 650, 300, 150] };
  // Draws the board; at = { index, svc, store, model, arrows } times. Returns { els } (labels).
  function qpBoard(at, o = {}) {
    const q = (e = {}) => P(o, e), els = [];
    const [ix, iy, iw, ih] = QP.idx, [sx, sy, sw, sh] = QP.svc, [cx, cy, cw, ch] = QP.st, [mx, my, mw, mh] = QP.model;
    if (at.index != null) { WB.rect(ix, iy, iw, ih, at.index, 0.45, q({ w: 7 }));
      els.push(WB.text('index', ix + iw / 2, iy + ih / 2 - 28, at.index + 0.3, { align: 'center', size: 46 })); }
    if (at.svc != null) { service(sx, sy, sw, sh, null, at.svc, q()); els.push(WB.text('question', sx + sw / 2, sy + 46, at.svc + 0.4, { align: 'center', size: 42 }), WB.text('service', sx + sw / 2, sy + 98, at.svc + 0.6, { align: 'center', size: 42 })); }
    if (at.store != null) els.push(store(cx, cy, cw, ch, 'metadata store', at.store, q()));
    if (at.model != null) { WB.rect(mx, my, mw, mh, at.model, 0.45, q({ w: 7 }));
      els.push(WB.text('model', mx + mw / 2, my + mh / 2 - 28, at.model + 0.3, { align: 'center', size: 46 }));
      WB.arrow(sx + sw / 2, sy + sh + 8, mx + mw / 2, my - 10, at.model - 0.2, 0.3, q({ w: 5, head: 18 })); }
    return { els };
  }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, setDot, token, parcel, place, srv, bubble, thought, funnel, hourglass,
    house, shop, recipe, walker, bob, sack, eggs, tally, lemon, fruit, stall, bin, service, store, chip, gear, spin, stopwatch, idCard, brace,
    QP, qpBoard, mu, P };
})();
