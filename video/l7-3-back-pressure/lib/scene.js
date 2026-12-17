// Project-only drawings for Lesson 7.3 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual thread: the queue board (producers' document stack on the left, the queue tube in the middle, the
// worker gears on the right; s01-s04, s07-s11, s16), the four answer cards (s06, s17), the hourglass for the
// wait (s04, s07-s10), the pipeline row with the embedding service as a ceiling (s10, s13, s14, s17).
// Copied from Lesson 4.1 (which copied from 3.4 and 1.6): fader, shift, dashes, arc, glow, dot, token, place,
// hourglass, calendar, coin, bubble, warn.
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
  // A calendar: page with a header band and a grid of n x m cells. Returns cell centres.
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

  // ---- Lesson 7.3 pictures
  // A gear (a worker) centred at (cx, cy), radius r. Drawn into its own group (returned) so the scene can spin it:
  // SC.spin(g, angle). o.parent holds the group.
  function gear(cx, cy, r, t0, o = {}) {
    const g = document.createElementNS(NS, 'g'); (o.parent || WB.group()).appendChild(g); g.dataset.cx = cx; g.dataset.cy = cy;
    const n = o.teeth || 8, pts = [];
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, d = Math.PI / n;
      [[a - d * 0.95, 0.78], [a - d * 0.45, 1], [a + d * 0.45, 1], [a + d * 0.95, 0.78]].forEach(([b, f]) => pts.push([cx + Math.cos(b) * r * f, cy + Math.sin(b) * r * f])); }
    WB.poly(pts, t0, o.dur || 0.5, { w: o.w || 6, color: o.color, parent: g, closed: true, amp: 0.6 });
    WB.circle(cx, cy, r * 0.3, t0 + (o.dur || 0.5) * 0.8, 0.2, { w: Math.max(4, (o.w || 6) - 1), color: o.color, parent: g, amp: 0.8 });
    return g;
  }
  const spin = (g, a) => g.setAttribute('transform', `rotate(${a.toFixed(1)} ${g.dataset.cx} ${g.dataset.cy})`);
  // The queue tube: an open-ended box (top and bottom rails, short end ticks). o.wall closes the right end? no:
  // o.cap draws a thick wall at the left end (a bounded queue's limit).
  function tube(x, y, w, h, t0, o = {}) {
    const d = o.dur || 0.6;
    WB.line(x, y, x + w, y, t0, d, P(o, { w: o.w || 7 }));
    WB.line(x, y + h, x + w, y + h, t0 + 0.1, d, P(o, { w: o.w || 7 }));
    WB.line(x, y - 14, x, y + 14, t0 + d * 0.5, 0.12, P(o, { w: 5 })); WB.line(x, y + h - 14, x, y + h + 14, t0 + d * 0.5, 0.12, P(o, { w: 5 }));
    WB.line(x + w, y - 14, x + w, y + 14, t0 + d, 0.12, P(o, { w: 5 })); WB.line(x + w, y + h - 14, x + w, y + h + 14, t0 + d, 0.12, P(o, { w: 5 }));
  }
  // A row of document tokens in a queue: the front at x0, going left by dx. set(count, slide, op): tokens with
  // index < count show (the next one fades in by the fraction); slide (0..1) moves them all one slot right.
  function qrow(parent, n, x0, y, dx, s = 1.5) {
    const toks = [...Array(n)].map(() => token(parent, s));
    return { toks, set(count, slide = 0, op = 1) {
      toks.forEach((g, k) => { const v = Math.max(0, Math.min(1, count - k)); place(g, x0 - k * dx + slide * dx, y, v * op); }); } };
  }
  // n tokens flowing from (x1,y1) to (x2,y2), one every `gap` s, each taking `dur` s. update(t, from, to, op).
  function stream(parent, n, x1, y1, x2, y2, dur, gap, s = 1.2) {
    const toks = [...Array(n)].map(() => token(parent, s));
    return (t, from, to, op = 1) => toks.forEach((g, k) => {
      const cyc = n * gap, local = t - from - k * gap; if (local < 0 || t > to + dur) { g.style.opacity = 0; return; }
      const c = Math.floor(local / cyc), st = from + k * gap + c * cyc; if (st > to) { g.style.opacity = 0; return; }
      const p = (t - st) / dur; if (p < 0 || p > 1) { g.style.opacity = 0; return; }
      place(g, x1 + (x2 - x1) * p, y1 + (y2 - y1) * p, op * Math.min(1, p * 6, (1 - p) * 6)); });
  }
  // Chart axes: origin (x, y + h), up to (x, y) and right to (x + w, y + h).
  function axes(x, y, w, h, t0, o = {}) {
    WB.arrow(x, y + h, x, y, t0, 0.4, P(o, { w: o.w || 5, head: 16 }));
    WB.arrow(x, y + h, x + w, y + h, t0 + 0.2, 0.5, P(o, { w: o.w || 5, head: 16 }));
  }
  // Rough path through points, drawn over dur (a chart line).
  const curve = (pts, t0, dur, o = {}) => WB.path(WB.roughD(pts, o.amp != null ? o.amp : 1), t0, dur, P(o, { w: o.w || 6, ease: o.ease || 'linear' }));
  // A magnifier: lens centre (cx, cy), radius r, handle to the lower right.
  function magnifier(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 6) + 3 }));
  }
  // A pause sign: two bars.
  function pause(cx, cy, s, t0, o = {}) {
    WB.line(cx - 14 * s, cy - 26 * s, cx - 14 * s, cy + 26 * s, t0, 0.15, P(o, { w: o.w || 10 }));
    WB.line(cx + 14 * s, cy - 26 * s, cx + 14 * s, cy + 26 * s, t0 + 0.12, 0.15, P(o, { w: o.w || 10 }));
  }
  // Sync arrows: two curved arrows chasing each other round (cx, cy).
  function sync(cx, cy, r, t0, o = {}) {
    [0, Math.PI].forEach((a0, k) => {
      const pts = [...Array(9)].map((_, i) => { const a = a0 + 0.35 + (i / 8) * (Math.PI - 0.8); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
      WB.poly(pts, t0 + k * 0.25, 0.3, P(o, { amp: 0.3 }));
      const [ex, ey] = pts[8], a = a0 + 0.35 + (Math.PI - 0.8), tx = -Math.sin(a), ty = Math.cos(a), L = r * 0.4;
      WB.poly([[ex - tx * L + Math.cos(a) * L * 0.6, ey - ty * L + Math.sin(a) * L * 0.6], [ex, ey], [ex - tx * L - Math.cos(a) * L * 0.6, ey - ty * L - Math.sin(a) * L * 0.6]],
        t0 + k * 0.25 + 0.3, 0.12, P(o, { amp: 0.3 }));
    });
  }
  // An envelope (a notification).
  function envelope(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o)); WB.poly([[x, y], [x + w / 2, y + h * 0.55], [x + w, y]], t0 + 0.3, 0.25, P(o, { amp: 0.6 }));
  }
  // A bell.
  function bell(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 44 * s} ${cy + 30 * s} Q${cx - 34 * s} ${cy + 18 * s} ${cx - 32 * s} ${cy - 6 * s} Q${cx - 30 * s} ${cy - 46 * s} ${cx} ${cy - 48 * s} Q${cx + 30 * s} ${cy - 46 * s} ${cx + 32 * s} ${cy - 6 * s} Q${cx + 34 * s} ${cy + 18 * s} ${cx + 44 * s} ${cy + 30 * s} Z`,
      t0, 0.5, P(o));
    WB.circle(cx, cy + 42 * s, 9 * s, t0 + 0.45, 0.15, P(o, { w: 5 })); WB.line(cx, cy - 48 * s, cx, cy - 60 * s, t0 + 0.5, 0.1, P(o, { w: 5 }));
  }
  // A crescent moon.
  function moon(cx, cy, r, t0, o = {}) {
    WB.path(`M${cx + r * 0.3} ${cy - r} A${r} ${r} 0 1 0 ${cx + r * 0.3} ${cy + r} A${r * 1.3} ${r * 1.3} 0 0 1 ${cx + r * 0.3} ${cy - r}`, t0, 0.5, P(o, { w: o.w || 5 }));
  }
  // A round push button on a base; returns the cap group so the scene can press it (translate down).
  function button(cx, cy, r, t0, o = {}) {
    WB.poly([[cx - r * 1.5, cy + r * 0.5], [cx + r * 1.5, cy + r * 0.5], [cx + r * 1.3, cy + r * 0.9], [cx - r * 1.3, cy + r * 0.9]], t0, 0.4, P(o, { closed: true, amp: 0.6 }));
    const g = document.createElementNS(NS, 'g'); (o.parent || WB.group()).appendChild(g);
    WB.circle(cx, cy, r, t0 + 0.3, 0.4, { ...P(o), parent: g, ry: r * 0.5 });
    WB.line(cx - r, cy, cx - r, cy + r * 0.45, t0 + 0.6, 0.1, { ...P(o), parent: g }); WB.line(cx + r, cy, cx + r, cy + r * 0.45, t0 + 0.6, 0.1, { ...P(o), parent: g });
    return g;
  }
  // The four answer cards (s06, s17): icon only, w x h at (x, y). kind: 'nothing' | 'refuse' | 'slow' | 'workers'.
  function card(kind, x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o, { w: 5, color: o.frame || mu }));
    const cx = x + w / 2, cy = y + h / 2, q = (e = {}) => P(o, { w: 5, ...e }), s = Math.min(w, h) / 200;
    const tw = 120 * s, th = 56 * s, tx = cx - tw / 2, ty = cy - th / 2;
    if (kind === 'nothing') { WB.line(tx - 20 * s, ty, tx + tw + 10 * s, ty, t0 + 0.3, 0.3, q()); WB.line(tx - 20 * s, ty + th, tx + tw + 10 * s, ty + th, t0 + 0.35, 0.3, q());
      [0, 1, 2, 3].forEach((k) => WB.rect(tx - 10 * s + k * 34 * s, ty + 12 * s, 24 * s, th - 24 * s, t0 + 0.5 + k * 0.06, 0.15, q({ w: 4, amp: 0.4 })));
      WB.arrow(tx + tw + 20 * s, cy, tx + tw + 50 * s, cy, t0 + 0.7, 0.15, q({ w: 4, head: 10 })); }
    if (kind === 'refuse') { WB.line(tx, ty, tx + tw, ty, t0 + 0.3, 0.3, q()); WB.line(tx, ty + th, tx + tw, ty + th, t0 + 0.35, 0.3, q());
      WB.line(tx, ty - 16 * s, tx, ty + th + 16 * s, t0 + 0.5, 0.15, q({ w: 9 }));
      [0, 1, 2].forEach((k) => WB.rect(tx + 12 * s + k * 34 * s, ty + 12 * s, 24 * s, th - 24 * s, t0 + 0.55 + k * 0.06, 0.15, q({ w: 4, amp: 0.4 })));
      arc(tx - 12 * s, cy - 10 * s, tx - 50 * s, cy - 4 * s, -36 * s, t0 + 0.75, 0.25, q({ w: 4, hl: 12 })); }
    if (kind === 'slow') { DRAW.doc(cx - 70 * s, cy - 50 * s, 64 * s, 80 * s, t0 + 0.3, q({ w: 4, lines: 0 })); pause(cx + 50 * s, cy - 10 * s, 1.2 * s, t0 + 0.6, q({ w: 8 })); }
    if (kind === 'workers') [[-50, -26], [50, -26], [0, 40]].forEach(([dx, dy], k) => gear(cx + dx * s, cy + dy * s, 34 * s, t0 + 0.3 + k * 0.15, { ...q({ w: 4 }), dur: 0.3 }));
  }

  // ---- the queue board: producers left, the queue tube in the middle, a worker on the right.
  const QB = { dx: 120, dy: 300, tx: 520, ty: 300, tw: 760, th: 130, gx: 1530, gy: 365, gr: 62, front: 1240, step: 60 };
  QB.cy = QB.ty + QB.th / 2;
  // Draws the board at times at.docs / at.tube / at.gear (any may be missing). Returns { gear: group }.
  function board(at, o = {}) {
    const B = QB, r = {};
    if (at.docs != null) { DRAW.docs(B.dx, B.dy, 100, 124, 3, at.docs, P(o, { w: 5 })); WB.arrow(320, B.cy, 490, B.cy, at.docs + 0.4, 0.35, P(o, { w: 6, head: 20 })); }
    if (at.tube != null) tube(B.tx, B.ty, B.tw, B.th, at.tube, o);
    if (at.gear != null) { WB.arrow(1300, B.cy, 1440, B.cy, at.gear, 0.3, P(o, { w: 6, head: 20 })); r.gear = gear(B.gx, B.gy, B.gr, at.gear + 0.2, P(o, { w: 7 })); }
    return r;
  }


  // ---- the pipeline board (s13, s14): sources -> job queue -> workers -> embedding service -> vector index on the
  // document path (top), and a person asking on the question path (bottom), into the same service.
  const PL = { sx: 80, sy: 290, tx: 360, ty: 310, tw: 500, th: 100, gx: 980, gy: 360, bx: 1220, by: 300, bw: 320, bh: 320, ix: 1730, iy: 380 };
  function pipeline(at, o = {}) {
    const L = PL, d = o.d == null ? 1 : o.d, r = {}, q = (e = {}) => P(o, e), els = [];
    if (at.sources != null) { DRAW.docs(L.sx, L.sy, 90, 110, 3, at.sources, q({ w: 5 })); WB.arrow(230, 360, 345, 360, at.sources + 0.4 * d, 0.3 * d, q({ w: 5, head: 18 })); }
    if (at.queue != null) tube(L.tx, L.ty, L.tw, L.th, at.queue, q({ dur: 0.5 * d }));
    if (at.gear != null) { WB.arrow(875, 360, 915, 360, at.gear, 0.2 * d, q({ w: 5, head: 16 })); r.gear = gear(L.gx, L.gy, 52, at.gear + 0.1, q({ w: 6, dur: 0.4 * d }));
      WB.arrow(1045, 360, 1205, 360, at.gear + 0.3 * d, 0.3 * d, q({ w: 5, head: 18 })); }
    if (at.box != null) WB.rect(L.bx, L.by, L.bw, L.bh, at.box, 0.5 * d, q({ w: 8 }));
    if (at.boxLabel != null) els.push(WB.text('embedding service', L.bx + L.bw / 2, L.by + L.bh + 12, at.boxLabel, { align: 'center', size: 44, dur: o.fast ? 0.3 : undefined }));
    if (at.index != null) { WB.arrow(1555, 460, 1640, 460, at.index, 0.25 * d, q({ w: 5, head: 18 })); DRAW.db(L.ix, L.iy, 150, 130, at.index + 0.1, q({ w: 6 }));
      els.push(WB.text('vector index', L.ix, L.iy + 170, at.index + 0.4 * d, { align: 'center', size: 40, dur: o.fast ? 0.3 : undefined })); }
    if (at.docLabel != null) els.push(WB.text('document path', 610, 140, at.docLabel, { align: 'center', size: 48, dur: o.fast ? 0.3 : undefined }));
    if (at.lid != null) { WB.line(L.bx - 40, L.by - 24, L.bx + L.bw + 40, L.by - 24, at.lid, 0.4 * d, q({ w: 12, color: 'var(--accent)' }));
      els.push(WB.text('ceiling', L.bx + L.bw / 2, L.by - 100, at.lid + 0.2, { align: 'center', size: 48, cls: 'accent', dur: o.fast ? 0.3 : undefined })); }
    r.els = els; return r;
  }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, token, place, hourglass, calendar, coin, bubble, warn,
    gear, spin, tube, qrow, stream, axes, curve, magnifier, pause, sync, envelope, bell, moon, button, card, QB, board, PL, pipeline, mu, P };
})();
