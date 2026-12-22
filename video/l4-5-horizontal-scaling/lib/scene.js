// Project-only drawings for Lesson 4.5 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the food trucks (s01-s03, back in s11), the server farm (people, load balancer on the left,
// copies in a column: s06, s08-s12), and the course pipeline strip (lib/strip.js) with the model provider cloud
// (s14-s18). Some helpers are copied from Lesson 3.4 (lib/scene.js there).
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
  // Word index of a phrase in a scene's text (for A(phrase, n) on repeated words).
  function idx(key, phrase) {
    const n = (s) => s.toLowerCase().replace(/[^a-z']/g, ''), W = NARR.NARR[key].text.split(/\s+/).map(n), p = phrase.split(/\s+/).map(n);
    for (let i = 0; i <= W.length - p.length; i++) if (p.every((x, j) => W[i + j] === x)) return i;
    throw new Error('phrase not found: ' + phrase);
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
  // A small moving token (a request): a filled dot the scene places. Returns the circle.
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  // A server with a label below. o.size label size.
  function srv(x, y, label, t0, o = {}) {
    const w = o.sw || 170, h = o.sh || 120;
    DRAW.server(x, y, w, h, t0, P(o));
    if (label) return WB.text(label, x + w / 2, y + h + 12, t0 + 0.4, { align: 'center', size: o.size || 40, color: o.lc });
  }
  // A heart, centre (cx, cy), size s (1 = 60 px wide).
  function heart(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    return WB.path(`M${k(0, 26)} C${k(-40, -2)} ${k(-34, -34)} ${k(-14, -30)} C${k(-6, -28)} ${k(0, -20)} ${k(0, -14)} C${k(0, -20)} ${k(6, -28)} ${k(14, -30)} C${k(34, -34)} ${k(40, -2)} ${k(0, 26)}`,
      t0, o.dur || 0.6, P(o, { w: o.w || 6 }));
  }
  // Warning triangle with "!".
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  // A small document (o.fresh tints it).
  function doc(x, y, t0, o = {}) {
    const w = o.dw || 56, h = o.dh || 70;
    if (o.fresh) WB.fill(x + 3, y + 3, w - 14, h - 6, t0 + 0.25, 0.3, 'var(--tint)', { opacity: 0.55, parent: o.parent });
    DRAW.doc(x, y, w, h, t0, { w: o.w || 5, lines: o.lines == null ? 2 : o.lines, parent: o.parent, color: o.color });
  }
  // A speech bubble with a tail at the lower left.
  function bubble(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y], [x + w, y], [x + w, y + h], [x + 0.45 * w, y + h], [x + 0.2 * w, y + h + 0.45 * h], [x + 0.25 * w, y + h], [x, y + h]], t0, o.dur || 0.5, P(o, { closed: true, amp: 0.8 }));
  }
  // A key: ring at (cx, cy), shaft to the right, two teeth. s scales (1 = 120 px long).
  function key(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 20 * s, t0, 0.3, P(o));
    WB.line(cx + 20 * s, cy, cx + 100 * s, cy, t0 + 0.25, 0.2, P(o));
    WB.line(cx + 80 * s, cy, cx + 80 * s, cy + 20 * s, t0 + 0.4, 0.1, P(o)); WB.line(cx + 96 * s, cy, cx + 96 * s, cy + 16 * s, t0 + 0.45, 0.1, P(o));
  }
  // A token: a tag shape (pointed left end, hole). Size w x h at (x, y).
  function tag(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y + h / 2], [x + 26, y], [x + w, y], [x + w, y + h], [x + 26, y + h]], t0, 0.4, P(o, { w: o.w || 5, closed: true, amp: 0.8 }));
    WB.circle(x + 24, y + h / 2, 6, t0 + 0.35, 0.12, P(o, { w: 4 }));
  }
  // A folder (shared storage), centre (cx, cy), s scales (1 = 160 x 110).
  function folder(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => [cx + dx * s, cy + dy * s];
    WB.poly([k(-80, -55), k(-30, -55), k(-16, -38), k(80, -38), k(80, 55), k(-80, 55)], t0, 0.5, P(o, { closed: true, amp: 1 }));
  }
  // A brick wall: rows of bricks inside (x, y, w, h).
  function wall(x, y, w, h, t0, o = {}) {
    const rows = o.rows || 4, bh = h / rows, bw = o.bw || 90;
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    for (let r = 1; r < rows; r++) WB.line(x, y + r * bh, x + w, y + r * bh, t0 + 0.3 + r * 0.08, 0.2, P(o, { w: 4 }));
    for (let r = 0; r < rows; r++) for (let c = (r % 2 ? bw / 2 : bw); c < w - 10; c += bw)
      WB.line(x + c, y + r * bh, x + c, y + (r + 1) * bh, t0 + 0.5 + r * 0.08 + c / w * 0.2, 0.08, P(o, { w: 4 }));
  }
  // A gear: circle, centre ring, eight teeth.
  function gear(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.circle(cx, cy, r * 0.35, t0 + 0.3, 0.2, P(o, { w: 5 }));
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4;
      WB.line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r + 16), cy + Math.sin(a) * (r + 16), t0 + 0.4 + k * 0.03, 0.08, P(o, { w: 9 })); }
  }
  // A stopwatch.
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.35, 0.1, P(o)); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t0 + 0.45, 0.15, P(o, { w: 5 }));
  }

  // ---- the food truck: left x, ground y gy, s scales (1 = 350 x 210). o.cooks draws n cooks in the window.
  function truck(x, gy, s, t0, o = {}) {
    const q = (dx, dy) => [x + dx * s, gy - dy * s], w = o.w || 6, sp = (o.dur || 1) ;
    WB.poly([q(0, 40), q(0, 210), q(250, 210), q(250, 40)], t0, 0.5 * sp, P(o, { w, closed: true, amp: 1 }));
    WB.poly([q(250, 40), q(250, 160), q(310, 160), q(350, 100), q(350, 40), q(250, 40)], t0 + 0.3 * sp, 0.35 * sp, P(o, { w, amp: 0.8 }));
    WB.poly([q(264, 148), q(304, 148), q(332, 106), q(264, 106)], t0 + 0.5 * sp, 0.2 * sp, P(o, { w: Math.max(4, w - 2), closed: true, amp: 0.5 }));
    WB.rect(x + 40 * s, gy - 172 * s, 150 * s, 70 * s, t0 + 0.4 * sp, 0.3 * sp, P(o, { w: Math.max(4, w - 1) }));
    WB.line(x + 26 * s, gy - 182 * s, x + 204 * s, gy - 182 * s, t0 + 0.55 * sp, 0.15 * sp, P(o, { w: w + 2 }));
    [70, 282].forEach((cx, k) => { const c = WB.circle(x + cx * s, gy - 26 * s, 26 * s, t0 + (0.6 + k * 0.08) * sp, 0.2 * sp, P(o, { w }));
      c.setAttribute('fill', 'var(--ground)'); });
    const n = o.cooks || 0;
    for (let k = 0; k < n; k++) { const cx = x + (40 + 150 * (k + 1) / (n + 1)) * s, hy = gy - 138 * s;
      WB.circle(cx, hy, 13 * s, t0 + (o.cookAt || 0) + k * 0.2, 0.2, P(o, { w: 5 }));
      WB.path(`M${cx - 20 * s} ${gy - 103 * s} Q${cx} ${gy - 132 * s} ${cx + 20 * s} ${gy - 103 * s}`, t0 + (o.cookAt || 0) + 0.15 + k * 0.2, 0.15, P(o, { w: 5 })); }
  }
  const TRUCK = { w: 350, h: 210 };

  // ---- the server farm: people on the left, a load balancer, copies in a column.
  const FARM = { px: 150, py: 590, lb: { x: 300, y: 400, w: 290, h: 120 }, cx: 900, cw: 240, ch: 110, ys: [190, 380, 570] };
  function farmPeople(t0, o = {}) {
    person(FARM.px - 30, FARM.py, t0, { s: 0.7, parent: o.parent }); person(FARM.px + 40, FARM.py + 30, t0 + 0.2, { s: 0.7, parent: o.parent });
  }
  function farmLB(t0, o = {}) {
    const L = FARM.lb;
    WB.arrow(FARM.px + 80, L.y + L.h / 2, L.x - 8, L.y + L.h / 2, t0 - 0.2, 0.3, P(o, { w: 5, head: 18 }));
    return DRAW.box(L.x, L.y, L.w, L.h, 'load balancer', t0, P(o, { size: 38, w: 6 }));
  }
  // A copy at row y, with an arrow from the load balancer. Returns the label (if any).
  function farmCopy(y, t0, o = {}) {
    const L = FARM.lb, x = FARM.cx, ch = o.ch || FARM.ch;
    if (o.link !== false) WB.arrow(L.x + L.w + 8, L.y + L.h / 2, x - 10, y + ch / 2, t0 - 0.15, 0.35, P(o, { w: 5, head: 18, parent: o.linkParent || o.parent }));
    DRAW.server(x, y, FARM.cw, ch, t0, P(o, { w: 6 }));
    if (o.label) return WB.text(o.label, x + FARM.cw + 20, y + ch / 2 - 26, t0 + 0.3, { size: o.size || 40, color: o.lc || mu });
  }
  // Position of a request dot travelling from the people to copy at row y, p 0..1.
  function farmPath(y, p, ch = FARM.ch) {
    const L = FARM.lb, cy = L.y + L.h / 2, a = [FARM.px + 90, cy], b = [L.x - 8, cy], b2 = [L.x + L.w + 8, cy], c = [FARM.cx - 10, y + ch / 2];
    if (p < 0.4) { const f = p / 0.4; return [a[0] + (b[0] - a[0]) * f, cy]; }
    if (p < 0.5) return [L.x + L.w / 2, cy];          // inside the load balancer (hidden)
    const f = (p - 0.5) / 0.5; return [b2[0] + (c[0] - b2[0]) * f, b2[1] + (c[1] - b2[1]) * f];
  }

  // Request dots flowing from the people through the load balancer to the copies. active(t) returns the list of
  // copy rows (y) taking work at t; on(t) says whether dots show. Call the returned function in render.
  function flow(n, active, on, o = {}) {
    const ds = [...Array(n)].map(() => dot(o.parent, o.r || 11)), per = o.per || 1.6, ch = o.ch || FARM.ch;
    return (t) => ds.forEach((d, i) => {
      const u = t / per + i / n, c = Math.floor(u), p = u - c, list = active(t - p * per);
      if (!on(t) || !list.length) { d.style.opacity = 0; return; }
      const y = list[(c * n + i) % list.length], [x, yy] = farmPath(y, p, ch);
      d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', yy.toFixed(1)); const L = FARM.lb, inLB = x > L.x - 4 && x < L.x + L.w + 4;
      d.style.opacity = p > 0.93 || inLB ? 0 : 1;
    });
  }
  window.SC = { fader, idx, dashLine, dashRect, glow, dot, person, srv, heart, warn, doc, bubble, key, tag, folder, wall, gear, stopwatch,
    truck, TRUCK, FARM, flow, farmPeople, farmLB, farmCopy, farmPath, mu, P };
})();

