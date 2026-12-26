// Lesson 3.7 drawings shared by several shots (project-only; not a kit file, sync.sh leaves it alone).
// Load after wb.js and draw.js. Everything takes a start time t0 and draws with WB, so it stays a function of t.
// Generic helpers copied from l2-5 (fader, dashed shapes, robot, bubbles, magnifier, stopwatch, chip, tag, mini,
// span/ring/under/strike) and l0-3 (lock). Visual threads of this lesson:
//   - the assistant robot and its reply paragraph (s01-s03);
//   - the decision record page on the right (s07-s12, s21), one row per flaw;
//   - the checklist clipboard on the left (s13-s20), one row per scene.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)';

  function dashLine(x1, y1, x2, y2, t0, dur, o = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1), dash = o.dash || 24, gap = o.gap || 16;
    const n = Math.max(1, Math.floor((len + gap) / (dash + gap))), step = (len - n * dash) / Math.max(1, n - 1) + dash;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    for (let k = 0; k < n; k++) {
      const a = k * (n > 1 ? step : 0), b = a + dash;
      WB.line(x1 + ux * a, y1 + uy * a, x1 + ux * Math.min(len, b), y1 + uy * Math.min(len, b), t0 + (dur * k) / n, Math.max(0.06, dur / n), P(o, { amp: 0.6 }));
    }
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
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }),
          k: (el) => (el && (Array.isArray(el) ? els.push(...el) : els.push(el)), el),
          text: (s, x, y, t0, o) => G.k(WB.text(s, x, y, t0, o)),
          tint: (x, y, w, h, t0, op = 0.3, dur = 0.5) => WB.fill(x, y, w, h, t0, dur, 'var(--tint)', { opacity: op, parent: g }),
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

  // Measured span of a text element: [left, right, top, bottom] in stage pixels.
  function span(el) {
    const w = el.offsetWidth, h = el.offsetHeight, x = parseFloat(el.style.left), y = parseFloat(el.style.top);
    const left = el.style.transform.includes('-50%') ? x - w / 2 : x;
    return [left, left + w, y, y + h];
  }
  function under(el, t0, o = {}) {
    const [l, r, , b] = span(el), pad = o.pad == null ? 6 : o.pad;
    return WB.line(l - pad, b + (o.dy || 2), r + pad, b + (o.dy || 2) - 3, t0, o.dur || 0.4, { w: 6, ...o });
  }
  function ring(el, t0, o = {}) {
    const [l, r, top, b] = span(el);
    return WB.circle((l + r) / 2, (top + b) / 2 + 2, (r - l) / 2 + (o.px || 30), t0, o.dur || 0.6, { ry: (b - top) / 2 + (o.py || 14), w: 6, amp: 3, ...o });
  }
  // Strike a text element through (or one part of it: from fraction a to b of its width).
  function strike(el, t0, o = {}) {
    const [l, r, top, b] = span(el), a = o.a || 0, z = o.b == null ? 1 : o.b, y = (top + b) / 2 + 4;
    return WB.line(l + (r - l) * a - 6, y + 4, l + (r - l) * z + 10, y - 4, t0, o.dur || 0.3, { w: 6, ...o });
  }

  // The assistant robot (Lesson 0.1 shot 08, Lessons 0.5 and 1.7). cx = centre, top = top of the antenna ball.
  // s scales it; o.head = head only. Size at s = 1: 220 wide, 404 tall (head only: 204).
  function robot(cx, top, s, t0, o = {}) {
    const X = (v) => cx + v * s, Y = (v) => top + v * s, w = (v) => Math.max(3, v * Math.min(1, s * 1.3));
    const sp = o.speed || 1, T = (d) => t0 + d / sp, D = (d) => d / sp, q = (e) => P({ parent: o.parent }, e);
    WB.rect(X(-110), Y(54), 220 * s, 150 * s, T(0), D(0.5), q({ w: w(6) }));
    WB.fill(X(-104), Y(60), 208 * s, 138 * s, T(0.3), 0.5, 'var(--tint)', { opacity: 0.32, parent: o.parent });
    WB.line(X(0), Y(54), X(0), Y(22), T(0.4), D(0.2), q({ w: w(5) }));
    WB.circle(X(0), Y(12), 10 * s, T(0.5), D(0.2), q({ w: w(5) }));
    WB.circle(X(-45), Y(116), 16 * s, T(0.5), D(0.25), q({ w: w(5) }));
    WB.circle(X(45), Y(116), 16 * s, T(0.6), D(0.25), q({ w: w(5) }));
    WB.poly([[X(-38), Y(162)], [X(0), Y(180)], [X(38), Y(162)]], T(0.7), D(0.25), q({ w: w(5) }));
    if (o.head) return;
    WB.rect(X(-85), Y(224), 170 * s, 180 * s, T(0.7), D(0.5), q({ w: w(5) }));
    WB.fill(X(-79), Y(230), 158 * s, 168 * s, T(1.0), 0.5, 'var(--tint)', { opacity: 0.2, parent: o.parent });
    [[-140, 150, -172, 120], [140, 150, 172, 120]].forEach(([a, b, c, d], i) =>
      WB.line(X(a), Y(b), X(c), Y(d), T(0.9 + i * 0.06), D(0.15), q({ w: w(6), color: mu })));
  }
  // Speech bubble with a tail ending at (tx, ty) (below or above the box).
  function bubble(x, y, w, h, tx, ty, t0, o = {}) {
    const bx = Math.max(x + 30, Math.min(x + w - 90, tx - 30));
    if (ty > y + h) WB.poly([[bx, y + h], [x, y + h], [x, y], [x + w, y], [x + w, y + h], [bx + 60, y + h], [tx, ty], [bx, y + h]], t0, o.dur || 0.6, P(o, { amp: 1.4 }));
    else WB.poly([[bx, y], [x, y], [x, y + h], [x + w, y + h], [x + w, y], [bx + 60, y], [tx, ty], [bx, y]], t0, o.dur || 0.6, P(o, { amp: 1.4 }));
  }
  // Side bubble: tail on the left or right edge, ending at (tx, ty).
  function sideBubble(x, y, w, h, tx, ty, t0, o = {}) {
    const my = Math.max(y + 24, Math.min(y + h - 70, ty - 30));
    if (tx < x) WB.poly([[x, my], [x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, my + 46], [tx, ty], [x, my]], t0, o.dur || 0.6, P(o, { amp: 1.4 }));
    else WB.poly([[x + w, my], [x + w, y], [x, y], [x, y + h], [x + w, y + h], [x + w, my + 46], [tx, ty], [x + w, my]], t0, o.dur || 0.6, P(o, { amp: 1.4 }));
  }
  function magnifier(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 4 }));
  }
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.35, 0.1, P(o)); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t0 + 0.45, 0.15, P(o, { w: 5 }));
  }
  // A label in a box ("chip"), left edge x (or centre if o.center), centred on cy. Width measured from the label.
  function chip(x, cy, str, t0, o = {}) {
    const size = o.size || 40, el = WB.text(str, x + 22, cy - size * 0.62, t0 + 0.15, { size, color: o.color, cls: o.cls, dur: o.ldur });
    const w = Math.ceil(el.getBoundingClientRect().width) + 44, h = size + 30;
    if (o.center) { x -= w / 2; el.style.left = x + 22 + 'px'; }
    if (o.dashed) dashRect(x, cy - h / 2, w, h, t0, o.dur || 0.5, P(o, { w: o.w || 4, color: o.stroke || o.color, dash: 16, gap: 10 }));
    else WB.rect(x, cy - h / 2, w, h, t0, o.dur || 0.4, P(o, { w: o.w || 4, color: o.stroke || o.color }));
    if (o.fill) WB.fill(x + 3, cy - h / 2 + 3, w - 6, h - 6, t0 + 0.3, 0.3, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    return { el, w, x, h };
  }
  // A luggage-style tag (an assumption label), point on the left at (x, cy).
  function tag(x, cy, w, h, t0, o = {}) {
    WB.poly([[x, cy], [x + 30, cy - h / 2], [x + w, cy - h / 2], [x + w, cy + h / 2], [x + 30, cy + h / 2]], t0, o.dur || 0.45, P(o, { w: o.w || 5, closed: true, amp: 1 }));
    WB.circle(x + 30, cy, 7, t0 + 0.35, 0.15, P(o, { w: 4 }));
  }
  // A calculator.
  function calc(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    WB.rect(x + w * 0.12, y + h * 0.08, w * 0.76, h * 0.2, t0 + 0.4, 0.3, P(o, { w: 5 }));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      WB.rect(x + w * (0.12 + c * 0.27), y + h * (0.38 + r * 0.19), w * 0.2, h * 0.12, t0 + 0.6 + (r * 3 + c) * 0.04, 0.12, P(o, { w: 4 }));
  }
  // A small person (head + body), feet at y.
  function mini(x, y, s, t0, o = {}) {
    const r = 16 * s, c = P(o, { w: o.w || 5, amp: 0.5 });
    WB.circle(x, y - 70 * s - r, r, t0, 0.2, c);
    WB.line(x, y - 70 * s, x, y - 30 * s, t0 + 0.12, 0.12, c);
    WB.poly([[x - 18 * s, y], [x, y - 30 * s], [x + 18 * s, y]], t0 + 0.2, 0.12, c);
    WB.line(x - 20 * s, y - 56 * s, x + 20 * s, y - 56 * s, t0 + 0.26, 0.1, c);
  }
  // A tick sized s (1 = DRAW.tick size).
  const tick = (x, y, t0, o = {}) => { const s = o.s || 1;
    return WB.poly([[x, y], [x + 14 * s, y + 18 * s], [x + 40 * s, y - 20 * s]], t0, o.dur || 0.3, P(o, { w: o.w || 7, amp: 0.5 })); };

  // DRAW.title inside a fader group G (heading and underline leave together).
  function title(G, str, t0, o = {}) {
    const size = o.size || 60, x = o.x || 960, y = o.y || 50, cps = o.cps || 24;
    const el = G.k(WB.text(str, x, y, t0, { align: 'center', size, cps, dur: o.dur }));
    const half = Math.min(700, str.length * size * 0.2);
    WB.line(x - half, y + size * 1.2, x + half, y + size * 1.2, t0 + (o.dur || str.length / cps), 0.4, G.o({ w: 5, color: mu }));
    return el;
  }


  // ---- extra small drawings
  function lock(x, y, s, t0, o = {}) {
    WB.rect(x - 30 * s, y, 60 * s, 46 * s, t0, 0.3, P(o));
    WB.path(`M${x - 18 * s} ${y} L${x - 18 * s} ${y - 16 * s} A${18 * s} ${18 * s} 0 0 1 ${x + 18 * s} ${y - 16 * s} L${x + 18 * s} ${y}`, t0 + 0.25, 0.3, P(o));
  }
  // An alarm bell, centre of the dome (cx, cy), s scales it (1 = 120 wide).
  function bell(cx, cy, s, t0, o = {}) {
    const X = (v) => cx + v * s, Y = (v) => cy + v * s;
    WB.path(`M${X(-60)} ${Y(50)} L${X(-46)} ${Y(30)} L${X(-44)} ${Y(-14)} C${X(-44)} ${Y(-70)} ${X(44)} ${Y(-70)} ${X(44)} ${Y(-14)} L${X(46)} ${Y(30)} L${X(60)} ${Y(50)} Z`, t0, 0.6, P(o));
    WB.circle(X(0), Y(64), 12 * s, t0 + 0.5, 0.2, P(o, { w: 5 }));
    WB.line(X(0), Y(-56), X(0), Y(-70), t0 + 0.6, 0.12, P(o, { w: 5 }));
  }
  // Ringing marks either side of a bell.
  function rings(cx, cy, s, t0, o = {}) {
    [-1, 1].forEach((sd, i) => [0, 1].forEach((k) => {
      const r = (76 + k * 26) * s, a0 = -0.6, a1 = 0.6, pts = [...Array(7)].map((_, j) => { const a = a0 + (a1 - a0) * j / 6; return [cx + sd * r * Math.cos(a), cy - 10 * s + r * Math.sin(a)]; });
      WB.path(WB.roughD(pts, 0.6), t0 + i * 0.1 + k * 0.15, 0.25, P(o, { w: 5 }));
    }));
  }
  // A lightning bolt (network cut) centred on (cx, cy).
  const bolt = (cx, cy, s, t0, o = {}) => WB.poly([[cx + 18 * s, cy - 60 * s], [cx - 14 * s, cy + 2 * s], [cx + 14 * s, cy - 2 * s], [cx - 18 * s, cy + 60 * s]], t0, o.dur || 0.35, P(o, { w: o.w || 7, amp: 0.6 }));
  // A light bulb, centre of the glass (cx, cy).
  function bulb(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 40 * s, t0, 0.4, P(o, { turns: 0.8 }));
    WB.poly([[cx - 20 * s, cy + 36 * s], [cx - 18 * s, cy + 62 * s], [cx + 18 * s, cy + 62 * s], [cx + 20 * s, cy + 36 * s]], t0 + 0.35, 0.25, P(o, { amp: 0.5 }));
    WB.line(cx - 16 * s, cy + 76 * s, cx + 16 * s, cy + 76 * s, t0 + 0.55, 0.12, P(o, { w: 5 }));
  }
  // A speech line: a short squiggle standing for talk, inside bubbles.
  const talk = (x, y, w, t0, o = {}) => WB.line(x, y, x + w, y, t0, o.dur || 0.25, P(o, { w: o.w || 5, color: o.color || mu }));


  // A balance scale: post at cx, beam at cy; pans hang below the beam ends. Returns nothing.
  function balance(cx, cy, s, t0, o = {}) {
    const X = (v) => cx + v * s, Y = (v) => cy + v * s;
    WB.line(X(0), Y(0), X(0), Y(150), t0, 0.25, P(o, { w: o.w || 6 }));
    WB.line(X(-50), Y(150), X(50), Y(150), t0 + 0.2, 0.15, P(o, { w: o.w || 6 }));
    WB.line(X(-130), Y(0), X(130), Y(0), t0 + 0.3, 0.3, P(o, { w: o.w || 6 }));
    [-1, 1].forEach((sd, i) => {
      WB.poly([[X(sd * 130 - 40), Y(70)], [X(sd * 130), Y(0)], [X(sd * 130 + 40), Y(70)]], t0 + 0.5 + i * 0.15, 0.2, P(o, { w: 4, amp: 0.5 }));
      WB.path(`M${X(sd * 130 - 48)} ${Y(70)} Q${X(sd * 130)} ${Y(110)} ${X(sd * 130 + 48)} ${Y(70)} Z`, t0 + 0.6 + i * 0.15, 0.25, P(o, { w: 5 }));
    });
  }

  // A gavel: head centred at (cx, cy), handle down-left.
  function gavel(cx, cy, s, t0, o = {}) {
    const X = (v) => cx + v * s, Y = (v) => cy + v * s;
    WB.poly([[X(-60), Y(-26)], [X(60), Y(-26)], [X(60), Y(26)], [X(-60), Y(26)]], t0, 0.4, P(o, { closed: true, w: o.w || 6 }));
    WB.line(X(-20), Y(26), X(-70), Y(120), t0 + 0.35, 0.25, P(o, { w: (o.w || 6) + 2 }));
    WB.line(X(-70), Y(150), X(30), Y(150), t0 + 0.55, 0.2, P(o, { w: o.w || 6 }));
  }
  // A pen, tip at (x, y), pointing down-left.
  function pen(x, y, s, t0, o = {}) {
    WB.poly([[x, y], [x + 14 * s, y - 34 * s], [x + 96 * s, y - 116 * s], [x + 116 * s, y - 96 * s], [x + 34 * s, y - 14 * s], [x, y]], t0, 0.45, P(o, { w: o.w || 5, amp: 0.6 }));
  }

  // The s01 board (you ask "C P or A P?", the assistant's tidy paragraph), redrawn at once for a cut.
  // Returns { you: group with the person and the question }.
  function askBoard(F, t0) {
    WB.seed(3703);
    const G = F.group(), Y = F.group();
    mini(300, 860, 2.2, t0, Y.o({ w: 7, dur: 0.1 }));
    bubble(110, 200, 560, 230, 330, 620, t0, Y.o({ w: 6, dur: 0.15 }));
    DRAW.db(220, 264, 110, 90, t0, { parent: Y.g, w: 5 });
    Y.text('index', 220, 380, t0, { align: 'center', size: 36, color: mu, dur: 0.1 });
    Y.text('C P or A P?', 310, 264, t0, { size: 64, dur: 0.15 });
    robot(1640, 290, 0.9, t0, { parent: G.g, speed: 6 });
    sideBubble(760, 220, 680, 600, 1520, 440, t0, G.o({ w: 6, dur: 0.15 }));
    WB.fill(764, 224, 672, 592, t0, 0.1, 'var(--tint)', { opacity: 0.12, parent: G.g });
    [560, 590, 520, 600, 560, 470].forEach((w, k) => talk(820, 300 + k * 62, w, t0 + k * 0.03, { parent: G.g, w: 6, dur: 0.1 }));
    WB.arrow(820, 710, 900, 710, t0, 0.1, G.o({ w: 6, head: 18 }));
    const rel = G.text('recommendation', 920, 676, t0, { size: 48, dur: 0.15 });
    under(rel, t0 + 0.1, G.o({ w: 6, color: 'var(--accent)', dur: 0.1 }));
    WB.seed(3778);
    return { G, Y };
  }

  // ---- The decision record (s07-s12, s21): a page on the right with one row per field.
  // Rows: options (three chips), trade-off, replication lag, revisit when, then the critique below a divider.
  const RC = { x: 1010, y: 100, w: 800, h: 770, lx: 1060 };
  const RROWS = [
    { label: 'options', ly: 196, y0: 186, y1: 338 },
    { label: 'trade-off', ly: 344, ty: 388, y0: 338, y1: 466, text: '“slightly” stale in “rare” outages' },
    { label: 'replication lag', ly: 472, ty: 516, y0: 466, y1: 594, text: 'typically under one second' },
    { label: 'revisit when', ly: 600, ty: 644, y0: 594, y1: 722, text: 'requirements change' },
    { label: 'missing or weak', ly: 752, ty: 796, y0: 740, y1: 862, text: 'permission checks' },
  ];
  const CHIPS = ['A P', 'C P', 'third zone'];
  // The fixed texts (s08-s11 fix one row each; later scenes show the fixed record).
  const FIX = { 1: 'cut-off side misses every change', 2: 'unknown, to be measured', 3: 'outage > 30 min, or lag > 1 min' };
  // at: { page, rows: [5 times] (null = not drawn) }; o.d scales durations; o.fixed: rows shown already fixed.
  // Returns { R: [{G, C, el, band, ty}], third, Gp, F }.
  function record(F, at, o = {}) {
    const d = o.d == null ? 1 : o.d, D = (x) => Math.max(0.06, x * d), fixed = o.fixed || [];
    WB.seed(3701);
    const Gp = F.group();
    DRAW.doc(RC.x, RC.y, RC.w, RC.h, at.page, { parent: Gp.g, lines: 0, w: 6 });
    Gp.text('decision record', RC.x + RC.w / 2 - 40, RC.y + 14, at.page + D(0.4), { align: 'center', size: 46, dur: D(0.5) });
    WB.line(RC.lx, RC.y + 78, RC.x + RC.w - 200, RC.y + 78, at.page + D(0.8), D(0.3), Gp.o({ w: 4, color: mu }));
    const R = [];
    let third = null;
    RROWS.forEach((r, i) => {
      const t = at.rows[i]; const G = F.group(), C = F.group();
      const row = { G, C, el: null, band: [r.y0, r.y1], ty: r.ty };
      R.push(row); if (t == null) return;
      if (i === 4) dashLine(RC.lx, r.y0, RC.x + RC.w - 50, r.y0, t - D(0.3), D(0.4), G.o({ w: 4, color: mu, dash: 18, gap: 12 }));
      G.text(r.label + ':', RC.lx, r.ly, t, { size: 34, color: mu, dur: D(0.4) });
      if (i === 0) {
        let x = RC.lx;
        CHIPS.forEach((s, k) => {
          const g = k === 2 ? F.group() : C, tc = t + D(0.4 + k * 0.35);
          if (k === 2 && fixed.includes(0)) { laterTag(g, x, tc, D(0.4)); third = { G: g, x, cy: 286 }; return; }
          const c = chip(x, 286, s, tc, g.o({ size: 42, w: 5, dur: D(0.4), ldur: D(0.3), parent: g.g }));
          g.k(c.el); if (k === 2) third = { G: g, el: c.el, x, w: c.w, cy: 286 };
          x += c.w + 30;
        });
      } else {
        row.el = C.text(fixed.includes(i) ? FIX[i] : r.text, RC.lx, r.ty, t + D(0.3), { size: 42, cps: d < 1 ? 300 : 28 });
      }
    });
    WB.seed(o.seed || 3777);
    return { R, third, Gp, RC, F };
  }
  // The "later suggestion" tag that replaces the third option (s08 on).
  function laterTag(G, x, t0, dur = 0.45) {
    tag(x, 286, 380, 62, t0, G.o({ w: 5, color: mu, dur }));
    return G.text('later suggestion', x + 205, 258, t0 + dur * 0.6, { align: 'center', size: 38, color: mu, dur: Math.max(0.1, dur) });
  }
  // Tint a record row (focus); returns the fill.
  const rowTint = (rec, i, t0, op = 0.2) => WB.fill(RC.x + 20, rec.R[i].band[0] + 4, i === 0 ? RC.w - 200 : RC.w - 50, rec.R[i].band[1] - rec.R[i].band[0] - 8, t0, 0.5, 'var(--tint)', { opacity: op, parent: rec.R[i].G.g });

  // Box of one word (or phrase) inside a text element: [left, right, top, bottom] in stage pixels.
  function wordBox(el, word) {
    const node = el.firstChild, i = node.textContent.indexOf(word);
    if (i < 0) throw new Error('word not in label: ' + word);
    const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + word.length);
    const b = r.getBoundingClientRect(), st = document.getElementById('stage').getBoundingClientRect(), k = 1920 / st.width;
    return [(b.left - st.left) * k, (b.right - st.left) * k, (b.top - st.top) * k, (b.bottom - st.top) * k];
  }
  function ringWord(el, word, t0, o = {}) {
    const [l, r, top, b] = wordBox(el, word);
    return WB.circle((l + r) / 2, (top + b) / 2 + 2, (r - l) / 2 + (o.px || 22), t0, o.dur || 0.5, { ry: (b - top) / 2 + (o.py || 10), w: 6, amp: 3, ...o });
  }
  function strikeWord(el, word, t0, o = {}) {
    const [l, r, top, b] = wordBox(el, word), y = (top + b) / 2 + 4;
    return WB.line(l - 6, y + 4, r + 8, y - 4, t0, o.dur || 0.3, { w: 6, ...o });
  }
  function underWord(el, word, t0, o = {}) {
    const [l, r, , b] = wordBox(el, word);
    return WB.line(l - 4, b + (o.dy == null ? 6 : o.dy), r + 4, b + (o.dy == null ? 3 : o.dy - 3), t0, o.dur || 0.35, { w: 6, ...o });
  }
  // The "!" flag left of a record row (s07-s12), in its own group (returned) so a scene can fade it when fixed.
  function flag(rec, i, t0, o = {}) {
    const [y0, y1] = rec.R[i].band, G = rec.F.group();
    G.text('!', RC.x - 34, (y0 + y1) / 2 - 50, t0, { align: 'center', size: 76, cls: 'accent', dur: o.dur || 0.15 });
    return G;
  }
  // A tick left of a record row (a fixed row).
  function okMark(rec, i, t0, G) {
    const [y0, y1] = rec.R[i].band;
    return tick(RC.x - 66, (y0 + y1) / 2 + 4, t0, (G || rec.R[i].G).o({ w: 7, s: 1 }));
  }
  // The s08-s12 frame: record redrawn at once (rows in `fixed` already fixed, with ticks; the others flagged),
  // every row but `keep` dimmed at once. Returns rec with rec.flags[i] (groups).
  function recFrame(F, keep, fixed = []) {
    const rec = record(F, { page: -1, rows: [-1, -1, -1, -1, -1] }, { d: 0.12, fixed });
    rec.flags = [];
    [0, 1, 2, 3].forEach((i) => { if (fixed.includes(i)) okMark(rec, i, -1); else rec.flags[i] = flag(rec, i, -1); });
    const dim = (g) => g && g.then(0.1, 0.3, 0.5);
    rec.R.forEach((r, i) => { if (!keep.includes(i)) { dim(r.G); dim(r.C); dim(rec.flags[i]); if (i === 0 && rec.third) dim(rec.third.G); } });
    return rec;
  }

  // ---- The checklist clipboard (s13-s20). Left panel; row cur is this scene's row.
  // Earlier rows: written and ticked at once, in group Gd (the scene dims it). Later rows: empty boxes.
  const CK = { x: 80, y: 150, w: 760, h: 730, rx: 196, bx: 112, y0: 196, gap: 94 };
  const CL = ['two options, really discussed', 'a loss you could test', "copies can't talk: then what?", 'consistency named, + time',
    'recovery time and point', 'every number marked', 'a trigger someone notices'];
  function checklist(G, Gd, t0, cur, o = {}) {
    const d = o.d == null ? 1 : o.d, D = (x) => Math.max(0.06, x * d), rowY = (i) => CK.y0 + i * CK.gap;
    WB.seed(3702);
    WB.rect(CK.x, CK.y, CK.w, CK.h, t0, D(0.7), G.o({ w: 6 }));
    WB.rect(CK.x + CK.w / 2 - 80, CK.y - 22, 160, 44, t0 + D(0.4), D(0.3), G.o({ w: 6 }));
    WB.fill(CK.x + CK.w / 2 - 76, CK.y - 18, 152, 36, t0 + D(0.5), D(0.3), 'var(--tint)', { opacity: 0.35, parent: G.g });
    const els = [];
    CL.forEach((s, i) => {
      const y = rowY(i), tb = t0 + D(0.5 + i * 0.1);
      const grp = i < cur ? Gd : G;
      WB.rect(CK.bx, y + 2, 48, 48, tb, D(0.25), grp.o({ w: 5 }));
      if (i < cur) {
        els.push(Gd.text(s, CK.rx, y - 4, tb + D(0.1), { size: 40, dur: D(0.5) }));
        tick(CK.bx + 6, y + 26, tb + D(0.3), Gd.o({ w: 7, s: 0.9, dur: D(0.3) }));
      } else if (i === cur && o.labelAt != null) {
        els.push(G.text(s, CK.rx, y - 4, o.labelAt, { size: 40, cps: o.cps || 26 }));
      }
    });
    let hi = null;
    if (o.hiAt != null) hi = WB.fill(CK.bx - 14, rowY(cur) - 12, CK.w - 36, 76, o.hiAt, 0.5, 'var(--tint)', { opacity: 0.22, parent: G.g });
    if (o.tickAt != null) tick(CK.bx + 6, rowY(cur) + 26, o.tickAt, G.o({ w: 8, s: 0.9, color: 'var(--accent)' }));
    WB.seed(o.seed || 3779);
    return { els, rowY, hi };
  }
  // The frame of s14-s20: heading and checklist redrawn at once; row cur written at labelAt.
  function ckFrame(F, cur, o) {
    const G = F.group(), Gd = F.group(0.5, 0.5);
    G.text('a short checklist', 460, 50, 0, { align: 'center', size: 56, dur: 0.3 });
    const C = checklist(G, Gd, 0, cur, { d: 0.12, ...o });
    return { G, Gd, C };
  }
  // Pieces of text laid out left to right on one line (measured), each written at its own time.
  function seq(G, x, y, parts, o = {}) {
    const els = []; let cx = x;
    parts.forEach(([str, t0, e = {}]) => { const el = G.text(str, cx, y, t0, { size: o.size || 52, cps: o.cps || 20, ...e });
      cx += el.offsetWidth + (o.gap == null ? 18 : o.gap); els.push(el); });
    return els;
  }

  window.S = { seq, P, mu, NS, dashLine, dashRect, fader, span, under, ring, strike, robot, bubble, sideBubble, magnifier, stopwatch, chip, tag, mini, tick,
    title, gavel, pen, balance, askBoard, wordBox, ringWord, strikeWord, underWord, flag, okMark, laterTag, FIX, lock, bell, rings, bolt, bulb, talk, record, rowTint, recFrame, RC, RROWS, checklist, ckFrame, CK, CL };
})();
