// Project-only drawings for Lesson 10.6 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// fader, shift, dashLine, dashArrow, arc, arcAt, glow, dot, place, track, bubble, clock, spin, warn are copied
// from Lesson 10.2's lib/scene.js; key, lock, door, noEntry, magnifier from Lesson 9.3; padlock, calendar, loop
// from Lesson 9.6.
// Visual threads: the valet key (a key with a round bow and a tag) is the same drawing from s01 to s16; the
// brochure rack of s02 returns as the icon of static hosting (s03, s11-s14, s17-s18). The valet board (s05, s06,
// s10, s15): client laptop bottom left, the service box top middle, storage bottom right (B below).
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
  function dot(parent, r = 12, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const place = (g, x, y, op = 1, s = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${s !== 1 ? ` scale(${s.toFixed(3)})` : ''}`); g.style.opacity = op; };
  // Keyframed placement: keys [[t, x, y, op, s?], ...]; eased between keys; held before the first and after the last.
  function track(g, keys, t, e = 'inOutCubic') {
    let k = keys.findIndex((q) => q[0] > t);
    let v;
    if (k === 0) v = keys[0]; else if (k < 0) v = keys[keys.length - 1];
    else { const a = keys[k - 1], b = keys[k], p = MG.prog(t, a[0], b[0] - a[0], e); v = a.map((x, i) => (i === 0 ? t : (x == null ? 1 : x) + ((b[i] == null ? 1 : b[i]) - (x == null ? 1 : x)) * p)); }
    place(g, v[1], v[2], v[3] == null ? 1 : v[3], v[4] == null ? 1 : v[4]);
  }
  // Point at fraction p along a polyline.
  function along(pts, p) {
    const L = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
    let s = Math.max(0, Math.min(1, p)) * tot;
    for (let i = 0; i < L.length; i++) { if (s <= L[i] || i === L.length - 1) { const f = L[i] ? Math.min(1, s / L[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; } s -= L[i]; }
    return pts[pts.length - 1];
  }
  // A stream of n dots moving along pts while t is in [t0, t1] (bytes passing along). Returns update(t).
  function stream(parent, pts, n, t0, t1, o = {}) {
    const ds = [...Array(n)].map(() => dot(parent, o.r || 10, o.color || 'var(--ink)')), per = o.per || 1.4;
    return (t) => ds.forEach((d, k) => {
      const ph = (t - t0) / per - k / n, p = ph - Math.floor(ph);
      const on = t >= t0 + (k / n) * per && t < t1;
      const [x, y] = along(o.rev ? [...pts].reverse() : pts, p);
      d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', y.toFixed(1));
      d.style.opacity = on ? Math.min(1, Math.min(p, 1 - p) * 8) : 0;
    });
  }

  // ---- small pictures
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
  // A clock whose hand the scene turns: returns the hand group (rotate about cx, cy).
  function clock(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.7, t0 + 0.35, 0.2, { w: 5, parent: g, color: o.color });
    WB.circle(cx, cy, 4, t0 + 0.4, 0.1, P(o, { w: 5 }));
    return g;
  }
  const spin = (g, cx, cy, deg) => g.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);
  function lock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    if (o.open) WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 22 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 22 * s} L${cx + r} ${cy - h / 2 - 34 * s}`, t0, 0.4, P(o));
    else WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); WB.line(cx, cy + 3 * s, cx, cy + 16 * s, t0 + 0.7, 0.1, P(o, { w: 4 }));
  }
  function door(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    WB.circle(x + w * 0.8, y + h * 0.55, Math.max(6, w * 0.05), t0 + 0.45, 0.15, P(o, { w: 5 }));
  }
  function noEntry(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    WB.line(cx - r * 0.62, cy + r * 0.62, cx + r * 0.62, cy - r * 0.62, t0 + 0.3, 0.2, P(o));
  }
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  function calendar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o)); WB.line(x, y + h * 0.26, x + w, y + h * 0.26, t0 + 0.3, 0.15, P(o, { w: 5 }));
    [0.3, 0.7].forEach((f, k) => WB.line(x + w * f, y - 12, x + w * f, y + 12, t0 + 0.35 + k * 0.05, 0.08, P(o, { w: 5 })));
  }
  function loop(cx, cy, r, t0, o = {}) {
    const a0 = Math.PI * 0.85, a1 = Math.PI * 2.25, pts = [...Array(21)].map((_, k) => { const a = a0 + (a1 - a0) * k / 20; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.6), t0, o.dur || 0.4, P(o, { w: o.w || 5 }));
    const [x2, y2] = pts[20], [x1, y1] = pts[18], a = Math.atan2(y2 - y1, x2 - x1), L = 16;
    WB.poly([[x2 - L * Math.cos(a - 0.5), y2 - L * Math.sin(a - 0.5)], [x2, y2], [x2 - L * Math.cos(a + 0.5), y2 - L * Math.sin(a + 0.5)]], t0 + (o.dur || 0.4), 0.12, P(o, { w: o.w || 5, amp: 0.3 }));
  }

  // ---- the valet key: round bow at (x, y), shaft to the right, two teeth, a small tag hanging from the bow.
  // s = scale (1 = about 150 px long). o.tag: false hides the tag. o.d speeds the strokes up.
  function vkey(x, y, s, t0, o = {}) {
    const d = o.d || 1;
    WB.circle(x, y, 24 * s, t0, 0.3 * d, P(o));
    WB.circle(x, y, 8 * s, t0 + 0.2 * d, 0.15 * d, P(o, { w: 4 }));
    WB.line(x + 24 * s, y, x + 130 * s, y, t0 + 0.25 * d, 0.2 * d, P(o));
    WB.poly([[x + 104 * s, y], [x + 104 * s, y + 22 * s], [x + 116 * s, y + 22 * s], [x + 116 * s, y]], t0 + 0.4 * d, 0.12 * d, P(o, { amp: 0.4 }));
    WB.poly([[x + 124 * s, y], [x + 124 * s, y + 16 * s]], t0 + 0.45 * d, 0.08 * d, P(o, { amp: 0.4 }));
    if (o.tag !== false) {
      WB.line(x - 10 * s, y + 22 * s, x - 22 * s, y + 52 * s, t0 + 0.5 * d, 0.1 * d, P(o, { w: 4 }));
      WB.poly([[x - 50 * s, y + 52 * s], [x + 6 * s, y + 52 * s], [x + 6 * s, y + 92 * s], [x - 50 * s, y + 92 * s]], t0 + 0.55 * d, 0.2 * d, P(o, { closed: true, w: 4, amp: 0.6 }));
    }
  }
  // The same key as a plain SVG group (centre near the middle of the shaft) for moving with place/track.
  function keyTok(parent, s = 1, color = 'var(--ink)') {
    const g = document.createElementNS(NS, 'g');
    const add = (tag, at) => { const e = document.createElementNS(NS, tag); Object.entries({ fill: 'none', stroke: color, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...at }).forEach(([k, v]) => e.setAttribute(k, v)); g.appendChild(e); return e; };
    const x = -60 * s, y = 0;
    add('circle', { cx: x, cy: y, r: 24 * s, fill: 'var(--ground)' }); add('circle', { cx: x, cy: y, r: 8 * s, 'stroke-width': 4 });
    add('path', { d: `M${x + 24 * s} ${y} L${x + 130 * s} ${y} M${x + 104 * s} ${y} L${x + 104 * s} ${y + 22 * s} L${x + 116 * s} ${y + 22 * s} L${x + 116 * s} ${y} M${x + 124 * s} ${y} L${x + 124 * s} ${y + 16 * s}` });
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // A file (document) token: page with a folded corner, centre (0,0), w x h; o.label writes a word on it.
  function fileTok(parent, o = {}) {
    const g = document.createElementNS(NS, 'g'), w = o.w || 80, h = o.h || 100, c = o.color || 'var(--ink)', f = Math.min(w, h) * 0.26;
    const add = (tag, at) => { const e = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); g.appendChild(e); return e; };
    add('path', { d: `M${-w / 2} ${-h / 2} L${w / 2 - f} ${-h / 2} L${w / 2} ${-h / 2 + f} L${w / 2} ${h / 2} L${-w / 2} ${h / 2} Z`, fill: 'var(--ground)', stroke: c, 'stroke-width': 5, 'stroke-linejoin': 'round' });
    add('path', { d: `M${w / 2 - f} ${-h / 2} L${w / 2 - f} ${-h / 2 + f} L${w / 2} ${-h / 2 + f}`, fill: 'none', stroke: c, 'stroke-width': 4, 'stroke-linejoin': 'round' });
    if (o.label != null) {
      const tx = add('text', { x: 0, y: o.ly || 12, 'text-anchor': 'middle', fill: c, 'font-size': o.size || 36, 'font-weight': 700 });
      tx.style.fontFamily = 'var(--hand)'; tx.textContent = o.label;
    } else [-h * 0.12, h * 0.06, h * 0.24].forEach((y, k) => add('line', { x1: -w * 0.3, x2: k === 2 ? w * 0.05 : w * 0.3, y1: y, y2: y, stroke: mu, 'stroke-width': 4, 'stroke-linecap': 'round' }));
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // A chain link (a URL): two rounded links, centre (cx, cy), s scale (1 = 110 px wide).
  function link(cx, cy, s, t0, o = {}) {
    const r = 16 * s;
    const loopAt = (x, y, rot) => { const c = Math.cos(rot), sn = Math.sin(rot), R = (dx, dy) => `${(x + dx * c - dy * sn).toFixed(1)} ${(y + dx * sn + dy * c).toFixed(1)}`;
      return `M${R(-22 * s, -r)} L${R(22 * s, -r)} A${r} ${r} 0 0 1 ${R(22 * s, r)} L${R(-22 * s, r)} A${r} ${r} 0 0 1 ${R(-22 * s, -r)}`; };
    WB.path(loopAt(cx - 22 * s, cy + 10 * s, -0.6), t0, 0.35, P(o));
    WB.path(loopAt(cx + 22 * s, cy - 10 * s, -0.6), t0 + 0.3, 0.35, P(o));
  }
  // A signature squiggle from (x, y), w wide.
  function squiggle(x, y, w, t0, o = {}) {
    const pts = [...Array(25)].map((_, k) => [x + (k / 24) * w, y + Math.sin(k * 1.3) * 14 - (k / 24) * 10]);
    WB.path(WB.roughD(pts, 0.6), t0, o.dur || 0.5, P(o, { w: o.w || 5 }));
  }

  // ---- the valet board (s05, s06, s10, s15)
  const B = { lx: 150, ly: 560, lw: 260, lh: 160, sx: 790, sy: 210, sw: 340, sh: 170, dcx: 1620, dy: 560, dw: 250, dh: 150 };
  B.lc = [B.lx + B.lw / 2, B.ly + B.lh / 2]; B.sc = [B.sx + B.sw / 2, B.sy + B.sh / 2]; B.dc = [B.dcx, B.dy + B.dh / 2];
  // Through the service: storage -> service -> laptop (byte path), and the direct line laptop <-> storage.
  B.via = [[B.dcx - 120, B.dy - 30], [B.sx + B.sw + 20, B.sy + B.sh / 2 + 20], [B.sx - 20, B.sy + B.sh / 2 + 20], [B.lx + B.lw + 20, B.ly - 20]];
  B.direct = [[B.dcx - B.dw / 2 - 30, B.dy + 90], [B.lx + B.lw + 40, B.dy + 90]];
  // Draws laptop, service and storage. at: {lap, srv, sto}; o.d speeds strokes; o.F: fader group or none.
  function board(at, o = {}) {
    const d = o.d || 1, G = o.G, q = (e = {}) => P({ w: 6, parent: G && G.g }, e), T = (s, x, y, t0, oo) => (G ? G.text(s, x, y, t0, oo) : WB.text(s, x, y, t0, oo));
    const out = {};
    if (at.lap != null) {
      WB.rect(B.lx, B.ly, B.lw, B.lh, at.lap, 0.5 * d, q({ w: 7 }));
      WB.poly([[B.lx, B.ly + B.lh], [B.lx - 30, B.ly + B.lh + 30], [B.lx + B.lw + 30, B.ly + B.lh + 30], [B.lx + B.lw, B.ly + B.lh]], at.lap + 0.4 * d, 0.3 * d, q({ w: 7, amp: 1 }));
      WB.line(B.lx + 10, B.ly + 34, B.lx + B.lw - 10, B.ly + 34, at.lap + 0.6 * d, 0.2 * d, q({ w: 4, color: mu }));
      out.lap = T(o.lapLabel || 'browser', B.lc[0], B.ly + B.lh + 44, at.lap + 0.5 * d, { align: 'center', size: 44 });
    }
    if (at.srv != null) {
      DRAW.server(B.sx, B.sy, B.sw, B.sh, at.srv, q({ w: 7 }));
      out.srv = T(o.srvLabel || 'service', B.sc[0], B.sy - 64, at.srv + 0.3 * d, { align: 'center', size: 48 });
    }
    if (at.sto != null) {
      DRAW.db(B.dcx, B.dy, B.dw, B.dh, at.sto, q({ w: 7 }));
      out.sto = T(o.stoLabel || 'storage', B.dcx, B.dy + B.dh + 50, at.sto + 0.5 * d, { align: 'center', size: 48 });
    }
    return out;
  }

  // ---- the brochure rack: frame with two shelves, brochures leaning on each. (x, y) top-left, w x h.
  function rack(x, y, w, h, t0, o = {}) {
    const d = o.d || 1;
    WB.line(x, y, x, y + h, t0, 0.25 * d, P(o, { w: 7 })); WB.line(x + w, y, x + w, y + h, t0 + 0.1 * d, 0.25 * d, P(o, { w: 7 }));
    const sh = [y + h * 0.45, y + h * 0.9];
    sh.forEach((yy, k) => WB.line(x - 10, yy, x + w + 10, yy, t0 + (0.3 + k * 0.1) * d, 0.2 * d, P(o, { w: 7 })));
    const n = o.n || 3, bw = (w - 30) / n - 12;
    sh.forEach((yy, r) => { for (let k = 0; k < n; k++) { const bx = x + 20 + k * (bw + 12), bh = h * 0.32;
      WB.poly([[bx, yy], [bx + 10, yy - bh], [bx + bw + 10, yy - bh], [bx + bw, yy]], t0 + (0.5 + (r * n + k) * 0.08) * d, 0.2 * d, P(o, { closed: true, w: 5, amp: 0.6 }));
      WB.line(bx + 18, yy - bh * 0.6, bx + bw - 4, yy - bh * 0.6, t0 + (0.6 + (r * n + k) * 0.08) * d, 0.1 * d, P(o, { w: 4, color: mu })); } });
  }
  // A browser window: frame, top bar with three dots. Returns inner {x, y, w, h}.
  function win(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 6 }));
    WB.line(x, y + 44, x + w, y + 44, t0 + 0.4, 0.2, P(o, { w: 5 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 24 + k * 26, y + 22, 7, t0 + 0.5 + k * 0.05, 0.1, P(o, { w: 4 })));
    return { x: x + 10, y: y + 54, w: w - 20, h: h - 64 };
  }
  // The static files of a web app, as small icons centred at (cx, cy), s scale (1 = about 110 px):
  // 0 page skeleton, 1 code, 2 styles (brush), 3 icon (star), 4 font ("Aa"). Returns the HTML label when one is made.
  function fileIcon(i, cx, cy, s, t0, o = {}) {
    const q = P(o, { w: o.w || 5 }), w = 90 * s, h = 110 * s, x = cx - w / 2, y = cy - h / 2;
    if (i === 0) { WB.rect(x, y, w, h, t0, 0.35, q); WB.rect(x + 10 * s, y + 10 * s, w - 20 * s, 22 * s, t0 + 0.25, 0.15, P(q, { w: 4 }));
      WB.rect(x + 10 * s, y + 42 * s, 26 * s, 56 * s, t0 + 0.35, 0.15, P(q, { w: 4 })); WB.rect(x + 44 * s, y + 42 * s, 36 * s, 56 * s, t0 + 0.45, 0.15, P(q, { w: 4 })); return null; }
    if (i === 1) { WB.poly([[cx - 18 * s, cy - 34 * s], [cx - 44 * s, cy], [cx - 18 * s, cy + 34 * s]], t0, 0.25, P(q, { w: 7, amp: 0.4 }));
      WB.poly([[cx + 18 * s, cy - 34 * s], [cx + 44 * s, cy], [cx + 18 * s, cy + 34 * s]], t0 + 0.2, 0.25, P(q, { w: 7, amp: 0.4 }));
      WB.line(cx + 8 * s, cy - 40 * s, cx - 8 * s, cy + 40 * s, t0 + 0.4, 0.15, P(q, { w: 6 })); return null; }
    if (i === 2) { WB.line(cx + 34 * s, cy - 46 * s, cx - 6 * s, cy + 8 * s, t0, 0.25, P(q, { w: 8 }));
      WB.path(`M${cx - 6 * s} ${cy + 4 * s} Q${cx - 34 * s} ${cy + 6 * s} ${cx - 30 * s} ${cy + 40 * s} Q${cx - 8 * s} ${cy + 40 * s} ${cx + 2 * s} ${cy + 14 * s} Z`, t0 + 0.2, 0.3, q);
      return null; }
    if (i === 3) { const pts = [...Array(11)].map((_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, r = (k % 2 ? 20 : 46) * s; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
      WB.poly(pts, t0, 0.45, P(q, { amp: 0.6 })); return null; }
    return WB.text('Aa', cx, cy - 46 * s, t0, { align: 'center', size: Math.max(40, Math.round(70 * s)), dur: 0.3, color: o.color });
  }
  // The content delivery network: a cloud with three small edge nodes on its rim. Returns node positions.
  function cdn(cx, cy, r, t0, o = {}) {
    DRAW.cloud(cx, cy, t0, P(o, { r, w: o.w || 6 }));
    const N = [[-40, 28], [10, 28], [45, -4]].map(([dx, dy]) => [cx + dx * r, cy + dy * r]);
    N.forEach(([x, y], k) => WB.circle(x, y, 9 * Math.max(1, r / 2), t0 + 0.4 + k * 0.1, 0.15, P(o, { w: 5 })));
    return N;
  }
  // A small check box (permission check): square with a tick drawn at tTick.
  function check(x, y, s, t0, tTick, o = {}) {
    WB.rect(x, y, 60 * s, 60 * s, t0, 0.3, P(o));
    if (tTick != null) WB.poly([[x + 12 * s, y + 30 * s], [x + 26 * s, y + 46 * s], [x + 50 * s, y + 12 * s]], tTick, 0.25, P(o, { w: 7, amp: 0.4 }));
  }

  window.SC = { fader, shift, dashLine, dashArrow, arc, arcAt, glow, dot, place, track, along, stream, bubble, warn, clock, spin, lock, door, noEntry,
    magnifier, calendar, loop, vkey, keyTok, fileTok, link, squiggle, B, board, rack, win, fileIcon, cdn, check, mu, P };
})();
