// Lesson 5.9 drawings shared by several shots (project-only; not a kit file, sync.sh leaves it alone).
// Load after wb.js and draw.js. Everything takes a start time t0 and draws with WB, so it stays a function of t.
// Generic helpers copied from l3-7 / l4-5 (fader, dashed shapes, robot, bubble, magnifier, chip, tag, mini, tick,
// lock, pen, gear, glow, dot, span/ring/under/strike). Visual threads of this lesson:
//   - the kitchen furniture (s01-s03) and its four questions (s02), mirrored by the four data questions (s05);
//   - the store icons ("the furniture", s04), reused small and large everywhere after;
//   - the four-question sidebar on the left (s06-s10, back in s23);
//   - the placement strip along the bottom (s12-s22): one card per kind of data, a store icon lands above each.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)', ac = 'var(--accent)';

  function dashLine(x1, y1, x2, y2, t0, dur, o = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1), dash = o.dash || 22, gap = o.gap || 14;
    const n = Math.max(1, Math.floor((len + gap) / (dash + gap))), step = (len - n * dash) / Math.max(1, n - 1) + dash;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    for (let k = 0; k < n; k++) {
      const a = k * (n > 1 ? step : 0), b = a + dash;
      WB.line(x1 + ux * a, y1 + uy * a, x1 + ux * Math.min(len, b), y1 + uy * Math.min(len, b), t0 + (dur * k) / n, Math.max(0.05, dur / n), P(o, { amp: 0.5 }));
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
  function strike(el, t0, o = {}) {
    const [l, r, top, b] = span(el), y = (top + b) / 2 + 4;
    return WB.line(l - 6, y + 4, r + 10, y - 4, t0, o.dur || 0.3, { w: 6, ...o });
  }
  // A tinted rect the scene fades itself (opacity starts at 0).
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  function dot(parent, r = 12, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  // The assistant robot (Lesson 0.1). cx = centre, top = top of the antenna ball. s = 1: 220 wide, 404 tall.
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
  // Speech/thought bubble with a tail ending at (tx, ty) below or above the box.
  function bubble(x, y, w, h, tx, ty, t0, o = {}) {
    const bx = Math.max(x + 30, Math.min(x + w - 90, tx - 30));
    if (ty > y + h) WB.poly([[bx, y + h], [x, y + h], [x, y], [x + w, y], [x + w, y + h], [bx + 60, y + h], [tx, ty], [bx, y + h]], t0, o.dur || 0.6, P(o, { amp: 1.4 }));
    else WB.poly([[bx, y], [x, y], [x, y + h], [x + w, y + h], [x + w, y], [bx + 60, y], [tx, ty], [bx, y]], t0, o.dur || 0.6, P(o, { amp: 1.4 }));
  }
  function magnifier(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o, { w: o.w || 7, amp: 1.2 }));
    WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 4 }));
  }
  // A label in a box, left edge x (or centre if o.center), centred on cy. Width measured from the label.
  function chip(x, cy, str, t0, o = {}) {
    const size = o.size || 40, el = WB.text(str, x + 22, cy - size * 0.62, t0 + 0.15, { size, color: o.color, cls: o.cls, dur: o.ldur });
    const w = Math.ceil(el.getBoundingClientRect().width) + 44, h = size + 30;
    if (o.center) { x -= w / 2; el.style.left = x + 22 + 'px'; }
    if (o.dashed) dashRect(x, cy - h / 2, w, h, t0, o.dur || 0.5, P(o, { w: o.w || 4, color: o.stroke || o.color, dash: 16, gap: 10 }));
    else WB.rect(x, cy - h / 2, w, h, t0, o.dur || 0.4, P(o, { w: o.w || 4, color: o.stroke || o.color }));
    if (o.fill) WB.fill(x + 3, cy - h / 2 + 3, w - 6, h - 6, t0 + 0.3, 0.3, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    return { el, w, x, h };
  }
  function tag(x, cy, w, h, t0, o = {}) {
    WB.poly([[x, cy], [x + 30, cy - h / 2], [x + w, cy - h / 2], [x + w, cy + h / 2], [x + 30, cy + h / 2]], t0, o.dur || 0.45, P(o, { w: o.w || 5, closed: true, amp: 1 }));
    WB.circle(x + 30, cy, 7, t0 + 0.35, 0.15, P(o, { w: 4 }));
  }
  // A small person (head + body), feet at y.
  function mini(x, y, s, t0, o = {}) {
    const r = 16 * s, c = P(o, { w: o.w || 5, amp: 0.5 });
    WB.circle(x, y - 70 * s - r, r, t0, 0.2, { ...c, amp: 0.8 });
    WB.line(x, y - 70 * s, x, y - 30 * s, t0 + 0.12, 0.12, c);
    WB.poly([[x - 18 * s, y], [x, y - 30 * s], [x + 18 * s, y]], t0 + 0.2, 0.12, c);
    WB.line(x - 20 * s, y - 56 * s, x + 20 * s, y - 56 * s, t0 + 0.26, 0.1, c);
  }
  const tick = (x, y, t0, o = {}) => { const s = o.s || 1;
    return WB.poly([[x, y], [x + 14 * s, y + 18 * s], [x + 40 * s, y - 20 * s]], t0, o.dur || 0.3, P(o, { w: o.w || 7, amp: 0.5 })); };
  function cross(x, y, s, t0, o = {}) { WB.line(x - s, y - s, x + s, y + s, t0, 0.2, P(o, { w: o.w || 8 })); WB.line(x + s, y - s, x - s, y + s, t0 + 0.15, 0.2, P(o, { w: o.w || 8 })); }
  // A padlock: top of the body at y, centre x.
  function lock(x, y, s, t0, o = {}) {
    WB.rect(x - 30 * s, y, 60 * s, 46 * s, t0, 0.3, P(o));
    WB.path(`M${x - 18 * s} ${y} L${x - 18 * s} ${y - 16 * s} A${18 * s} ${18 * s} 0 0 1 ${x + 18 * s} ${y - 16 * s} L${x + 18 * s} ${y}`, t0 + 0.25, 0.3, P(o));
  }
  function pen(x, y, s, t0, o = {}) {
    WB.poly([[x, y], [x + 14 * s, y - 34 * s], [x + 96 * s, y - 116 * s], [x + 116 * s, y - 96 * s], [x + 34 * s, y - 14 * s], [x, y]], t0, 0.45, P(o, { w: o.w || 5, amp: 0.6 }));
  }
  function gear(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.circle(cx, cy, r * 0.35, t0 + 0.3, 0.2, P(o, { w: 5 }));
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4;
      WB.line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r + 16), cy + Math.sin(a) * (r + 16), t0 + 0.4 + k * 0.03, 0.08, P(o, { w: 9 })); }
  }
  // A small document (o.fresh tints it).
  function sdoc(x, y, t0, o = {}) {
    const w = o.dw || 56, h = o.dh || 70;
    if (o.fresh) WB.fill(x + 3, y + 3, w - 14, h - 6, t0 + 0.25, 0.3, 'var(--tint)', { opacity: o.fresh === true ? 0.45 : o.fresh, parent: o.parent });
    DRAW.doc(x, y, w, h, t0, { w: o.w || 5, lines: o.lines == null ? 2 : o.lines, parent: o.parent, color: o.color });
  }
  // Circular arrows (again and again), centre (cx, cy), radius r.
  function cycle(cx, cy, r, t0, o = {}) {
    const arc = (a0, a1) => [...Array(13)].map((_, k) => { const a = a0 + (a1 - a0) * k / 12; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    [[-2.9, -0.4], [0.24, 2.74]].forEach(([a0, a1], i) => {
      const pts = arc(a0, a1), [ex, ey] = pts[12], [px, py] = pts[11], an = Math.atan2(ey - py, ex - px), L = 18 * (o.s || 1);
      WB.path(WB.roughD(pts, 0.8), t0 + i * 0.3, 0.3, P(o));
      WB.poly([[ex - L * Math.cos(an - 0.5), ey - L * Math.sin(an - 0.5)], [ex, ey], [ex - L * Math.cos(an + 0.5), ey - L * Math.sin(an + 0.5)]], t0 + i * 0.3 + 0.28, 0.12, P(o, { amp: 0.4 }));
    });
  }
  // An hourglass, centre (cx, cy), s = 1: 80 wide, 120 tall.
  function hourglass(cx, cy, s, t0, o = {}) {
    const k = (x, y) => [cx + x * s, cy + y * s];
    WB.line(...k(-44, -60), ...k(44, -60), t0, 0.15, P(o)); WB.line(...k(-44, 60), ...k(44, 60), t0 + 0.1, 0.15, P(o));
    WB.poly([k(-34, -60), k(-34, -40), k(-6, 0), k(-34, 40), k(-34, 60)], t0 + 0.2, 0.3, P(o, { amp: 0.6 }));
    WB.poly([k(34, -60), k(34, -40), k(6, 0), k(34, 40), k(34, 60)], t0 + 0.3, 0.3, P(o, { amp: 0.6 }));
    WB.poly([k(-22, 58), k(0, 36), k(22, 58)], t0 + 0.55, 0.2, P(o, { w: 4, amp: 0.4, color: mu }));
  }
  // A heap: three sacks side by side, growing. s = 1: 150 wide, 110 tall; bottom at by.
  function heap(cx, by, s, t0, o = {}) {
    [[-50, 0.55], [0, 0.8], [52, 1]].forEach(([dx, f], i) => {
      const w = 44 * s * (0.7 + f * 0.3), h = 110 * s * f, x = cx + dx * s;
      WB.path(`M${x - w / 2} ${by} L${x - w / 2 + 4} ${by - h + 12} Q${x} ${by - h - 6} ${x + w / 2 - 4} ${by - h + 12} L${x + w / 2} ${by} Z`, t0 + i * 0.15, 0.3, P(o));
    });
  }
  // A calendar page, top-left (x, y), w x h.
  function calendar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o)); WB.line(x, y + h * 0.26, x + w, y + h * 0.26, t0 + 0.3, 0.15, P(o, { w: 5 }));
    [0.3, 0.7].forEach((f, i) => WB.line(x + w * f, y - 12, x + w * f, y + 12, t0 + 0.35 + i * 0.05, 0.1, P(o, { w: 5 })));
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++)
      WB.rect(x + w * (0.14 + c * 0.27), y + h * (0.4 + r * 0.28), w * 0.16, h * 0.14, t0 + 0.45 + (r * 3 + c) * 0.04, 0.1, P(o, { w: 3 }));
  }

  // ---- kitchen furniture -------------------------------------------------------------------------------
  const K = {
    fridge(x, y, w, h, t0, o = {}) {
      WB.rect(x, y, w, h, t0, 0.6, P(o, { w: o.w || 7 }));
      WB.line(x, y + h * 0.3, x + w, y + h * 0.3, t0 + 0.4, 0.2, P(o));
      WB.line(x + w - 26, y + h * 0.08, x + w - 26, y + h * 0.22, t0 + 0.5, 0.15, P(o, { w: 8 }));
      WB.line(x + w - 26, y + h * 0.38, x + w - 26, y + h * 0.6, t0 + 0.55, 0.15, P(o, { w: 8 }));
    },
    // A fridge with its door open to the right; returns the door shelf position {x, y} (milk goes there).
    fridgeOpen(x, y, w, h, t0, o = {}) {
      WB.rect(x, y, w, h, t0, 0.6, P(o, { w: o.w || 7 }));
      [0.35, 0.6].forEach((f, i) => WB.line(x + 14, y + h * f, x + w - 14, y + h * f, t0 + 0.4 + i * 0.1, 0.2, P(o, { w: 4, color: mu })));
      const dw = w * 0.55;
      WB.poly([[x + w, y], [x + w + dw, y + 40], [x + w + dw, y + h - 40], [x + w, y + h]], t0 + 0.5, 0.5, P(o, { w: o.w || 7, closed: true, amp: 1 }));
      [0.38, 0.66].forEach((f, i) => WB.line(x + w + 10, y + h * f + 6, x + w + dw - 10, y + h * f + 18, t0 + 0.8 + i * 0.1, 0.2, P(o, { w: 5 })));
      return { x: x + w + dw / 2, y: y + h * 0.66 + 12 };
    },
    freezer(x, y, w, h, t0, o = {}) {
      WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
      WB.line(x - 8, y + 30, x + w + 8, y + 30, t0 + 0.35, 0.2, P(o));
      WB.line(x + w / 2 - 40, y + 14, x + w / 2 + 40, y + 14, t0 + 0.5, 0.15, P(o, { w: 7 }));
      const cx = x + w / 2, cy = y + 30 + (h - 30) / 2, r = Math.min(w, h) * 0.22;
      [0, 1, 2].forEach((k) => { const a = k * Math.PI / 3;
        WB.line(cx - r * Math.cos(a), cy - r * Math.sin(a), cx + r * Math.cos(a), cy + r * Math.sin(a), t0 + 0.6 + k * 0.1, 0.15, P(o, { w: 5, color: mu })); });
    },
    spiceRack(x, y, w, t0, o = {}) {
      [0, 1].forEach((r) => {
        const sy = y + r * 110;
        WB.line(x, sy, x + w, sy, t0 + r * 0.3, 0.25, P(o, { w: 7 }));
        for (let k = 0; k < 4; k++) { const jx = x + 18 + k * (w - 36) / 4;
          WB.rect(jx, sy - 64, 38, 64, t0 + 0.15 + r * 0.3 + k * 0.06, 0.15, P(o, { w: 4 }));
          WB.line(jx - 3, sy - 74, jx + 41, sy - 74, t0 + 0.25 + r * 0.3 + k * 0.06, 0.08, P(o, { w: 6 })); }
      });
    },
    breadBin(x, by, w, h, t0, o = {}) {
      WB.path(`M${x} ${by} L${x} ${by - h * 0.45} Q${x} ${by - h} ${x + w * 0.4} ${by - h} L${x + w * 0.6} ${by - h} Q${x + w} ${by - h} ${x + w} ${by - h * 0.45} L${x + w} ${by} Z`, t0, 0.6, P(o, { w: o.w || 7 }));
      WB.path(`M${x + 8} ${by - h * 0.4} Q${x + w / 2} ${by - h * 0.62} ${x + w - 8} ${by - h * 0.4}`, t0 + 0.5, 0.25, P(o, { w: 5 }));
      WB.line(x + w / 2 - 22, by - h * 0.32, x + w / 2 + 22, by - h * 0.32, t0 + 0.65, 0.12, P(o, { w: 7 }));
    },
    cupboard(x, y, w, h, t0, o = {}) {
      WB.rect(x, y, w, h, t0, 0.6, P(o, { w: o.w || 7 }));
      WB.line(x + w / 2, y, x + w / 2, y + h, t0 + 0.4, 0.2, P(o));
      WB.circle(x + w / 2 - 22, y + h * 0.5, 7, t0 + 0.55, 0.1, P(o, { w: 5, amp: 0.4 }));
      WB.circle(x + w / 2 + 22, y + h * 0.5, 7, t0 + 0.6, 0.1, P(o, { w: 5, amp: 0.4 }));
    },
    // An open cupboard (doors swung out), returns the shelf position {x, y}.
    cupboardOpen(x, y, w, h, t0, o = {}) {
      WB.rect(x, y, w, h, t0, 0.6, P(o, { w: o.w || 7 }));
      WB.line(x + 10, y + h * 0.55, x + w - 10, y + h * 0.55, t0 + 0.35, 0.2, P(o, { w: 5, color: mu }));
      const d = w * 0.32;
      WB.poly([[x, y], [x - d, y + 30], [x - d, y + h - 30], [x, y + h]], t0 + 0.45, 0.4, P(o, { closed: true, amp: 1 }));
      WB.poly([[x + w, y], [x + w + d, y + 30], [x + w + d, y + h - 30], [x + w, y + h]], t0 + 0.55, 0.4, P(o, { closed: true, amp: 1 }));
      return { x: x + w / 2, y: y + h * 0.55 };
    },
    // A milk carton standing on by, centre cx; s = 1: 64 wide, 150 tall.
    milk(cx, by, s, t0, o = {}) {
      const k = (x, y) => [cx + x * s, by + y * s];
      WB.poly([k(-32, 0), k(-32, -108), k(32, -108), k(32, 0)], t0, 0.4, P(o, { closed: true, amp: 0.8 }));
      WB.poly([k(-32, -108), k(-20, -138), k(20, -138), k(32, -108)], t0 + 0.3, 0.25, P(o, { amp: 0.5 }));
      WB.line(...k(-20, -148), ...k(20, -148), t0 + 0.45, 0.1, P(o, { w: 5 }));
      WB.path(`M${k(0, -84).join(' ')} Q${k(-16, -58).join(' ')} ${k(0, -48).join(' ')} Q${k(16, -58).join(' ')} ${k(0, -84).join(' ')}`, t0 + 0.5, 0.2, P(o, { w: 4 }));
    },
    // A flour sack standing on by; s = 1: 110 wide, 150 tall.
    flour(cx, by, s, t0, o = {}) {
      const k = (x, y) => [cx + x * s, by + y * s].join(' ');
      WB.path(`M${k(-52, 0)} Q${k(-62, -70)} ${k(-40, -120)} L${k(40, -120)} Q${k(62, -70)} ${k(52, 0)} Z`, t0, 0.5, P(o));
      WB.path(`M${k(-40, -120)} L${k(-30, -146)} L${k(-10, -130)} L${k(8, -148)} L${k(24, -128)} L${k(40, -120)}`, t0 + 0.4, 0.3, P(o, { w: 5 }));
      // a wheat ear
      WB.line(cx, by - 18 * s, cx, by - 90 * s, t0 + 0.6, 0.15, P(o, { w: 4, color: mu }));
      [0, 1, 2].forEach((i) => { const y = by - (44 + i * 16) * s;
        WB.line(cx, y, cx - 14 * s, y - 12 * s, t0 + 0.7 + i * 0.05, 0.08, P(o, { w: 4, color: mu }));
        WB.line(cx, y, cx + 14 * s, y - 12 * s, t0 + 0.72 + i * 0.05, 0.08, P(o, { w: 4, color: mu })); });
    },
    // A scoop: bowl at (cx, cy), handle to the right.
    scoop(cx, cy, s, t0, o = {}) {
      WB.path(`M${cx - 50 * s} ${cy - 10 * s} Q${cx - 46 * s} ${cy + 40 * s} ${cx} ${cy + 40 * s} Q${cx + 46 * s} ${cy + 40 * s} ${cx + 50 * s} ${cy - 10 * s} Z`, t0, 0.4, P(o));
      WB.line(cx + 50 * s, cy - 4 * s, cx + 120 * s, cy - 30 * s, t0 + 0.35, 0.2, P(o, { w: 9 }));
    },
  };

  // ---- store icons ("the furniture"), centred on (cx, cy); s = 1: about 140 wide, 110 tall ----------------
  const ST = {
    rel(cx, cy, s, t0, o = {}) { const X = (v) => cx + v * s, Y = (v) => cy + v * s;
      WB.rect(X(-66), Y(-50), 132 * s, 100 * s, t0, 0.4, P(o));
      WB.line(X(-66), Y(-18), X(66), Y(-18), t0 + 0.3, 0.15, P(o)); WB.line(X(-66), Y(16), X(66), Y(16), t0 + 0.38, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 2) }));
      WB.line(X(-14), Y(-50), X(-14), Y(50), t0 + 0.45, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 2) })); },
    kv(cx, cy, s, t0, o = {}) { const X = (v) => cx + v * s, Y = (v) => cy + v * s;
      WB.circle(X(-52), Y(0), 18 * s, t0, 0.3, P(o, { amp: 0.7 }));
      WB.line(X(-34), Y(0), X(4), Y(0), t0 + 0.25, 0.15, P(o)); WB.line(X(-10), Y(0), X(-10), Y(16), t0 + 0.35, 0.08, P(o)); WB.line(X(-22), Y(0), X(-22), Y(12), t0 + 0.38, 0.08, P(o));
      WB.arrow(X(8), Y(0), X(22), Y(0), t0 + 0.4, 0.1, P(o, { head: 12 * s + 4 }));
      WB.rect(X(28), Y(-34), 50 * s, 68 * s, t0 + 0.45, 0.3, P(o)); },
    doc(cx, cy, s, t0, o = {}) { const X = (v) => cx + v * s, Y = (v) => cy + v * s;
      DRAW.doc(X(-46), Y(-58), 92 * s, 116 * s, t0, P(o, { lines: 0 }));
      [[-26, 18, -22], [-12, 22, 0], [-12, 14, 20], [-26, 6, 40]].forEach(([a, b, y], i) =>
        WB.line(X(a), Y(y), X(b), Y(y), t0 + 0.45 + i * 0.06, 0.1, P(o, { w: Math.max(3, (o.w || 6) - 2), color: mu }))); },
    wide(cx, cy, s, t0, o = {}) { const X = (v) => cx + v * s, Y = (v) => cy + v * s;
      WB.rect(X(-72), Y(-46), 144 * s, 92 * s, t0, 0.4, P(o));
      for (let k = 1; k < 6; k++) WB.line(X(-72 + k * 24), Y(-46), X(-72 + k * 24), Y(46), t0 + 0.3 + k * 0.04, 0.1, P(o, { w: Math.max(3, (o.w || 6) - 2) }));
      WB.line(X(-72), Y(-18), X(72), Y(-18), t0 + 0.55, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 2) })); },
    graph(cx, cy, s, t0, o = {}) { const X = (v) => cx + v * s, Y = (v) => cy + v * s;
      const N = [[-52, -22], [0, -48], [50, -4], [-12, 40], [56, 46]];
      [[0, 1], [1, 2], [0, 3], [3, 2], [2, 4]].forEach(([a, b], i) => WB.line(X(N[a][0]), Y(N[a][1]), X(N[b][0]), Y(N[b][1]), t0 + 0.3 + i * 0.06, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 2) })));
      N.forEach(([x, y], i) => { const c = WB.circle(X(x), Y(y), 13 * s, t0 + i * 0.06, 0.2, P(o, { amp: 0.5 })); c.setAttribute('fill', 'var(--ground)'); }); },
    vec(cx, cy, s, t0, o = {}) { const X = (v) => cx + v * s, Y = (v) => cy + v * s;
      WB.poly([[X(-60), Y(-54)], [X(-60), Y(48)], [X(66), Y(48)]], t0, 0.35, P(o, { amp: 0.6 }));
      [[40, -40], [56, 8], [6, -50]].forEach(([x, y], i) => WB.arrow(X(-60), Y(48), X(x), Y(y), t0 + 0.3 + i * 0.1, 0.2, P(o, { w: Math.max(3, (o.w || 6) - 1), head: 14 * s + 4 }))); },
    search(cx, cy, s, t0, o = {}) { const X = (v) => cx + v * s, Y = (v) => cy + v * s;
      [-36, -12, 12].forEach((y, i) => WB.line(X(-66), Y(y), X(i === 2 ? -10 : 10), Y(y), t0 + i * 0.06, 0.12, P(o, { w: Math.max(3, (o.w || 6) - 2), color: mu })));
      WB.circle(X(22), Y(-4), 34 * s, t0 + 0.2, 0.35, P(o, { amp: 1 }));
      WB.line(X(46), Y(20), X(70), Y(46), t0 + 0.5, 0.15, P(o, { w: (o.w || 6) + 3 })); },
    obj(cx, cy, s, t0, o = {}) { const X = (v) => cx + v * s, Y = (v) => cy + v * s;
      WB.circle(X(0), Y(-38), 62 * s, t0, 0.35, P(o, { ry: 16 * s, amp: 0.8, turns: 1 }));
      WB.line(X(-62), Y(-38), X(-46), Y(46), t0 + 0.25, 0.15, P(o)); WB.line(X(62), Y(-38), X(46), Y(46), t0 + 0.3, 0.15, P(o));
      WB.path(WB.roughD([...Array(13)].map((_, k) => [X(-46 + k * 92 / 12), Y(46 + 12 * Math.sin(Math.PI * k / 12))]), 0.6), t0 + 0.4, 0.2, P(o));
      WB.path(`M${X(-56)} ${Y(-30)} Q${X(0)} ${Y(-110)} ${X(56)} ${Y(-30)}`, t0 + 0.55, 0.2, P(o, { w: Math.max(3, (o.w || 6) - 2), color: mu })); },
    queue(cx, cy, s, t0, o = {}) { const X = (v) => cx + v * s, Y = (v) => cy + v * s;
      [0, 1, 2, 3].forEach((k) => WB.rect(X(-76 + k * 34), Y(-26), 26 * s, 52 * s, t0 + k * 0.08, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 1) })));
      WB.arrow(X(60), Y(0), X(84), Y(0), t0 + 0.4, 0.12, P(o, { head: 12 * s + 4 })); },
  };
  // Names as spoken.
  const STN = { rel: 'relational', kv: 'key-value', doc: 'document', wide: 'wide-column', graph: 'graph', vec: 'vector', search: 'search',
    obj: 'object storage', queue: 'queue' };

  // ---- the four questions (data), icons centred on (cx, cy); s = 1: about 110 px -------------------------
  const Q = {
    access(cx, cy, s, t0, o = {}) { const X = (v) => cx + v * s, Y = (v) => cy + v * s;
      WB.rect(X(-26), Y(-30), 52 * s, 60 * s, t0, 0.3, P(o));
      WB.arrow(X(-78), Y(-14), X(-32), Y(-14), t0 + 0.25, 0.2, P(o, { head: 14 * s + 4 }));
      WB.arrow(X(32), Y(14), X(78), Y(14), t0 + 0.45, 0.2, P(o, { head: 14 * s + 4 })); },
    cons(cx, cy, s, t0, o = {}) { const X = (v) => cx + v * s, Y = (v) => cy + v * s;
      WB.circle(X(0), Y(0), 46 * s, t0, 0.4, P(o, { amp: 1.2 }));
      WB.line(X(0), Y(0), X(0), Y(-30), t0 + 0.35, 0.12, P(o, { w: 5 })); WB.line(X(0), Y(0), X(-22), Y(10), t0 + 0.45, 0.12, P(o, { w: 5 })); },
    size(cx, cy, s, t0, o = {}) { const X = (v) => cx + v * s, Y = (v) => cy + v * s;
      WB.line(X(-60), Y(46), X(62), Y(46), t0, 0.2, P(o));
      [[-48, 30], [-12, 56], [24, 90]].forEach(([x, h], i) => WB.rect(X(x), Y(46 - h), 28 * s, h * s, t0 + 0.15 + i * 0.12, 0.2, P(o, { w: Math.max(3, (o.w || 6) - 1) }))); },
    shape(cx, cy, s, t0, o = {}) { const X = (v) => cx + v * s, Y = (v) => cy + v * s;
      WB.circle(X(-40), Y(14), 22 * s, t0, 0.3, P(o, { amp: 0.7 }));
      WB.poly([[X(0), Y(-44)], [X(26), Y(0)], [X(-26), Y(0)]], t0 + 0.2, 0.3, P(o, { closed: true, amp: 0.5 }));
      WB.rect(X(22), Y(10), 40 * s, 40 * s, t0 + 0.4, 0.25, P(o)); },
    // a price tag with a "?" (o.mark: the character written on it)
    cost(cx, cy, s, t0, o = {}) { const X = (v) => cx + v * s, Y = (v) => cy + v * s;
      WB.poly([[X(-60), Y(0)], [X(-30), Y(-36)], [X(60), Y(-36)], [X(60), Y(36)], [X(-30), Y(36)]], t0, 0.4, P(o, { closed: true, amp: 0.8 }));
      WB.circle(X(-30), Y(0), 7 * s, t0 + 0.35, 0.12, P(o, { w: 4, amp: 0.3 }));
      if (o.label !== false) return WB.text(o.mark || '$', X(16), Y(0) - 40 * Math.max(1, s) * 0.62, t0 + 0.4, { align: 'center', size: Math.max(36, 44 * s), dur: 0.2, color: o.color }); },
  };
  const QN = [['access', 'access pattern'], ['cons', 'consistency need'], ['size', 'size and growth'], ['shape', 'query shape']];

  // The four-question sidebar (s06-s10, s23): rows at QY, icon at x 130, label at x 205. at: draw time of row k
  // (array) or a number for all. Returns { rows: [{ G, glow }], div } ; the scene dims rows with G.then().
  const QY = [170, 320, 470, 620, 770];
  function qSide(F, at, o = {}) {
    const ts = Array.isArray(at) ? at : QN.map((_, k) => at + k * (o.step || 0));
    const rows = QN.map(([ic, name], k) => {
      const G = F.group(), y = QY[k], t = ts[k];
      const glow = glow0(G.g, 66, y - 62, 470, 124);
      Q[ic](128, y, 0.72, t, G.o({ w: 5 }));
      const el = G.text(name, 205, y - 26, t + 0.2, { size: 40, dur: o.ldur });
      return { G, glow, el };
    });
    WB.line(560, 90, 560, 860, o.div != null ? o.div : ts[0], 0.4, { w: 4, color: mu });
    return { rows };
  }
  function glow0(parent, x, y, w, h) { return glow(x, y, w, h, parent, 10); }
  // The sidebar moving its focus from row `prev` (-1: none, drawn at o.draw) to row `cur` at time `at`.
  // o.all: every row comes back to full strength at `at`. Call SB.render(t) after F.apply(t).
  function sideStep(F, prev, cur, at, o = {}) {
    const SB = qSide(F, o.draw != null ? o.draw : -3, { step: o.step || 0, div: o.div });
    SB.rows.forEach((r, k) => {
      if (prev >= 0 && k !== prev) r.G.then(-3, 0.3, 0.01);
      r.G.then(at, o.all || k === cur ? 1 : 0.3, 0.5);
    });
    SB.render = (t) => SB.rows.forEach((r, k) => {
      r.glow.style.opacity = 0.3 * ((k === prev ? 1 - MG.prog(t, at, 0.5) : 0) + (k === cur ? MG.prog(t, at, 0.5) : 0)); });
    return SB;
  }

  // ---- the placement strip (s12-s22): nine cards along the bottom ------------------------------------------
  const DATA = [['source files', 'obj'], ['cleaned text', 'obj'], ['chunk text', 'search'], ['embeddings', 'vec'], ['permissions', 'rel'],
    ['records', 'rel'], ['jobs', 'queue'], ['Q&A logs', 'rel'], ['cache', 'kv']];
  const SY = 800, SH = 70, IY = 728;   // card top, card height, icon centre
  // at: { cards: t | [t...], icons: { i: t } }. Returns { cards: [{ x, w, cx, el, G }], G (whole strip group) }.
  function strip(F, at = {}) {
    const G = F.group(), seed = 9101;
    const tc = (i) => (Array.isArray(at.cards) ? at.cards[i] : (at.cards == null ? -3 : at.cards + i * 0.12));
    const els = DATA.map(([s], i) => G.text(s, 0, SY + 10, tc(i) + 0.2, { size: 36, dur: at.fast ? 0.2 : undefined }));
    const ws = els.map((el) => Math.ceil(el.getBoundingClientRect().width) + 34), tot = ws.reduce((a, b) => a + b, 0);
    const gap = (1800 - tot) / 8; let x = 60;
    const cards = ws.map((w, i) => { const c = { x, w, cx: x + w / 2, el: els[i] }; els[i].style.left = x + 17 + 'px'; x += w + gap; return c; });
    cards.forEach((c, i) => { WB.seed(seed + i); WB.rect(c.x, SY, c.w, SH, tc(i), 0.35, G.o({ w: 5 })); });
    const icons = at.icons || {};
    Object.keys(icons).forEach((i) => icon(G, cards, +i, icons[i]));
    // "?" over every card not yet placed (at.q: time), leaving when its icon is drawn
    const qs = at.q == null ? [] : cards.map((c, i) => WB.text('?', c.cx, IY - 40, at.q + i * 0.06, { align: 'center', size: 56, color: mu, dur: 0.15 }));
    const qOut = cards.map((_, i) => (icons[i] != null ? icons[i] : Infinity));
    WB.seed(at.seed || 7);
    const SP = { cards, G, qs,
      place(i, t0) { qOut[i] = t0; icon(G, cards, i, t0); WB.seed(at.seed || 7); },
      apply(t) { const g = parseFloat(G.g.style.opacity || 1); qs.forEach((e, i) => (e.style.opacity = g * (1 - MG.prog(t, qOut[i] - 0.4, 0.3)))); } };
    return SP;
  }
  // A placement scene (s13-s21): the strip with cards placed before `i` at rest, card i tinted while the scene
  // runs, and a focus group FG (fades out over the last 0.85 s, for the cut to the next scene).
  // Layout of the focus: data at x 300, store at x 960 (cy 300), labels at y 440, right column x 1260-1850,
  // bottom row y 500-670. Returns { SP, FG, apply(t) }.
  const PL = { dx: 300, sx: 960, cy: 300, ly: 440 };
  function placeBoard(F, i, T, o = {}) {
    const icons = {}; for (let k = 0; k < i; k++) icons[k] = -3;
    const SP = strip(F, { icons, q: -3 });
    const c = SP.cards[i], gl = glow(c.x + 4, SY + 4, c.w - 8, SH - 8, SP.G.g, 6);
    const FG = F.group(T - 0.85, 0, 0.6);
    return { SP, FG, apply(t) { SP.apply(t); gl.style.opacity = 0.4 * MG.prog(t, 0.05, 0.4) * (1 - MG.prog(t, T - 0.85, 0.6)); } };
  }
  // Draw card i's store icon above it (chunk text gets search plus a small vector next to it).
  function icon(G, cards, i, t0, o = {}) {
    const c = cards[i], kind = DATA[i][1], par = o.G || G; WB.seed(9200 + i);
    if (i === 2) { ST.search(c.cx - 36, IY, 0.42, t0, par.o({ w: 4 })); ST.vec(c.cx + 50, IY, 0.36, t0 + 0.3, par.o({ w: 4 })); }
    else ST[kind](c.cx, IY, 0.46, t0, par.o({ w: 4 }));
  }

  window.S = { P, mu, ac, dashLine, dashRect, fader, span, under, ring, strike, glow, dot, robot, bubble, magnifier, chip, tag, mini, tick, cross,
    lock, pen, gear, sdoc, cycle, hourglass, heap, calendar, K, ST, STN, Q, QN, QY, qSide, DATA, SY, SH, IY, strip, icon, sideStep, placeBoard, PL };
})();
