// Project-only drawings for Lesson 8.1 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads:
//   - the kitchen (s01, s02): the head chef (hat), her own pot, small job cards (potato, napkin, till), a helper.
//   - the kettlebell = "heavy work" in every scene (s05-s20), always the same shape.
//   - the database board (s06-s11): one big cylinder in the middle, a processor gauge, services around it.
//   - the front-end board (s12-s17): people on the left, the service with its worker slots, a queue and
//     worker gears on the right.
//   - the pipeline (s18-s20): question service, metadata store, queue, document workers.
// Helpers copied from Lessons 4.1 and 7.4 (fader, shift, dashes, arc, glow, dot, token, place, travel, gear,
// hourglass, bubble, warn, padlock, clock, queue, magnifier, calendar, moon, bell).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); if (parent) parent.appendChild(e); return e; };

  // Start index for NARR.at: a word index, or a phrase said earlier (the search starts at that phrase).
  function from(key, f) {
    if (typeof f !== 'string') return f || 0;
    const ws = NARR.words(key).words, n = (s) => s.toLowerCase().replace(/[^a-z']/g, ''), ps = f.split(/\s+/).map(n);
    for (let i = 0; i <= ws.length - ps.length; i++) if (ps.every((x, j) => n(ws[i + j].w) === x)) return i;
    throw new Error('phrase not found: ' + f);
  }

  // ---- fading groups: SVG group + HTML labels share one opacity (keys: [t, to, dur] applied in order)
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }), k: (e) => (e && els.push(e), e),
          text: (s, x, y, t0, o) => { const e = WB.text(s, x, y, t0, o); els.push(e); return e; },
          then(t1, v, d = 0.6) { G.keys.push([t1, v, d]); return G; } };
        list.push(G); return G;
      },
      apply(t) {
        for (const G of list) {
          let v = 1;
          for (const [t1, to, d] of G.keys) v = v + (to - v) * MG.prog(t, t1, d, 'inOutCubic');
          G.g.style.opacity = v; G.els.forEach((e) => (e.style.opacity = v));
        }
      },
    };
  }
  function shift(G, dx, dy, s = 1, cx = 960, cy = 540) {
    G.g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})` + (s !== 1 ? ` translate(${cx} ${cy}) scale(${s.toFixed(4)}) translate(${-cx} ${-cy})` : ''));
    G.els.forEach((e) => { const x = parseFloat(e.style.left), y = parseFloat(e.style.top);
      e.style.translate = `${(dx + (x - cx) * (s - 1)).toFixed(1)}px ${(dy + (y - cy) * (s - 1)).toFixed(1)}px`;
      if (s !== 1) e.style.scale = s.toFixed(4); });
  }

  // ---- dashes and arcs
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
    const e = WB.path(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, t0, dur, P(o, { w: o.w || 5 }));
    if (o.head !== false) {
      const a = Math.atan2(y2 - my, x2 - mx), L = o.hl || 18;
      WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { w: o.w || 5, amp: 0.4 }));
    }
    return e;
  }
  function arcAt(x1, y1, x2, y2, bend, p) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend, q = 1 - p;
    return [q * q * x1 + 2 * q * p * mx + p * p * x2, q * q * y1 + 2 * q * p * my + p * p * y2];
  }

  // ---- tokens the scene moves itself
  function glow(x, y, w, h, parent, rx = 8) {
    const e = el('rect', { x, y, width: w, height: h, rx, fill: 'var(--tint)' });
    e.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(e, p.firstChild); return e;
  }
  function dot(parent, r = 14, color = 'var(--ink)') {
    const e = el('circle', { r, fill: color }, parent || WB.group()); e.style.opacity = 0; return e;
  }
  const placeDot = (e, x, y, op = 1) => { e.setAttribute('cx', x.toFixed(1)); e.setAttribute('cy', y.toFixed(1)); e.style.opacity = op; };
  function token(parent, s = 1, color = 'var(--ink)', tinted = false) {
    const g = el('g', {});
    el('path', { d: `M${-16 * s} ${-20 * s} L${8 * s} ${-20 * s} L${16 * s} ${-12 * s} L${16 * s} ${20 * s} L${-16 * s} ${20 * s} Z`,
      fill: tinted ? 'var(--tint)' : 'var(--ground)', 'fill-opacity': tinted ? 0.35 : 1, stroke: color, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
    [-6, 4].forEach((y) => el('line', { x1: -9 * s, x2: 9 * s, y1: y * s, y2: y * s, stroke: mu, 'stroke-width': 3 }, g));
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // A small kettlebell token (heavy job) centred on its bell (0,0), for moving.
  function kbToken(parent, s = 1) {
    const g = el('g', {});
    el('path', { d: `M${-18 * s} ${-22 * s} C${-29 * s} ${-46 * s} ${-18 * s} ${-64 * s} 0 ${-64 * s} C${18 * s} ${-64 * s} ${29 * s} ${-46 * s} ${18 * s} ${-22 * s}`, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
    el('circle', { r: 30 * s, fill: 'var(--tint)', 'fill-opacity': 0.45, stroke: 'var(--ink)', 'stroke-width': 5 }, g);
    el('line', { x1: -17 * s, x2: 17 * s, y1: 30 * s, y2: 30 * s, stroke: 'var(--ink)', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  const place = (g, x, y, op = 1, s = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`); g.style.opacity = op; };
  function travel(g, t, t0, t1, a, b, tEnd = Infinity, s = 1) {
    if (t < t0 || t > tEnd) { g.style.opacity = 0; return; }
    const p = MG.prog(t, t0, t1 - t0, 'inOutCubic');
    place(g, a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, Math.min(1, (t - t0) / 0.15, tEnd < Infinity ? (tEnd - t) / 0.15 : 1), s);
  }

  // ---- pictures
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  const tick = (x, y, t0, o = {}) => DRAW.tick(x, y, t0, o);
  const cross = (x, y, s, t0, o = {}) => DRAW.cross(x, y, s, t0, o);
  // The head chef: a person with a tall puffy hat. Feet at (x, y), s scale.
  function chef(x, y, t0, o = {}) {
    const s = o.s || 1, top = y - 180 * s;
    DRAW.person(x, y, t0, P(o, { s, w: o.w || 7 }));
    WB.rect(x - 24 * s, top - 12 * s, 48 * s, 16 * s, t0 + 0.6, 0.25, P(o, { w: 5, amp: 0.4 }));
    WB.path(`M${x - 24 * s} ${top - 12 * s} C${x - 52 * s} ${top - 30 * s} ${x - 40 * s} ${top - 74 * s} ${x - 14 * s} ${top - 62 * s} C${x - 8 * s} ${top - 86 * s} ${x + 24 * s} ${top - 84 * s} ${x + 20 * s} ${top - 60 * s} C${x + 46 * s} ${top - 70 * s} ${x + 52 * s} ${top - 28 * s} ${x + 24 * s} ${top - 12 * s}`,
      t0 + 0.75, 0.45, P(o, { w: 5 }));
  }
  // A cooking pot with steam, base centre (cx, y), width w. Returns nothing.
  function pot(cx, y, w, t0, o = {}) {
    const h = w * 0.6;
    WB.poly([[cx - w / 2, y - h], [cx - w / 2 + 8, y], [cx + w / 2 - 8, y], [cx + w / 2, y - h]], t0, 0.4, P(o, { amp: 0.8 }));
    WB.line(cx - w / 2 - 16, y - h, cx + w / 2 + 16, y - h, t0 + 0.3, 0.2, P(o));
    [-1, 1].forEach((k) => WB.line(cx + k * (w / 2), y - h * 0.7, cx + k * (w / 2 + 22), y - h * 0.7, t0 + 0.4, 0.12, P(o, { w: 5 })));
    if (o.steam !== false) [-0.25, 0, 0.25].forEach((f, k) => WB.path(`M${cx + f * w} ${y - h - 14} q-12 -20 0 -40 t0 -40`, t0 + 0.5 + k * 0.1, 0.3, P(o, { w: 4, color: mu })));
  }
  // A potato (blob with eyes), centre (cx, cy), s scale (1 = 90 px wide).
  function potato(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 44 * s} ${cy} C${cx - 46 * s} ${cy - 30 * s} ${cx - 6 * s} ${cy - 34 * s} ${cx + 14 * s} ${cy - 26 * s} C${cx + 44 * s} ${cy - 18 * s} ${cx + 50 * s} ${cy + 22 * s} ${cx + 18 * s} ${cy + 28 * s} C${cx - 10 * s} ${cy + 34 * s} ${cx - 42 * s} ${cy + 26 * s} ${cx - 44 * s} ${cy} Z`, t0, 0.4, P(o, { w: o.w || 5 }));
    [[-18, -6], [8, 8], [22, -10]].forEach(([dx, dy], k) => WB.circle(cx + dx * s, cy + dy * s, 3, t0 + 0.35 + k * 0.05, 0.08, P(o, { w: 4 })));
  }
  // A folded napkin: triangle with a fold line, centre (cx, cy), s scale.
  function napkin(cx, cy, s, t0, o = {}) {
    WB.poly([[cx - 48 * s, cy + 28 * s], [cx + 48 * s, cy + 28 * s], [cx, cy - 36 * s]], t0, 0.4, P(o, { w: o.w || 5, closed: true, amp: 0.6 }));
    WB.line(cx, cy - 36 * s, cx - 12 * s, cy + 28 * s, t0 + 0.35, 0.15, P(o, { w: 4, color: mu }));
  }
  // A till (cash register): body, slanted display, drawer, centre (cx, cy), s scale.
  function till(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 50 * s, cy - 10 * s, 100 * s, 44 * s, t0, 0.35, P(o, { w: o.w || 5, amp: 0.6 }));
    WB.poly([[cx - 36 * s, cy - 10 * s], [cx - 28 * s, cy - 40 * s], [cx + 28 * s, cy - 40 * s], [cx + 36 * s, cy - 10 * s]], t0 + 0.25, 0.25, P(o, { w: o.w || 5, amp: 0.5 }));
    WB.line(cx - 40 * s, cy + 18 * s, cx + 40 * s, cy + 18 * s, t0 + 0.45, 0.12, P(o, { w: 4, color: mu }));
  }
  // A kettlebell (heavy work): a round bell with a tall handle, centre of the bell (cx, cy), s scale (1 = 100 px wide).
  function kettle(cx, cy, s, t0, o = {}) {
    const g = o.parent || WB.group();
    if (o.fill !== false) { const f = el('circle', { cx, cy, r: 46 * s, fill: 'var(--tint)' });
      g.insertBefore(f, g.firstChild); f.style.opacity = 0; KB.push({ f, t: t0 + 0.5, op: o.fill || 0.4 }); }
    WB.path(`M${cx - 30 * s} ${cy - 36 * s} C${cx - 48 * s} ${cy - 76 * s} ${cx - 30 * s} ${cy - 106 * s} ${cx} ${cy - 106 * s} C${cx + 30 * s} ${cy - 106 * s} ${cx + 48 * s} ${cy - 76 * s} ${cx + 30 * s} ${cy - 36 * s}`, t0, 0.35, P(o, { w: o.w || 6 }));
    WB.circle(cx, cy, 50 * s, t0 + 0.2, 0.4, P(o, { w: o.w || 6, amp: 1.2, turns: 1.02 }));
    WB.line(cx - 28 * s, cy + 50 * s, cx + 28 * s, cy + 50 * s, t0 + 0.5, 0.12, P(o, { w: o.w || 6 }));
  }
  const KB = [];
  // Call in render: fades in the kettlebell tints (they live inside the stroke groups, so they fade with them).
  function kbs(t) { for (const k of KB) k.f.style.opacity = k.op * MG.prog(t, k.t, 0.35); }
  function gearPts(cx, cy, r) {
    const pts = [], n = 8;
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, b = a + Math.PI / n * 0.5, c = a + Math.PI / n, d2 = c + Math.PI / n * 0.5;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(b) * r * 1.3, cy + Math.sin(b) * r * 1.3],
        [cx + Math.cos(c) * r * 1.3, cy + Math.sin(c) * r * 1.3], [cx + Math.cos(d2) * r, cy + Math.sin(d2) * r]); }
    return pts;
  }
  // A gear that can spin: returns spin(angleDeg). Drawn in its own group (inside o.parent).
  function gear(cx, cy, r, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.poly(gearPts(cx, cy, r), t0, o.d || 0.6, { w: o.w || 6, color: o.color, closed: true, amp: 0.6, parent: g });
    WB.circle(cx, cy, r * 0.38, t0 + (o.d || 0.6) * 0.8, 0.2, { w: 5, color: o.color, parent: g });
    return (deg) => g.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);
  }
  function hourglass(cx, cy, h, t0, o = {}) {
    const w = h * 0.62, d = o.d == null ? 1 : o.d;
    WB.line(cx - w - 8, cy - h, cx + w + 8, cy - h, t0, 0.2 * d, P(o));
    WB.line(cx - w - 8, cy + h, cx + w + 8, cy + h, t0 + 0.1 * d, 0.2 * d, P(o));
    WB.poly([[cx - w, cy - h], [cx - 6, cy - 4], [cx - 6, cy + 4], [cx - w, cy + h]], t0 + 0.2 * d, 0.35 * d, P(o, { amp: 0.8 }));
    WB.poly([[cx + w, cy - h], [cx + 6, cy - 4], [cx + 6, cy + 4], [cx + w, cy + h]], t0 + 0.25 * d, 0.35 * d, P(o, { amp: 0.8 }));
    const g = o.parent || WB.group();
    const top = el('path', { fill: 'var(--tint)' }), bot = el('path', { fill: 'var(--tint)' });
    [top, bot].forEach((p) => { p.style.opacity = 0; g.insertBefore(p, g.firstChild); });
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
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); WB.line(cx, cy + 3 * s, cx, cy + 16 * s, t0 + 0.7, 0.1, P(o, { w: 4 }));
  }
  // A clock with hands set by hand: h (0-12), m (0-60). Returns a function (deg) to turn the minute hand group.
  function clock(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    const hr = ((o.h || 0) % 12) / 12 * Math.PI * 2 - Math.PI / 2, mn = ((o.m || 0) / 60) * Math.PI * 2 - Math.PI / 2;
    WB.line(cx, cy, cx + Math.cos(hr) * r * 0.45, cy + Math.sin(hr) * r * 0.45, t0 + 0.35, 0.15, P(o, { w: 6 }));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx + Math.cos(mn) * r * 0.72, cy + Math.sin(mn) * r * 0.72, t0 + 0.45, 0.15, { w: 5, color: o.color, parent: g });
    return (deg) => g.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);
  }
  // A queue: a long box with n slots. Returns slot centres (left to right).
  function queue(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 6 }));
    const c = [];
    for (let k = 1; k < n; k++) WB.line(x + (w * k) / n, y + 8, x + (w * k) / n, y + h - 8, t0 + 0.4 + k * 0.05, 0.12, P(o, { w: 4, color: mu }));
    for (let k = 0; k < n; k++) c.push([x + (w * (k + 0.5)) / n, y + h / 2]);
    return c;
  }
  function magnifier(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.7, cy + r * 1.7, t0 + 0.3, 0.2, P(o, { w: (o.w || 6) + 2 }));
  }
  function funnel(cx, y, w, t0, o = {}) {
    WB.poly([[cx - w / 2, y], [cx + w / 2, y], [cx + w * 0.1, y + w * 0.55], [cx + w * 0.1, y + w * 0.9], [cx - w * 0.1, y + w * 0.9], [cx - w * 0.1, y + w * 0.55]],
      t0, 0.5, P(o, { closed: true, amp: 0.8 }));
  }
  function calendar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    WB.line(x, y + h * 0.26, x + w, y + h * 0.26, t0 + 0.35, 0.2, P(o, { w: 4 }));
    [0.3, 0.7].forEach((f, k) => WB.line(x + w * f, y - 14, x + w * f, y + 14, t0 + 0.4 + k * 0.05, 0.12, P(o, { w: 5 })));
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++)
      WB.circle(x + w * (c + 0.5) / 4, y + h * 0.26 + h * 0.74 * (r + 0.5) / 2, 3, t0 + 0.5 + (r * 4 + c) * 0.02, 0.08, P(o, { w: 4, color: mu }));
  }
  function moon(cx, cy, r, t0, o = {}) {
    WB.path(`M${cx + r * 0.3} ${cy - r} A${r} ${r} 0 1 0 ${cx + r * 0.3} ${cy + r} A${r * 1.25} ${r * 1.25} 0 0 1 ${cx + r * 0.3} ${cy - r}`, t0, 0.5, P(o, { w: o.w || 5 }));
  }
  function bell(cx, cy, s, t0, o = {}) {
    const X = (v) => cx + v * s, Y = (v) => cy + v * s;
    WB.path(`M${X(-60)} ${Y(50)} L${X(-46)} ${Y(30)} L${X(-44)} ${Y(-14)} C${X(-44)} ${Y(-70)} ${X(44)} ${Y(-70)} ${X(44)} ${Y(-14)} L${X(46)} ${Y(30)} L${X(60)} ${Y(50)} Z`, t0, 0.5, P(o));
    WB.circle(X(0), Y(64), 12 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    WB.line(X(0), Y(-56), X(0), Y(-70), t0 + 0.55, 0.1, P(o, { w: 5 }));
  }
  // A snail (slow), body base at (cx, y), s scale (1 = about 150 px wide).
  function snail(cx, y, s, t0, o = {}) {
    const X = (v) => cx + v * s, Y = (v) => y + v * s;
    WB.path(`M${X(-70)} ${Y(0)} L${X(60)} ${Y(0)} Q${X(80)} ${Y(-4)} ${X(74)} ${Y(-30)} L${X(66)} ${Y(-44)}`, t0, 0.4, P(o, { w: o.w || 5 }));
    WB.line(X(68), Y(-40), X(60), Y(-72), t0 + 0.35, 0.12, P(o, { w: 4 })); WB.line(X(74), Y(-38), X(86), Y(-68), t0 + 0.4, 0.12, P(o, { w: 4 }));
    const sp = [...Array(40)].map((_, k) => { const a = Math.PI * 0.95 + k * 0.42, r = 46 - k * 1.05; return [X(-10 + Math.cos(a) * r), Y(-40 + Math.sin(a) * r)]; });
    WB.path(WB.roughD(sp, 0.5), t0 + 0.3, 0.6, P(o, { w: o.w || 5 }));
  }
  // A lightning bolt (fight / spark), centre (cx, cy), s scale (1 = 120 px tall).
  function bolt(cx, cy, s, t0, o = {}) {
    const X = (v) => cx + v * s, Y = (v) => cy + v * s;
    WB.poly([[X(12), Y(-60)], [X(-30), Y(6)], [X(2), Y(6)], [X(-12), Y(60)], [X(32), Y(-10)], [X(0), Y(-10)], [X(12), Y(-60)]], t0, 0.5, P(o, { amp: 0.4 }));
  }
  // A database: the kit cylinder (o.label optional).
  const db = (cx, y, w, h, t0, o = {}) => DRAW.db(cx, y, w, h, t0, P(o));
  // A service box with n worker slots in a row inside. Returns slot rects [x, y, w, h].
  function svc(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    const slots = [], sw = (w - 40) / n - 14, sh = o.sh || h * 0.42, sy = y + h - sh - 22;
    for (let k = 0; k < n; k++) { const sx = x + 20 + 7 + k * (sw + 14); slots.push([sx, sy, sw, sh]);
      WB.rect(sx, sy, sw, sh, t0 + 0.4 + k * 0.08, 0.25, P(o, { w: 4, color: mu, amp: 0.6 })); }
    return slots;
  }
  // A plain cog-less "worker" mark: small person head + body inside a slot (used rarely).
  function chip(x, y, w, h, t0, o = {}) { WB.rect(x, y, w, h, t0, 0.3, P(o, { w: 4, amp: 0.6 })); }
  // A document stack token count shown as pages (kit docs).
  const docs = (x, y, w, h, n, t0, o = {}) => DRAW.docs(x, y, w, h, n, t0, P(o, { w: o.w || 5 }));
  // A folder (storage), (x, y) top-left.
  function folder(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y + h * 0.16], [x, y + h], [x + w, y + h], [x + w, y + h * 0.16], [x + w * 0.5, y + h * 0.16], [x + w * 0.42, y], [x + w * 0.06, y], [x, y + h * 0.16]], t0, 0.6, P(o, { amp: 0.8 }));
  }

  window.SC = { from, fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, placeDot, token, kbToken, place, travel,
    person, tick, cross, chef, pot, potato, napkin, till, kettle, kbs, gear, hourglass, bubble, warn, padlock, clock, queue, magnifier,
    funnel, calendar, moon, bell, snail, bolt, db, svc, chip, docs, folder, mu, P, el };
})();

// ---- the kitchen (s01, s02): same seeds every time, so the cut between the two scenes does not jitter.
// at: { awning, counter, owner, heart, chef, pot, arc, c0, c1, c2, clock }; F = a fader. Returns the groups.
(function () {
  const K = { owner: [330, 740], chef: [860, 740], pot: [1170, 760], cards: [[520, 160], [760, 140], [1000, 160]], cw: 180, ch: 130,
    clock: [1340, 205], helper: [1600, 740] };
  function kitchen(at, F) {
    const R = {}, mu = SC.mu;
    const S = (n) => WB.seed(800 + n * 17);
    R.base = F.group(); R.awn = F.group();
    if (at.awning != null) { S(1);
      for (let k = 0; k < 7; k++) WB.path(`M${300 + k * 190} 70 q95 90 190 0`, at.awning + k * 0.08, 0.25, R.awn.o({ w: 5, color: mu }));
      WB.line(290, 70, 1640, 70, at.awning, 0.5, R.awn.o({ w: 5, color: mu })); }
    if (at.counter != null) { S(2); WB.line(150, 760, 1770, 760, at.counter, 0.6, R.base.o({ w: 7 }));
      WB.line(170, 790, 1750, 790, at.counter + 0.3, 0.5, R.base.o({ w: 4, color: mu })); }
    if (at.owner != null) { S(3); SC.person(K.owner[0], K.owner[1], at.owner, R.base.o({ s: 1.1, w: 7 }));
      R.base.text('owner', K.owner[0], 806, at.owner + 0.4, { align: 'center', size: 40, color: mu }); }
    if (at.heart != null) { S(4); const x = 330, y = 486;
      WB.path(`M${x} ${y + 26} C${x - 40} ${y} ${x - 34} ${y - 30} ${x} ${y - 12} C${x + 34} ${y - 30} ${x + 40} ${y} ${x} ${y + 26}`, at.heart, 0.4, R.base.o({ w: 5, color: 'var(--accent)' })); }
    R.chef = F.group();
    if (at.chef != null) { S(5); SC.chef(K.chef[0], K.chef[1], at.chef, R.chef.o({ s: 1.3 }));
      R.chef.text('head chef', K.chef[0], 806, at.chef + 0.6, { align: 'center', size: 40 }); }
    if (at.pot != null) { S(6); SC.pot(K.pot[0], K.pot[1], 170, at.pot, R.base.o()); }
    if (at.arc != null) { S(7); SC.arc(420, 560, 690, 470, -170, at.arc, 0.6, R.base.o({ w: 5, color: mu })); }
    const drawCard = (k, t0) => { const G = F.group(), [x, y] = K.cards[k], o = G.o(); S(10 + k);
      WB.rect(x, y, K.cw, K.ch, t0, 0.4, G.o({ w: 5, amp: 0.8 }));
      const cx = x + K.cw / 2, cy = y + K.ch / 2;
      if (k === 0) SC.potato(cx, cy, 1, t0 + 0.3, o);
      if (k === 1) SC.napkin(cx, cy + 4, 1, t0 + 0.3, o);
      if (k === 2) SC.till(cx, cy + 6, 1, t0 + 0.3, o);
      G.text(['potatoes', 'napkins', 'till'][k], cx, y + K.ch + 6, t0 + 0.4, { align: 'center', size: 36, color: mu });
      return G; };
    R.cards = [0, 1, 2].map((k) => (at['c' + k] != null ? drawCard(k, at['c' + k]) : null));
    if (at.clock != null) { S(20); R.clockSpin = SC.clock(K.clock[0], K.clock[1], 50, at.clock, R.cards[2] ? R.cards[2].o() : R.base.o()); }
    WB.seed(1);
    return R;
  }
  window.KIT = { K, kitchen };
})();

// ---- more small pictures (Lesson 8.1)
(function () {
  const P = (o, e = {}) => ({ w: 6, ...o, ...e }), mu = 'var(--muted)';
  function eye(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 50 * s} ${cy} Q${cx} ${cy - 44 * s} ${cx + 50 * s} ${cy} Q${cx} ${cy + 44 * s} ${cx - 50 * s} ${cy}`, t0, 0.4, P(o));
    WB.circle(cx, cy, 11 * s, t0 + 0.3, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 1) }));
  }
  // A stopwatch (fast), centre (cx, cy), radius r.
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.35, 0.1, P(o)); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t0 + 0.45, 0.15, P(o, { w: 5 }));
  }
  // Three bars in rising order (sort), bottom-left (x, y), width w.
  function bars(x, y, w, t0, o = {}) {
    [0.35, 0.65, 1].forEach((f, k) => WB.line(x + k * w / 2.4, y, x + k * w / 2.4, y - w * 0.9 * f, t0 + k * 0.12, 0.18, P(o, { w: o.w || 9 })));
  }
  // A small index: a list of lines with tabs on the right, (x, y) top-left, w x h.
  function index(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o, { w: o.w || 5 }));
    [0.3, 0.55, 0.8].forEach((f, k) => { WB.line(x + w * 0.15, y + h * f, x + w * 0.65, y + h * f, t0 + 0.3 + k * 0.08, 0.12, P(o, { w: 4, color: mu }));
      WB.rect(x + w, y + h * (f - 0.1), w * 0.18, h * 0.2, t0 + 0.35 + k * 0.08, 0.12, P(o, { w: 4, amp: 0.3 })); });
  }
  // A pencil, tip at (x, y), pointing down-left, s scale.
  function pencil(x, y, s, t0, o = {}) {
    const X = (v) => x + v * s, Y = (v) => y - v * s;
    WB.poly([[X(0), Y(0)], [X(12), Y(34)], [X(96), Y(118)], [X(118), Y(96)], [X(34), Y(12)], [X(0), Y(0)]], t0, 0.5, P(o, { amp: 0.5 }));
    WB.line(X(12), Y(34), X(34), Y(12), t0 + 0.45, 0.1, P(o, { w: 4 }));
  }
  // A tag shape (label), (x, y) top-left, w x h.
  function tag(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y + h / 2], [x + 26, y], [x + w, y], [x + w, y + h], [x + 26, y + h]], t0, 0.4, P(o, { closed: true, amp: 0.6, w: o.w || 5 }));
    WB.circle(x + 24, y + h / 2, 5, t0 + 0.35, 0.1, P(o, { w: 4 }));
  }
  // A small "?" question token (circle with ?) centred on 0,0 for moving: returns the group.
  function qToken(parent, r = 22) {
    const NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g');
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', r); c.setAttribute('fill', 'var(--ground)'); c.setAttribute('stroke', 'var(--ink)'); c.setAttribute('stroke-width', 4); g.appendChild(c);
    const p = document.createElementNS(NS, 'path'); const s = r / 22;
    p.setAttribute('d', `M${-7 * s} ${-6 * s} Q${-7 * s} ${-14 * s} 0 ${-14 * s} Q${8 * s} ${-14 * s} ${8 * s} ${-7 * s} Q${8 * s} ${-2 * s} 0 ${1 * s} L0 ${5 * s}`);
    p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'var(--ink)'); p.setAttribute('stroke-width', 3.5); p.setAttribute('stroke-linecap', 'round'); g.appendChild(p);
    const d = document.createElementNS(NS, 'circle'); d.setAttribute('cy', 11 * s); d.setAttribute('r', 2.6 * s); d.setAttribute('fill', 'var(--ink)'); g.appendChild(d);
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  Object.assign(SC, { eye, stopwatch, bars, index, pencil, tag, qToken });
})();

