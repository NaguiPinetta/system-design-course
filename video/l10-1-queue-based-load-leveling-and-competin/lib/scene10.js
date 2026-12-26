// Project-only drawings for Lesson 10.1 (not a kit file). Load after scene.js.
// Visual threads:
// - the valley (s01-s02, small again in s05): mountains, rain, a river, a dam and the lake behind it, a town;
// - the five-question strip at the top of every pattern scene (s07-s17), the current question tinted;
// - the board: sender on the left, queue in the middle, workers, a receiver box with a "limit" tag on the right.
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const el = (tag, at, parent) => { const e = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); (parent || WB.group()).appendChild(e); return e; };

  // ---- the five questions every pattern gets (s04 draws them big; later scenes keep this strip on top)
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
      hi = WB.fill(QX(active) - 125, 60, 250, 64, o.hiAt == null ? t0 + 0.3 : o.hiAt, 0.4, 'var(--tint)', { opacity: 0.3, parent: g });
      WB.line(QX(active) - 100, 122, QX(active) + 100, 122, (o.hiAt == null ? t0 + 0.3 : o.hiAt) + 0.2, 0.3, { w: 5, parent: g });
    }
    WB.seed(o.seed || 7);
    return { g, els, hi };
  }

  // ---- the valley (s01, s02). at: { mount, river, dam, lake, town } start times; storms: [[on, off], ...];
  // dry: [on, off]; lakeAt: [start, dur] of the lake filling; flowAt: when the steady flow marks start.
  // o.d speeds strokes up (a cut redraw). Returns { update(t), parts }.
  const DAMX = 880, X0 = 560, X1 = 1860;
  const cy = (x) => 640 + 40 * Math.sin((x - 520) / 260);
  function valley(at, o = {}) {
    const d = o.d || 1, T = (k) => (at[k] == null ? Infinity : at[k]);
    WB.seed(901);
    const root = WB.group(), els = [];
    // river: tinted band + two edges rebuilt every frame (fixed wobble, so nothing jitters)
    const RG = el('g', {}, root);
    const band = el('path', { fill: 'var(--tint)', stroke: 'none' }, RG); band.style.opacity = 0.28;
    const eTop = el('path', { fill: 'none', stroke: 'var(--ink)', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, RG);
    const eBot = el('path', { fill: 'none', stroke: 'var(--ink)', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, RG);
    const N = 68, xs = [...Array(N + 1)].map((_, k) => X0 + (X1 - X0) * k / N), wob = xs.map((_, k) => [Math.sin(k * 2.7) * 2.2, Math.cos(k * 1.9) * 2.2]);
    // flow marks (steady river below the dam)
    const FG = el('g', {}, root);
    const marks = [...Array(7)].map(() => el('line', { stroke: mu, 'stroke-width': 5, 'stroke-linecap': 'round' }, FG));
    // rain
    const RN = el('g', {}, root), R = MG.rng(77);
    const drops = [...Array(28)].map(() => ({ x: 150 + R() * 520, ph: R() * 290, e: el('line', { stroke: mu, 'stroke-width': 4, 'stroke-linecap': 'round' }, RN) }));
    // mountains
    const mg = (e = {}) => P({ parent: root, w: 7 }, e);
    WB.poly([[60, 480], [220, 260], [320, 360], [470, 190], [660, 480]], T('mount'), 0.9 * d, mg({ amp: 2 }));
    // a stream from the mountains down to where the river starts
    WB.path(WB.roughD([[330, 400], [380, 450], [430, 500], [500, 560], [566, 604]], 1), T('river') - 0.3 * d, 0.4 * d, mg({ w: 5 }));
    // clouds (fade with the storms)
    const CL = el('g', {}, root);
    DRAW.cloud(260, 128, T('cloud'), { r: 1.7, w: 6, parent: CL });
    DRAW.cloud(560, 112, T('cloud') + 0.2, { r: 1.3, w: 6, parent: CL });
    // sun (dry weeks)
    const SN = el('g', {}, root);
    WB.circle(1220, 190, 48, T('sun'), 0.4, { w: 6, parent: SN });
    [...Array(8)].forEach((_, k) => { const a = k * Math.PI / 4; WB.line(1220 + 66 * Math.cos(a), 190 + 66 * Math.sin(a), 1220 + 96 * Math.cos(a), 190 + 96 * Math.sin(a), T('sun') + 0.3 + k * 0.04, 0.12, { w: 5, parent: SN }); });
    // dam (accent) across the river, opaque so the lake ends at it
    const DG = el('g', {}, root);
    const damPts = [[DAMX - 16, cy(DAMX) - 150], [DAMX + 16, cy(DAMX) - 150], [DAMX + 36, cy(DAMX) + 150], [DAMX - 36, cy(DAMX) + 150]];
    const damFill = el('path', { d: 'M' + damPts.map((p) => p.join(' ')).join(' L') + ' Z', fill: 'var(--ground)' }, DG);
    WB.poly(damPts, T('dam'), 0.6 * d, { w: 8, closed: true, amp: 1, color: 'var(--accent)', parent: DG });
    [0, 1, 2].forEach((k) => WB.line(DAMX - 14 - k * 6, cy(DAMX) - 90 + k * 80, DAMX + 14 + k * 6, cy(DAMX) - 90 + k * 80, T('dam') + 0.5 * d + k * 0.08, 0.15, { w: 4, color: 'var(--accent)', parent: DG }));
    // town: three houses
    const TG = el('g', {}, root);
    [[1540, 520, 90], [1660, 520, 110], [1790, 520, 90]].forEach(([x, y, w], k) => { const t = T('town') + k * 0.22 * d;
      WB.rect(x - w / 2, y - 80, w, 80, t, 0.3 * d, { w: 6, parent: TG });
      WB.poly([[x - w / 2 - 10, y - 80], [x, y - 80 - w * 0.5], [x + w / 2 + 10, y - 80]], t + 0.2 * d, 0.25 * d, { w: 6, amp: 0.8, parent: TG });
      WB.rect(x - 12, y - 40, 24, 40, t + 0.4 * d, 0.15, { w: 4, parent: TG }); });
    els.push(WB.text('town', 1660, 320, T('town') + 0.3 * d, { align: 'center', size: 44 }));
    WB.seed(o.seed || 7);
    const storms = o.storms || [], dry = o.dry || [Infinity, Infinity], lakeAt = o.lakeAt || [Infinity, 1], flowAt = o.flowAt == null ? Infinity : o.flowAt;
    const pulse = (t, on, off) => MG.prog(t, on, 0.8, 'inOutCubic') * (1 - MG.prog(t, off, 0.8, 'inOutCubic'));
    function update(t) {
      const flood = storms.length && storms[0][2] !== false ? pulse(t, storms[0][0] + 0.6, storms[0][1]) : 0;
      const dr = pulse(t, dry[0], dry[1]), lk = MG.prog(t, lakeAt[0], lakeAt[1], 'inOutCubic'), dam = T('dam') <= t;
      const hw = (x) => { let h = 26 + 44 * flood - 15 * dr;
        if (x < DAMX && lk > 0) h += 100 * lk * Math.sin(Math.PI / 2 * Math.max(0, (x - X0) / (DAMX - X0)));
        return h; };
      const top = xs.map((x, k) => [x + wob[k][0], cy(x) - hw(x) + wob[k][1]]), bot = xs.map((x, k) => [x - wob[k][1], cy(x) + hw(x) + wob[k][0]]);
      const pd = (pts) => 'M' + pts.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join(' L');
      eTop.setAttribute('d', pd(top)); eBot.setAttribute('d', pd(bot));
      band.setAttribute('d', pd(top) + ' L' + bot.slice().reverse().map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join(' L') + ' Z');
      const rv = MG.prog(t, T('river'), 1.3 * d, 'inOutCubic');
      RG.style.clipPath = `inset(0 ${(100 - 100 * rv).toFixed(2)}% 0 0)`;
      // rain
      let rain = 0; storms.forEach(([on, off]) => (rain = Math.max(rain, pulse(t, on, off))));
      RN.style.opacity = rain; CL.style.opacity = Math.max(rain, o.cloudKeep ? MG.prog(t, T('cloud'), 0.4) * o.cloudKeep : 0);
      drops.forEach((q) => { const y = 180 + ((t * 520 + q.ph) % 290); q.e.setAttribute('x1', q.x); q.e.setAttribute('x2', q.x - 6); q.e.setAttribute('y1', y.toFixed(1)); q.e.setAttribute('y2', (y + 26).toFixed(1)); });
      SN.style.opacity = dr;
      DG.style.opacity = 1; damFill.style.opacity = dam ? 1 : 0;
      // steady flow marks below the dam
      const fo = MG.prog(t, flowAt, 0.6);
      marks.forEach((m, k) => { const x = DAMX + 70 + ((t * 110 + k * 140) % 980), y = cy(x);
        m.setAttribute('x1', (x - 22).toFixed(1)); m.setAttribute('x2', (x + 22).toFixed(1)); m.setAttribute('y1', y.toFixed(1)); m.setAttribute('y2', y.toFixed(1));
        m.style.opacity = fo * Math.min(1, (x - DAMX - 70) / 80, (X1 - x) / 80); });
    }
    return { update, root, els, cy, DAMX };
  }

  // ---- small pictures
  // An hourglass (slow).
  function hourglass(cx, cy0, s, t0, o = {}) {
    WB.poly([[cx - 34 * s, cy0 - 50 * s], [cx + 34 * s, cy0 - 50 * s], [cx - 34 * s, cy0 + 50 * s], [cx + 34 * s, cy0 + 50 * s], [cx - 34 * s, cy0 - 50 * s]], t0, 0.6, P(o, { amp: 0.8 }));
    WB.line(cx - 14 * s, cy0 + 42 * s, cx + 14 * s, cy0 + 42 * s, t0 + 0.6, 0.15, P(o, { w: 7 }));
  }
  // A "limit" sign hanging on a box: a small plate with a word. Returns the label element.
  function limitTag(cx, y, label, t0, o = {}) {
    const w = o.tw || Math.max(150, label.length * 21 + 40);
    WB.rect(cx - w / 2, y, w, 60, t0, 0.35, P(o, { w: 5, color: o.color }));
    if (o.hang !== false) { WB.line(cx - w / 4, y + 60, cx - w / 4, y + 80, t0 + 0.3, 0.1, P(o, { w: 4 })); WB.line(cx + w / 4, y + 60, cx + w / 4, y + 80, t0 + 0.32, 0.1, P(o, { w: 4 })); }
    return WB.text(label, cx, y + 6, t0 + 0.2, { align: 'center', size: o.size || 38, color: o.color, dur: o.dur });
  }
  // Magnifier: returns a group the scene moves with SC.place (lens centre at 0,0).
  function magnifier(t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.circle(0, 0, o.r || 60, t0, 0.4, { w: 7, parent: g });
    WB.line((o.r || 60) * 0.72, (o.r || 60) * 0.72, (o.r || 60) * 1.6, (o.r || 60) * 1.6, t0 + 0.35, 0.2, { w: 11, parent: g });
    return g;
  }
  // A stack of identical boxes (the "x4" sign of competing consumers): n offset rects, back to front.
  function stack(x, y, w, h, n, t0, o = {}) {
    const g = o.parent;
    for (let k = n - 1; k >= 0; k--) {
      const xx = x + k * 18, yy = y - k * 18;
      const f = el('rect', { x: xx, y: yy, width: w, height: h, fill: 'var(--ground)' }, g || WB.group());
      f.style.opacity = 0; (o.fills || []).push([f, t0 + (n - 1 - k) * 0.15]);
      WB.rect(xx, yy, w, h, t0 + (n - 1 - k) * 0.15, 0.35, P(o));
    }
  }
  // A small worker: a server box with one slot and a light. (x, y) top-left.
  function worker(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o));
    WB.line(x + w * 0.18, y + h * 0.5, x + w * 0.58, y + h * 0.5, t0 + 0.3, 0.15, P(o, { w: 4 }));
    WB.circle(x + w * 0.78, y + h * 0.5, 6, t0 + 0.38, 0.12, P(o, { w: 4 }));
  }
  // A coin with a "$".
  const coin = (cx, cy0, r, t0, o = {}) => SC.coin(cx, cy0, r, t0, o);

  window.S10 = { strip, QS, QX, valley, hourglass, limitTag, magnifier, stack, worker, coin, el, mu, P };
})();
// Flight of a token group g from (x1,y1) to (x2,y2) starting at ts over dur, with an arc height h (negative = up).
// Before ts: hidden (or shown at the start when o.pre); after: held at the end (op), or faded if o.fadeAt.
(function () {
  function fly(g, t, ts, x1, y1, x2, y2, dur, h = -60, o = {}) {
    if (t < ts) { SC.place(g, x1, y1, o.pre ? 1 : 0); return; }
    const p = MG.prog(t, ts, dur, o.ease || 'inOutCubic');
    const x = x1 + (x2 - x1) * p, y = y1 + (y2 - y1) * p + h * Math.sin(Math.PI * p);
    let op = Math.min(1, (t - ts) / 0.12 + (o.pre ? 1 : 0));
    if (o.fadeAt != null) op *= 1 - MG.prog(t, o.fadeAt, o.fadeDur || 0.3);
    SC.place(g, x, y, op);
  }
  window.S10.fly = fly;
})();
// A small padlock (from Lesson 0.3's L3.lock): body top-left at (x - 30s, y).
window.S10.lock = function (x, y, s, t0, o = {}) {
  WB.rect(x - 30 * s, y, 60 * s, 46 * s, t0, 0.3, { w: 6, ...o });
  WB.path(`M${x - 18 * s} ${y} L${x - 18 * s} ${y - 16 * s} A${18 * s} ${18 * s} 0 0 1 ${x + 18 * s} ${y - 16 * s} L${x + 18 * s} ${y}`, t0 + 0.25, 0.3, { w: 6, ...o });
};
// A question token: a small circle with "?" (SVG, so SC.place can move it). Hidden until placed.
window.S10.qtoken = function (parent, o = {}) {
  const NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g'), r = o.r || 26;
  const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', r); c.setAttribute('fill', 'var(--ground)'); c.setAttribute('stroke', o.color || 'var(--ink)'); c.setAttribute('stroke-width', 5); g.appendChild(c);
  const tx = document.createElementNS(NS, 'text'); tx.setAttribute('x', 0); tx.setAttribute('y', r * 0.5); tx.setAttribute('text-anchor', 'middle'); tx.setAttribute('font-size', r * 1.5); tx.setAttribute('font-weight', 700);
  tx.setAttribute('fill', o.color || 'var(--ink)'); tx.style.fontFamily = 'var(--hand)'; tx.textContent = '?'; g.appendChild(tx);
  g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
};