// ---- the pipeline board (s14-s18): the course strip (lib/strip.js) plus the outside model provider, a cloud
// below "answer". at: STRIP part times, plus at.llm. Returns the strip object with llm as an extra part.
(function () {
  const SC = window.SC;
  SC.PIPE = ['docLabel', 'qLabel', 'sources', 'collect', 'clean', 'chunk', 'embed', 'index', 'vec', 'retrieve', 'ask', 'answer', 'ret'];
  SC.pipe = function (at, opt = {}) {
    const S = STRIP.make(at, { sub: false, ...opt });
    if (at.llm != null) {
      WB.seed(777); const g = WB.group(), els = [];
      DRAW.cloud(1700, 700, at.llm, { r: 1.7, w: 6, parent: g });
      WB.arrow(1590, 528, 1660, 636, at.llm + 0.3, 0.3, { w: 5, head: 16, parent: g });
      els.push(WB.text('model provider', 1700, 760, at.llm + 0.4, { align: 'center', size: 40 }));
      S.parts.llm = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }), k: (el) => (el && els.push(el), el) };
      WB.seed(opt.seed || 9);
    }
    return S;
  };
  SC.PIPE_ALL = [...SC.PIPE, 'llm'];
  // Dim every part except `keep` to `lo` (fade f 0..1).
  SC.focus = function (S, keep, f, lo = 0.22) {
    SC.PIPE_ALL.forEach((n) => S.op(n, keep.includes(n) ? 1 : 1 - (1 - lo) * f));
  };
})();

