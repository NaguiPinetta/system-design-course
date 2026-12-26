// Lesson 9.3 drawings shared by several shots (project-local; not a kit file, sync.sh leaves it alone).
// Load after wb.js and draw.js. Everything takes a start time t0 and draws with WB, so it stays a function of t.
// fader / dashLine / lock / magnifier are copied from l0-3's lib/l03.js.
(function () {
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)';

  // Groups that fade out (or dim) together, SVG strokes and HTML labels alike.
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }), k: (el) => (el && els.push(el), el),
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

  function dashLine(x1, y1, x2, y2, t0, dur, o = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1), dash = o.dash || 24, gap = o.gap || 16;
    const n = Math.max(1, Math.floor((len + gap) / (dash + gap))), step = (len - n * dash) / Math.max(1, n - 1) + dash;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    for (let k = 0; k < n; k++) {
      const a = k * (n > 1 ? step : 0), b = a + dash;
      WB.line(x1 + ux * a, y1 + uy * a, x1 + ux * Math.min(len, b), y1 + uy * Math.min(len, b), t0 + (dur * k) / n, Math.max(0.06, dur / n), P(o, { amp: 0.6 }));
    }
  }

  // Padlock: body top-left corner at (x - 30s, y); shackle above y.
  function lock(x, y, s, t0, o = {}) {
    WB.path(`M${x - 18 * s} ${y} L${x - 18 * s} ${y - 16 * s} A${18 * s} ${18 * s} 0 0 1 ${x + 18 * s} ${y - 16 * s} L${x + 18 * s} ${y}`, t0, 0.3, P(o));
    WB.rect(x - 30 * s, y, 60 * s, 46 * s, t0 + 0.25, 0.3, P(o));
    WB.circle(x, y + 20 * s, 5 * s, t0 + 0.5, 0.12, P(o, { w: 4 }));
  }

  // Magnifying glass: lens centre (x, y), radius r, handle down-right.
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }

  // Speech bubble with a tail at the bottom left (o.right: tail at the bottom right).
  function bubble(x, y, w, h, t0, o = {}) {
    const tw = Math.min(40, w * 0.2), th = Math.min(40, h * 0.55);
    const pts = o.right
      ? [[x, y], [x + w, y], [x + w, y + h], [x + w - tw, y + h], [x + w - tw * 0.5, y + h + th], [x + w - 2 * tw, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 2 * tw, y + h], [x + tw * 0.5, y + h + th], [x + tw, y + h], [x, y + h]];
    WB.poly(pts, t0, o.dur || 0.6, P(o, { closed: true, amp: 1.2 }));
  }

  // A library card: rectangle, photo square, two text lines.
  function card(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    WB.rect(x + w * 0.1, y + h * 0.2, w * 0.28, h * 0.6, t0 + 0.3, 0.25, P(o, { w: 4 }));
    WB.line(x + w * 0.48, y + h * 0.38, x + w * 0.88, y + h * 0.38, t0 + 0.45, 0.15, P(o, { w: 4, color: mu }));
    WB.line(x + w * 0.48, y + h * 0.62, x + w * 0.76, y + h * 0.62, t0 + 0.55, 0.15, P(o, { w: 4, color: mu }));
  }

  // An open book (signing-in book, audit log): two pages from the spine at cx, top y. o.lines per page.
  function book(cx, y, w, h, t0, o = {}) {
    const hw = w / 2;
    WB.poly([[cx, y + 10], [cx - hw * 0.5, y - 6], [cx - hw, y], [cx - hw, y + h], [cx - hw * 0.5, y + h - 6], [cx, y + h + 10]], t0, 0.5, P(o, { amp: 1 }));
    WB.poly([[cx, y + 10], [cx + hw * 0.5, y - 6], [cx + hw, y], [cx + hw, y + h], [cx + hw * 0.5, y + h - 6], [cx, y + h + 10]], t0 + 0.3, 0.5, P(o, { amp: 1 }));
    WB.line(cx, y + 10, cx, y + h + 10, t0 + 0.6, 0.2, P(o, { w: 4 }));
    const n = o.lines == null ? 3 : o.lines, lt = o.linesAt == null ? t0 + 0.8 : o.linesAt, ld = o.lineGap == null ? 0.12 : o.lineGap;
    for (let k = 0; k < n; k++) {
      const yy = y + h * (0.25 + (k * 0.6) / Math.max(1, n - 1));
      WB.line(cx - hw * 0.82, yy, cx - hw * 0.15, yy, lt + k * ld, 0.2, P(o, { w: 4, color: mu }));
      WB.line(cx + hw * 0.15, yy, cx + hw * 0.82, yy, lt + (k + n) * ld, 0.2, P(o, { w: 4, color: mu }));
    }
  }

  // A door: frame and knob.
  function door(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    WB.circle(x + w * 0.8, y + h * 0.55, Math.max(6, w * 0.05), t0 + 0.45, 0.15, P(o, { w: 5 }));
  }

  // A key: bow at (x, y), shaft to the right.
  function key(x, y, s, t0, o = {}) {
    WB.circle(x, y, 18 * s, t0, 0.3, P(o));
    WB.line(x + 18 * s, y, x + 80 * s, y, t0 + 0.25, 0.2, P(o));
    WB.poly([[x + 62 * s, y], [x + 62 * s, y + 16 * s]], t0 + 0.4, 0.1, P(o, { amp: 0.4 }));
    WB.poly([[x + 76 * s, y], [x + 76 * s, y + 20 * s]], t0 + 0.45, 0.1, P(o, { amp: 0.4 }));
  }

  // An eye (watching): almond outline and iris.
  function eye(cx, cy, w, t0, o = {}) {
    const h = w * 0.36;
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy - h * 1.4} ${cx + w / 2} ${cy}`, t0, 0.35, P(o));
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy + h * 1.4} ${cx + w / 2} ${cy}`, t0 + 0.25, 0.35, P(o));
    WB.circle(cx, cy, h * 0.55, t0 + 0.5, 0.3, P(o));
  }

  // A "no entry" sign: circle with a bar.
  function noEntry(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    WB.line(cx - r * 0.62, cy + r * 0.62, cx + r * 0.62, cy - r * 0.62, t0 + 0.3, 0.2, P(o));
  }

  // A canary: body, head, beak, eye, wing, tail, legs. Faces right. s scales (1 = about 150 px long).
  function bird(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 48 * s, t0, 0.4, P(o, { ry: 36 * s, amp: 1 }));
    WB.circle(cx + 50 * s, cy - 34 * s, 24 * s, t0 + 0.3, 0.3, P(o, { amp: 1 }));
    WB.poly([[cx + 72 * s, cy - 40 * s], [cx + 94 * s, cy - 32 * s], [cx + 72 * s, cy - 26 * s]], t0 + 0.55, 0.15, P(o, { amp: 0.4, w: 5 }));
    WB.circle(cx + 56 * s, cy - 38 * s, 3.5 * s, t0 + 0.6, 0.1, P(o, { w: 5 }));
    WB.path(`M${cx - 20 * s} ${cy - 6 * s} Q${cx + 4 * s} ${cy + 22 * s} ${cx + 26 * s} ${cy - 2 * s}`, t0 + 0.6, 0.2, P(o, { w: 5 }));
    WB.poly([[cx - 46 * s, cy - 6 * s], [cx - 86 * s, cy - 24 * s], [cx - 80 * s, cy + 8 * s], [cx - 46 * s, cy + 8 * s]], t0 + 0.7, 0.2, P(o, { amp: 0.6, w: 5 }));
    [-10, 12].forEach((dx, k) => WB.line(cx + dx * s, cy + 34 * s, cx + dx * s, cy + 58 * s, t0 + 0.8 + k * 0.05, 0.1, P(o, { w: 5 })));
  }

  // A bell (alert): dome, lip, clapper.
  function bell(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 44 * s} ${cy + 30 * s} Q${cx - 36 * s} ${cy + 18 * s} ${cx - 34 * s} ${cy - 10 * s} Q${cx - 30 * s} ${cy - 52 * s} ${cx} ${cy - 54 * s} Q${cx + 30 * s} ${cy - 52 * s} ${cx + 34 * s} ${cy - 10 * s} Q${cx + 36 * s} ${cy + 18 * s} ${cx + 44 * s} ${cy + 30 * s} Z`, t0, 0.5, P(o));
    WB.circle(cx, cy + 42 * s, 9 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    WB.line(cx, cy - 54 * s, cx, cy - 66 * s, t0 + 0.5, 0.1, P(o, { w: 5 }));
  }

  // A small chart frame: y axis and x axis.
  function axes(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y], [x, y + h], [x + w, y + h]], t0, 0.5, P(o, { amp: 0.8 }));
  }
  // A drawn line through points (one stroke).
  const trace = (pts, t0, dur, o = {}) => WB.path(WB.roughD(pts, o.amp == null ? 0.8 : o.amp), t0, dur, P(o));

  // A monitor/dashboard screen with a stand. Returns inner rect.
  function screen(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    WB.line(x + w / 2, y + h, x + w / 2, y + h + 40, t0 + 0.4, 0.15, P(o));
    WB.line(x + w / 2 - 70, y + h + 40, x + w / 2 + 70, y + h + 40, t0 + 0.5, 0.15, P(o));
    return { x: x + 14, y: y + 14, w: w - 28, h: h - 28 };
  }

  // The four signals (s05-s09 and later): icons and labels in a row. strip(t0, active, o) draws the small version at the top.
  const SIG = ['sign-ins', 'denials', 'unusual access', 'audit log'];
  const SX = [390, 790, 1190, 1590];
  // One signal icon centred at (cx, cy), s = size (1 = about 100 px).
  function sigIcon(i, cx, cy, s, t0, o = {}) {
    if (i === 0) { key(cx - 42 * s, cy, s, t0, o); }
    if (i === 1) { noEntry(cx, cy, 38 * s, t0, o); }
    if (i === 2) { DRAW.docs(cx - 56 * s, cy - 26 * s, 56 * s, 70 * s, 3, t0, P(o, { w: o.w || 5 }));
      WB.line(cx + 50 * s + 10, cy - 40 * s, cx + 50 * s + 10, cy + 8 * s, t0 + 0.5, 0.12, P(o, { w: (o.w || 5) + 1 })); WB.circle(cx + 50 * s + 10, cy + 28 * s, 3 * s, t0 + 0.6, 0.08, P(o, { w: (o.w || 5) + 1 })); }
    if (i === 3) { book(cx, cy - 30 * s, 110 * s, 60 * s, t0, { ...o, lines: 2, lineGap: 0.06, linesAt: t0 + 0.5 }); }
  }
  // Small strip at the top: four icons with labels; `active` gets a tint at hiAt. Returns { labels, hi }.
  function strip(t0, active, o = {}) {
    const dt = o.dt == null ? 0.12 : o.dt, q = { w: 5, parent: o.parent }, labels = [];
    const IX = [250, 650, 1030, 1500], LX = [310, 700, 1100, 1570], LW = [140, 125, 245, 140];
    for (let i = 0; i < 4; i++) {
      sigIcon(i, IX[i], 108, 0.62, t0 + i * dt, q);
      labels.push(WB.text(SIG[i], LX[i], 84, t0 + i * dt + 0.1, { size: 36, color: i === active ? 'var(--ink)' : mu, dur: 0.3 }));
    }
    let hi = null;
    if (active >= 0) hi = WB.fill(IX[active] - 60, 64, LX[active] - IX[active] + LW[active] + 80, 92, o.hiAt == null ? t0 + 0.5 : o.hiAt, 0.5, 'var(--tint)', { opacity: 0.3, parent: o.parent });
    WB.line(120, 176, 1800, 176, t0 + 0.2, 0.6, { w: 4, color: mu, parent: o.parent });
    return { labels, hi };
  }

  window.SC = { fader, dashLine, lock, magnifier, bubble, card, book, door, key, eye, noEntry, bird, bell, axes, trace, screen, SIG, SX, sigIcon, strip, mu };
})();
