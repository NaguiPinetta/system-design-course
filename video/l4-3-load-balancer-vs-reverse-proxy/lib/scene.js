// Project-only drawings for Lesson 4.3 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the hotel front desk (s01), the door board (a person on the left, the reverse proxy box in
// the middle, servers on the right: s02, s05, s06, s12, s14), the strip of five jobs at the top (end encryption,
// route by path, cache, check, hide: s07-s11, reused in s12/s13/s19/s20), and "our front door" board for the
// pipeline (s15-s18). Some helpers are copied from Lessons 0.3, 0.4 and 3.4.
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
  // Move an SVG group and its HTML labels together.
  function shift(G, dx, dy) {
    G.g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
    G.els.forEach((el) => (el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`));
  }

  // ---- lines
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
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  // A small moving token (a request): a dot the scene places. Returns the circle.
  function dot(parent, r = 13, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  // Place a dot along a polyline pts at progress p (0..1); hidden when p is outside [0, 1].
  function along(d, pts, p) {
    if (p < 0 || p > 1) { d.style.opacity = 0; return; }
    const seg = []; let L = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(l); L += l; }
    let s = p * L, i = 0; while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
    const f = seg[i] ? s / seg[i] : 0;
    d.setAttribute('cx', (pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f).toFixed(1));
    d.setAttribute('cy', (pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f).toFixed(1));
    d.style.opacity = 1;
  }
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.9, w: o.w || 7, parent: o.parent, color: o.color });
  // A box with an opaque ground fill (hides what is behind it) and an optional tint.
  function card(x, y, w, h, t0, o = {}) {
    const r = WB.rect(x, y, w, h, t0, o.dur || 0.5, P(o)); r.setAttribute('fill', 'var(--ground)');
    if (o.fill) WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.35, 0.4, 'var(--tint)', { opacity: o.fill === true ? 0.25 : o.fill, parent: o.parent });
    return r;
  }

  // ---- icons, centred on (cx, cy); s = 1 is about 100 px tall
  function lock(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 24 * s} ${cy - 14 * s} L${cx - 24 * s} ${cy - 26 * s} A${24 * s} ${24 * s} 0 0 1 ${cx + 24 * s} ${cy - 26 * s} L${cx + 24 * s} ${cy - 14 * s}`, t0, 0.3, P(o));
    WB.rect(cx - 40 * s, cy - 14 * s, 80 * s, 62 * s, t0 + 0.2, 0.35, P(o));
    WB.circle(cx, cy + 12 * s, 7 * s, t0 + 0.5, 0.12, P(o, { w: Math.max(3, (o.w || 6) - 2) }));
  }
  // An open padlock: shackle swung up and to the side.
  function lockOpen(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx + 24 * s} ${cy - 14 * s} L${cx + 24 * s} ${cy - 40 * s} A${24 * s} ${24 * s} 0 0 0 ${cx - 24 * s} ${cy - 46 * s}`, t0, 0.3, P(o));
    WB.rect(cx - 40 * s, cy - 14 * s, 80 * s, 62 * s, t0 + 0.2, 0.35, P(o));
    WB.circle(cx, cy + 12 * s, 7 * s, t0 + 0.5, 0.12, P(o, { w: Math.max(3, (o.w || 6) - 2) }));
  }
  function signpost(cx, cy, s, t0, o = {}) {
    WB.line(cx, cy - 50 * s, cx, cy + 50 * s, t0, 0.25, P(o));
    WB.poly([[cx, cy - 44 * s], [cx + 40 * s, cy - 44 * s], [cx + 56 * s, cy - 30 * s], [cx + 40 * s, cy - 16 * s], [cx, cy - 16 * s]], t0 + 0.2, 0.3, P(o, { amp: 0.6 }));
    WB.poly([[cx, cy - 4 * s], [cx - 40 * s, cy - 4 * s], [cx - 56 * s, cy + 10 * s], [cx - 40 * s, cy + 24 * s], [cx, cy + 24 * s]], t0 + 0.4, 0.3, P(o, { amp: 0.6 }));
  }
  // Cache: two copies of a page, the front one opaque.
  function copies(cx, cy, s, t0, o = {}) {
    DRAW.doc(cx - 40 * s, cy - 48 * s, 60 * s, 76 * s, t0, P(o, { lines: 0, opaque: true, w: o.w || 5 }));
    DRAW.doc(cx - 18 * s, cy - 26 * s, 60 * s, 76 * s, t0 + 0.25, P(o, { lines: 2, opaque: true, w: o.w || 5 }));
  }
  function shield(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx} ${cy - 50 * s} L${cx + 40 * s} ${cy - 36 * s} L${cx + 40 * s} ${cy} Q${cx + 36 * s} ${cy + 34 * s} ${cx} ${cy + 52 * s} Q${cx - 36 * s} ${cy + 34 * s} ${cx - 40 * s} ${cy} L${cx - 40 * s} ${cy - 36 * s} Z`, t0, 0.5, P(o));
    WB.poly([[cx - 18 * s, cy], [cx - 4 * s, cy + 16 * s], [cx + 20 * s, cy - 16 * s]], t0 + 0.45, 0.2, P(o, { amp: 0.4 }));
  }
  // An eye with a slash (hidden).
  function eyeOff(cx, cy, s, t0, o = {}) {
    eye(cx, cy, s, t0, o);
    WB.line(cx - 44 * s, cy + 36 * s, cx + 44 * s, cy - 36 * s, t0 + 0.5, 0.2, P(o));
  }
  function eye(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 50 * s} ${cy} Q${cx} ${cy - 44 * s} ${cx + 50 * s} ${cy} Q${cx} ${cy + 44 * s} ${cx - 50 * s} ${cy}`, t0, 0.4, P(o));
    WB.circle(cx, cy, 11 * s, t0 + 0.3, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 1) }));
  }
  function stopwatch(cx, cy, s, t0, o = {}) {
    const r = 40 * s;
    WB.circle(cx, cy + 6 * s, r, t0, 0.4, P(o)); WB.line(cx, cy + 6 * s - r, cx, cy - 6 * s - r, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 12 * s, cy - 8 * s - r, cx + 12 * s, cy - 8 * s - r, t0 + 0.35, 0.1, P(o));
    WB.line(cx, cy + 6 * s, cx + r * 0.5, cy + 6 * s - r * 0.45, t0 + 0.45, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 1) }));
  }
  // Load balancing: one line splitting into three arrows.
  function spread(cx, cy, s, t0, o = {}) {
    WB.line(cx - 50 * s, cy, cx - 10 * s, cy, t0, 0.2, P(o));
    [-36, 0, 36].forEach((dy, k) => WB.arrow(cx - 10 * s, cy, cx + 46 * s, cy + dy * s, t0 + 0.15 + k * 0.08, 0.2, P(o, { head: 12 * s + 4 })));
  }
  function gear(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 30 * s, t0, 0.4, P(o)); WB.circle(cx, cy, 10 * s, t0 + 0.3, 0.15, P(o, { w: 4 }));
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4;
      WB.line(cx + Math.cos(a) * 32 * s, cy + Math.sin(a) * 32 * s, cx + Math.cos(a) * 46 * s, cy + Math.sin(a) * 46 * s, t0 + 0.3 + k * 0.03, 0.08, P(o, { w: (o.w || 6) + 2 })); }
  }
  // A certificate: a page with a seal and ribbon.
  function cert(x, y, s, t0, o = {}) {
    WB.rect(x, y, 80 * s, 60 * s, t0, 0.35, P(o, { w: o.w || 5 }));
    WB.line(x + 12 * s, y + 18 * s, x + 50 * s, y + 18 * s, t0 + 0.25, 0.12, P(o, { w: 3, color: mu }));
    WB.circle(x + 58 * s, y + 40 * s, 10 * s, t0 + 0.35, 0.15, P(o, { w: 4 }));
    WB.poly([[x + 52 * s, y + 48 * s], [x + 50 * s, y + 72 * s]], t0 + 0.45, 0.08, P(o, { w: 4 }));
    WB.poly([[x + 64 * s, y + 48 * s], [x + 66 * s, y + 72 * s]], t0 + 0.5, 0.08, P(o, { w: 4 }));
  }
  // An access token: a ticket with a punched hole.
  function token(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 44 * s, cy - 26 * s, 88 * s, 52 * s, t0, 0.35, P(o, { w: o.w || 5 }));
    WB.circle(cx - 22 * s, cy, 9 * s, t0 + 0.3, 0.12, P(o, { w: 4 }));
    WB.line(cx, cy - 8 * s, cx + 30 * s, cy - 8 * s, t0 + 0.35, 0.1, P(o, { w: 3 }));
    WB.line(cx, cy + 8 * s, cx + 22 * s, cy + 8 * s, t0 + 0.4, 0.1, P(o, { w: 3 }));
  }
  // A tag (address label).
  function tag(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y + h / 2], [x + 30, y], [x + w, y], [x + w, y + h], [x + 30, y + h]], t0, 0.45, P(o, { closed: true, amp: 1, w: o.w || 5 }));
    WB.circle(x + 28, y + h / 2, 6, t0 + 0.4, 0.12, P(o, { w: 4 }));
  }
  function bubble(x, y, w, h, t0, o = {}) {
    const tx = o.right ? x + w - 60 : x + 60, tip = o.right ? x + w - 24 : x + 24;
    WB.poly([[x, y], [x + w, y], [x + w, y + h], ...(o.right ? [[tx + 10, y + h], [tip, y + h + 34], [tx - 0, y + h]] : [[tx, y + h], [tip, y + h + 34], [tx - 10, y + h]]), [x, y + h]], t0, o.dur || 0.5, P(o, { closed: true, amp: 1, w: o.w || 5 }));
  }
  // A lightning bolt (failure).
  function bolt(cx, cy, s, t0, o = {}) {
    WB.poly([[cx + 14 * s, cy - 50 * s], [cx - 18 * s, cy + 2 * s], [cx + 12 * s, cy + 6 * s], [cx - 14 * s, cy + 52 * s]], t0, 0.35, P(o, { w: o.w || 7, amp: 0.6 }));
  }
  // A small browser window (a website).
  function browser(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o)); WB.line(x, y + 30, x + w, y + 30, t0 + 0.35, 0.2, P(o, { w: 4 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 18 + k * 20, y + 15, 5, t0 + 0.45 + k * 0.05, 0.1, P(o, { w: 3 })));
    WB.line(x + 20, y + 58, x + w * 0.7, y + 58, t0 + 0.55, 0.15, P(o, { w: 3, color: mu }));
    WB.line(x + 20, y + 82, x + w * 0.5, y + 82, t0 + 0.6, 0.15, P(o, { w: 3, color: mu }));
  }
  // A barrier (a bar on two posts), blocking a path.
  function barrier(cx, cy, s, t0, o = {}) {
    WB.line(cx - 50 * s, cy - 30 * s, cx - 50 * s, cy + 40 * s, t0, 0.15, P(o)); WB.line(cx + 50 * s, cy - 30 * s, cx + 50 * s, cy + 40 * s, t0 + 0.08, 0.15, P(o));
    WB.rect(cx - 66 * s, cy - 24 * s, 132 * s, 26 * s, t0 + 0.15, 0.3, P(o));
    WB.line(cx - 30 * s, cy - 24 * s, cx - 46 * s, cy + 2 * s, t0 + 0.4, 0.08, P(o, { w: 4 }));
    WB.line(cx + 6 * s, cy - 24 * s, cx - 10 * s, cy + 2 * s, t0 + 0.45, 0.08, P(o, { w: 4 }));
    WB.line(cx + 42 * s, cy - 24 * s, cx + 26 * s, cy + 2 * s, t0 + 0.5, 0.08, P(o, { w: 4 }));
  }
  const ICONS = [lock, signpost, copies, shield, eyeOff];

  // ---- the reverse proxy box: tinted card with a label inside, at the top.
  function proxy(x, y, w, h, label, t0, o = {}) {
    card(x, y, w, h, t0, P(o, { w: o.w || 7, fill: o.fill == null ? 0.22 : o.fill }));
    if (label) return WB.text(label, x + w / 2, y + (o.ly || 18), t0 + 0.35, { align: 'center', size: o.size || 42 });
  }

  // ---- the jobs strip at the top (s07-s11): five icons, the current one ink and tinted, the others muted.
  const JX = [680, 820, 960, 1100, 1240], JY = 118;
  function jobStrip(cur, t0, o = {}) {
    JX.forEach((x, k) => { WB.seed(4000 + k * 31); ICONS[k](x, JY, 0.78, t0 + k * 0.1, { w: 4, color: k === cur ? 'var(--ink)' : mu, parent: o.parent }); });
    WB.seed(o.seed || 77);
    return glow(JX[cur] - 64, JY - 62, 128, 124, o.parent || WB.group());
  }

  // ---- MARK: pointer highlights (copied from Lesson 3.4's lib/marks.js). MARK.hl(x, y, w, h, t0) wipes a light
  // tint over the thing the voice names, holds, then fades. Call MARK.marks(t) in the scene's render.
  const HL = [];
  function hl(x, y, w, h, t0, o = {}) { const MIN = 50000; let hold = o.hold != null ? o.hold : 1.0;
    if (MARK.T) { const last = MARK.T - 0.3 - 0.75; if (t0 + hold > last) { hold = Math.max(0.2, last - t0); t0 = Math.min(t0, last - hold); } }
    let op = Math.min(0.45, Math.max(o.opacity || 0.3, MIN / (w * h)));
    const el = WB.fill(x, y, w, h, t0, 0.35, o.color || 'var(--tint)', { opacity: op, parent: o.parent, rx: o.rx });
    HL.push({ el, t0, hold, op }); return el; }
  function marks(t) { for (const m of HL) m.el.style.opacity = m.op * (1 - MG.prog(t, m.t0 + 0.35 + m.hold, 0.4, 'inOutCubic')); }
  window.MARK = { hl, marks, T: 0 };

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, glow, dot, along, person, card, lock, lockOpen, signpost, copies, shield,
    eye, eyeOff, stopwatch, spread, gear, cert, token, tag, bubble, bolt, browser, barrier, ICONS, proxy, jobStrip, JX, JY, mu, P };
})();

// ---- "our front door" board for the pipeline (s15-s19). at: { people, door, icons, app, qs, copies, tool } start
// times (omit to skip a part). Each part is a fader group so scenes can dim it. Returns { parts, F }.
(function () {
  const SC = window.SC, mu = SC.mu;
  const B = SC.FD = { px: 200, py: 520, door: [520, 260, 240, 340], app: [1010, 120], qs: [1000, [290, 400, 510], 200, 86],
    admin: [980, 720, 260, 84], ret: [1440, 380, 260, 110], cloud: [1650, 190] };
  // door icons: lock, signpost, shield, spread in a 2x2 grid inside the door
  B.icons = [[590, 400], [690, 400], [590, 520], [690, 520]];
  SC.frontDoor = function (F, at, opt = {}) {
    const parts = {};
    const grp = (n) => (parts[n] = F.group());
    if (at.people != null) { const G = grp('people'); WB.seed(611); SC.person(B.px, B.py, at.people, G.o({ s: 0.9 }));
      WB.arrow(B.px + 90, 430, B.door[0] - 10, 430, at.people + 0.6, 0.35, G.o({ w: 6, head: 20 })); }
    if (at.door != null) { const G = grp('door'); WB.seed(612); const [x, y, w, h] = B.door;
      SC.card(x, y, w, h, at.door, G.o({ w: 7, fill: 0.22 }));
      WB.circle(x + w - 26, y + h / 2 + 20, 7, at.door + 0.4, 0.12, G.o({ w: 5 }));
      G.text('front door', x + w / 2, y - 62, at.door + 0.3, { align: 'center', size: 44 }); }
    const icon = ['lock', 'route', 'check', 'spread'], fn = [SC.lock, SC.signpost, SC.shield, SC.spread];
    icon.forEach((n, k) => { const t = at[n]; if (t == null) return; const G = grp(n); WB.seed(620 + k);
      fn[k](B.icons[k][0], B.icons[k][1], 0.75, t, G.o({ w: 5 })); });
    if (at.app != null) { const G = grp('app'); WB.seed(631); const [x, y] = B.app;
      DRAW.docs(x, y, 70, 86, 3, at.app, G.o({ w: 5 }));
      G.text('app files', x + 130, y - 10, at.app + 0.3, { size: 42 });
      WB.arrow(B.door[0] + B.door[2] + 10, 330, x - 14, y + 40, at.app - 0.2, 0.4, G.o({ w: 5, head: 18 })); }
    if (at.qs != null) { const G = grp('qs'); WB.seed(641); const [x, ys, w, h] = B.qs;
      SC.card(x, ys[0], w, h, at.qs, G.o({ w: 6 }));
      [0, 1].forEach((k) => WB.line(x + 20, ys[0] + 28 + k * 30, x + 110, ys[0] + 28 + k * 30, at.qs + 0.3 + k * 0.1, 0.15, G.o({ w: 4 })));
      G.text('question service', x + w / 2, ys[2] + h + 14, at.qs + 0.3, { align: 'center', size: 40 });
      WB.arrow(B.door[0] + B.door[2] + 10, 420, x - 14, ys[0] + h / 2, at.qs - 0.2, 0.4, G.o({ w: 5, head: 18 })); }
    if (at.copies != null) { const G = grp('copies'); WB.seed(651); const [x, ys, w, h] = B.qs;
      [1, 2].forEach((k) => { SC.card(x, ys[k], w, h, at.copies + (k - 1) * 0.25, G.o({ w: 6 }));
        [0, 1].forEach((j) => WB.line(x + 20, ys[k] + 28 + j * 30, x + 110, ys[k] + 28 + j * 30, at.copies + 0.3 + (k - 1) * 0.25 + j * 0.1, 0.15, G.o({ w: 4 }))); });
      [1, 2].forEach((k) => WB.arrow(B.door[0] + B.door[2] + 10, 440 + k * 20, x - 14, ys[k] + h / 2, at.copies + (k - 1) * 0.2, 0.4, G.o({ w: 5, head: 18 }))); }
    if (at.tool != null) { const G = grp('tool'); WB.seed(661);
      DRAW.laptop(150, 600, 110, 68, at.tool, G.o({ w: 5 }));
      G.text('tool', 205, 700, at.tool + 0.4, { align: 'center', size: 40 });
      WB.arrow(290, 640, B.door[0] - 10, 560, at.tool + 0.5, 0.35, G.o({ w: 5, head: 18 })); }
    WB.seed(opt.seed || 99);
    return parts;
  };
})();
