// Project-only drawings for Lesson 3.6 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Some helpers are copied from Lesson 2.4 (lib/scene.js) and Lesson 0.3 (lib/l03.js), so the course looks alike.
// Visual threads of this lesson: the year bar (s01-s03, s09), the downtime table (s05-s08, cut between them),
// the chain of parts (S.part, s10-s14, s16-s17) and the question path (S.QP, s20-s22, cut between them).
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
  // fade value from keyframes [[t, value, dur], ...] starting at 1 (or at `from`)
  function fadeKeys(t, ks, from = 1) { let v = from; for (const [t1, to, d] of ks) v = v + (to - v) * MG.prog(t, t1, d == null ? 0.6 : d, 'inOutCubic'); return v; }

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
    const L = o.head || 20, a = Math.atan2(y2 - y1, x2 - x1);
    dashLine(x1, y1, x2 - Math.cos(a) * 4, y2 - Math.sin(a) * 4, t0, dur, o);
    WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.18, P(o, { amp: 0.6 }));
  }
  // Speech bubble with a tail at the lower left (o.tail = 'r' for lower right).
  function bubble(x, y, w, h, t0, o = {}) {
    const c = 22, tl = o.tail === 'r' ? x + w * 0.7 : x + w * 0.22, dx = o.tail === 'r' ? 30 : -30;
    WB.poly([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [tl + 24, y + h], [tl + dx, y + h + 40], [tl - 6, y + h],
      [x + c, y + h], [x, y + h - c], [x, y + c], [x + c, y]], t0, 0.6, P(o, { amp: 1 }));
  }
  function robot(cx, cy, s, t0, o = {}) {
    const w = 120 * s, h = 96 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.45, P(o));
    WB.line(cx, cy - h / 2, cx, cy - h / 2 - 26 * s, t0 + 0.35, 0.15, P(o, { w: 5 }));
    WB.circle(cx, cy - h / 2 - 34 * s, 8 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    WB.circle(cx - 26 * s, cy - 8 * s, 11 * s, t0 + 0.5, 0.15, P(o, { w: 5 }));
    WB.circle(cx + 26 * s, cy - 8 * s, 11 * s, t0 + 0.55, 0.15, P(o, { w: 5 }));
    WB.line(cx - 24 * s, cy + 24 * s, cx + 24 * s, cy + 24 * s, t0 + 0.6, 0.15, P(o, { w: 5 }));
  }
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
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
  // A circular "again" arrow (recover by itself).
  function retry(cx, cy, r, t0, o = {}) {
    const pts = [...Array(15)].map((_, k) => { const a = -0.3 + k * (Math.PI * 1.6) / 14; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.8), t0, 0.5, P(o));
    const [ex, ey] = pts[pts.length - 1], a = -0.3 + Math.PI * 1.6 + Math.PI / 2;
    WB.poly([[ex - 20 * Math.cos(a - 0.6), ey - 20 * Math.sin(a - 0.6)], [ex, ey], [ex - 20 * Math.cos(a + 0.6), ey - 20 * Math.sin(a + 0.6)]], t0 + 0.5, 0.15, P(o, { amp: 0.4 }));
  }
  // A lightning bolt (power) centred on (cx, cy).
  function bolt(cx, cy, s, t0, o = {}) {
    WB.poly([[cx + 14 * s, cy - 50 * s], [cx - 22 * s, cy + 6 * s], [cx + 4 * s, cy + 6 * s], [cx - 12 * s, cy + 50 * s], [cx + 26 * s, cy - 10 * s], [cx, cy - 10 * s], [cx + 14 * s, cy - 50 * s]], t0, 0.5, P(o, { amp: 0.8 }));
  }
  // A wall calendar: frame, top band, rings, 7 x r grid of day cells. Returns cell(c, r) -> [x, y, w, h].
  function calendar(x, y, w, h, rows, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    WB.line(x, y + 60, x + w, y + 60, t0 + 0.4, 0.25, P(o));
    [0.25, 0.75].forEach((f, k) => WB.line(x + w * f, y - 18, x + w * f, y + 18, t0 + 0.5 + k * 0.1, 0.12, P(o, { w: 7 })));
    const cw = w / 7, ch = (h - 60) / rows;
    for (let k = 1; k < 7; k++) WB.line(x + k * cw, y + 64, x + k * cw, y + h - 4, t0 + 0.6 + k * 0.04, 0.15, P(o, { w: 3, color: mu }));
    for (let k = 1; k < rows; k++) WB.line(x + 4, y + 60 + k * ch, x + w - 4, y + 60 + k * ch, t0 + 0.8 + k * 0.05, 0.15, P(o, { w: 3, color: mu }));
    return (c, r) => [x + c * cw, y + 60 + r * ch, cw, ch];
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
  function dot(cx, cy, r, parent, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle');
    Object.entries({ cx, cy, r, fill: color }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; (parent || document.querySelector('svg')).appendChild(el); return el;
  }
  // A part in a chain: box, name inside (one line), optional value under it. Returns { name, val, c:[cx,cy] }.
  function part(x, y, w, h, name, t0, o = {}) {
    const L = o.L, par = L ? L.g : o.parent, T = (s, xx, yy, tt, e) => (L ? L.text(s, xx, yy, tt, e) : WB.text(s, xx, yy, tt, e));
    WB.rect(x, y, w, h, t0, 0.45, P({ parent: par, w: o.w || 6, color: o.color }));
    const size = o.size || 44;
    const nm = T(name, x + w / 2, y + h / 2 - size * 0.62, t0 + 0.3, { align: 'center', size, color: o.color });
    let val = null;
    if (o.val) val = T(o.val, x + w / 2, y + h + 14, o.valAt != null ? o.valAt : t0 + 0.5, { align: 'center', size: o.valSize || 44, color: o.valColor });
    return { name: nm, val, c: [x + w / 2, y + h / 2] };
  }
  // The course's question path for s20-s22: four parts in a row after a person.
  const QP = { y: 300, h: 120, w: 300, x: [250, 650, 1050, 1450], names: ['chat', 'permission', 'search index', 'model'],
    vals: ['99.9%', '99.95%', '99.9%', '99.5%'] };
  QP.cx = (k) => QP.x[k] + QP.w / 2;
  // Draws the path. at: [t chat, t permission, t index, t model]; o.person: t; o.vals: [t...] for the values; o.L layer.
  function qpath(at, o = {}) {
    const L = o.L, q = (e = {}) => ({ w: 6, parent: L && L.g, ...e }), out = [];
    if (o.person != null) { DRAW.person(130, QP.y + 170, o.person, q({ s: 0.8 })); }
    for (let k = 0; k < 4; k++) {
      const ax = k === 0 ? 180 : QP.x[k - 1] + QP.w + 8;
      WB.arrow(ax, QP.y + 60, QP.x[k] - 8, QP.y + 60, at[k] - 0.25, o.d || 0.25, q({ w: 5, head: 16 }));
      out.push(part(QP.x[k], QP.y, QP.w, QP.h, QP.names[k], at[k], { L, size: 44, val: o.vals ? QP.vals[k] : null, valAt: o.vals ? o.vals[k] : null, valSize: 48 }));
    }
    return out;
  }


  // The downtime table of s05-s08 (a cut between them): one row per number of nines, columns "a year" and
  // "a month". table(cur, at) redraws rows 0..cur-1 in the first 0.5 s, then draws row cur at at.label,
  // at.year, at.month. Returns { rows: [{ L, y }], cur } so the scene can tint or ring things.
  const TB = { lx: 230, yx: 1000, mx: 1540, y: [200, 370, 540, 710], h: 150,
    rows: [['two nines', '≈ 3½ days', '≈ 7 hours'], ['three nines', '≈ 9 hours', '≈ 44 minutes'],
      ['four nines', 'under an hour', '≈ 4 minutes'], ['five nines', '≈ 5 minutes', '26 seconds']] };
  function table(cur, at, o = {}) {
    const H = layer();
    H.text('a year', TB.yx, 70, 0.05, { align: 'center', size: 52, color: mu, dur: 0.3 });
    H.text('a month', TB.mx, 70, 0.1, { align: 'center', size: 52, color: mu, dur: 0.3 });
    WB.line(120, 150, 1800, 150, 0.05, 0.35, H.o({ w: 5, color: mu }));
    const rows = [];
    for (let i = 0; i <= cur; i++) {
      const L = layer(), y = TB.y[i], [lab, yr, mo] = TB.rows[i], now = i === cur;
      const tl = now ? at.label : 0.1 + i * 0.08, ty = now ? at.year : 0.15 + i * 0.08, tm = now ? at.month : 0.2 + i * 0.08;
      const d = now ? undefined : 0.25;
      L.text(lab, TB.lx, y + 20, tl, { size: 60, dur: d, cps: 20 });
      L.text(yr, TB.yx, y + 20, ty, { align: 'center', size: 64, dur: d, cps: 18, cls: now && o.accentYear ? 'accent' : '' });
      L.text(mo, TB.mx, y + 20, tm, { align: 'center', size: 64, dur: d, cps: 18, cls: now && o.accentMonth ? 'accent' : '' });
      if (i > 0) { WB.arrow(150, TB.y[i - 1] + 96, 150, y + 66, now ? at.label - 0.1 : 0.2 + i * 0.08, 0.25, L.o({ w: 5, head: 16 }));
        L.text('÷ 10', 176, y - 30, now ? at.label + 0.2 : 0.25 + i * 0.08, { size: 36, color: mu, dur: 0.2 }); }
      // a downtime bar, a tenth of the one above (as in s04)
      const bw = 260 / Math.pow(10, i), bt = now ? at.year + 0.6 : 0.2 + i * 0.08;
      if (bw > 8) { WB.rect(540, y + 34, bw, 48, bt, now ? 0.5 : 0.2, L.o({ w: 5 })); WB.fill(543, y + 37, bw - 6, 42, bt + 0.3, now ? 0.8 : 0.2, 'var(--tint)', { opacity: 0.6, parent: L.g }); }
      else WB.line(542, y + 38, 542, y + 78, bt, 0.2, L.o({ w: i === 3 ? 3 : 6 }));
      rows.push({ L, y });
    }
    const glow = S.glow(190, TB.y[cur] - 4, 1620, TB.h + 8);
    return { rows, glow, H };
  }


  // The chain of s10-s12 (cut between them): a person, three parts in a row, arrows between them.
  // chain(at, o): at = [t box0, t box1, t box2]; o.L layer; o.person: t; o.out: t of the exit arrow; o.d: speed.
  const CH = { x: [360, 810, 1260], y: 320, w: 300, h: 150, px: 170 };
  CH.cx = (k) => CH.x[k] + CH.w / 2; CH.cy = CH.y + CH.h / 2;
  function chain(at, o = {}) {
    const L = o.L, q = (e = {}) => ({ w: 6, parent: L && L.g, ...e }), d = o.d || 1;
    if (o.person != null) DRAW.person(CH.px, CH.y + 190, o.person, q({ s: 1 }));
    at.forEach((t0, k) => {
      if (t0 == null) return;
      const ax = k === 0 ? CH.px + 52 : CH.x[k - 1] + CH.w + 10;
      WB.arrow(ax, CH.cy, CH.x[k] - 10, CH.cy, t0 - 0.25 * d, 0.25 * d, q({ w: 5, head: 18 }));
      WB.rect(CH.x[k], CH.y, CH.w, CH.h, t0, 0.45 * d, q());
    });
    if (o.out != null) WB.arrow(CH.x[2] + CH.w + 10, CH.cy, 1720, CH.cy, o.out, 0.3 * d, q({ w: 5, head: 18 }));
  }
  // x position of a request travelling along the chain: u from 0 (person) to 1 (exit).
  CH.at = (u) => CH.px + 40 + (1720 - CH.px - 40) * Math.max(0, Math.min(1, u));


  // The "three honest things" strip of s15-s18: three cards in a row at the top. strip(cur, tTitle, o):
  // cards before `cur` show their titles at once; card `cur` writes its title at tTitle and is tinted;
  // later cards show "?". o.big (s15): large cards drawn at o.at = [t, t, t].
  const STR = { x: [170, 710, 1250], w: 500, y: 70, h: 110, titles: ['independent failures', 'a working switch', 'planned downtime'] };
  function strip(cur, tTitle) {
    const L = layer();
    for (let k = 0; k < 3; k++) {
      const x = STR.x[k], t0 = 0.05 + k * 0.08;
      WB.rect(x, STR.y, STR.w, STR.h, t0, 0.3, L.o({ w: k === cur ? 6 : 4, color: k === cur ? 'var(--ink)' : mu }));
      const s = k < cur ? STR.titles[k] : k === cur ? STR.titles[k] : '?';
      L.text(s, x + STR.w / 2, STR.y + 26, k === cur ? tTitle : t0 + 0.2, { align: 'center', size: 44, color: k === cur ? 'var(--ink)' : mu, dur: k === cur ? undefined : 0.25 });
    }
    const g = glow(STR.x[cur] + 4, STR.y + 4, STR.w - 8, STR.h - 8, L.g);
    return { L, g };
  }


  // s20's end state drawn at once (for the cuts into s21 and s22).
  function qpathDone(L) {
    const o = (e = {}) => ({ w: 5, parent: L && L.g, ...e }), T = (str, x, y, e) => (L ? L.text(str, x, y, -1, { dur: 0.1, ...e }) : WB.text(str, x, y, -1, { dur: 0.1, ...e }));
    T('?', 175, QP.y - 70, { size: 72 });
    T('our question path', 960, 60, { align: 'center', size: 64 });
    WB.line(700, 142, 1220, 142, -1, 0.1, o({ color: mu }));
    T('example numbers', 960, 170, { align: 'center', size: 44, color: mu });
    return qpath([-1, -1, -1, -1], { person: -1, vals: [-1, -1, -1, -1], L, d: 0.1 });
  }

  window.S = { mu, NS, layer, fadeKeys, dashLine, dashArrow, bubble, robot, magnifier, stopwatch, retry, bolt, calendar, glow, dot, part, QP, qpath, TB, table, CH, chain, STR, strip, qpathDone };
})();
