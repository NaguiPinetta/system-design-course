// Lesson 4.7 drawings shared by several shots (project-only; not a kit file, sync.sh leaves it alone).
// Load after wb.js and draw.js. Generic helpers copied from l3-7 (from l2-5 and l0-3).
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


  // ======== Lesson 4.7 drawings. Visual threads:
  //   - you and the assistant robot with its familiar list of techniques (s01-s02, s19 brings the list back);
  //   - the reply page on the left (s06-s10), one row per line of the reply, the right half illustrates it;
  //   - the 6/s x 5 s grid of answers in progress (s06, s09: the provider's ceiling cuts it at twenty);
  //   - the checklist clipboard on the left (s11-s19), one row per scene.

  // A small server (centre cx, top y), w x h default 150 x 100, optional label below.
  function srv(cx, y, t0, o = {}) {
    const w = o.sw || 150, h = o.sh || 100;
    DRAW.server(cx - w / 2, y, w, h, t0, P(o, { w: o.w || 6 }));
    if (o.label) return WB.text(o.label, cx, y + h + 10, t0 + 0.4, { align: 'center', size: o.size || 38, color: o.lc });
  }
  // A load meter: upright bar outline; returns { set(f) } that fills it from the bottom (0..1) with tint.
  function meter(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, o.dur || 0.4, P(o, { w: o.w || 5 }));
    const el = document.createElementNS(NS, 'rect');
    el.setAttribute('x', x + 6); el.setAttribute('width', w - 12); el.setAttribute('rx', 3); el.setAttribute('fill', o.fill || 'var(--tint)');
    el.style.opacity = o.op || 0.5; (o.parent || WB.group()).appendChild(el);
    const set = (f) => { const hh = Math.max(0, (h - 12) * Math.min(1, f)); el.setAttribute('y', (y + h - 6 - hh).toFixed(1)); el.setAttribute('height', hh.toFixed(1)); };
    set(0); return { el, set };
  }
  // Filled dots that pop in, each at its own time: pts [[x, y, t]]. Returns { els, render(t) }.
  function dots(pts, r, parent, o = {}) {
    const els = pts.map(([x, y]) => { const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', r); c.setAttribute('fill', o.color || 'var(--ink)');
      c.style.opacity = 0; (parent || WB.group()).appendChild(c); return c; });
    return { els, render(t) { els.forEach((c, i) => (c.style.opacity = MG.prog(t, pts[i][2], 0.15))); } };
  }
  // The answers-in-progress grid: five columns (one per second), six dots each (questions in that second).
  // Bottom-left dot at (x0, yb), spacing gap. Column c appears from tc(c). Returns the points [[x, y, t]].
  function gridPts(x0, yb, gap, tc, dt = 0.07) {
    const pts = [];
    for (let c = 0; c < 5; c++) for (let r = 0; r < 6; r++) pts.push([x0 + c * gap, yb - r * gap, tc(c) + r * dt]);
    return pts;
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

  // ---- s01/s02: you ask how to handle more traffic; the assistant answers with a familiar list.
  const LIST = ['load balancer', 'CDN', 'autoscale', 'microservices', 'cache'];
  const LY = (k) => 250 + k * 104;
  // at: { you, ask, bot, list, items: [5] } ; o.d speed factor. Returns { Y, G, B, items: [els] }.
  function askBoard(F, at, o = {}) {
    const d = o.d == null ? 1 : o.d, D = (x) => Math.max(0.06, x * d);
    WB.seed(4702);
    const Y = F.group(), G = F.group(), B = F.group(), Bo = F.group();
    mini(300, 860, 2.2, at.you, Y.o({ w: 7, dur: D(0.8) }));
    bubble(110, 210, 560, 250, 330, 610, at.ask, Y.o({ w: 6, dur: D(0.6) }));
    Y.text('how do we handle', 390, 230, at.ask + D(0.4), { align: 'center', size: 40, color: mu, dur: D(0.7) });
    Y.text('more traffic?', 390, 284, at.ask + D(1.0), { align: 'center', size: 64, dur: D(0.7) });
    // the knowledge pipeline under the question (three parts in a row), traffic arriving at it
    [260, 370, 480].forEach((x, k) => { WB.rect(x, 394, 70, 40, at.pipe + D(k * 0.2), D(0.25), Y.o({ w: 4 }));
      if (k) WB.line(x - 40, 414, x - 2, 414, at.pipe + D(k * 0.2 - 0.05), D(0.15), Y.o({ w: 4 })); });
    [0, 1, 2].forEach((k) => WB.arrow(140, 402 + k * 12, 246, 402 + k * 12, at.traffic + D(k * 0.15), D(0.2), Y.o({ w: 3, head: 10, color: mu })));
    robot(1660, 300, 0.85, at.bot, { parent: B.g, speed: 1 / d });
    sideBubble(760, 190, 680, 640, 1540, 450, at.list, Bo.o({ w: 6, dur: D(0.6) }));
    const items = LIST.map((s, k) => {
      WB.line(830, LY(k) + 32, 860, LY(k) + 32, at.items[k] - D(0.15), D(0.15), G.o({ w: 6 }));
      return G.text(s, 890, LY(k), at.items[k], { size: 54, cps: d < 1 ? 200 : 22 });
    });
    WB.seed(o.seed || 4778);
    return { Y, G, B, Bo, items };
  }

  // ---- s06-s10: the reply page (left), one row per line of the reply.
  const RP = { x: 80, y: 110, w: 740, h: 760, lx: 130 };
  const RROWS = [['peak', '6/s × 5 s = 30'], ['copies', '30 ÷ 10 = 3'], ['edge', 'CDN caches answers'],
    ['model limit', 'needs 30, allows 20'], ['assumption', 'history in a shared store']];
  const rowY = (i) => 290 + i * 114;
  // at: { page, rows: [5 times or null] }; o.d scales durations. Returns { R: [{G, lab, el, band}], Gp, F }.
  function reply(F, at, o = {}) {
    const d = o.d == null ? 1 : o.d, D = (x) => Math.max(0.06, x * d);
    WB.seed(4701);
    const Gp = F.group();
    DRAW.doc(RP.x, RP.y, RP.w, RP.h, at.page, { parent: Gp.g, lines: 0, w: 6 });
    robot(176, RP.y + 26, 0.34, at.page + D(0.3), { parent: Gp.g, head: true, speed: 1 / d });
    Gp.text('the reply', 246, RP.y + 30, at.page + D(0.5), { size: 52, dur: D(0.5) });
    WB.line(RP.lx, RP.y + 114, RP.x + RP.w - 190, RP.y + 114, at.page + D(0.9), D(0.3), Gp.o({ w: 4, color: mu }));
    const R = RROWS.map(([l, v], i) => {
      const t = at.rows[i], G = F.group(), row = { G, band: [rowY(i) - 10, rowY(i) + 104] };
      if (t == null) return row;
      row.lab = G.text(l + ':', RP.lx, rowY(i), t, { size: 36, color: mu, dur: D(0.4) });
      row.el = G.text(v, RP.lx, rowY(i) + 42, t + D(0.35), { size: 46, cps: d < 1 ? 300 : 22 });
      return row;
    });
    WB.seed(o.seed || 4777);
    return { R, Gp, F };
  }
  // A "!" flag at the right of a reply row (its own group, returned).
  function rflag(rec, i, t0, o = {}) {
    const G = rec.F.group();
    G.text('!', 770, rowY(i) + 4, t0, { align: 'center', size: 80, cls: o.cls == null ? 'accent' : o.cls, dur: 0.15 });
    return G;
  }
  // A tint behind a reply row.
  const rtint = (rec, i, t0, op = 0.2) => WB.fill(RP.x + 20, rec.R[i].band[0], RP.w - 60, rec.R[i].band[1] - rec.R[i].band[0], t0, 0.5, 'var(--tint)', { opacity: op, parent: rec.R[i].G.g });
  // The frame of s07-s10 (cut from the previous scene): page and earlier rows at once, earlier rows dimmed,
  // row `cur` written at `at`; marks: { i: 'flag' | 'tick' } on earlier rows.
  function replyFrame(F, cur, at, marks = {}) {
    const rows = [0, 1, 2, 3, 4].map((i) => (i < cur ? -1 : i === cur ? at : null));
    const rec = reply(F, { page: -1, rows }, { d: 0.1 });
    rec.marks = {};
    Object.entries(marks).forEach(([i, m]) => {
      i = +i; const g = m === 'flag' ? rflag(rec, i, -1, { cls: '' }) : rec.F.group();
      if (m === 'tick') tick(744, rowY(i) + 60, -1, g.o({ w: 7, s: 0.9, dur: 0.1 }));
      rec.marks[i] = g;
    });
    for (let i = 0; i < cur; i++) { rec.R[i].G.then(0.05, 0.3, 0.4); if (rec.marks[i]) rec.marks[i].then(0.05, 0.3, 0.4); }
    return rec;
  }

  // ---- s11-s19: the checklist clipboard (left). Row cur is this scene's row; earlier rows ticked (group Gd).
  const CK = { x: 80, y: 150, w: 760, h: 730, rx: 190, bx: 112, y0: 190, gap: 84 };
  const CL = ['peak from the sheet', 'headroom', 'one copy dies', 'health checks', 'balancing rule',
    'nothing personal at the edge', 'shared limits named', 'a number for each technique'];
  function checklist(G, Gd, t0, cur, o = {}) {
    const d = o.d == null ? 1 : o.d, D = (x) => Math.max(0.06, x * d), ry = (i) => CK.y0 + i * CK.gap;
    WB.seed(4703);
    WB.rect(CK.x, CK.y, CK.w, CK.h, t0, D(0.7), G.o({ w: 6 }));
    WB.rect(CK.x + CK.w / 2 - 80, CK.y - 22, 160, 44, t0 + D(0.4), D(0.3), G.o({ w: 6 }));
    WB.fill(CK.x + CK.w / 2 - 76, CK.y - 18, 152, 36, t0 + D(0.5), D(0.3), 'var(--tint)', { opacity: 0.35, parent: G.g });
    const els = [];
    CL.forEach((s, i) => {
      const y = ry(i), tb = t0 + D(0.5 + i * 0.1), grp = i < cur ? Gd : G;
      WB.rect(CK.bx, y + 2, 46, 46, tb, D(0.25), grp.o({ w: 5 }));
      if (i < cur) {
        els.push(Gd.text(s, CK.rx, y - 2, tb + D(0.1), { size: 40, dur: D(0.5) }));
        tick(CK.bx + 4, y + 26, tb + D(0.3), Gd.o({ w: 7, s: 0.9, dur: D(0.3) }));
      } else if (i === cur && o.labelAt != null) {
        els.push(G.text(s, CK.rx, y - 2, o.labelAt, { size: 40, cps: o.cps || 26 }));
      }
    });
    let hi = null;
    if (o.hiAt != null) hi = WB.fill(CK.bx - 16, ry(cur) - 12, CK.w - 32, 74, o.hiAt, 0.5, 'var(--tint)', { opacity: 0.22, parent: G.g });
    if (o.tickAt != null) tick(CK.bx + 4, ry(cur) + 26, o.tickAt, G.o({ w: 8, s: 0.9, color: 'var(--accent)' }));
    WB.seed(o.seed || 4779);
    return { els, ry, hi };
  }
  // The frame of s12-s19: heading and checklist redrawn at once; row cur written at labelAt.
  function ckFrame(F, cur, o) {
    const G = F.group(), Gd = F.group(0.5, 0.5);
    G.text('a quick checklist', 460, 46, 0, { align: 'center', size: 56, dur: 0.3 });
    const C = checklist(G, Gd, 0, cur, { d: 0.12, ...o });
    return { G, Gd, C };
  }

  window.S = { seq, P, mu, NS, dashLine, dashRect, fader, span, under, ring, strike, robot, bubble, sideBubble, magnifier, stopwatch, chip, tag, mini, tick,
    title, calc, lock, bell, rings, bolt, bulb, talk, balance, gavel, pen, wordBox, ringWord, strikeWord, underWord,
    srv, meter, dots, gridPts, funnel, oval, wall, gear, LIST, LY, askBoard, RP, RROWS, rowY, reply, rflag, rtint, replyFrame, CK, CL, checklist, ckFrame };
})();
