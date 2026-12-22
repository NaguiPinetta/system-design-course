// Lesson 1.4 drawings shared by several shots (project-only; not a kit file, sync.sh leaves it alone).
// Load after wb.js and draw.js. Everything takes a start time t0 and draws with WB, so it stays a function of t.
// Some helpers copied from l0-2, l0-3 and l1-1 (layer, dot/along, bubble, magnifier, stopwatch, hourglass, lock).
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
      move(dx, dy, rot = 0, cx = 0, cy = 0) {
        g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})` + (rot ? ` rotate(${rot.toFixed(1)} ${cx} ${cy})` : ''));
        els.forEach((el) => (el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`)); },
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

  // ---------- the two ends of a conversation (same place and seed in every scene) ----------
  const CL = { x: 110, y: 330, w: 300, h: 190 }, SV = { x: 1580, y: 300, w: 210, h: 250 };
  function ends(t0, L, o = {}) {
    const s = o.d == null ? 1 : o.d, d = s < 1 ? 0.2 : undefined;
    const cl = o.cl || CL, sv = o.sv || SV;
    WB.seed(901); DRAW.laptop(cl.x, cl.y, cl.w, cl.h, t0, L.o({ w: 7 }));
    if (o.left !== false) L.text(o.left || 'client', cl.x + cl.w / 2, cl.y + cl.h + 50, t0 + 0.4 * s, { align: 'center', size: 44, dur: d });
    WB.seed(902); DRAW.server(sv.x, sv.y, sv.w, sv.h, t0 + 0.3 * s, L.o({ w: 7 }));
    if (o.right !== false) L.text(o.right || 'server', sv.x + sv.w / 2, sv.y + sv.h + 14, t0 + 0.7 * s, { align: 'center', size: 44, dur: d });
    WB.seed(o.seed || 77);
  }

  // ---------- packets ----------
  // A packet: a small square parcel with a letter (A, B, C...). Its own layer, so the scene can move it.
  function packet(cx, cy, label, t0, o = {}) {
    const L = layer(o.parent), s = o.s || 1, h = 34 * s;
    WB.rect(cx - h, cy - h, 2 * h, 2 * h, t0, 0.3, L.o({ w: 5, color: o.color }));
    if (o.fill !== false) WB.fill(cx - h + 4, cy - h + 4, 2 * h - 8, 2 * h - 8, t0 + 0.2, 0.3, 'var(--tint)', { opacity: o.fill || 0.25, parent: L.g });
    const size = Math.max(34, Math.round(40 * s));
    if (label) L.lab = L.text(label, cx, cy - size * 0.62, o.labelAt != null ? o.labelAt : t0 + 0.2, { align: 'center', size, dur: 0.15, color: o.color });
    L.cx = cx; L.cy = cy; return L;
  }

  // ---------- the messy network: routers (circles) joined by links ----------
  const ROUTERS = [[640, 300], [860, 210], [900, 450], [1120, 300], [1080, 560], [1340, 420], [700, 560]];
  const LINKS = [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5], [0, 6], [6, 4], [1, 2]];
  function mesh(t0, L, o = {}) {
    const s = o.d == null ? 1 : o.d, dx = o.dx || 0, dy = o.dy || 0;
    LINKS.forEach(([a, b], i) => { const [x1, y1] = ROUTERS[a], [x2, y2] = ROUTERS[b];
      const u = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / u, uy = (y2 - y1) / u, r = 40;
      WB.line(x1 + ux * r + dx, y1 + uy * r + dy, x2 - ux * r + dx, y2 - uy * r + dy, t0 + (0.5 + i * 0.12) * s, 0.25 * s, L.o({ w: 4, color: mu })); });
    ROUTERS.forEach(([x, y], i) => { WB.circle(x + dx, y + dy, 34, t0 + i * 0.1 * s, 0.3 * s, L.o({ w: 6 }));
      WB.line(x - 16 + dx, y + dy, x + 16 + dx, y + dy, t0 + (i * 0.1 + 0.2) * s, 0.1, L.o({ w: 4 }));
      WB.line(x + dx, y - 16 + dy, x + dx, y + 16 + dy, t0 + (i * 0.1 + 0.25) * s, 0.1, L.o({ w: 4 })); });
  }

  // ---------- small icons ----------
  function envelope(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    WB.poly([[x, y], [x + w / 2, y + h * 0.5], [x + w, y]], t0 + 0.4, 0.35, P(o, { amp: 1 }));
  }
  // Speech bubble with its tail ending at (tx, ty) (above or below the box).
  function bubble(x, y, w, h, tx, ty, t0, o = {}) {
    const bx = Math.max(x + 24, Math.min(x + w - 70, tx - 24));
    if (ty > y + h) WB.poly([[bx, y + h], [x, y + h], [x, y], [x + w, y], [x + w, y + h], [bx + 46, y + h], [tx, ty], [bx, y + h]], t0, o.dur || 0.5, P(o, { amp: 1.2 }));
    else WB.poly([[bx, y], [x, y], [x, y + h], [x + w, y + h], [x + w, y], [bx + 46, y], [tx, ty], [bx, y]], t0, o.dur || 0.5, P(o, { amp: 1.2 }));
  }
  function magnifier(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o, { w: o.w || 7 }));
    WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.3, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  // A stopwatch; returns the hand group (rotate it about cx, cy).
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.35, 0.1, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.68, t0 + 0.4, 0.15, P(o, { parent: g, w: 5 }));
    return g;
  }
  function hourglass(cx, cy, s, t0, o = {}) {
    const w = 30 * s, h = 42 * s;
    WB.line(cx - w - 6, cy - h, cx + w + 6, cy - h, t0, 0.12, P(o));
    WB.line(cx - w - 6, cy + h, cx + w + 6, cy + h, t0 + 0.1, 0.12, P(o));
    WB.poly([[cx - w, cy - h], [cx + w, cy + h], [cx - w, cy + h], [cx + w, cy - h], [cx - w, cy - h]], t0 + 0.2, 0.45, P(o, { amp: 0.8 }));
  }
  // A padlock: shackle on top of a body whose top edge is at y.
  function lock(cx, y, s, t0, o = {}) {
    const a = 22 * s, b = 36 * s, h = 46 * s;
    WB.path(`M${cx - a} ${y} L${cx - a} ${y - 14 * s} A${a} ${a} 0 0 1 ${cx + a} ${y - 14 * s} L${cx + a} ${y}`, t0, 0.3, P(o));
    WB.rect(cx - b, y, 2 * b, h, t0 + 0.2, 0.3, P(o));
  }
  // Circular "do it again" arrow.
  function refresh(cx, cy, r, t0, o = {}) {
    const a0 = -0.3, a1 = a0 + 5.0;
    const pts = [...Array(25)].map((_, k) => { const a = a0 + (a1 - a0) * k / 24; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.8), t0, 0.45, P(o));
    const [ex, ey] = pts[24], ta = a1 + Math.PI / 2, L = r * 0.5;
    WB.poly([[ex - L * Math.cos(ta - 0.6), ey - L * Math.sin(ta - 0.6)], [ex, ey], [ex - L * Math.cos(ta + 0.6), ey - L * Math.sin(ta + 0.6)]], t0 + 0.45, 0.15, P(o, { amp: 0.4 }));
  }
  // A handshake shown as two small arrows passing each other (open a connection).
  function shake(cx, cy, s, t0, o = {}) {
    WB.arrow(cx - 50 * s, cy - 14 * s, cx + 50 * s, cy - 14 * s, t0, 0.25, P(o, { w: 5, head: 14 }));
    WB.arrow(cx + 50 * s, cy + 14 * s, cx - 50 * s, cy + 14 * s, t0 + 0.2, 0.25, P(o, { w: 5, head: 14 }));
  }
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 46 * s], [cx + 52 * s, cy + 40 * s], [cx - 52 * s, cy + 40 * s]], t0, 0.45, P(o, { closed: true, amp: 1 }));
    return WB.text('!', cx, cy - 36 * s, t0 + 0.35, { align: 'center', size: Math.max(34, Math.round(60 * s)), color: o.color, dur: 0.15 });
  }
  // A terminal window: frame, top bar and a prompt area. Returns the inside area.
  function terminal(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.6, P(o, { w: 7 }));
    WB.line(x, y + 54, x + w, y + 54, t0 + 0.45, 0.25, P(o, { w: 5 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 30 + k * 30, y + 27, 8, t0 + 0.55 + k * 0.05, 0.12, P(o, { w: 4 })));
    return { x: x + 30, y: y + 74, w: w - 60, h: h - 94 };
  }
  // A chat window (thread from Lesson 1.1): window with two bubbles.
  function chat(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    WB.line(x, y + 40, x + w, y + 40, t0 + 0.4, 0.25, P(o, { w: 4 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 22 + k * 22, y + 20, 5, t0 + 0.5 + k * 0.05, 0.12, P(o, { w: 4 })));
    const a = { x: x + 12, y: y + 52, w: w - 24, h: h - 64 };
    if (o.bubbles !== false) { WB.rect(a.x + 4, a.y + 6, a.w * 0.62, a.h * 0.3, t0 + 0.6, 0.3, P(o, { w: 4 }));
      WB.rect(a.x + a.w * 0.34, a.y + a.h * 0.52, a.w * 0.62, a.h * 0.3, t0 + 0.75, 0.3, P(o, { w: 4 })); }
    return a;
  }
  // A microphone, a video camera and a game pad (live media).
  function mic(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 22 * s, cy - 60 * s, 44 * s, 76 * s, t0, 0.35, P(o));
    WB.path(`M${cx - 40 * s} ${cy} A${40 * s} ${40 * s} 0 0 0 ${cx + 40 * s} ${cy}`, t0 + 0.3, 0.3, P(o));
    WB.line(cx, cy + 40 * s, cx, cy + 66 * s, t0 + 0.5, 0.12, P(o)); WB.line(cx - 26 * s, cy + 66 * s, cx + 26 * s, cy + 66 * s, t0 + 0.55, 0.12, P(o));
  }
  function camera(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 70 * s, cy - 40 * s, 100 * s, 80 * s, t0, 0.4, P(o));
    WB.poly([[cx + 30 * s, cy - 12 * s], [cx + 70 * s, cy - 36 * s], [cx + 70 * s, cy + 36 * s], [cx + 30 * s, cy + 12 * s]], t0 + 0.3, 0.3, P(o, { amp: 0.6 }));
  }
  function gamepad(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 50 * s} ${cy - 32 * s} L${cx + 50 * s} ${cy - 32 * s} A${36 * s} ${36 * s} 0 0 1 ${cx + 60 * s} ${cy + 36 * s} L${cx + 28 * s} ${cy + 18 * s} L${cx - 28 * s} ${cy + 18 * s} L${cx - 60 * s} ${cy + 36 * s} A${36 * s} ${36 * s} 0 0 1 ${cx - 50 * s} ${cy - 32 * s}`, t0, 0.6, P(o));
    WB.line(cx - 52 * s, cy - 6 * s, cx - 24 * s, cy - 6 * s, t0 + 0.5, 0.1, P(o, { w: 5 })); WB.line(cx - 38 * s, cy - 20 * s, cx - 38 * s, cy + 8 * s, t0 + 0.55, 0.1, P(o, { w: 5 }));
    WB.circle(cx + 32 * s, cy - 6 * s, 7 * s, t0 + 0.6, 0.1, P(o, { w: 5 }));
  }
  // A globe.
  function globe(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    WB.circle(cx, cy, r, t0 + 0.35, 0.35, P(o, { w: 4, ry: r * 0.32, amp: 1 }));
    WB.circle(cx, cy, r * 0.42, t0 + 0.5, 0.35, P(o, { w: 4, ry: r, amp: 1 }));
  }
  // A price tag (hole on the left).
  function tag(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y + h / 2], [x + 36, y], [x + w, y], [x + w, y + h], [x + 36, y + h]], t0, 0.5, P(o, { closed: true, amp: 1 }));
    WB.circle(x + 32, y + h / 2, 8, t0 + 0.45, 0.15, P(o, { w: 4 }));
  }
  // A coin with a dollar sign. Returns the label.
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    return WB.text('$', cx, cy - r * 0.62, t0 + 0.3, { align: 'center', size: Math.max(34, Math.round(r * 1.1)), dur: 0.2 });
  }
  // A connection kept open: a tube (two parallel lines with rounded ends) from (x1, y1) to (x2, y2).
  function tube(x1, y1, x2, y2, t0, o = {}) {
    const r = o.r || 26, u = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / u * r, ny = (x2 - x1) / u * r, d = o.dur || 0.6;
    WB.line(x1 + nx, y1 + ny, x2 + nx, y2 + ny, t0, d, P(o, { w: o.w || 5 }));
    WB.line(x1 - nx, y1 - ny, x2 - nx, y2 - ny, t0 + 0.1, d, P(o, { w: o.w || 5 }));
  }
  // A filled dot that the scene moves. Returns { set(x, y, show) }.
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
  // A tinted rectangle the scene fades (instead of wiping). Returns the element.
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }

  // ---------- the pipeline's question path (s14, s15): chat -> answer service -> index / database / model ----------
  const PIPE = { chat: [90, 330, 300, 200], api: [700, 360, 340, 140], idx: [1520, 150], dbx: [1520, 420], mdl: [1520, 700] };
  const HOP = { api: [[400, 430], [690, 430]], idx: [[1050, 395], [1400, 220]], dbx: [[1050, 430], [1400, 470]], mdl: [[1050, 465], [1400, 700]] };
  function pipe(tm, L) {
    const d = tm.fast ? 0.2 : undefined, lo = L.o;
    const [cx, cy, cw, ch] = PIPE.chat; WB.seed(611); chat(cx, cy, cw, ch, tm.chat, lo());
    L.text('chat window', cx + cw / 2, cy + ch + 14, tm.chat + 0.3, { align: 'center', size: 42, dur: d });
    const [ax, ay, aw, ah] = PIPE.api; WB.seed(612); DRAW.box(ax, ay, aw, ah, null, tm.api, lo());
    L.text('answer service', ax + aw / 2, ay + ah / 2 - 28, tm.api + 0.3, { align: 'center', size: 44, dur: d });
    if (tm.idx != null) { WB.seed(613); DRAW.db(PIPE.idx[0], PIPE.idx[1], 190, 80, tm.idx, lo()); L.text('index', PIPE.idx[0] + 120, PIPE.idx[1] + 30, tm.idx + 0.4, { size: 42, dur: d }); }
    if (tm.dbx != null) { WB.seed(614); DRAW.db(PIPE.dbx[0], PIPE.dbx[1], 190, 80, tm.dbx, lo()); L.text('database', PIPE.dbx[0] + 120, PIPE.dbx[1] + 30, tm.dbx + 0.4, { size: 42, dur: d }); }
    if (tm.mdl != null) { WB.seed(615); DRAW.cloud(PIPE.mdl[0], PIPE.mdl[1], tm.mdl, lo({ r: 1.6, w: 6 }));
      L.text('model provider', PIPE.mdl[0], PIPE.mdl[1] + 62, tm.mdl + 0.4, { align: 'center', size: 42, dur: d }); }
    WB.seed(77);
  }

  window.S = { layer, fader, ends, CL, SV, packet, mesh, ROUTERS, LINKS, envelope, bubble, magnifier, stopwatch, hourglass, lock, refresh, shake,
    warn, terminal, chat, mic, camera, gamepad, globe, tag, coin, tube, dot, along, glow, PIPE, HOP, pipe, mu };
})();
// The pipeline with "TCP" tags on its hops (s14 end state, redrawn by s15). tm: times per part and per tag.
(function () {
  const TAGS = { api: [545, 352], idx: [1180, 252], dbx: [1235, 492], mdl: [1150, 640] };
  function tcpTags(tm, L) {
    const d = tm.fast ? 0.15 : undefined;
    Object.entries(TAGS).forEach(([k, [x, y]]) => { if (tm[k] == null) return;
      WB.seed(640 + x % 7); WB.rect(x - 58, y - 4, 116, 56, tm[k], 0.3, L.o({ w: 4 }));
      L.text('TCP', x, y, tm[k] + 0.15, { align: 'center', size: 36, dur: d }); });
    WB.seed(77);
  }
  function hops(tm, L) {
    Object.entries(S.HOP).forEach(([k, [[x1, y1], [x2, y2]]]) => { if (tm[k] == null) return; WB.seed(660 + x2 % 11);
      WB.arrow(x1, y1, x2, y2, tm[k], tm.fast ? 0.15 : 0.35, L.o({ w: 5, head: 18 })); });
    WB.seed(77);
  }
  Object.assign(window.S, { TAGS, tcpTags, hops });
})();
