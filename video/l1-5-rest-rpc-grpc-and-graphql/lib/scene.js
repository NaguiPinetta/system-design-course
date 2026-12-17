// Lesson 1.5 drawings shared by several shots (project-only; not a kit file, sync.sh leaves it alone).
// Load after wb.js and draw.js. Everything takes a start time t0 and draws with WB, so it stays a function of t.
// Some helpers copied from l1-1 and l1-4 (layer, fader, dot/along, bubble, win, gear, stopwatch, magnifier).
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)';

  // A layer: an SVG group plus the HTML labels drawn in it. It fades (set) and moves (move) as one.
  function layer(parent) {
    const g = WB.group(); if (parent) parent.g.appendChild(g);
    const els = [];
    const L = { g, els, op: 1,
      o: (e = {}) => ({ w: 6, parent: g, ...e }),
      text(s, x, y, t0, o) { const el = WB.text(s, x, y, t0, o); els.push(el); return el; },
      k(el) { if (el) [].concat(el).forEach((e) => e && e.style && els.push(e)); return el; },
      set(op) { L.op = op; g.style.opacity = op; els.forEach((el) => (el.style.opacity = op)); },
      move(dx, dy, s = 1) {
        g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)}) scale(${s})`);
        els.forEach((el) => { el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`; }); },
    };
    return L;
  }
  // Fade groups (opacity keys): f.group(tOut, to).then(t, v) ... f.apply(t) each frame.
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const L = layer(); L.keys = [[tOut, to, dur]];
        L.then = (t1, v, d = 0.6) => (L.keys.push([t1, v, d]), L);
        list.push(L); return L;
      },
      apply(t) { for (const L of list) { let v = 1; for (const [t1, to, d] of L.keys) v = v + (to - v) * MG.prog(t, t1, d, 'inOutCubic'); L.set(v); } },
    };
  }

  // ---------- small drawings ----------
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
  // A window: frame, title bar and three little dots. Returns the inside area.
  function win(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    WB.line(x, y + 40, x + w, y + 40, t0 + 0.4, 0.25, P(o, { w: 4 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 22 + k * 22, y + 20, 5, t0 + 0.5 + k * 0.05, 0.12, P(o, { w: 4 })));
    return { x: x + 12, y: y + 52, w: w - 24, h: h - 64 };
  }
  // A speech bubble with a tail at the bottom ('l' or 'r').
  function bubble(x, y, w, h, t0, o = {}) {
    const c = 22, tl = o.tail === 'r' ? x + w * 0.7 : x + w * 0.22, dx = o.tail === 'r' ? 30 : -30;
    WB.poly([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [tl + 24, y + h], [tl + dx, y + h + 40], [tl - 6, y + h],
      [x + c, y + h], [x, y + h - c], [x, y + c], [x + c, y]], t0, 0.6, P(o, { amp: 1 }));
  }
  // A gear (an action). Returns its group, so a scene can turn it about (cx, cy).
  function gear(cx, cy, r, t0, o = {}) {
    const pts = [], n = 8;
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, b = a + Math.PI / n, d = Math.PI / n * 0.35;
      pts.push([cx + r * Math.cos(a - d), cy + r * Math.sin(a - d)], [cx + r * 1.3 * Math.cos(a - d * 0.6), cy + r * 1.3 * Math.sin(a - d * 0.6)],
        [cx + r * 1.3 * Math.cos(a + d * 0.6 + 0.12), cy + r * 1.3 * Math.sin(a + d * 0.6 + 0.12)], [cx + r * Math.cos(b - d), cy + r * Math.sin(b - d)]); }
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.poly(pts, t0, 0.6, P(o, { parent: g, closed: true, amp: 0.6 }));
    WB.circle(cx, cy, r * 0.38, t0 + 0.5, 0.2, P(o, { parent: g, w: Math.max(4, (o.w || 6) - 1) }));
    return g;
  }
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    WB.line(cx, cy - r, cx, cy - r - 16, t0 + 0.35, 0.1, P(o));
    WB.line(cx - 16, cy - r - 18, cx + 16, cy - r - 18, t0 + 0.4, 0.1, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.7, t0 + 0.45, 0.2, P(o, { parent: g, w: 5 }));
    WB.circle(cx, cy, 6, t0 + 0.5, 0.1, P(o, { w: 5 }));
    return g;
  }
  function magnifier(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.3, 0.2, P(o, { w: (o.w || 6) + 3 }));
  }
  // A warning triangle with "!".
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 50 * s], [cx + 56 * s, cy + 44 * s], [cx - 56 * s, cy + 44 * s]], t0, 0.45, P(o, { closed: true, amp: 0.8 }));
    WB.line(cx, cy - 18 * s, cx, cy + 12 * s, t0 + 0.4, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 28 * s, 3, t0 + 0.5, 0.1, P(o, { w: 7 }));
  }
  // A building (a partner company).
  function building(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++)
      WB.rect(x + w * (0.2 + c * 0.38), y + h * (0.14 + r * 0.26), w * 0.22, h * 0.14, t0 + 0.3 + (r * 2 + c) * 0.04, 0.12, P(o, { w: 4 }));
  }
  function globe(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    WB.circle(cx, cy, r, t0 + 0.35, 0.35, P(o, { w: 4, ry: r * 0.32, amp: 1 }));
    WB.circle(cx, cy, r * 0.42, t0 + 0.5, 0.35, P(o, { w: 4, ry: r, amp: 1 }));
  }
  // A queue: a long box with n slots.
  function queue(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    for (let k = 1; k < n; k++) WB.line(x + (w * k) / n, y + 6, x + (w * k) / n, y + h - 6, t0 + 0.4 + k * 0.06, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 2) }));
  }
  // A wrench (setup work).
  function wrench(cx, cy, s, t0, o = {}) {
    WB.line(cx - 44 * s, cy + 44 * s, cx + 14 * s, cy - 14 * s, t0, 0.25, P(o, { w: (o.w || 6) + 4 }));
    WB.path(`M${cx + 6 * s} ${cy - 30 * s} A${26 * s} ${26 * s} 0 1 1 ${cx + 30 * s} ${cy - 6 * s}`, t0 + 0.2, 0.3, P(o));
  }
  // A compact binary message: a small block filled with dense bars (no digits).
  function packed(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.3, P(o, { w: o.w || 5 }));
    const n = Math.max(4, Math.round(w / 14));
    for (let k = 0; k < n; k++) { const xx = x + 8 + (k * (w - 16)) / (n - 1), tall = (k * 7) % 3;
      WB.line(xx, y + 8 + tall * 4, xx, y + h - 8, t0 + 0.25 + k * 0.02, 0.08, P(o, { w: 4 })); }
  }
  // A readable text message: a card with a brace and short text lines.
  function readable(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o, { w: o.w || 5 }));
    const n = o.lines || 4;
    for (let k = 0; k < n; k++) WB.line(x + 24 + (k % 2) * 30, y + 24 + k * ((h - 48) / Math.max(1, n - 1)), x + w - 30 - (k % 3) * 40, y + 24 + k * ((h - 48) / Math.max(1, n - 1)),
      t0 + 0.3 + k * 0.1, 0.2, P(o, { w: 4, color: mu }));
  }

  // A filled dot that the scene moves (a request travelling). Returns {set(x, y, show)}.
  function dot(r = 14, color = 'var(--accent)', parent) {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.visibility = 'hidden'; (parent || document.querySelector('svg')).appendChild(el);
    return { el, set(x, y, show = true) { el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1)); el.style.visibility = show ? 'visible' : 'hidden'; } };
  }
  // Point at fraction p (0..1) along a polyline.
  function along(pts, p) {
    const seg = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
    let s = Math.max(0, Math.min(1, p)) * tot;
    for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const f = seg[i] ? Math.min(1, s / seg[i]) : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; } s -= seg[i]; }
    return pts[pts.length - 1];
  }
  // A dot that walks a path between t0 and t0 + dur (hidden outside).
  function walker(pts, t0, dur, o = {}) {
    const d = dot(o.r || 13, o.color, o.parent);
    return (t) => { if (t >= t0 && t <= t0 + dur) d.set(...along(pts, MG.prog(t, t0, dur, 'inOutQuad'))); else d.set(0, 0, false); };
  }
  // A tinted rect that fades rather than wipes (highlights); returns the element (set its opacity).
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || document.querySelector('svg'); p.insertBefore(el, p.firstChild); return el;
  }
  // A label in a box (a tag on an arrow). Width from the text length. Returns the text element.
  function tag(str, cx, cy, t0, L, o = {}) {
    const size = o.size || 38, w = o.wd || str.length * size * 0.66 + 54, h = size * 1.6;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.35, L.o({ w: 4, color: o.color }));
    if (o.fill) WB.fill(cx - w / 2 + 4, cy - h / 2 + 4, w - 8, h - 8, t0 + 0.25, 0.3, 'var(--tint)', { opacity: o.fill, parent: L.g });
    return L.text(str, cx, cy - size * 0.66, t0 + 0.2, { align: 'center', size, cls: o.cls, color: o.tc, dur: o.dur });
  }

  // ---------- the two ends: a client (laptop) and a server (same place and seed in every scene) ----------
  const CL = { x: 110, y: 380, w: 300, h: 190 }, SV = { x: 1580, y: 340, w: 220, h: 250 };
  function ends(t0, L, o = {}) {
    const s = o.d == null ? 1 : o.d, d = s < 1 ? 0.2 : undefined, cl = o.cl || CL, sv = o.sv || SV;
    WB.seed(901); DRAW.laptop(cl.x, cl.y, cl.w, cl.h, t0, L.o({ w: 7 }));
    if (o.left !== false) L.text(o.left || 'client', cl.x + cl.w / 2, cl.y + cl.h + 50, t0 + 0.4 * s, { align: 'center', size: 44, dur: d });
    WB.seed(902); DRAW.server(sv.x, sv.y, sv.w, sv.h, (o.ts != null ? o.ts : t0 + 0.3 * s), L.o({ w: 7 }));
    if (o.right !== false) L.text(o.right || 'server', sv.x + sv.w / 2, sv.y + sv.h + 14, (o.ts != null ? o.ts : t0) + 0.7 * s, { align: 'center', size: 44, dur: d });
    WB.seed(o.seed || 77);
  }

  // ---------- the four styles: a badge (card with an icon and the name) ----------
  // REST: a document (a thing); RPC: a gear (an action); gRPC: a compact block with speed lines; GraphQL: a small graph.
  const STYLES = ['REST', 'RPC', 'gRPC', 'GraphQL'];
  function icon(i, cx, cy, s, t0, L, o = {}) {
    const q = (e = {}) => L.o({ w: Math.max(4, Math.round(6 * Math.min(1, s + 0.2))), color: o.color, ...e });
    if (i === 0) { DRAW.doc(cx - 40 * s, cy - 50 * s, 80 * s, 100 * s, t0, q({ lines: 2 })); }
    if (i === 1) { gear(cx, cy, 38 * s, t0, q({ parent: L.g })); }
    if (i === 2) { packed(cx - 34 * s, cy - 30 * s, 80 * s, 60 * s, t0, q());
      [-16, 0, 16].forEach((dy, k) => WB.line(cx - 80 * s, cy + dy * s, cx - 46 * s, cy + dy * s, t0 + 0.3 + k * 0.06, 0.12, q({ w: 4 }))); }
    if (i === 3) { const N = [[cx, cy - 40 * s], [cx - 44 * s, cy + 34 * s], [cx + 44 * s, cy + 34 * s], [cx, cy + 34 * s]];
      [[0, 1], [0, 2], [0, 3]].forEach(([a, b], k) => WB.line(N[a][0], N[a][1], N[b][0], N[b][1], t0 + k * 0.1, 0.2, q({ w: 4 })));
      N.forEach(([x, y], k) => WB.circle(x, y, 14 * s, t0 + 0.2 + k * 0.08, 0.2, q({ w: 5 }))); }
  }
  // A style badge: box w x h with the icon on the left and the name on the right (or below when o.stack).
  function badge(i, x, y, w, h, t0, L, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, L.o({ w: o.w || 6, color: o.color }));
    const size = o.size || 48, d = o.dur;
    if (o.stack) { icon(i, x + w / 2, y + h * 0.36, o.s || 1, t0 + 0.3, L, o);
      return L.text(STYLES[i], x + w / 2, y + h * 0.66, t0 + (o.nameAt != null ? o.nameAt - t0 : 0.4), { align: 'center', size, dur: d, cls: o.cls }); }
    icon(i, x + h * 0.55, y + h / 2, o.s || h / 150, t0 + 0.3, L, o);
    return L.text(STYLES[i], x + h * 1.05 + (w - h * 1.05) / 2, y + h / 2 - size * 0.64, t0 + (o.nameAt != null ? o.nameAt - t0 : 0.4), { align: 'center', size, dur: d, cls: o.cls });
  }
  // The scene heading for a style: the badge in the top-left corner and a title next to it.
  function styleHead(i, title, t0, L, o = {}) {
    badge(i, 70, 60, 340, 120, t0, L, { size: i === 3 ? 46 : 52, dur: o.dur });
    if (title) { L.text(title, 440, 82, t0 + 0.5, { size: 52, color: mu, dur: o.dur }); }
  }

  // ---------- our pipeline (s13-s16): the parts and their boundaries ----------
  // Question row: people & tools -> question API -> retrieval -> index / embedding. Document row: sources -> (queue) -> processing.
  // Admin screens bottom right. tm: start time of each part (omit to leave it out); tm.d < 1 = quick redraw.
  const PL = { qapi: [430, 290, 290, 120], ret: [900, 290, 260, 120], idx: [1560, 220], emb: [1450, 420, 310, 110],
    proc: [930, 650, 290, 110], adm: [1470, 620, 300, 170] };
  const HOP = { ask: [[300, 350], [420, 350]], ret: [[730, 350], [890, 350]], idx: [[1170, 320], [1450, 250]], emb: [[1170, 380], [1440, 455]],
    dir: [[380, 705], [920, 705]], toEmb: [[1230, 690], [1520, 540]] };
  function pipe(tm, L) {
    const s = tm.d == null ? 1 : tm.d, d = s < 1 ? 0.15 : undefined, lo = L.o, sd = (k) => WB.seed(700 + k);
    const lab = (str, x, y, t, e = {}) => L.text(str, x, y, t, { align: 'center', size: 42, dur: d, ...e });
    if (tm.people != null) { sd(1); DRAW.person(120, 430, tm.people, lo({ s: 0.85, w: 6 }));
      WB.rect(190, 300, 100, 80, tm.people + 0.3 * s, 0.3 * s, lo({ w: 5 })); lab('{ }', 240, 310, tm.people + 0.4 * s, { size: 40 });
      lab('people & tools', 190, 452, tm.people + 0.5 * s, { size: 38, color: mu }); }
    const box = (k, label, t, size) => { if (t == null) return; sd(k.length + label.length); const [x, y, w, h] = PL[k];
      WB.rect(x, y, w, h, t, 0.45 * s, lo()); lab(label, x + w / 2, y + h / 2 - (size || 42) * 0.64, t + 0.25 * s, { size: size || 42 }); };
    box('qapi', 'question API', tm.qapi);
    box('ret', 'retrieval', tm.ret);
    if (tm.idx != null) { sd(5); DRAW.db(PL.idx[0], PL.idx[1], 180, 70, tm.idx, lo()); lab('index', PL.idx[0] + 160, PL.idx[1] + 20, tm.idx + 0.4 * s, { align: undefined }); }
    box('emb', 'embedding', tm.emb);
    if (tm.src != null) { sd(6); DRAW.docs(170, 640, 90, 110, 3, tm.src, lo({ w: 5 })); lab('sources', 240, 776, tm.src + 0.4 * s, { size: 40 }); }
    box('proc', 'processing', tm.proc);
    if (tm.adm != null) { sd(7); const [x, y, w, h] = PL.adm; const a = win(x, y, w, h, tm.adm, lo());
      [0, 1, 2].forEach((k) => WB.rect(a.x + 30 + k * 80, a.y + a.h - 20 - (k + 1) * 22, 50, (k + 1) * 22, tm.adm + (0.5 + k * 0.1) * s, 0.2 * s, lo({ w: 4 })));
      lab('admin screens', x + w / 2, y + h + 8, tm.adm + 0.4 * s, { size: 40 }); }
    const ar = (k, t, e = {}) => { if (t == null) return; sd(20 + k.length); const [[x1, y1], [x2, y2]] = HOP[k]; WB.arrow(x1, y1, x2, y2, t, 0.35 * s, lo({ w: 5, head: 18, ...e })); };
    ar('ask', tm.ask); ar('ret', tm.hret); ar('idx', tm.hidx); ar('emb', tm.hemb); ar('toEmb', tm.toEmb); ar('dir', tm.dir);
    WB.seed(77);
  }
  // Tag positions on the pipeline's boundaries.
  const PTAG = { ask: [365, 235], idx: [1265, 212], emb: [1270, 565], adm: [1310, 830] };
  // The whole map, redrawn quickly from t0 (scenes that continue the previous drawing). o.dir: draw the direct
  // document-path arrow (s13-s14); o.queue: draw the queue instead (s16).
  function pipeFull(t0, L, o = {}) {
    const k = (i) => t0 + i * 0.04;
    pipe({ people: k(0), qapi: k(1), ret: k(2), idx: k(3), emb: k(4), src: k(5), proc: k(6), adm: k(7), ask: k(1), hret: k(2), hidx: k(3),
      hemb: k(4), toEmb: k(6), dir: o.dir === false ? undefined : k(5), d: 0.25 }, L);
    if (o.queue) pipeQueue(k(5), L, 0.25);
  }
  // The queue on the document path (s15 draws it; s16 redraws it).
  function pipeQueue(t0, L, s = 1) {
    WB.seed(760); WB.arrow(380, 705, 480, 705, t0, 0.25 * s, L.o({ w: 5, head: 16 }));
    queue(490, 665, 300, 80, 4, t0 + 0.2 * s, L.o({ w: 6 }));
    WB.arrow(800, 705, 920, 705, t0 + 0.6 * s, 0.25 * s, L.o({ w: 5, head: 16 }));
    L.text('queue', 640, 756, t0 + 0.5 * s, { align: 'center', size: 40, color: mu, dur: s < 1 ? 0.15 : undefined });
    WB.seed(77);
  }
  // Style tags already chosen in earlier scenes, redrawn quickly.
  const PTXT = { ask: 'HTTP + JSON', idx: 'REST · gRPC', emb: 'REST · gRPC', adm: 'GraphQL · REST' };
  function pipeTags(names, t0, L) {
    names.forEach((n, i) => { WB.seed(780 + i); tag(PTXT[n], PTAG[n][0], PTAG[n][1], t0 + i * 0.05, L, { size: 38, dur: 0.15, fill: 0.3 }); });
    WB.seed(77);
  }

  window.S = { layer, fader, dashLine, dashRect, win, bubble, gear, stopwatch, magnifier, warn, building, globe, queue, wrench, packed, readable,
    dot, along, walker, glow, tag, CL, SV, ends, STYLES, icon, badge, styleHead, PL, HOP, pipe, PTAG, PTXT, pipeFull, pipeQueue, pipeTags, mu };
})();
