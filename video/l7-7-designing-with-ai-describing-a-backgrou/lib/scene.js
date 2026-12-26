// Project-only drawings for Lesson 7.7 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the assistant (robot head, s01-s05, s11, s18, s19), the happy-path row (watch -> queue -> chunk
// -> embed -> index, s01-s02), the prompt page (s03-s04), the reply: a mini reply page at top left with the line
// being read tinted (s06-s10) and the seven-step chain with the crash loop (s06-s07), the lightning bolt for a
// crash, the twin envelopes for a duplicate message, and the checklist clipboard on the left (s11-s17, cut
// transitions, one new line per scene).
// fader, shift, dashes, arc, glow, dot, token, place, bot, keyIcon, fingerprint, bubble, warn, magnifier,
// hourglass and the clipboard are copied from Lesson 6.6's lib/scene.js (from 4.1, 3.4 and 1.6).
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
  function env(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o));
    WB.poly([[x, y], [x + w / 2, y + h * 0.55], [x + w, y]], t0 + 0.3, 0.2, P(o, { amp: 0.5, w: Math.max(3, (o.w || 6) - 1) }));
  }
  // An eye (watching), centre (cx, cy), width w.
  function eye(cx, cy, w, t0, o = {}) {
    const h = w * 0.32;
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy - h * 2} ${cx + w / 2} ${cy} Q${cx} ${cy + h * 2} ${cx - w / 2} ${cy}`, t0, 0.5, P(o));
    WB.circle(cx, cy, h * 0.8, t0 + 0.4, 0.25, P(o, { w: 5 }));
  }
  // A queue: a long box with n slots.
  function queue(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    for (let k = 1; k < n; k++) WB.line(x + (w * k) / n, y + 6, x + (w * k) / n, y + h - 6, t0 + 0.4 + k * 0.06, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 2) }));
  }
  // Chunks: a page cut into three pieces, top-left (x, y), w x h (each piece h/3 minus a gap).
  function chunks(x, y, w, h, t0, o = {}) {
    const ph = (h - 2 * 14) / 3;
    [0, 1, 2].forEach((k) => { WB.rect(x + (k % 2) * 10, y + k * (ph + 14), w, ph, t0 + k * 0.15, 0.3, P(o, { amp: 0.7 }));
      WB.line(x + 14 + (k % 2) * 10, y + k * (ph + 14) + ph / 2, x + w * 0.7 + (k % 2) * 10, y + k * (ph + 14) + ph / 2, t0 + 0.25 + k * 0.15, 0.15, P(o, { w: 4, color: mu })); });
  }
  // A vector (an embedding): brackets around a column of dots, centre (cx, cy), height h.
  function vec(cx, cy, h, t0, o = {}) {
    const w = h * 0.42;
    WB.poly([[cx - w / 2 + 14, cy - h / 2], [cx - w / 2, cy - h / 2], [cx - w / 2, cy + h / 2], [cx - w / 2 + 14, cy + h / 2]], t0, 0.3, P(o, { amp: 0.4 }));
    WB.poly([[cx + w / 2 - 14, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx + w / 2 - 14, cy + h / 2]], t0 + 0.15, 0.3, P(o, { amp: 0.4 }));
    [0, 1, 2, 3].forEach((k) => WB.circle(cx, cy - h * 0.3 + k * h * 0.2, 5, t0 + 0.3 + k * 0.06, 0.1, P(o, { w: 5 })));
  }
  // A bell (an alert), centre top (cx, y), s scale (1 = 90 px tall).
  function bell(cx, y, s, t0, o = {}) {
    const p = (dx, dy) => `${cx + dx * s} ${y + dy * s}`;
    WB.path(`M${p(-40, 70)} Q${p(-30, 60)} ${p(-30, 30)} Q${p(-30, 0)} ${p(0, 0)} Q${p(30, 0)} ${p(30, 30)} Q${p(30, 60)} ${p(40, 70)} Z`, t0, 0.5, P(o));
    WB.circle(cx, y + 80 * s, 8 * s, t0 + 0.4, 0.15, P(o, { w: 5 }));
  }
  // A small bug: oval body, head, six legs. Centre (cx, cy), s scale (1 = 70 px long).
  function bug(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 22 * s, t0, 0.3, P(o, { ry: 30 * s, w: 5 }));
    WB.circle(cx, cy - 40 * s, 11 * s, t0 + 0.2, 0.15, P(o, { w: 5 }));
    [-1, 1].forEach((d) => [-14, 0, 14].forEach((yy, k) => WB.line(cx + d * 20 * s, cy + yy * s, cx + d * 40 * s, cy + (yy - 8 + k * 8) * s, t0 + 0.3 + k * 0.05, 0.1, P(o, { w: 4 }))));
  }
  // A die (randomness): square with dots for a face of five. Centre (cx, cy), side a.
  function die(cx, cy, a, t0, o = {}) {
    WB.rect(cx - a / 2, cy - a / 2, a, a, t0, 0.4, P(o));
    [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]].forEach(([dx, dy], k) => WB.circle(cx + dx * a * 0.25, cy + dy * a * 0.25, 5, t0 + 0.35 + k * 0.05, 0.1, P(o, { w: 6 })));
  }
  // A job card (the template): page with a header band, labelled top and bottom lines, scribbles between.
  function card(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    WB.line(x, y + h * 0.16, x + w, y + h * 0.16, t0 + 0.35, 0.2, P(o, { w: 4 }));
    const n = o.lines || 5;
    for (let k = 0; k < n; k++) { const yy = y + h * 0.26 + (h * 0.66) * k / (n - 1);
      WB.line(x + w * 0.1, yy, x + w * (k % 2 ? 0.7 : 0.85), yy, t0 + 0.45 + k * 0.06, 0.15, P(o, { w: 4, color: mu })); }
  }

  // ---- the happy path row (s01-s02): watch -> queue -> chunk -> embed -> index. Centres x, row centre y.
  const HP = { y: 600, x: [230, 600, 980, 1340, 1680], lab: ['watch', 'queue', 'chunk', 'embed', 'index'] };
  // at: {watch, queue, chunk, embed, index, arrows} times. Returns the label elements.
  function happy(at, o = {}) {
    const y = HP.y, X = HP.x, els = [], q = (e = {}) => P(o, e), ly = y + 100;
    if (at.watch != null) { eye(X[0], y, 150, at.watch, q({ w: 6 })); }
    if (at.queue != null) { queue(X[1] - 120, y - 40, 240, 80, 4, at.queue, q({ w: 6 })); }
    if (at.chunk != null) { chunks(X[2] - 50, y - 70, 90, 140, at.chunk, q({ w: 5 })); }
    if (at.embed != null) { vec(X[3], y, 130, at.embed, q({ w: 5 })); }
    if (at.index != null) { DRAW.db(X[4], y - 60, 150, 100, at.index, q({ w: 6 })); }
    HP.lab.forEach((s, k) => { const t = at[s]; if (t != null) els.push(WB.text(s, X[k], ly, t + 0.3, { align: 'center', size: 44 })); });
    const ARR = [[X[0] + 90, X[1] - 135], [X[1] + 135, X[2] - 70], [X[2] + 60, X[3] - 50], [X[3] + 50, X[4] - 90]];
    ARR.forEach(([a, b], k) => { const t = at[HP.lab[k + 1]]; if (t != null) WB.arrow(a, y, b, y, t - 0.25, 0.3, q({ w: 5, head: 18 })); });
    return els;
  }

  // ---- the reply's seven steps (s06-s07): a chain of boxes.
  const CH = { y: 250, h: 100, w: 210, gap: 40, x0: 75, lab: ['take', 'fetch', 'chunk', 'embed', 'insert', 'mark done', 'ack'] };
  CH.cx = CH.lab.map((_, k) => CH.x0 + k * (CH.w + CH.gap) + CH.w / 2);
  // times: array of 7 start times. Returns label elements.
  function chain(times, o = {}) {
    const els = [];
    times.forEach((t, k) => { const x = CH.x0 + k * (CH.w + CH.gap);
      WB.rect(x, CH.y, CH.w, CH.h, t, o.d || 0.4, P(o, { w: o.w || 6 }));
      els.push(WB.text(CH.lab[k], x + CH.w / 2, CH.y + CH.h / 2 - 26, t + 0.15, { align: 'center', size: 42, dur: o.d ? o.d : undefined }));
      if (k) WB.arrow(x - CH.gap + 6, CH.y + CH.h / 2, x - 6, CH.y + CH.h / 2, t - 0.1, 0.15, P(o, { w: 4, head: 14 })); });
    return els;
  }

  // ---- the mini reply page at the top left (s06-s10): five lines, line k tinted. Heading to the right.
  const MR = { x: 80, y: 70, w: 96, h: 124 };
  function miniReply(k, t0, heading, o = {}) {
    const els = [], m = MR;
    DRAW.doc(m.x, m.y, m.w, m.h, t0, P(o, { w: 5, lines: 0 }));
    for (let i = 0; i < 5; i++) { const yy = m.y + 34 + i * 18;
      if (i === k) WB.fill(m.x + 8, yy - 8, m.w - 16, 16, t0 + 0.3, 0.3, 'var(--tint)', { opacity: 0.6, parent: o.parent });
      WB.line(m.x + 14, yy, m.x + m.w - 18, yy, t0 + 0.3 + i * 0.05, 0.12, P(o, { w: 4, color: i === k ? 'var(--ink)' : mu })); }
    if (heading) els.push(WB.text(heading, m.x + m.w + 30, m.y + 20, t0 + 0.2, { size: 56, cps: 26 }));
    return els;
  }

  // ---- the checklist clipboard (s11-s17): left side of the board, eight lines.
  const CL = { x: 90, y: 110, w: 680, h: 760, rows: 8, y0: 222, dy: 80, bx: 130 };
  const CL_LABELS = ['add or replace?', 'done mark after', 'crash after each step', 'retries', 'failed jobs', 'throughput', 'missed events', 'alerts and owner'];
  function clipboard(t0, done, o = {}) {
    const q = o.quick ? 0.4 : 1, c = CL;
    WB.rect(c.x, c.y, c.w, c.h, t0, 0.6 * q, { w: 7 });
    WB.rect(c.x + c.w / 2 - 90, c.y - 26, 180, 52, t0 + 0.3 * q, 0.3 * q, { w: 6 });
    const ys = [];
    for (let k = 0; k < c.rows; k++) { const y = c.y0 + k * c.dy; ys.push(y);
      WB.rect(c.bx, y - 22, 44, 44, t0 + (0.4 + k * 0.08) * q, 0.2 * q, { w: 5, amp: 0.6 });
      if (k < done) { WB.text(CL_LABELS[k], c.bx + 72, y - 25, t0 + 0.2 * q, { size: 40, color: mu, dur: 0.25 });
        DRAW.tick(c.bx + 2, y - 2, t0 + (0.5 + k * 0.05) * q, { w: 6, color: mu }); }
      else if (!(o.skip || []).includes(k)) WB.line(c.bx + 72, y, c.bx + 72 + (k % 2 ? 300 : 380), y, t0 + (0.45 + k * 0.08) * q, 0.25 * q, { w: 4, color: mu, amp: 0.8 }); }
    return ys;
  }
  function clipLine(k, t0, tTick, o = {}) {
    const c = CL, y = c.y0 + k * c.dy;
    const hl = WB.fill(c.x + 14, y - 36, c.w - 28, 72, t0 - 0.3, 0.4, 'var(--tint)', { opacity: 0.3 });
    const lab = WB.text(CL_LABELS[k], c.bx + 72, y - 25, t0, { size: 40 });
    if (tTick != null) DRAW.tick(c.bx + 2, y - 2, tTick, { w: 7 });
    return { hl, lab };
  }
  // At a scene's end (cut to the next line): the line's tint fades, so the next scene starts on the bare clipboard.
  function lineOut(L, t, T) { L.hl.style.opacity = 0.3 * (1 - MG.prog(t, T - 0.8, 0.6, 'inOutCubic')); }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, envTok, place, person, bot, keyIcon, fingerprint, bubble, warn,
    magnifier, hourglass, bolt, env, eye, queue, chunks, vec, bell, bug, die, card, HP, happy, CH, chain, MR, miniReply, CL, CL_LABELS, clipboard, clipLine, lineOut, mu, P };
})();
