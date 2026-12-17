// Project-only drawings for Lesson 8.4 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the bathroom board (room, door, queue of five, clock: s01-s03), the one-database board (a big
// cylinder with six kinds of data around it: s04-s09, s16), the shared-capacity bar with tenant segments
// (s10, s12, s14), the pipeline board (document path and question path into one embedding service, with its
// allowance as a tank: s15, s17-s20).
// fader, shift, dashes, arc, glow, dot, token, place, hourglass, padlock, coin, bubble, warn, calendar are copied
// from Lesson 4.1's lib/scene.js; queue and magnifier from Lesson 0.3.
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // ---- fading groups: SVG group + HTML labels share one opacity (keys: [t, to, dur] applied in order)
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }), k: (el) => { if (Array.isArray(el)) el.forEach((e) => e && els.push(e)); else if (el) els.push(el); return el; },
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
  // Move (and optionally scale about (cx, cy)) a fader group, strokes and labels together.
  function shift(G, dx, dy, s = 1, cx = 0, cy = 0) {
    const tr = s === 1 ? `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`
      : `translate(${(dx + cx - s * cx).toFixed(1)} ${(dy + cy - s * cy).toFixed(1)}) scale(${s.toFixed(3)})`;
    G.g.setAttribute('transform', tr);
    G.els.forEach((el) => { el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`; });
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
  // A plain rect element the scene sizes every frame (for bars that grow). Returns the element.
  function bar(parent, o = {}) {
    const el = document.createElementNS(NS, 'rect');
    el.setAttribute('fill', o.fill || 'var(--tint)'); el.setAttribute('rx', o.rx == null ? 4 : o.rx);
    if (o.stroke) { el.setAttribute('stroke', o.stroke); el.setAttribute('stroke-width', o.sw || 4); }
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const setBar = (el, x, y, w, h, op) => { el.setAttribute('x', x.toFixed(1)); el.setAttribute('y', y.toFixed(1));
    el.setAttribute('width', Math.max(0, w).toFixed(1)); el.setAttribute('height', Math.max(0, h).toFixed(1)); el.style.opacity = op; };
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const placeDot = (el, x, y, op = 1) => { el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1)); el.style.opacity = op; };
  function token(parent, s = 1, color = 'var(--ink)') {
    const g = document.createElementNS(NS, 'g'), p = document.createElementNS(NS, 'path');
    p.setAttribute('d', `M${-16 * s} ${-20 * s} L${8 * s} ${-20 * s} L${16 * s} ${-12 * s} L${16 * s} ${20 * s} L${-16 * s} ${20 * s} Z`);
    p.setAttribute('fill', 'var(--ground)'); p.setAttribute('stroke', color); p.setAttribute('stroke-width', 4); p.setAttribute('stroke-linejoin', 'round');
    g.appendChild(p);
    [-6, 4].forEach((y) => { const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', -9 * s); l.setAttribute('x2', 9 * s);
      l.setAttribute('y1', y * s); l.setAttribute('y2', y * s); l.setAttribute('stroke', mu); l.setAttribute('stroke-width', 3); g.appendChild(l); });
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  const place = (g, x, y, op = 1, rot = 0) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${rot ? ` rotate(${rot.toFixed(1)})` : ''}`); g.style.opacity = op; };
  // A group the scene rotates about (cx, cy) (clock hands, gauge needles, spinners).
  function spinner(parent) { const g = document.createElementNS(NS, 'g'); (parent || WB.group()).appendChild(g); return g; }
  const rot = (g, deg, cx, cy) => g.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);

  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });

  // ---- small pictures (copied)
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
  function calendar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    WB.line(x, y + h * 0.24, x + w, y + h * 0.24, t0 + 0.35, 0.2, P(o, { w: 4 }));
    [0.3, 0.7].forEach((f, k) => WB.line(x + w * f, y - 14, x + w * f, y + 14, t0 + 0.4 + k * 0.05, 0.12, P(o, { w: 5 })));
    const cells = [], cols = o.cols || 4, rows = o.rows || 3;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const cx = x + w * (c + 0.5) / cols, cy = y + h * 0.24 + (h * 0.76) * (r + 0.5) / rows; cells.push([cx, cy]);
      WB.circle(cx, cy, 3, t0 + 0.5 + (r * cols + c) * 0.02, 0.08, P(o, { w: 4, color: mu })); }
    return cells;
  }
  function queue(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    for (let k = 1; k < n; k++) WB.line(x + (w * k) / n, y + 6, x + (w * k) / n, y + h - 6, t0 + 0.4 + k * 0.06, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 2) }));
  }
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }

  // ---- new small pictures
  // A clock face with hands the scene turns: returns { h, m } groups (rotate about (cx, cy)); hands start at 12.
  function clock(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; WB.line(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78, cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9, t0 + 0.3, 0.1, P(o, { w: 4 })); }
    const h = spinner(o.parent), m = spinner(o.parent);
    WB.line(cx, cy, cx, cy - r * 0.45, t0 + 0.35, 0.15, { w: 7, parent: h });
    WB.line(cx, cy, cx, cy - r * 0.7, t0 + 0.45, 0.15, { w: 5, parent: m });
    return { h, m, set(hours) { rot(h, (hours % 12) * 30, cx, cy); rot(m, (hours % 1) * 360, cx, cy); } };
  }
  // Shower: pipe from the ceiling, a head; returns drops(t, on) that animates water.
  function shower(x, y, t0, o = {}) {
    WB.line(x + 90, y, x + 90, y + 60, t0, 0.2, P(o)); WB.line(x + 90, y + 60, x + 30, y + 60, t0 + 0.2, 0.2, P(o));
    WB.poly([[x + 40, y + 60], [x - 10, y + 92], [x + 70, y + 92], [x + 20, y + 60]], t0 + 0.35, 0.25, P(o, { closed: true, amp: 0.5 }));
    const g = spinner(o.parent), L = [];
    for (let k = 0; k < 6; k++) { const l = document.createElementNS(NS, 'line'); l.setAttribute('stroke', mu); l.setAttribute('stroke-width', 4); l.setAttribute('stroke-linecap', 'round'); g.appendChild(l); L.push(l); }
    return (t, on) => L.forEach((l, k) => { const p = ((t * 0.9 + k * 0.37) % 1), xx = x + 2 + k * 12, yy = y + 110 + p * 170;
      l.setAttribute('x1', xx); l.setAttribute('x2', xx - 4); l.setAttribute('y1', yy); l.setAttribute('y2', yy + 26); l.style.opacity = on ? Math.min(1, (1 - p) * 4) : 0; });
  }
  function toothbrush(cx, cy, t0, o = {}) {
    WB.line(cx - 60, cy + 16, cx + 40, cy - 6, t0, 0.25, P(o, { w: 8 }));
    WB.rect(cx + 34, cy - 30, 34, 20, t0 + 0.2, 0.2, P(o, { w: 5, amp: 0.4 }));
    [0, 1, 2].forEach((k) => WB.line(cx + 40 + k * 10, cy - 30, cx + 40 + k * 10, cy - 44, t0 + 0.35 + k * 0.04, 0.08, P(o, { w: 4 })));
  }
  // Bathtub: a tub with feet; top-left (x, y), width w.
  function tub(x, y, w, t0, o = {}) {
    const h = w * 0.36;
    WB.line(x - 14, y, x + w + 14, y, t0, 0.25, P(o, { w: 7 }));
    WB.path(`M${x} ${y} L${x} ${y + h * 0.5} Q${x} ${y + h} ${x + h * 0.5} ${y + h} L${x + w - h * 0.5} ${y + h} Q${x + w} ${y + h} ${x + w} ${y + h * 0.5} L${x + w} ${y}`, t0 + 0.2, 0.45, P(o, { w: 7 }));
    WB.line(x + w * 0.15, y + h, x + w * 0.12, y + h + 24, t0 + 0.6, 0.1, P(o)); WB.line(x + w * 0.85, y + h, x + w * 0.88, y + h + 24, t0 + 0.65, 0.1, P(o));
  }
  // A music note at (x, y) (head centre).
  function note(x, y, s, t0, o = {}) {
    WB.circle(x, y, 14 * s, t0, 0.2, P(o, { ry: 10 * s, w: 6 }));
    WB.line(x + 13 * s, y - 2, x + 13 * s, y - 64 * s, t0 + 0.15, 0.15, P(o, { w: 5 }));
    WB.path(`M${x + 13 * s} ${y - 64 * s} Q${x + 34 * s} ${y - 52 * s} ${x + 30 * s} ${y - 30 * s}`, t0 + 0.28, 0.15, P(o, { w: 5 }));
  }
  // A processor chip: square with pins.
  function chip(cx, cy, s, t0, o = {}) {
    const a = 50 * s;
    WB.rect(cx - a, cy - a, 2 * a, 2 * a, t0, 0.4, P(o));
    WB.rect(cx - a * 0.45, cy - a * 0.45, a * 0.9, a * 0.9, t0 + 0.3, 0.25, P(o, { w: 4 }));
    for (let k = -1; k <= 1; k++) {
      const d = k * a * 0.55;
      WB.line(cx + d, cy - a, cx + d, cy - a - 18 * s, t0 + 0.45, 0.08, P(o, { w: 4 })); WB.line(cx + d, cy + a, cx + d, cy + a + 18 * s, t0 + 0.5, 0.08, P(o, { w: 4 }));
      WB.line(cx - a, cy + d, cx - a - 18 * s, cy + d, t0 + 0.55, 0.08, P(o, { w: 4 })); WB.line(cx + a, cy + d, cx + a + 18 * s, cy + d, t0 + 0.6, 0.08, P(o, { w: 4 }));
    }
  }
  // A disk platter: outer circle, hub, arm.
  function disk(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.circle(cx, cy, r * 0.18, t0 + 0.3, 0.15, P(o, { w: 4 }));
    WB.line(cx + r * 0.95, cy - r * 0.8, cx + r * 0.25, cy - r * 0.2, t0 + 0.45, 0.2, P(o, { w: 6 }));
  }
  function gear(cx, cy, r, t0, o = {}) {
    const n = 8, pts = [];
    for (let k = 0; k < n * 4; k++) { const a = (k / (n * 4)) * Math.PI * 2, rr = (k % 4 < 2) ? r : r * 0.78; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    WB.poly(pts, t0, 0.5, P(o, { closed: true, amp: 0.4 }));
    WB.circle(cx, cy, r * 0.32, t0 + 0.4, 0.2, P(o, { w: 5 }));
  }
  function moon(cx, cy, r, t0, o = {}) {
    WB.path(`M${cx + 0.3 * r} ${cy - 0.95 * r} A${r} ${r} 0 1 0 ${cx + 0.3 * r} ${cy + 0.95 * r} A${1.05 * r} ${1.05 * r} 0 0 1 ${cx + 0.3 * r} ${cy - 0.95 * r}`, t0, 0.5, P(o));
  }
  function bulb(cx, cy, r, t0, o = {}) {
    WB.path(`M${cx - r * 0.45} ${cy + r * 0.8} Q${cx - r * 0.5} ${cy + r * 0.35} ${cx - r * 0.85} ${cy - r * 0.05} A${r} ${r} 0 1 1 ${cx + r * 0.85} ${cy - r * 0.05} Q${cx + r * 0.5} ${cy + r * 0.35} ${cx + r * 0.45} ${cy + r * 0.8} Z`, t0, 0.5, P(o));
    WB.line(cx - r * 0.4, cy + r * 1.05, cx + r * 0.4, cy + r * 1.05, t0 + 0.4, 0.1, P(o, { w: 5 }));
    WB.line(cx - r * 0.3, cy + r * 1.3, cx + r * 0.3, cy + r * 1.3, t0 + 0.45, 0.1, P(o, { w: 5 }));
  }
  // A circular arrow (loop) around (cx, cy). Returns the path.
  function loop(cx, cy, r, t0, o = {}) {
    const a0 = -Math.PI * 0.4, a1 = a0 + Math.PI * 1.7, pts = [];
    for (let k = 0; k <= 30; k++) { const a = a0 + (a1 - a0) * k / 30; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    WB.path(WB.roughD(pts, 0.8), t0, o.dur || 0.5, P(o));
    const [x2, y2] = pts[30], [x1, y1] = pts[28], a = Math.atan2(y2 - y1, x2 - x1), L = o.head || 20;
    WB.poly([[x2 - L * Math.cos(a - 0.5), y2 - L * Math.sin(a - 0.5)], [x2, y2], [x2 - L * Math.cos(a + 0.5), y2 - L * Math.sin(a + 0.5)]], t0 + (o.dur || 0.5), 0.15, P(o, { amp: 0.4 }));
  }
  function bug(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 26 * s, t0, 0.3, P(o, { ry: 34 * s }));
    WB.circle(cx, cy - 44 * s, 13 * s, t0 + 0.2, 0.15, P(o, { w: 5 }));
    [-1, 1].forEach((d) => { for (let k = -1; k <= 1; k++) WB.line(cx + d * 24 * s, cy + k * 18 * s, cx + d * 46 * s, cy + k * 24 * s, t0 + 0.3, 0.1, P(o, { w: 4 }));
      WB.line(cx + d * 6 * s, cy - 54 * s, cx + d * 20 * s, cy - 72 * s, t0 + 0.35, 0.1, P(o, { w: 4 })); });
  }
  function bolt(cx, cy, s, t0, o = {}) {
    WB.poly([[cx + 10 * s, cy - 40 * s], [cx - 18 * s, cy + 4 * s], [cx + 4 * s, cy + 4 * s], [cx - 10 * s, cy + 40 * s], [cx + 20 * s, cy - 8 * s], [cx - 2 * s, cy - 8 * s]],
      t0, 0.35, P(o, { closed: true, amp: 0.3, w: o.w || 5 }));
  }
  // A hammer (a tool to fix things): head and handle.
  function hammer(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 55 * s, cy - 60 * s, 110 * s, 36 * s, t0, 0.35, P(o, { w: o.w || 6 }));
    WB.line(cx, cy - 24 * s, cx, cy + 70 * s, t0 + 0.3, 0.25, P(o, { w: 11 }));
  }
  function wrench(cx, cy, s, t0, o = {}) {
    WB.line(cx - 50 * s, cy + 50 * s, cx + 18 * s, cy - 18 * s, t0, 0.25, P(o, { w: 12 }));
    WB.path(`M${cx + 10 * s} ${cy - 40 * s} A${30 * s} ${30 * s} 0 1 0 ${cx + 40 * s} ${cy - 10 * s} L${cx + 26 * s} ${cy - 22 * s} L${cx + 22 * s} ${cy - 26 * s} Z`, t0 + 0.2, 0.35, P(o, { w: 6 }));
  }
  function eye(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 60 * s} ${cy} Q${cx} ${cy - 50 * s} ${cx + 60 * s} ${cy} Q${cx} ${cy + 50 * s} ${cx - 60 * s} ${cy}`, t0, 0.4, P(o));
    WB.circle(cx, cy, 16 * s, t0 + 0.3, 0.15, P(o, { w: 6 }));
  }

  // ---- data-kind icons (about 100 x 90, centred at cx, top at y)
  function kind(name, cx, y, t0, o = {}) {
    const q = P(o, { w: o.w || 5 });
    if (name === 'records') { WB.rect(cx - 55, y, 110, 86, t0, 0.35, q); WB.line(cx - 55, y + 26, cx + 55, y + 26, t0 + 0.25, 0.12, q);
      WB.line(cx - 55, y + 56, cx + 55, y + 56, t0 + 0.32, 0.12, P(q, { w: 3 })); WB.line(cx - 10, y, cx - 10, y + 86, t0 + 0.38, 0.12, P(q, { w: 3 })); }
    if (name === 'logs') { WB.rect(cx - 45, y, 90, 90, t0, 0.35, q);
      for (let k = 0; k < 5; k++) WB.line(cx - 30, y + 16 + k * 15, cx + (k % 2 ? 14 : 30), y + 16 + k * 15, t0 + 0.25 + k * 0.05, 0.08, P(q, { w: 3, color: mu })); }
    if (name === 'files') DRAW.doc(cx - 38, y, 76, 92, t0, q);
    if (name === 'queue') { queue(cx - 70, y + 22, 140, 50, 4, t0, q); WB.arrow(cx + 76, y + 47, cx + 100, y + 47, t0 + 0.45, 0.12, P(q, { head: 12, w: 4 })); }
    if (name === 'cache') { WB.rect(cx - 50, y + 4, 100, 82, t0, 0.35, q); bolt(cx, y + 45, 0.8, t0 + 0.3, q); }
    if (name === 'search') magnifier(cx - 10, y + 34, 30, t0, P(q, { w: 6 }));
  }
  // Big database used on the one-database board. Returns { cx, top, w, h, ry }.
  const BIG = { cx: 960, top: 300, w: 340, h: 360 };
  function bigDB(t0, o = {}) { DRAW.db(BIG.cx, BIG.top, BIG.w, BIG.h, t0, P(o, { w: o.w || 7 })); return BIG; }

  // ---- the bathroom board (s01-s02)
  const BATH = { rx: 1120, ry: 240, rw: 600, rh: 560, door: [1150, 470, 120, 330], queueX: [980, 830, 680, 530, 380], feet: 800, inX: 1560, nextX: 1040, cx: 770, cy: 260, cr: 74 };
  function room(t0, o = {}) {
    const B = BATH, d = o.d == null ? 1 : o.d;
    WB.rect(B.rx, B.ry, B.rw, B.rh, t0, 0.6 * d, P(o, { w: 7 }));
    const [x, y, w, h] = B.door;
    WB.rect(x, y, w, h, t0 + 0.4 * d, 0.4 * d, P(o));
    WB.circle(x + w - 22, y + h / 2, 7, t0 + 0.7 * d, 0.1, P(o, { w: 5 }));
  }

  // ---- the capacity bar (s10, s12, s14): a long box; segments are rects the scene sizes.
  function capBox(x, y, w, h, t0, o = {}) { WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 })); }
  // n segment rects inside a box; set(t, fracs) lays them out left to right (fracs sum <= 1).
  function segments(parent, n, ops) {
    const els = [...Array(n)].map((_, k) => bar(parent, { stroke: 'var(--ink)', sw: 3, rx: 2 }));
    return (x, y, w, h, fracs, show = 1) => { let cur = x;
      els.forEach((el, k) => { const ww = w * (fracs[k] || 0); setBar(el, cur, y, ww, h, show * (ww > 1 ? 1 : 0)); el.style.fillOpacity = ops[k]; cur += ww; }); };
  }

  // ---- the pipeline board (s15, s17-s20): document path on top, question path below, one embedding service,
  // and its allowance as a tank on the right.
  const PL = { docX: 130, docY: 360, dLab: [470, 280], qx: 220, qFeet: 830, qLab: [640, 720], svc: [880, 470, 330, 190],
    dArrow: [300, 420, 870, 520], qArrow: [310, 740, 870, 610], tank: [1360, 300, 170, 530] };
  function pipeline(at, o = {}) {
    const B = PL, els = [], d = o.d == null ? 1 : o.d, q = (e = {}) => P(o, e);
    DRAW.docs(B.docX, B.docY, 90, 110, 3, at.doc, q({ w: 5 }));
    els.push(WB.text('document path', B.dLab[0], B.dLab[1], at.doc + 0.3 * d, { align: 'center', size: 44, dur: o.d ? 0.3 : undefined }));
    WB.arrow(...B.dArrow, at.doc + 0.4 * d, 0.5 * d, q({ w: 5, head: 20 }));
    person(B.qx, B.qFeet, at.q, q());
    bubble(B.qx + 40, B.qFeet - 250, 90, 70, at.q + 0.4 * d, q({ w: 5, dur: 0.3 * d }));
    els.push(WB.text('?', B.qx + 85, B.qFeet - 252, at.q + 0.6 * d, { align: 'center', size: 50, dur: 0.15 }));
    els.push(WB.text('question path', B.qLab[0], B.qLab[1], at.q + 0.3 * d, { align: 'center', size: 44, dur: o.d ? 0.3 : undefined }));
    WB.arrow(...B.qArrow, at.q + 0.4 * d, 0.5 * d, q({ w: 5, head: 20 }));
    if (at.svc != null) { const [x, y, w, h] = B.svc;
      WB.rect(x, y, w, h, at.svc, 0.5 * d, q({ w: 7 }));
      els.push(WB.text('embedding', x + w / 2, y + 36, at.svc + 0.3 * d, { align: 'center', size: 44, dur: o.d ? 0.3 : undefined }));
      els.push(WB.text('service', x + w / 2, y + 92, at.svc + 0.4 * d, { align: 'center', size: 44, dur: o.d ? 0.3 : undefined })); }
    return els;
  }
  // The allowance tank: outline + label; returns { x, y, w, h }.
  function tank(t0, o = {}) {
    const [x, y, w, h] = PL.tank, d = o.d == null ? 1 : o.d;
    WB.rect(x, y, w, h, t0, 0.5 * d, P(o, { w: 7 }));
    WB.arrow(PL.svc[0] + PL.svc[2] + 10, 565, x - 14, 565, t0 + 0.3 * d, 0.3 * d, P(o, { w: 5, head: 18 }));
    const el = WB.text('allowance', x + w / 2, y - 70, t0 + 0.2 * d, { align: 'center', size: 44, dur: o.d ? 0.3 : undefined });
    return { x, y, w, h, el };
  }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, bar, setBar, dot, placeDot, token, place, spinner, rot, person,
    hourglass, padlock, coin, bubble, warn, calendar, queue, magnifier, clock, shower, toothbrush, tub, note, chip, disk, gear, moon, bulb, loop,
    bug, bolt, wrench, hammer, eye, kind, BIG, bigDB, BATH, room, capBox, segments, PL, pipeline, tank, mu, P };
})();
