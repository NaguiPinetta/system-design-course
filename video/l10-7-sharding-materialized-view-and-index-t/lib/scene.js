// Project-only drawings for Lesson 10.7 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// fader, shift, dashLine, dashArrow, arc, glow, dot, place, track, ticket are copied from Lesson 10.2's lib/scene.js;
// bubble, warn, magnifier, padlock, bell, coin, moon, loop from Lesson 9.6; eye from Lesson 9.3.
// Visual threads of this lesson:
//   the library (s01-s03): shelves of numbered books, the card file (-> index table), the noticeboard (-> view),
//   two buildings (-> shards). The three pattern icons (icoShard, icoView, icoIndex) are the library objects
//   redrawn as stores, always at TRIO x positions in the header scenes (s03, s04, s08, s09, s16, s23).
//   The shard board (router + stack of cylinders) is reused in s05-s08, s17, s21, s22.
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)', ac = 'var(--accent)';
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

  // ---- dashes and curves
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
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const place = (g, x, y, op = 1, s = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${s !== 1 ? ` scale(${s.toFixed(3)})` : ''}`); g.style.opacity = op; };
  // A paper slip (a record / message) centred at (0,0); moved with place/track. o.label writes a short word.
  function ticket(parent, o = {}) {
    const g = document.createElementNS(NS, 'g'), w = o.w || 60, h = o.h || 76, c = o.color || 'var(--ink)';
    const add = (tag, at) => { const e = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); g.appendChild(e); return e; };
    add('path', { d: `M${-w / 2} ${-h / 2} L${w / 2 - 14} ${-h / 2} L${w / 2} ${-h / 2 + 14} L${w / 2} ${h / 2} L${-w / 2} ${h / 2} Z`,
      fill: 'var(--ground)', stroke: c, 'stroke-width': 5, 'stroke-linejoin': 'round' });
    if (o.fill) { const f = add('rect', { x: -w / 2 + 4, y: -h / 2 + 4, width: w - 8, height: h - 8, fill: 'var(--tint)' }); f.style.opacity = o.fill; }
    if (o.label != null) {
      const tx = add('text', { x: 0, y: (o.ly || 13), 'text-anchor': 'middle', fill: c, 'font-size': o.size || 38, 'font-weight': 700 });
      tx.style.fontFamily = 'var(--hand)'; tx.textContent = o.label;
    } else {
      [-14, 4, 22].forEach((y, k) => add('line', { x1: -w * 0.3, x2: k === 2 ? w * 0.05 : w * 0.3, y1: y, y2: y, stroke: mu, 'stroke-width': 4, 'stroke-linecap': 'round' }));
    }
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // Keyframed placement: keys [[t, x, y, op, s?], ...]; eased between keys; held before the first and after the last.
  function track(g, keys, t, e = 'inOutCubic') {
    let k = keys.findIndex((q) => q[0] > t), v;
    if (k === 0) v = keys[0]; else if (k < 0) v = keys[keys.length - 1];
    else { const a = keys[k - 1], b = keys[k], p = MG.prog(t, a[0], b[0] - a[0], e); v = a.map((x, i) => (i === 0 ? t : (x == null ? 1 : x) + ((b[i] == null ? 1 : b[i]) - (x == null ? 1 : x)) * p)); }
    place(g, v[1], v[2], v[3] == null ? 1 : v[3], v[4] == null ? 1 : v[4]);
  }

  // ---- small icons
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
  // A magnifier as a movable group centred on its lens (place/track it).
  function lensG(r, parent, o = {}) {
    const g = document.createElementNS(NS, 'g'); (parent || WB.group()).appendChild(g);
    const add = (tag, at) => { const e = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); g.appendChild(e); return e; };
    add('circle', { cx: 0, cy: 0, r, fill: 'none', stroke: o.color || 'var(--ink)', 'stroke-width': 7 });
    add('line', { x1: r * 0.72, y1: r * 0.72, x2: r * 1.6, y2: r * 1.6, stroke: o.color || 'var(--ink)', 'stroke-width': 10, 'stroke-linecap': 'round' });
    g.style.opacity = 0; return g;
  }
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); WB.line(cx, cy + 3 * s, cx, cy + 16 * s, t0 + 0.7, 0.1, P(o, { w: 4 }));
  }
  function bell(cx, cy, s, t0, o = {}) {
    const p = (dx, dy) => `${cx + dx * s} ${cy + dy * s}`;
    WB.path(`M${p(-34, 22)} Q${p(-26, 14)} ${p(-26, -6)} Q${p(-26, -36)} ${p(0, -38)} Q${p(26, -36)} ${p(26, -6)} Q${p(26, 14)} ${p(34, 22)} Z`, t0, 0.45, P(o, { w: o.w || 5 }));
    WB.circle(cx, cy + 32 * s, 7 * s, t0 + 0.4, 0.12, P(o, { w: 4 }));
    if (o.ring) [-1, 1].forEach((k) => WB.path(`M${p(k * 42, -24)} Q${p(k * 54, -6)} ${p(k * 44, 14)}`, t0 + 0.5, 0.15, P(o, { w: 4 })));
  }
  function coin(cx, cy, r, t0, o = {}) { WB.circle(cx, cy, r, t0, 0.3, P(o)); WB.circle(cx, cy, r * 0.62, t0 + 0.25, 0.2, P(o, { w: 4 })); }
  function moon(cx, cy, r, t0, o = {}) { WB.path(`M${cx} ${cy - r} A${r} ${r} 0 1 0 ${cx} ${cy + r} A${r * 1.3} ${r * 1.3} 0 0 1 ${cx} ${cy - r}`, t0, 0.45, P(o, { w: o.w || 5 })); }
  function loop(cx, cy, r, t0, o = {}) {
    const a0 = Math.PI * 0.85, a1 = Math.PI * 2.25, pts = [...Array(21)].map((_, k) => { const a = a0 + (a1 - a0) * k / 20; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.6), t0, o.dur || 0.4, P(o, { w: o.w || 5 }));
    const [x2, y2] = pts[20], [x1, y1] = pts[18], a = Math.atan2(y2 - y1, x2 - x1), L = 16;
    WB.poly([[x2 - L * Math.cos(a - 0.5), y2 - L * Math.sin(a - 0.5)], [x2, y2], [x2 - L * Math.cos(a + 0.5), y2 - L * Math.sin(a + 0.5)]], t0 + (o.dur || 0.4), 0.12, P(o, { w: o.w || 5, amp: 0.3 }));
  }
  function eye(cx, cy, w, t0, o = {}) {
    const h = w * 0.42;
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy - h} ${cx + w / 2} ${cy} Q${cx} ${cy + h} ${cx - w / 2} ${cy}`, t0, 0.45, P(o));
    WB.circle(cx, cy, w * 0.13, t0 + 0.35, 0.2, P(o, { w: 5 }));
  }
  // A clock whose hand the scene turns: returns the hand group (rotate about cx, cy with spin).
  function clock(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.7, t0 + 0.35, 0.2, { w: 5, parent: g, color: o.color });
    WB.line(cx, cy, cx + r * 0.45, cy, t0 + 0.4, 0.2, P(o, { w: 5 }));
    return g;
  }
  const spin = (g, cx, cy, deg) => g.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);
  // A gear (a job that runs): ring with teeth. Returns the group so the scene can spin it.
  function gear(cx, cy, r, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    const q = { ...P(o), parent: g };
    WB.circle(cx, cy, r, t0, 0.4, q);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2;
      WB.line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r + r * 0.38), cy + Math.sin(a) * (r + r * 0.38), t0 + 0.3 + k * 0.03, 0.08, { ...q, w: Math.max(7, r * 0.3), amp: 0.2 }); }
    WB.circle(cx, cy, r * 0.36, t0 + 0.5, 0.2, { ...q, w: 5 });
    return g;
  }
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });

  // ---- the library (s01-s03)
  // A bookcase shelf: books standing on a line at y (base). n books from x, widths and heights vary; o.mark writes '#' on spines.
  // Returns the list of book rects [x, y, w, h].
  const BW = [52, 44, 60, 48, 56, 46, 58, 50, 44, 54];
  const BH = [150, 130, 160, 140, 155, 125, 150, 145, 135, 158];
  function shelf(x, y, n, t0, o = {}) {
    const d = o.d || 1, out = []; let xx = x + 16;
    for (let k = 0; k < n; k++) { const w = BW[(k + (o.off || 0)) % BW.length], h = BH[(k + (o.off || 0)) % BH.length];
      out.push([xx, y - h, w, h]); xx += w + 6; }
    WB.line(x, y, xx + 10, y, t0, 0.4 * d, P(o, { w: 8 }));
    out.forEach(([bx, by, bw, bh], k) => {
      WB.rect(bx, by, bw, bh, t0 + (0.2 + k * 0.07) * d, 0.25 * d, P(o, { w: 5, amp: 0.8 }));
      WB.line(bx + 8, by + 22, bx + bw - 8, by + 22, t0 + (0.35 + k * 0.07) * d, 0.1 * d, P(o, { w: 4, color: mu }));
    });
    return out;
  }
  // '#' marks on the book spines (catalogue numbers); returns the text elements.
  function spineMarks(books, t0, o = {}) {
    return books.map(([bx, by, bw, bh], k) => WB.text('#', bx + bw / 2, by + bh - 62, t0 + k * (o.step || 0.06), { align: 'center', size: 38, color: o.color || mu, dur: 0.15 }));
  }
  // The card file: a drawer with cards standing up and a handle. (x, y) top-left of the drawer front. Returns card tops.
  function cardFile(x, y, w, h, t0, o = {}) {
    const d = o.d || 1, n = o.cards || 4;
    for (let k = 0; k < n; k++) { const cx = x + 18 + k * ((w - 36) / n), cw = (w - 36) / n - 8, top = y - 46 - (k % 2) * 16;
      WB.poly([[cx, y], [cx, top], [cx + cw, top], [cx + cw, y]], t0 + (0.1 + k * 0.08) * d, 0.2 * d, P(o, { w: 4, amp: 0.5 }));
      if (o.tabs !== false) WB.line(cx + 8, top + 14, cx + cw * 0.6, top + 14, t0 + (0.3 + k * 0.08) * d, 0.08 * d, P(o, { w: 4, color: mu })); }
    WB.rect(x, y, w, h, t0 + 0.3 * d, 0.4 * d, P(o, { w: o.w || 7 }));
    WB.rect(x + w / 2 - 34, y + h * 0.4, 68, 22, t0 + 0.6 * d, 0.2 * d, P(o, { w: 5, amp: 0.4 }));
    if (o.fill) WB.fill(x + 5, y + 5, w - 10, h - 10, t0 + 0.6 * d, 0.3 * d, 'var(--tint)', { opacity: o.fill, parent: o.parent });
  }
  // The noticeboard: a framed board on two legs with pinned bars (totals). Also the view icon. (x, y) top-left.
  function noticeboard(x, y, w, h, t0, o = {}) {
    const d = o.d || 1;
    WB.rect(x, y, w, h, t0, 0.45 * d, P(o, { w: o.w || 7 }));
    if (o.legs !== false) { WB.line(x + w * 0.18, y + h, x + w * 0.12, y + h + h * 0.32, t0 + 0.35 * d, 0.15 * d, P(o));
      WB.line(x + w * 0.82, y + h, x + w * 0.88, y + h + h * 0.32, t0 + 0.4 * d, 0.15 * d, P(o)); }
    if (o.fill) WB.fill(x + 5, y + 5, w - 10, h - 10, t0 + 0.4 * d, 0.3 * d, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    const L = o.bars || [0.75, 0.5, 0.9];
    L.forEach((f, k) => { const yy = y + h * (0.28 + k * (0.5 / Math.max(1, L.length - 1)));
      WB.circle(x + w * 0.12, yy, 6, t0 + (0.45 + k * 0.1) * d, 0.1 * d, P(o, { w: 5 }));
      WB.line(x + w * 0.22, yy, x + w * 0.22 + (w * 0.66) * f, yy, t0 + (0.5 + k * 0.1) * d, 0.2 * d, P(o, { w: Math.max(8, h * 0.08), amp: 0.6 })); });
  }
  // A library building: steps, columns, pediment. (x, y) top-left of the body, w x h. Returns nothing.
  function building(x, y, w, h, t0, o = {}) {
    const d = o.d || 1;
    WB.poly([[x - 16, y], [x + w / 2, y - h * 0.32], [x + w + 16, y]], t0, 0.4 * d, P(o, { closed: true, w: o.w || 7, amp: 0.8 }));
    WB.rect(x, y, w, h, t0 + 0.25 * d, 0.45 * d, P(o, { w: o.w || 7 }));
    const n = o.cols == null ? 4 : o.cols;
    for (let k = 0; k < n; k++) { const cx = x + w * (k + 0.5) / n; WB.line(cx, y + 16, cx, y + h - 16, t0 + (0.5 + k * 0.06) * d, 0.18 * d, P(o, { w: 5 })); }
    WB.line(x - 20, y + h + 8, x + w + 20, y + h + 8, t0 + 0.7 * d, 0.2 * d, P(o, { w: 7 }));
  }

  // ---- stores
  // A database cylinder (DRAW.db) with an optional label; o.fill tints its body.
  function cyl(cx, y, w, h, t0, o = {}) {
    const el = DRAW.db(cx, y, w, h, t0, P(o, { label: o.label, size: o.size }));
    if (o.fill) WB.fill(cx - w / 2 + 5, y + 6, w - 10, h - 4, t0 + 0.5, 0.3, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    return el;
  }
  // A router: box with a fork sign (one line in, three out).
  function router(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o, { w: o.w || 7 }));
    if (o.fill) WB.fill(x + 5, y + 5, w - 10, h - 10, t0 + 0.4, 0.3, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    const cx = x + w / 2, cy = y + h / 2, s = Math.min(w, h) * 0.32;
    if (o.label) return WB.text(o.label, cx, cy - (o.size || 42) * 0.62, t0 + 0.35, { align: 'center', size: o.size || 42, color: o.lc });
    WB.line(cx - s * 1.3, cy, cx - s * 0.2, cy, t0 + 0.4, 0.15, P(o, { w: 5 }));
    [-1, 0, 1].forEach((k) => WB.line(cx - s * 0.2, cy, cx + s * 1.2, cy + k * s * 0.8, t0 + 0.5 + k * 0.05, 0.15, P(o, { w: 5 })));
  }
  // A table: frame, header row, columns. cw = column widths; n rows below the header, each rh tall.
  // Returns {x, y, w, h, cx(i), cy(r)} (r = 0 is the header row).
  function table(x, y, cw, n, rh, t0, o = {}) {
    const d = o.d || 1, w = cw.reduce((a, b) => a + b, 0), h = rh * (n + 1);
    WB.rect(x, y, w, h, t0, 0.5 * d, P(o, { w: o.w || 6 }));
    if (o.fill !== false) WB.fill(x + 4, y + 4, w - 8, rh - 6, t0 + 0.35 * d, 0.3 * d, 'var(--tint)', { opacity: o.fill || 0.25, parent: o.parent });
    WB.line(x, y + rh, x + w, y + rh, t0 + 0.35 * d, 0.25 * d, P(o, { w: 5 }));
    let xx = x; cw.slice(0, -1).forEach((c, k) => { xx += c; WB.line(xx, y, xx, y + h, t0 + (0.45 + k * 0.08) * d, 0.2 * d, P(o, { w: 4 })); });
    for (let r = 2; r <= n; r++) WB.line(x, y + rh * r, x + w, y + rh * r, t0 + (0.5 + r * 0.06) * d, 0.2 * d, P(o, { w: 3, color: mu }));
    const starts = cw.map((_, i) => x + cw.slice(0, i).reduce((a, b) => a + b, 0));
    return { x, y, w, h, cx: (i) => starts[i] + cw[i] / 2, x0: (i) => starts[i], cy: (r) => y + rh * r + rh / 2, rh };
  }
  // A screen (dashboard / admin screen) with a stand. Returns the inner area.
  function screen(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    WB.line(x + w / 2, y + h, x + w / 2, y + h + 40, t0 + 0.4, 0.15, P(o, { w: 6 }));
    WB.line(x + w / 2 - 70, y + h + 42, x + w / 2 + 70, y + h + 42, t0 + 0.5, 0.15, P(o, { w: 6 }));
    return { x: x + 14, y: y + 14, w: w - 28, h: h - 28 };
  }

  // ---- the three pattern icons (library objects redrawn as stores), centred at (cx, cy), s scale (1 ~ 240 px wide)
  function icoShard(cx, cy, s, t0, o = {}) {
    const d = o.d || 1;
    [-1, 0, 1].forEach((k) => DRAW.db(cx + k * 82 * s, cy - 50 * s, 64 * s, 90 * s, t0 + (k + 1) * 0.15 * d, P(o, { w: o.w || 6 })));
    WB.line(cx - 130 * s, cy + 80 * s, cx + 130 * s, cy + 80 * s, t0 + 0.6 * d, 0.2 * d, P(o, { w: 4, color: mu }));
  }
  function icoView(cx, cy, s, t0, o = {}) {
    noticeboard(cx - 110 * s, cy - 80 * s, 220 * s, 150 * s, t0, P(o, { d: o.d, legs: false, fill: o.fill == null ? 0.18 : o.fill }));
  }
  function icoIndex(cx, cy, s, t0, o = {}) {
    cardFile(cx - 110 * s, cy - 10 * s, 220 * s, 90 * s, t0, P(o, { d: o.d, fill: o.fill == null ? 0.18 : o.fill }));
  }
  const TRIO = { x: [420, 960, 1500], names: ['sharding', 'materialized view', 'index table'] };
  const ICO = [icoShard, icoView, icoIndex];

  window.SC = { mu, ac, P, fader, shift, dashLine, dashArrow, arc, arcAt, glow, dot, place, ticket, track,
    bubble, warn, magnifier, lensG, padlock, bell, coin, moon, loop, eye, clock, spin, gear, person,
    shelf, spineMarks, cardFile, noticeboard, building, cyl, router, table, screen, icoShard, icoView, icoIndex, TRIO, ICO };
})();
