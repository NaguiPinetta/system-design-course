// Project-only drawings for Lesson 3.1 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Some helpers are copied from Lesson 0.3 (lib/l03.js), Lesson 2.4 (lib/scene.js) and Lesson 0.4 (lib/strip.js,
// appended at the end as STRIP), so the course looks alike.
// The lesson's visual threads:
//   - the two opening-hours whiteboards (S.board, s01-s05): front door and back office;
//   - the copies (S.copy: a database with the page it holds; tinted page = the latest version), s07-s14, s24;
//   - the pipeline strip (STRIP, s15, s17, s18);
//   - the two panels "content" and "permissions" with a slider "answer ... current" (S.panels, s19-s22).
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)';

  // A fade layer: an SVG group plus its HTML labels. L.set(opacity, transform?).
  function layer(parent) {
    const g = WB.group(), els = [];
    if (parent) parent.appendChild(g);
    const L = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }),
      text: (s, x, y, t0, o) => { const el = WB.text(s, x, y, t0, o); els.push(el); return el; },
      k: (el) => { if (el) els.push(el); return el; },
      set(op, tf) { g.style.opacity = op; els.forEach((el) => (el.style.opacity = op)); if (tf != null) g.setAttribute('transform', tf); } };
    return L;
  }
  // fade value from keyframes [[t, value, dur], ...] starting at `from` (1)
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
    const L = o.head || 20, a = Math.atan2(y2 - y1, x2 - x1);
    dashLine(x1, y1, x2 - Math.cos(a) * 4, y2 - Math.sin(a) * 4, t0, dur, o);
    WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.18, P(o, { amp: 0.6 }));
  }
  // Tinted rect that the scene fades itself (no wipe). Returns the element.
  function glow(x, y, w, h, parent, rx = 8, color = 'var(--tint)') {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: color }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0;
    let p = parent; if (!p) { const svg = document.querySelector('svg'); p = document.createElementNS(NS, 'g'); svg.insertBefore(p, svg.firstChild); }
    p.insertBefore(el, p.firstChild); return el;
  }
  // A filled dot the scene moves and fades. Returns the element.
  function dot(cx, cy, r, parent, color = 'var(--accent)') {
    const el = document.createElementNS(NS, 'circle');
    Object.entries({ cx, cy, r, fill: color }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; (parent || document.querySelector('svg')).appendChild(el); return el;
  }
  // A clock whose hands the scene turns: returns { m, h } groups (rotate about cx, cy).
  function clock(cx, cy, r, t0, o = {}) {
    const d = o.d == null ? 1 : o.d;
    WB.circle(cx, cy, r, t0, 0.4 * d, P(o));
    const m = WB.group(), h = WB.group(); const par = o.parent || null;
    if (par) { par.appendChild(m); par.appendChild(h); }
    WB.line(cx, cy, cx, cy - r * 0.7, t0 + 0.3 * d, 0.15 * d, P(o, { w: Math.max(4, (o.w || 6) - 1), parent: m }));
    WB.line(cx, cy, cx + r * 0.45, cy, t0 + 0.4 * d, 0.15 * d, P(o, { w: Math.max(4, (o.w || 6) - 1), parent: h }));
    return { m, h, turn(t, a, b) { m.setAttribute('transform', `rotate(${a} ${cx} ${cy})`); h.setAttribute('transform', `rotate(${b == null ? a / 12 : b} ${cx} ${cy})`); } };
  }
  // Speech bubble with a tail at the lower left (o.tail = 'r' for lower right).
  function bubble(x, y, w, h, t0, o = {}) {
    const c = 20, tl = o.tail === 'r' ? x + w * 0.72 : x + w * 0.24, dx = o.tail === 'r' ? 28 : -28;
    WB.poly([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [tl + 22, y + h], [tl + dx, y + h + 36], [tl - 6, y + h],
      [x + c, y + h], [x, y + h - c], [x, y + c], [x + c, y]], t0, o.dur || 0.5, P(o, { amp: 1 }));
  }
  // A padlock: shackle on top of a body (cx, y = top of the body). The shackle is its own group (open it by moving it).
  function lock(cx, y, s, t0, o = {}) {
    const a = 28 * s, b = 46 * s, h = 60 * s;
    const sh = WB.group(); if (o.parent) o.parent.appendChild(sh);
    WB.path(`M${cx - a} ${y} L${cx - a} ${y - 16 * s} A${a} ${a} 0 0 1 ${cx + a} ${y - 16 * s} L${cx + a} ${y}`, t0, 0.35, P(o, { parent: sh }));
    WB.rect(cx - b, y, 2 * b, h, t0 + 0.25, 0.35, P(o));
    WB.circle(cx, y + h * 0.42, 7 * s, t0 + 0.55, 0.15, P(o, { w: 4 }));
    return sh;
  }
  // A no-entry sign (refuse).
  function noEntry(cx, cy, r, t0, o = {}) { WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.line(cx - r * 0.6, cy, cx + r * 0.6, cy, t0 + 0.35, 0.2, P(o, { w: (o.w || 6) + 3 })); }
  // A house outline (going home), base centre (x, y).
  function house(x, y, s, t0, o = {}) {
    const w = 120 * s, h = 90 * s;
    WB.poly([[x - w / 2, y], [x - w / 2, y - h], [x, y - h - 60 * s], [x + w / 2, y - h], [x + w / 2, y], [x - w / 2, y]], t0, 0.5, P(o, { amp: 1 }));
    WB.rect(x - 16 * s, y - 50 * s, 32 * s, 50 * s, t0 + 0.4, 0.2, P(o, { w: 5 }));
  }
  // A phone handset with ring lines.
  function phone(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 26 * s, cy - 46 * s, 52 * s, 92 * s, t0, 0.35, P(o));
    WB.line(cx - 10 * s, cy + 32 * s, cx + 10 * s, cy + 32 * s, t0 + 0.3, 0.1, P(o, { w: 4 }));
  }
  function rings(cx, cy, s, t0, o = {}) {
    [0, 1].forEach((k) => {
      const r = (44 + k * 22) * s;
      WB.path(`M${cx + r * Math.cos(-0.6)} ${cy + r * Math.sin(-0.6)} A${r} ${r} 0 0 1 ${cx + r * Math.cos(0.6)} ${cy + r * Math.sin(0.6)}`, t0 + k * 0.12, 0.2, P(o, { w: 4 }));
      WB.path(`M${cx - r * Math.cos(-0.6)} ${cy + r * Math.sin(-0.6)} A${r} ${r} 0 0 0 ${cx - r * Math.cos(0.6)} ${cy + r * Math.sin(0.6)}`, t0 + k * 0.12, 0.2, P(o, { w: 4 }));
    });
  }
  // A not-equal sign.
  function neq(cx, cy, s, t0, o = {}) {
    WB.line(cx - 40 * s, cy - 14 * s, cx + 40 * s, cy - 14 * s, t0, 0.15, P(o, { w: o.w || 8 }));
    WB.line(cx - 40 * s, cy + 14 * s, cx + 40 * s, cy + 14 * s, t0 + 0.12, 0.15, P(o, { w: o.w || 8 }));
    WB.line(cx + 18 * s, cy - 40 * s, cx - 18 * s, cy + 40 * s, t0 + 0.26, 0.15, P(o, { w: o.w || 8 }));
  }
  function eq(cx, cy, s, t0, o = {}) {
    WB.line(cx - 34 * s, cy - 12 * s, cx + 34 * s, cy - 12 * s, t0, 0.15, P(o, { w: o.w || 7 }));
    WB.line(cx - 34 * s, cy + 12 * s, cx + 34 * s, cy + 12 * s, t0 + 0.12, 0.15, P(o, { w: o.w || 7 }));
  }
  // A small person (feet at y), s = scale; same build as DRAW.person.
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, o);
  // A tick and a cross.
  const tick = (x, y, t0, o = {}) => WB.poly([[x, y], [x + 16, y + 20], [x + 46, y - 22]], t0, 0.3, P(o, { w: o.w || 8, amp: 0.5 }));
  function cross(x, y, s, t0, o = {}) { WB.line(x - s, y - s, x + s, y + s, t0, 0.2, P(o, { w: o.w || 8 })); WB.line(x + s, y - s, x - s, y + s, t0 + 0.15, 0.2, P(o, { w: o.w || 8 })); }
  // A circular "busy" arrow (spinner), drawn as an arc with a head.
  function spinner(cx, cy, r, t0, o = {}) {
    const pts = [...Array(15)].map((_, k) => { const a = -0.3 + k * (Math.PI * 1.6) / 14; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.8), t0, 0.5, P(o));
    const [ex, ey] = pts[pts.length - 1], a = -0.3 + Math.PI * 1.6 + Math.PI / 2;
    WB.poly([[ex - 18 * Math.cos(a - 0.6), ey - 18 * Math.sin(a - 0.6)], [ex, ey], [ex - 18 * Math.cos(a + 0.6), ey - 18 * Math.sin(a + 0.6)]], t0 + 0.5, 0.15, P(o, { amp: 0.4 }));
  }
  // A pencil pointing down-left, tip at (x, y).
  function pencil(x, y, s, t0, o = {}) {
    const L = 120 * s, W = 22 * s, a = -Math.PI / 4, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const tipL = 30 * s, b = [x + ux * tipL, y + uy * tipL];
    const c1 = [b[0] + nx * W / 2, b[1] + ny * W / 2], c2 = [b[0] - nx * W / 2, b[1] - ny * W / 2];
    const e1 = [c1[0] + ux * L, c1[1] + uy * L], e2 = [c2[0] + ux * L, c2[1] + uy * L];
    WB.poly([[x, y], c1, e1, e2, c2, [x, y]], t0, 0.45, P(o, { amp: 0.6 }));
  }

  // ---- thread 1: the opening-hours whiteboard ----
  // Board at (x, y, w, h): a frame, a "hours" heading, two rows of writing and a Saturday row with a clock.
  // Returns { clock, sat: [x, y, w, h] of the Saturday row, els }. o.d scales draw times (small = quick redraw).
  function board(x, y, w, h, t0, o = {}) {
    const d = o.d == null ? 1 : o.d, at = (k) => t0 + k * d, q = (e = {}) => P(o, e), els = [];
    WB.rect(x, y, w, h, at(0), 0.6 * d, q({ w: 8 }));
    WB.line(x + 30, y + h + 16, x + w - 30, y + h + 16, at(0.4), 0.3 * d, q({ w: 6 }));       // marker tray
    els.push(WB.text('hours', x + w / 2, y + 18, at(0.5), { align: 'center', size: 48, dur: Math.max(0.15, 0.4 * d) }));
    const rx = x + 40, rw = w - 80;
    [0, 1].forEach((k) => { const yy = y + 130 + k * 64;
      WB.path(WB.roughD([...Array(9)].map((_, i) => [rx + 40 + (i / 8) * (rw - 150), yy + (i % 2 ? -8 : 8)]), 1), at(0.8 + k * 0.2), 0.3 * d, q({ w: 5, color: mu }));
      WB.circle(rx + 12, yy, 6, at(0.75 + k * 0.2), 0.1, q({ w: 4, color: mu })); });
    const sy = y + 130 + 2 * 64 + 10;
    els.push(WB.text('Sat', rx, sy - 30, at(1.2), { size: 44, dur: Math.max(0.12, 0.3 * d) }));
    const c = clock(rx + rw - 60, sy, 34, at(1.3), { ...q({ w: 5 }), d });
    return { clock: c, sat: [rx - 10, sy - 44, rw + 20, 88], els };
  }
  // A door: frame and handle; (x, y) top-left.
  function door(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: 7 }));
    WB.circle(x + w - 28, y + h * 0.55, 9, t0 + 0.45, 0.15, P(o, { w: 5 }));
  }
  // The two-board scene (s01-s04), fixed layout. Returns the parts. o.d scales times.
  const BOARD = { F: [300, 220, 540, 400], B: [1180, 220, 540, 400] };
  function boards(t0, o = {}) {
    const d = o.d == null ? 1 : o.d, L = o.L || layer();
    WB.seed(3101); const F = board(...BOARD.F, (o.tF != null ? o.tF : t0), { parent: L.g, d });
    WB.seed(3102); const B = board(...BOARD.B, (o.tB != null ? o.tB : t0 + 0.3 * d), { parent: L.g, d });
    F.els.concat(B.els).forEach((e) => L.k(e));
    WB.seed(3103);
    const tD = o.tDoor != null ? o.tDoor : t0 + 0.5 * d;
    door(90, 260, 150, 560, tD, { parent: L.g });
    L.text('front door', 570, 660, o.tFL != null ? o.tFL : t0 + 0.6 * d, { align: 'center', size: 46, dur: Math.max(0.15, 0.5 * d) });
    L.text('back office', 1450, 660, o.tBL != null ? o.tBL : t0 + 0.7 * d, { align: 'center', size: 46, dur: Math.max(0.15, 0.5 * d) });
    WB.seed(17);
    return { F, B, L };
  }

  // ---- thread 2: a copy (database plus the page it holds) ----
  // Database at centre cx, top y (w 150, h 96); the page sits on its lower right. Returns { tint, mark, page }.
  // tint: tinted fill on the page (latest version); mark: an extra accent line (a newer edit). Scene fades both.
  function copy(cx, y, t0, o = {}) {
    const d = o.d == null ? 1 : o.d, s = o.s || 1, g = o.parent;
    DRAW.db(cx - 20 * s, y, 150 * s, 96 * s, t0, { w: o.w || 6, parent: g });
    const px = cx + 34 * s, py = y + 36 * s, pw = 78 * s, ph = 100 * s;
    const pg = WB.group(); if (g) g.appendChild(pg);
    const tint = glow(px + 4, py + 4, pw - 8, ph - 8, pg, 4);
    DRAW.doc(px, py, pw, ph, t0 + 0.4 * d, { w: 5, opaque: true, parent: pg, lines: 3 });
    pg.insertBefore(tint, null);   // tint above the opaque page fill, below nothing else visible
    const mark = WB.group(); pg.appendChild(mark);
    WB.line(px + pw * 0.16, py + ph * 0.84, px + pw * 0.8, py + ph * 0.84, -10, 0.01, { w: 6, color: 'var(--accent)', parent: mark });
    mark.style.opacity = 0;
    if (o.label) { const el = WB.text(o.label, cx, y + 96 * s + 50 * s, t0 + 0.5 * d, { align: 'center', size: o.size || 40, color: mu }); if (o.L) o.L.k(el); }
    return { tint, mark, page: pg, x: cx, y, pc: [px + pw / 2, py + ph / 2] };
  }
  // version of a copy at time t: 0 old, 1 latest (tint), 2 newer (tint + mark)
  function ver(c, v) { c.tint.style.opacity = (0.5 * Math.min(1, v)).toFixed(3); c.mark.style.opacity = Math.max(0, Math.min(1, v - 1)).toFixed(3); }

  // A slider "answer ... current" with a knob the scene moves (S.knob(k, 0..1)). Returns { knob, x }.
  function slider(x1, x2, y, t0, o = {}) {
    const d = o.d == null ? 1 : o.d, L = o.L, g = L ? L.g : o.parent;
    WB.line(x1, y, x2, y, t0, 0.5 * d, { w: 7, parent: g });
    WB.line(x1, y - 18, x1, y + 18, t0 + 0.3 * d, 0.1, { w: 6, parent: g });
    WB.line(x2, y - 18, x2, y + 18, t0 + 0.35 * d, 0.1, { w: 6, parent: g });
    const l1 = WB.text('answer', x1, y + 30, t0 + 0.4 * d, { align: 'center', size: 40, color: mu, dur: Math.max(0.15, 0.4 * d) });
    const l2 = WB.text('current', x2, y + 30, t0 + 0.5 * d, { align: 'center', size: 40, color: mu, dur: Math.max(0.15, 0.4 * d) });
    if (L) { L.k(l1); L.k(l2); }
    const knob = WB.group(); if (g) g.appendChild(knob);
    const fillC = document.createElementNS(NS, 'circle');
    Object.entries({ cx: 0, cy: 0, r: 22, fill: 'var(--ground)' }).forEach(([k, v]) => fillC.setAttribute(k, v)); knob.appendChild(fillC);
    const tK = o.tKnob != null ? o.tKnob : t0 + 0.6 * d;
    WB.circle(0, 0, 22, tK, 0.3, { w: 7, parent: knob, color: o.knobColor });
    fillC.style.opacity = 0;
    // p: 0 = answer end, 1 = current end; t: scene time (the knob's fill shows once it is drawn)
    return { knob, x1, x2, y, tK, set(p, t) { knob.setAttribute('transform', `translate(${(x1 + (x2 - x1) * p).toFixed(1)} ${y})`); fillC.style.opacity = t >= tK ? 1 : 0; } };
  }
  // The two panels of s19-s22: left "content" (a page), right "permissions" (a padlock). o.labels: times for labels.
  const PAN = { L: 510, R: 1410 };
  function panels(t0, o = {}) {
    const d = o.d == null ? 1 : o.d, at = (k) => t0 + k * d;
    const A = layer(), B = layer(), C = layer();
    WB.seed(3191);
    dashLine(960, 90, 960, 800, at(0), 0.5 * d, C.o({ w: 4, color: mu }));
    DRAW.doc(PAN.L - 60, 100, 120, 150, at(0.1), A.o({ w: 6 }));
    const shackle = lock(PAN.R, 160, 1.2, at(0.4), B.o({ w: 6 }));
    const lt = o.labels || {};
    if (lt.L != null) A.text('content', PAN.L, 266, lt.L, { align: 'center', size: 56 });
    if (lt.R != null) B.text('permissions', PAN.R, 266, lt.R, { align: 'center', size: 56 });
    const sA = slider(PAN.L - 300, PAN.L + 300, 700, o.tS != null ? o.tS : at(0.8), { L: A, d, tKnob: o.tKnob });
    const sB = slider(PAN.R - 300, PAN.R + 300, 700, o.tS2 != null ? o.tS2 : (o.tS != null ? o.tS + 0.3 : at(1.0)), { L: B, d, tKnob: o.tKnob2 });
    WB.seed(17);
    return { A, B, C, sA, sB, shackle };
  }


  // The two copies of s10-s13, small at the top (scale 0.7 about (960, 140)): left newer, right behind, link broken.
  // Returns { cL, cR, g, dot }. Times: t0 start, d time scale.
  function pair(t0, o = {}) {
    const d = o.d == null ? 1 : o.d, at = (k) => t0 + k * d, LX = 460, RX = 1460, LY = 460;
    const g = WB.group(); g.setAttribute('transform', 'translate(960 140) scale(0.7) translate(-960 -140)');
    const q = (e = {}) => ({ w: 7, parent: g, ...e });
    WB.rect(LX - 160, 340, 320, 240, at(0), 0.5 * d, q()); const cL = copy(LX - 20, 380, at(0.2), { s: 1.2, parent: g, d });
    WB.rect(RX - 160, 340, 320, 240, at(0.3), 0.5 * d, q()); const cR = copy(RX - 20, 380, at(0.5), { s: 1.2, parent: g, d });
    WB.line(630, LY, 940, LY, at(0.6), 0.4 * d, q()); WB.line(980, LY, 1290, LY, at(0.7), 0.4 * d, q());
    const brk = WB.group(); g.appendChild(brk);
    WB.poly([[945, LY - 40], [965, LY - 10], [950, LY + 10], [972, LY + 42]], at(0.9), 0.3 * d, { w: 7, color: o.brColor || 'var(--accent)', parent: brk });
    const dt = dot(912, LY, 14, g, 'var(--ink)');
    // screen position of a point given in the unscaled layout
    const P = (x, y) => [960 + (x - 960) * 0.7, 140 + (y - 140) * 0.7];
    return { cL, cR, g, brk, dot: dt, P, LY };
  }
  window.S = { pair, mu, layer, fadeKeys, dashLine, dashArrow, glow, dot, clock, bubble, lock, noEntry, house, phone, rings, neq, eq,
    person, tick, cross, spinner, pencil, board, door, boards, BOARD, copy, ver, slider, panels, PAN };
})();

