// Project-only drawings for Lesson 4.1 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the world board (three continents, the origin on the left one, edge servers on each: s01-s04,
// s17), the pull/push board (origin on the left, an edge server in the middle, people on the right: s05-s09, s12),
// the chat app window and the file icons (s01, s02, s10, s15, s16), the hourglass for the time to live (s06, s14, s15).
// Some helpers are copied from Lessons 3.4 (fader, dashes, glow, dot) and 1.6 (hourglass).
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

  // ---- the world: smooth closed blobs (continents) and ocean waves
  function smooth(pts) {
    const n = pts.length; let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }
  function blob(cx, cy, rx, ry, ph, t0, dur, o = {}) {
    const pts = [...Array(18)].map((_, k) => { const a = (k / 18) * Math.PI * 2;
      const r = 1 + 0.12 * Math.sin(2 * a + ph) + 0.09 * Math.sin(3 * a + ph * 2.3) + 0.06 * Math.sin(5 * a + ph * 0.7);
      return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
    return WB.path(smooth(pts), t0, dur, P(o, { w: o.w || 6 }));
  }
  function waves(cx, cy, t0, o = {}) {
    [0, 1].forEach((k) => { const y = cy + k * 34, x = cx - 50 + k * 14;
      WB.path(`M${x} ${y} q15 -14 30 0 t30 0 t30 0`, t0 + k * 0.15, 0.3, P(o, { w: o.w || 4, color: o.color || mu })); });
  }
  // World layout: continent centres, ocean marks, a city spot on each.
  const WORLD = { c: [[320, 520], [960, 500], [1600, 520]], rx: [230, 215, 230], ry: [240, 250, 235], ph: [1.2, 3.3, 4.6],
    sea: [[648, 440], [1272, 610]] };
  function world(t0, o = {}) {
    WORLD.c.forEach(([cx, cy], k) => blob(cx, cy, WORLD.rx[k], WORLD.ry[k], WORLD.ph[k], t0 + k * (o.step == null ? 0.25 : o.step), o.dur || 0.8,
      P(o, { w: o.w || 5, color: o.color || mu })));
    WORLD.sea.forEach(([x, y], k) => waves(x, y, t0 + 0.4 + k * 0.2, { parent: o.parent }));
  }

  // ---- small pictures
  // An office building: base centre (cx, y), width w.
  function office(cx, y, w, t0, o = {}) {
    const h = w * 1.25, x = cx - w / 2;
    WB.rect(x, y - h, w, h, t0, 0.45, P(o));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++)
      WB.rect(x + w * (0.2 + c * 0.38), y - h + h * (0.12 + r * 0.24), w * 0.22, h * 0.13, t0 + 0.35 + (r * 2 + c) * 0.04, 0.12, P(o, { w: 3, amp: 0.4 }));
    WB.rect(cx - w * 0.12, y - h * 0.2, w * 0.24, h * 0.2, t0 + 0.6, 0.15, P(o, { w: 3, amp: 0.4 }));
  }
  // The chat app: a window with a title bar and two message bubbles. o.q draws a "?" in the first bubble (returns it).
  function chatWin(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    WB.line(x, y + h * 0.2, x + w, y + h * 0.2, t0 + 0.35, 0.2, P(o, { w: 4 }));
    [0, 1, 2].forEach((k) => WB.circle(x + w * (0.1 + k * 0.08), y + h * 0.1, Math.max(3, w * 0.018), t0 + 0.4 + k * 0.04, 0.1, P(o, { w: 3 })));
    WB.rect(x + w * 0.1, y + h * 0.32, w * 0.5, h * 0.2, t0 + 0.5, 0.25, P(o, { w: 4, amp: 0.6 }));
    WB.rect(x + w * 0.4, y + h * 0.64, w * 0.5, h * 0.2, t0 + 0.6, 0.25, P(o, { w: 4, amp: 0.6 }));
  }
  // A file icon of a kind: 'page' | 'script' | 'style' | 'logo' | 'font' | 'doc'. Page-shaped, w x h at (x, y).
  // Returns an array of HTML elements it wrote (for faders).
  function file(kind, x, y, w, h, t0, o = {}) {
    const els = [];
    DRAW.doc(x, y, w, h, t0, P(o, { w: o.w || 5, lines: kind === 'page' || kind === 'doc' ? 3 : 0 }));
    const cx = x + w / 2, cy = y + h * 0.58, q = P(o, { w: 4 });
    if (kind === 'script') { const s = w * 0.2;
      WB.poly([[cx - s * 0.4, cy - s], [cx - s * 1.3, cy], [cx - s * 0.4, cy + s]], t0 + 0.5, 0.2, { ...q, amp: 0.3 });
      WB.poly([[cx + s * 0.4, cy - s], [cx + s * 1.3, cy], [cx + s * 0.4, cy + s]], t0 + 0.6, 0.2, { ...q, amp: 0.3 }); }
    if (kind === 'style') { const s = w * 0.22;
      WB.path(`M${cx - s * 1.4} ${cy + s * 0.6} C${cx - s * 0.6} ${cy - s * 1.2} ${cx + s * 0.2} ${cy + s * 1.4} ${cx + s * 1.4} ${cy - s * 0.6}`, t0 + 0.5, 0.3, q);
      WB.circle(cx - s * 0.2, cy - s * 0.9, s * 0.35, t0 + 0.7, 0.15, { ...q, w: 3 }); }
    if (kind === 'logo') { const s = w * 0.26;
      WB.poly([...Array(10)].map((_, k) => { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? s * 0.45 : s;
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }), t0 + 0.5, 0.35, { ...q, closed: true, amp: 0.3 }); }
    if (kind === 'font') els.push(WB.text('Aa', cx, cy - w * 0.3, t0 + 0.5, { align: 'center', size: Math.max(34, Math.round(w * 0.42)) }));
    return els;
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
  // A filter funnel, top centre (cx, y), width w.
  function funnel(cx, y, w, t0, o = {}) {
    WB.poly([[cx - w / 2, y], [cx + w / 2, y], [cx + w * 0.1, y + w * 0.55], [cx + w * 0.1, y + w * 0.9], [cx - w * 0.1, y + w * 0.9], [cx - w * 0.1, y + w * 0.55]],
      t0, 0.5, P(o, { closed: true, amp: 0.8 }));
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

  // ---- the pull/push board: origin on the left, the edge in the middle, people on the right.
  const PP = { ox: 150, oy: 420, ow: 240, oh: 170, ex: 830, ey: 420, ew: 240, eh: 170, shelf: [790, 690, 320, 120], px: 1580, py: 740 };
  // Draws the origin (with its file stack) and the edge (with an empty shelf below). Returns the label elements.
  function ppBoard(at, o = {}) {
    const B = PP, els = [], q = (e = {}) => P(o, e);
    srv(B.ox, B.oy, null, at.origin, q({ sw: B.ow, sh: B.oh, w: 7 }));
    els.push(WB.text('origin', B.ox + B.ow / 2, B.oy + B.oh + 10, at.origin + 0.3, { align: 'center', size: 46 }));
    DRAW.docs(B.ox + 40, B.oy - 150, 70, 88, 3, at.origin + 0.3, q({ w: 4 }));
    srv(B.ex, B.ey, null, at.edge, q({ sw: B.ew, sh: B.eh, w: 7 }));
    els.push(WB.text('edge', B.ex + B.ew / 2, B.ey - 74, at.edge + 0.3, { align: 'center', size: 46 }));
    if (at.shelf != null) { const [x, y, w, h] = B.shelf; dashRect(x, y, w, h, at.shelf, 0.6, q({ w: 4, color: mu })); }
    return els;
  }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, token, place, person, srv, smooth, blob, waves, world, WORLD,
    office, chatWin, file, hourglass, padlock, funnel, calendar, coin, bubble, warn, PP, ppBoard, mu, P };
})();