// ---- the two-trucks board (s02-s03): left a bigger truck with a grill and two cooks, right four small trucks
// side by side. at: { div, hl, big, grill, cooks, hr, first, more: [t, t, t], side }.
(function () {
  const SC = window.SC, mu = 'var(--muted)';
  SC.TB = { gy: 600, bx: 110, bs: 1.5, xs: [1010, 1220, 1430, 1640], ss: 0.5 };
  SC.trucksBoard = function (at, o = {}) {
    const B = SC.TB, sp = o.fast ? 0.5 : 1;
    WB.seed(201);
    SC.dashLine(960, 120, 960, 860, at.div, 0.6 * sp, { w: 4, color: mu });
    WB.text('bigger', 480, 70, at.hl, { align: 'center', size: 64, dur: o.fast ? 0.3 : undefined });
    WB.line(370, 156, 590, 156, at.hl + 0.4 * sp, 0.3 * sp, { w: 5, color: mu });
    WB.line(80, B.gy, 880, B.gy, at.big - 0.2, 0.4 * sp, { w: 5, color: mu });
    SC.truck(B.bx, B.gy, B.bs, at.big, { w: 7, dur: sp, cooks: 2, cookAt: at.cooks - at.big });
    // the grill: a chimney with smoke
    const cx = B.bx + 120 * B.bs, top = B.gy - 210 * B.bs;
    WB.rect(cx - 16, top - 60, 32, 60, at.grill, 0.3 * sp, { w: 6 });
    [0, 1, 2].forEach((k) => WB.path(`M${cx - 6 + k * 4} ${top - 70 - k * 34} q 18 -12 0 -24 q -18 -12 4 -26`, at.grill + (0.2 + k * 0.12) * sp, 0.25 * sp, { w: 5, color: mu }));
    WB.text('grill', cx + 50, top - 120, at.grill + 0.2 * sp, { size: 42, color: mu });
    WB.text('more', 1420, 70, at.hr, { align: 'center', size: 64, dur: o.fast ? 0.3 : undefined });
    WB.line(1330, 156, 1510, 156, at.hr + 0.4 * sp, 0.3 * sp, { w: 5, color: mu });
    WB.line(1000, B.gy, 1840, B.gy, at.first - 0.2, 0.4 * sp, { w: 5, color: mu });
    B.xs.forEach((x, k) => SC.truck(x, B.gy, B.ss, k ? at.more[k - 1] : at.first, { w: 5, dur: 0.6 * sp }));
    // side by side: a brace under the row (its own group, so s03 can fade it)
    const brace = WB.group();
    WB.path(`M1010 ${B.gy + 30} q 0 20 20 20 L1395 ${B.gy + 50} q 30 0 30 20 q 0 -20 30 -20 L1795 ${B.gy + 50} q 20 0 20 -20`, at.side, 0.6 * sp, { w: 5, color: mu, parent: brace });
    WB.seed(o.seed || 9);
    return { brace };
  };
})();

