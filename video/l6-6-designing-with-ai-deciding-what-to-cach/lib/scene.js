// Project-only drawings for Lesson 6.6 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the assistant (a small robot head, s01-s05, s12, s21), the reply's row cards (one row of the
// caching plan at the top of the board: s05-s11, s22), the key icon and the padlock (permission scope), and the
// checklist clipboard on the left (s12-s20, one new line per scene, cut transitions).
// fader, shift, dashes, arc, glow, dot, token, place, padlock, hourglass, bubble, warn, coin, funnel are copied
// from Lesson 4.1's lib/scene.js (from 3.4 and 1.6).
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
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  // A small moving document (filled page). o.lock adds a tiny padlock mark; o.bad a cross. Returns the group.
  function token(parent, s = 1, color = 'var(--ink)', o = {}) {
    const g = document.createElementNS(NS, 'g'), p = document.createElementNS(NS, 'path');
    p.setAttribute('d', `M${-16 * s} ${-20 * s} L${8 * s} ${-20 * s} L${16 * s} ${-12 * s} L${16 * s} ${20 * s} L${-16 * s} ${20 * s} Z`);
    p.setAttribute('fill', 'var(--ground)'); p.setAttribute('stroke', color); p.setAttribute('stroke-width', 4); p.setAttribute('stroke-linejoin', 'round');
    g.appendChild(p);
    const ln = (x1, y1, x2, y2, c, w) => { const l = document.createElementNS(NS, 'line');
      Object.entries({ x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }).forEach(([k, v]) => l.setAttribute(k, v)); g.appendChild(l); };
    if (o.lock) { const r = document.createElementNS(NS, 'rect');
      Object.entries({ x: -8 * s, y: -2 * s, width: 16 * s, height: 12 * s, fill: 'var(--tint)', stroke: color, 'stroke-width': 3 }).forEach(([k, v]) => r.setAttribute(k, v)); g.appendChild(r);
      const a = document.createElementNS(NS, 'path'); a.setAttribute('d', `M${-5 * s} ${-2 * s} L${-5 * s} ${-7 * s} A${5 * s} ${5 * s} 0 0 1 ${5 * s} ${-7 * s} L${5 * s} ${-2 * s}`);
      a.setAttribute('fill', 'none'); a.setAttribute('stroke', color); a.setAttribute('stroke-width', 3); g.appendChild(a); }
    else [-6, 4].forEach((y) => ln(-9 * s, y * s, 9 * s, y * s, mu, 3));
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  const place = (g, x, y, op = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); g.style.opacity = op; };
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });

  // ---- small pictures
  // The assistant: a robot head centred at (cx, cy), s scale (1 = 120 px wide), antenna and two eyes.
  function bot(cx, cy, s, t0, o = {}) {
    const w = 120 * s, h = 96 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.45, P(o, { amp: 1 }));
    WB.line(cx, cy - h / 2, cx, cy - h / 2 - 26 * s, t0 + 0.35, 0.15, P(o, { w: 5 }));
    WB.circle(cx, cy - h / 2 - 34 * s, 8 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    [-1, 1].forEach((k) => WB.circle(cx + k * 26 * s, cy - 8 * s, 9 * s, t0 + 0.5, 0.15, P(o, { w: 5 })));
    WB.path(`M${cx - 24 * s} ${cy + 22 * s} Q${cx} ${cy + 36 * s} ${cx + 24 * s} ${cy + 22 * s}`, t0 + 0.6, 0.2, P(o, { w: 5 }));
  }
  // A key: round bow at (x, y) radius r, shaft to the right, two teeth. Length L.
  function keyIcon(x, y, r, t0, o = {}) {
    const L = o.L || r * 4;
    WB.circle(x, y, r, t0, 0.35, P(o));
    WB.circle(x, y, r * 0.35, t0 + 0.25, 0.15, P(o, { w: 4 }));
    WB.line(x + r, y, x + r + L, y, t0 + 0.3, 0.25, P(o));
    WB.poly([[x + r + L * 0.62, y], [x + r + L * 0.62, y + r * 0.7]], t0 + 0.5, 0.1, P(o));
    WB.poly([[x + r + L * 0.88, y], [x + r + L * 0.88, y + r * 0.9]], t0 + 0.55, 0.1, P(o));
  }
  // A fingerprint: nested arcs centred at (cx, cy), radius r. o.var changes the pattern (another chunk).
  function fingerprint(cx, cy, r, t0, o = {}) {
    const n = 4, v = o.var || 0;
    for (let k = 0; k < n; k++) { const rr = r * (0.25 + 0.75 * k / (n - 1)), g = 0.35 + 0.25 * ((k + v * 2) % 3) / 2;
      const a0 = Math.PI * (0.5 + g * 0.5 + 0.3 * v), a1 = a0 + Math.PI * (2 - g);
      const pts = [...Array(25)].map((_, i) => { const a = a0 + (a1 - a0) * i / 24; return [cx + rr * 0.78 * Math.cos(a), cy + rr * Math.sin(a)]; });
      WB.path(WB.roughD(pts, 0.5), t0 + k * 0.1, 0.3, P(o, { w: o.w || 5 })); }
  }
  // A padlock centred at (cx, cy), s scale (1 = 80 px wide). o.open lifts the shackle off one side.
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    if (o.open) WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 22 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 22 * s} L${cx + r} ${cy - h / 2 - 34 * s}`, t0, 0.4, P(o));
    else WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); WB.line(cx, cy + 3 * s, cx, cy + 16 * s, t0 + 0.7, 0.1, P(o, { w: 4 }));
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
  // A speech bubble with a tail at the lower left (o.right: lower right; o.left: tail on the left side).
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
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    return WB.text('$', cx, cy - r * 0.78, t0 + 0.25, { align: 'center', size: Math.max(34, Math.round(r * 1.2)), dur: 0.15, color: o.color });
  }
  function funnel(cx, y, w, t0, o = {}) {
    WB.poly([[cx - w / 2, y], [cx + w / 2, y], [cx + w * 0.1, y + w * 0.55], [cx + w * 0.1, y + w * 0.9], [cx - w * 0.1, y + w * 0.9], [cx - w * 0.1, y + w * 0.55]],
      t0, 0.5, P(o, { closed: true, amp: 0.8 }));
  }
  // A pencil, tip at (x, y), pointing down-left, length L.
  function pencil(x, y, L, t0, o = {}) {
    const a = -Math.PI / 4, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, w = L * 0.12;
    const p = (s, k) => [x + ux * s + nx * k, y + uy * s + ny * k];
    WB.poly([p(0, 0), p(L * 0.18, w), p(L, w), p(L, -w), p(L * 0.18, -w), p(0, 0)], t0, 0.45, P(o, { amp: 0.5, w: o.w || 5 }));
    WB.line(...p(L * 0.18, w), ...p(L * 0.18, -w), t0 + 0.4, 0.1, P(o, { w: 4 }));
  }
  // A magnifier: lens (x, y) radius r, handle down-right.
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  // A cache: a box with three slots (a shelf). Returns slot centres.
  function cacheBox(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o, { w: o.w || 7 }));
    const n = o.n || 3, out = [];
    for (let k = 1; k < n; k++) WB.line(x + 8, y + (h * k) / n, x + w - 8, y + (h * k) / n, t0 + 0.35 + k * 0.08, 0.2, P(o, { w: 4, color: mu }));
    for (let k = 0; k < n; k++) out.push([x + w / 2, y + (h * (k + 0.5)) / n]);
    return out;
  }
  // Speed lines to the left of (x, y).
  function speed(x, y, t0, o = {}) {
    [0, 1, 2].forEach((k) => WB.line(x - 90 + k * 14, y - 26 + k * 26, x - 20, y - 26 + k * 26, t0 + k * 0.08, 0.15, P(o, { w: 5 })));
  }
  // An HTML-free plain table frame: x, y, column widths, row height, n rows (header row included). Returns cell fn.
  function grid(x, y, cols, rh, rows, t0, o = {}) {
    const W = cols.reduce((a, b) => a + b, 0), H = rh * rows;
    WB.rect(x, y, W, H, t0, 0.6, P(o, { w: o.w || 6 }));
    for (let r = 1; r < rows; r++) WB.line(x, y + r * rh, x + W, y + r * rh, t0 + 0.4 + r * 0.06, 0.25, P(o, { w: r === 1 && o.head ? 5 : 4, color: r === 1 && o.head ? 'var(--ink)' : mu }));
    let cx = x; cols.slice(0, -1).forEach((c, k) => { cx += c; WB.line(cx, y, cx, y + H, t0 + 0.5 + k * 0.06, 0.25, P(o, { w: 4, color: mu })); });
    return (c, r) => { let xx = x; for (let k = 0; k < c; k++) xx += cols[k]; return { x: xx, y: y + r * rh, w: cols[c], h: rh, cx: xx + cols[c] / 2, cy: y + r * rh + rh / 2 }; };
  }
  // Muted scribble lines inside a cell (placeholder content).
  function scribble(x, y, w, t0, o = {}) {
    WB.path(WB.roughD([...Array(9)].map((_, k) => [x + (w * k) / 8, y + (k % 2 ? -7 : 7)]), 0.8), t0, 0.35, P(o, { w: 4, color: mu }));
  }

  // ---- the reply's row card: one row of the caching plan, a strip at the top of the board.
  // cols: [{w, head}], y top. Returns cell centres [{x, cx, w}]. Headers are muted 34 px above the strip.
  const ROW = { x: 80, y: 130, h: 110 };
  function rowCard(cols, t0, o = {}) {
    const G = o.G, x0 = o.x || ROW.x, y = o.y || ROW.y, h = o.h || ROW.h, W = cols.reduce((a, c) => a + c.w, 0);
    const q = (e = {}) => (G ? G.o(e) : P(o, e));
    WB.rect(x0, y, W, h, t0, 0.5, q({ w: 6 }));
    let x = x0; const out = [];
    cols.forEach((c, k) => { if (k) WB.line(x, y + 4, x, y + h - 4, t0 + 0.35 + k * 0.06, 0.2, q({ w: 4, color: mu }));
      out.push({ x, cx: x + c.w / 2, w: c.w, y, h, cy: y + h / 2 });
      if (c.head && o.heads !== false) { const el = WB.text(c.head, x + 14, y - 50, t0 + 0.2 + k * 0.1, { size: 34, color: mu }); if (G) G.k(el); }
      x += c.w; });
    return out;
  }
  // Text centred vertically in a row-card cell (left aligned with padding unless o.center).
  function cellText(c, str, t0, o = {}) {
    const size = o.size || 42, el = WB.text(str, o.center ? c.cx : c.x + 22, c.cy - size * 0.62, t0, { size, align: o.center ? 'center' : undefined, color: o.color, cls: o.cls, cps: o.cps });
    if (o.G) o.G.k(el); return el;
  }

  // ---- the checklist clipboard (s12-s20): left side of the board, eight lines.
  const CL = { x: 90, y: 110, w: 680, h: 760, rows: 8, y0: 222, dy: 80, bx: 130 };
  const CL_LABELS = ['every key', 'freshness', 'permissions at once', 'pattern fits', 'hit rate', 'miss, cache down', 'refresh cost', 'earns its place'];
  // Draws the clipboard by t0 (fast when o.quick), with `done` labels already written. Returns row centres y.
  function clipboard(t0, done, o = {}) {
    const q = o.quick ? 0.4 : 1, c = CL;
    WB.rect(c.x, c.y, c.w, c.h, t0, 0.6 * q, { w: 7 });
    WB.rect(c.x + c.w / 2 - 90, c.y - 26, 180, 52, t0 + 0.3 * q, 0.3 * q, { w: 6 });
    const ys = [];
    for (let k = 0; k < c.rows; k++) { const y = c.y0 + k * c.dy; ys.push(y);
      WB.rect(c.bx, y - 22, 44, 44, t0 + (0.4 + k * 0.08) * q, 0.2 * q, { w: 5, amp: 0.6 });
      if (k < done) { WB.text(CL_LABELS[k], c.bx + 72, y - 25, t0 + 0.2 * q, { size: 40, color: mu, dur: 0.25 });
        DRAW.tick(c.bx + 2, y - 2, t0 + (0.5 + k * 0.05) * q, { w: 6, color: mu }); }
      else if (k !== o.skip) WB.line(c.bx + 72, y, c.bx + 72 + (k % 2 ? 300 : 380), y, t0 + (0.45 + k * 0.08) * q, 0.25 * q, { w: 4, color: mu, amp: 0.8 }); }
    return ys;
  }
  // The current line: a tint behind the row, then its label (ink) and a tick when answered.
  function clipLine(k, t0, tTick, o = {}) {
    const c = CL, y = c.y0 + k * c.dy;
    const hl = WB.fill(c.x + 14, y - 36, c.w - 28, 72, t0 - 0.3, 0.4, 'var(--tint)', { opacity: 0.3 });
    const lab = WB.text(CL_LABELS[k], c.bx + 72, y - 25, t0, { size: 40 });
    if (tTick != null) DRAW.tick(c.bx + 2, y - 2, tTick, { w: 7 });
    return { hl, lab };
  }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, token, place, person, bot, keyIcon, fingerprint, padlock,
    hourglass, bubble, warn, coin, funnel, pencil, magnifier, cacheBox, speed, grid, scribble, ROW, rowCard, cellText, CL, CL_LABELS, clipboard, clipLine, mu, P };
})();
