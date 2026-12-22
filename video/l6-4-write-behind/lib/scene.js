// Project-only drawings for Lesson 6.4 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the café board (counter, cashier, customers, notepad on the left; office with the accounts on the
// right: s01-s03), the write-behind board (application on the left, cache in the middle, database on the right,
// dashed orange "later" arrow: s04, s07, s12, s19), the sorter board (question on top, "fine" column on the left,
// "never" column on the right, one card per piece of data: s13-s18), the padlock for access (s17, s20, s21, s22).
// Helpers fader, shift, dash*, arc, arcAt, glow, dot, token, place, hourglass, padlock, bubble, warn, coin are
// copied from Lesson 4.1's lib/scene.js.
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // ---- fading groups: SVG group + HTML labels share one opacity (keys: [t, to, dur] applied in order)
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }), k: (el) => (el && [].concat(el).forEach((e) => e && els.push(e)), el),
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
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  // A small moving change (filled page) the scene places with place(). Returns the group.
  function token(parent, s = 1, color = 'var(--ink)') {
    const g = document.createElementNS(NS, 'g'), p = document.createElementNS(NS, 'path');
    p.setAttribute('d', `M${-16 * s} ${-20 * s} L${8 * s} ${-20 * s} L${16 * s} ${-12 * s} L${16 * s} ${20 * s} L${-16 * s} ${20 * s} Z`);
    p.setAttribute('fill', 'var(--ground)'); p.setAttribute('stroke', color); p.setAttribute('stroke-width', 4); p.setAttribute('stroke-linejoin', 'round');
    g.appendChild(p);
    [-6, 4].forEach((y) => { const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', -9 * s); l.setAttribute('x2', 9 * s);
      l.setAttribute('y1', y * s); l.setAttribute('y2', y * s); l.setAttribute('stroke', mu); l.setAttribute('stroke-width', 3); g.appendChild(l); });
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  const place = (g, x, y, op = 1, sc = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc})`); g.style.opacity = op; };
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });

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
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    if (o.open) WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 22 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 22 * s} L${cx + r} ${cy - h / 2 - 34 * s}`, t0, 0.4, P(o));
    else WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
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
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    return WB.text('$', cx, cy - r * 0.78, t0 + 0.25, { align: 'center', size: Math.max(34, Math.round(r * 1.2)), dur: 0.15, color: o.color });
  }

  // ---- new small pictures
  // A lightning bolt (crash), centred at (cx, cy), s scale (1 = 120 px tall).
  function bolt(cx, cy, s, t0, o = {}) {
    const p = [[12, -60], [-26, 6], [4, 6], [-14, 60], [30, -10], [0, -10], [18, -60]].map(([x, y]) => [cx + x * s, cy + y * s]);
    WB.poly(p, t0, o.dur || 0.35, P(o, { closed: true, amp: 0.6, w: o.w || 6 }));
  }
  // A memory chip: body with pins on top and bottom, centred.
  function chip(cx, cy, w, h, t0, o = {}) {
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.35, P(o));
    const n = 4;
    for (let k = 0; k < n; k++) { const x = cx - w / 2 + (w * (k + 0.5)) / n;
      WB.line(x, cy - h / 2, x, cy - h / 2 - 16, t0 + 0.3 + k * 0.04, 0.1, P(o, { w: 4 }));
      WB.line(x, cy + h / 2, x, cy + h / 2 + 16, t0 + 0.35 + k * 0.04, 0.1, P(o, { w: 4 })); }
  }
  // A spiral notepad: x, y top-left, w x h; n written lines (o.lines). Returns the line y list.
  function notepad(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    const rings = Math.max(3, Math.round(w / 40));
    for (let k = 0; k < rings; k++) WB.circle(x + (w * (k + 0.5)) / rings, y, Math.max(5, w * 0.03), t0 + 0.3 + k * 0.04, 0.1, P(o, { w: 4 }));
    const ys = [], n = o.lines == null ? 0 : o.lines;
    for (let k = 0; k < 4; k++) ys.push(y + h * (0.3 + k * 0.17));
    for (let k = 0; k < n; k++) WB.line(x + w * 0.14, ys[k], x + w * (k % 2 ? 0.66 : 0.84), ys[k], t0 + 0.4 + k * 0.1, 0.2, P(o, { w: 4, color: mu }));
    return ys;
  }
  // An open ledger book (the accounts): spine at cx, page tops at y, total width w, height h.
  function book(cx, y, w, h, t0, o = {}) {
    WB.poly([[cx, y + 12], [cx - w / 2, y], [cx - w / 2, y + h], [cx, y + h + 12]], t0, 0.4, P(o, { amp: 0.8 }));
    WB.poly([[cx, y + 12], [cx + w / 2, y], [cx + w / 2, y + h], [cx, y + h + 12]], t0 + 0.2, 0.4, P(o, { amp: 0.8 }));
    WB.line(cx, y + 12, cx, y + h + 12, t0 + 0.45, 0.2, P(o, { w: 4 }));
  }
  // Tally marks: four strokes and a slash, left at x, top y, height h.
  function tally(x, y, h, t0, o = {}) {
    for (let k = 0; k < 4; k++) WB.line(x + k * h * 0.28, y, x + k * h * 0.28, y + h, t0 + k * 0.08, 0.12, P(o, { w: o.w || 5 }));
    WB.line(x - h * 0.12, y + h * 0.8, x + h * 0.96, y + h * 0.2, t0 + 0.35, 0.15, P(o, { w: o.w || 5 }));
  }
  // A gear (background work).
  function gear(cx, cy, r, t0, o = {}) {
    const pts = [];
    for (let k = 0; k < 32; k++) { const a = (k / 32) * Math.PI * 2, tooth = Math.floor(k / 2) % 2 === 0;
      pts.push([cx + Math.cos(a) * r * (tooth ? 1 : 0.76), cy + Math.sin(a) * r * (tooth ? 1 : 0.76)]); }
    WB.poly(pts, t0, 0.5, P(o, { closed: true, amp: 0.4, w: o.w || 5 }));
    WB.circle(cx, cy, r * 0.3, t0 + 0.4, 0.15, P(o, { w: 4 }));
  }
  // A circular "again" arrow (retries / restarts), centre (cx, cy), radius r.
  function cycle(cx, cy, r, t0, o = {}) {
    const a0 = -0.4, a1 = Math.PI * 1.55, pt = (a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
    WB.path(`M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 1 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`, t0, 0.45, P(o, { w: o.w || 5 }));
    const a = a1 + Math.PI / 2 + 0.25, L = 18;
    WB.poly([[x1 - L * Math.cos(a - 0.5), y1 - L * Math.sin(a - 0.5)], [x1, y1], [x1 - L * Math.cos(a + 0.5), y1 - L * Math.sin(a + 0.5)]], t0 + 0.45, 0.12, P(o, { w: o.w || 5, amp: 0.3 }));
  }
  // Up and down triangles (thumbs up and down votes).
  function votes(cx, cy, s, t0, o = {}) {
    WB.poly([[cx - 60 * s, cy + 6 * s], [cx - 30 * s, cy - 40 * s], [cx, cy + 6 * s]], t0, 0.3, P(o, { closed: true, amp: 0.5 }));
    WB.poly([[cx + 10 * s, cy - 6 * s], [cx + 40 * s, cy + 40 * s], [cx + 70 * s, cy - 6 * s]], t0 + 0.25, 0.3, P(o, { closed: true, amp: 0.5 }));
  }
  // A progress bar: frame plus a tinted part (fraction f).
  function progress(x, y, w, h, f, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o));
    WB.fill(x + 4, y + 4, (w - 8) * f, h - 8, t0 + 0.3, 0.4, 'var(--tint)', { opacity: 0.45, parent: o.parent });
  }
  // A magnifier.
  function lens(cx, cy, r, t0, o = {}) { WB.circle(cx, cy, r, t0, 0.35, P(o)); WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.3, 0.15, P(o, { w: 8 })); }
  // A queue: long box with n slots.
  function queue(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    for (let k = 1; k < n; k++) WB.line(x + (w * k) / n, y + 6, x + (w * k) / n, y + h - 6, t0 + 0.3 + k * 0.05, 0.12, P(o, { w: 4 }));
  }
  // A folder (a group like Finance), centre (cx, cy), w x h.
  function folder(cx, cy, w, h, t0, o = {}) {
    const x = cx - w / 2, y = cy - h / 2;
    WB.poly([[x, y], [x + w * 0.32, y], [x + w * 0.4, y + h * 0.12], [x + w, y + h * 0.12], [x + w, y + h], [x, y + h]], t0, 0.55, P(o, { closed: true, amp: 1 }));
  }
  // A bar chart (dashboard): bars of the given heights, base y, left x.
  function bars(x, y, hs, t0, o = {}) {
    const bw = o.bw || 50, gap = o.gap || 26;
    WB.line(x - 16, y, x + hs.length * (bw + gap) + 4, y, t0, 0.3, P(o, { w: 5 }));
    hs.forEach((h, k) => WB.rect(x + k * (bw + gap), y - h, bw, h, t0 + 0.2 + k * 0.12, 0.3, P(o, { w: 5, amp: 0.6 })));
  }
  // A labelled "OK" speech bubble; returns the text element.
  function okBubble(x, y, t0, o = {}) {
    const w = o.bw || 130, h = o.bh || 84;
    bubble(x, y, w, h, t0, P(o, { right: o.right, w: o.w || 5 }));
    return WB.text(o.label || 'OK', x + w / 2, y + h / 2 - (o.size || 44) * 0.62, t0 + 0.25, { align: 'center', size: o.size || 44, cls: o.cls, color: o.color });
  }

  // ---- the write-behind board: application (laptop) left, cache middle, database right.
  const BD = { lx: 140, ly: 380, lw: 250, lh: 160, cx: 800, cy: 350, cw: 320, ch: 230, dbx: 1650, dby: 380, dbw: 220, dbh: 170,
    wY: 420, okY: 520, laterY: 465 };
  // at: { app, cache, db, write, ok, later } times; drawn parts only. o.parent for faders. Returns the HTML labels.
  function board(at, o = {}) {
    const B = BD, els = [], q = (e = {}) => P(o, e), d = o.d == null ? 1 : o.d;
    if (at.app != null) { DRAW.laptop(B.lx, B.ly, B.lw, B.lh, at.app, q({ w: 6 }));
      els.push(WB.text('application', B.lx + B.lw / 2, B.ly + B.lh + 46, at.app + 0.4 * d, { align: 'center', size: 42 })); }
    if (at.cache != null) { WB.rect(B.cx, B.cy, B.cw, B.ch, at.cache, 0.45 * d, q({ w: 7 }));
      els.push(WB.text('cache', B.cx + B.cw / 2, B.cy - 66, at.cache + 0.3 * d, { align: 'center', size: 46 })); }
    if (at.db != null) els.push(DRAW.db(B.dbx, B.dby, B.dbw, B.dbh, at.db, q({ w: 7, label: 'database', size: 42 })));
    if (at.write != null) { WB.arrow(B.lx + B.lw + 40, B.wY, B.cx - 14, B.wY, at.write, 0.4 * d, q({ w: 5, head: 20 }));
      els.push(WB.text('write', (B.lx + B.lw + 40 + B.cx) / 2, B.wY - 56, at.write + 0.2 * d, { align: 'center', size: 40, color: mu })); }
    if (at.ok != null) { WB.arrow(B.cx - 14, B.okY, B.lx + B.lw + 40, B.okY, at.ok, 0.35 * d, q({ w: 5, head: 20 }));
      els.push(WB.text('OK', (B.lx + B.lw + 40 + B.cx) / 2, B.okY + 12, at.ok + 0.2 * d, { align: 'center', size: 44, cls: o.okCls })); }
    if (at.later != null) { dashArrow(B.cx + B.cw + 14, B.laterY, B.dbx - B.dbw / 2 - 18, B.laterY, at.later, 0.6 * d, q({ w: 5, color: o.laterColor || 'var(--accent)' }));
      els.push(WB.text('later', (B.cx + B.cw + B.dbx - B.dbw / 2) / 2, B.laterY - 62, at.later + 0.3 * d, { align: 'center', size: 42, color: o.laterColor || 'var(--accent)' })); }
    return els;
  }
  // Token slots inside the cache box (row-major, 4 per row).
  const slot = (k) => [BD.cx + 60 + (k % 4) * 66, BD.cy + 70 + Math.floor(k / 4) * 90];

  // ---- the sorter board (s13-s18): question on top, "fine" left, "never" right, centre stage between.
  const SO = { lx: 70, rx: 1350, cw: 500, y0: 250, ch: 120, gap: 22 };
  const CARDS = {
    counters: ['L', 'usage counters'], lastused: ['L', 'last used times'], thumbs: ['L', 'thumbs up / down'],
    perms: ['R', 'permission changes'], deletes: ['R', 'deletions'], ingest: ['R', 'ingestion progress'], audit: ['R', 'audit records'] };
  const ORDER = ['counters', 'lastused', 'thumbs', 'perms', 'deletes', 'ingest', 'audit'];
  function cardRect(name) {
    const side = CARDS[name][0], list = ORDER.filter((n) => CARDS[n][0] === side), k = list.indexOf(name);
    return { x: side === 'L' ? SO.lx : SO.rx, y: SO.y0 + k * (SO.ch + SO.gap), w: SO.cw, h: SO.ch };
  }
  function cardIcon(name, cx, cy, t0, o) {
    const q = P(o, { w: 5 });
    if (name === 'counters') tally(cx - 36, cy - 30, 60, t0, q);
    if (name === 'lastused') { WB.circle(cx, cy, 34, t0, 0.3, q); WB.line(cx, cy, cx, cy - 22, t0 + 0.25, 0.1, q); WB.line(cx, cy, cx + 16, cy, t0 + 0.3, 0.1, q); }
    if (name === 'thumbs') votes(cx - 8, cy, 0.6, t0, q);
    if (name === 'perms') padlock(cx, cy + 10, 0.7, t0, q);
    if (name === 'deletes') { DRAW.doc(cx - 26, cy - 34, 52, 66, t0, P(q, { lines: 0 })); DRAW.cross(cx, cy + 2, 16, t0 + 0.3, P(q, { w: 6 })); }
    if (name === 'ingest') { WB.rect(cx - 40, cy - 16, 80, 32, t0, 0.3, q); WB.fill(cx - 37, cy - 13, 44, 26, t0 + 0.25, 0.3, 'var(--tint)', { opacity: 0.5, parent: o.parent }); }
    if (name === 'audit') { DRAW.doc(cx - 30, cy - 36, 52, 66, t0, P(q, { lines: 2 })); lens(cx + 18, cy + 8, 13, t0 + 0.3, P(q, { w: 5 })); }
  }
  // A card in its column: frame, icon, label. Returns the label element.
  function card(name, t0, o = {}) {
    const r = cardRect(name), d = o.d == null ? 1 : o.d;
    WB.seed(910 + ORDER.indexOf(name) * 7);
    WB.rect(r.x, r.y, r.w, r.h, t0, 0.4 * d, P(o, { w: 5 }));
    if (o.fill) WB.fill(r.x + 4, r.y + 4, r.w - 8, r.h - 8, t0 + 0.2 * d, 0.3, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    cardIcon(name, r.x + 62, r.y + r.h / 2, t0 + 0.15 * d, o);
    return WB.text(CARDS[name][1], r.x + 122, r.y + r.h / 2 - 25, t0 + 0.25 * d, { size: 40, dur: o.dur });
  }
  // The board itself (question and the two column headers). Returns its labels.
  function sorter(t0, o = {}) {
    const els = [], d = o.d == null ? 1 : o.d, q = (e = {}) => P(o, e);
    WB.seed(900);
    els.push(WB.text('lose the last 30 seconds: anyone harmed?', 960, 66, o.qAt != null ? o.qAt : t0, { align: 'center', size: 50, cps: o.cps || (d < 1 ? 200 : 26) }));
    const hy = 166;
    DRAW.tick(SO.lx + 150, hy + 36, o.fineAt != null ? o.fineAt : t0 + 0.1 * d, q({ w: 7 }));
    els.push(WB.text('fine', SO.lx + 210, hy, (o.fineAt != null ? o.fineAt : t0 + 0.1 * d) + 0.15, { size: 48 }));
    DRAW.cross(SO.rx + 180, hy + 34, 18, o.neverAt != null ? o.neverAt : t0 + 0.2 * d, q({ w: 7 }));
    els.push(WB.text('never', SO.rx + 220, hy, (o.neverAt != null ? o.neverAt : t0 + 0.2 * d) + 0.15, { size: 48 }));
    WB.line(SO.lx, hy + 72, SO.lx + SO.cw, hy + 72, o.fineAt != null ? o.fineAt + 0.2 : t0 + 0.2 * d, 0.3 * d, q({ w: 4, color: mu }));
    WB.line(SO.rx, hy + 72, SO.rx + SO.cw, hy + 72, o.neverAt != null ? o.neverAt + 0.2 : t0 + 0.3 * d, 0.3 * d, q({ w: 4, color: mu }));
    return els;
  }
  // The board plus the cards already placed, redrawn quickly at t0 (cut from the previous scene).
  function sorterBefore(names, t0 = -9) {
    const els = sorter(t0, { d: 0.4 });
    names.forEach((n, k) => els.push(card(n, t0 + 0.05 * k, { d: 0.4, dur: 0.2 })));
    if (names.includes('thumbs')) { const r = cardRect('thumbs'); els.push(WB.text('?', r.x + r.w - 40, r.y + 14, t0, { align: 'center', size: 70, cls: 'accent' })); }
    return els;
  }

  // ---- the café board (s01-s03): counter with cashier and notepad, three customers queueing on the left.
  const CF = { kx: 560, ky: 610, kw: 540, kh: 80, cashX: 920, pad: [630, 515, 140, 92], cust: [200, 330, 460], custY: 800, s: 0.9 };
  // at: { counter, cashier, cust, pad } times (cust a single time; customers follow each other). Returns labels.
  function cafe(at, o = {}) {
    const C = CF, els = [], q = (e = {}) => P(o, e), d = o.d == null ? 1 : o.d;
    if (at.cust != null) C.cust.forEach((x, k) => person(x, C.custY, at.cust + k * 0.25 * d, q({ s: C.s })));
    if (at.counter != null) { WB.rect(C.kx, C.ky, C.kw, C.kh, at.counter, 0.5 * d, q({ w: 7 }));
      WB.fill(C.kx + 4, C.ky + 4, C.kw - 8, C.kh - 8, at.counter + 0.3 * d, 0.4, 'var(--tint)', { opacity: 0.25, parent: o.parent });
      els.push(WB.text('counter', C.kx + C.kw / 2, C.ky + C.kh + 12, at.counter + 0.3 * d, { align: 'center', size: 40, color: mu })); }
    if (at.cashier != null) person(C.cashX, C.ky, at.cashier, q({ s: 1 }));
    if (at.pad != null) notepad(...C.pad, at.pad, q({ w: 5, lines: o.padLines || 0 }));
    return els;
  }

  // The whole s01 café (same seeds every time, so s02 and s03 can continue it on a cut with no jitter).
  // at: { awning, name, cust, pad, zoom, counter, cashier, got, writes, tick } times. o.zp = parent group for the
  // enlarged notepad and the bubble (s02 fades them). Returns { els, zEls } (HTML labels outside / inside zp).
  function cafeFull(at, o = {}) {
    const els = [], zEls = [], zp = o.zp ? { parent: o.zp } : {};
    WB.seed(301);
    WB.line(120, 150, 1100, 150, at.awning, 0.6, { w: 7 });
    for (let k = 0; k < 7; k++) { const x = 120 + k * 140; WB.path(`M${x} 150 Q${x + 70} 230 ${x + 140} 150`, at.awning + 0.4 + k * 0.08, 0.25, { w: 6 }); }
    els.push(WB.text('café', 560, 50, at.name, { align: 'center', size: 64 }));
    WB.poly([[680, 64], [692, 124], [740, 124], [752, 64]], at.name + 0.2, 0.35, { w: 6, closed: true, amp: 0.5 });
    WB.circle(764, 88, 16, at.name + 0.45, 0.2, { w: 5, turns: 0.7 });
    [700, 724].forEach((x, k) => WB.poly([[x, 56], [x - 6, 42], [x + 2, 28]], at.name + 0.6 + k * 0.1, 0.15, { w: 4 }));
    WB.seed(302); cafe({ cust: at.cust });
    els.push(WB.text('customers', 330, 812, at.cust + 0.8, { align: 'center', size: 40, color: mu }));
    WB.seed(303); cafe({ pad: at.pad });
    WB.seed(304); const zx = 1320, zy = 300, zw = 400, zh = 440;
    const ZL = notepad(zx, zy, zw, zh, at.zoom, { w: 7, ...zp });
    zEls.push(WB.text('notepad', zx + zw / 2, zy + zh + 14, at.zoom + 0.4, { align: 'center', size: 44 }));
    WB.seed(305); els.push(...cafe({ counter: at.counter }));
    WB.seed(306); cafe({ cashier: at.cashier });
    WB.seed(307); bubble(960, 270, 280, 100, at.got - 0.25, { w: 5, ...zp });
    zEls.push(WB.text('got it!', 1100, 290, at.got, { align: 'center', size: 52, cls: 'accent' }));
    WB.seed(308);
    ZL.forEach((y, k) => WB.line(zx + 60, y + 20, zx + (k % 2 ? 260 : 340), y + 20, at.writes + k * 0.45, 0.4, { w: 6, color: mu, ...zp }));
    const pd = CF.pad;
    [0, 1, 2].forEach((k) => WB.line(pd[0] + 22, pd[1] + 30 + k * 18, pd[0] + (k % 2 ? 90 : 116), pd[1] + 30 + k * 18, at.writes + 0.2 + k * 0.5, 0.3, { w: 4, color: mu }));
    DRAW.tick(160, 560, at.tick, { w: 7 });
    return { els, zEls, zoom: [zx, zy, zw, zh] };
  }

  // What s02 adds to the café: clock, someone, the office with the accounts (ledger lines in o.lp), keyboard,
  // ticks over the customers, the crossed-out hourglass (in o.hp). at: { clock, someone, office, types, accounts,
  // ticks, glass, cross }. Returns { hand, sand, els, hEls }.
  function cafeOffice(at, o = {}) {
    const els = [], hEls = [];
    WB.seed(321);
    WB.circle(1210, 150, 60, at.clock - 0.3, 0.4, { w: 6 });
    const hand = WB.group(); WB.line(1210, 150, 1210, 104, at.clock, 0.15, { w: 5, parent: hand });
    WB.line(1210, 150, 1238, 150, at.clock + 0.1, 0.15, { w: 5 });
    WB.seed(322); person(1200, 800, at.someone, { s: 0.9 });
    WB.seed(323); WB.rect(1320, 260, 500, 540, at.office - 0.3, 0.6, { w: 7 });
    els.push(WB.text('office', 1570, 280, at.office, { align: 'center', size: 46 }));
    WB.seed(324); book(1570, 400, 380, 170, at.types - 0.3, { w: 6 });
    els.push(WB.text('accounts', 1570, 610, at.accounts, { align: 'center', size: 44 }));
    const LN = []; for (let k = 0; k < 4; k++) LN.push([1410, 440 + k * 34, 1545], [1595, 440 + k * 34, 1730]);
    LN.forEach(([x1, y, x2], k) => WB.line(x1, y, x2 - (k % 3) * 30, y, at.types + 0.3 + k * 0.45, 0.3, { w: 4, color: mu, parent: o.lp }));
    WB.seed(325); WB.rect(1440, 680, 260, 70, at.types + 0.1, 0.35, { w: 5 });
    [0, 1, 2, 3, 4].forEach((k) => WB.line(1470 + k * 50, 715, 1490 + k * 50, 715, at.types + 0.4 + k * 0.05, 0.1, { w: 5 }));
    WB.seed(326); DRAW.tick(290, 560, at.ticks, { w: 7 }); DRAW.tick(420, 560, at.ticks + 0.3, { w: 7 });
    const hp = o.hp ? { parent: o.hp } : {};
    const sand = hourglass(330, 360, 70, at.glass, { w: 6, ...hp });
    DRAW.cross(330, 360, 70, at.cross, { w: 9, color: 'var(--accent)', ...hp });
    return { hand, sand, els, hEls };
  }

  // A tint over a card, shown at t0 for hold s (call the returned function in render).
  function cardGlow(name, t0, hold = 1.2) { const r = cardRect(name), el = glow(r.x + 4, r.y + 4, r.w - 8, r.h - 8, null, 6);
    return (t) => (el.style.opacity = 0.4 * MG.prog(t, t0, 0.3) * (1 - MG.prog(t, t0 + 0.3 + hold, 0.4))); }

  window.SC = { CF, cardGlow, cafe, cafeFull, cafeOffice, fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, token, place, person, hourglass, padlock, bubble, warn, coin,
    bolt, chip, notepad, book, tally, gear, cycle, votes, progress, lens, queue, folder, bars, okBubble, BD, board, slot,
    SO, CARDS, ORDER, cardRect, card, cardIcon, sorter, sorterBefore, mu, P };
})();
