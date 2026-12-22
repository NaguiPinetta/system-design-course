// Lesson 5.10 drawings shared by several shots (project-only; not a kit file, sync.sh leaves it alone).
// Load after wb.js and draw.js. Generic helpers copied from l4-7 (from l3-7, l2-5 and l0-3).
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
  // Pieces of text laid out left to right on one line (measured), each written at its own time.
  function seq(G, x, y, parts, o = {}) {
    const els = []; let cx = x;
    parts.forEach(([str, t0, e = {}]) => { const el = G.text(str, cx, y, t0, { size: o.size || 52, cps: o.cps || 20, ...e });
      cx += el.offsetWidth + (o.gap == null ? 18 : o.gap); els.push(el); });
    return els;
  }


  // A funnel (filter), centre (cx, cy), s scales (1 = 110 wide).
  function funnel(cx, cy, s, t0, o = {}) {
    const X = (v) => cx + v * s, Y = (v) => cy + v * s;
    WB.poly([[X(-55), Y(-45)], [X(55), Y(-45)], [X(12), Y(10)], [X(12), Y(50)], [X(-12), Y(62)], [X(-12), Y(10)]], t0, 0.5, P(o, { closed: true, amp: 0.8 }));
  }
  // A hand-drawn ellipse outline (a region), centre (cx, cy).
  const oval = (cx, cy, rx, ry, t0, o = {}) => WB.circle(cx, cy, rx, t0, o.dur || 0.6, P(o, { ry, amp: 2, turns: 1.02 }));
  // A brick wall (a limit), x, y, w, h.
  function wall(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    const n = 4, rh = h / n;
    for (let k = 1; k < n; k++) WB.line(x, y + k * rh, x + w, y + k * rh, t0 + 0.3 + k * 0.06, 0.12, P(o, { w: 4 }));
    for (let k = 0; k < n; k++) { const off = k % 2 ? w / 2 : w / 4; WB.line(x + off, y + k * rh, x + off, y + (k + 1) * rh, t0 + 0.5 + k * 0.05, 0.08, P(o, { w: 4 }));
      if (k % 2 === 0) WB.line(x + off + w / 2, y + k * rh, x + off + w / 2, y + (k + 1) * rh, t0 + 0.52 + k * 0.05, 0.08, P(o, { w: 4 })); }
  }
  // A gear (machinery), centre (cx, cy), radius r.
  function gear(cx, cy, r, t0, o = {}) {
    const pts = []; const n = 8;
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, b = a + Math.PI / n * 0.5, c = a + Math.PI / n, d2 = c + Math.PI / n * 0.5;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(b) * r * 1.3, cy + Math.sin(b) * r * 1.3],
        [cx + Math.cos(c) * r * 1.3, cy + Math.sin(c) * r * 1.3], [cx + Math.cos(d2) * r, cy + Math.sin(d2) * r]); }
    WB.poly(pts, t0, 0.6, P(o, { closed: true, amp: 0.6 }));
    WB.circle(cx, cy, r * 0.38, t0 + 0.5, 0.2, P(o, { w: 5 }));
  }

  function eyeOff(cx, cy, s, t0, o = {}) {
    eye(cx, cy, s, t0, o);
    WB.line(cx - 44 * s, cy + 36 * s, cx + 44 * s, cy - 36 * s, t0 + 0.5, 0.2, P(o));
  }
  function eye(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 50 * s} ${cy} Q${cx} ${cy - 44 * s} ${cx + 50 * s} ${cy} Q${cx} ${cy + 44 * s} ${cx - 50 * s} ${cy}`, t0, 0.4, P(o));
    WB.circle(cx, cy, 11 * s, t0 + 0.3, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 1) }));
  }

  // ======== Lesson 5.10 drawings. Visual threads:
  //   - you and the assistant robot with its shopping list of stores (s01-s02);
  //   - the store: a cylinder with its kind drawn inside (vector arrows, table grid, bolt, nodes, wide columns, key);
  //   - the reply page on the left (s05-s11), one row per line of the reply; the right half illustrates it;
  //   - permission groups as tags ('group A', 'group B') on vectors and people (s06, s09, s10, s13);
  //   - the checklist clipboard (s12).

  // Kind icons, centre (cx, cy), s scales (1 = about 80 px).
  function icon(kind, cx, cy, s, t0, o = {}) {
    const X = (v) => cx + v * s, Y = (v) => cy + v * s, q = (e = {}) => P(o, { w: o.w || 5, ...e });
    if (kind === 'vec') {
      [[-8, -34], [26, -24], [38, 8]].forEach(([a, b], k) => WB.arrow(X(-32), Y(28), X(a), Y(b), t0 + k * 0.12, 0.2, q({ head: 12 * s + 2 })));
    } else if (kind === 'rel') {
      WB.rect(X(-40), Y(-30), 80 * s, 60 * s, t0, 0.3, q());
      WB.line(X(-40), Y(-10), X(40), Y(-10), t0 + 0.25, 0.12, q({ w: 4 }));
      WB.line(X(-40), Y(10), X(40), Y(10), t0 + 0.3, 0.12, q({ w: 4 }));
      WB.line(X(-8), Y(-30), X(-8), Y(30), t0 + 0.35, 0.12, q({ w: 4 }));
    } else if (kind === 'cache') {
      bolt(cx, cy, 0.62 * s, t0, q({ w: o.w || 6 }));
    } else if (kind === 'graph') {
      const N = [[-30, 22], [0, -26], [32, 16]];
      WB.line(X(-30), Y(22), X(0), Y(-26), t0 + 0.2, 0.12, q({ w: 4 })); WB.line(X(0), Y(-26), X(32), Y(16), t0 + 0.25, 0.12, q({ w: 4 }));
      WB.line(X(-30), Y(22), X(32), Y(16), t0 + 0.3, 0.12, q({ w: 4 }));
      N.forEach(([a, b], k) => { const c = WB.circle(X(a), Y(b), 11 * s, t0 + k * 0.08, 0.15, q()); c.setAttribute('fill', 'var(--ground)'); });
    } else if (kind === 'wide') {
      WB.rect(X(-44), Y(-26), 88 * s, 52 * s, t0, 0.3, q());
      [-22, 0, 22].forEach((v, k) => WB.line(X(v), Y(-26), X(v), Y(26), t0 + 0.25 + k * 0.05, 0.1, q({ w: 4 })));
      WB.line(X(-44), Y(-8), X(44), Y(-8), t0 + 0.4, 0.12, q({ w: 4 }));
    } else if (kind === 'kv') {
      WB.circle(X(-22), Y(0), 16 * s, t0, 0.25, q());
      WB.line(X(-6), Y(0), X(40), Y(0), t0 + 0.2, 0.15, q());
      WB.line(X(26), Y(0), X(26), Y(14), t0 + 0.3, 0.08, q({ w: 4 })); WB.line(X(38), Y(0), X(38), Y(12), t0 + 0.33, 0.08, q({ w: 4 }));
    }
  }
  // A store: a cylinder with its kind inside, top at y, centre cx. o.sw x o.sh (default 170 x 120); o.label below.
  function store(cx, y, kind, t0, o = {}) {
    const w = o.sw || 170, h = o.sh || 120, ry = Math.max(12, w * 0.14);
    DRAW.db(cx, y, w, h, t0, { parent: o.parent, w: o.w || 6, color: o.color });
    if (kind) icon(kind, cx, y + ry / 2 + h / 2 + 2, o.is || w / 190, t0 + 0.55, { parent: o.parent, w: 5, color: o.color });
    if (o.label) return WB.text(o.label, cx, y + h + ry + 8, t0 + 0.5, { align: 'center', size: o.size || 40, color: o.lc });
  }
  // A page with a small folded corner (rows can sit close to the top right).
  function page(x, y, w, h, t0, o = {}) {
    const c = o.c || 70;
    WB.poly([[x, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x, y + h], [x, y]], t0, o.dur || 0.6, P(o));
    WB.poly([[x + w - c, y], [x + w - c, y + c], [x + w, y + c]], t0 + (o.dur || 0.6) * 0.8, 0.2, P(o, { w: Math.max(3, (o.w || 6) - 2) }));
  }
  // A permission-group tag ("group A") with its label; returns the label element.
  function gtag(x, cy, str, t0, o = {}) {
    const w = o.tw || 190, h = o.th || 56;
    tag(x, cy, w, h, t0, P(o, { w: o.w || 4, dur: 0.35 }));
    const el = WB.text(str, x + 30 + (w - 30) / 2 + 6, cy - (o.size || 34) * 0.62, t0 + 0.25, { align: 'center', size: o.size || 34, color: o.lc });
    return el;
  }
  // A table seen from the side, with two chairs (furniture), left x, floor y. s scales (1 = 400 wide).
  function furniture(x, fy, s, t0, o = {}) {
    const X = (v) => x + v * s, Y = (v) => fy - v * s, q = (e = {}) => P(o, { w: o.w || 6, ...e });
    WB.line(X(0), Y(200), X(0), Y(0), t0, 0.25, q()); WB.line(X(0), Y(80), X(70), Y(80), t0 + 0.2, 0.15, q()); WB.line(X(70), Y(80), X(70), Y(0), t0 + 0.3, 0.12, q());
    WB.line(X(90), Y(130), X(310), Y(130), t0 + 0.35, 0.3, q({ w: (o.w || 6) + 2 }));
    WB.line(X(110), Y(130), X(110), Y(0), t0 + 0.55, 0.15, q()); WB.line(X(290), Y(130), X(290), Y(0), t0 + 0.6, 0.15, q());
    WB.line(X(400), Y(200), X(400), Y(0), t0 + 0.7, 0.25, q()); WB.line(X(400), Y(80), X(330), Y(80), t0 + 0.9, 0.15, q()); WB.line(X(330), Y(80), X(330), Y(0), t0 + 1.0, 0.12, q());
  }
  // A plate (food), centre (cx, cy), s scales (1 = 260 wide).
  function plate(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 130 * s, t0, 0.5, P(o, { ry: 42 * s, amp: 1.2, turns: 1.02 }));
    WB.circle(cx, cy, 78 * s, t0 + 0.4, 0.35, P(o, { ry: 24 * s, amp: 1, turns: 1.02, w: 4 }));
  }

  // Light tints that come and go (a softer MARK.hl, for focus while other things are drawn). apply(t) in render.
  function pulser() {
    const L = [];
    return {
      add(x, y, w, h, t0, hold = 0.8, op = 0.22, parent) { const el = WB.fill(x, y, w, h, t0, 0.3, 'var(--tint)', { opacity: 0, parent }); L.push([el, t0, hold, op]); return el; },
      apply(t) { for (const [el, t0, h, op] of L) el.style.opacity = op * MG.prog(t, t0, 0.3) * (1 - MG.prog(t, t0 + 0.3 + h, 0.4)); },
    };
  }

  // ---- s01/s02: you ask which database; the assistant answers with a shopping list of stores.
  const LIST = [['vec', 'vector database'], ['rel', 'relational database'], ['cache', 'cache'], ['graph', 'graph database']];
  const LY = (k) => 220 + k * 150;
  const SUB = ['embeddings', 'metadata', null, 'relationships'];
  // at: { you, ask, pipe, bot, list, items: [4] }; o.d speed factor. Returns { Y, G, B, Bo, items }.
  function askBoard(F, at, o = {}) {
    const d = o.d == null ? 1 : o.d, D = (x) => Math.max(0.06, x * d);
    WB.seed(5102);
    const Y = F.group(), G = F.group(), B = F.group(), Bo = F.group();
    mini(300, 860, 2.2, at.you, Y.o({ w: 7, dur: D(0.8) }));
    bubble(110, 210, 560, 250, 330, 610, at.ask, Y.o({ w: 6, dur: D(0.6) }));
    Y.text('which database?', 390, 236, at.ask + D(0.4), { align: 'center', size: 56, dur: D(0.8) });
    // the knowledge pipeline under the question (three parts in a row)
    [260, 370, 480].forEach((x, k) => { WB.rect(x, 360, 70, 44, at.pipe + D(k * 0.2), D(0.25), Y.o({ w: 4 }));
      if (k) WB.line(x - 40, 382, x - 2, 382, at.pipe + D(k * 0.2 - 0.05), D(0.15), Y.o({ w: 4 })); });
    robot(1680, 300, 0.85, at.bot, { parent: B.g, speed: 1 / d });
    sideBubble(740, 170, 760, 680, 1560, 450, at.list, Bo.o({ w: 6, dur: D(0.6) }));
    const items = LIST.map(([k, s], i) => {
      icon(k, 840, LY(i) + 34, 0.8, at.items[i] - D(0.3), G.o({ w: 5 }));
      const el = G.text(s, 910, LY(i), at.items[i], { size: 50, cps: d < 1 ? 200 : 22 });
      if (SUB[i] && at.subs) G.text('for ' + SUB[i], 912, LY(i) + 62, at.subs[i], { size: 38, color: mu, cps: d < 1 ? 200 : 24 });
      return el;
    });
    WB.seed(o.seed || 5178);
    return { Y, G, B, Bo, items };
  }

  // ---- s05-s11: the reply page (left), one row per line of the reply.
  const RP = { x: 80, y: 90, w: 760, h: 790, lx: 130 };
  const RROWS = [['embeddings', 'vector DB + permission groups'], ['metadata, permissions', 'relational DB we run'],
    ['chunk text', 'with vectors, no search index'], ['question logs', 'wide-column store'], ['cached answers', 'key: question text'],
    ['missing', '?'], ['jobs', 'a table in our database']];
  const rowY = (i) => 206 + i * 96;
  // at: { page, rows: [7 times or null] }; o.d scales durations. Returns { R: [{G, lab, el, band}], Gp, F }.
  function reply(F, at, o = {}) {
    const d = o.d == null ? 1 : o.d, D = (x) => Math.max(0.06, x * d);
    WB.seed(5101);
    const Gp = F.group();
    page(RP.x, RP.y, RP.w, RP.h, at.page, Gp.o({ w: 6, dur: D(0.6) }));
    robot(170, RP.y + 18, 0.3, at.page + D(0.3), { parent: Gp.g, head: true, speed: 1 / d });
    Gp.text('the reply', 236, RP.y + 14, at.page + D(0.5), { size: 50, dur: D(0.5) });
    WB.line(RP.lx, RP.y + 96, RP.x + RP.w - 120, RP.y + 96, at.page + D(0.9), D(0.3), Gp.o({ w: 4, color: mu }));
    const R = RROWS.map(([l, v], i) => {
      const t = at.rows[i], G = F.group(), row = { G, band: [rowY(i) - 8, rowY(i) + 86] };
      if (t == null) return row;
      if (i === 5) {
        dashRect(RP.lx - 20, rowY(i) + 6, 660, 80, t - D(0.2), D(0.6), G.o({ w: 4, color: 'var(--accent)', dash: 16, gap: 10 }));
        row.lab = G.text('missing:', RP.lx, rowY(i) + 18, t + D(0.2), { size: 40, color: 'var(--accent)', dur: D(0.4) });
        row.el = G.text('?', RP.lx + 190, rowY(i) + 8, t + D(0.5), { size: 56, cls: 'accent', dur: D(0.15) });
        return row;
      }
      row.lab = G.text(l + ':', RP.lx, rowY(i), t, { size: 34, color: mu, dur: D(0.4) });
      row.el = G.text(v, RP.lx, rowY(i) + 40, t + D(0.35), { size: 40, cps: d < 1 ? 300 : 24 });
      return row;
    });
    WB.seed(o.seed || 5177);
    return { R, Gp, F };
  }
  // A "!" flag at the right of a reply row (its own group, returned).
  function rflag(rec, i, t0, o = {}) {
    const G = rec.F.group();
    G.text('!', 800, rowY(i) + 2, t0, { align: 'center', size: 76, cls: o.cls == null ? 'accent' : o.cls, dur: 0.15 });
    return G;
  }
  // A tick at the right of a reply row (in group G, or a new one, returned).
  function rtick(rec, i, t0, o = {}) {
    const G = o.G || rec.F.group();
    tick(776, rowY(i) + 44, t0, G.o({ w: 8, s: 1, color: o.color }));
    return G;
  }
  // A tint behind a reply row.
  const rtint = (rec, i, t0, op = 0.2) => WB.fill(RP.x + 20, rec.R[i].band[0], RP.w - 60, rec.R[i].band[1] - rec.R[i].band[0], t0, 0.5, 'var(--tint)', { opacity: op, parent: rec.R[i].G.g });
  // The frame of s06-s11 (cut from the previous scene): page and earlier rows at once, earlier rows dimmed;
  // `cur` rows (number or list) written at `at` (number or list); marks: { i: 'flag' | 'tick' } on earlier rows.
  function replyFrame(F, cur, at, marks = {}, o = {}) {
    const cs = [].concat(cur), ts = [].concat(at), done = o.done || [...Array(Math.min(...cs)).keys()];
    const rows = [0, 1, 2, 3, 4, 5, 6].map((i) => (done.includes(i) ? -1 : cs.includes(i) ? ts[cs.indexOf(i)] : null));
    const rec = reply(F, { page: o.page == null ? -1 : o.page, rows }, { d: 0.1 });
    rec.marks = {};
    Object.entries(marks).forEach(([i, m]) => {
      i = +i; const g = m === 'flag' ? rflag(rec, i, -1, { cls: '' }) : rtick(rec, i, -1);
      rec.marks[i] = g;
    });
    done.forEach((i) => { rec.R[i].G.then(0.05, 0.3, 0.4); if (rec.marks[i]) rec.marks[i].then(0.05, 0.3, 0.4); });
    return rec;
  }

  // ---- s12: the checklist clipboard (left), eight rows.
  const CK = { x: 80, y: 150, w: 800, h: 730, rx: 186, bx: 112, y0: 190, gap: 84 };
  const CL = ['data before store', 'sizes match the sheet', 'permissions: strong', 'who updates each copy?', 'keyword search kept',
    'filter in both, and cache', 'a plan to re-embed', 'a row for each new store'];
  function checklist(G, t0, o = {}) {
    const d = o.d == null ? 1 : o.d, D = (x) => Math.max(0.06, x * d), ry = (i) => CK.y0 + i * CK.gap;
    WB.seed(5103);
    WB.rect(CK.x, CK.y, CK.w, CK.h, t0, D(0.7), G.o({ w: 6 }));
    WB.rect(CK.x + CK.w / 2 - 80, CK.y - 22, 160, 44, t0 + D(0.4), D(0.3), G.o({ w: 6 }));
    WB.fill(CK.x + CK.w / 2 - 76, CK.y - 18, 152, 36, t0 + D(0.5), D(0.3), 'var(--tint)', { opacity: 0.35, parent: G.g });
    CL.forEach((s, i) => WB.rect(CK.bx, ry(i) + 2, 46, 46, t0 + D(0.5 + i * 0.1), D(0.25), G.o({ w: 5 })));
    WB.seed(o.seed || 5179);
    return { ry };
  }

  window.S = { seq, P, mu, NS, dashLine, dashRect, fader, span, under, ring, strike, robot, bubble, sideBubble, magnifier, stopwatch, chip, tag, mini, tick,
    title, calc, lock, bell, rings, bolt, bulb, talk, balance, gavel, pen, wordBox, ringWord, strikeWord, underWord, funnel, oval, wall, gear, eye, eyeOff,
    pulser, icon, store, page, gtag, furniture, plate, LIST, LY, askBoard, RP, RROWS, rowY, reply, rflag, rtick, rtint, replyFrame, CK, CL, checklist };
})();
