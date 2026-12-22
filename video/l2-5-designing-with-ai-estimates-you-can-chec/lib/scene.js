// Lesson 2.5 drawings shared by several shots (project-only; not a kit file, sync.sh leaves it alone).
// Load after wb.js and draw.js. Everything takes a start time t0 and draws with WB, so it stays a function of t.
// Generic helpers copied from l1-7 (fader, dashed shapes, robot, bubble, magnifier, stopwatch, chip) and l2-3
// (span, ring, under, calc, mini person). Visual threads of this lesson:
//   - the assistant's reply sheet (s05, s06): one step per line;
//   - the "three things" strip (s07-s09);
//   - the checklist clipboard (s10-s17), one row ticked per scene.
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

  // ---- The assistant's reply sheet (s05 full, s06 redrawn). Rows of working, one step per line.
  // at: { sheet, rows: [8 times], tag, range, server, tick }; o.d scales durations (small = fast redraw).
  // Returns { els: [row elements], rowY(i), x, w, tagEl }.
  const RS = { x: 300, y: 150, w: 1460, h: 720, y0: 184, gap: 86, tx: 384 };
  // Each row is written in parts (as the voice says them); at.rows[i] is one time or one time per part.
  const ROWS = [['words per document:', '4 pages', '× 500 words'], ['tokens per document'], ['chunks per document'],
    ['total chunks:', 'about 400,000'], ['vector storage:', 'about 1.6 GB'], ['text storage:', 'a bit over half a GB'],
    ['overhead:', 'unknown, so a range'], ['sanity check:', 'a few GB fits on one ordinary server']];
  function reply(G, at, o = {}) {
    const d = o.d == null ? 1 : o.d, D = (x) => Math.max(0.08, x * d), rowY = (i) => RS.y0 + i * RS.gap;
    WB.seed(4401);
    WB.rect(RS.x, RS.y, RS.w, RS.h, at.sheet, D(0.7), G.o({ w: 6 }));
    WB.fill(RS.x + 4, RS.y + 4, RS.w - 8, RS.h - 8, at.sheet + D(0.4), D(0.5), 'var(--tint)', { opacity: 0.07, parent: G.g });
    robot(RS.x - 120, RS.y + 6, 0.5, at.sheet + D(0.2), { head: true, parent: G.g, speed: 1 / Math.max(d, 0.25) });
    const els = [];
    ROWS.forEach((parts, i) => {
      const t = at.rows[i]; if (t == null) return;
      const ts = [].concat(t), T = (k) => (ts[k] != null ? ts[k] : ts[0] + k * 0.05);
      WB.circle(RS.x + 46, rowY(i) + 30, 7, T(0) - D(0.15), D(0.15), G.o({ w: 6 }));
      els.push(...seq(G, RS.tx, rowY(i), parts.map((str, k) => [str, T(k)]), { size: 44, gap: 14, cps: o.cps || (d < 1 ? 300 : 30) }));
    });
    let tagEl = null;
    if (at.tag != null) {   // "assumption" tag at the end of row 0
      const x = 1330, cy = rowY(0) + 28;
      tag(x, cy, 300, 62, at.tag, G.o({ w: 5, color: 'var(--accent)', dur: D(0.45) }));
      tagEl = G.text('assumption', x + 168, cy - 26, at.tag + D(0.2), { align: 'center', size: 38, cls: 'accent', dur: D(0.5) });
    }
    if (at.range != null) {   // a range bar after row 6: ? ---- ?
      const y = rowY(6) + 30, x1 = 1100, x2 = 1460;
      WB.line(x1, y, x2, y, at.range, D(0.4), G.o({ w: 6 }));
      WB.line(x1, y - 18, x1, y + 18, at.range + D(0.3), D(0.12), G.o({ w: 6 }));
      WB.line(x2, y - 18, x2, y + 18, at.range + D(0.35), D(0.12), G.o({ w: 6 }));
      G.text('?', x1 - 40, y - 30, at.range + D(0.4), { size: 44, dur: D(0.15) });
      G.text('?', x2 + 16, y - 30, at.range + D(0.5), { size: 44, dur: D(0.15) });
    }
    if (at.server != null) DRAW.server(1580, rowY(7) - 4, 140, 66, at.server, { parent: G.g, w: 5 });
    if (at.tick != null) tick(1490, rowY(7) + 34, at.tick, G.o({ w: 8, color: 'var(--accent)' }));
    WB.seed(o.seed || 77);
    return { els, rowY, x: RS.x, w: RS.w, tagEl };
  }

  // ---- "three things" strip (s07-s09): three chips across the top; the active one tinted.
  const TH = [['assumptions', 520], ['arithmetic', 960], ['units', 1400]];
  function three(G, t0, active, o = {}) {
    const d = o.d == null ? 1 : o.d, out = [];
    WB.seed(4501);
    TH.forEach(([s, cx], i) => {
      const c = chip(cx, 100, s, t0 + i * 0.12 * d, P(G.o(), { center: true, size: 40, w: 4, dur: 0.3 * d, ldur: 0.3 * d,
        fill: i === active ? 0.3 : 0, stroke: i === active ? 'var(--ink)' : mu, color: i === active ? 'var(--ink)' : mu }));
      G.k(c.el); out.push(c);
    });
    WB.seed(o.seed || 78);
    return out;
  }

  // ---- The checklist clipboard (s10-s17). Left panel; row cur is this scene's row.
  // o: { d: duration scale, labelAt: time the current row's label is written, tickAt: its tick, frame: time }
  // Earlier rows: written and ticked at once, in group Gd (the scene dims it). Later rows: empty boxes.
  const CK = { x: 80, y: 150, w: 740, h: 720, rx: 200, bx: 112, y0: 210, gap: 92 };
  const CL = ['inputs: given or labelled', 'units at every step', 'arithmetic redone', 'busiest hour, not average',
    'nothing close to full', 'percentiles, not averages', 'does it make sense?'];
  function checklist(G, Gd, t0, cur, o = {}) {
    const d = o.d == null ? 1 : o.d, D = (x) => Math.max(0.06, x * d), rowY = (i) => CK.y0 + i * CK.gap;
    WB.seed(4601);
    WB.rect(CK.x, CK.y, CK.w, CK.h, t0, D(0.7), G.o({ w: 6 }));
    WB.rect(CK.x + CK.w / 2 - 80, CK.y - 22, 160, 44, t0 + D(0.4), D(0.3), G.o({ w: 6 }));
    WB.fill(CK.x + CK.w / 2 - 76, CK.y - 18, 152, 36, t0 + D(0.5), D(0.3), 'var(--tint)', { opacity: 0.35, parent: G.g });
    const els = [];
    CL.forEach((s, i) => {
      const y = rowY(i), tb = t0 + D(0.5 + i * 0.1);
      const grp = i < cur ? Gd : G;
      WB.rect(CK.bx, y + 2, 48, 48, tb, D(0.25), grp.o({ w: 5 }));
      if (i < cur) {
        els.push(Gd.text(s, CK.rx, y, tb + D(0.1), { size: 40, dur: D(0.5) }));
        tick(CK.bx + 6, y + 26, tb + D(0.3), Gd.o({ w: 7, s: 0.9, dur: D(0.3) }));
      } else if (i === cur && o.labelAt != null) {
        els.push(G.text(s, CK.rx, y, o.labelAt, { size: 40, cps: o.cps || 26 }));
      }
    });
    let hi = null;
    if (o.hiAt != null) hi = WB.fill(CK.bx - 14, rowY(cur) - 10, CK.w - 36, 72, o.hiAt, 0.5, 'var(--tint)', { opacity: 0.22, parent: G.g });
    if (o.tickAt != null) tick(CK.bx + 6, rowY(cur) + 26, o.tickAt, G.o({ w: 8, s: 0.9, color: 'var(--accent)' }));
    WB.seed(o.seed || 79);
    return { els, rowY, hi };
  }

  // Pieces of text laid out left to right on one line (measured), each written at its own time.
  // parts: [[str, t0, o?], ...]; returns the elements.
  function seq(G, x, y, parts, o = {}) {
    const els = []; let cx = x;
    parts.forEach(([str, t0, e = {}]) => { const el = G.text(str, cx, y, t0, { size: o.size || 52, cps: o.cps || 20, ...e });
      cx += el.offsetWidth + (o.gap == null ? 18 : o.gap); els.push(el); });
    return els;
  }
  // The scene frame of s11-s17: heading and checklist redrawn at once; row cur written at labelAt.
  function ckFrame(F, cur, o) {
    const G = F.group(), Gd = F.group(0.5, 0.5);
    G.text('a quick checklist', 450, 40, 0, { align: 'center', size: 56, dur: 0.3 });
    const C = checklist(G, Gd, 0, cur, { d: 0.12, ...o });
    return { G, Gd, C };
  }

  window.S = { seq, ckFrame, P, mu, dashLine, dashRect, fader, span, under, ring, strike, robot, bubble, sideBubble, magnifier, stopwatch, chip, tag, calc, mini, tick,
    title, reply, RS, ROWS, three, TH, checklist, CK, CL };
})();
