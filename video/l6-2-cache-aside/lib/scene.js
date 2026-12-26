// Project-only drawings for Lesson 6.2 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads:
// - the answer card (librarian's desk, s01-s02) is the cache entry on every later board;
// - the cache-aside board: person on the left, the application in the middle, the cache to one side (top),
//   the database / model on the right (s03-s10, s16);
// - a mini pipeline strip with three cache badges (s11-s14); the trace timeline (s17-s18).
// fader, shift, dashes, arc, dot, hourglass, padlock, coin, warn copied from Lesson 4.1's lib/scene.js.
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // Time of the k-th (0-based) occurrence of a phrase in a scene's text.
  function nth(key, phrase, k = 0) {
    const ws = NARR.words(key).words, p = phrase.toLowerCase().split(/\s+/);
    const norm = (s) => s.toLowerCase().replace(/[^a-z']/g, '');
    let c = 0;
    for (let i = 0; i <= ws.length - p.length; i++)
      if (p.every((x, j) => norm(ws[i + j].w) === norm(x))) { if (c === k) return ws[i].start; c++; }
    throw new Error('phrase not found: ' + phrase + ' #' + k);
  }

  // ---- fading groups: SVG group + HTML labels share one opacity (keys: [t, to, dur] applied in order)
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }), k: (el) => (el && [].concat(el).forEach((e) => e && els.push(e)), el),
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
  // Point at p (0..1) along a polyline.
  function along(pts, p) {
    const segs = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push(l); tot += l; }
    let d = Math.max(0, Math.min(1, p)) * tot;
    for (let i = 0; i < segs.length; i++) { if (d <= segs[i] || i === segs.length - 1) { const f = segs[i] ? Math.min(1, d / segs[i]) : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; } d -= segs[i]; }
    return pts[pts.length - 1];
  }
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const placeDot = (el, x, y, op = 1) => { el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1)); el.style.opacity = op; };
  const place = (g, x, y, op = 1, s = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`); g.style.opacity = op; };

  // ---- the answer card: a small card with two text lines. Drawn (cardD) or as a movable token (cardTok).
  function cardD(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, o.dur || 0.35, P(o, { w: o.w || 5, amp: 0.8 }));
    if (o.lines !== 0) [0.36, 0.64].forEach((f, k) => WB.line(x + w * 0.2, y + h * f, x + w * (k ? 0.6 : 0.8), y + h * f, t0 + 0.25 + k * 0.08, 0.12, P(o, { w: 3, color: o.lc || mu, amp: 0.4 })));
  }
  // A filled card token centred on 0,0 (w x h), placed with SC.place. o.mark: 'q' writes nothing, lines only.
  function cardTok(parent, w = 70, h = 90, o = {}) {
    const g = document.createElementNS(NS, 'g'), r = document.createElementNS(NS, 'rect');
    Object.entries({ x: -w / 2, y: -h / 2, width: w, height: h, rx: 6, fill: o.fill || 'var(--ground)', stroke: o.color || 'var(--ink)', 'stroke-width': 4 }).forEach(([k, v]) => r.setAttribute(k, v));
    g.appendChild(r);
    [-0.12, 0.16].forEach((f, k) => { const l = document.createElementNS(NS, 'line');
      Object.entries({ x1: -w * 0.3, x2: w * (k ? 0.1 : 0.3), y1: h * f, y2: h * f, stroke: mu, 'stroke-width': 3, 'stroke-linecap': 'round' }).forEach(([a, v]) => l.setAttribute(a, v)); g.appendChild(l); });
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // A key tag (luggage-tag shape with a hole), left point at (x, y + h/2).
  function tag(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y + h / 2], [x + 32, y], [x + w, y], [x + w, y + h], [x + 32, y + h]], t0, o.dur || 0.45, P(o, { w: o.w || 5, closed: true, amp: 1 }));
    WB.circle(x + 30, y + h / 2, 7, t0 + 0.4, 0.15, P(o, { w: 4 }));
  }
  // A filled tag token centred on 0,0.
  function tagTok(parent, w = 120, h = 56, color = 'var(--ink)') {
    const g = document.createElementNS(NS, 'g'), p = document.createElementNS(NS, 'path');
    p.setAttribute('d', `M${-w / 2} 0 L${-w / 2 + 26} ${-h / 2} L${w / 2} ${-h / 2} L${w / 2} ${h / 2} L${-w / 2 + 26} ${h / 2} Z`);
    Object.entries({ fill: 'var(--ground)', stroke: color, 'stroke-width': 4, 'stroke-linejoin': 'round' }).forEach(([k, v]) => p.setAttribute(k, v));
    const c = document.createElementNS(NS, 'circle'); Object.entries({ cx: -w / 2 + 24, cy: 0, r: 6, fill: 'none', stroke: color, 'stroke-width': 3 }).forEach(([k, v]) => c.setAttribute(k, v));
    g.appendChild(p); g.appendChild(c); g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }

  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });

  // ---- the librarian board (s01, s02)
  const LIB = { desk: [470, 640, 780, 46], lib: [1010, 646], shelf: [1400, 160, 420, 620], vis: [220, 840] };
  function shelves(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.6, P(o, { w: o.w || 7 }));
    const rows = 3, rh = h / rows;
    for (let r = 1; r < rows; r++) WB.line(x + 2, y + r * rh, x + w - 2, y + r * rh, t0 + 0.4 + r * 0.1, 0.25, P(o));
    for (let r = 0; r < rows; r++) for (let k = 0; k < 8; k++) {
      const bx = x + 22 + k * (w - 44) / 8, top = y + r * rh + 16 + ((k * 37 + r * 11) % 3) * 9;
      WB.line(bx + 8, top, bx + 8, y + (r + 1) * rh - 4, t0 + 0.6 + (r * 8 + k) * 0.02, 0.12, P(o, { w: 5, color: o.color || mu, amp: 0.4 }));
    }
  }
  // The librarian behind her desk, the desk (with a card tray), returns tray slot centres.
  function libDesk(t0, o = {}) {
    const [x, y, w, h] = LIB.desk, [lx, ly] = LIB.lib;
    if (o.libG) person(lx, ly, t0, P(o, { s: 1.35, w: 7, parent: o.libG })); else person(lx, ly, t0, P(o, { s: 1.35, w: 7 }));
    WB.rect(x, y, w, h, t0 + 0.5, 0.45, P(o, { w: 7 }));
    WB.line(x + 36, y + h, x + 36, 860, t0 + 0.8, 0.2, P(o, { w: 7 })); WB.line(x + w - 36, y + h, x + w - 36, 860, t0 + 0.85, 0.2, P(o, { w: 7 }));
  }
  LIB.slots = [[590, 570], [715, 570], [1160, 570]]; LIB.cw = 100; LIB.ch = 130;
  // The whole librarian board with fixed seeds (so a cut between s01 and s02 does not jitter).
  function libBoard(at, o = {}) {
    const els = [];
    if (at.lib != null) { WB.seed(101); libDesk(at.lib, o); }
    if (at.cards != null) { WB.seed(103); LIB.slots.slice(0, 2).forEach(([x, y], k) => cardD(x - 50, y - 65, 100, 130, at.cards + k * 0.3, P(o, { w: 6 }))); }
    if (at.shelf != null) { WB.seed(102); shelves(...LIB.shelf, at.shelf, o); els.push(WB.text('shelves', 1610, 795, at.shelf + 0.5, { align: 'center', size: 44 })); }
    WB.seed(o.seed || 7);
    return els;
  }

  // ---- the cache-aside board
  const BD = { px: 210, py: 730, app: [620, 440, 340, 170], cache: [1140, 110, 360, 200], src: { cx: 1630, y: 450, w: 250, h: 170 },
    slots: [[1210, 210], [1320, 210], [1430, 210]] };
  // Arrow ends: person->app, app->cache, app->source.
  BD.pa = [[310, 600], [610, 540]]; BD.ac = [[965, 440], [1130, 290]]; BD.as = [[965, 555], [1490, 555]];
  // Draws the parts listed in `at` ({person, app, cache, src} times). Returns a list of HTML labels.
  function board(at, o = {}) {
    const els = [], q = (e = {}) => P(o, e);
    if (at.person != null) person(BD.px, BD.py, at.person, q({ s: 0.95 }));
    if (at.app != null) { const [x, y, w, h] = BD.app; WB.rect(x, y, w, h, at.app, 0.5, q({ w: 7 }));
      els.push(WB.text('application', x + w / 2, y + h / 2 - 28, at.app + 0.3, { align: 'center', size: 46 })); }
    if (at.cache != null) { const [x, y, w, h] = BD.cache; WB.rect(x, y, w, h, at.cache, 0.5, q({ w: 7 }));
      els.push(WB.text('cache', x - 20, y + h / 2 - 28, at.cache + 0.3, { size: 46, cls: o.cacheCls })); els[els.length - 1].style.transform = 'translateX(-100%)'; }
    if (at.src != null) { const S = BD.src;
      DRAW.db(S.cx, S.y, S.w, S.h, at.src, q({ w: 7 }));
      els.push(WB.text('database', S.cx, S.y + S.h + 50, at.src + 0.5, { align: 'center', size: 42 }));
      els.push(WB.text('or model', S.cx, S.y + S.h + 100, at.src + 0.6, { align: 'center', size: 42, color: mu })); }
    if (at.pa != null) WB.arrow(...BD.pa[0], ...BD.pa[1], at.pa, 0.35, q({ w: 5, head: 18 }));
    if (at.ac != null) WB.arrow(...BD.ac[0], ...BD.ac[1], at.ac, 0.35, q({ w: 5, head: 18 }));
    if (at.as != null) WB.arrow(...BD.as[0], ...BD.as[1], at.as, 0.4, q({ w: 5, head: 18 }));
    return els;
  }
  // Cards in the cache box: n drawn cards, the rest dashed empty places (unless o.empty === false).
  function cacheCards(t0, n, o = {}) {
    BD.slots.forEach(([x, y], k) => { if (k < n) cardD(x - 40, y - 55, 80, 110, t0 + k * 0.2, P(o, { w: 5 }));
      else if (o.empty !== false) dashRect(x - 40, y - 55, 80, 110, t0 + k * 0.2, 0.5, P(o, { w: 4, color: mu })); });
  }
  // Paths for moving tokens on the board.
  BD.toCache = [[960, 470], [1150, 290], [1250, 250]];
  BD.toSrc = [[960, 555], [1500, 555]];
  BD.fromSrc = [[1500, 555], [960, 555]];
  BD.toPerson = [[620, 540], [310, 610]];
  BD.fromPerson = [[310, 600], [620, 540]];

  // ---- small pictures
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
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  function bubble(x, y, w, h, t0, o = {}) {
    const pts = o.right ? [[x, y], [x + w, y], [x + w, y + h], [x + w - 40, y + h], [x + w - 30, y + h + 36], [x + w - 70, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 36], [x + 40, y + h], [x, y + h]];
    WB.poly(pts, t0, o.dur || 0.5, P(o, { closed: true, amp: 1.0 }));
  }
  // A fingerprint: nested arcs, centred at (cx, cy), radius r.
  function fingerprint(cx, cy, r, t0, o = {}) {
    for (let k = 0; k < 4; k++) { const rr = r * (0.28 + k * 0.24), a0 = Math.PI * (0.95 + k * 0.03), a1 = Math.PI * (2.05 + (k % 2) * 0.25);
      const pts = [...Array(13)].map((_, i) => { const a = a0 + (a1 - a0) * i / 12; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 1.25]; });
      WB.path(WB.roughD(pts, 0.5), t0 + k * 0.12, 0.3, P(o, { w: o.w || 4 })); }
    WB.line(cx, cy - r * 0.1, cx, cy + r * 0.5, t0 + 0.5, 0.15, P(o, { w: o.w || 4 }));
  }
  // A trash can, base centre (cx, y).
  function trash(cx, y, s, t0, o = {}) {
    WB.poly([[cx - 40 * s, y - 100 * s], [cx - 32 * s, y], [cx + 32 * s, y], [cx + 40 * s, y - 100 * s]], t0, 0.4, P(o, { amp: 0.8 }));
    WB.line(cx - 52 * s, y - 110 * s, cx + 52 * s, y - 110 * s, t0 + 0.3, 0.15, P(o));
    WB.line(cx - 14 * s, y - 124 * s, cx + 14 * s, y - 124 * s, t0 + 0.4, 0.1, P(o));
    [-14, 0, 14].forEach((d, k) => WB.line(cx + d * s, y - 84 * s, cx + d * s * 0.8, y - 16 * s, t0 + 0.45 + k * 0.05, 0.12, P(o, { w: 4, color: mu })));
  }
  // A snail (slow), body centre (cx, y base).
  function snail(cx, y, s, t0, o = {}) {
    WB.path(`M${cx - 70 * s} ${y} L${cx + 60 * s} ${y} Q${cx + 80 * s} ${y} ${cx + 78 * s} ${y - 22 * s}`, t0, 0.35, P(o));
    const sp = [...Array(30)].map((_, i) => { const a = i * 0.42, r = 46 * s * (1 - i / 34); return [cx - 10 * s + Math.cos(a + Math.PI) * r, y - 46 * s + Math.sin(a + Math.PI) * r]; });
    WB.path(WB.roughD(sp, 0.4), t0 + 0.2, 0.5, P(o));
    WB.line(cx + 70 * s, y - 20 * s, cx + 80 * s, y - 58 * s, t0 + 0.6, 0.12, P(o, { w: 4 }));
    WB.line(cx + 76 * s, y - 20 * s, cx + 98 * s, y - 52 * s, t0 + 0.65, 0.12, P(o, { w: 4 }));
  }

  // ---- the mini pipeline strip (s11-s14): chunk -> embed -> index -> retrieve -> answer, one row.
  const PIPE = { y: 380, h: 110, w: 230, xs: [90, 440, 790, 1140, 1490], names: ['chunk', 'embed', 'index', 'retrieve', 'answer'] };
  function pipe(at, o = {}) {
    const els = [], q = (e = {}) => P(o, e);
    PIPE.xs.forEach((x, k) => { const t = Array.isArray(at) ? at[k] : at + k * 0.25;
      WB.rect(x, PIPE.y, PIPE.w, PIPE.h, t, 0.4, q({ w: 6 }));
      els.push(WB.text(PIPE.names[k], x + PIPE.w / 2, PIPE.y + PIPE.h / 2 - 27, t + 0.25, { align: 'center', size: 44 }));
      if (k) WB.arrow(PIPE.xs[k - 1] + PIPE.w + 8, PIPE.y + PIPE.h / 2, x - 8, PIPE.y + PIPE.h / 2, t - 0.1, 0.25, q({ w: 5, head: 16 })); });
    return els;
  }
  // A small cache drum (badge) centred at (cx, cy): a stack of two cards inside a dashed circle.
  function badge(cx, cy, t0, o = {}) {
    WB.circle(cx, cy, 62, t0, 0.45, P(o, { w: o.w || 6 }));
    cardD(cx - 30, cy - 32, 46, 58, t0 + 0.3, P(o, { w: 4, lines: 0 }));
    cardD(cx - 14, cy - 22, 46, 58, t0 + 0.4, P(o, { w: 4 }));
  }

  window.SC = { nth, fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, along, dot, placeDot, place, cardD, cardTok, tag, tagTok,
    person, LIB, shelves, libDesk, libBoard, BD, board, cacheCards, hourglass, padlock, coin, warn, bubble, fingerprint, trash, snail, PIPE, pipe, badge, mu, P };
})();