// ---- the pipeline board (s18, s19): the question service on the left, the metadata store on the right, an arrow
// between. Same seeds every time, so the cut from s18 to s19 does not jitter. at: { svc, store, link }.
(function () {
  const PB = { sx: 180, sy: 300, sw: 440, sh: 240, dx: 1380, dy: 250, dw: 380, dh: 320 };
  function pipe(at, o = {}) {
    const els = [];
    if (at.svc != null) { WB.seed(901); WB.rect(PB.sx, PB.sy, PB.sw, PB.sh, at.svc, 0.5, { w: 8, parent: o.parent });
      els.push(WB.text('question service', PB.sx + PB.sw / 2, PB.sy + PB.sh + 14, at.svc + 0.3, { align: 'center', size: 46 })); }
    if (at.store != null) { WB.seed(902); DRAW.db(PB.dx, PB.dy, PB.dw, PB.dh, at.store, { w: 8, parent: o.parent });
      els.push(WB.text('metadata store', PB.dx, PB.dy + PB.dh + 70, at.store + 0.4, { align: 'center', size: 46 })); }
    if (at.link != null) { WB.seed(903); WB.arrow(PB.sx + PB.sw + 20, 400, PB.dx - PB.dw / 2 - 24, 400, at.link, 0.5, { w: 6, head: 22, parent: o.parent }); }
    WB.seed(5);
    return els;
  }
  window.PIPE = { PB, pipe };
})();
