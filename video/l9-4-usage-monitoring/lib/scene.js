// Lesson 9.4 drawings shared by several shots (project-local; not a kit file, sync.sh leaves it alone).
// Load after wb.js and draw.js. Every function takes a start time t0 and draws with WB, so it stays a function of t.
// Fade groups (phase/fade) come from l0-4's strip.js; small icons partly from l0-3's l03.js.
(function () {
  const mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // Fade groups: an SVG group plus HTML labels that leave together at tOut (over 0.6 s).
  function phase(tOut, list) {
    const g = WB.group(), els = [];
    const p = { g, els, tOut, o: (e = {}) => ({ w: 6, parent: g, ...e }), k: (el) => (el && els.push(el), el) };
    if (list) list.push(p); return p;
  }
  const setOp = (p, f) => { p.g.style.opacity = f; p.els.forEach((el) => (el.style.opacity = f)); };
  function fade(t, list) { for (const p of list) setOp(p, 1 - MG.prog(t, p.tOut, 0.6, 'inOutCubic')); }

  // A small stick person; head top at `top`, s scales it (s = 1 is about 190 px tall).
  function person(x, top, s, t0, o = {}) {
    const r = 22 * s, c = P(o, { amp: 0.6 });
    WB.circle(x, top + r, r, t0, 0.25, c); WB.poly([[x, top + 2 * r], [x, top + 2 * r + 60 * s]], t0 + 0.15, 0.15, c);
    WB.poly([[x - 30 * s, top + 2 * r + 24 * s], [x + 30 * s, top + 2 * r + 24 * s]], t0 + 0.25, 0.12, c);
    WB.poly([[x - 24 * s, top + 2 * r + 104 * s], [x, top + 2 * r + 60 * s], [x + 24 * s, top + 2 * r + 104 * s]], t0 + 0.3, 0.15, c);
  }
  // A coin with a dollar sign. Returns the label.
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o, { amp: 1 }));
    return WB.text('$', cx, cy - r * 0.78, t0 + 0.25, { align: 'center', size: Math.max(34, r * 1.25), color: o.color, dur: 0.2 });
  }
  // A bell (alerts): dome, rim, clapper. s = 1 is about 90 px tall.
  function bell(cx, cy, s, t0, o = {}) {
    const q = (x, y) => `${(cx + x * s).toFixed(1)} ${(cy + y * s).toFixed(1)}`;
    WB.path(`M${q(-34, 24)} C${q(-30, -10)} ${q(-34, -44)} ${q(0, -46)} C${q(34, -44)} ${q(30, -10)} ${q(34, 24)} L${q(44, 34)} L${q(-44, 34)} Z`, t0, 0.5, P(o));
    WB.circle(cx, cy + 46 * s, 9 * s, t0 + 0.45, 0.15, P(o, { w: 5, amp: 0.4 }));
    WB.line(cx, cy - 46 * s, cx, cy - 58 * s, t0 + 0.5, 0.1, P(o, { w: 5 }));
  }
  // Thumb up (dir 1) or down (dir -1), centred on (cx, cy); s = 1 is about 130 px tall.
  function thumb(cx, cy, s, dir, t0, o = {}) {
    const q = (x, y) => [cx + x * s, cy + y * s * dir];
    WB.poly([q(-30, -6), q(-10, -58), q(8, -54), q(4, -6), q(46, -6), q(50, 6), q(44, 18), q(46, 30), q(40, 42), q(40, 54), q(-30, 54)], t0, 0.6, P(o, { closed: true, amp: 0.8 }));
    WB.rect(cx - 56 * s, cy + (dir > 0 ? -8 : -60) * s, 22 * s, 68 * s, t0 + 0.5, 0.25, P(o, { amp: 0.6 }));
  }
  // A speech bubble with an optional text inside (returns it).
  function bubble(x, y, w, h, t0, o = {}) {
    const tl = o.tail || 'left';
    const pts = tl === 'right' ? [[x, y], [x + w, y], [x + w, y + h], [x + w - 34, y + h], [x + w - 24, y + h + 30], [x + w - 64, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 64, y + h], [x + 24, y + h + 30], [x + 34, y + h], [x, y + h]];
    WB.poly(pts, t0, 0.5, P(o, { closed: true, amp: 1 }));
    if (o.text != null) return WB.text(o.text, x + w / 2, y + h / 2 - (o.size || 44) * 0.62, t0 + 0.35, { align: 'center', size: o.size || 44, color: o.color });
  }
  // A tool account: a small robot head with an antenna.
  function robot(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 50 * s, cy - 40 * s, 100 * s, 80 * s, t0, 0.4, P(o));
    WB.circle(cx - 20 * s, cy - 8 * s, 9 * s, t0 + 0.3, 0.15, P(o, { w: 5, amp: 0.4 })); WB.circle(cx + 20 * s, cy - 8 * s, 9 * s, t0 + 0.35, 0.15, P(o, { w: 5, amp: 0.4 }));
    WB.line(cx - 18 * s, cy + 20 * s, cx + 18 * s, cy + 20 * s, t0 + 0.4, 0.15, P(o, { w: 5 }));
    WB.line(cx, cy - 40 * s, cx, cy - 62 * s, t0 + 0.45, 0.12, P(o, { w: 5 })); WB.circle(cx, cy - 68 * s, 7 * s, t0 + 0.5, 0.12, P(o, { w: 5, amp: 0.4 }));
  }
  function lens(cx, cy, r, t0, o = {}) { WB.circle(cx, cy, r, t0, 0.4, P(o, { w: 7 })); WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.35, 0.2, P(o, { w: 9 })); }
  function lock(cx, y, s, t0, o = {}) { const a = 30 * s, b = 50 * s, h = 64 * s;
    WB.path(`M${cx - a} ${y} L${cx - a} ${y - 16 * s} A${a} ${a} 0 0 1 ${cx + a} ${y - 16 * s} L${cx + a} ${y}`, t0, 0.35, P(o));
    WB.rect(cx - b, y, 2 * b, h, t0 + 0.25, 0.35, P(o)); WB.circle(cx, y + h * 0.42, 7 * s, t0 + 0.55, 0.15, P(o, { w: 4, amp: 0.4 })); }
  function stopwatch(cx, cy, r, t0, o = {}) { WB.circle(cx, cy, r, t0, 0.4, P(o, { amp: 1 })); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.35, 0.1, P(o)); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t0 + 0.45, 0.15, P(o, { w: 5 })); }
  // A heartbeat line (is it working?).
  function pulse(x, y, w, t0, o = {}) { const u = w / 10;
    WB.poly([[x, y], [x + 3 * u, y], [x + 4 * u, y - 50], [x + 5 * u, y + 40], [x + 6 * u, y - 20], [x + 7 * u, y], [x + w, y]], t0, 0.6, P(o, { amp: 0.6 })); }
  // A balance: post and base; returns { beam, L, R } groups for the scene to tilt (beam rotates, pans move).
  function balance(cx, top, half, t0, o = {}) {
    const g = o.parent || WB.group();
    WB.line(cx, top, cx, top + 170, t0, 0.3, { w: 7, parent: g }); WB.line(cx - 70, top + 172, cx + 70, top + 172, t0 + 0.2, 0.25, { w: 7, parent: g });
    const beam = WB.group(); g.appendChild(beam); WB.line(cx - half, top, cx + half, top, t0 + 0.3, 0.35, { w: 7, parent: beam });
    const pan = (sx) => { const pg = WB.group(); g.appendChild(pg); const x = cx + sx * half;
      WB.poly([[x - 70, top + 90], [x, top + 4], [x + 70, top + 90]], t0 + 0.5, 0.3, { w: 4, color: mu, parent: pg, amp: 0.5 });
      WB.path(`M${x - 84} ${top + 90} Q${x} ${top + 130} ${x + 84} ${top + 90} Z`, t0 + 0.7, 0.3, { w: 6, parent: pg }); return pg; };
    return { beam, L: pan(-1), R: pan(1), cx, top, half };
  }
  function tilt(b, deg) { b.beam.setAttribute('transform', `rotate(${deg} ${b.cx} ${b.top})`);
    const dy = Math.sin(deg * Math.PI / 180) * b.half; b.L.setAttribute('transform', `translate(0 ${-dy})`); b.R.setAttribute('transform', `translate(0 ${dy})`); }
  // A gift box: lid, box, ribbon, bow.
  function gift(cx, y, w, t0, o = {}) { const h = w * 0.7;
    WB.rect(cx - w / 2, y + 30, w, h, t0, 0.4, P(o)); WB.rect(cx - w / 2 - 10, y, w + 20, 30, t0 + 0.3, 0.3, P(o));
    WB.line(cx, y, cx, y + 30 + h, t0 + 0.5, 0.2, P(o, { w: 5 }));
    WB.path(`M${cx} ${y} C${cx - 50} ${y - 50} ${cx - 60} ${y} ${cx} ${y}`, t0 + 0.6, 0.2, P(o, { w: 5 }));
    WB.path(`M${cx} ${y} C${cx + 50} ${y - 50} ${cx + 60} ${y} ${cx} ${y}`, t0 + 0.7, 0.2, P(o, { w: 5 })); }
  // A wall calendar page.
  function calendar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o)); WB.line(x, y + h * 0.25, x + w, y + h * 0.25, t0 + 0.3, 0.2, P(o, { w: 5 }));
    [0.3, 0.7].forEach((f, k) => WB.line(x + w * f, y - 14, x + w * f, y + 14, t0 + 0.4 + k * 0.05, 0.1, P(o, { w: 6 })));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) WB.line(x + w * (0.14 + c * 0.2), y + h * (0.45 + r * 0.18), x + w * (0.24 + c * 0.2), y + h * (0.45 + r * 0.18), t0 + 0.5 + (r * 4 + c) * 0.02, 0.08, P(o, { w: 4, color: mu }));
  }
  // A crescent moon.
  function moon(cx, cy, r, t0, o = {}) {
    WB.path(`M${cx} ${cy - r} A${r} ${r} 0 1 0 ${cx} ${cy + r} A${r * 0.78} ${r} 0 1 1 ${cx} ${cy - r}`, t0, 0.6, P(o));
  }
  // Chart axes: y axis and x axis meeting at the bottom-left corner.
  function axes(x, y, w, h, t0, o = {}) { WB.poly([[x, y], [x, y + h], [x + w, y + h]], t0, 0.5, P(o, { w: o.w || 5, amp: 0.8 })); }
  // A rising or falling line through points (drawn left to right over dur).
  const series = (pts, t0, dur, o = {}) => WB.path(WB.roughD(pts, o.amp != null ? o.amp : 1.2), t0, dur, P(o, { w: o.w || 6 }));
  // A tinted bar with an outline, drawn from the bottom (fill wipes in).
  function bar(x, base, w, h, t0, o = {}) {
    WB.poly([[x, base], [x, base - h], [x + w, base - h], [x + w, base]], t0, 0.4, P(o, { w: o.w || 5, amp: 0.8 }));
    return WB.fill(x + 3, base - h + 3, w - 6, h - 4, t0 + 0.3, 0.4, o.fillColor || 'var(--tint)', { opacity: o.op || 0.3, parent: o.parent });
  }
  // A token chip: rounded box with a word fragment.
  function chip(x, y, str, t0, o = {}) { const w = o.w2 || Math.max(70, str.length * 26 + 30), h = o.h || 64;
    WB.rect(x, y, w, h, t0, 0.3, P(o, { w: 4, amp: 0.8 }));
    const el = WB.text(str, x + w / 2, y + h / 2 - 24, t0 + 0.15, { align: 'center', size: 38, dur: 0.2 }); return { el, w }; }

  // The lesson's four questions, as small icons (a thread across the video): who, what, helps, cost.
  function icon(kind, cx, cy, s, t0, o = {}) {
    if (kind === 'who') { person(cx - 26 * s, cy - 64 * s, 0.6 * s, t0, o); person(cx + 26 * s, cy - 64 * s, 0.6 * s, t0 + 0.15, o); }
    if (kind === 'what') bubble(cx - 54 * s, cy - 50 * s, 108 * s, 76 * s, t0, { ...o, text: '?', size: Math.max(40, 56 * s) });
    if (kind === 'helps') thumb(cx + 4 * s, cy, 0.85 * s, 1, t0, o);
    if (kind === 'cost') coin(cx, cy, 52 * s, t0, o);
  }
  // Corner badge: the question this part of the lesson answers, top left.
  function badge(kind, t0, o = {}) { const x = o.x || 130, y = o.y || 120;
    WB.circle(x, y, 66, t0, 0.5, P(o, { w: 5, color: mu, amp: 1.5 }));
    if (o.tint !== false) WB.fill(x - 50, y - 50, 100, 100, t0 + 0.3, 0.4, 'var(--tint)', { opacity: 0.18, parent: o.parent, rx: 50 });
    return icon(kind, x, y + (kind === 'who' ? 8 : 0), 0.78, t0 + 0.2, o);
  }

  window.L94 = { mu, phase, fade, setOp, person, coin, bell, thumb, bubble, robot, lens, lock, stopwatch, pulse, balance, tilt,
    gift, calendar, moon, axes, series, bar, chip, icon, badge };
})();

