// Project-only drawings for Lesson 6.5 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the librarian's desk (desk, librarian, the holiday policy card with its life bar, shelves on the
// right, people queuing on the left: s01-s03); the cache/source board (cache box on the left, the source on the
// right, a long life bar in the middle: s04, s05, s07, s08, s09); the pipeline map (cost of one refresh up, how often
// used across: s11-s14, s17); the model-call star (s07, s13, s14, s19); the day strip (s18, s19).
// Helpers copied from Lesson 4.1 (fader, shift, dashes, arc, glow, dot, token, place, hourglass, coin, bubble, warn).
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
  // A curved arrow (quadratic) from (x1,y1) to (x2,y2) bulging by `bend` (negative = up). Returns the path.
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
  const dotAt = (el, x, y, op = 1) => { el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1)); el.style.opacity = op; };
  // A small moving index card (filled), centred on its translate point. Returns the group.
  function cardTok(parent, s = 1, color = 'var(--ink)') {
    const g = document.createElementNS(NS, 'g'), r = document.createElementNS(NS, 'rect');
    Object.entries({ x: -30 * s, y: -20 * s, width: 60 * s, height: 40 * s, rx: 3, fill: 'var(--ground)', stroke: color, 'stroke-width': 4 }).forEach(([k, v]) => r.setAttribute(k, v));
    g.appendChild(r);
    [-6, 6].forEach((y) => { const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', -18 * s); l.setAttribute('x2', 18 * s);
      l.setAttribute('y1', y * s); l.setAttribute('y2', y * s); l.setAttribute('stroke', mu); l.setAttribute('stroke-width', 3); g.appendChild(l); });
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  const place = (g, x, y, op = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); g.style.opacity = op; };

  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  function srv(x, y, label, t0, o = {}) {
    const w = o.sw || 170, h = o.sh || 120;
    DRAW.server(x, y, w, h, t0, P(o));
    if (label) return WB.text(label, x + w / 2, y + h + 10, t0 + 0.4, { align: 'center', size: o.size || 40, color: o.lc, cls: o.cls });
  }

  // An hourglass, centred at (cx, cy), height 2h. Returns sand(t, f) with f 0..1 run out.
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
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    return WB.text('$', cx, cy - r * 0.78, t0 + 0.25, { align: 'center', size: Math.max(34, Math.round(r * 1.2)), dur: 0.15, color: o.color });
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

  // ---- new for 6.5
  // An index card: rectangle, a header rule and two text lines.
  function card(x, y, w, h, t0, o = {}) {
    const r = WB.rect(x, y, w, h, t0, 0.4, P(o));
    if (o.opaque) r.setAttribute('fill', 'var(--ground)');
    WB.line(x + w * 0.1, y + h * 0.3, x + w * 0.9, y + h * 0.3, t0 + 0.3, 0.15, P(o, { w: 5, color: o.hc || 'var(--ink)' }));
    if (o.lines !== 0) [0.5, 0.66].forEach((f, k) => WB.line(x + w * 0.12, y + h * f, x + w * (k ? 0.6 : 0.85), y + h * f, t0 + 0.4 + k * 0.08, 0.12, P(o, { w: 4, color: mu })));
  }
  // A life bar (time left): outline plus an inner tint rect. Returns set(f, accent) where f = share of life left.
  function life(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, o.dur || 0.4, P(o, { w: o.w || 5, amp: 0.8 }));
    const g = o.parent || WB.group(), r = document.createElementNS(NS, 'rect');
    Object.entries({ x: x + 4, y: y + 4, height: h - 8, width: 0, rx: 3, fill: 'var(--tint)' }).forEach(([k, v]) => r.setAttribute(k, v));
    r.style.opacity = 0; g.insertBefore(r, g.firstChild);
    return (f, op = 0.5) => { r.setAttribute('width', Math.max(0, (w - 8) * Math.min(1, f)).toFixed(1)); r.style.opacity = f > 0.002 ? op : 0; };
  }
  // Library shelves: frame, n shelf boards, books as upright strokes.
  function shelves(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    const n = o.n || 3, R = MG.rng(o.seed || 5);
    for (let k = 1; k <= n; k++) {
      const yy = y + (h * k) / (n + 1);
      WB.line(x, yy, x + w, yy, t0 + 0.3 + k * 0.08, 0.2, P(o, { w: 5 }));
      for (let b = 0; b < 7; b++) { const bx = x + 26 + b * ((w - 52) / 6), bh = (h / (n + 1)) * (0.5 + R() * 0.3);
        WB.line(bx, yy - 4, bx + (b % 3 === 2 ? 8 : 0), yy - 4 - bh, t0 + 0.45 + k * 0.08 + b * 0.02, 0.1, P(o, { w: 6, color: mu, amp: 0.4 })); }
    }
    for (let b = 0; b < 7; b++) { const yy = y + h, bx = x + 26 + b * ((w - 52) / 6);
      WB.line(bx, yy - 4, bx, yy - 4 - (h / (n + 1)) * 0.6, t0 + 0.8 + b * 0.02, 0.1, P(o, { w: 6, color: mu, amp: 0.4 })); }
  }
  // A desk: top board and a front panel that hides what is behind it (opaque).
  function desk(x, y, w, h, t0, o = {}) {
    const r = WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    r.setAttribute('fill', 'var(--ground)');
    WB.line(x - 20, y, x + w + 20, y, t0 + 0.3, 0.3, P(o, { w: o.w || 8 }));
  }
  // A wall clock whose minute hand the scene turns: returns hand(t, turns).
  function wallClock(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    [0, 1, 2, 3].forEach((k) => { const a = (k * Math.PI) / 2; WB.line(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78, cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92, t0 + 0.3 + k * 0.04, 0.08, P(o, { w: 4 })); });
    const g = document.createElementNS(NS, 'g'); (o.parent || WB.group()).appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.7, t0 + 0.4, 0.2, P(o, { w: 5, parent: g }));
    WB.line(cx, cy, cx + r * 0.4, cy, t0 + 0.45, 0.2, P(o, { w: 6 }));
    return (turns) => g.setAttribute('transform', `rotate(${(360 * turns).toFixed(1)} ${cx} ${cy})`);
  }
  // A sparkle star: the model call.
  function star(cx, cy, r, t0, o = {}) {
    const pts = [...Array(8)].map((_, k) => { const a = -Math.PI / 2 + (k * Math.PI) / 4, rr = k % 2 ? r * 0.32 : r; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; });
    WB.poly(pts, t0, o.dur || 0.45, P(o, { closed: true, amp: 0.4 }));
  }
  // A cache box: a box with two slots drawn as small cards. Returns nothing; label under it.
  function cacheBox(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    if (o.label !== false) return WB.text(o.label || 'cache', x + w / 2, y + h + 10, t0 + 0.3, { align: 'center', size: o.size || 44 });
  }
  // Circular refresh arrows around (cx, cy).
  function cycle(cx, cy, r, t0, o = {}) {
    arc(cx - r, cy, cx + r, cy, -r * 2, t0, 0.35, P(o, { w: o.w || 5, hl: 14 }));
    arc(cx + r, cy, cx - r, cy, r * 2, t0 + 0.35, 0.35, P(o, { w: o.w || 5, hl: 14 }));
  }
  // A magnifier.
  function magnifier(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    WB.line(cx + r * 0.7, cy + r * 0.7, cx + r * 1.6, cy + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 6) + 3 }));
  }
  // A small group of three people (heads and shoulders).
  function trio(cx, y, s, t0, o = {}) {
    [[-46, 8], [46, 8], [0, 0]].forEach(([dx, dy], k) => { const x = cx + dx * s, yy = y + dy * s;
      WB.circle(x, yy - 52 * s, 20 * s, t0 + k * 0.12, 0.25, P(o, { w: o.w || 5 }));
      WB.path(`M${x - 32 * s} ${yy} Q${x} ${yy - 52 * s} ${x + 32 * s} ${yy}`, t0 + 0.15 + k * 0.12, 0.2, P(o, { w: o.w || 5 })); });
  }

  // ---- the librarian's desk board (s01-s03)
  const LB = { cx: 960, cy: 175, cr: 62, sh: [1470, 300, 340, 500], desk: [600, 620, 720, 190], lx: 1110, ly: 660, ls: 1.3,
    card: [660, 440, 280, 160], bar: [690, 560, 220, 24], q: [470, 345, 220], qy: 810 };
  // Draws the parts whose time is given in `at` (desk, lib, shelves, card, clock). Returns { hand, bar, libG } where libG
  // is a fader group holding the librarian (so the scene can walk her), hand(turns) turns the clock, bar(f) sets life.
  function libBoard(F, at, o = {}) {
    const out = {}, q = (e = {}) => P(o, e);
    if (at.clock != null) out.hand = wallClock(LB.cx, LB.cy, LB.cr, at.clock, q());
    if (at.shelves != null) shelves(...LB.sh, at.shelves, q({ n: 3 }));
    if (at.lib != null) { out.libG = F.group(); DRAW.person(LB.lx, LB.ly, at.lib, { s: LB.ls, w: 7, parent: out.libG.g }); }
    if (at.desk != null) desk(...LB.desk, at.desk, q());
    if (at.card != null) { const [x, y, w, h] = LB.card; card(x, y, w, h, at.card, q({ lines: 0, w: 6 }));
      WB.line(x + w * 0.12, y + h * 0.48, x + w * 0.8, y + h * 0.48, at.card + 0.4, 0.15, q({ w: 4, color: mu }));
      out.bar = life(...LB.bar, at.card + 0.4, q({ w: 4 })); }
    return out;
  }

  // ---- the cache/source board (s04, s05, s07, s09): cache box left with a card in it, the source right.
  const CS = { cache: [120, 290, 400, 250], card: [190, 340, 260, 150], src: [1660, 300, 240, 190], bar: [620, 380, 680, 64] };
  function csBoard(at, o = {}) {
    const els = [], q = (e = {}) => P(o, e), [x, y, w, h] = CS.cache;
    if (at.cache != null) { els.push(cacheBox(x, y, w, h, at.cache, q()));
      if (o.card !== false) card(...CS.card, at.cache + 0.3, q({ lines: 1, w: 5 })); }
    if (at.src != null) { const [cx, sy, sw, sh] = CS.src; els.push(DRAW.db(cx, sy, sw, sh, at.src, q({ w: 7, label: 'source', size: 44 }))); }
    return els;
  }

  // ---- the pipeline map (s11-s14, s17): cost of one refresh up, how often used across. at: {y, x} start times.
  const PM = { ox: 360, oy: 780, top: 210, right: 1760 };
  function pmap(at, o = {}) {
    const q = (e = {}) => P(o, e), els = [], M = PM;
    if (at.y != null) {
      WB.arrow(M.ox, M.oy, M.ox, M.top, at.y, 0.5, q({ w: 6, head: 22 }));
      els.push(WB.text('cost of one refresh', M.ox + 40, M.top - 50, at.y + 0.3, { size: 46 }));
      els.push(WB.text('cheap', M.ox - 100, M.oy - 60, at.y + 0.6, { align: 'center', size: 40, color: mu }));
      els.push(WB.text('costly', M.ox - 100, M.top + 10, at.y + 0.7, { align: 'center', size: 40, color: mu }));
    }
    if (at.x != null) {
      WB.arrow(M.ox, M.oy, M.right, M.oy, at.x, 0.6, q({ w: 6, head: 22 }));
      els.push(WB.text('how often used', (M.ox + M.right) / 2, M.oy + 18, at.x + 0.3, { align: 'center', size: 46 }));
      els.push(WB.text('rarely', M.ox + 90, M.oy + 18, at.x + 0.5, { align: 'center', size: 40, color: mu }));
      els.push(WB.text('constantly', M.right - 120, M.oy + 18, at.x + 0.7, { align: 'center', size: 40, color: mu }));
    }
    return els;
  }

  window.SC = { PM, pmap, CS, csBoard, LB, libBoard, fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, dotAt, cardTok, place, person, srv, hourglass, coin, bubble, warn,
    card, life, shelves, desk, wallClock, star, cacheBox, cycle, magnifier, trio, mu, P };
})();