// ---- a growing server (scaling up): each stage is drawn bigger, sharing the bottom centre (cx, by); the
// previous stage fades out as the next one is drawn. stages: [[w, h, t0], ...]. F: a SC.fader().
(function () {
  window.SC.grow = function (cx, by, stages, F, o = {}) {
    stages.forEach(([w, h, t0], k) => {
      const next = stages[k + 1], G = F.group(next ? next[2] + 0.3 : (o.tOut != null ? o.tOut : Infinity), 0, 0.4);
      DRAW.server(cx - w / 2, by - h, w, h, t0, G.o({ w: o.w || 7 }));
    });
    const [w, h] = stages[stages.length - 1];
    return { x: cx - w / 2, y: by - h, w, h };
  };
  // A processor chip: square with pins on each side.
  window.SC.chip = function (cx, cy, s, t0, o = {}) {
    const r = 50 * s, P = (e = {}) => ({ w: 6, ...o, ...e });
    WB.rect(cx - r, cy - r, 2 * r, 2 * r, t0, 0.4, P());
    WB.rect(cx - r * 0.45, cy - r * 0.45, r * 0.9, r * 0.9, t0 + 0.3, 0.25, P({ w: 4 }));
    [-0.5, 0, 0.5].forEach((f, k) => {
      WB.line(cx + f * r, cy - r, cx + f * r, cy - r - 18, t0 + 0.4 + k * 0.04, 0.08, P({ w: 4 }));
      WB.line(cx + f * r, cy + r, cx + f * r, cy + r + 18, t0 + 0.45 + k * 0.04, 0.08, P({ w: 4 }));
      WB.line(cx - r, cy + f * r, cx - r - 18, cy + f * r, t0 + 0.5 + k * 0.04, 0.08, P({ w: 4 }));
      WB.line(cx + r, cy + f * r, cx + r + 18, cy + f * r, t0 + 0.55 + k * 0.04, 0.08, P({ w: 4 })); });
  };
  // A memory stick: long board with small chips and a row of contacts.
  window.SC.ram = function (cx, cy, s, t0, o = {}) {
    const w = 220 * s, h = 70 * s, P = (e = {}) => ({ w: 6, ...o, ...e });
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.4, P());
    [0, 1, 2, 3].forEach((k) => WB.rect(cx - w / 2 + 18 * s + k * 50 * s, cy - h / 2 + 12 * s, 34 * s, 28 * s, t0 + 0.3 + k * 0.06, 0.15, P({ w: 4 })));
    for (let k = 0; k < 9; k++) WB.line(cx - w / 2 + 20 * s + k * 22 * s, cy + h / 2 - 4, cx - w / 2 + 20 * s + k * 22 * s, cy + h / 2 + 12, t0 + 0.5 + k * 0.02, 0.06, P({ w: 3 }));
  };
  // A stop sign: octagon with an optional word inside.
  window.SC.stop = function (cx, cy, r, t0, o = {}) {
    const pts = [...Array(8)].map((_, k) => { const a = Math.PI / 8 + (k * Math.PI) / 4; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    WB.poly(pts, t0, 0.5, { w: 7, closed: true, amp: 0.8, ...o });
  };
})();

// ---- the farm with three copies, drawn at the given times (s09-s12). at: { people, lb, copies: [t, t, t] }.
(function () {
  const SC = window.SC;
  SC.farm3 = function (at, o = {}) {
    WB.seed(o.seed0 || 301);
    SC.farmPeople(at.people, o);
    SC.farmLB(at.lb, o);
    SC.FARM.ys.forEach((y, k) => SC.farmCopy(y, at.copies[k], o));
    WB.seed(o.seed || 9);
  };
  // A small die (any rule): square with five pips.
  SC.die = function (cx, cy, r, t0, o = {}) {
    WB.rect(cx - r, cy - r, 2 * r, 2 * r, t0, 0.35, { w: 6, ...o });
    [[-0.5, -0.5], [0.5, -0.5], [0, 0], [-0.5, 0.5], [0.5, 0.5]].forEach(([a, b], k) => WB.circle(cx + a * r, cy + b * r, 4, t0 + 0.3 + k * 0.05, 0.08, { w: 6, ...o }));
  };
})();
