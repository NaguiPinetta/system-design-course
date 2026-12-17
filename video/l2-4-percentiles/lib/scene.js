// Project-only drawings for Lesson 2.4 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Some helpers are copied from Lesson 2.2 (lib/scene.js) and Lesson 0.3 (lib/l03.js), so the course looks alike.
// The lesson's visual threads: the sorted row of request bars (S.REQ, s05-s09, s16, s18, s21), the long-tail
// curve (S.tail, s10, s11, s19) and the five-part question path (S.chain, s12-s15, s19).
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)';

  // A fade layer: an SVG group plus its HTML labels. L.set(opacity, transform?).
  function layer() {
    const g = WB.group(), els = [];
    const L = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }),
      text: (s, x, y, t0, o) => { const el = WB.text(s, x, y, t0, o); els.push(el); return el; },
      k: (el) => { if (el) els.push(el); return el; },
      set(op, tf) { g.style.opacity = op; els.forEach((el) => (el.style.opacity = op)); if (tf) g.setAttribute('transform', tf); } };
    return L;
  }
  // fade value from keyframes [[t, value, dur], ...] starting at 1 (or at `from`)
  function fadeKeys(t, ks, from = 1) { let v = from; for (const [t1, to, d] of ks) v = v + (to - v) * MG.prog(t, t1, d == null ? 0.6 : d, 'inOutCubic'); return v; }

  // Dashed line: short strokes drawn one after another over dur seconds.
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
  // Speech bubble with a tail at the lower left (o.tail = 'r' for lower right).
  function bubble(x, y, w, h, t0, o = {}) {
    const c = 22, tl = o.tail === 'r' ? x + w * 0.7 : x + w * 0.22, dx = o.tail === 'r' ? 30 : -30;
    WB.poly([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [tl + 24, y + h], [tl + dx, y + h + 40], [tl - 6, y + h],
      [x + c, y + h], [x, y + h - c], [x, y + c], [x + c, y]], t0, 0.6, P(o, { amp: 1 }));
  }
  // Thought bubble: an oval plus two small circles towards (tx, ty).
  function thought(cx, cy, rx, ry, tx, ty, t0, o = {}) {
    WB.circle(cx, cy, rx, t0, 0.6, P(o, { ry, amp: 3 }));
    WB.circle(tx + (cx - tx) * 0.45, ty + (cy - ty) * 0.45, 16, t0 + 0.5, 0.2, P(o, { w: 5 }));
    WB.circle(tx + (cx - tx) * 0.18, ty + (cy - ty) * 0.18, 10, t0 + 0.6, 0.15, P(o, { w: 4 }));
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
  // A slow disk (box with a platter).
  function disk(cx, cy, s, t0, o = {}) {
    const w = 110 * s, h = 80 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.4, P(o));
    WB.circle(cx - 10 * s, cy, 26 * s, t0 + 0.35, 0.3, P(o, { w: 5 }));
    WB.circle(cx - 10 * s, cy, 5 * s, t0 + 0.55, 0.1, P(o, { w: 4 }));
    WB.line(cx + 40 * s, cy - 26 * s, cx + 4 * s, cy + 8 * s, t0 + 0.6, 0.15, P(o, { w: 5 }));
  }
  // A circular "again" arrow (retry).
  function retry(cx, cy, r, t0, o = {}) {
    const pts = [...Array(15)].map((_, k) => { const a = -0.3 + k * (Math.PI * 1.6) / 14; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.8), t0, 0.5, P(o));
    const [ex, ey] = pts[pts.length - 1], a = -0.3 + Math.PI * 1.6 + Math.PI / 2;
    WB.poly([[ex - 18 * Math.cos(a - 0.6), ey - 18 * Math.sin(a - 0.6)], [ex, ey], [ex - 18 * Math.cos(a + 0.6), ey - 18 * Math.sin(a + 0.6)]], t0 + 0.5, 0.15, P(o, { amp: 0.4 }));
  }
  // A text card: rounded box with n text lines written one after another over dur.
  function card(x, y, w, h, n, t0, dur, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    for (let k = 0; k < n; k++) { const yy = y + 34 + k * 30; if (yy > y + h - 16) break;
      WB.line(x + 24, yy, x + w - 24 - (k === n - 1 ? w * 0.3 : 0), yy, t0 + 0.4 + (dur * k) / n, Math.max(0.12, dur / n), P(o, { w: 4, color: mu })); }
  }
  // Tinted rect that the scene fades itself (no wipe). Returns the element.
  function glow(x, y, w, h, parent, rx = 8, color = 'var(--tint)') {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: color }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0;
    let p = parent; if (!p) { const svg = document.querySelector('svg'); p = document.createElementNS(NS, 'g'); svg.insertBefore(p, svg.firstChild); }
    p.insertBefore(el, p.firstChild); return el;
  }
  // A filled dot the scene fades in. Returns the element.
  function dot(cx, cy, r, parent, color = 'var(--accent)') {
    const el = document.createElementNS(NS, 'circle');
    Object.entries({ cx, cy, r, fill: color }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; (parent || document.querySelector('svg')).appendChild(el); return el;
  }

  // ---- the row of requests, sorted fastest to slowest (100 bars, long tail on the right) ----
  // REQ.h(i): bar height in px for request i of n (0 = fastest). Shape: a slow climb, then a steep tail.
  const REQ = { n: 100, x0: 110, dx: 17, base: 760, w: 10 };
  REQ.h = (i, n = 100) => { const u = i / (n - 1), q = Math.max(0, (u - 0.85) / 0.15);
    return 62 + 150 * Math.pow(u, 1.6) + 370 * Math.pow(q, 2.4); };
  REQ.x = (i) => REQ.x0 + i * REQ.dx;
  REQ.top = (i) => REQ.base - REQ.h(i);
  // Draws the 100 bars from t0 over dur (left to right). o.groups: one group per bar (for moving them).
  // o.color(i) picks a stroke colour; returns { gs, els }.
  function bars(t0, dur, o = {}) {
    const n = o.n || REQ.n, x = o.x || REQ.x, h = o.h || ((i) => REQ.h(i, n)), base = o.base || REQ.base, gs = [];
    for (let i = 0; i < n; i++) {
      let par = o.parent; if (o.groups) { const g = document.createElementNS(NS, 'g'); (o.parent || document.querySelector('svg')).appendChild(g); gs.push(g); par = g; }
      const ti = typeof o.at === 'function' ? o.at(i) : t0 + (dur * i) / n;
      WB.line(x(i), base, x(i), base - h(i), ti, o.d || 0.18, { w: o.w || REQ.w, amp: 0.8, parent: par, color: o.color ? o.color(i) : 'var(--ink)' });
    }
    return { gs };
  }
  // Baseline under the bars.
  function baseline(t0, o = {}) { WB.line((o.x0 || REQ.x0) - 30, (o.base || REQ.base) + 8, (o.x1 || REQ.x(99)) + 30, (o.base || REQ.base) + 8, t0, o.d || 0.5, P(o, { w: 5, color: mu })); }
  // A percentile marker: dashed vertical line at x from y1 down to y2, with a small triangle under it.
  function marker(x, y1, y2, t0, o = {}) {
    dashLine(x, y1, x, y2, t0, o.d || 0.4, P(o, { w: o.w || 5, dash: 18, gap: 12 }));
    WB.poly([[x - 16, y2 + 34], [x, y2 + 8], [x + 16, y2 + 34]], t0 + (o.d || 0.4), 0.2, P(o, { closed: true, w: o.w || 5, amp: 0.5 }));
  }

  // ---- a distribution curve: tall hump near the left, long thin tail to the right ----
  // u in 0..1 along x; returns height 0..1.
  const tailRaw = (u) => { const a = u / 0.1; return a * a * Math.exp(2 * (1 - a)) + 0.2 * Math.exp(-2.4 * u) * Math.min(1, u / 0.03); };
  const tailMax = Math.max(...[...Array(201)].map((_, k) => tailRaw(k / 200)));
  const tailF = (u) => tailRaw(u) / tailMax;
  // Points of the curve from x0 to x1 over baseline by with height H. from/to: part of the curve (0..1).
  function tailPts(x0, x1, by, H, from = 0, to = 1, n = 60) {
    const out = []; for (let k = 0; k <= n; k++) { const u = from + (to - from) * k / n; out.push([x0 + (x1 - x0) * u, by - H * tailF(u)]); } return out;
  }
  function tail(x0, x1, by, H, t0, dur, o = {}) { return WB.path(WB.roughD(tailPts(x0, x1, by, H, o.from || 0, o.to == null ? 1 : o.to), 0.6), t0, dur, P(o)); }
  // A filled area under part of the tail curve (fades in by the scene). Returns the element.
  function tailArea(x0, x1, by, H, from, to, parent) {
    const pts = tailPts(x0, x1, by, H, from, to, 40);
    const d = `M${pts[0][0]} ${by} ` + pts.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ` L${pts[pts.length - 1][0]} ${by} Z`;
    const el = document.createElementNS(NS, 'path'); el.setAttribute('d', d); el.setAttribute('fill', 'var(--tint)'); el.style.opacity = 0;
    const p = parent || document.querySelector('svg'); p.insertBefore(el, p.firstChild); return el;
  }

  // ---- the question path: five parts in a row (s12-s15, s19) ----
  const CH = { x0: 300, dx: 310, w: 250, y: 380, h: 150, labels: [['chat', 'service'], ['permission', 'check'], ['vector', 'search'], ['keyword', 'search'], ['language', 'model']] };
  CH.cx = (k) => CH.x0 + k * CH.dx + CH.w / 2;
  // times: array of 5 start times (or t0 + d*k); o.person: start time of the asking person; o.y shifts the row.
  // Returns { L } (a layer with every stroke and label).
  function chain(times, o = {}) {
    const L = o.layer || layer(), y = o.y == null ? CH.y : o.y, h = CH.h, s = o.d || 1;
    if (o.person != null) { DRAW.person(150, y + h / 2 + 90, o.person, L.o({ s: 0.85 }));
      WB.arrow(198, y + h / 2, CH.x0 - 10, y + h / 2, o.person + 0.5 * s, 0.3 * s, L.o({ w: 5, head: 18 })); }
    times.forEach((t, k) => {
      const x = CH.x0 + k * CH.dx;
      WB.rect(x, y, CH.w, h, t, 0.45 * s, L.o());
      const [a, b] = CH.labels[k];
      L.text(a, x + CH.w / 2, y + 22, t + 0.2 * s, { align: 'center', size: 42, dur: 0.35 * s });
      L.text(b, x + CH.w / 2, y + 74, t + 0.35 * s, { align: 'center', size: 42, dur: 0.35 * s });
      if (k < 4) WB.arrow(x + CH.w + 6, y + h / 2, x + CH.dx - 8, y + h / 2, (times[k + 1] != null ? times[k + 1] : t + 0.5) - 0.25 * s, 0.25 * s, L.o({ w: 5, head: 16 }));
    });
    return { L };
  }

  // ---- the latency requirement sheet (s16, s17) ----
  // t: { sheet, pl, tl, row1, row2, ex, v1a, v1b, v2a, v2b, clock, hour }; o.d scales draw times. Returns { L, hand }.
  const SH = { x: 140, y: 170, w: 900, h: 680, r1: 300, r2: 470, r3: 650, ax: 200, aw: 260, bx: 520, bw: 460, bh: 100 };
  function sheet(t, o = {}) {
    const L = o.layer || layer(), d = o.d || 1, q = (e = {}) => L.o(e), tx = (s, x, y, t0, e = {}) => L.text(s, x, y, t0, { dur: o.fast ? 0.1 : undefined, ...e });
    const c = 70;
    WB.poly([[SH.x, SH.y], [SH.x + SH.w - c, SH.y], [SH.x + SH.w, SH.y + c], [SH.x + SH.w, SH.y + SH.h], [SH.x, SH.y + SH.h], [SH.x, SH.y]], t.sheet, 0.7 * d, q({ w: 6 }));
    WB.poly([[SH.x + SH.w - c, SH.y], [SH.x + SH.w - c, SH.y + c], [SH.x + SH.w, SH.y + c]], t.sheet + 0.6 * d, 0.2 * d, q({ w: 5 }));
    tx('percentile', SH.ax, SH.r1 - 56, t.pl, { size: 40, color: mu });
    tx('time', SH.bx, SH.r1 - 56, t.tl, { size: 40, color: mu });
    [[SH.r1, t.row1], [SH.r2, t.row2]].forEach(([y, t0]) => { WB.rect(SH.ax, y, SH.aw, SH.bh, t0, 0.4 * d, q({ w: 5 })); WB.rect(SH.bx, y, SH.bw, SH.bh, t0 + 0.2 * d, 0.4 * d, q({ w: 5 })); });
    tx('example', SH.x + SH.w - 90, SH.y + 22, t.ex, { size: 40, color: mu }).style.transform = 'translateX(-100%)';
    tx('p50', SH.ax + SH.aw / 2, SH.r1 + 16, t.v1a, { align: 'center', size: 60 });
    tx('under 3 s', SH.bx + SH.bw / 2, SH.r1 + 16, t.v1b, { align: 'center', size: 60 });
    tx('p95', SH.ax + SH.aw / 2, SH.r2 + 16, t.v2a, { align: 'center', size: 60 });
    tx('under 8 s', SH.bx + SH.bw / 2, SH.r2 + 16, t.v2b, { align: 'center', size: 60 });
    const hand = stopwatch(SH.ax + 50, SH.r3 + 50, 44, t.clock, q({ w: 5 }));
    tx('every hour', SH.ax + 130, SH.r3 + 14, t.hour, { size: 60 });
    return { L, hand };
  }

  window.S = { mu, layer, fadeKeys, dashLine, stopwatch, bubble, thought, robot, magnifier, disk, retry, card, glow, dot,
    REQ, bars, baseline, marker, SH, sheet, tailF, tailPts, tail, tailArea, CH, chain };
})();
