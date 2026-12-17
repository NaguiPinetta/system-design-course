// Project-only drawings for Lesson 4.4 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the bank (greeter at the entrance, four windows: s01-s02), the balancer board (load balancer on
// the left, copies on the right, requests as moving tokens: s03-s13, s19-s20), the rule strip (four small icons at
// the top right: round robin, weighted, least connections, hashing) and the envelope (layer 4 / layer 7: s15-s18).
// fader / glow / dash helpers are copied from Lesson 3.4.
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
  // A tinted rect the scene fades itself (opacity starts at 0).
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  function dot(parent, r = 14, fill = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', fill);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  // A head and shoulders (a cashier behind a window), head centre (cx, cy).
  function bust(cx, cy, t0, o = {}) {
    WB.circle(cx, cy, 22, t0, 0.3, P(o));
    WB.path(`M${cx - 40} ${cy + 64} Q${cx} ${cy + 14} ${cx + 40} ${cy + 64}`, t0 + 0.25, 0.25, P(o));
  }
  function bubble(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 40], [x + 40, y + h], [x, y + h]], t0, o.dur || 0.6, P(o, { closed: true, amp: 1.2 }));
  }
  // A thought cloud of small bumps above a point (memory of a copy): an ellipse outline.
  function memory(cx, cy, rx, ry, t0, o = {}) { WB.circle(cx, cy, rx, t0, 0.5, P(o, { ry, amp: 1.5, turns: 1.02 })); }
  // A cookie: round, with chips.
  function cookie(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o, { amp: 2 }));
    [[-0.4, -0.3], [0.35, -0.2], [-0.1, 0.35], [0.3, 0.4]].forEach(([dx, dy], k) => WB.circle(cx + dx * r, cy + dy * r, Math.max(4, r * 0.1), t0 + 0.3 + k * 0.06, 0.12, P(o, { w: 5 })));
  }
  // An envelope (closed): body and flap. o.open draws the flap up instead.
  function envelope(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    if (o.open) WB.poly([[x, y], [x + w / 2, y - h * 0.55], [x + w, y]], t0 + 0.4, 0.35, P(o, { amp: 0.8 }));
    else WB.poly([[x, y], [x + w / 2, y + h * 0.55], [x + w, y]], t0 + 0.4, 0.35, P(o, { amp: 0.8 }));
  }
  // A padlock, body top at y.
  function lock(cx, y, t0, o = {}, s = 1) { const a = 24 * s, b = 38 * s, h = 50 * s;
    WB.path(`M${cx - a} ${y} L${cx - a} ${y - 14 * s} A${a} ${a} 0 0 1 ${cx + a} ${y - 14 * s} L${cx + a} ${y}`, t0, 0.35, P(o));
    WB.rect(cx - b, y, 2 * b, h, t0 + 0.25, 0.35, P(o)); WB.circle(cx, y + h * 0.45, 6 * s, t0 + 0.55, 0.15, P(o, { w: 4 })); }
  function lens(cx, cy, r, t0, o = {}) { WB.circle(cx, cy, r, t0, 0.4, P(o, { w: o.w || 7 })); WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.5, cy + r * 1.5, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 2 })); }
  // A heart (health check), centre (cx, cy), s 1 = 60 px wide.
  function heart(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    return WB.path(`M${k(0, 26)} C${k(-40, -2)} ${k(-34, -34)} ${k(-14, -30)} C${k(-6, -28)} ${k(0, -20)} ${k(0, -14)} C${k(0, -20)} ${k(6, -28)} ${k(14, -30)} C${k(34, -34)} ${k(40, -2)} ${k(0, 26)}`,
      t0, o.dur || 0.4, P(o, { w: o.w || 5 }));
  }
  function pulse(x1, y, x2, t0, dur, o = {}) {
    const m = (x1 + x2) / 2;
    return WB.poly([[x1, y], [m - 50, y], [m - 30, y - 12], [m - 14, y + 30], [m + 6, y - 60], [m + 24, y + 18], [m + 40, y], [x2, y]], t0, dur, P(o, { amp: 0.6 }));
  }
  // zZ marks (idle) at (x, y): returns the text elements.
  function zz(x, y, t0, o = {}) { return [WB.text('z', x, y, t0, { size: 40, dur: 0.12, color: mu }), WB.text('z', x + 30, y - 44, t0 + 0.25, { size: 52, dur: 0.12, color: mu })]; }

  // ---- the rule strip (top right): 0 round robin, 1 weighted, 2 least connections, 3 hashing.
  const RX = [1390, 1530, 1670, 1810], RY = 100;
  function ruleIcon(k, cx, cy, s, t0, o = {}) {
    const q = (e = {}) => ({ w: o.w || 5, parent: o.parent, color: o.color, ...e });
    if (k === 0) { // a circular arrow
      const pts = [...Array(15)].map((_, i) => { const a = -Math.PI / 2 + 0.3 + i * (Math.PI * 1.65) / 14; return [cx + 34 * s * Math.cos(a), cy + 34 * s * Math.sin(a)]; });
      WB.path(WB.roughD(pts, 0.6), t0, 0.45, q());
      const [ex, ey] = pts[pts.length - 1];
      WB.poly([[ex - 14 * s, ey - 2 * s], [ex, ey], [ex + 2 * s, ey + 14 * s]], t0 + 0.4, 0.12, q({ amp: 0.3 }));
    }
    if (k === 1) { WB.rect(cx - 40 * s, cy - 36 * s, 44 * s, 72 * s, t0, 0.35, q()); WB.rect(cx + 14 * s, cy - 2 * s, 26 * s, 38 * s, t0 + 0.25, 0.3, q()); }
    if (k === 2) { [[-30, 56], [0, 22], [30, 44]].forEach(([dx, h], i) => WB.line(cx + dx * s, cy + 36 * s, cx + dx * s, cy + (36 - h) * s, t0 + i * 0.12, 0.2, q({ w: (o.w || 5) + 5 }))); }
    if (k === 3) { [-12, 12].forEach((d, i) => { WB.line(cx + d * s + 6 * s, cy - 36 * s, cx + d * s - 6 * s, cy + 36 * s, t0 + i * 0.1, 0.18, q());
      WB.line(cx - 34 * s, cy + d * s, cx + 34 * s, cy + d * s, t0 + 0.2 + i * 0.1, 0.18, q()); }); }
  }
  // cur: the rule this scene is about (or -1). Returns the tint element.
  function ruleStrip(cur, t0, o = {}) {
    const g = o.parent || WB.group();
    RX.forEach((x, k) => { WB.seed(990 + k); ruleIcon(k, x, RY, 0.85, t0 + k * 0.1, { w: 5, color: k === cur ? 'var(--ink)' : mu, parent: g }); });
    WB.seed(o.seed || 5);
    return cur >= 0 ? glow(RX[cur] - 58, RY - 56, 116, 112, g) : null;
  }

  // ---- the balancer board. Default layout: load balancer left, four copies right.
  const BOARD = { lb: { x: 330, y: 410, w: 200, h: 120 }, cx: 1260, cw: 230, ch: 100, cys: [250, 410, 570, 730], knee: 1000, inX: 110 };
  // Draws the board. at: { lb, copies, lines } start times (copies may be an array). o.label false hides the
  // "load balancer" label; o.copies overrides copy rects [{x, y, w, h}]. Returns { lb, copies, lbLabel, path(c) }.
  function board(at, o = {}) {
    const B = { ...BOARD, ...(o.layout || {}) }, g = o.parent;
    const L = B.lb, ly = L.y + L.h / 2;
    const copies = o.copies || B.cys.map((cy) => ({ x: B.cx, y: cy - B.ch / 2, w: B.cw, h: B.ch }));
    const out = { lb: L, copies, els: [], glows: [] };
    if (at.lb != null) {
      WB.rect(L.x, L.y, L.w, L.h, at.lb, 0.45, { w: 7, parent: g });
      // a fork inside the box: one line in, three out
      WB.line(L.x + 40, ly, L.x + 100, ly, at.lb + 0.3, 0.15, { w: 5, parent: g });
      [-30, 0, 30].forEach((d, i) => WB.line(L.x + 100, ly, L.x + 160, ly + d, at.lb + 0.4 + i * 0.06, 0.15, { w: 5, parent: g }));
      if (o.label !== false) out.lbLabel = WB.text(o.lbText || 'load balancer', L.x + L.w / 2, L.y + L.h + 14, at.lb + 0.3, { align: 'center', size: 40 });
      if (o.incoming !== false) WB.arrow(B.inX, ly, L.x - 10, ly, at.lb - 0.2, 0.35, { w: 5, head: 18, parent: g, color: mu });
    }
    copies.forEach((c, i) => {
      const t0 = Array.isArray(at.copies) ? at.copies[i] : at.copies + i * 0.15;
      if (t0 == null) return;
      out.glows.push(glow(c.x + 4, c.y + 4, c.w - 8, c.h - 8, g || WB.group()));
      WB.rect(c.x, c.y, c.w, c.h, t0, 0.4, { w: 6, parent: g });
      const yc = c.y + c.h / 2, lt = at.lines != null ? (Array.isArray(at.lines) ? at.lines[i] : at.lines + i * 0.12) : t0 - 0.1;
      if (lt != null && o.lines !== false) WB.poly([[L.x + L.w + 8, ly], [B.knee, yc], [c.x - 8, yc]], lt, 0.4, { w: 4, color: mu, parent: g, amp: 0.8 });
    });
    out.path = (i) => { const c = copies[i], yc = c.y + c.h / 2; return { a: [L.x + L.w + 8, ly], k: [B.knee, yc], front: c.x - 24, yc, cx: c.x + c.w / 2 }; };
    out.inX = B.inX; out.ly = ly;
    return out;
  }

  // ---- the request flow: a small deterministic queue simulation drawn as tokens.
  // reqs: [{ t (dispatch time at the balancer), cost (seconds of work), heavy?, copy? }]
  // mode: 'rr' | 'lc' | 'fixed' (req.copy) | function(req, state) -> copy index.
  // o.fail: { copyIndex: true } copies that fail requests at once (no queue, tokens bounce). o.travel, o.gap (slot spacing).
  function flow(bd, reqs, mode, o = {}) {
    const n = bd.copies.length, travel = o.travel || 0.55, gap = o.gap || 46, g = o.parent || WB.group();
    const free = Array(n).fill(-1e9); let rr = o.rrStart || 0;
    const list = reqs.map((r) => ({ ...r })).sort((a, b) => a.t - b.t);
    const inProg = (c, t) => list.filter((q) => q.copy === c && q.done && q.arrive <= t && t < q.end).length;
    for (const q of list) {
      let c;
      if (mode === 'fixed') c = q.copy;
      else if (mode === 'rr') { c = rr % n; rr++; }
      else if (mode === 'lc') { let best = 1e9; for (let k = 0; k < n; k++) { const v = inProg(k, q.t) + (o.bias ? o.bias[k] || 0 : 0); if (v < best) { best = v; c = k; } } }
      else c = mode(q, { inProg, n });
      q.copy = c; q.arrive = q.t + travel;
      if (o.fail && (typeof o.fail === 'function' ? o.fail(c, q.t) : o.fail[c])) { q.start = q.arrive; q.end = q.arrive + 0.15; q.failed = true; }
      else { q.start = Math.max(q.arrive, free[c]); q.end = q.start + q.cost; free[c] = q.end; }
      q.done = true;
    }
    // slot at arrival = number on the same copy that arrived earlier and still wait
    list.forEach((q) => { q.slot0 = list.filter((j) => j !== q && j.copy === q.copy && j.arrive < q.arrive && j.start > q.arrive).length;
      q.el = dot(g, q.heavy ? 22 : 13, q.heavy ? 'var(--ink)' : o.light || 'var(--muted)'); });
    const slotX = (q, s) => bd.path(q.copy).front - s * gap;
    function render(t) {
      for (const q of list) {
        const p = bd.path(q.copy), el = q.el; let x, y, op = 1;
        if (t < q.t - (o.inDur || 0.5)) { el.style.opacity = 0; continue; }
        if (t < q.t) { if (o.incoming === false) { el.style.opacity = 0; continue; }
          const f = MG.prog(t, q.t - (o.inDur || 0.5), o.inDur || 0.5, 'linear'); x = bd.inX + (p.a[0] - 30 - bd.inX) * f; y = bd.ly; }
        else if (t < q.arrive) {
          const f = MG.prog(t, q.t, travel, 'inOutSine'), ex = slotX(q, q.slot0);
          const L1 = Math.hypot(p.k[0] - p.a[0], p.k[1] - p.a[1]), L2 = Math.abs(ex - p.k[0]), d = f * (L1 + L2);
          if (d < L1) { x = p.a[0] + (p.k[0] - p.a[0]) * d / L1; y = p.a[1] + (p.k[1] - p.a[1]) * d / L1; }
          else { x = p.k[0] + Math.sign(ex - p.k[0]) * (d - L1); y = p.yc; }
        } else if (t < q.start) {
          let s = 0; for (const j of list) if (j !== q && j.copy === q.copy && j.arrive < q.arrive && j.start > q.arrive) s += 1 - MG.prog(t, j.start, 0.25);
          x = slotX(q, s); y = p.yc;
        } else if (t < q.end) {
          const f = MG.prog(t, q.start, q.failed ? 0.12 : 0.25); x = slotX(q, 0) + (p.cx - slotX(q, 0)) * f; y = p.yc;
        } else {
          const f = MG.prog(t, q.end, 0.3); x = p.cx + (q.failed ? -60 : 60) * f; y = p.yc - (q.failed ? 40 * f : 0); op = 1 - f;
          if (f >= 1) { el.style.opacity = 0; continue; }
        }
        el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1)); el.style.opacity = op;
      }
    }
    // busy(c, t): 1 while copy c is working; waiting(c, t): queue length; sent(c, t): dispatched so far
    const busy = (c, t) => list.some((q) => q.copy === c && !q.failed && q.start <= t && t < q.end) ? 1 : 0;
    const waiting = (c, t) => list.filter((q) => q.copy === c && q.arrive <= t && t < q.start).length;
    const sent = (c, t) => list.filter((q) => q.copy === c && q.t <= t).length;
    return { list, render, busy, waiting, sent, inProg };
  }
  // A regular stream of requests from t0 to t1, every dt; heavy(k) marks the heavy ones.
  function stream(t0, t1, dt, cost, heavy, hcost) {
    const out = []; for (let k = 0, t = t0; t < t1; k++, t += dt) { const h = heavy ? heavy(k) : false; out.push({ t, cost: h ? hcost : cost, heavy: h }); } return out;
  }

  // ---- the bank (s01-s02): pediment over four windows on the right, the greeter by the door, customers waiting.
  const BANK = { wx: [1190, 1360, 1530, 1700], wy: 420, ww: 140, wh: 160, counter: 620, gx: 700, feet: 850 };
  function bank(at, o = {}) {
    const g = o.parent, B = BANK, q = (e = {}) => ({ w: 6, parent: g, ...e });
    const els = [];
    const tb = at.bank;
    WB.poly([[1100, 390], [1460, 280], [1820, 390]], tb, 0.6, q({ closed: true, amp: 1 }));
    els.push(WB.text('bank', 1460, 322, tb + 0.4, { align: 'center', size: 44 }));
    B.wx.forEach((x, i) => { WB.rect(x - B.ww / 2, B.wy, B.ww, B.wh, tb + 0.3 + i * 0.12, 0.35, q());
      bust(x, B.wy + 64, tb + 0.5 + i * 0.12, q({ w: 5 })); });
    WB.line(1100, B.counter, 1820, B.counter, tb + 0.6, 0.4, q({ w: 7 }));
    // door + greeter
    WB.poly([[540, B.feet], [540, 580], [630, 580], [630, B.feet]], at.greeter - 0.2, 0.4, q({ w: 5, color: mu }));
    person(B.gx, B.feet, at.greeter, { s: 0.95, w: 6, parent: g });
    // customers waiting outside
    if (at.customers != null) [180, 300, 420].forEach((x, i) => person(x, B.feet, at.customers + i * 0.2, { s: 0.75, w: 5, parent: g, color: mu }));
    return { els };
  }

  window.SC = { fader, dashLine, dashArrow, glow, dot, person, bust, bubble, memory, cookie, envelope, lock, lens, heart, pulse, zz,
    ruleIcon, ruleStrip, RX, RY, BOARD, board, flow, stream, BANK, bank, mu, P };
})();

// ---- motion marks: a light tint (0.3) over the thing the voice names, so the picture keeps
// moving through the pauses. list: [[phrase, wordIndex or null, x, y, w, h], ...].
(function () {
  const HL = [];
  window.SC.marks = function (A, list, o = {}) {
    const g = WB.group(); g.parentNode.insertBefore(g, g.parentNode.firstChild);
    list.forEach(([p, i, x, y, w, h]) => { const t0 = (i == null ? A(p) : A(p, i)) - 0.15;
      const el = WB.fill(x, y, w, h, t0, 0.15, 'var(--tint)', { opacity: o.opacity || 0.3, parent: g, rx: 10 }); HL.push({ el, t0, op: o.opacity || 0.3, hold: o.hold || 0.9 }); });
  };
  // call in render (mk.py adds it next to MARK.marks): fades each mark out after its hold, and before the scene ends
  window.SC.marksRender = function (t, T) { for (const m of HL) { const end = Math.min(m.t0 + 0.3 + m.hold, T - 0.9);
    m.el.style.opacity = m.op * (1 - MG.prog(t, end, 0.4, 'inOutCubic')); } };
})();
