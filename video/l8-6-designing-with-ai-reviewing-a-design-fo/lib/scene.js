// Project-only drawings for Lesson 8.6 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the assistant (robot head, s01, s05, s12, s19, s20); the reply's verdict marks (tick = fine,
// triangle = at risk, circled "?" = not enough information: s04, s06-s11, s13-s15, s18); the design excerpt board
// (chat app -> question service -> model provider, metadata store, embedding allowance, weekly import: s05-s11
// with cut transitions, then s16, s17, s19); the mini reply page at top left with the row being read tinted
// (s06-s11); the review checklist clipboard on the left (s12-s18, cut transitions, one line per scene).
// fader, shift, dashes, arc, glow, dot, place, bot, bubble, warn, magnifier, hourglass, bolt, keyIcon and the
// clipboard are copied from Lesson 7.7's lib/scene.js (from 6.6, 4.1, 3.4 and 1.6); padlock from 4.1.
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
  // A small moving envelope (a message) the scene places with translate. Returns the group.
  function envTok(parent, s = 1, color = 'var(--ink)') {
    const g = document.createElementNS(NS, 'g');
    const r = document.createElementNS(NS, 'rect');
    Object.entries({ x: -26 * s, y: -18 * s, width: 52 * s, height: 36 * s, rx: 3, fill: 'var(--ground)', stroke: color, 'stroke-width': 4 }).forEach(([k, v]) => r.setAttribute(k, v));
    const f = document.createElementNS(NS, 'path'); f.setAttribute('d', `M${-26 * s} ${-18 * s} L0 ${4 * s} L${26 * s} ${-18 * s}`);
    f.setAttribute('fill', 'none'); f.setAttribute('stroke', color); f.setAttribute('stroke-width', 4); f.setAttribute('stroke-linejoin', 'round');
    g.appendChild(r); g.appendChild(f); g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  const place = (g, x, y, op = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); g.style.opacity = op; };
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  // ---- small pictures
  // The assistant: a robot head centred at (cx, cy), s scale (1 = 120 px wide).
  function bot(cx, cy, s, t0, o = {}) {
    const w = 120 * s, h = 96 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.45, P(o, { amp: 1 }));
    WB.line(cx, cy - h / 2, cx, cy - h / 2 - 26 * s, t0 + 0.35, 0.15, P(o, { w: 5 }));
    WB.circle(cx, cy - h / 2 - 34 * s, 8 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    [-1, 1].forEach((k) => WB.circle(cx + k * 26 * s, cy - 8 * s, 9 * s, t0 + 0.5, 0.15, P(o, { w: 5 })));
    WB.path(`M${cx - 24 * s} ${cy + 22 * s} Q${cx} ${cy + 36 * s} ${cx + 24 * s} ${cy + 22 * s}`, t0 + 0.6, 0.2, P(o, { w: 5 }));
  }
  function keyIcon(x, y, r, t0, o = {}) {
    const L = o.L || r * 4;
    WB.circle(x, y, r, t0, 0.35, P(o));
    WB.circle(x, y, r * 0.35, t0 + 0.25, 0.15, P(o, { w: 4 }));
    WB.line(x + r, y, x + r + L, y, t0 + 0.3, 0.25, P(o));
    WB.poly([[x + r + L * 0.62, y], [x + r + L * 0.62, y + r * 0.7]], t0 + 0.5, 0.1, P(o));
    WB.poly([[x + r + L * 0.88, y], [x + r + L * 0.88, y + r * 0.9]], t0 + 0.55, 0.1, P(o));
  }
  function fingerprint(cx, cy, r, t0, o = {}) {
    const n = 4, v = o.var || 0;
    for (let k = 0; k < n; k++) { const rr = r * (0.25 + 0.75 * k / (n - 1)), g = 0.35 + 0.25 * ((k + v * 2) % 3) / 2;
      const a0 = Math.PI * (0.5 + g * 0.5 + 0.3 * v), a1 = a0 + Math.PI * (2 - g);
      const pts = [...Array(25)].map((_, i) => { const a = a0 + (a1 - a0) * i / 24; return [cx + rr * 0.78 * Math.cos(a), cy + rr * Math.sin(a)]; });
      WB.path(WB.roughD(pts, 0.5), t0 + k * 0.1, 0.3, P(o, { w: o.w || 5 })); }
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
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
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
  // A lightning bolt (a crash) centred at (cx, cy), s scale (1 = 110 px tall).
  function bolt(cx, cy, s, t0, o = {}) {
    const p = (x, y) => [cx + x * s, cy + y * s];
    WB.poly([p(12, -55), p(-26, 6), p(2, 6), p(-14, 55), p(28, -10), p(0, -10), p(12, -55)], t0, o.dur || 0.4, P(o, { closed: false, amp: 0.6, w: o.w || 6 }));
  }
  // An envelope (a message), top-left (x, y), w x h.
  // A padlock centred at (cx, cy), s scale (1 = 80 px wide). o.open lifts the shackle off one side.
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    if (o.open) WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 22 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 22 * s} L${cx + r} ${cy - h / 2 - 34 * s}`, t0, 0.4, P(o));
    else WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); WB.line(cx, cy + 3 * s, cx, cy + 16 * s, t0 + 0.7, 0.1, P(o, { w: 4 }));
  }

  // ---- this lesson's pictures
  // An eye (what a person may see), centre (cx, cy), width w. Copied from Lesson 7.7.
  function eye(cx, cy, w, t0, o = {}) {
    const h = w * 0.32;
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy - h * 2} ${cx + w / 2} ${cy} Q${cx} ${cy + h * 2} ${cx - w / 2} ${cy}`, t0, 0.5, P(o));
    WB.circle(cx, cy, h * 0.8, t0 + 0.4, 0.25, P(o, { w: 5 }));
  }
  // A short label in quotes (a line the reply quotes). Returns the element.
  const quote = (s, x, y, t0, o = {}) => WB.text('“' + s + '”', x, y, t0, { size: o.size || 42, color: o.color || mu, align: o.align, cps: o.cps || 30 });
  // A verdict mark: 'fine' (tick), 'risk' (warning triangle), 'unknown' (circled "?"), centred at (cx, cy), s scale.
  // Returns the HTML elements it wrote.
  function verdict(kind, cx, cy, s, t0, o = {}) {
    if (kind === 'fine') { WB.poly([[cx - 26 * s, cy], [cx - 8 * s, cy + 22 * s], [cx + 28 * s, cy - 26 * s]], t0, 0.3, P(o, { w: o.w || 8, amp: 0.5 })); return []; }
    if (kind === 'risk') { warn(cx, cy + 2 * s, 0.62 * s, t0, P(o, { w: o.w || 6 })); return []; }
    const r = Math.max(30 * s, 24), sz = Math.max(34, Math.round(44 * s));
    WB.circle(cx, cy, r, t0, 0.35, P(o, { w: o.w || 6 }));
    return [WB.text('?', cx, cy - sz * 0.6, t0 + 0.25, { align: 'center', size: sz, dur: 0.15, color: o.color })];
  }
  const VLAB = { fine: 'fine', risk: 'at risk', unknown: 'not enough info' };
  // A shield (protection), centre (cx, cy), s scale (1 = 90 px tall).
  function shield(cx, cy, s, t0, o = {}) {
    const p = (dx, dy) => `${cx + dx * s} ${cy + dy * s}`;
    WB.path(`M${p(0, -45)} Q${p(20, -32)} ${p(38, -34)} L${p(38, 0)} Q${p(36, 30)} ${p(0, 46)} Q${p(-36, 30)} ${p(-38, 0)} L${p(-38, -34)} Q${p(-20, -32)} ${p(0, -45)}`, t0, 0.5, P(o));
  }
  // A small crowd of n people (the team), feet on y, centred at cx.
  function team(cx, y, n, t0, o = {}) { for (let k = 0; k < n; k++) person(cx + (k - (n - 1) / 2) * 90, y, t0 + k * 0.15, { s: o.s || 0.6, parent: o.parent }); }
  // A circular retry arrow (loop) above a point (cx, cy), radius r.
  function loop(cx, cy, r, t0, o = {}) {
    const a0 = Math.PI * 0.85, a1 = Math.PI * 2.25, pts = [...Array(21)].map((_, k) => { const a = a0 + (a1 - a0) * k / 20; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.6), t0, o.dur || 0.4, P(o, { w: o.w || 5 }));
    const [x2, y2] = pts[20], [x1, y1] = pts[18], a = Math.atan2(y2 - y1, x2 - x1), L = 16;
    WB.poly([[x2 - L * Math.cos(a - 0.5), y2 - L * Math.sin(a - 0.5)], [x2, y2], [x2 - L * Math.cos(a + 0.5), y2 - L * Math.sin(a + 0.5)]], t0 + (o.dur || 0.4), 0.12, P(o, { w: o.w || 5, amp: 0.3 }));
  }

  // ---- the design excerpt board (s05-s11, s16, s17, s19). Coordinates of each part:
  const BD = { chat: { x: 80, y: 415, w: 260, h: 110 }, qs: { x: 560, y: 415, w: 380, h: 110 }, prov: { cx: 1560, cy: 465, r: 2 },
    meta: { cx: 750, y: 640, w: 200, h: 100 }, allow: { cx: 1230, cy: 770, r: 90 }, imp: { x: 1520, y: 700, w: 300, h: 100 },
    a: { cq: [350, 470, 550, 470], qp: [950, 470, 1430, 470], qm: [750, 535, 750, 606], qa: [880, 535, 1150, 690], ia: [1510, 750, 1345, 742] } };
  // at: a time, or {chat, qs, prov, meta, allow, imp} times (a part missing is not drawn). o.parent groups the strokes;
  // o.d < 1 draws faster. Returns { els: HTML labels, needle: the gauge needle group }.
  function board(at, o = {}) {
    const T0 = typeof at === 'number' ? { chat: at, qs: at, prov: at, meta: at, allow: at, imp: at } : at;
    const els = [], q = (e = {}) => P(o, e), B = BD, d = o.d || 1, lab = (s, x, y, t, sz) => els.push(WB.text(s, x, y, t, { align: 'center', size: sz || 42, dur: d < 1 ? 0.15 : undefined }));
    let needle = null;
    if (T0.chat != null) { const b = B.chat; WB.rect(b.x, b.y, b.w, b.h, T0.chat, 0.45 * d, q()); lab('chat app', b.x + b.w / 2, b.y + 28, T0.chat + 0.3 * d, 44); }
    if (T0.qs != null) { const b = B.qs; WB.rect(b.x, b.y, b.w, b.h, T0.qs, 0.45 * d, q()); lab('question service', b.x + b.w / 2, b.y + 30, T0.qs + 0.3 * d);
      if (T0.chat != null) WB.arrow(...B.a.cq, Math.max(T0.chat, T0.qs) + 0.3 * d, 0.3 * d, q({ w: 5, head: 18 })); }
    if (T0.prov != null) { const c = B.prov; DRAW.cloud(c.cx, c.cy, T0.prov, q({ r: c.r, w: 6 })); lab('model provider', c.cx, c.cy + 66, T0.prov + 0.3 * d);
      if (T0.qs != null) WB.arrow(...B.a.qp, Math.max(T0.qs, T0.prov) + 0.3 * d, 0.3 * d, q({ w: 5, head: 18 })); }
    if (T0.meta != null) { const m = B.meta; DRAW.db(m.cx, m.y, m.w, m.h, T0.meta, q()); lab('metadata store', m.cx, m.y + m.h + 38, T0.meta + 0.4 * d, 40);
      if (T0.qs != null) WB.arrow(...B.a.qm, Math.max(T0.qs, T0.meta) + 0.3 * d, 0.25 * d, q({ w: 5, head: 16 })); }
    if (T0.allow != null) { const g = B.allow; needle = DRAW.gauge(g.cx, g.cy, g.r, T0.allow, q({ w: 6 })); lab('embedding allowance', g.cx, g.cy + 22, T0.allow + 0.5 * d, 38);
      if (T0.qs != null) WB.arrow(...B.a.qa, Math.max(T0.qs, T0.allow) + 0.3 * d, 0.3 * d, q({ w: 5, head: 16 })); }
    if (T0.imp != null) { const b = B.imp; WB.rect(b.x, b.y, b.w, b.h, T0.imp, 0.45 * d, q()); lab('weekly import', b.x + b.w / 2, b.y + 26, T0.imp + 0.3 * d);
      if (T0.allow != null) WB.arrow(...B.a.ia, Math.max(T0.imp, T0.allow) + 0.3 * d, 0.3 * d, q({ w: 5, head: 16 })); }
    return { els, needle };
  }

  // ---- the mini reply page at the top left (s06-s11): six lines, line k tinted. Heading and verdict to its right.
  const MR = { x: 80, y: 74, w: 96, h: 124, hx: 215, hy: 66, vx: 1080, vy: 112, qy: 172 };
  function miniReply(k, t0, o = {}) {
    const m = MR;
    DRAW.doc(m.x, m.y, m.w, m.h, t0, P(o, { w: 5, lines: 0 }));
    for (let i = 0; i < 6; i++) { const yy = m.y + 30 + i * 15;
      if (i === k) WB.fill(m.x + 8, yy - 7, m.w - 20, 14, t0 + 0.3, 0.3, 'var(--tint)', { opacity: 0.6, parent: o.parent });
      WB.line(m.x + 14, yy, m.x + m.w - 22, yy, t0 + 0.25 + i * 0.04, 0.1, P(o, { w: 3, color: i === k ? 'var(--ink)' : mu })); }
  }
  // The finding being read: heading at the top, then its verdict mark and label. Returns HTML elements.
  function finding(name, kind, tName, tVerdict, o = {}) {
    const m = MR, els = [WB.text(name, m.hx, m.hy, tName, { size: 62, cps: 22 })];
    if (kind) { els.push(...verdict(kind, m.vx, m.vy, 1.1, tVerdict - 0.2, P(o)));
      els.push(WB.text(VLAB[kind], m.vx + 60, m.vy - 34, tVerdict, { size: 50 })); }
    return els;
  }

  // ---- the review checklist clipboard (s12-s18): left side of the board, six lines.
  const CL = { x: 90, y: 130, w: 680, h: 730, rows: 6, y0: 252, dy: 104, bx: 130 };
  const CL_LABELS = ['all rows there', 'every risk points', 'every fine says why', 'the model call', 'the shared things', 'unknowns to the team'];
  function clipboard(t0, done, o = {}) {
    const q = o.quick ? 0.4 : 1, c = CL, els = [];
    WB.rect(c.x, c.y, c.w, c.h, t0, 0.6 * q, { w: 7, parent: o.parent });
    WB.rect(c.x + c.w / 2 - 90, c.y - 26, 180, 52, t0 + 0.3 * q, 0.3 * q, { w: 6, parent: o.parent });
    for (let k = 0; k < c.rows; k++) { const y = c.y0 + k * c.dy;
      WB.rect(c.bx, y - 22, 44, 44, t0 + (0.4 + k * 0.08) * q, 0.2 * q, { w: 5, amp: 0.6, parent: o.parent });
      if (k < done) { els.push(WB.text(CL_LABELS[k], c.bx + 72, y - 26, t0 + 0.2 * q, { size: 42, color: mu, dur: 0.25 }));
        DRAW.tick(c.bx + 2, y - 2, t0 + (0.5 + k * 0.05) * q, { w: 6, color: mu, parent: o.parent }); }
      else if (!(o.skip || []).includes(k)) WB.line(c.bx + 72, y, c.bx + 72 + (k % 2 ? 300 : 380), y, t0 + (0.45 + k * 0.08) * q, 0.25 * q, { w: 4, color: mu, amp: 0.8, parent: o.parent }); }
    return els;
  }
  function clipLine(k, t0, tTick, o = {}) {
    const c = CL, y = c.y0 + k * c.dy;
    const hl = WB.fill(c.x + 14, y - 40, c.w - 28, 80, t0 - 0.3, 0.4, 'var(--tint)', { opacity: 0.3 });
    const lab = WB.text(CL_LABELS[k], c.bx + 72, y - 26, t0, { size: 42 });
    if (tTick != null) DRAW.tick(c.bx + 2, y - 2, tTick, { w: 7 });
    return { hl, lab };
  }
  function lineOut(L, t, T) { L.hl.style.opacity = 0.3 * (1 - MG.prog(t, T - 0.8, 0.6, 'inOutCubic')); }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, place, person, bot, keyIcon, bubble, warn, magnifier, hourglass,
    bolt, padlock, eye, quote, verdict, VLAB, shield, team, loop, BD, board, MR, miniReply, finding, CL, CL_LABELS, clipboard, clipLine, lineOut, mu, P };
})();
