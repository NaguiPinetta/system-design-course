// Project-only drawings for Lesson 8.5 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the shop board (people with phones on the left, the shop's switchboard on the right: s01, s02,
// s04), the clerk board (clerk, binder in the office, empty card by the phone: s03, s04, s12), the pipeline row
// (chat app -> question service (library inside) -> model provider: s08, s09, s16, s17), the retry loop arrow,
// the backoff timeline (s10, s17), the circuit breaker (s11, s17), the cache box (s12, s15, s18).
// Copied from Lesson 4.1's lib/scene.js: fader, shift, dashes, arc, glow, dot, token, place, person, srv, chatWin,
// hourglass, padlock, coin, bubble, warn.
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
  // Point on that quadratic at p (0..1).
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
  // A small moving token: an ink dot the scene places. Returns the circle.
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  // A small moving document (filled page) the scene places with translate. Returns the group.
  function token(parent, s = 1, color = 'var(--ink)') {
    const g = document.createElementNS(NS, 'g'), p = document.createElementNS(NS, 'path');
    p.setAttribute('d', `M${-16 * s} ${-20 * s} L${8 * s} ${-20 * s} L${16 * s} ${-12 * s} L${16 * s} ${20 * s} L${-16 * s} ${20 * s} Z`);
    p.setAttribute('fill', 'var(--ground)'); p.setAttribute('stroke', color); p.setAttribute('stroke-width', 4); p.setAttribute('stroke-linejoin', 'round');
    g.appendChild(p);
    [-6, 4].forEach((y) => { const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', -9 * s); l.setAttribute('x2', 9 * s);
      l.setAttribute('y1', y * s); l.setAttribute('y2', y * s); l.setAttribute('stroke', mu); l.setAttribute('stroke-width', 3); g.appendChild(l); });
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  const place = (g, x, y, op = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); g.style.opacity = op; };

  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  // A server with an optional label below.
  function srv(x, y, label, t0, o = {}) {
    const w = o.sw || 170, h = o.sh || 120;
    DRAW.server(x, y, w, h, t0, P(o));
    if (label) return WB.text(label, x + w / 2, y + h + 10, t0 + 0.4, { align: 'center', size: o.size || 40, color: o.lc, cls: o.cls });
  }

  // The chat app: a window with a title bar and two message bubbles. o.q draws a "?" in the first bubble (returns it).
  function chatWin(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    WB.line(x, y + h * 0.2, x + w, y + h * 0.2, t0 + 0.35, 0.2, P(o, { w: 4 }));
    [0, 1, 2].forEach((k) => WB.circle(x + w * (0.1 + k * 0.08), y + h * 0.1, Math.max(3, w * 0.018), t0 + 0.4 + k * 0.04, 0.1, P(o, { w: 3 })));
    WB.rect(x + w * 0.1, y + h * 0.32, w * 0.5, h * 0.2, t0 + 0.5, 0.25, P(o, { w: 4, amp: 0.6 }));
    WB.rect(x + w * 0.4, y + h * 0.64, w * 0.5, h * 0.2, t0 + 0.6, 0.25, P(o, { w: 4, amp: 0.6 }));
  }
  // An hourglass (time to live), centred at (cx, cy), height 2h. Returns sand(t, f) with f 0..1 run out.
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
  // A padlock centred at (cx, cy), s scale (1 = 80 px wide). o.open lifts the shackle off one side.
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    if (o.open) WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 22 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 22 * s} L${cx + r} ${cy - h / 2 - 34 * s}`, t0, 0.4, P(o));
    else WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); WB.line(cx, cy + 3 * s, cx, cy + 16 * s, t0 + 0.7, 0.1, P(o, { w: 4 }));
  }
  // A coin with a "$".
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    return WB.text('$', cx, cy - r * 0.78, t0 + 0.25, { align: 'center', size: Math.max(34, Math.round(r * 1.2)), dur: 0.15, color: o.color });
  }
  // A speech bubble with a tail at the lower left (or right with o.right).
  function bubble(x, y, w, h, t0, o = {}) {
    const pts = o.right ? [[x, y], [x + w, y], [x + w, y + h], [x + w - 40, y + h], [x + w - 30, y + h + 36], [x + w - 70, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 36], [x + 40, y + h], [x, y + h]];
    WB.poly(pts, t0, o.dur || 0.5, P(o, { closed: true, amp: 1.0 }));
  }
  // A warning triangle with "!".
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }


  // ---- new for this lesson
  // A desk phone centred at (cx, cy), s scale (1 = 160 px wide): handset on top, body with a dial.
  function phone(cx, cy, s, t0, o = {}) {
    const q = P(o, { w: o.w || 6 });
    WB.path(`M${cx - 78 * s} ${cy - 30 * s} Q${cx - 80 * s} ${cy - 62 * s} ${cx - 50 * s} ${cy - 62 * s} L${cx + 50 * s} ${cy - 62 * s} Q${cx + 80 * s} ${cy - 62 * s} ${cx + 78 * s} ${cy - 30 * s} L${cx + 48 * s} ${cy - 30 * s} L${cx + 44 * s} ${cy - 44 * s} L${cx - 44 * s} ${cy - 44 * s} L${cx - 48 * s} ${cy - 30 * s} Z`, t0, 0.45, q);
    WB.poly([[cx - 52 * s, cy - 22 * s], [cx + 52 * s, cy - 22 * s], [cx + 72 * s, cy + 46 * s], [cx - 72 * s, cy + 46 * s]], t0 + 0.35, 0.4, P(q, { closed: true, amp: 0.8 }));
    WB.circle(cx, cy + 12 * s, 18 * s, t0 + 0.65, 0.2, P(q, { w: 4, amp: 0.8 }));
  }
  // A small handset (held phone) for callers: a rounded C shape, centred at (cx, cy).
  function handset(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 14 * s} ${cy - 34 * s} L${cx - 26 * s} ${cy - 30 * s} Q${cx - 36 * s} ${cy} ${cx - 26 * s} ${cy + 30 * s} L${cx - 14 * s} ${cy + 34 * s}`, t0, 0.3, P(o, { w: o.w || 6 }));
  }
  // The switchboard: a box with a grid of jacks. Returns jack centres.
  function switchboard(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    const out = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const cx = x + w * (c + 0.5) / 4, cy = y + h * (r + 0.5) / 3; out.push([cx, cy]);
      WB.circle(cx, cy, 11, t0 + 0.4 + (r * 4 + c) * 0.03, 0.12, P(o, { w: 4, amp: 0.6 }));
    }
    return out;
  }
  // A binder: closed folder with rings on the spine; (x, y) top left.
  function binder(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    WB.line(x + w * 0.2, y, x + w * 0.2, y + h, t0 + 0.35, 0.2, P(o, { w: 4 }));
    [0.25, 0.5, 0.75].forEach((f, k) => WB.circle(x + w * 0.2, y + h * f, 9, t0 + 0.45 + k * 0.06, 0.12, P(o, { w: 4 })));
    WB.rect(x + w * 0.38, y + h * 0.2, w * 0.48, h * 0.22, t0 + 0.6, 0.2, P(o, { w: 3, amp: 0.4 }));
  }
  // An index card with lines (o.lines, default 2).
  function card(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o, { w: o.w || 5 }));
    const n = o.lines == null ? 2 : o.lines;
    for (let k = 0; k < n; k++) WB.line(x + w * 0.14, y + h * (0.38 + k * 0.28), x + w * 0.86, y + h * (0.38 + k * 0.28), t0 + 0.3 + k * 0.1, 0.18, P(o, { w: 3, color: mu }));
  }
  // A gear (expensive work), centre (cx, cy), radius r. Returns its group, for turning.
  function gear(cx, cy, r, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    const n = 8, pts = [];
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, d = Math.PI / n * 0.5;
      [[a - d * 1.2, r * 0.78], [a - d * 0.7, r], [a + d * 0.7, r], [a + d * 1.2, r * 0.78]].forEach(([b, rr]) => pts.push([cx + Math.cos(b) * rr, cy + Math.sin(b) * rr])); }
    WB.poly(pts, t0, 0.6, { ...P(o), parent: g, closed: true, amp: 0.4 });
    WB.circle(cx, cy, r * 0.32, t0 + 0.5, 0.2, { ...P(o, { w: 5 }), parent: g });
    return g;
  }
  const spin = (g, cx, cy, deg) => g.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);
  // The retry loop: a circular arrow of radius r around (cx, cy), going clockwise from a0 to a1 (degrees).
  function loop(cx, cy, r, t0, o = {}) {
    const a0 = (o.a0 == null ? 150 : o.a0) * Math.PI / 180, a1 = (o.a1 == null ? 400 : o.a1) * Math.PI / 180, n = 24;
    const pts = [...Array(n + 1)].map((_, k) => { const a = a0 + (a1 - a0) * k / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    WB.path(WB.roughD(pts, 0.6), t0, o.dur || 0.45, P(o, { w: o.w || 5 }));
    const [x2, y2] = pts[n], tg = a1 + Math.PI / 2, L = o.head || 18;
    WB.poly([[x2 - L * Math.cos(tg - 0.5), y2 - L * Math.sin(tg - 0.5)], [x2, y2], [x2 - L * Math.cos(tg + 0.5), y2 - L * Math.sin(tg + 0.5)]], t0 + (o.dur || 0.45), 0.15, P(o, { w: o.w || 5, amp: 0.3 }));
  }
  // A circuit breaker: two contacts with a lever. Returns the lever group: rotate it about (x1, y) to open.
  function breaker(x1, x2, y, t0, o = {}) {
    WB.line(x1 - 70, y, x1, y, t0, 0.2, P(o)); WB.line(x2, y, x2 + 70, y, t0 + 0.1, 0.2, P(o));
    WB.circle(x1, y, 10, t0 + 0.2, 0.15, P(o, { w: 5 })); WB.circle(x2, y, 10, t0 + 0.25, 0.15, P(o, { w: 5 }));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(x1, y, x2, y - 2, t0 + 0.35, 0.25, { ...P(o, { w: 7 }), parent: g });
    return g;
  }
  // A key: ring at (cx, cy) and a shaft to the right with two teeth.
  function key(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 30 * s, t0, 0.35, P(o));
    WB.line(cx + 30 * s, cy, cx + 150 * s, cy, t0 + 0.3, 0.25, P(o));
    WB.line(cx + 120 * s, cy, cx + 120 * s, cy + 28 * s, t0 + 0.5, 0.12, P(o));
    WB.line(cx + 146 * s, cy, cx + 146 * s, cy + 22 * s, t0 + 0.58, 0.12, P(o));
  }
  // A robot head (AI assistant), centre (cx, cy), s scale (1 = 160 px wide).
  function robot(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 80 * s, cy - 60 * s, 160 * s, 120 * s, t0, 0.45, P(o));
    WB.line(cx, cy - 60 * s, cx, cy - 92 * s, t0 + 0.35, 0.15, P(o, { w: 5 })); WB.circle(cx, cy - 102 * s, 10 * s, t0 + 0.45, 0.12, P(o, { w: 5 }));
    WB.circle(cx - 34 * s, cy - 10 * s, 14 * s, t0 + 0.5, 0.15, P(o, { w: 5, amp: 0.7 })); WB.circle(cx + 34 * s, cy - 10 * s, 14 * s, t0 + 0.55, 0.15, P(o, { w: 5, amp: 0.7 }));
    WB.line(cx - 34 * s, cy + 30 * s, cx + 34 * s, cy + 30 * s, t0 + 0.65, 0.15, P(o, { w: 5 }));
  }
  // A magnifier: lens at (cx, cy), radius r, handle down right.
  function magnifier(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o, { amp: 1 }));
    WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 6) + 3 }));
  }

  // ---- the pipeline row: chat app -> question service (library inside) -> model provider
  const PIPE = { chat: [130, 340, 300, 190], qs: [740, 310, 400, 250], lib: [960, 420, 160, 110], prov: [1500, 345, 250, 170], y: 435 };
  // at: { chat, qs, lib, prov, a1, a2 } times (omit to skip). Returns { els } (HTML labels) for faders.
  function pipe(at, o = {}) {
    const B = PIPE, els = [], q = (e = {}) => P(o, e), lab = (s, x, y, t, e = {}) => { const el = WB.text(s, x, y, t, { align: 'center', size: 42, ...e }); els.push(el); return el; };
    if (at.chat != null) { const [x, y, w, h] = B.chat; chatWin(x, y, w, h, at.chat, q({ w: 6 })); lab('chat app', x + w / 2, y + h + 18, at.chat + 0.4); }
    if (at.qs != null) { const [x, y, w, h] = B.qs; WB.rect(x, y, w, h, at.qs, 0.5, q({ w: 7 })); lab('question service', x + w / 2, y + h + 18, at.qs + 0.4); }
    if (at.lib != null) { const [x, y, w, h] = B.lib; WB.rect(x, y, w, h, at.lib, 0.4, q({ w: 5 })); lab('library', x + w / 2, y + h / 2 - 22, at.lib + 0.3, { size: 36, color: mu }); }
    if (at.prov != null) { const [x, y, w, h] = B.prov; DRAW.server(x, y, w, h, at.prov, q({ w: 7 })); lab('model provider', x + w / 2, B.qs[1] + B.qs[3] + 18, at.prov + 0.4); }
    if (at.a1 != null) WB.arrow(B.chat[0] + B.chat[2] + 16, B.y, B.qs[0] - 16, B.y, at.a1, 0.4, q({ w: 5, head: 20 }));
    if (at.a2 != null) WB.arrow(B.qs[0] + B.qs[2] + 16, B.y, B.prov[0] - 16, B.y, at.a2, 0.4, q({ w: 5, head: 20 }));
    return { els };
  }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, token, place, person, srv, chatWin, hourglass, padlock, coin, bubble, warn,
    phone, handset, switchboard, binder, card, gear, spin, loop, breaker, key, robot, magnifier, PIPE, pipe, mu, P };
})();
