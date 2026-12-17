// Lesson 1.6 drawings shared by several shots (project-only; not a kit file, sync.sh leaves it alone).
// Load after wb.js and draw.js. Everything takes a start time t0 and draws with WB, so it stays a function of t.
// Generic helpers copied from l1-2 / l0-3 / l1-4 (dashed shapes, fader, bubble, chip, program, terminal, globe).
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)';

  // Word index of the k-th time (1-based) `phrase` is said in scene `key`: use as A(phrase, nth(key, phrase, k)).
  function nth(key, phrase, k) {
    const ws = NARR.words(key).words, p = phrase.toLowerCase().split(/\s+/);
    const norm = (s) => s.toLowerCase().replace(/[^a-z']/g, '');
    let c = 0;
    for (let i = 0; i <= ws.length - p.length; i++)
      if (p.every((x, j) => norm(ws[i + j].w) === norm(x)) && ++c === k) return i;
    throw new Error('occurrence not found: ' + phrase + ' #' + k);
  }

  function dashLine(x1, y1, x2, y2, t0, dur, o = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1), dash = o.dash || 24, gap = o.gap || 16;
    const n = Math.max(1, Math.floor((len + gap) / (dash + gap))), step = (len - n * dash) / Math.max(1, n - 1) + dash;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    for (let k = 0; k < n; k++) {
      const a = k * (n > 1 ? step : 0), b = a + dash;
      WB.line(x1 + ux * a, y1 + uy * a, x1 + ux * Math.min(len, b), y1 + uy * Math.min(len, b), t0 + (dur * k) / n, Math.max(0.06, dur / n), P(o, { amp: 0.6 }));
    }
  }
  function dashArrow(x1, y1, x2, y2, t0, dur, o = {}) {
    const L = o.head || 20, a = Math.atan2(y2 - y1, x2 - x1);
    dashLine(x1, y1, x2 - Math.cos(a) * 4, y2 - Math.sin(a) * 4, t0, dur, o);
    WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.18, P(o, { amp: 0.6 }));
  }
  function dashRect(x, y, w, h, t0, dur, o = {}) {
    const per = 2 * (w + h), d = (s) => (dur * s) / per;
    dashLine(x, y, x + w, y, t0, d(w), o); dashLine(x + w, y, x + w, y + h, t0 + d(w), d(h), o);
    dashLine(x + w, y + h, x, y + h, t0 + d(w + h), d(w), o); dashLine(x, y + h, x, y, t0 + d(2 * w + h), d(h), o);
  }

  // Groups that fade out (or dim) together, SVG strokes and HTML labels alike.
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }), k: (el) => (el && (Array.isArray(el) ? els.push(...el) : els.push(el)), el),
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

  // Speech bubble with a tail ending at (tx, ty).
  function bubble(x, y, w, h, tx, ty, t0, o = {}) {
    const bx = Math.max(x + 30, Math.min(x + w - 90, tx - 30));
    if (ty > y + h) WB.poly([[bx, y + h], [x, y + h], [x, y], [x + w, y], [x + w, y + h], [bx + 60, y + h], [tx, ty], [bx, y + h]], t0, o.dur || 0.6, P(o, { amp: 1.4 }));
    else WB.poly([[bx, y], [x, y], [x, y + h], [x + w, y + h], [x + w, y], [bx + 60, y], [tx, ty], [bx, y]], t0, o.dur || 0.6, P(o, { amp: 1.4 }));
  }
  // Warning triangle with "!". Returns the "!" label.
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 46 * s], [cx + 52 * s, cy + 40 * s], [cx - 52 * s, cy + 40 * s]], t0, 0.45, P(o, { closed: true, amp: 1 }));
    return WB.text('!', cx, cy - 36 * s, t0 + 0.35, { align: 'center', size: Math.max(34, Math.round(60 * s)), color: o.color, dur: 0.15 });
  }
  function envelope(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    WB.poly([[x, y], [x + w / 2, y + h * 0.48], [x + w, y]], t0 + 0.4, 0.35, P(o, { amp: 1 }));
  }
  function magnifier(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 4 }));
  }
  // A dot that travels along a polyline: returns update(t, t0, dur, stay).
  function dot(pts, o = {}) {
    const g = o.parent || WB.group(), c = document.createElementNS(NS, 'circle');
    c.setAttribute('r', o.r || 14); c.setAttribute('fill', o.color || 'var(--accent)'); g.appendChild(c);
    const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = seg.reduce((a, b) => a + b, 0);
    return (t, t0, dur, stay = false) => {
      const p = MG.prog(t, t0, dur, 'inOutSine');
      c.style.visibility = t >= t0 && (stay || t <= t0 + dur + 0.2) ? 'visible' : 'hidden';
      let d = p * tot, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const f = seg[i] ? Math.min(1, d / seg[i]) : 0;
      c.setAttribute('cx', pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f); c.setAttribute('cy', pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f);
      return c;
    };
  }
  // A tinted rect that fades rather than wipes; set .style.opacity in render.
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  // A program: a window (frame + title bar + dots) with a label in its body. Returns the label element.
  function program(x, y, w, h, label, t0, o = {}) {
    const d = o.d == null ? 1 : o.d;
    WB.rect(x, y, w, h, t0, 0.5 * d, P(o, { w: o.w || 6 }));
    WB.line(x, y + 44, x + w, y + 44, t0 + 0.4 * d, 0.2 * d, P(o, { w: 4 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 26 + k * 26, y + 22, 7, t0 + 0.5 * d + k * 0.05, 0.12, P(o, { w: 4 })));
    if (!label) return null;
    const size = o.size || 44;
    return WB.text(label, x + w / 2, y + 44 + (h - 44) / 2 - size * 0.62, t0 + 0.35 * d, { align: 'center', size, color: o.color, dur: o.ldur });
  }
  // A label in a box ("chip"), left edge x (or centre if o.center), centred on cy. Width measured from the label.
  function chip(x, cy, str, t0, o = {}) {
    const size = o.size || 40, el = WB.text(str, x + 22, cy - size * 0.62, t0 + 0.15, { size, color: o.color, cls: o.cls, dur: o.ldur });
    const w = Math.ceil(el.getBoundingClientRect().width) + 44, h = size + 30;
    if (o.center) { x -= w / 2; el.style.left = x + 22 + 'px'; }
    if (o.bg) WB.fill(x, cy - h / 2, w, h, t0, 0.2, 'var(--ground)', { opacity: 1, parent: o.parent });
    WB.rect(x, cy - h / 2, w, h, t0, o.dur || 0.4, P(o, { w: o.w || 4, color: o.stroke || o.color }));
    if (o.fill) WB.fill(x + 3, cy - h / 2 + 3, w - 6, h - 6, t0 + 0.3, 0.3, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    return { el, w, x, h };
  }
  // A terminal window. Returns its text area.
  function terminal(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.6, P(o, { w: 7 }));
    WB.line(x, y + 54, x + w, y + 54, t0 + 0.45, 0.25, P(o, { w: 5 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 30 + k * 30, y + 27, 8, t0 + 0.55 + k * 0.05, 0.12, P(o, { w: 4 })));
    return { x: x + 30, y: y + 74, w: w - 60, h: h - 94 };
  }
  function globe(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    WB.circle(cx, cy, r, t0 + 0.35, 0.35, P(o, { w: 4, ry: r * 0.32, amp: 1 }));
    WB.circle(cx, cy, r * 0.42, t0 + 0.5, 0.35, P(o, { w: 4, ry: r, amp: 1 }));
  }
  // An hourglass (time to live), centred at (cx, cy), height 2h. Returns a sand rect pair updater: sand(t, f) with f 0..1 run out.
  function hourglass(cx, cy, h, t0, o = {}) {
    const w = h * 0.62, d = o.d == null ? 1 : o.d;
    WB.line(cx - w - 8, cy - h, cx + w + 8, cy - h, t0, 0.2 * d, P(o));
    WB.line(cx - w - 8, cy + h, cx + w + 8, cy + h, t0 + 0.1 * d, 0.2 * d, P(o));
    WB.poly([[cx - w, cy - h], [cx - 6, cy - 4], [cx - 6, cy + 4], [cx - w, cy + h]], t0 + 0.2 * d, 0.35 * d, P(o, { amp: 0.8 }));
    WB.poly([[cx + w, cy - h], [cx + 6, cy - 4], [cx + 6, cy + 4], [cx + w, cy + h]], t0 + 0.25 * d, 0.35 * d, P(o, { amp: 0.8 }));
    // sand: top triangle shrinks, bottom grows (filled tint paths)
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
  // An open book (the directory), centred at (cx, cy), width 2w.
  function book(cx, cy, w, t0, o = {}) {
    const h = w * 0.72, d = o.d == null ? 1 : o.d;
    WB.path(`M${cx} ${cy - h / 2 + 10} Q${cx - w * 0.5} ${cy - h / 2 - 16} ${cx - w} ${cy - h / 2 + 6} L${cx - w} ${cy + h / 2} Q${cx - w * 0.5} ${cy + h / 2 - 22} ${cx} ${cy + h / 2 + 4} Z`, t0, 0.5 * d, P(o));
    WB.path(`M${cx} ${cy - h / 2 + 10} Q${cx + w * 0.5} ${cy - h / 2 - 16} ${cx + w} ${cy - h / 2 + 6} L${cx + w} ${cy + h / 2} Q${cx + w * 0.5} ${cy + h / 2 - 22} ${cx} ${cy + h / 2 + 4} Z`, t0 + 0.3 * d, 0.5 * d, P(o));
    if (o.lines !== false) for (let k = 0; k < 3; k++) {
      const yy = cy - h / 2 + h * (0.32 + k * 0.2);
      WB.line(cx - w * 0.8, yy, cx - w * 0.2, yy - 4, t0 + 0.6 * d + k * 0.08, 0.15, P(o, { w: 4, color: mu }));
      WB.line(cx + w * 0.2, yy - 4, cx + w * 0.8, yy, t0 + 0.7 * d + k * 0.08, 0.15, P(o, { w: 4, color: mu }));
    }
  }
  // A small sticky note ("a copy kept in memory"): square with a folded corner and two lines.
  // Speech bubble with its tail on the right edge, pointing right at (x + w + 44, y + h / 2).
  function sideBubble(x, y, w, h, t0, o = {}) {
    const R = o.left ? [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y + h * 0.7], [x - 44, y + h * 0.5], [x, y + h * 0.3]]
      : [[x, y], [x + w, y], [x + w, y + h * 0.3], [x + w + 44, y + h * 0.5], [x + w, y + h * 0.7], [x + w, y + h], [x, y + h]];
    WB.poly(R, t0, o.dur || 0.6, P(o, { closed: true, amp: 1.2 }));
  }
  function note(x, y, s, t0, o = {}) {
    const c = s * 0.28, d = o.d == null ? 1 : o.d;
    WB.poly([[x, y], [x + s, y], [x + s, y + s - c], [x + s - c, y + s], [x, y + s], [x, y]], t0, 0.35 * d, P(o, { w: o.w || 5, amp: 0.8 }));
    WB.poly([[x + s, y + s - c], [x + s - c, y + s - c], [x + s - c, y + s]], t0 + 0.3 * d, 0.12, P(o, { w: 4, amp: 0.4 }));
    if (o.lines === false) return;
    WB.line(x + s * 0.18, y + s * 0.35, x + s * 0.8, y + s * 0.35, t0 + 0.35 * d, 0.12, P(o, { w: 4, color: mu }));
    WB.line(x + s * 0.18, y + s * 0.58, x + s * 0.6, y + s * 0.58, t0 + 0.42 * d, 0.12, P(o, { w: 4, color: mu }));
  }
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.35, 0.1, P(o)); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t0 + 0.45, 0.15, P(o, { w: 5 }));
  }
  // An address tag: the long number nobody remembers. Never real digits: '#' stands in.
  const ADDR = '##.###.#.##';
  const NAME = 'search.example.com';

  // ---- The lookup board (s03-s05): your computer (program + operating system), the resolver, and three servers.
  // at: { comp, program, os, resolver, root, com, auth } start times (missing = not drawn); d scales durations.
  const LK = {
    prog: { x: 100, y: 290, w: 340, h: 170 }, os: { x: 100, y: 545, w: 340, h: 185 },
    res: { x: 650, y: 440, w: 230, h: 150 },
    srv: { root: { x: 1340, y: 120 }, com: { x: 1340, y: 395 }, auth: { x: 1340, y: 670 } }, SW: 210, SH: 120,
  };
  function lookupBoard(at, o = {}) {
    const d = o.d == null ? 1 : o.d, g = o.parent, q = (e = {}) => P({ parent: g }, e), els = [];
    const tx = (str, x, y, t, e = {}) => { const el = WB.text(str, x, y, t, { align: 'center', size: 40, dur: Math.max(0.12, 0.4 * d), ...e }); els.push(el); return el; };
    if (at.comp != null) { dashRect(70, 240, 400, 520, at.comp, 1.0 * d, q({ w: 4, color: mu, dash: 18, gap: 12 }));
      tx('your computer', 270, 760, at.comp + 0.3 * d, { size: 36, color: mu }); }
    if (at.program != null) { const p = LK.prog; els.push(program(p.x, p.y, p.w, p.h, 'program', at.program, { parent: g, d, ldur: Math.max(0.12, 0.4 * d) })); }
    if (at.os != null) { const p = LK.os; WB.rect(p.x, p.y, p.w, p.h, at.os, 0.45 * d, q());
      tx('operating system', p.x + p.w / 2, p.y + 18, at.os + 0.25 * d, { size: 38 });
      WB.arrow(270, 468, 270, 538, at.os - 0.2 * d, 0.25 * d, q({ w: 5, head: 16 })); }
    if (at.resolver != null) { const r = LK.res; DRAW.server(r.x, r.y, r.w, r.h, at.resolver, { parent: g, w: 6 });
      tx('resolver', r.x + r.w / 2, r.y + r.h + 10, at.resolver + 0.4 * d, { size: 44 }); }
    const names = { root: 'root', com: '.com', auth: 'example.com' };
    ['root', 'com', 'auth'].forEach((k) => { if (at[k] == null) return; const s = LK.srv[k];
      DRAW.server(s.x, s.y, LK.SW, LK.SH, at[k], { parent: g, w: 6 });
      tx(names[k], s.x + LK.SW + 26, s.y + 10, at[k] + 0.35 * d, { size: 44, align: 'left' });
      if (k === 'auth') tx('authoritative', s.x + LK.SW + 26, s.y + 64, (at.authLabel != null ? at.authLabel : at[k] + 0.5 * d), { size: 34, color: mu, align: 'left' }); });
    return { els };
  }
  // align:'left' is not a WB option: undo the centring for those labels.
  const _text = WB.text;
  WB.text = function (str, x, y, s, o = {}) { const el = _text(str, x, y, s, o); if (o.align === 'left') { el.style.transform = ''; el.style.textAlign = 'left'; } return el; };

  // ---- Our pipeline parts for s13, s14, s16: a box with a name. Returns the label.
  function part(x, y, w, h, label, t0, o = {}) { return DRAW.box(x, y, w, h, label, t0, P(o, { size: o.size || 40 })); }

  // ---- One half of the time-to-live board (s08 long on the left, s09 short on the right). ox: x offset.
  // c: { label, span, big, n, look, fast, sw: switch time, swDur }. at: { head, clients, dns, look, fast, change, day, warn }.
  // Returns { old, neu, els } where old/neu are groups the scene fades (arrow to the old server, arrow to the new one).
  function ttlSide(ox, c, at, o = {}) {
    const g = o.parent, q = (e = {}) => P({ parent: g }, e), els = [];
    const tx = (str, x, y, t, e = {}) => { const el = WB.text(str, ox + x, y, t, { size: 40, ...e }); els.push(el); return el; };
    const X = (x) => ox + x;
    const sand = hourglass(X(140), 170, c.big ? 84 : 46, at.head, q({ w: 6 }));
    tx(c.label, 260, 84, at.head + 0.2, { size: 64 });
    tx(c.span, 262, 172, at.head + 0.6, { size: 44, color: mu });
    [120, 200, 280].forEach((x, k) => DRAW.person(X(x), 584, at.clients + k * 0.15, { s: 0.72, w: 5, parent: g }));
    DRAW.server(X(560), 300, 200, 120, at.dns, { parent: g, w: 6 });
    tx('DNS', 660, 432, at.dns + 0.3, { align: 'center', size: 44 });
    for (let k = 0; k < c.n; k++) { const f = c.n > 1 ? k / (c.n - 1) : 0.5;
      WB.arrow(X(330), 480 - 90 * f, X(548), 420 - 70 * f, at.look + k * 0.18, 0.3, q({ w: 4, head: 14 })); }
    tx(c.look, 450, 478, at.look + 0.2, { align: 'center', size: 38, color: mu });
    if (at.fast != null) { stopwatch(X(850), 370, 42, at.fast, q({ w: 5 })); tx('faster', 850, 428, at.fast + 0.3, { align: 'center', size: 38, color: mu }); }
    if (at.change != null) {
      server(X(330), 650, 170, 100, at.change - 0.6); server(X(620), 650, 170, 100, at.change);
      tx('old', 415, 760, at.change - 0.4, { align: 'center', size: 38, color: mu });
      tx('new', 705, 760, at.change + 0.3, { align: 'center', size: 40, cls: o.accentNew ? 'accent' : '' });
    }
    function server(x, y, w, h, t) { DRAW.server(x, y, w, h, t, { parent: g, w: 5 }); }
    const old = WB.group(), neu = WB.group();
    if (g) { g.appendChild(old); g.appendChild(neu); }
    WB.arrow(X(220), 604, X(390), 642, at.oldArrow, 0.3, { w: 5, head: 16, parent: old });
    WB.arrow(X(240), 604, X(650), 644, c.sw, c.swDur || 0.4, { w: 5, head: 16, parent: neu, color: o.accentNew ? 'var(--accent)' : 'var(--ink)' });
    if (at.day != null) tx(c.dayLabel, 560, 824, at.day, { align: 'center', size: 38, color: mu });
    let bang = null;
    if (at.warn != null) bang = warn(X(830), 296, 0.8, at.warn, q({ w: 6, color: 'var(--accent)' }));
    if (bang) els.push(bang);
    return { old, neu, els, sand };
  }

  window.S = { ttlSide, nth, dashLine, dashArrow, dashRect, fader, bubble, warn, envelope, magnifier, dot, glow, program, chip, terminal, globe,
    hourglass, book, note, sideBubble, stopwatch, ADDR, NAME, LK, lookupBoard, part, mu };
})();
