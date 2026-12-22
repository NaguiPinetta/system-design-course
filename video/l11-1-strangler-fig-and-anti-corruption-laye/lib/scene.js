// Project-only drawings for Lesson 11.1 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// fader, shift, dashLine/dashArrow/dashRect, glow, place, track, bubble, warn, coin, again are copied from
// Lesson 10.2's lib/scene.js; strip, fly and magnifier from Lesson 10.1's scene10.js; lock from Lesson 9.3.
// Visual threads:
// - the bridge (s01, s02): old bridge below, new bridge above, lanes = routes; cars move over lane by lane;
// - the five-question strip on top of every pattern scene (s05-s08, s11-s15), the current question tinted;
// - the strangler board (s06, s07, s09, s16): callers left, routing layer with one rule per route, the new
//   system top right and the old one bottom right (new above old, like the bridges); three routes drawn as
//   circle, square and triangle; request tokens of the same shapes;
// - the record card (s11-s15): the old system's odd fields on the left, our clean model on the right.
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const el = (tag, at, parent) => { const e = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); (parent || WB.group()).appendChild(e); return e; };

  // ---- fading groups: SVG group + HTML labels share one opacity (keys: [t, to, dur] applied in order)
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }), k: (e) => (e && els.push(e), e),
          text: (s, x, y, t0, o) => { const e = WB.text(s, x, y, t0, o); els.push(e); return e; },
          then(t1, v, d = 0.6) { G.keys.push([t1, v, d]); return G; } };
        list.push(G); return G;
      },
      apply(t) {
        for (const G of list) {
          let v = 1;
          for (const [t1, to, d] of G.keys) v = v + (to - v) * MG.prog(t, t1, d, 'inOutCubic');
          G.v = v; G.g.style.opacity = v; G.els.forEach((e) => (e.style.opacity = v * (e._op == null ? 1 : e._op)));
        }
      },
    };
  }
  function shift(G, dx, dy, s = 1, cx = 960, cy = 540) {
    G.g.setAttribute('transform', `translate(${cx} ${cy}) scale(${s.toFixed(4)}) translate(${-cx} ${-cy}) translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
    G.els.forEach((e) => { const x = parseFloat(e.style.left), y = parseFloat(e.style.top);
      e.style.translate = `${((x + dx - cx) * s + cx - x).toFixed(1)}px ${((y + dy - cy) * s + cy - y).toFixed(1)}px`; e.style.scale = s.toFixed(4); e.style.transformOrigin = 'left top'; });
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
  // A tinted rect the scene fades itself (opacity starts at 0).
  function glow(x, y, w, h, parent, rx = 8) {
    const p = parent || WB.group(), e = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => e.setAttribute(k, v));
    e.style.opacity = 0; p.insertBefore(e, p.firstChild); return e;
  }
  const place = (g, x, y, op = 1, s = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${s !== 1 ? ` scale(${s.toFixed(3)})` : ''}`); g.style.opacity = op; };
  // Keyframed placement: keys [[t, x, y, op, s?], ...]; eased between keys; held before the first and after the last.
  function track(g, keys, t, e = 'inOutCubic') {
    let k = keys.findIndex((q) => q[0] > t), v;
    if (k === 0) v = keys[0]; else if (k < 0) v = keys[keys.length - 1];
    else { const a = keys[k - 1], b = keys[k], p = MG.prog(t, a[0], b[0] - a[0], e); v = a.map((x, i) => (i === 0 ? t : (x == null ? 1 : x) + ((b[i] == null ? 1 : b[i]) - (x == null ? 1 : x)) * p)); }
    place(g, v[1], v[2], v[3] == null ? 1 : v[3], v[4] == null ? 1 : v[4]);
  }
  // Flight of g from (x1,y1) to (x2,y2) starting at ts over dur, arc height h; hidden before, held after.
  function fly(g, t, ts, x1, y1, x2, y2, dur, h = -60, o = {}) {
    if (t < ts) { place(g, x1, y1, o.pre ? 1 : 0); return; }
    const p = MG.prog(t, ts, dur, o.ease || 'inOutCubic');
    let op = Math.min(1, (t - ts) / 0.12 + (o.pre ? 1 : 0));
    if (o.fadeAt != null) op *= 1 - MG.prog(t, o.fadeAt, o.fadeDur || 0.3);
    place(g, x1 + (x2 - x1) * p, y1 + (y2 - y1) * p + h * Math.sin(Math.PI * p), op);
  }

  // ---- small pictures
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
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    return WB.text('$', cx, cy - r * 0.78, t0 + 0.25, { align: 'center', size: Math.max(34, Math.round(r * 1.2)), dur: 0.15, color: o.color });
  }
  // A circular "again" arrow (undo / keep current), centre (cx, cy), radius r. o.ccw draws it the other way.
  function again(cx, cy, r, t0, o = {}) {
    const a0 = -0.3, a1 = 4.9, pts = [...Array(25)].map((_, k) => { const a = a0 + (a1 - a0) * k / 24; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.8), t0, 0.5, P(o));
    const [ex, ey] = pts[24], a = a1 + Math.PI / 2, L = o.hl || 18;
    WB.poly([[ex - L * Math.cos(a - 0.5), ey - L * Math.sin(a - 0.5)], [ex, ey], [ex - L * Math.cos(a + 0.5), ey - L * Math.sin(a + 0.5)]], t0 + 0.5, 0.15, P(o, { amp: 0.4 }));
  }
  // Padlock: body top-left corner at (x - 30s, y); shackle above y.
  function lock(x, y, s, t0, o = {}) {
    WB.path(`M${x - 18 * s} ${y} L${x - 18 * s} ${y - 16 * s} A${18 * s} ${18 * s} 0 0 1 ${x + 18 * s} ${y - 16 * s} L${x + 18 * s} ${y}`, t0, 0.3, P(o));
    WB.rect(x - 30 * s, y, 60 * s, 46 * s, t0 + 0.25, 0.3, P(o));
  }
  // Magnifier group (lens centre at 0,0): the scene places it with place().
  function magnifier(t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g); const r = o.r || 60;
    WB.circle(0, 0, r, t0, 0.4, { w: 7, parent: g });
    WB.line(r * 0.72, r * 0.72, r * 1.6, r * 1.6, t0 + 0.35, 0.2, { w: 11, parent: g });
    return g;
  }
  // A rule book / log: closed book with lines on the cover.
  function book(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    WB.line(x + 18, y, x + 18, y + h, t0 + 0.3, 0.15, P(o, { w: 4 }));
    [0.3, 0.5].forEach((f, k) => WB.line(x + 36, y + h * f, x + w - 18, y + h * f, t0 + 0.4 + k * 0.08, 0.12, P(o, { w: 4, color: mu })));
  }
  // A power symbol (switch off), centre (cx, cy), radius r.
  function power(cx, cy, r, t0, o = {}) {
    const pts = [...Array(21)].map((_, k) => { const a = -Math.PI / 2 + 0.6 + (2 * Math.PI - 1.2) * k / 20; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.6), t0, 0.45, P(o));
    WB.line(cx, cy - r - 8, cx, cy - r * 0.15, t0 + 0.4, 0.2, P(o));
  }

  // ---- the five questions every pattern gets (s03 draws them big; pattern scenes keep this strip on top)
  const QS = ['problem', 'solution', 'when to use', 'when not', 'on a diagram'];
  const QX = (i) => 360 + i * 300;
  function strip(t0, active, o = {}) {
    WB.seed(1301);
    const g = WB.group(), els = [];
    QS.forEach((s, i) => {
      els.push(WB.text(s, QX(i), 66, t0 + i * 0.08, { align: 'center', size: 36, color: i === active ? 'var(--ink)' : mu, dur: 0.25 }));
      if (i < 4) WB.circle(QX(i) + 150, 90, 4, t0 + i * 0.08 + 0.1, 0.1, { w: 4, color: mu, parent: g });
    });
    let hi = null;
    if (active != null && active >= 0) {
      const ha = o.hiAt == null ? t0 + 0.3 : o.hiAt;
      hi = WB.fill(QX(active) - 125, 60, 250, 64, ha, 0.4, 'var(--tint)', { opacity: 0.3, parent: g });
      WB.line(QX(active) - 100, 122, QX(active) + 100, 122, ha + 0.2, 0.3, { w: 5, parent: g });
    }
    WB.seed(o.seed || 7);
    return { g, els, hi };
  }

  // ---- route shapes: 0 circle, 1 square, 2 triangle (stroke icons, and filled tokens that move)
  function shape(k, cx, cy, t0, o = {}) {
    const s = o.s || 1;
    if (k === 0) return WB.circle(cx, cy, 19 * s, t0, 0.3, P(o, { w: o.w || 6, amp: 1 }));
    if (k === 1) return WB.rect(cx - 17 * s, cy - 17 * s, 34 * s, 34 * s, t0, 0.3, P(o, { w: o.w || 6, amp: 0.6 }));
    return WB.poly([[cx, cy - 21 * s], [cx + 22 * s, cy + 17 * s], [cx - 22 * s, cy + 17 * s]], t0, 0.3, P(o, { w: o.w || 6, amp: 0.6, closed: true }));
  }
  function token(parent, k, o = {}) {
    const g = el('g', {}, parent), s = o.s || 1, c = o.color || 'var(--ink)';
    const at = { fill: o.fill || 'var(--ground)', stroke: c, 'stroke-width': 5, 'stroke-linejoin': 'round' };
    if (k === 0) el('circle', { r: 15 * s, ...at }, g);
    else if (k === 1) el('rect', { x: -14 * s, y: -14 * s, width: 28 * s, height: 28 * s, rx: 3, ...at }, g);
    else el('path', { d: `M0 ${-17 * s} L${18 * s} ${14 * s} L${-18 * s} ${14 * s} Z`, ...at }, g);
    g.style.opacity = 0; return g;
  }

  // ---- the strangler board
  const BD = { px: [100, 205], feet: 640, ax1: 300, ax2: 448, ay: 520, rx: 460, ry: 300, rw: 400, rh: 420, rows: [395, 510, 625],
    nx: 1250, ny: 170, nw: 560, nh: 250, ox: 1250, oy: 590, ow: 560, oh: 250, slots: [1400, 1530, 1660] };
  const endNew = (k) => [BD.nx - 14, BD.ny + 80 + k * 55];
  const endOld = (k) => [BD.ox - 14, BD.oy + 80 + k * 55];
  const slotNew = (k) => [BD.slots[k], BD.ny + 170];
  const slotOld = (k) => [BD.slots[k], BD.oy + 170];
  // at: { callers, router, rows: [t0 x3], old, new, pieces: [t0 x3] (new system's pieces), arrowsOld: [t0 x3],
  //       arrowsNew: [t0 x3] }; o.G: fader group for strokes/labels; o.names: route words (s09); o.d: speed;
  //       o.oldLabel / o.newLabel; o.addr: address tag text. Returns handles the scene drives:
  //       { oldTxt[k], newTxt[k], aOld[k] (group), aNew[k] (group), oldG, newG, routerG }.
  function board(at, o = {}) {
    const G = o.G, d = o.d || 1, T = (v) => (v == null ? Infinity : v);
    const gp = (parent) => { const g = WB.group(); (parent || G.g).appendChild(g); return g; };
    const tx = (s, x, y, t0, oo) => G.text(s, x, y, t0, oo);
    const H = { oldTxt: [], newTxt: [], aOld: [], aNew: [] };
    // callers
    H.callersG = gp();
    BD.px.forEach((x, i) => DRAW.person(x, BD.feet, T(at.callers) + i * 0.2 * d, { s: 0.85, w: 6, parent: H.callersG }));
    if (o.callersLabel !== false) H.callersTxt = tx(o.callersLabel || 'callers', 152, BD.feet + 12, T(at.callers) + 0.4 * d, { align: 'center', size: 40, color: mu });
    WB.arrow(BD.ax1, BD.ay, BD.ax2, BD.ay, T(at.callers) + 0.5 * d, 0.3 * d, { w: 5, head: 18, parent: G.g });
    if (o.addr) H.addrTxt = tx(o.addr, (BD.ax1 + BD.ax2) / 2 - 20, BD.ay - 112, T(at.addr != null ? at.addr : at.callers) + 0.5 * d, { align: 'center', size: o.addrSize || 36, color: o.addrColor });
    // routing layer
    H.routerG = gp();
    WB.rect(BD.rx, BD.ry, BD.rw, BD.rh, T(at.router), 0.5 * d, { w: 7, parent: H.routerG });
    WB.fill(BD.rx + 5, BD.ry + 5, BD.rw - 10, BD.rh - 10, T(at.router) + 0.3 * d, 0.4 * d, 'var(--tint)', { opacity: 0.12, parent: H.routerG });
    H.routerTxt = tx(o.routerLabel || 'routing layer', BD.rx + BD.rw / 2, BD.ry - 66, T(at.router) + 0.2 * d, { align: 'center', size: 44 });
    // rules
    const rows = at.rows || [];
    BD.rows.forEach((y, k) => {
      const t0 = T(rows[k]);
      if (o.names) {
        shape(k, BD.rx + 38, y, t0, { parent: H.routerG, w: 5, s: 0.8 });
        tx(o.names[k], BD.rx + 68, y - 25, t0 + 0.1 * d, { size: 38 });
        WB.arrow(BD.rx + 222, y, BD.rx + 272, y, t0 + 0.2 * d, 0.2 * d, { w: 4, head: 12, parent: H.routerG });
        H.oldTxt.push(tx('old', BD.rx + 286, y - 25, t0 + 0.3 * d, { size: 38 }));
        H.newTxt.push(tx('new', BD.rx + 286, y - 25, T((at.arrowsNew || [])[k]) + 0.1, { size: 38 }));
      } else {
        shape(k, BD.rx + 80, y, t0, { parent: H.routerG });
        WB.arrow(BD.rx + 130, y, BD.rx + 210, y, t0 + 0.2 * d, 0.2 * d, { w: 5, head: 14, parent: H.routerG });
        H.oldTxt.push(tx('old', BD.rx + 236, y - 27, t0 + 0.3 * d, { size: 42 }));
        H.newTxt.push(tx('new', BD.rx + 236, y - 27, T((at.arrowsNew || [])[k]) + 0.1, { size: 42 }));
      }
    });
    // old system
    H.oldG = gp();
    WB.rect(BD.ox, BD.oy, BD.ow, BD.oh, T(at.old), 0.5 * d, { w: 7, parent: H.oldG });
    H.oldLabel = tx(o.oldLabel || 'old system', BD.ox + 30, BD.oy + 18, T(at.old) + 0.3 * d, { size: 44 });
    H.oldShapes = [0, 1, 2].map((k) => { const g = gp(H.oldG); const [x, y] = slotOld(k); shape(k, x, y, T(at.old) + (0.4 + 0.12 * k) * d, { parent: g, s: 1.3, w: 6 }); return g; });
    // new system
    H.newG = gp();
    WB.rect(BD.nx, BD.ny, BD.nw, BD.nh, T(at.new), 0.5 * d, { w: 7, parent: H.newG });
    H.newLabel = tx(o.newLabel || 'new system', BD.nx + 30, BD.ny + 18, T(at.new) + 0.3 * d, { size: 44 });
    const pc = at.pieces || [];
    H.newShapes = [0, 1, 2].map((k) => { const g = gp(H.newG); const [x, y] = slotNew(k); shape(k, x, y, T(pc[k]), { parent: g, s: 1.3, w: 6 }); return g; });
    // route arrows (the scene sets the groups' opacity)
    const aO = at.arrowsOld || [], aN = at.arrowsNew || [];
    BD.rows.forEach((y, k) => {
      const g1 = gp(), g2 = gp(); const [ox, oy] = endOld(k), [nx, ny] = endNew(k);
      WB.arrow(BD.rx + BD.rw + 12, y, ox, oy, T(aO[k]), 0.4 * d, { w: 5, head: 18, parent: g1 });
      WB.arrow(BD.rx + BD.rw + 12, y, nx, ny, T(aN[k]), 0.4 * d, { w: 5, head: 18, parent: g2, color: o.newColor });
      H.aOld.push(g1); H.aNew.push(g2);
    });
    return H;
  }
  // Route state per row: list of switch times [[t, to], ...] -> fraction 0 (old) .. 1 (new) at t.
  function routeState(sw, t, dur = 0.5) { let v = 0; for (const [t1, to] of sw) v = v + (to - v) * MG.prog(t, t1, dur, 'inOutCubic'); return v; }
  // Apply a route state to the board handles (k: row, s: 0..1, f: board fade).
  function setRoute(H, k, s, f = 1) {
    H.aOld[k].style.opacity = 1 - s; H.aNew[k].style.opacity = s;
    H.oldTxt[k]._op = 1 - s; H.newTxt[k]._op = s;
  }
  // A stream of request tokens. o: { t0, t1, every, kinds: [..], dest(k, t) -> 0 old | 1 new | 2 both, parent, until? }.
  // Returns update(t). Each token: callers -> router (leg 1), then router -> destination (leg 2).
  function stream(o) {
    const toks = []; let i = 0;
    for (let ts = o.t0; ts < o.t1; ts += o.every, i++) {
      const k = o.kinds[i % o.kinds.length];
      toks.push({ ts, k, a: token(o.parent, k), b: token(o.parent, k), c: token(o.parent, k, { color: o.copyColor || mu }) });
    }
    const L1 = 0.55, L2 = 0.75;
    return function (t) {
      for (const q of toks) {
        const p1 = MG.prog(t, q.ts, L1, 'linear');
        place(q.a, BD.ax1 + 10 + (BD.ax2 - BD.ax1 - 30) * p1, BD.ay, t < q.ts ? 0 : Math.min(1, (t - q.ts) / 0.12) * (1 - MG.prog(t, q.ts + L1 - 0.12, 0.12)));
        const t2 = q.ts + L1 + 0.1, dst = o.dest(q.k, t2), y0 = BD.rows[q.k], x0 = BD.rx + BD.rw + 20;
        const go = (g, [ex, ey], vis) => { const p = MG.prog(t, t2, L2, 'inOutSine');
          place(g, x0 + (ex - 16 - x0) * p, y0 + (ey - y0) * p, !vis || t < t2 ? 0 : Math.min(1, (t - t2) / 0.12) * (1 - MG.prog(t, t2 + L2 - 0.12, 0.12))); };
        go(q.b, dst === 1 ? endNew(q.k) : endOld(q.k), dst != null);
        go(q.c, endNew(q.k), dst === 2);
      }
    };
  }

  // ---- record cards (anti-corruption layer): a card with field lines. Returns the label elements.
  // rows: [[text, opts]...] written from y + 20 at pitch; o.G fader group.
  function card(x, y, w, h, rows, t0, o = {}) {
    const G = o.G, d = o.d || 1, pitch = o.pitch || 62, size = o.size || 40;
    WB.rect(x, y, w, h, t0, 0.5 * d, { w: 6, parent: G.g, color: o.color });
    if (o.fill) WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.3 * d, 0.4 * d, 'var(--tint)', { opacity: o.fill, parent: G.g });
    return rows.map(([s, oo = {}], i) => G.text(s, x + 26, y + 18 + i * pitch, oo.t != null ? oo.t : t0 + (0.3 + 0.18 * i) * d, { size, cls: oo.cls, color: oo.color }));
  }


  // ---- the bridge (s01, s02): top view. River down the middle, old bridge below, new bridge above.
  // at: { town, river, old, cars, closed, cross, new, eng, open: [t x3] (lane moves), down (old bridge falls),
  //       clock, trees }; o.d speeds strokes; o.G fader group. Returns update(t).
  const BR = { x0: 520, x1: 1400, old: [560, 760], neu: [250, 450], lanesOld: [593, 660, 727], lanesNew: [283, 350, 417] };
  function bridge(at, o = {}) {
    const G = o.G, d = o.d || 1, T = (v) => (v == null ? Infinity : v);
    const gp = (parent) => { const g = WB.group(); (parent || G.g).appendChild(g); return g; };
    const R = gp(), O = gp(), N = gp(), CARS = gp(), H = { O, N };
    // river
    const le = [], re = [];
    for (let y = 140; y <= 880; y += 37) { le.push([800 + 18 * Math.sin(y / 80), y]); re.push([1120 + 18 * Math.sin(y / 80 + 1.3), y]); }
    const band = el('path', { d: 'M' + [...le, ...re.slice().reverse()].map(([x, y]) => `${x.toFixed(1)} ${y}`).join(' L') + ' Z', fill: 'var(--tint)', stroke: 'none' }, R);
    band.style.opacity = 0; H.band = band;
    WB.path(WB.roughD(le, 1), T(at.river), 0.6 * d, { w: 6, parent: R });
    WB.path(WB.roughD(re, 1), T(at.river) + 0.15 * d, 0.6 * d, { w: 6, parent: R });
    [[880, 180], [1010, 505], [900, 830]].forEach(([x, y], k) => WB.path(`M${x} ${y} q20 -14 40 0 t40 0 t40 0`, T(at.river) + (0.5 + 0.1 * k) * d, 0.3 * d, { w: 4, color: mu, parent: R }));
    // town (left bank): houses
    [[150, 180], [320, 250], [140, 590], [320, 700], [170, 790]].forEach(([x, y], k) => {
      const t0 = T(at.town) + k * 0.15 * d;
      WB.poly([[x - 50, y + 90], [x - 50, y + 30], [x, y - 10], [x + 50, y + 30], [x + 50, y + 90]], t0, 0.4 * d, { w: 6, closed: true, parent: R, amp: 0.8 });
      WB.rect(x - 12, y + 55, 24, 35, t0 + 0.3 * d, 0.15 * d, { w: 4, parent: R });
    });
    // right bank: trees
    [[1600, 190], [1790, 240], [1800, 640]].forEach(([x, y], k) => {
      const t0 = T(at.trees) + k * 0.15 * d;
      WB.circle(x, y, 42, t0, 0.35 * d, { w: 6, parent: R, amp: 3 }); WB.line(x, y + 42, x, y + 100, t0 + 0.3 * d, 0.15 * d, { w: 6, parent: R });
    });
    // old bridge
    const [oy0, oy1] = BR.old;
    WB.line(BR.x0, oy0, BR.x1, oy0, T(at.old), 0.6 * d, { w: 7, parent: O });
    WB.line(BR.x0, oy1, BR.x1, oy1, T(at.old) + 0.1 * d, 0.6 * d, { w: 7, parent: O });
    WB.fill(BR.x0, oy0 + 4, BR.x1 - BR.x0, oy1 - oy0 - 8, T(at.old) + 0.3 * d, 0.5 * d, 'var(--ground)', { opacity: 1, parent: O });
    [627, 693].forEach((y, k) => dashLine(BR.x0 + 20, y, BR.x1 - 20, y, T(at.old) + (0.5 + 0.1 * k) * d, 0.5 * d, { w: 4, color: mu, parent: O, dash: 30, gap: 24 }));
    if (o.labels !== false) H.oldTxt = G.text('old', BR.x1 + 18, 632, T(at.old) + 0.4 * d, { size: 44 });
    // the closed barrier (crossed out: nobody closes it)
    const C = gp(); H.C = C;
    WB.line(BR.x0 + 36, oy0 + 10, BR.x0 + 36, oy1 - 10, T(at.closed), 0.3 * d, { w: 12, parent: C });
    [0, 1, 2, 3].forEach((k) => WB.line(BR.x0 + 24, oy0 + 40 + k * 44, BR.x0 + 48, oy0 + 22 + k * 44, T(at.closed) + 0.3 * d + k * 0.05, 0.1, { w: 5, color: 'var(--ground)', parent: C }));
    if (at.closed != null) H.closedTxt = G.text('closed for a year', 560, 786, T(at.closed) + 0.3 * d, { align: 'center', size: 42 });
    if (at.cross != null) { WB.line(370, 600, 750, 850, T(at.cross), 0.25, { w: 9, parent: C }); WB.line(750, 600, 370, 850, T(at.cross) + 0.2, 0.25, { w: 9, parent: C }); }
    // new bridge
    const [ny0, ny1] = BR.neu;
    WB.line(BR.x0, ny0, BR.x1, ny0, T(at.new), 0.6 * d, { w: 7, parent: N });
    WB.line(BR.x0, ny1, BR.x1, ny1, T(at.new) + 0.15 * d, 0.6 * d, { w: 7, parent: N });
    WB.fill(BR.x0, ny0 + 4, BR.x1 - BR.x0, ny1 - ny0 - 8, T(at.new) + 0.4 * d, 0.5 * d, 'var(--ground)', { opacity: 1, parent: N });
    [317, 383].forEach((y, k) => dashLine(BR.x0 + 20, y, BR.x1 - 20, y, T(at.new) + (0.6 + 0.1 * k) * d, 0.5 * d, { w: 4, color: mu, parent: N, dash: 30, gap: 24 }));
    if (o.labels !== false) H.newTxt = G.text('new', BR.x1 + 18, 320, T(at.new) + 0.5 * d, { size: 44 });
    // lane barriers on the new bridge (removed as each lane opens) and the open-lane tint
    const op = at.open || [];
    H.bars = BR.lanesNew.map((y, k) => { const g = gp(N);
      WB.line(BR.x0 + 30, y - 26, BR.x0 + 30, y + 26, T(at.new) + (0.8 + 0.1 * k) * d, 0.2 * d, { w: 9, parent: g });
      WB.line(BR.x0 + 14, y - 18, BR.x0 + 46, y + 18, T(at.new) + (0.9 + 0.1 * k) * d, 0.15 * d, { w: 5, parent: g });
      WB.line(BR.x0 + 46, y - 18, BR.x0 + 14, y + 18, T(at.new) + (0.95 + 0.1 * k) * d, 0.15 * d, { w: 5, parent: g }); return g; });
    const LT = gp(N); H.laneTint = BR.lanesNew.map((y, k) => glow(BR.x0 + 60, y - 28, BR.x1 - BR.x0 - 80, 56, LT, 6));
    // engineer with a hard hat
    if (at.eng != null) {
      const ex = 1620, ef = 540, s = 0.9, top = ef - 180 * s;
      DRAW.person(ex, ef, at.eng, { s, w: 6, parent: R });
      WB.path(`M${ex - 30} ${top + 18} A30 26 0 0 1 ${ex + 30} ${top + 18} L${ex + 38} ${top + 18}`, at.eng + 0.5 * d, 0.3 * d, { w: 6, parent: R });
    }
    // cars
    const cars = [];
    if (at.cars != null) for (let k = 0; k < 3; k++) for (let ts = at.cars - 2.4 + k * 0.55; ts < (o.T || 60); ts += 1.65) {
      const g = el('g', {}, CARS);
      el('rect', { x: -32, y: -17, width: 64, height: 34, rx: 9, fill: 'var(--ground)', stroke: 'var(--ink)', 'stroke-width': 5 }, g);
      el('line', { x1: 10, y1: -11, x2: 10, y2: 11, stroke: 'var(--ink)', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
      g.style.opacity = 0; cars.push({ g, k, ts, neu: ts >= T(op[k]) - 0.6 });
    }
    H.update = function (t) {
      band.style.opacity = 0.22 * MG.prog(t, T(at.river) + 0.3 * d, 0.5 * d);
      const dn = MG.prog(t, T(at.down), 1.2, 'inOutCubic');
      O.setAttribute('transform', `translate(0 ${(60 * dn).toFixed(1)}) rotate(${(4 * dn).toFixed(2)} 960 660)`); O.style.opacity = 1 - dn;
      if (H.oldTxt) H.oldTxt.style.opacity = 1 - dn;
      C.style.opacity = 1 - MG.prog(t, T(at.cross) + 0.9, 0.5);
      if (H.closedTxt) H.closedTxt.style.opacity = C.style.opacity;
      H.bars.forEach((g, k) => (g.style.opacity = 1 - MG.prog(t, T(op[k]) - 0.3, 0.4)));
      H.laneTint.forEach((e, k) => (e.style.opacity = 0.3 * MG.prog(t, T(op[k]) - 0.2, 0.5)));
      for (const c of cars) {
        const p = (t - c.ts) / 3.4, x = BR.x0 - 10 + p * (BR.x1 - BR.x0 + 20), y = c.neu ? BR.lanesNew[c.k] : BR.lanesOld[c.k];
        const vis = MG.prog(t, at.cars + c.k * 0.3, 0.3) * (c.neu ? 1 : 1 - dn);
        place(c.g, x, y, p < 0 || p > 1 ? 0 : vis * Math.min(1, p * 12, (1 - p) * 12));
      }
    };
    return H;
  }

  window.SC = { bridge, BR, fader, shift, dashLine, dashArrow, dashRect, glow, place, track, fly, bubble, warn, coin, again, lock, magnifier, book, power,
    QS, QX, strip, shape, token, BD, endNew, endOld, slotNew, slotOld, board, routeState, setRoute, stream, card, el, mu, P };
})();