// The café's three evening questions (s01 end, s02, s03): rows with a checkbox and label, drawings to the right.
// CAFE.rows(at) draws each part at its time in `at` (use -3 for "already drawn"); returns groups to fade or tilt.
window.CAFE = {
  Y: [230, 470, 710], X: 120,
  rows(at, o = {}) {
    const mu = 'var(--muted)', Y = this.Y, X = this.X, out = { labels: [], art: [], artEls: [] };
    const G = WB.group(); out.g = G;
    const art = WB.group(); G.appendChild(art); out.artG = art;
    const k = (el) => (out.artEls.push(el), el);
    const ao = (e = {}) => ({ w: 6, parent: art, ...e });
    ['visitors', 'items', 'money'].forEach((str, i) => { WB.seed(900 + i);
      WB.rect(X, Y[i] - 26, 52, 52, at.box[i], 0.4, { w: 5, parent: G });
      out.labels.push(WB.text(str, X + 80, Y[i] - 34, at.box[i] + 0.2, { size: 52 })); });
    // row 1: people came; some came back
    WB.seed(910);
    [0, 1, 2, 3, 4].forEach((n) => L94.person(620 + n * 95, Y[0] - 92, 0.8, at.came + n * 0.15, ao()));
    const ret = WB.group(); art.appendChild(ret); out.ret = ret;
    [0, 1].forEach((n) => L94.person(1250 + n * 110, Y[0] - 92, 0.8, at.back + 0.2 + n * 0.2, { w: 6, parent: ret }));
    WB.path('M1430 150 A90 52 0 1 0 1200 168', at.back - 0.2, 0.6, { w: 5, parent: ret });
    WB.poly([[1182, 146], [1200, 170], [1224, 154]], at.back + 0.35, 0.15, { w: 5, parent: ret, amp: 0.5 });
    // row 2: a shelf; one slot sold out, one untouched
    WB.seed(920);
    const sy = Y[1] + 44;
    WB.line(600, sy, 1460, sy, at.sold - 0.3, 0.5, ao({ w: 7 }));
    [600, 900, 1180].forEach((x, n) => WB.line(x + (n ? 0 : 0), sy, x, sy - 120, at.sold - 0.1 + n * 0.05, 0.2, ao({ w: 4, color: mu })));
    WB.line(1460, sy, 1460, sy - 120, at.sold + 0.05, 0.2, ao({ w: 4, color: mu }));
    k(WB.text('sold out', 750, Y[1] - 50, at.sold + 0.3, { align: 'center', size: 40, color: mu }));
    WB.line(660, Y[1] + 14, 840, Y[1] + 14, at.sold + 0.5, 0.3, ao({ w: 4, color: mu }));
    [[960, 0], [1040, 0], [1120, 0], [1000, 1], [1080, 1]].forEach(([x, r], n) => { const y = sy - 6 - r * 48;
      WB.path(`M${x - 34} ${y} A34 40 0 0 1 ${x + 34} ${y} Z`, at.sold + 0.2 + n * 0.08, 0.25, ao({ w: 5 })); });
    [1240, 1320, 1400, 1280, 1360].forEach((x, n) => { const y = sy - 6 - (n > 2 ? 48 : 0);
      WB.rect(x - 32, y - 40, 64, 40, at.none - 0.2 + n * 0.08, 0.25, ao({ w: 5 })); });
    k(WB.text('untouched', 1320, sy + 6, at.none + 0.3, { align: 'center', size: 36, color: mu }));
    // row 3: what the day cost against what came in
    WB.seed(930);
    const bal = L94.balance(1030, Y[2] - 80, 260, at.cost - 0.3, { parent: art }); out.bal = bal;
    const L = bal.L, R = bal.R, lx = 1030 - 260, rx = 1030 + 260, py = Y[2] + 4;
    WB.path(`M${lx - 54} ${py} q 18 -34 40 0 q -18 18 -40 0 M${lx - 34} ${py - 16} q 6 10 0 18`, at.beans, 0.35, { w: 5, parent: L });
    WB.poly([[lx - 6, py + 4], [lx - 6, py - 40], [lx + 6, py - 56], [lx + 30, py - 56], [lx + 42, py - 40], [lx + 42, py + 4]], at.milk, 0.35, { w: 5, parent: L, closed: true, amp: 0.5 });
    WB.rect(lx + 50, py - 26, 46, 30, at.wages, 0.3, { w: 5, parent: L }); WB.circle(lx + 73, py - 11, 7, at.wages + 0.2, 0.12, { w: 4, parent: L, amp: 0.4 });
    [0, 1, 2].forEach((n) => WB.circle(rx - 30 + n * 30, py - 10 - (n === 1 ? 26 : 0), 20, at.came_in + n * 0.12, 0.25, { w: 5, parent: R, amp: 0.6 }));
    k(WB.text('cost', lx, Y[2] + 70, at.cost + 0.4, { align: 'center', size: 40, color: mu }));
    k(WB.text('came in', rx, Y[2] + 70, at.came_in + 0.2, { align: 'center', size: 40, color: mu }));
    return out;
  },
};
