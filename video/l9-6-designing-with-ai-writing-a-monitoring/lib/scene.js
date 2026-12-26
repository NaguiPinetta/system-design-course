// Project-only drawings for Lesson 9.6 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the assistant (robot head, s01, s03-s06, s17, s18); the pager that wakes the on-call person
// (s05, s07, s08, s10, s16, s17); the seven plan sections health ... cost (s05, s14, s18); the reply's alert list
// (s07-s08, cut) and the small reply page at top left with the flaw's row tinted (s09-s12); the plan checklist
// clipboard on the left (s13-s16, cut transitions, lines written as they are read).
// fader ... padlock are copied from Lesson 8.6's lib/scene.js (from 7.7, 6.6, 4.1, 3.4 and 1.6).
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

  // A short label in quotes. Returns the element.
  const quote = (s, x, y, t0, o = {}) => WB.text('“' + s + '”', x, y, t0, { size: o.size || 42, color: o.color || mu, align: o.align, cps: o.cps || 30 });
  // A pager (what wakes the on-call person), centre (cx, cy), s scale (1 = 96 px wide). o.buzz adds buzz lines.
  function pager(cx, cy, s, t0, o = {}) {
    const w = 96 * s, h = 64 * s, d = o.d == null ? 1 : o.d;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.3 * d, P(o, { w: o.w || 5, amp: 0.8 }));
    WB.rect(cx - w / 2 + 12 * s, cy - h / 2 + 12 * s, w * 0.55, h * 0.42, t0 + 0.2 * d, 0.2 * d, P(o, { w: 4, amp: 0.5 }));
    WB.circle(cx + w / 2 - 18 * s, cy + h / 2 - 18 * s, 6 * s, t0 + 0.3 * d, 0.1 * d, P(o, { w: 4 }));
    if (o.buzz) [-1, 1].forEach((k) => { const x = cx + k * (w / 2 + 12 * s);
      WB.line(x, cy - 16 * s, x + k * 10 * s, cy - 24 * s, t0 + 0.35 * d, 0.1, P(o, { w: 4 }));
      WB.line(x, cy + 16 * s, x + k * 10 * s, cy + 24 * s, t0 + 0.4 * d, 0.1, P(o, { w: 4 })); });
  }
  // A bell (an alert), centre (cx, cy), s scale (1 = 80 px tall).
  function bell(cx, cy, s, t0, o = {}) {
    const p = (dx, dy) => `${cx + dx * s} ${cy + dy * s}`;
    WB.path(`M${p(-34, 22)} Q${p(-26, 14)} ${p(-26, -6)} Q${p(-26, -36)} ${p(0, -38)} Q${p(26, -36)} ${p(26, -6)} Q${p(26, 14)} ${p(34, 22)} Z`, t0, 0.45, P(o, { w: o.w || 5 }));
    WB.circle(cx, cy + 32 * s, 7 * s, t0 + 0.4, 0.12, P(o, { w: 4 }));
    if (o.ring) [-1, 1].forEach((k) => WB.path(`M${p(k * 42, -24)} Q${p(k * 54, -6)} ${p(k * 44, 14)}`, t0 + 0.5, 0.15, P(o, { w: 4 })));
  }
  // A processor chip: square with pins.
  function chip(cx, cy, s, t0, o = {}) {
    const h = 34 * s;
    WB.rect(cx - h, cy - h, 2 * h, 2 * h, t0, 0.35, P(o, { amp: 0.8 }));
    WB.rect(cx - h * 0.45, cy - h * 0.45, h * 0.9, h * 0.9, t0 + 0.3, 0.2, P(o, { w: 4, amp: 0.4 }));
    [-0.5, 0, 0.5].forEach((f, k) => { const u = f * h;
      WB.line(cx + u, cy - h, cx + u, cy - h - 14 * s, t0 + 0.35 + k * 0.04, 0.08, P(o, { w: 4 }));
      WB.line(cx + u, cy + h, cx + u, cy + h + 14 * s, t0 + 0.4 + k * 0.04, 0.08, P(o, { w: 4 }));
      WB.line(cx - h, cy + u, cx - h - 14 * s, cy + u, t0 + 0.45 + k * 0.04, 0.08, P(o, { w: 4 }));
      WB.line(cx + h, cy + u, cx + h + 14 * s, cy + u, t0 + 0.5 + k * 0.04, 0.08, P(o, { w: 4 })); });
  }
  // A memory stick: long board with chips and a row of contacts.
  function ram(cx, cy, s, t0, o = {}) {
    const w = 130 * s, h = 54 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.35, P(o, { amp: 0.8 }));
    [0, 1, 2].forEach((k) => WB.rect(cx - w / 2 + 14 * s + k * 38 * s, cy - h / 2 + 10 * s, 26 * s, 22 * s, t0 + 0.3 + k * 0.06, 0.12, P(o, { w: 4, amp: 0.4 })));
    WB.line(cx - w / 2 + 10 * s, cy + h / 2 - 8 * s, cx + w / 2 - 10 * s, cy + h / 2 - 8 * s, t0 + 0.5, 0.15, P(o, { w: 4 }));
  }
  // A disk: platter (circle) with hub and arm.
  function disk(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o)); WB.circle(cx, cy, r * 0.22, t0 + 0.3, 0.12, P(o, { w: 4 }));
    WB.line(cx + r * 0.9, cy + r * 0.9, cx + r * 0.3, cy + r * 0.1, t0 + 0.4, 0.15, P(o, { w: 5 }));
  }
  // A die (a made-up number): square with five dots.
  function die(cx, cy, s, t0, o = {}) {
    const h = 36 * s; WB.rect(cx - h, cy - h, 2 * h, 2 * h, t0, 0.35, P(o, { amp: 0.8 }));
    [[-0.5, -0.5], [0.5, -0.5], [0, 0], [-0.5, 0.5], [0.5, 0.5]].forEach(([a, b], k) => WB.circle(cx + a * h, cy + b * h, 4 * s, t0 + 0.3 + k * 0.05, 0.08, P(o, { w: 6 })));
  }
  // A coin (money): two circles.
  function coin(cx, cy, r, t0, o = {}) { WB.circle(cx, cy, r, t0, 0.3, P(o)); WB.circle(cx, cy, r * 0.62, t0 + 0.25, 0.2, P(o, { w: 4 })); }
  // A calendar page: frame, top band, a grid of short dashes (days).
  function calendar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o)); WB.line(x, y + h * 0.26, x + w, y + h * 0.26, t0 + 0.3, 0.15, P(o, { w: 5 }));
    [0.3, 0.7].forEach((f, k) => WB.line(x + w * f, y - 12, x + w * f, y + 12, t0 + 0.35 + k * 0.05, 0.08, P(o, { w: 5 })));
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) WB.line(x + w * (0.12 + c * 0.21), y + h * (0.48 + r * 0.26), x + w * (0.22 + c * 0.21), y + h * (0.48 + r * 0.26), t0 + 0.4 + (r * 4 + c) * 0.03, 0.06, P(o, { w: 4, color: mu }));
  }
  // A crescent moon (night).
  function moon(cx, cy, r, t0, o = {}) { WB.path(`M${cx} ${cy - r} A${r} ${r} 0 1 0 ${cx} ${cy + r} A${r * 1.3} ${r * 1.3} 0 0 1 ${cx} ${cy - r}`, t0, 0.45, P(o, { w: o.w || 5 })); }
  // A thumb (up, or down with o.down): a fist and a thumb.
  function thumb(cx, cy, s, t0, o = {}) {
    const k = o.down ? -1 : 1, p = (dx, dy) => `${cx + dx * s} ${cy + k * dy * s}`;
    WB.path(`M${p(-30, -4)} L${p(-6, -4)} L${p(-2, -40)} Q${p(10, -44)} ${p(12, -30)} L${p(10, -4)} L${p(30, -4)} Q${p(38, -2)} ${p(34, 8)} L${p(28, 34)} Q${p(26, 40)} ${p(18, 40)} L${p(-30, 40)} Z`, t0, 0.5, P(o, { w: o.w || 5 }));
  }
  // A small line chart in a frame: pts are 0..1 pairs; returns nothing. o.spike tints nothing.
  function chart(x, y, w, h, pts, t0, o = {}) {
    WB.poly([[x, y], [x, y + h], [x + w, y + h]], t0, 0.35, P(o, { w: o.w || 5, amp: 0.6 }));
    WB.poly(pts.map(([a, b]) => [x + 10 + a * (w - 20), y + h - 8 - b * (h - 16)]), t0 + 0.3, o.dur || 0.6, P(o, { w: 5, amp: 0.4 }));
  }
  // A threshold line across a chart: dashed, with a label tag at its right end.
  // A shield (protection), centre (cx, cy), s scale (1 = 90 px tall). Copied from Lesson 8.6.
  function shield(cx, cy, s, t0, o = {}) {
    const p = (dx, dy) => `${cx + dx * s} ${cy + dy * s}`;
    WB.path(`M${p(0, -45)} Q${p(20, -32)} ${p(38, -34)} L${p(38, 0)} Q${p(36, 30)} ${p(0, 46)} Q${p(-36, 30)} ${p(-38, 0)} L${p(-38, -34)} Q${p(-20, -32)} ${p(0, -45)}`, t0, 0.5, P(o));
  }
  // A circular arrow (a loop), centre (cx, cy), radius r. Copied from Lesson 8.6.
  function loop(cx, cy, r, t0, o = {}) {
    const a0 = Math.PI * 0.85, a1 = Math.PI * 2.25, pts = [...Array(21)].map((_, k) => { const a = a0 + (a1 - a0) * k / 20; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.6), t0, o.dur || 0.4, P(o, { w: o.w || 5 }));
    const [x2, y2] = pts[20], [x1, y1] = pts[18], a = Math.atan2(y2 - y1, x2 - x1), L = 16;
    WB.poly([[x2 - L * Math.cos(a - 0.5), y2 - L * Math.sin(a - 0.5)], [x2, y2], [x2 - L * Math.cos(a + 0.5), y2 - L * Math.sin(a + 0.5)]], t0 + (o.dur || 0.4), 0.12, P(o, { w: o.w || 5, amp: 0.3 }));
  }
  // ---- the seven sections of the plan (s05, s14, s18): health ... cost.
  const SECT = ['health', 'performance', 'quality', 'freshness', 'security', 'usage', 'cost'];
  // Seven tiles in a row from x0, width W, top y, tile height h. t0: first tile; dt: gap between tiles.
  // Returns { els, cx(i) }.
  function sections(x0, W, y, t0, o = {}) {
    const n = 7, gap = o.gap || 14, tw = (W - gap * (n - 1)) / n, h = o.h || 80, dt = o.dt == null ? 0.15 : o.dt, els = [], sz = o.size || 34;
    const cx = (i) => x0 + i * (tw + gap) + tw / 2;
    SECT.forEach((s, i) => { const t = (Array.isArray(t0) ? t0[i] : t0 + i * dt);
      WB.rect(x0 + i * (tw + gap), y, tw, h, t, 0.3, P(o, { w: o.w || 5, amp: 0.8 }));
      els.push(WB.text(s, cx(i), y + h / 2 - sz * 0.62, t + 0.15, { align: 'center', size: sz, dur: 0.25, color: o.color })); });
    return { els, cx, tw };
  }

  // ---- the reply's alert list (s07, s08): page frame and rows.
  const RL = { x: 90, y: 110, w: 1740, h: 760, rx: 150, ry: (i) => 160 + i * 112, px: 1650 };
  // ---- the flaw being read (s09-s12): small reply page at top left with row k tinted, number + name at the top.
  const MR = { x: 80, y: 70, w: 92, h: 118, hx: 200, hy: 70 };
  function miniReply(k, t0, o = {}) {
    const m = MR;
    DRAW.doc(m.x, m.y, m.w, m.h, t0, P(o, { w: 5, lines: 0 }));
    for (let i = 0; i < 5; i++) { const yy = m.y + 32 + i * 17;
      if (i === k) WB.fill(m.x + 8, yy - 8, m.w - 20, 16, t0 + 0.3, 0.3, 'var(--tint)', { opacity: 0.6, parent: o.parent });
      WB.line(m.x + 14, yy, m.x + m.w - 22, yy, t0 + 0.25 + i * 0.04, 0.1, P(o, { w: 3, color: i === k ? 'var(--ink)' : mu })); }
  }
  function flaw(n, name, t0, o = {}) {
    const m = MR; miniReply(n - 1, t0 - 0.4, o);
    const c = WB.circle(m.hx + 34, m.hy + 44, 34, t0 - 0.2, 0.35, P(o, { w: 6 }));
    return [WB.text(String(n), m.hx + 34, m.hy + 10, t0, { align: 'center', size: 56, dur: 0.15 }),
      WB.text(name, m.hx + 92, m.hy + 6, t0 + 0.1, { size: 58, cps: 24 })];
  }

  // ---- the plan checklist clipboard (s13-s16): left side, seven lines.
  const CL = { x: 80, y: 130, w: 720, h: 740, rows: 7, y0: 236, dy: 94, bx: 120 };
  const CL_LABELS = ['all seven sections', 'quality measured', 'freshness end to end', 'cost per question', 'thresholds sourced', 'count the pages', 'owner, first step'];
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
  // Write checklist line k at t0 (tinted while it is read), tick it at tTick. Returns {hl, lab}.
  function clipLine(k, t0, tTick) {
    const c = CL, y = c.y0 + k * c.dy;
    const hl = WB.fill(c.x + 14, y - 40, c.w - 28, 80, t0 - 0.3, 0.4, 'var(--tint)', { opacity: 0.3 });
    const lab = WB.text(CL_LABELS[k], c.bx + 72, y - 26, t0, { size: 42 });
    if (tTick != null) DRAW.tick(c.bx + 2, y - 2, tTick, { w: 7 });
    return { hl, lab, k };
  }
  // Line tint off: from tOff (default: just before the scene ends).
  function lineOut(L, t, tOff) { L.hl.style.opacity = 0.3 * (1 - MG.prog(t, tOff, 0.5, 'inOutCubic')); }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, envTok, place, person, bot, keyIcon, bubble, warn, magnifier,
    hourglass, bolt, padlock, shield, loop, quote, pager, bell, chip, ram, disk, die, coin, calendar, moon, thumb, chart, SECT, sections, RL, MR, miniReply, flaw,
    CL, CL_LABELS, clipboard, clipLine, lineOut, mu, P };
})();
