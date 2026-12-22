// Project-only drawings for Lesson 7.6 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual thread across the lesson: the envelope (job message, SC.msg / SC.envelope), the slotted queue (job queue
// and dead-letter queue, SC.queue), the server-shaped workers, the fingerprint, the moon + magnifier nightly scan,
// and a "step one..five" tag (SC.step) for s02-s06. SC.pipe/PB (a fixed full-board layout) is kept for reuse but
// no scene uses it. fader, shift, dashes, arc, glow, dot, token, place, bubble, calendar come from Lesson 4.1.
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
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); if (parent) parent.appendChild(e); return e; };
  // A small moving document (filled page). Returns the group.
  function token(parent, s = 1, color = 'var(--ink)') {
    const g = el('g', {});
    el('path', { d: `M${-16 * s} ${-20 * s} L${8 * s} ${-20 * s} L${16 * s} ${-12 * s} L${16 * s} ${20 * s} L${-16 * s} ${20 * s} Z`, fill: 'var(--ground)', stroke: color, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
    [-6, 4].forEach((y) => el('line', { x1: -9 * s, x2: 9 * s, y1: y * s, y2: y * s, stroke: mu, 'stroke-width': 3 }, g));
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // A moving message card: a small envelope, centred on (0,0), s = 1 is 64 x 44. o.fill tints it.
  function msg(parent, s = 1, o = {}) {
    const g = el('g', {}), w = 32 * s, h = 22 * s;
    el('rect', { x: -w, y: -h, width: 2 * w, height: 2 * h, rx: 5, fill: o.fill ? 'var(--tint)' : 'var(--ground)', 'fill-opacity': o.fill ? 0.45 : 1 }, g);
    el('rect', { x: -w, y: -h, width: 2 * w, height: 2 * h, rx: 5, fill: 'none', stroke: o.color || 'var(--ink)', 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-dasharray': o.dashed ? '9 7' : 'none' }, g);
    el('path', { d: `M${-w + 3} ${-h + 4} L0 ${h * 0.25} L${w - 3} ${-h + 4}`, fill: 'none', stroke: o.color || 'var(--ink)', 'stroke-width': 3.5, 'stroke-linejoin': 'round', 'stroke-dasharray': o.dashed ? '8 6' : 'none' }, g);
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // A drawn (hand-stroked) envelope at (x, y) top-left, w x h.
  function envelope(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    WB.poly([[x + 4, y + 6], [x + w / 2, y + h * 0.58], [x + w - 4, y + 6]], t0 + 0.3, 0.25, P(o, { w: Math.max(4, (o.w || 6) - 1), amp: 0.6 }));
  }
  const place = (g, x, y, op = 1, sc = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc})`); g.style.opacity = op; };

  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  function srv(x, y, label, t0, o = {}) {
    const w = o.sw || 170, h = o.sh || 120;
    DRAW.server(x, y, w, h, t0, P(o));
    if (label) return WB.text(label, x + w / 2, y + h + 10, t0 + 0.4, { align: 'center', size: o.size || 40, color: o.lc });
  }
  // A queue: a long box with n slots.
  function queue(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    for (let k = 1; k < n; k++) WB.line(x + (w * k) / n, y + 8, x + (w * k) / n, y + h - 8, t0 + 0.4 + k * 0.06, 0.15, P(o, { w: 3, color: mu }));
  }
  // Speech bubble with a tail at the lower left (or right with o.right).
  function bubble(x, y, w, h, t0, o = {}) {
    const pts = o.right ? [[x, y], [x + w, y], [x + w, y + h], [x + w - 40, y + h], [x + w - 30, y + h + 36], [x + w - 70, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 36], [x + 40, y + h], [x, y + h]];
    WB.poly(pts, t0, o.dur || 0.5, P(o, { closed: true, amp: 1.0 }));
  }
  // A step tag: "step N" in a pill at the top left, the heading on its right. Returns the HTML elements.
  function step(n, heading, t0, o = {}) {
    const x = o.x || 70, y = o.y || 62, w = 250, h = 76;
    WB.rect(x, y, w, h, t0, 0.4, P(o, { w: 5, color: mu, parent: o.parent }));
    const a = WB.text('step ' + n, x + w / 2, y + 10, t0 + 0.15, { align: 'center', size: 46, color: mu, dur: 0.3 });
    const b = heading ? WB.text(heading, x + w + 30, y + 4, t0 + 0.35, { size: o.size || 58, cps: 30 }) : null;
    return [a, b].filter(Boolean);
  }
  // A fingerprint: nested arcs centred on (cx, cy), radius r.
  function fingerprint(cx, cy, r, t0, o = {}) {
    WB.path(`M${cx - r * 0.85} ${cy + r * 0.3} C${cx - r} ${cy - r * 1.1} ${cx + r} ${cy - r * 1.1} ${cx + r * 0.85} ${cy + r * 0.3}`, t0, 0.3, P(o, { w: o.w || 5 }));
    WB.path(`M${cx - r * 0.55} ${cy + r * 0.7} C${cx - r * 0.75} ${cy - r * 0.6} ${cx + r * 0.75} ${cy - r * 0.6} ${cx + r * 0.55} ${cy + r * 0.5}`, t0 + 0.15, 0.3, P(o, { w: o.w || 5 }));
    WB.path(`M${cx - r * 0.25} ${cy + r * 0.9} C${cx - r * 0.4} ${cy - r * 0.15} ${cx + r * 0.4} ${cy - r * 0.15} ${cx + r * 0.25} ${cy + r * 0.8}`, t0 + 0.3, 0.25, P(o, { w: o.w || 5 }));
    WB.line(cx, cy + r * 0.1, cx, cy + r * 0.95, t0 + 0.45, 0.15, P(o, { w: o.w || 5 }));
  }
  // A crescent moon centred on (cx, cy).
  function moon(cx, cy, r, t0, o = {}) {
    WB.path(`M${cx + r * 0.3} ${cy - r} A${r} ${r} 0 1 0 ${cx + r * 0.3} ${cy + r} A${r * 0.78} ${r * 0.78} 0 1 1 ${cx + r * 0.3} ${cy - r}`, t0, 0.5, P(o, { w: o.w || 5 }));
  }
  // A magnifier: lens centre, radius r, handle down-right.
  function lens(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o, { w: o.w || 6 }));
    WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.3, 0.2, P(o, { w: (o.w || 6) + 3 }));
  }
  // A bell (notification).
  function bell(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 34 * s} ${cy + 24 * s} C${cx - 26 * s} ${cy + 10 * s} ${cx - 30 * s} ${cy - 34 * s} ${cx} ${cy - 36 * s} C${cx + 30 * s} ${cy - 34 * s} ${cx + 26 * s} ${cy + 10 * s} ${cx + 34 * s} ${cy + 24 * s} Z`, t0, 0.45, P(o));
    WB.circle(cx, cy + 34 * s, 7 * s, t0 + 0.4, 0.15, P(o, { w: 4 }));
    WB.line(cx, cy - 36 * s, cx, cy - 46 * s, t0 + 0.45, 0.1, P(o, { w: 5 }));
  }
  // A pencil from (x, y) tip pointing down-left, length L.
  function pencil(x, y, L, t0, o = {}) {
    const a = -Math.PI / 4, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, w = 14;
    const b = [x + ux * 24, y + uy * 24], e = [x + ux * L, y + uy * L];
    WB.poly([[x, y], [b[0] + nx * w, b[1] + ny * w], [e[0] + nx * w, e[1] + ny * w], [e[0] - nx * w, e[1] - ny * w], [b[0] - nx * w, b[1] - ny * w], [x, y]], t0, 0.45, P(o, { w: o.w || 5, amp: 0.5 }));
  }
  // A lightning bolt centred on (cx, cy), s scale (1 = 90 px tall).
  function bolt(cx, cy, s, t0, o = {}) {
    WB.poly([[cx + 14 * s, cy - 45 * s], [cx - 18 * s, cy + 4 * s], [cx + 6 * s, cy + 4 * s], [cx - 12 * s, cy + 45 * s], [cx + 22 * s, cy - 10 * s], [cx - 2 * s, cy - 10 * s], [cx + 14 * s, cy - 45 * s]],
      t0, 0.35, P(o, { w: o.w || 6, amp: 0.4 }));
  }
  // A small table: x, y, w, h with a header row and n rows. Returns the row y-centres.
  function table(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    const hh = o.head || 64, rh = (h - hh) / n, ys = [];
    WB.line(x, y + hh, x + w, y + hh, t0 + 0.4, 0.25, P(o, { w: 5 }));
    for (let k = 1; k < n; k++) WB.line(x + 6, y + hh + k * rh, x + w - 6, y + hh + k * rh, t0 + 0.5 + k * 0.08, 0.2, P(o, { w: 3, color: mu }));
    for (let k = 0; k < n; k++) ys.push(y + hh + (k + 0.5) * rh);
    return ys;
  }
  // A stopwatch.
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o)); WB.line(cx - 16, cy - r - 16, cx + 16, cy - r - 16, t0 + 0.35, 0.1, P(o));
    WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t0 + 0.45, 0.15, P(o, { w: 5 }));
  }
  // A padlock centred at (cx, cy), s scale.
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 }));
  }
  // A warning triangle with "!".
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  // A toggle switch at (x, y) (w 130, h 60). Returns a knob group to move with knob(t, on 0..1).
  function toggle(x, y, t0, o = {}) {
    const w = 130, h = 60;
    WB.path(`M${x + h / 2} ${y} L${x + w - h / 2} ${y} A${h / 2} ${h / 2} 0 0 1 ${x + w - h / 2} ${y + h} L${x + h / 2} ${y + h} A${h / 2} ${h / 2} 0 0 1 ${x + h / 2} ${y}`, t0, 0.5, P(o));
    const g = el('g', {}, o.parent || null); if (!o.parent) WB.group().appendChild(g);
    const fill = el('rect', { x: x + 4, y: y + 4, width: w - 8, height: h - 8, rx: h / 2 - 4, fill: 'var(--tint)' }, null);
    (o.parent || g.parentNode).insertBefore(fill, (o.parent || g.parentNode).firstChild);
    const k = el('circle', { r: h / 2 - 10, cy: y + h / 2, cx: x + h / 2, fill: 'var(--ink)' }, g);
    return (t, on) => { const show = MG.prog(t, t0 + 0.4, 0.2); k.setAttribute('cx', x + h / 2 + on * (w - h)); k.style.opacity = show; fill.style.opacity = 0.45 * on * show; };
  }
  // A worker crash mark: a cross over a server area.
  const cross = (x, y, s, t0, o = {}) => DRAW.cross(x, y, s, t0, P(o, { w: o.w || 8 }));

  // A calendar: page with a header band and a grid of cols x rows dots. Returns the cell centres (from Lesson 4.1).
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

  // ---- the PIPE board
  const PB = {
    wiki: [140, 196, 100, 126], det: [70, 420, 260, 120], q: [440, 430, 440, 100, 5], wk: [[1010, 220], [1010, 420], [1010, 620]], ww: 170, wh: 110,
    idx: [1600, 250, 220, 130], rec: [1420, 600, 380, 220], dlq: [440, 720, 440, 90, 5], scan: [200, 720],
  };
  // slot centre k (0 = front/right end) of the main queue / dead-letter queue
  const qSlot = (k, Q = PB.q) => [Q[0] + Q[2] - (k + 0.5) * Q[2] / Q[4], Q[1] + Q[3] / 2];
  // Draws the parts listed in `at` ({wiki, scan, det, q, wk, idx, rec, dlq, arrows} -> start times), each in
  // its own fader group of F (so the scene can fade them). Returns { groups, els } keyed by part.
  function pipe(F, at, o = {}) {
    const G = {}, B = PB;
    const part = (n, fn) => { if (at[n] == null) return; WB.seed(300 + Object.keys(B).indexOf(n) * 17 + n.length); const g = F.group(); G[n] = g; fn(at[n], g); };
    part('wiki', (t, g) => { DRAW.doc(B.wiki[0], B.wiki[1], B.wiki[2], B.wiki[3], t, g.o({ w: 5 }));
      g.text('wiki', B.wiki[0] + B.wiki[2] / 2, B.wiki[1] - 58, t + 0.3, { align: 'center', size: 40, color: mu });
      WB.arrow(190, 334, 190, 410, t + 0.5, 0.25, g.o({ w: 5, head: 16 })); });
    part('scan', (t, g) => { moon(B.scan[0] - 60, B.scan[1] + 36, 34, t, g.o({ w: 5 })); lens(B.scan[0] + 40, B.scan[1] + 20, 30, t + 0.3, g.o({ w: 5 }));
      g.text('nightly scan', B.scan[0], B.scan[1] + 90, t + 0.4, { align: 'center', size: 38, color: mu });
      WB.arrow(190, 700, 190, 552, t + 0.6, 0.25, g.o({ w: 5, head: 16 })); });
    part('det', (t, g) => { g.k(DRAW.box(B.det[0], B.det[1], B.det[2], B.det[3], 'detector', t, g.o({ w: 7, size: 46 }))); });
    part('q', (t, g) => { const [x, y, w, h, n] = B.q; queue(x, y, w, h, n, t, g.o({ w: 7 }));
      g.text('job queue', x + w / 2, y - 66, t + 0.3, { align: 'center', size: 46 });
      if (at.det != null) WB.arrow(338, 480, 430, 480, t + 0.3, 0.25, g.o({ w: 5, head: 16 })); });
    part('wk', (t, g) => { B.wk.forEach(([x, y], k) => srv(x, y, null, t + k * 0.2, g.o({ sw: B.ww, sh: B.wh })));
      g.text('workers', B.wk[0][0] + B.ww / 2, B.wk[0][1] - 66, t + 0.3, { align: 'center', size: 44 });
      if (at.q != null) B.wk.forEach(([x, y], k) => WB.arrow(890, 480, x - 12, y + B.wh / 2, t + 0.4 + k * 0.12, 0.25, g.o({ w: 4, head: 14, color: mu }))); });
    part('idx', (t, g) => { const [cx, y, w, h] = B.idx; DRAW.db(cx, y, w, h, t, g.o({ w: 6 }));
      g.text('index', cx, y + h + 40, t + 0.4, { align: 'center', size: 44 });
      if (at.wk != null) WB.arrow(1196, 330, 1478, 320, t + 0.3, 0.3, g.o({ w: 5, head: 16 })); });
    part('rec', (t, g) => { const [x, y, w, h] = B.rec; G.rows = table(x, y, w, h, 3, t, g.o({ w: 6 }));
      g.text('processed record', x + w / 2, y + 8, t + 0.3, { align: 'center', size: 40 });
      if (at.wk != null) WB.arrow(1196, 690, 1408, 700, t + 0.3, 0.3, g.o({ w: 5, head: 16 })); });
    part('dlq', (t, g) => { const [x, y, w, h, n] = B.dlq; queue(x, y, w, h, n, t, g.o({ w: 7 }));
      g.text('dead-letter queue', x + w / 2, y + h + 8, t + 0.3, { align: 'center', size: 42 }); });
    return G;
  }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, token, msg, envelope, place, person, srv, queue, bubble, step,
    fingerprint, moon, lens, calendar, bell, pencil, bolt, table, stopwatch, padlock, warn, toggle, cross, PB, qSlot, pipe, mu, P, el };
})();
