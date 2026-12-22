// Project-only drawings for Lesson 3.3 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the three office pictures (rumour, newsletter, meeting: s01-s05, then as a badge top-left in
// s06, s07, s11), the replica board (writer, three copies holding "old" or "new", reader: s06-s14) and the course
// pipeline strip (lib/strip.js, s15-s20). Some helpers are copied from Lessons 0.3 and 2.4.
(function () {
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)';

  // A fade layer: an SVG group plus its HTML labels. L.set(opacity).
  function layer() {
    const g = WB.group(), els = [];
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
  // An eye (almond outline and pupil).
  function eye(cx, cy, s, t0, o = {}) {
    const w = 70 * s, h = 34 * s;
    WB.path(`M${cx - w} ${cy} Q${cx} ${cy - 2 * h} ${cx + w} ${cy} Q${cx} ${cy + 2 * h} ${cx - w} ${cy}`, t0, 0.5, P(o));
    WB.circle(cx, cy, 18 * s, t0 + 0.4, 0.25, P(o));
  }
  // An envelope.
  function envelope(cx, cy, w, t0, o = {}) {
    const h = w * 0.64, x = cx - w / 2, y = cy - h / 2;
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    WB.poly([[x, y], [cx, y + h * 0.55], [x + w, y]], t0 + 0.3, 0.25, P(o, { amp: 0.6 }));
  }
  // A warning triangle with "!" (returns the label).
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
  // A small "refresh" arc arrow; returns its group (rotate it about cx, cy).
  function refresh(cx, cy, r, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    const pts = [...Array(15)].map((_, k) => { const a = -0.3 + k * (Math.PI * 1.6) / 14; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.6), t0, 0.4, P(o, { parent: g }));
    const [ex, ey] = pts[14], a = -0.3 + Math.PI * 1.6 + Math.PI / 2;
    WB.poly([[ex - 16 * Math.cos(a - 0.5), ey - 16 * Math.sin(a - 0.5)], [ex, ey], [ex - 16 * Math.cos(a + 0.5), ey - 16 * Math.sin(a + 0.5)]], t0 + 0.4, 0.12, P(o, { parent: g, amp: 0.4 }));
    return g;
  }
  // A lightning zigzag between two points (a network partition).
  function zigzag(x1, y1, x2, y2, t0, o = {}) {
    const n = o.n || 6, pts = [];
    const nx = -(y2 - y1), ny = x2 - x1, L = Math.hypot(nx, ny), a = o.amp || 22;
    for (let k = 0; k <= n; k++) { const f = k / n, s = k === 0 || k === n ? 0 : (k % 2 ? a : -a);
      pts.push([x1 + (x2 - x1) * f + (nx / L) * s, y1 + (y2 - y1) * f + (ny / L) * s]); }
    WB.poly(pts, t0, o.dur || 0.5, P(o, { amp: 0.4 }));
  }

  // ---- the three office pictures (small badge size by default; s scales them)
  const ICON = {
    // rumour: two heads and a speech bubble between them
    rumour(cx, cy, t0, o = {}) { const s = o.s || 1, q = P(o, { w: o.w || 5 });
      WB.circle(cx - 40 * s, cy + 26 * s, 18 * s, t0, 0.25, q); WB.circle(cx + 40 * s, cy + 26 * s, 18 * s, t0 + 0.1, 0.25, q);
      WB.path(`M${cx - 66 * s} ${cy + 70 * s} Q${cx - 40 * s} ${cy + 40 * s} ${cx - 14 * s} ${cy + 70 * s}`, t0 + 0.2, 0.2, q);
      WB.path(`M${cx + 14 * s} ${cy + 70 * s} Q${cx + 40 * s} ${cy + 40 * s} ${cx + 66 * s} ${cy + 70 * s}`, t0 + 0.25, 0.2, q);
      bubble(cx - 36 * s, cy - 46 * s, 72 * s, 34 * s, t0 + 0.3, { ...q, tail: 'l', c: 9 * s, th: 16 * s }); },
    // newsletter: an envelope with two motion lines
    news(cx, cy, t0, o = {}) { const s = o.s || 1, q = P(o, { w: o.w || 5 });
      envelope(cx + 10 * s, cy + 10 * s, 100 * s, t0, q);
      WB.line(cx - 76 * s, cy - 4 * s, cx - 52 * s, cy - 4 * s, t0 + 0.4, 0.1, q); WB.line(cx - 84 * s, cy + 22 * s, cx - 52 * s, cy + 22 * s, t0 + 0.45, 0.1, q); },
    // meeting: a table seen from above with six seats
    meet(cx, cy, t0, o = {}) { const s = o.s || 1, q = P(o, { w: o.w || 5 });
      WB.circle(cx, cy + 10 * s, 52 * s, t0, 0.35, { ...q, ry: 26 * s, amp: 1 });
      [[-30, -32], [30, -32], [-30, 52], [30, 52], [-74, 10], [74, 10]].forEach(([dx, dy], k) => WB.circle(cx + dx * s, cy + dy * s, 11 * s, t0 + 0.3 + k * 0.05, 0.12, q)); },
  };
  // The badge top-left in s06, s07, s11: the office picture the pattern comes from.
  function badge(kind, t0, o = {}) { ICON[kind](190, 96, t0, { s: 0.9, ...o }); }

  // ---- the replica board: writer (left), three copies (centre column), reader (right).
  // Each copy shows "old" or "new" (crossfaded by the scene's schedule). o.d scales draw times (small = quick redraw).
  const CX = 960, TOPS = [204, 428, 652], CW = 190, CH = 92;
  function rep(t0, o = {}) {
    const s = o.d == null ? 1 : o.d, L = o.L || layer(), at = (k) => t0 + k * s;
    const vals = o.vals || ['old', 'old', 'old'];
    const R = { L, CX, TOPS, CW, CH, swaps: [] };
    if (o.writer !== false) DRAW.person(o.wx || 250, o.wy || 640, at(0), L.o({ w: 7 }));
    TOPS.forEach((y, i) => { DRAW.db(CX, y, CW, CH, at(0.2 + i * 0.25), L.o()); });
    TOPS.forEach((y, i) => R.swaps.push(swap(CX, y + 22, ['old', 'new', '?'], at(0.6 + i * 0.25), vals[i], { size: 44 })));
    if (o.reader !== false) DRAW.person(o.rx || 1670, o.ry || 640, at(0.9), L.o({ w: 7 }));
    R.mid = (i) => TOPS[i] + CH / 2 + 4;
    // write arrow from the writer to copy i
    R.w = (i, t, e = {}) => WB.arrow(e.x1 || 320, e.y1 || 520, CX - CW / 2 - 16, R.mid(i), t, e.dur || 0.4, { w: 5, head: 18, parent: e.parent || L.g, ...e });
    // read arrow from copy i to the reader
    R.r = (i, t, e = {}) => WB.arrow(CX + CW / 2 + 16, R.mid(i), e.x2 || 1600, e.y2 || 520, t, e.dur || 0.4, { w: 5, head: 18, parent: e.parent || L.g, ...e });
    R.set = (i, t, v) => R.swaps[i].at(t, v);
    R.apply = (t, op = 1) => { L.set(op); R.swaps.forEach((S) => S.apply(t, op)); };
    return R;
  }
  // Words at one spot that replace each other: keys are the possible words, v0 the first one ('' = none).
  function swap(x, y, keys, t0, v0, o = {}) {
    const els = {}; keys.forEach((k) => (els[k] = WB.text(k, x, y, t0, { align: 'center', size: o.size || 44, dur: 0.2, color: o.color, cls: o.cls })));
    const sched = [[-99, v0]];
    return { els, at(t, v) { sched.push([t, v]); sched.sort((a, b) => a[0] - b[0]); },
      apply(t, op = 1) {
        const w = {}; keys.forEach((k) => (w[k] = 0));
        let cur = sched[0][1]; if (cur) w[cur] = 1;
        for (let i = 1; i < sched.length; i++) {
          const [ti, v] = sched[i], p = MG.prog(t, ti, 0.3, 'inOutCubic'); if (p <= 0) break;
          keys.forEach((k) => (w[k] *= 1 - p)); if (v) w[v] += p; cur = v;
        }
        keys.forEach((k) => (els[k].style.opacity = (w[k] * op).toFixed(3)));
      } };
  }

  window.S3 = { layer, fadeKeys, dashLine, dashArrow, bubble, eye, envelope, warn, stopwatch, refresh, zigzag, ICON, badge, rep, swap, mu };
})();
