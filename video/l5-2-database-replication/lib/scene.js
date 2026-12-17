// Project-only drawings for Lesson 5.2 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual thread: the replication board from Lesson 3.5 (databases holding data tokens: circle, square, triangle,
// diamond; a change is a token travelling along an arrow), one primary on the left and two replicas on the
// right, with readers further right. The lag is shown as a missing token on a replica. Helpers copied from
// Lessons 3.5 and 4.5 (lib/scene.js there).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // ---- fading groups: SVG group + HTML labels share one opacity (keys: [t, to, dur] applied in order)
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }), k: (el) => (el && els.push(el), el),
          text: (s, x, y, t0, o) => { const el = WB.text(s, x, y, t0, o); els.push(el); return el; },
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

  // ---- small drawings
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
    const L = o.head || 18, a = Math.atan2(y2 - y1, x2 - x1);
    dashLine(x1, y1, x2 - Math.cos(a) * 4, y2 - Math.sin(a) * 4, t0, dur, o);
    WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { amp: 0.5 }));
  }
  function dashRect(x, y, w, h, t0, dur, o = {}) {
    const per = 2 * (w + h), d = (s) => (dur * s) / per;
    dashLine(x, y, x + w, y, t0, d(w), o); dashLine(x + w, y, x + w, y + h, t0 + d(w), d(h), o);
    dashLine(x + w, y + h, x, y + h, t0 + d(w + h), d(w), o); dashLine(x, y + h, x, y, t0 + d(2 * w + h), d(h), o);
  }
  // A tinted rect the scene fades itself (opacity starts at 0).
  function glow(x, y, w, h, parent, rx = 10) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  // A small moving dot (a request). Returns the circle; the scene places it.
  function dot(parent, r = 12, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  // Speech bubble with a tail at the lower left (o.tail = 'r' for lower right).
  function bubble(x, y, w, h, t0, o = {}) {
    const c = o.c || 20, th = o.th || 36, tw = th * 0.6, tl = o.tail === 'r' ? x + w * 0.7 : x + w * 0.25, dx = (o.tail === 'r' ? 1 : -1) * th * 0.72;
    WB.poly([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [tl + tw, y + h], [tl + dx, y + h + th], [tl - 4, y + h],
      [x + c, y + h], [x, y + h - c], [x, y + c], [x + c, y]], t0, o.dur || 0.5, P(o, { amp: 1 }));
  }
  // A warning triangle with "!".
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
  // Padlock (shackle top at y). o.open lifts the shackle to one side.
  function lock(cx, y, s, t0, o = {}) {
    const a = 26 * s, b = 42 * s, h = 54 * s;
    WB.path(`M${cx - a} ${y} L${cx - a} ${y - 14 * s} A${a} ${a} 0 0 1 ${cx + a} ${y - 14 * s} L${cx + a} ${y}`, t0, 0.3, P(o));
    WB.rect(cx - b, y, 2 * b, h, t0 + 0.2, 0.3, P(o)); WB.circle(cx, y + h * 0.45, 6 * s, t0 + 0.45, 0.12, P(o, { w: 4 }));
  }
  // A key: ring at (cx, cy), shaft to the right, two teeth. s scales (1 = 120 px long).
  function key(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 20 * s, t0, 0.3, P(o));
    WB.line(cx + 20 * s, cy, cx + 100 * s, cy, t0 + 0.25, 0.2, P(o));
    WB.line(cx + 80 * s, cy, cx + 80 * s, cy + 20 * s, t0 + 0.4, 0.1, P(o)); WB.line(cx + 96 * s, cy, cx + 96 * s, cy + 16 * s, t0 + 0.45, 0.1, P(o));
  }
  // A browser window; returns the content area {x, y, w, h}.
  function browser(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o)); WB.line(x, y + 38, x + w, y + 38, t0 + 0.35, 0.2, P(o, { w: 5 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 22 + k * 24, y + 19, 6, t0 + 0.45 + k * 0.05, 0.12, P(o, { w: 4 })));
    return { x: x + 12, y: y + 50, w: w - 24, h: h - 62 };
  }
  // A reload arrow: almost-full circle with a head.
  function reload(cx, cy, r, t0, o = {}) {
    const pts = [...Array(15)].map((_, k) => { const a = -Math.PI / 2 + 0.5 + (k / 14) * (Math.PI * 2 - 1.0); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.poly(pts, t0, 0.4, P(o, { amp: 0.6 }));
    const [ex, ey] = pts[pts.length - 1];
    WB.poly([[ex - 16, ey - 12], [ex, ey], [ex + 2, ey + 18]], t0 + 0.4, 0.12, P(o, { amp: 0.3 }));
  }
  // A bell (alert): body, rim, clapper.
  function bell(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 44 * s} ${cy + 34 * s} Q${cx - 34 * s} ${cy + 20 * s} ${cx - 34 * s} ${cy - 6 * s} Q${cx - 32 * s} ${cy - 46 * s} ${cx} ${cy - 48 * s} Q${cx + 32 * s} ${cy - 46 * s} ${cx + 34 * s} ${cy - 6 * s} Q${cx + 34 * s} ${cy + 20 * s} ${cx + 44 * s} ${cy + 34 * s} Z`, t0, 0.5, P(o));
    WB.circle(cx, cy + 46 * s, 9 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    WB.line(cx, cy - 48 * s, cx, cy - 60 * s, t0 + 0.5, 0.1, P(o, { w: 5 }));
  }
  // A crescent moon.
  function moon(cx, cy, r, t0, o = {}) {
    WB.path(`M${cx + r * 0.3} ${cy - r} A${r} ${r} 0 1 0 ${cx + r * 0.3} ${cy + r} A${r * 0.78} ${r * 0.78} 0 1 1 ${cx + r * 0.3} ${cy - r}`, t0, 0.6, P(o));
  }
  // A gear (settings).
  function gear(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.circle(cx, cy, r * 0.35, t0 + 0.3, 0.2, P(o, { w: 5 }));
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4;
      WB.line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r + 16), cy + Math.sin(a) * (r + 16), t0 + 0.4 + k * 0.03, 0.08, P(o, { w: 9 })); }
  }
  // A floppy-free "save" icon: a page with a down arrow into a tray.
  function save(cx, cy, s, t0, o = {}) {
    WB.arrow(cx, cy - 46 * s, cx, cy + 10 * s, t0, 0.3, P(o, { head: 16 * s }));
    WB.poly([[cx - 40 * s, cy - 4 * s], [cx - 40 * s, cy + 34 * s], [cx + 40 * s, cy + 34 * s], [cx + 40 * s, cy - 4 * s]], t0 + 0.3, 0.3, P(o, { amp: 0.6 }));
  }
  // Mini bar chart (a dashboard) in a box at (x, y, w, h).
  function bars(x, y, w, h, t0, o = {}) {
    const hs = o.hs || [0.45, 0.75, 0.6, 0.9];
    hs.forEach((f, k) => { const bw = w / (hs.length * 1.6), bx = x + w * 0.1 + k * bw * 1.5;
      WB.rect(bx, y + h - h * f, bw, h * f, t0 + k * 0.12, 0.25, P(o, { w: 4 })); });
  }
  // Mini list (listing) at (x, y, w): n rows with a bullet and a line.
  function list(x, y, w, n, t0, o = {}) {
    for (let k = 0; k < n; k++) { const yy = y + k * (o.gap || 36);
      WB.circle(x + 8, yy, 5, t0 + k * 0.12, 0.1, P(o, { w: 4 }));
      WB.line(x + 28, yy, x + w * (k % 2 ? 0.7 : 0.95), yy, t0 + 0.05 + k * 0.12, 0.2, P(o, { w: 4, color: mu })); }
  }
  // A water drop (leak).
  function drop(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx} ${cy - 40 * s} Q${cx + 28 * s} ${cy - 4 * s} ${cx + 24 * s} ${cy + 14 * s} A${24 * s} ${24 * s} 0 0 1 ${cx - 24 * s} ${cy + 14 * s} Q${cx - 28 * s} ${cy - 4 * s} ${cx} ${cy - 40 * s}`, t0, 0.4, P(o));
  }
  // A brick wall: rows of bricks inside (x, y, w, h).
  function wall(x, y, w, h, t0, o = {}) {
    const rows = o.rows || 4, bh = h / rows, bw = o.bw || 90;
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    for (let r = 1; r < rows; r++) WB.line(x, y + r * bh, x + w, y + r * bh, t0 + 0.3 + r * 0.08, 0.2, P(o, { w: 4 }));
    for (let r = 0; r < rows; r++) for (let c = (r % 2 ? bw / 2 : bw); c < w - 10; c += bw)
      WB.line(x + c, y + r * bh, x + c, y + (r + 1) * bh, t0 + 0.5 + r * 0.08 + c / w * 0.2, 0.08, P(o, { w: 4 }));
  }
  // A signpost: pole with two boards pointing up-right and down-right.
  function signpost(cx, by, t0, o = {}) {
    WB.line(cx, by, cx, by - 300, t0, 0.3, P(o, { w: 7 }));
    WB.poly([[cx - 20, by - 290], [cx + 150, by - 290], [cx + 190, by - 255], [cx + 150, by - 220], [cx - 20, by - 220]], t0 + 0.3, 0.4, P(o, { closed: true, amp: 0.8 }));
    WB.poly([[cx + 20, by - 190], [cx - 150, by - 190], [cx - 190, by - 155], [cx - 150, by - 120], [cx + 20, by - 120]], t0 + 0.6, 0.4, P(o, { closed: true, amp: 0.8 }));
  }

  // ---- data tokens: filled shapes positioned every frame. kind: circle, square, tri, diamond.
  function shapeD(kind, r) {
    if (kind === 'circle') return `M${-r} 0 A${r} ${r} 0 1 0 ${r} 0 A${r} ${r} 0 1 0 ${-r} 0 Z`;
    if (kind === 'square') return `M${-r * 0.88} ${-r * 0.88} H${r * 0.88} V${r * 0.88} H${-r * 0.88} Z`;
    if (kind === 'tri') return `M0 ${-r * 1.1} L${r * 1.05} ${r * 0.8} L${-r * 1.05} ${r * 0.8} Z`;
    return `M0 ${-r * 1.15} L${r} 0 L0 ${r * 1.15} L${-r} 0 Z`;
  }
  function token(kind, r, parent, o = {}) {
    const el = document.createElementNS(NS, 'path');
    el.setAttribute('d', shapeD(kind, r));
    el.setAttribute('fill', o.fill || 'var(--tint)'); el.setAttribute('fill-opacity', o.fo == null ? 0.55 : o.fo);
    el.setAttribute('stroke', o.stroke || 'var(--ink)'); el.setAttribute('stroke-width', o.w || 4); el.setAttribute('stroke-linejoin', 'round');
    (parent || WB.group()).appendChild(el); el.style.opacity = 0;
    return { el, set(x, y, op = 1, sc = 1) { el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})`); el.style.opacity = op; } };
  }
  // Token travel: leaves (x1,y1) at t1 and arrives at (x2,y2) at t1+d; hidden before o.show (default t1-0.25),
  // stays at the end, fades out from o.out.
  function travel(tk, t, x1, y1, x2, y2, t1, d, o = {}) {
    const tShow = o.show == null ? t1 - 0.25 : o.show, tOut = o.out == null ? Infinity : o.out;
    const p = MG.prog(t, t1, d, o.ease || 'inOutCubic');
    const op = MG.prog(t, tShow, 0.2, 'linear') * (1 - MG.prog(t, tOut, 0.4, 'linear')) * (o.op == null ? 1 : o.op);
    const pop = 1 + 0.35 * Math.sin(Math.PI * MG.prog(t, t1 + d, 0.3, 'linear'));
    tk.set(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p - (o.arc || 0) * Math.sin(Math.PI * p), op, (o.sc || 1) * pop);
  }
  // A token sitting at (x, y): shown from t0 (popping in), faded from tOut.
  function place(tk, t, x, y, t0, tOut = Infinity, sc = 1) {
    const op = MG.prog(t, t0, 0.2, 'linear') * (1 - MG.prog(t, tOut, 0.4, 'linear'));
    tk.set(x, y, op, sc * (1 + 0.35 * Math.sin(Math.PI * MG.prog(t, t0, 0.3, 'linear'))));
  }
  const KINDS = ['circle', 'square', 'tri', 'diamond'];

  // A database with a label below; returns { cx, y, w, h, ry, mid, label, slot(k, n) }.
  function dbL(cx, y, w, h, label, t0, o = {}) {
    DRAW.db(cx, y, w, h, t0, o);
    const ry = Math.max(12, w * 0.14);
    const el = label ? WB.text(label, cx + (o.ldx || 0), y + h + ry + 8 + (o.ldy || 0), t0 + 0.5, { align: 'center', size: o.size || 40, color: o.lcolor }) : null;
    if (el && o.els) o.els.push(el);
    const mid = y + h * 0.58;
    return { cx, y, w, h, ry, mid, label: el, slot: (k, n = 4) => [cx - (w * 0.62) / 2 + (k * (w * 0.62)) / Math.max(1, n - 1), mid] };
  }
  // The standard board: primary on the left, two replicas on the right. Positions only (scenes draw).
  const BOARD = { px: 620, py: 330, pw: 260, ph: 140, rx: 1240, rys: [150, 560], rw: 230, rh: 110 };

  window.SC = { fader, dashLine, dashArrow, dashRect, glow, dot, bubble, warn, stopwatch, lock, key, browser, reload, bell, moon, gear,
    save, bars, list, drop, wall, signpost, token, travel, place, KINDS, dbL, BOARD, mu, P };
})();