// ---- STRIP: the course's pipeline strip, copied from Lesson 0.4 (lib/strip.js) ----
(function () {
  const mu = 'var(--muted)';
  const BOX = { collect: [286, 200], clean: [512, 200], chunk: [738, 200], embed: [964, 200], retrieve: [1456, 200], answer: [1456, 420] };
  const BW = 180, BH = 100, IDX = { x: 1200, y: 160, w: 200, h: 180 }, PX = 1772, PY = 470;
  const SUP = { meta: 270, queue: 720, monitor: 1170, acl: 1620 };
  const RECT = { sources: { x: 70, y: 180, w: 160, h: 200 }, index: IDX, ask: { x: 1690, y: 285, w: 170, h: 240 },
    meta: { x: 120, y: 600, w: 300, h: 270 }, queue: { x: 570, y: 600, w: 300, h: 270 }, monitor: { x: 1020, y: 600, w: 300, h: 270 }, acl: { x: 1470, y: 600, w: 300, h: 270 } };
  Object.entries(BOX).forEach(([k, [x, y]]) => (RECT[k] = { x, y, w: BW, h: BH }));
  const LABEL = { collect: 'collect', clean: 'clean', chunk: 'chunk', embed: 'embed', retrieve: 'retrieve', answer: 'answer' };

  function make(at, opt = {}) {
    const parts = {};
    const sub = opt.sub !== false, SA = opt.subAt || {};
    const subText = (n, str, c, t) => { const a = SA[n]; return WB.text(str, c, 808, a ? a[0] : t, { align: 'center', size: 34, color: mu, dur: a ? a[1] : undefined }); };
    function part(name) {
      const g = WB.group(); const els = [];
      return (parts[name] = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }), k: (el) => (el && els.push(el), el) });
    }
    const arrow = (p, x1, y1, x2, y2, t, e = {}) => WB.arrow(x1, y1, x2, y2, t, 0.3, p.o({ w: 5, head: 16, ...e }));
    const draw = {
      docLabel(t, p) { p.k(WB.text('document path', 610, 62, t, { align: 'center', size: 48 }));
        WB.line(440, 130, 780, 130, t + 0.55, 0.4, p.o({ w: 5, color: mu })); },
      qLabel(t, p) { p.k(WB.text('question path', 1658, 62, t, { align: 'center', size: 48 }));
        WB.line(1490, 130, 1826, 130, t + 0.55, 0.4, p.o({ w: 5, color: mu })); },
      sources(t, p) { DRAW.docs(84, 214, 92, 112, 3, t, p.o({ w: 5 }));
        p.k(WB.text('sources', 150, 336, t + 0.5, { align: 'center', size: 40 })); },
      index(t, p) { WB.rect(IDX.x, IDX.y, IDX.w, IDX.h, t, 0.5, p.o({ w: 7 }));
        p.k(WB.text('index', IDX.x + IDX.w / 2, IDX.y + 14, t + 0.35, { align: 'center', size: 46 }));
        arrow(p, 1150, 250, 1194, 250, t + 0.2); },
      vec(t, p) { DRAW.db(1253, 248, 62, 54, t, p.o({ w: 5 })); DRAW.db(1347, 248, 62, 54, opt.vec2 != null ? opt.vec2 : t + 0.5, p.o({ w: 5 })); },
      ask(t, p) { DRAW.person(PX, PY, t, p.o({ s: 0.95, w: 6 }));
        arrow(p, 1722, 345, 1646, 268, t + 0.6);
        p.k(WB.text('people & tools', PX - 14, PY + 6, t + 0.7, { align: 'center', size: 34, color: mu })); },
      ret(t, p) { arrow(p, 1646, 470, 1722, 420, t); },
      meta(t, p) { const c = SUP.meta; DRAW.db(c, 628, 150, 84, t, p.o());
        p.k(WB.text('metadata store', c, 752, t + 0.5, { align: 'center', size: 42 }));
        if (sub) p.k(subText('meta', 'what · when · where', c, t + 0.9)); },
      queue(t, p) { const c = SUP.queue;
        [0, 1, 2, 3].forEach((k) => WB.rect(c - 150 + k * 66, 650, 52, 64, t + k * 0.12, 0.3, p.o({ w: 5 })));
        WB.arrow(c + 116, 682, c + 168, 682, t + 0.5, 0.25, p.o({ w: 5, head: 16 }));
        p.k(WB.text('job queue', c, 752, t + 0.5, { align: 'center', size: 42 }));
        if (sub) p.k(subText('queue', 'work waiting', c, t + 0.9)); },
      monitor(t, p) { const c = SUP.monitor; p.needle = DRAW.gauge(c, 728, 92, t, p.o());
        p.k(WB.text('monitoring', c, 752, t + 0.6, { align: 'center', size: 42 }));
        if (sub) p.k(subText('monitor', 'up? fast? good? cost?', c, t + 1.0)); },
      acl(t, p) { const c = SUP.acl;
        WB.path(`M${c - 36} 672 L${c - 36} 650 A36 36 0 0 1 ${c + 36} 650 L${c + 36} 672`, t, 0.4, p.o());
        WB.rect(c - 60, 672, 120, 76, t + 0.3, 0.4, p.o());
        WB.circle(c, 702, 9, t + 0.6, 0.2, p.o({ w: 5 })); WB.line(c, 711, c, 728, t + 0.7, 0.15, p.o({ w: 5 }));
        p.k(WB.text('access control', c, 752, t + 0.5, { align: 'center', size: 42 }));
        if (sub) p.k(subText('acl', 'who may see what', c, t + 0.9)); },
    };
    const into = { collect: [236, 250], clean: [472, 250], chunk: [698, 250], embed: [924, 250] };
    Object.keys(LABEL).forEach((k) => (draw[k] = (t, p) => {
      const [x, y] = BOX[k];
      p.k(DRAW.box(x, y, BW, BH, LABEL[k], t, p.o({ size: 42 })));
      if (into[k]) arrow(p, into[k][0], into[k][1], x - 6, y + 50, t - 0.2);
      if (k === 'retrieve') arrow(p, 1404, 250, x - 6, 250, t - 0.2);
      if (k === 'answer') arrow(p, 1546, 304, 1546, 414, t - 0.2);
    }));
    // fixed drawing order, so strokes do not depend on the order of `at`
    ['docLabel', 'qLabel', 'sources', 'collect', 'clean', 'chunk', 'embed', 'index', 'vec', 'retrieve', 'ask', 'answer', 'ret',
      'meta', 'queue', 'monitor', 'acl'].forEach((n, i) => { if (at[n] != null) { WB.seed(500 + i * 37); draw[n](at[n], part(n)); } });
    WB.seed(opt.seed || 9);
    const op = (names, f) => [].concat(names).forEach((n) => { const p = parts[n]; if (!p) return;
      p.g.style.opacity = f; p.els.forEach((el) => (el.style.opacity = f)); });
    // A light tint behind a part, revealed at t0 (the scene controls its opacity afterwards).
    const tint = (n, t0, o = {}) => { const r = RECT[n];
      return WB.fill(r.x + 4, r.y + 4, r.w - 8, r.h - 8, t0, 0.4, 'var(--tint)', { opacity: o.opacity || 0.3, parent: o.parent }); };
    return { parts, op, tint, rect: (n) => RECT[n] };
  }

  // Fade groups: an SVG group plus HTML labels that leave together at tOut (over 0.6 s).
  function phase(tOut, list) {
    const g = WB.group(), els = [];
    const P = { g, els, tOut, o: (e = {}) => ({ w: 6, parent: g, ...e }), k: (el) => (el && els.push(el), el) };
    if (list) list.push(P); return P;
  }
  function fade(t, list) { for (const P of list) { const f = 1 - MG.prog(t, P.tOut, 0.6, 'inOutCubic');
    P.g.style.opacity = f; P.els.forEach((el) => (el.style.opacity = f)); } }
  // Small icons used by several scenes. o.parent puts them in a group.
  const ICON = {
    browser(x, y, w, h, t, o = {}) { WB.rect(x, y, w, h, t, 0.45, { w: 6, ...o }); WB.line(x, y + 34, x + w, y + 34, t + 0.35, 0.2, { w: 5, ...o });
      [0, 1, 2].forEach((k) => WB.circle(x + 20 + k * 22, y + 17, 6, t + 0.45 + k * 0.05, 0.12, { w: 4, ...o })); },
    folder(cx, cy, t, o = {}) { WB.poly([[cx - 100, cy - 60], [cx - 40, cy - 60], [cx - 24, cy - 40], [cx + 100, cy - 40], [cx + 100, cy + 60], [cx - 100, cy + 60]], t, 0.6, { w: 6, closed: true, amp: 1.2, ...o }); },
    bubble(x, y, w, h, t, o = {}) { WB.poly([[x, y], [x + w, y], [x + w, y + h], [x + 60, y + h], [x + 24, y + h + 34], [x + 34, y + h], [x, y + h]], t, 0.6, { w: 6, closed: true, amp: 1.2, ...o }); },
    tag(x, y, w, h, t, o = {}) { WB.poly([[x, y + h / 2], [x + 32, y], [x + w, y], [x + w, y + h], [x + 32, y + h]], t, 0.45, { w: 5, closed: true, amp: 1, ...o });
      WB.circle(x + 30, y + h / 2, 7, t + 0.4, 0.15, { w: 4, ...o }); },
    lens(cx, cy, r, t, o = {}) { WB.circle(cx, cy, r, t, 0.4, { w: 7, ...o }); WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t + 0.35, 0.2, { w: 9, ...o }); },
    lock(cx, y, t, o = {}, s = 1) { const a = 30 * s, b = 50 * s, h = 64 * s;
      WB.path(`M${cx - a} ${y} L${cx - a} ${y - 16 * s} A${a} ${a} 0 0 1 ${cx + a} ${y - 16 * s} L${cx + a} ${y}`, t, 0.35, { w: 6, ...o });
      WB.rect(cx - b, y, 2 * b, h, t + 0.25, 0.35, { w: 6, ...o }); WB.circle(cx, y + h * 0.42, 7 * s, t + 0.55, 0.15, { w: 4, ...o }); },
    stopwatch(cx, cy, r, t, o = {}) { WB.circle(cx, cy, r, t, 0.4, { w: 6, ...o }); WB.line(cx, cy - r, cx, cy - r - 14, t + 0.3, 0.1, { w: 6, ...o });
      WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t + 0.35, 0.1, { w: 6, ...o }); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t + 0.45, 0.15, { w: 5, ...o }); },
  };
  // Every part, already drawn before the scene starts (for scenes that continue the previous drawing).
  const ALL = ['docLabel', 'qLabel', 'sources', 'collect', 'clean', 'chunk', 'embed', 'index', 'vec', 'retrieve', 'ask', 'answer', 'ret', 'meta', 'queue', 'monitor', 'acl'];
  const before = (names) => Object.fromEntries(names.map((n) => [n, -3]));
  window.STRIP = { make, ALL, before, RECT, phase, fade, ICON };
})();
