// Project-only drawings for Lesson 7.5 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the queue -> worker (gear) -> index board (s04-s07, s15, s18), envelopes for messages, chunk
// tokens for passages, the crash bolt, and the four tool icons (key, upsert slot, fingerprint, done card) that
// first appear in s08 and come back as the badge of s09-s12 and in s15.
// fader, shift, dashes, arc, glow, dot, place, person, srv, coin, bubble are copied from Lesson 4.1's scene.js.
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mk = (tag, attrs, parent) => { const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v)); if (parent) parent.appendChild(el); return el; };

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
    const el = mk('rect', { x, y, width: w, height: h, rx, fill: 'var(--tint)' });
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = mk('circle', { r, fill: color }); el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const place = (g, x, y, op = 1, sc = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${sc !== 1 ? ` scale(${sc.toFixed(3)})` : ''}`); g.style.opacity = op; };
  // Moves a token from a to b over [t0, t0+dur] (bend: arc), visible from t0 to tEnd (fade 0.25 s). Returns progress.
  function fly(g, t, t0, dur, a, b, o = {}) {
    const p = MG.prog(t, t0, dur, o.ease || 'inOutCubic'), [x, y] = arcAt(a[0], a[1], b[0], b[1], o.bend || 0, p);
    const tEnd = o.tEnd == null ? Infinity : o.tEnd;
    const op = t < t0 - 0.01 ? 0 : 1 - MG.prog(t, tEnd, 0.25);
    place(g, x, y, op * (o.op == null ? 1 : o.op), o.sc || 1); return p;
  }

  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  function srv(x, y, label, t0, o = {}) {
    const w = o.sw || 170, h = o.sh || 120;
    DRAW.server(x, y, w, h, t0, P(o));
    if (label) return WB.text(label, x + w / 2, y + h + 10, t0 + 0.4, { align: 'center', size: o.size || 40, color: o.lc, cls: o.cls });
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

  // ---- lesson pictures
  // A lightning bolt (crash), centred at (cx, cy), s scale (1 = 70 x 120).
  function bolt(cx, cy, s, t0, o = {}) {
    const p = [[12, -60], [-26, 6], [4, 6], [-12, 60], [30, -12], [0, -12], [12, -60]].map(([x, y]) => [cx + x * s, cy + y * s]);
    return WB.poly(p, t0, o.dur || 0.35, P(o, { amp: 0.6, w: o.w || 6 }));
  }
  // A gear (the worker), centred at (cx, cy), radius r. Put it in o.parent to rotate it.
  function gear(cx, cy, r, t0, o = {}) {
    const n = o.teeth || 8, pts = [];
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, d = Math.PI / n;
      [[a - d * 0.95, 0.78], [a - d * 0.5, 1], [a + d * 0.5, 1], [a + d * 0.95, 0.78]].forEach(([b, f]) => pts.push([cx + Math.cos(b) * r * f, cy + Math.sin(b) * r * f])); }
    WB.poly(pts, t0, o.dur || 0.6, P(o, { closed: true, amp: 0.5 }));
    WB.circle(cx, cy, r * 0.3, t0 + 0.4, 0.25, P(o, { w: Math.max(4, (o.w || 6) - 1), amp: 1 }));
  }
  // The queue: an open pipe with n slots, x..x+w, centre line y. Returns the slot centres (front = last).
  function queue(x, y, w, h, n, t0, o = {}) {
    WB.line(x, y - h / 2, x + w, y - h / 2, t0, 0.4, P(o)); WB.line(x, y + h / 2, x + w, y + h / 2, t0 + 0.1, 0.4, P(o));
    const cs = []; for (let k = 0; k < n; k++) cs.push([x + (w * (k + 0.5)) / n, y]);
    for (let k = 1; k < n; k++) WB.line(x + (w * k) / n, y - h / 2 + 10, x + (w * k) / n, y + h / 2 - 10, t0 + 0.35 + k * 0.05, 0.12, P(o, { w: 4, color: mu }));
    return cs;
  }
  // An envelope (message) token, w = 64 * s, placed with place()/fly(). Returns the group.
  function env(parent, s = 1, o = {}) {
    const g = mk('g', {}), w = 64 * s, h = 44 * s;
    mk('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 4, fill: o.fill || 'var(--ground)', stroke: o.color || 'var(--ink)', 'stroke-width': o.w || 4, 'stroke-linejoin': 'round' }, g);
    mk('path', { d: `M${-w / 2} ${-h / 2} L0 ${h * 0.12} L${w / 2} ${-h / 2}`, fill: 'none', stroke: o.color || 'var(--ink)', 'stroke-width': o.w || 4, 'stroke-linejoin': 'round' }, g);
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // An envelope with a name tag (SVG text above its right corner). Returns the group.
  function envTag(parent, s, label, o = {}) {
    const g = env(parent, s, o), w = 64 * s, h = 44 * s;
    const tg = mk('rect', { x: w * 0.2, y: -h / 2 - 40, width: 52, height: 44, rx: 8, fill: 'var(--ground)', stroke: 'var(--ink)', 'stroke-width': 4 }, g);
    const tx = mk('text', { x: w * 0.2 + 26, y: -h / 2 - 6, 'text-anchor': 'middle', fill: o.tc || 'var(--ink)' }, g);
    tx.style.font = '700 36px var(--hand)'; tx.textContent = label; return g;
  }
  // A drawn envelope (static), top-left (x, y).
  function envD(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o)); WB.poly([[x, y], [x + w / 2, y + h * 0.56], [x + w, y]], t0 + 0.3, 0.2, P(o, { amp: 0.4 }));
  }
  // A chunk token (a passage): rounded card with two text lines, 70 x 46 at s = 1. o.mark draws a small shape
  // (circle | tri | square) to tell passages apart. Returns the group.
  function chunk(parent, s = 1, o = {}) {
    const g = mk('g', {}), w = 70 * s, h = 46 * s;
    mk('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 8, fill: o.fill || 'var(--ground)', stroke: o.color || 'var(--ink)', 'stroke-width': o.w || 4 }, g);
    const x0 = o.mark ? -w * 0.1 : -w * 0.32;
    [-0.14, 0.18].forEach((f, k) => mk('line', { x1: x0, x2: w * (k ? 0.18 : 0.34), y1: h * f, y2: h * f, stroke: mu, 'stroke-width': 3, 'stroke-linecap': 'round' }, g));
    if (o.mark) { const cx = -w * 0.3, r = h * 0.2, st = { fill: 'none', stroke: o.mcolor || 'var(--ink)', 'stroke-width': 3.5 };
      if (o.mark === 'circle') mk('circle', { cx, cy: 0, r, ...st }, g);
      if (o.mark === 'tri') mk('path', { d: `M${cx} ${-r * 1.1} L${cx + r * 1.1} ${r * 0.9} L${cx - r * 1.1} ${r * 0.9} Z`, ...st }, g);
      if (o.mark === 'square') mk('rect', { x: cx - r, y: -r, width: r * 2, height: r * 2, ...st }, g);
      if (o.mark === 'diamond') mk('path', { d: `M${cx} ${-r * 1.2} L${cx + r * 1.2} 0 L${cx} ${r * 1.2} L${cx - r * 1.2} 0 Z`, ...st }, g); }
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // A key (idempotency keys): bow centred at (cx, cy), s scale (1 = 150 wide).
  function key(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 26 * s, t0, 0.3, P(o, { amp: 1 }));
    WB.line(cx + 26 * s, cy, cx + 120 * s, cy, t0 + 0.25, 0.25, P(o));
    WB.poly([[cx + 96 * s, cy], [cx + 96 * s, cy + 22 * s]], t0 + 0.45, 0.1, P(o, { amp: 0.3 }));
    WB.poly([[cx + 116 * s, cy], [cx + 116 * s, cy + 28 * s]], t0 + 0.5, 0.1, P(o, { amp: 0.3 }));
  }
  // The upsert icon: a slot (box) with an arrow coming down into it and a circular "replace" arrow. Centre (cx, cy).
  function upsertIcon(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 60 * s, cy - 10 * s, 120 * s, 60 * s, t0, 0.35, P(o));
    WB.rect(cx - 36 * s, cy + 4 * s, 72 * s, 32 * s, t0 + 0.3, 0.2, P(o, { w: 4, amp: 0.4, color: mu }));
    WB.arrow(cx, cy - 70 * s, cx, cy - 18 * s, t0 + 0.45, 0.2, P(o, { w: 5, head: 16 * s }));
  }
  // A fingerprint (hash): nested arches centred at (cx, cy), r outer radius. v changes the pattern.
  function fingerprint(cx, cy, r, t0, o = {}) {
    const v = o.v || 0, n = 4;
    if (v) { // a whorl: nested open loops, clearly not the arches of the default print
      for (let k = 0; k < n; k++) { const rr = r * (1 - k * 0.22);
        const pts = [...Array(17)].map((_, i) => { const a = Math.PI * (0.65 + (1.6 * i) / 16) + k * 0.5; return [cx + Math.cos(a) * rr * 0.9, cy + Math.sin(a) * rr * 1.1]; });
        WB.path(WB.roughD(pts, 0.6), t0 + k * 0.12, 0.35, P(o, { w: o.w || 5 })); }
      return; }
    for (let k = 0; k < n; k++) { const rr = r * (1 - k * 0.22), sk = v ? (k % 2 ? 0.35 : -0.25) * v : 0;
      const a1 = Math.PI * (1.0 + 0.04 * k) + sk, a2 = Math.PI * (2.0 - 0.04 * k) + sk;
      const pts = [...Array(13)].map((_, i) => { const a = a1 + ((a2 - a1) * i) / 12; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 1.15]; });
      pts.unshift([pts[0][0] + (v && k === 1 ? 10 : 0), pts[0][1] + rr * (0.7 - (v ? 0.25 * (k % 2) : 0))]);
      pts.push([pts[pts.length - 1][0], pts[pts.length - 1][1] + rr * (0.5 + (v ? 0.3 * ((k + 1) % 2) : 0))]);
      WB.path(WB.roughD(pts, 0.6), t0 + k * 0.12, 0.35, P(o, { w: o.w || 5 })); }
    WB.line(cx, cy - r * 0.15, cx, cy + r * (v ? 0.2 : 0.55), t0 + 0.5, 0.15, P(o, { w: o.w || 5 }));
  }
  // The processed record: a card with a doc icon, a fingerprint and a tick. Top-left (x, y), w x h.
  function record(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    if (o.empty) return;
    DRAW.doc(x + w * 0.08, y + h * 0.2, w * 0.2, h * 0.6, t0 + 0.3, P(o, { w: 4, lines: 2 }));
    fingerprint(x + w * 0.5, y + h * 0.45, Math.min(w * 0.11, h * 0.3), t0 + 0.45, P(o, { w: 4 }));
    DRAW.tick(x + w * 0.72, y + h * 0.5, t0 + 0.8, P(o, { color: o.tick || o.color }));
  }
  // A trash bin, base centre (cx, y), width w.
  function bin(cx, y, w, t0, o = {}) {
    const h = w * 1.2;
    WB.poly([[cx - w / 2, y - h], [cx - w * 0.4, y], [cx + w * 0.4, y], [cx + w / 2, y - h]], t0, 0.45, P(o, { amp: 0.6 }));
    WB.line(cx - w * 0.62, y - h - 14, cx + w * 0.62, y - h - 14, t0 + 0.35, 0.2, P(o));
    WB.poly([[cx - w * 0.15, y - h - 14], [cx - w * 0.12, y - h - 34], [cx + w * 0.12, y - h - 34], [cx + w * 0.15, y - h - 14]], t0 + 0.5, 0.15, P(o, { w: 5, amp: 0.3 }));
    [-0.18, 0, 0.18].forEach((f, k) => WB.line(cx + w * f, y - h * 0.8, cx + w * f * 0.85, y - h * 0.15, t0 + 0.55 + k * 0.05, 0.12, P(o, { w: 4, color: mu })));
  }
  // A circular "again" arrow centred at (cx, cy), radius r.
  function again(cx, cy, r, t0, o = {}) {
    const a1 = -Math.PI * 0.35, a2 = Math.PI * 1.35;
    const pts = [...Array(21)].map((_, i) => { const a = a1 + ((a2 - a1) * i) / 20; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    WB.path(WB.roughD(pts, 0.6), t0, o.dur || 0.5, P(o, { w: o.w || 5 }));
    const [x2, y2] = pts[20], a = a2 + Math.PI / 2, L = o.hl || 18;
    WB.poly([[x2 - L * Math.cos(a - 0.5), y2 - L * Math.sin(a - 0.5)], [x2, y2], [x2 - L * Math.cos(a + 0.5), y2 - L * Math.sin(a + 0.5)]], t0 + (o.dur || 0.5), 0.15, P(o, { w: o.w || 5, amp: 0.3 }));
  }
  // A magnifier, lens centre (cx, cy), radius r.
  function magnifier(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o)); WB.line(cx + r * 0.7, cy + r * 0.7, cx + r * 1.5, cy + r * 1.5, t0 + 0.3, 0.2, P(o, { w: (o.w || 6) + 2 }));
  }
  // A tally of n marks (fifth mark crosses), first mark at (x, y) with height h.
  function tally(x, y, h, times, o = {}) {
    times.forEach((tk, k) => { const xx = x + k * 24 + Math.floor(k / 5) * 26;
      if (k % 5 === 4) WB.line(xx - 110, y + h * 0.85, xx + 6, y + h * 0.1, tk, 0.15, P(o, { w: 5 }));
      else WB.line(xx, y, xx, y + h, tk, 0.15, P(o, { w: 5 })); });
  }
  // A stamp-shaped push button: circle with a ring; returns a glow circle the scene flashes (opacity).
  function button(cx, cy, r, t0, o = {}) {
    const fill = mk('circle', { cx, cy, r: r - 6, fill: 'var(--tint)' }); fill.style.opacity = 0;
    const g = o.parent || WB.group(); g.insertBefore(fill, g.firstChild);
    WB.circle(cx, cy, r, t0, 0.4, P(o)); return fill;
  }
  // Clips an SVG group to a rectangle (doors sliding behind a wall, tokens entering a box).
  let nClip = 0;
  function clip(g, x, y, w, h) { const svg = g.ownerSVGElement || g.parentNode, id = 'clip' + (++nClip);
    const cp = mk('clipPath', { id }); mk('rect', { x, y, width: w, height: h }, cp); svg.insertBefore(cp, svg.firstChild);
    g.setAttribute('clip-path', `url(#${id})`); return g; }
  // Flash value for presses at times ts (each 0.35 s).
  const flash = (t, ts, d = 0.35) => Math.max(0, ...ts.map((tk) => (t >= tk && t < tk + d ? 1 - (t - tk) / d : 0)));

  // ---- the four tools: icon of kind 'key' | 'upsert' | 'hash' | 'done', centred at (cx, cy), s scale (1 = ~150 px).
  function tool(kind, cx, cy, s, t0, o = {}) {
    if (kind === 'key') key(cx - 62 * s, cy - 6 * s, s, t0, P(o, { w: o.w || 6 }));
    if (kind === 'upsert') upsertIcon(cx, cy + 6 * s, s, t0, P(o, { w: o.w || 6 }));
    if (kind === 'hash') fingerprint(cx, cy + 4 * s, 58 * s, t0, P(o, { w: o.w || 6 }));
    if (kind === 'done') { DRAW.doc(cx - 46 * s, cy - 62 * s, 92 * s, 124 * s, t0, P(o, { w: o.w || 6, lines: 2 }));
      DRAW.tick(cx - 4 * s, cy + 30 * s, t0 + 0.5, P(o, { w: (o.w || 6) + 1 })); }
  }
  // The badge of a tool scene: a small card with the icon at the top left, and the title beside it.
  function badge(kind, title, t0, o = {}) {
    const G = o.G, par = G ? G.g : o.parent;
    WB.rect(70, 50, 150, 130, t0, 0.4, { w: 6, parent: par });
    tool(kind, 145, 115, 0.6, t0 + 0.2, { w: 5, parent: par });
    const el = WB.text(title, 250, 64, t0 + 0.3, { size: o.size || 72, cps: 22 }); if (G) G.els.push(el);
    return el;
  }

  // ---- the queue board: queue (left) -> worker gear (middle) -> index (right). B overrides positions.
  // at: { queue, worker, index } start times (missing = not drawn). Labels go in the fader group G when given.
  // Returns { B, slots, gearG, labels } ; gearG is a group rotated about the gear centre by the scene.
  const QB = { qx: 240, qy: 560, qw: 520, qh: 120, n: 5, wx: 1100, wy: 560, wr: 78, ix: 1560, iy: 470, iw: 240, ih: 160 };
  function board(at, o = {}, Bo = {}) {
    const B = { ...QB, ...Bo }, G = o.G, par = G ? G.g : o.parent, q = (e = {}) => P({ parent: par }, e), labels = [];
    const tx = (s, x, y, t0, oo) => { const el = WB.text(s, x, y, t0, oo); labels.push(el); if (G) G.els.push(el); return el; };
    let slots = [];
    if (at.queue != null) { slots = queue(B.qx, B.qy, B.qw, B.qh, B.n, at.queue, q({ w: o.w || 6 }));
      if (o.labels !== false) tx('queue', B.qx + B.qw / 2, B.qy + B.qh / 2 + 14, at.queue + 0.3, { align: 'center', size: o.size || 42, color: mu }); }
    const gearG = WB.group(); if (par) par.appendChild(gearG);
    if (at.worker != null) { gear(B.wx, B.wy, B.wr, at.worker, { parent: gearG, w: o.w || 6 });
      if (o.labels !== false) tx('worker', B.wx, B.wy + B.wr + 16, at.worker + 0.3, { align: 'center', size: o.size || 42, color: mu }); }
    if (at.index != null) { DRAW.db(B.ix, B.iy, B.iw, B.ih, at.index, q({ w: o.w || 6 }));
      if (o.labels !== false) tx('index', B.ix, B.iy + B.ih + B.iw * 0.14 + 14, at.index + 0.5, { align: 'center', size: o.size || 42, color: mu }); }
    return { B, slots, gearG, labels };
  }
  const spin = (g, B, deg) => g.setAttribute('transform', `rotate(${deg.toFixed(1)} ${B.wx} ${B.wy})`);

  window.SC = { tool, badge, QB, board, spin, fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, place, fly, person, srv, coin, bubble,
    bolt, gear, queue, env, envD, envTag, chunk, key, upsertIcon, fingerprint, record, bin, again, magnifier, tally, button, flash, clip, mk, mu, P };
})();
