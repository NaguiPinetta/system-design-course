// Project-only drawings for Lesson 8.3 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the café board (tables on the left, three waiters, the kitchen door on the right: s01, s02, s04),
// the notepad (s03, s04, s11), the service box with its workers and the outside service as a cloud (s05-s10, s17),
// the "object" cube, the trash bin and the padlocked handshake for set-up (s12-s16, s18).
// Helpers copied from Lesson 4.1's lib/scene.js: fader, shift, dashes, arc, glow, dot, token, place, hourglass,
// padlock, coin, bubble, warn.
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
  function shift(G, dx, dy) {
    G.g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
    G.els.forEach((el) => (el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`));
  }

  // ---- dashes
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
  function arc(x1, y1, x2, y2, bend, t0, dur, o = {}) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend;
    const el = WB.path(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, t0, dur, P(o, { w: o.w || 5 }));
    if (o.head !== false) {
      const a = Math.atan2(y2 - my, x2 - mx), L = o.hl || 18;
      WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { w: o.w || 5, amp: 0.4 }));
    }
    return el;
  }
  function arcAt(x1, y1, x2, y2, bend, p) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend, q = 1 - p;
    return [q * q * x1 + 2 * q * p * mx + p * p * x2, q * q * y1 + 2 * q * p * my + p * p * y2];
  }
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  // A small moving document (a request / an order slip). Returns the group; place it with place().
  function token(parent, s = 1, color = 'var(--ink)') {
    const g = document.createElementNS(NS, 'g'), p = document.createElementNS(NS, 'path');
    p.setAttribute('d', `M${-16 * s} ${-20 * s} L${8 * s} ${-20 * s} L${16 * s} ${-12 * s} L${16 * s} ${20 * s} L${-16 * s} ${20 * s} Z`);
    p.setAttribute('fill', 'var(--ground)'); p.setAttribute('stroke', color); p.setAttribute('stroke-width', 4); p.setAttribute('stroke-linejoin', 'round');
    g.appendChild(p);
    [-6, 4].forEach((y) => { const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', -9 * s); l.setAttribute('x2', 9 * s);
      l.setAttribute('y1', y * s); l.setAttribute('y2', y * s); l.setAttribute('stroke', mu); l.setAttribute('stroke-width', 3); g.appendChild(l); });
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  const place = (g, x, y, op = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); g.style.opacity = op; };
  // Move a token from a to b between t1 and t2 (eased), hidden before t1 and after tHide.
  function fly(g, t, t1, t2, a, b, tHide = Infinity) {
    const p = MG.prog(t, t1, t2 - t1, 'inOutQuad');
    place(g, a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, t >= t1 && t < tHide ? 1 : 0);
  }

  // ---- pictures copied from Lesson 4.1
  function hourglass(cx, cy, h, t0, o = {}) {
    const w = h * 0.62, d = o.d == null ? 1 : o.d;
    WB.line(cx - w - 8, cy - h, cx + w + 8, cy - h, t0, 0.2 * d, P(o));
    WB.line(cx - w - 8, cy + h, cx + w + 8, cy + h, t0 + 0.1 * d, 0.2 * d, P(o));
    WB.poly([[cx - w, cy - h], [cx - 6, cy - 4], [cx - 6, cy + 4], [cx - w, cy + h]], t0 + 0.2 * d, 0.35 * d, P(o, { amp: 0.8 }));
    WB.poly([[cx + w, cy - h], [cx + 6, cy - 4], [cx + 6, cy + 4], [cx + w, cy + h]], t0 + 0.25 * d, 0.35 * d, P(o, { amp: 0.8 }));
    const g = o.parent || WB.group();
    const top = document.createElementNS(NS, 'path'), bot = document.createElementNS(NS, 'path');
    [top, bot].forEach((p) => { p.setAttribute('fill', 'var(--tint)'); p.style.opacity = 0; g.insertBefore(p, g.firstChild); });
    const at0 = t0 + 0.5 * d;
    return (t, f) => {
      const show = MG.prog(t, at0, 0.3);
      const a = 1 - f, hh = (h - 10) * Math.sqrt(Math.max(0.001, a)), ww = (w - 10) * Math.sqrt(Math.max(0.001, a));
      top.setAttribute('d', `M${cx - ww} ${cy - hh} L${cx + ww} ${cy - hh} L${cx} ${cy - 6} Z`);
      const b = Math.max(0.001, f), bh = (h - 10) * (1 - Math.sqrt(1 - b * 0.999));
      bot.setAttribute('d', `M${cx - (w - 8)} ${cy + h - 6} L${cx + (w - 8)} ${cy + h - 6} L${cx + (w - 8) * (1 - bh / h)} ${cy + h - 6 - bh} L${cx - (w - 8) * (1 - bh / h)} ${cy + h - 6 - bh} Z`);
      top.style.opacity = 0.55 * show * (a > 0.01 ? 1 : 0); bot.style.opacity = 0.55 * show * (f > 0.01 ? 1 : 0);
    };
  }
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    if (o.open) WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 22 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 22 * s} L${cx + r} ${cy - h / 2 - 34 * s}`, t0, 0.4, P(o));
    else WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); WB.line(cx, cy + 3 * s, cx, cy + 16 * s, t0 + 0.7, 0.1, P(o, { w: 4 }));
  }
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    return WB.text('$', cx, cy - r * 0.78, t0 + 0.25, { align: 'center', size: Math.max(34, Math.round(r * 1.2)), dur: 0.15, color: o.color });
  }
  function bubble(x, y, w, h, t0, o = {}) {
    const pts = o.right ? [[x, y], [x + w, y], [x + w, y + h], [x + w - 40, y + h], [x + w - 30, y + h + 36], [x + w - 70, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 36], [x + 40, y + h], [x, y + h]];
    WB.poly(pts, t0, o.dur || 0.5, P(o, { closed: true, amp: 1.0 }));
  }
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }

  // ---- the café
  // A waiter: a person with a bow tie. Feet on y.
  function waiter(x, y, t0, o = {}) {
    const s = o.s || 1, top = y - 180 * s;
    DRAW.person(x, y, t0, P(o, { s, w: o.w || 7 }));
    const ny = top + 60 * s;
    WB.poly([[x, ny], [x - 16 * s, ny - 9 * s], [x - 16 * s, ny + 9 * s], [x, ny], [x + 16 * s, ny - 9 * s], [x + 16 * s, ny + 9 * s], [x, ny]], t0 + 0.6, 0.2, P(o, { w: 4, amp: 0.3 }));
  }
  // A café table: top centred on cx at height y, legs to the floor (fy).
  function table(cx, y, fy, w, t0, o = {}) {
    WB.circle(cx, y, w / 2, t0, 0.4, P(o, { ry: 18, amp: 1, turns: 1.0 }));
    WB.line(cx, y + 18, cx, fy - 6, t0 + 0.3, 0.2, P(o));
    WB.line(cx - w * 0.22, fy, cx + w * 0.22, fy, t0 + 0.45, 0.15, P(o));
  }
  // A kitchen door with a round window and a push plate.
  function door(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    WB.circle(x + w / 2, y + h * 0.24, w * 0.22, t0 + 0.4, 0.3, P(o, { w: 5 }));
    WB.rect(x + w * 0.12, y + h * 0.5, w * 0.12, h * 0.1, t0 + 0.6, 0.15, P(o, { w: 4, amp: 0.4 }));
  }
  // A dish under a cloche, plate centred on (cx, cy).
  function cloche(cx, cy, s, t0, o = {}) {
    WB.line(cx - 50 * s, cy, cx + 50 * s, cy, t0, 0.2, P(o));
    WB.path(`M${cx - 40 * s} ${cy - 4} A${40 * s} ${36 * s} 0 0 1 ${cx + 40 * s} ${cy - 4}`, t0 + 0.15, 0.35, P(o));
    WB.circle(cx, cy - 42 * s, 6 * s, t0 + 0.45, 0.12, P(o, { w: 4 }));
  }
  // A service bell on a base line at y.
  function bell(cx, y, s, t0, o = {}) {
    WB.line(cx - 46 * s, y, cx + 46 * s, y, t0, 0.2, P(o));
    WB.path(`M${cx - 36 * s} ${y - 6} A${36 * s} ${34 * s} 0 0 1 ${cx + 36 * s} ${y - 6}`, t0 + 0.15, 0.35, P(o));
    WB.line(cx, y - 40 * s, cx, y - 52 * s, t0 + 0.45, 0.1, P(o, { w: 5 }));
    WB.circle(cx, y - 56 * s, 6 * s, t0 + 0.5, 0.1, P(o, { w: 4 }));
  }
  // Ring lines around a bell (drawn at t0).
  function rings(cx, y, s, t0, o = {}) {
    [-1, 1].forEach((d) => [0, 1].forEach((k) => {
      const r = (54 + k * 22) * s;
      WB.path(`M${cx + d * r * 0.7} ${y - 50 * s - r * 0.35} Q${cx + d * r} ${y - 30 * s} ${cx + d * r * 0.8} ${y - 8 * s}`, t0 + k * 0.12, 0.2, P(o, { w: 5 }));
    }));
  }
  // A spiral notepad: x, y top-left.
  function notepad(x, y, w, h, t0, o = {}) {
    const r = WB.rect(x, y, w, h, t0, 0.4, P(o, { w: o.w || 6, amp: 1 }));
    if (o.opaque) r.setAttribute('fill', 'var(--ground)');
    const n = Math.max(3, Math.round(w / 34));
    for (let k = 0; k < n; k++) WB.circle(x + w * (k + 0.5) / n, y, Math.max(5, w * 0.05), t0 + 0.3 + k * 0.03, 0.1, P(o, { w: 4 }));
    [0.38, 0.58, 0.78].forEach((f, k) => WB.line(x + w * 0.15, y + h * f, x + w * (k === 2 ? 0.55 : 0.85), y + h * f, t0 + 0.4 + k * 0.08, 0.15, P(o, { w: 4, color: mu })));
  }
  // A small shop: walls, a striped awning and a door. Base centre (cx, y), width w.
  function shop(cx, y, w, t0, o = {}) {
    const h = w * 0.8, x = cx - w / 2;
    WB.rect(x, y - h, w, h, t0, 0.5, P(o));
    const n = 6, ay = y - h - 56, aw = w + 40;
    WB.rect(x - 20, ay, aw, 56, t0 + 0.4, 0.3, P(o, { w: 5, amp: 0.6 }));
    for (let k = 1; k < n; k++) WB.line(x - 20 + (aw * k) / n, ay, x - 20 + (aw * k) / n, ay + 56, t0 + 0.55 + k * 0.04, 0.1, P(o, { w: 4, amp: 0.3 }));
    for (let k = 0; k < n; k += 2) WB.fill(x - 18 + (aw * k) / n, ay + 2, aw / n - 4, 52, t0 + 0.6, 0.2, 'var(--tint)', { opacity: 0.35, parent: o.parent });
    WB.rect(x + w * 0.14, y - h * 0.5, w * 0.24, h * 0.5, t0 + 0.7, 0.2, P(o, { w: 5, amp: 0.4 }));
    WB.rect(x + w * 0.52, y - h * 0.66, w * 0.34, h * 0.3, t0 + 0.8, 0.2, P(o, { w: 4, amp: 0.4 }));
  }

  // ---- services
  // A small worker (stick person) standing on y.
  const worker = (x, y, t0, o = {}) => DRAW.person(x, y, t0, P(o, { s: o.s || 0.6, w: o.w || 6 }));
  // An object: a box drawn in three faces. Centre (cx, cy), s = 1 for 100 px.
  function cube(cx, cy, s, t0, o = {}) {
    const a = 50 * s, d = 26 * s;
    WB.rect(cx - a, cy - a + d / 2, 2 * a - d, 2 * a - d, t0, 0.4, P(o, { amp: 0.6 }));
    WB.poly([[cx - a, cy - a + d / 2], [cx - a + d, cy - a - d / 2], [cx + a, cy - a - d / 2], [cx + a, cy + a - d * 1.5], [cx + a - d, cy + a - d / 2]], t0 + 0.3, 0.35, P(o, { amp: 0.6 }));
    WB.line(cx + a - d, cy - a + d / 2, cx + a, cy - a - d / 2, t0 + 0.55, 0.1, P(o, { w: 4, amp: 0.3 }));
    if (o.fill) WB.fill(cx - a + 4, cy - a + d / 2 + 4, 2 * a - d - 8, 2 * a - d - 8, t0 + 0.4, 0.3, 'var(--tint)', { opacity: o.fill === true ? 0.3 : o.fill, parent: o.parent });
  }
  // A trash bin: lid on y (top), body below. s = 1 for 110 px wide.
  function trash(cx, y, s, t0, o = {}) {
    const w = 110 * s, h = 130 * s;
    WB.line(cx - w / 2 - 10, y, cx + w / 2 + 10, y, t0, 0.2, P(o));
    WB.rect(cx - 18 * s, y - 16 * s, 36 * s, 16 * s, t0 + 0.15, 0.15, P(o, { w: 4, amp: 0.3 }));
    WB.poly([[cx - w / 2, y + 8], [cx - w / 2 + 12 * s, y + h], [cx + w / 2 - 12 * s, y + h], [cx + w / 2, y + 8]], t0 + 0.25, 0.4, P(o, { amp: 0.6 }));
    [-0.2, 0, 0.2].forEach((f, k) => WB.line(cx + f * w, y + 30 * s, cx + f * w * 0.9, y + h - 20 * s, t0 + 0.55 + k * 0.06, 0.12, P(o, { w: 4, color: mu })));
  }
  // A lookup table: a grid of r x c cells with a header row.
  function grid(x, y, w, h, r, c, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    WB.fill(x + 4, y + 4, w - 8, h / r - 8, t0 + 0.4, 0.3, 'var(--tint)', { opacity: 0.3, parent: o.parent });
    for (let k = 1; k < r; k++) WB.line(x, y + (h * k) / r, x + w, y + (h * k) / r, t0 + 0.3 + k * 0.05, 0.15, P(o, { w: 4 }));
    for (let k = 1; k < c; k++) WB.line(x + (w * k) / c, y, x + (w * k) / c, y + h, t0 + 0.5 + k * 0.05, 0.15, P(o, { w: 4 }));
  }
  // A book seen from the spine (standing): x, y top-left.
  function book(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o, { amp: 0.6 }));
    WB.line(x + 8, y + h * 0.2, x + w - 8, y + h * 0.2, t0 + 0.3, 0.1, P(o, { w: 4 }));
    WB.line(x + 8, y + h * 0.8, x + w - 8, y + h * 0.8, t0 + 0.35, 0.1, P(o, { w: 4 }));
  }
  // A magnifier: lens centre (cx, cy), radius r.
  function magnifier(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.3, 0.2, P(o, { w: (o.w || 6) + 3 }));
  }
  // An eye, with a slash when o.slash.
  function eye(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 70 * s} ${cy} Q${cx} ${cy - 62 * s} ${cx + 70 * s} ${cy} Q${cx} ${cy + 62 * s} ${cx - 70 * s} ${cy}`, t0, 0.45, P(o));
    WB.circle(cx, cy, 18 * s, t0 + 0.35, 0.2, P(o, { w: 5 }));
    if (o.slash) WB.line(cx - 66 * s, cy + 54 * s, cx + 66 * s, cy - 54 * s, o.slash, 0.25, P(o, { w: 7, color: o.slashColor }));
  }
  // A handshake: two short arrows going and coming between two x positions at height y (set-up round trips).
  function handshake(x1, x2, y, t0, o = {}) {
    const n = o.n || 2, gap = o.gap || 30;
    for (let k = 0; k < n; k++) {
      WB.arrow(x1, y + k * 2 * gap, x2, y + k * 2 * gap + gap * 0.5, t0 + k * 0.6, 0.3, P(o, { w: 5, head: 16 }));
      WB.arrow(x2, y + k * 2 * gap + gap, x1, y + k * 2 * gap + gap * 1.5, t0 + k * 0.6 + 0.3, 0.3, P(o, { w: 5, head: 16 }));
    }
  }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, token, place, fly, hourglass, padlock, coin, bubble, warn,
    waiter, table, door, cloche, bell, rings, notepad, shop, worker, cube, trash, grid, book, magnifier, eye, handshake, mu, P };
})();
