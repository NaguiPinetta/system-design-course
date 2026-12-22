// Project-only drawings for Lesson 3.5 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the choir (s01-s03), the replication board (machines as databases holding data tokens:
// circle, square, triangle; a change is a token that travels along an arrow: s04-s14), the conflict-rules
// list on the left (s15-s19) and the course pipeline (lib/strip.js, s20; metadata store and index s21-s25).
// Some helpers are copied from Lessons 0.3 and 3.3.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)';

  // A fade layer: an SVG group plus its HTML labels. L.set(opacity).
  function layer(parent) {
    const g = WB.group(); if (parent) parent.appendChild(g);
    const els = [];
    const L = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }),
      text: (s, x, y, t0, o) => { const el = WB.text(s, x, y, t0, o); els.push(el); return el; },
      k: (el) => { if (el) els.push(el); return el; },
      set(op) { g.style.opacity = op; els.forEach((el) => (el.style.opacity = op)); } };
    return L;
  }
  // value from keyframes [[t, value, dur], ...] starting at `from`
  function fadeKeys(t, ks, from = 1) { let v = from; for (const [t1, to, d] of ks) v = v + (to - v) * MG.prog(t, t1, d == null ? 0.6 : d, 'inOutCubic'); return v; }

  function dashLine(x1, y1, x2, y2, t0, dur, o = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1), dash = o.dash || 22, gap = o.gap || 14;
    const n = Math.max(1, Math.floor((len + gap) / (dash + gap))), step = (len - n * dash) / Math.max(1, n - 1) + dash;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len, out = [];
    for (let k = 0; k < n; k++) {
      const a = k * (n > 1 ? step : 0), b = a + dash;
      out.push(WB.line(x1 + ux * a, y1 + uy * a, x1 + ux * Math.min(len, b), y1 + uy * Math.min(len, b), t0 + (dur * k) / n, Math.max(0.05, dur / n), P(o, { amp: 0.5 })));
    }
    return out;
  }
  function dashArrow(x1, y1, x2, y2, t0, dur, o = {}) {
    const L = o.head || 18, a = Math.atan2(y2 - y1, x2 - x1);
    dashLine(x1, y1, x2 - Math.cos(a) * 4, y2 - Math.sin(a) * 4, t0, dur, o);
    WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { amp: 0.5 }));
  }
  // Speech bubble with a tail at the lower left (o.tail = 'r' for lower right).
  function bubble(x, y, w, h, t0, o = {}) {
    const c = o.c || 20, th = o.th || 36, tw = th * 0.6, tl = o.tail === 'r' ? x + w * 0.7 : x + w * 0.25, dx = (o.tail === 'r' ? 1 : -1) * th * 0.72;
    WB.poly([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [tl + tw, y + h], [tl + dx, y + h + th], [tl - 4, y + h],
      [x + c, y + h], [x, y + h - c], [x, y + c], [x + c, y]], t0, 0.5, P(o, { amp: 1 }));
  }
  // A lightning zigzag between two points.
  function zigzag(x1, y1, x2, y2, t0, o = {}) {
    const n = o.n || 6, pts = [];
    const nx = -(y2 - y1), ny = x2 - x1, L = Math.hypot(nx, ny), a = o.amp || 22;
    for (let k = 0; k <= n; k++) { const f = k / n, s = k === 0 || k === n ? 0 : (k % 2 ? a : -a);
      pts.push([x1 + (x2 - x1) * f + (nx / L) * s, y1 + (y2 - y1) * f + (ny / L) * s]); }
    WB.poly(pts, t0, o.dur || 0.5, P(o, { amp: 0.4 }));
  }
  // A warning triangle with "!".
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx - 60 * s, cy + 50 * s], [cx, cy - 56 * s], [cx + 60 * s, cy + 50 * s]], t0, 0.45, P(o, { closed: true, amp: 0.8 }));
    WB.line(cx, cy - 20 * s, cx, cy + 14 * s, t0 + 0.4, 0.15, P(o, { w: (o.w || 6) + 1 }));
    WB.circle(cx, cy + 32 * s, 3 * s, t0 + 0.5, 0.1, P(o, { w: (o.w || 6) + 1 }));
  }
  // A stopwatch; returns the hand group (rotate it about cx, cy).
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    WB.line(cx, cy - r, cx, cy - r - 16, t0 + 0.35, 0.1, P(o));
    WB.line(cx - 16, cy - r - 18, cx + 16, cy - r - 18, t0 + 0.4, 0.1, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.7, t0 + 0.45, 0.2, P(o, { parent: g, w: 5 }));
    WB.circle(cx, cy, 6, t0 + 0.5, 0.1, P(o, { w: 5 }));
    return g;
  }
  // A clock face with hands at an hour h (0-12) and minute m; returns { hour, min } groups to rotate.
  function clockAt(cx, cy, r, h, m, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    const gh = WB.group(), gm = WB.group(); if (o.parent) { o.parent.appendChild(gh); o.parent.appendChild(gm); }
    WB.line(cx, cy, cx, cy - r * 0.5, t0 + 0.35, 0.15, P(o, { parent: gh, w: 6 }));
    WB.line(cx, cy, cx, cy - r * 0.78, t0 + 0.45, 0.15, P(o, { parent: gm, w: 4 }));
    gh.setAttribute('transform', `rotate(${(h % 12) * 30 + m * 0.5} ${cx} ${cy})`);
    gm.setAttribute('transform', `rotate(${m * 6} ${cx} ${cy})`);
    return { hour: gh, min: gm, set(hh, mm) { gh.setAttribute('transform', `rotate(${(hh % 12) * 30 + mm * 0.5} ${cx} ${cy})`); gm.setAttribute('transform', `rotate(${mm * 6} ${cx} ${cy})`); } };
  }
  // Padlock.
  function lock(cx, y, s, t0, o = {}) {
    const a = 26 * s, b = 42 * s, h = 54 * s;
    WB.path(`M${cx - a} ${y} L${cx - a} ${y - 14 * s} A${a} ${a} 0 0 1 ${cx + a} ${y - 14 * s} L${cx + a} ${y}`, t0, 0.3, P(o));
    WB.rect(cx - b, y, 2 * b, h, t0 + 0.2, 0.3, P(o)); WB.circle(cx, y + h * 0.45, 6 * s, t0 + 0.45, 0.12, P(o, { w: 4 }));
  }
  // A small flag on a pole (pole foot at x, y).
  function flag(x, y, s, t0, o = {}) {
    WB.line(x, y, x, y - 110 * s, t0, 0.25, P(o));
    WB.poly([[x, y - 110 * s], [x + 70 * s, y - 92 * s], [x, y - 70 * s]], t0 + 0.2, 0.3, P(o, { closed: true, amp: 0.6 }));
  }
  // A tag (label) shape pointing left with a hole.
  function tag(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y + h / 2], [x + 30, y], [x + w, y], [x + w, y + h], [x + 30, y + h]], t0, 0.4, P(o, { w: o.w || 5, closed: true, amp: 0.8 }));
    WB.circle(x + 28, y + h / 2, 6, t0 + 0.35, 0.12, P(o, { w: 4 }));
  }
  // A music note (head at x, y).
  function note(x, y, s, t0, o = {}) {
    WB.circle(x, y, 12 * s, t0, 0.2, P(o, { ry: 9 * s, w: o.w || 5, amp: 0.5 }));
    WB.line(x + 11 * s, y - 2 * s, x + 11 * s, y - 52 * s, t0 + 0.15, 0.15, P(o, { w: o.w || 5 }));
    WB.path(`M${x + 11 * s} ${y - 52 * s} Q${x + 30 * s} ${y - 42 * s} ${x + 26 * s} ${y - 26 * s}`, t0 + 0.28, 0.12, P(o, { w: o.w || 5 }));
  }
  // A singer seen from the front: head and shoulders. o.mouth draws an open mouth.
  function singer(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 20 * s, t0, 0.25, P(o, { w: o.w || 5 }));
    WB.path(`M${cx - 36 * s} ${cy + 64 * s} Q${cx - 34 * s} ${cy + 24 * s} ${cx} ${cy + 24 * s} Q${cx + 34 * s} ${cy + 24 * s} ${cx + 36 * s} ${cy + 64 * s}`, t0 + 0.15, 0.25, P(o, { w: o.w || 5 }));
    if (o.mouth !== false) WB.circle(cx, cy + 7 * s, 4 * s, t0 + 0.3, 0.1, P(o, { w: 3, amp: 0.3 }));
  }
  // A music sheet: page with staff lines (an arrangement). Returns nothing.
  function sheet(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o, { w: o.w || 5 }));
    [0, 1, 2, 3].forEach((k) => WB.line(x + 12, y + h * (0.28 + k * 0.16), x + w - 12, y + h * (0.28 + k * 0.16), t0 + 0.3 + k * 0.06, 0.15, P(o, { w: 3, color: mu })));
  }
  // A conductor: a stick person with a raised baton (feet at y). Returns the baton group (rotate about the hand).
  function conductor(x, y, s, t0, o = {}) {
    const top = y - 180 * s;
    WB.circle(x, top + 26 * s, 26 * s, t0, 0.3, P(o, { w: 7 }));
    WB.line(x, top + 52 * s, x, top + 136 * s, t0 + 0.25, 0.25, P(o, { w: 7 }));
    WB.poly([[x - 40 * s, top + 100 * s], [x, top + 74 * s], [x + 44 * s, top + 60 * s]], t0 + 0.4, 0.2, P(o, { w: 7, amp: 0.6 }));
    WB.poly([[x - 32 * s, y], [x, top + 136 * s], [x + 32 * s, y]], t0 + 0.5, 0.25, P(o, { w: 7, amp: 0.6 }));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(x + 44 * s, top + 60 * s, x + 96 * s, top + 10 * s, t0 + 0.6, 0.2, P(o, { parent: g, w: 4 }));
    return { g, hand: [x + 44 * s, top + 60 * s] };
  }

  // ---- data tokens: filled shapes positioned every frame. kind: circle, square, tri, diamond.
  function shapeD(kind, r) {
    if (kind === 'circle') return `M${-r} 0 A${r} ${r} 0 1 0 ${r} 0 A${r} ${r} 0 1 0 ${-r} 0 Z`;
    if (kind === 'square') return `M${-r * 0.88} ${-r * 0.88} H${r * 0.88} V${r * 0.88} H${-r * 0.88} Z`;
    if (kind === 'tri') return `M0 ${-r * 1.1} L${r * 1.05} ${r * 0.8} L${-r * 1.05} ${r * 0.8} Z`;
    return `M0 ${-r * 1.15} L${r} 0 L0 ${r * 1.15} L${-r} 0 Z`;
  }
  function token(kind, r, parent, o = {}) {
    const el = document.createElementNS(NS, 'path');
    el.setAttribute('d', shapeD(kind, r));
    el.setAttribute('fill', o.fill || 'var(--tint)'); el.setAttribute('fill-opacity', o.fo == null ? 0.55 : o.fo);
    el.setAttribute('stroke', o.stroke || 'var(--ink)'); el.setAttribute('stroke-width', o.w || 4); el.setAttribute('stroke-linejoin', 'round');
    (parent || WB.group()).appendChild(el); el.style.opacity = 0;
    return { el, set(x, y, op = 1, sc = 1) { el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})`); el.style.opacity = op; } };
  }
  // Token travel: at time t, a token that leaves (x1,y1) at t1 and arrives at (x2,y2) at t1+d; hidden before
  // tShow (default t1 - 0.2), stays at the end, fades out from tOut.
  function travel(tk, t, x1, y1, x2, y2, t1, d, o = {}) {
    const tShow = o.show == null ? t1 - 0.25 : o.show, tOut = o.out == null ? Infinity : o.out;
    const p = MG.prog(t, t1, d, 'inOutCubic');
    const op = MG.prog(t, tShow, 0.2, 'linear') * (1 - MG.prog(t, tOut, 0.4, 'linear')) * (o.op == null ? 1 : o.op);
    const pop = 1 + 0.35 * Math.sin(Math.PI * MG.prog(t, t1 + d, 0.3, 'linear'));
    tk.set(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p - (o.arc || 0) * Math.sin(Math.PI * p), op, (o.sc || 1) * pop);
  }

  // A database with a label below; returns { cx, y, w, h, mid, label }.
  function dbL(cx, y, w, h, label, t0, o = {}) {
    DRAW.db(cx, y, w, h, t0, o);
    const ry = Math.max(12, w * 0.14);
    const el = label ? WB.text(label, cx + (o.ldx || 0), y + h + ry + 8 + (o.ldy || 0), t0 + 0.5, { align: 'center', size: o.size || 40, color: o.lcolor }) : null;
    return { cx, y, w, h, ry, mid: y + h * 0.55, label: el };
  }

  // A rounded crack across a box (failure): a zigzag line.
  const crack = (x1, y1, x2, y2, t0, o = {}) => zigzag(x1, y1, x2, y2, t0, { n: 5, amp: 14, dur: 0.35, w: 8, ...o });

  // A tinted highlight that fades (not wipes); returns the element.
  function glow(x, y, w, h, parent, rx = 10) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }

  // ---- the conflict-rules list (s15-s19), on the left. o.d scales draw times; returns { rows, y }.
  const RULES = ['last writer wins', 'merge', 'ask a person', 'avoid conflicts'];
  const RY = [250, 400, 550, 700];
  function rules(t0, o = {}) {
    const s = o.d == null ? 1 : o.d, L = o.L || layer(), at = (k) => t0 + k * s;
    L.text('conflict rules', 300, 90, at(0), { align: 'center', size: 54, dur: 0.6 * s + 0.1 });
    WB.line(130, 162, 470, 162, at(0.5), 0.3 * s, L.o({ w: 5, color: mu }));
    const rows = RULES.map((str, i) => {
      const y = RY[i], ti = o.times ? o.times[i] : at(0.8 + i * 0.35);
      const R = layer(L.g); L.k(null);
      // icons
      const cx = 115, cy = y + 30, q = R.o({ w: 5 });
      if (i === 0) { WB.circle(cx, cy, 30, ti, 0.3, q); WB.line(cx, cy, cx, cy - 18, ti + 0.25, 0.1, q); WB.line(cx, cy, cx + 14, cy, ti + 0.3, 0.1, q); }
      if (i === 1) { WB.arrow(cx - 34, cy - 26, cx - 2, cy, ti, 0.2, R.o({ w: 5, head: 12 })); WB.line(cx - 34, cy + 26, cx - 2, cy, ti + 0.1, 0.2, q); WB.arrow(cx - 2, cy, cx + 34, cy, ti + 0.25, 0.15, R.o({ w: 5, head: 12 })); }
      if (i === 2) { WB.circle(cx, cy - 14, 14, ti, 0.2, q); WB.path(`M${cx - 28} ${cy + 32} Q${cx} ${cy - 6} ${cx + 28} ${cy + 32}`, ti + 0.15, 0.2, q); }
      if (i === 3) { WB.circle(cx, cy, 28, ti, 0.3, q); WB.line(cx - 20, cy + 20, cx + 20, cy - 20, ti + 0.25, 0.12, q); }
      const el = R.text(str, 170, y, ti + 0.1, { size: 44, dur: Math.max(0.2, str.length * 0.04 * Math.min(1, s * 2)) });
      return { R, el, y, glow: glow(70, y - 12, 470, 84, R.g) };
    });
    return { L, rows, set(t, active, op = 1) { L.set(op); rows.forEach((r, i) => { r.R.set(op * (active < 0 || i === active ? 1 : 0.4)); r.glow.style.opacity = i === active ? 0.3 : 0; }); } };
  }

  window.S5 = { layer, fadeKeys, dashLine, dashArrow, bubble, zigzag, warn, stopwatch, clockAt, lock, flag, tag, note, singer, sheet, conductor,
    token, travel, dbL, crack, glow, rules, RY, mu };
})();
