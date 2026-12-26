// Project-only drawings for Lesson 3.4 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the clinic (receptionist at the front desk, the second person, the back office: s01-s05),
// the server board (an active server on the left, a standby on the right, traffic from the left: s06-s19),
// the three standby columns hot / warm / cold (s10-s12) and the course pipeline strip (lib/strip.js, s20-s25).
// Some helpers are copied from Lessons 0.3 and 3.2.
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
  // Move (and optionally scale about a point) an SVG group and its HTML labels together.
  function shift(G, dx, dy) {
    G.g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
    G.els.forEach((el) => (el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`));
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
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  // A heart (the heartbeat), centre (cx, cy), size s (1 = 60 px wide).
  function heart(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    return WB.path(`M${k(0, 26)} C${k(-40, -2)} ${k(-34, -34)} ${k(-14, -30)} C${k(-6, -28)} ${k(0, -20)} ${k(0, -14)} C${k(0, -20)} ${k(6, -28)} ${k(14, -30)} C${k(34, -34)} ${k(40, -2)} ${k(0, 26)}`,
      t0, o.dur || 0.4, P(o, { w: o.w || 5 }));
  }
  // A filled heart element (no stroke) the scene positions and fades: returns the <path>.
  function heartShape(parent) {
    const el = document.createElementNS(NS, 'path');
    el.setAttribute('d', 'M0 26 C-40 -2 -34 -34 -14 -30 C-6 -28 0 -20 0 -14 C0 -20 6 -28 14 -30 C34 -34 40 -2 0 26 Z');
    el.setAttribute('fill', 'var(--accent)'); el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  // A heartbeat trace (flat, blip, flat) from x1 to x2 along y.
  function pulse(x1, y, x2, t0, dur, o = {}) {
    const m = (x1 + x2) / 2;
    return WB.poly([[x1, y], [m - 50, y], [m - 30, y - 12], [m - 14, y + 30], [m + 6, y - 60], [m + 24, y + 18], [m + 40, y], [x2, y]], t0, dur, P(o, { amp: 0.6 }));
  }
  // Lightning bolt and the broken link (from Lesson 3.2).
  function bolt(cx, cy, s, t0, o = {}) {
    WB.poly([[cx + 14 * s, cy - 70 * s], [cx - 20 * s, cy - 4 * s], [cx + 16 * s, cy + 4 * s], [cx - 14 * s, cy + 70 * s]], t0, 0.35, P(o, { w: o.w || 8, amp: 0.6 }));
  }
  // A gap in a horizontal line at y between a and b (ground-coloured rect + jagged ends). Returns the rect (scene shows it).
  function cut(a, b, y, t0, o = {}) {
    const gap = document.createElementNS(NS, 'rect');
    Object.entries({ x: a, y: y - 14, width: b - a, height: 28, fill: 'var(--ground)' }).forEach(([k, v]) => gap.setAttribute(k, v));
    (o.parent || WB.group()).appendChild(gap); gap.style.opacity = 0;
    WB.poly([[a - 4, y - 16], [a + 8, y - 4], [a - 2, y + 6], [a + 6, y + 16]], t0, 0.15, P(o, { w: 5, amp: 0.3 }));
    WB.poly([[b + 4, y - 16], [b - 8, y - 4], [b + 2, y + 6], [b - 6, y + 16]], t0 + 0.05, 0.15, P(o, { w: 5, amp: 0.3 }));
    return { el: gap, at: t0, render: (t) => (gap.style.opacity = t >= t0 ? 1 : 0) };
  }
  // A crown (in charge), base centre (cx, y), width w.
  function crown(cx, y, w, t0, o = {}) {
    const h = w * 0.6;
    WB.poly([[cx - w / 2, y], [cx - w / 2, y - h], [cx - w / 4, y - h * 0.45], [cx, y - h], [cx + w / 4, y - h * 0.45], [cx + w / 2, y - h], [cx + w / 2, y]], t0, 0.5, P(o, { closed: true, amp: 0.8 }));
  }
  // A phone: body and handset.
  function phone(cx, cy, t0, o = {}) {
    WB.rect(cx - 50, cy - 10, 100, 50, t0, 0.35, P(o));
    WB.path(`M${cx - 56} ${cy - 18} Q${cx} ${cy - 50} ${cx + 56} ${cy - 18}`, t0 + 0.3, 0.3, P(o, { w: (o.w || 6) + 3 }));
    WB.circle(cx, cy + 15, 10, t0 + 0.5, 0.15, P(o, { w: 4 }));
  }
  // Ring marks next to a phone (it rings).
  function rings(cx, cy, t0, o = {}) {
    [[-1, 0], [1, 0]].forEach(([s], i) => [0, 1].forEach((k) =>
      WB.path(`M${cx + s * (70 + k * 22)} ${cy - 40 - k * 6} Q${cx + s * (84 + k * 26)} ${cy - 10} ${cx + s * (70 + k * 22)} ${cy + 20 + k * 6}`, t0 + i * 0.1 + k * 0.12, 0.2, P(o, { w: 5 }))));
  }
  // An open appointment book: two pages with lines; o.lines.
  function book(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y + 10], [x + w / 2, y], [x + w, y + 10], [x + w, y + h], [x + w / 2, y + h - 10], [x, y + h]], t0, 0.5, P(o, { closed: true, amp: 1 }));
    WB.line(x + w / 2, y, x + w / 2, y + h - 10, t0 + 0.4, 0.2, P(o, { w: 4 }));
    const n = o.lines == null ? 3 : o.lines;
    for (let k = 0; k < n; k++) { const yy = y + 30 + k * (h - 50) / Math.max(1, n);
      WB.line(x + 14, yy, x + w / 2 - 14, yy, t0 + 0.5 + k * 0.08, 0.15, P(o, { w: 3, color: mu }));
      WB.line(x + w / 2 + 14, yy, x + w - 14, yy, t0 + 0.55 + k * 0.08, 0.15, P(o, { w: 3, color: mu })); }
  }
  // A desk: top and two legs. Top surface at y.
  function desk(x, y, w, t0, o = {}) {
    WB.line(x, y, x + w, y, t0, 0.4, P(o, { w: 7 }));
    WB.line(x + 30, y, x + 30, y + 110, t0 + 0.3, 0.2, P(o)); WB.line(x + w - 30, y, x + w - 30, y + 110, t0 + 0.35, 0.2, P(o));
  }
  // A server with a label below. o.size label size.
  function srv(x, y, label, t0, o = {}) {
    const w = o.sw || 170, h = o.sh || 120;
    DRAW.server(x, y, w, h, t0, P(o));
    if (label) return WB.text(label, x + w / 2, y + h + 12, t0 + 0.4, { align: 'center', size: o.size || 40, color: o.lc });
  }
  // A router: a circle with four short arrows out (a hub). Returns nothing.
  function router(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy], k) => {
      const a = [cx + dx * r * 0.25, cy + dy * r * 0.25], b = [cx + dx * r * 0.7, cy + dy * r * 0.7];
      WB.arrow(a[0], a[1], b[0], b[1], t0 + 0.35 + k * 0.08, 0.15, P(o, { w: 4, head: 10 })); });
  }
  // Flame (hot), half-filled drop (warm) and snowflake (cold).
  function flame(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx} ${cy - 60 * s} C${cx + 30 * s} ${cy - 20 * s} ${cx + 46 * s} ${cy + 6 * s} ${cx + 36 * s} ${cy + 30 * s} C${cx + 26 * s} ${cy + 56 * s} ${cx - 26 * s} ${cy + 56 * s} ${cx - 36 * s} ${cy + 30 * s} C${cx - 46 * s} ${cy + 6 * s} ${cx - 24 * s} ${cy - 10 * s} ${cx - 14 * s} ${cy - 34 * s} C${cx - 6 * s} ${cy - 14 * s} ${cx + 4 * s} ${cy - 30 * s} ${cx} ${cy - 60 * s}`,
      t0, 0.6, P(o));
    WB.path(`M${cx} ${cy + 44 * s} C${cx - 20 * s} ${cy + 40 * s} ${cx - 18 * s} ${cy + 16 * s} ${cx - 4 * s} ${cy + 2 * s} C${cx + 4 * s} ${cy + 20 * s} ${cx + 20 * s} ${cy + 30 * s} ${cx} ${cy + 44 * s}`, t0 + 0.5, 0.3, P(o, { w: 4 }));
  }
  function snow(cx, cy, s, t0, o = {}) {
    [0, 60, 120].forEach((a, k) => { const r = (a * Math.PI) / 180, dx = Math.cos(r) * 50 * s, dy = Math.sin(r) * 50 * s;
      WB.line(cx - dx, cy - dy, cx + dx, cy + dy, t0 + k * 0.12, 0.2, P(o)); });
    [0, 60, 120, 180, 240, 300].forEach((a, k) => { const r = (a * Math.PI) / 180, ex = cx + Math.cos(r) * 34 * s, ey = cy + Math.sin(r) * 34 * s;
      const r1 = r + 0.75, r2 = r - 0.75;
      WB.poly([[ex + Math.cos(r1) * 14 * s, ey + Math.sin(r1) * 14 * s], [ex, ey], [ex + Math.cos(r2) * 14 * s, ey + Math.sin(r2) * 14 * s]], t0 + 0.4 + k * 0.05, 0.12, P(o, { w: 4, amp: 0.3 })); });
  }
  function warm(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 30 * s, t0, 0.4, P(o));
    [0, 1, 2, 3, 4, 5, 6, 7].forEach((k) => { const r = (k * Math.PI) / 4;
      WB.line(cx + Math.cos(r) * 44 * s, cy + Math.sin(r) * 44 * s, cx + Math.cos(r) * 58 * s, cy + Math.sin(r) * 58 * s, t0 + 0.3 + k * 0.04, 0.1, P(o, { w: 5 })); });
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
  // A small moving token (a request or a change): a tinted dot the scene places. Returns the circle.
  function dot(parent, r = 14) {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', 'var(--ink)');
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  // A speech bubble with a tail at the lower left.
  function bubble(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 40], [x + 40, y + h], [x, y + h]], t0, o.dur || 0.6, P(o, { closed: true, amp: 1.2 }));
  }
  // A clipboard checklist (the risk list): board, clip, n lines.
  function clipboard(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: 7 }));
    WB.rect(x + w / 2 - 50, y - 18, 100, 40, t0 + 0.4, 0.25, P(o));
    for (let k = 0; k < n; k++) { const yy = y + 80 + k * ((h - 110) / Math.max(1, n - 1));
      WB.rect(x + 34, yy - 18, 34, 34, t0 + 0.55 + k * 0.1, 0.2, P(o, { w: 4 }));
      WB.line(x + 90, yy, x + w - 40, yy, t0 + 0.6 + k * 0.1, 0.2, P(o, { w: 4, color: mu })); }
  }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, glow, person, heart, heartShape, pulse, bolt, cut, crown, phone, rings, book, desk,
    srv, router, flame, snow, warm, warn, doc, dot, bubble, clipboard, mu, P };
})();

// ---- the standby board (s10-s12): a strip of three icons at the top (hot, warm, cold) with the current one
// marked, the active server on the left, the standby on the right, a copy line between them.
// kind: 0 hot, 1 warm, 2 cold. at: { strip, active, standby } start times. Returns { hi, pointer } to animate.
(function () {
  const mu = 'var(--muted)';
  window.SC.STB = { ax: 300, ay: 360, sx: 1360, sy: 360, w: 260, h: 180, ly: 450, icons: [760, 960, 1160] };
  window.SC.standbyBoard = function (kind, at, o = {}) {
    const B = window.SC.STB, G = o.parent;
    const t0 = at.strip;
    WB.seed(901);
    window.SC.flame(B.icons[0], 96, 0.55, t0, { w: 5, parent: G, color: kind === 0 ? 'var(--ink)' : mu });
    window.SC.warm(B.icons[1], 96, 0.6, t0 + 0.15, { w: 5, parent: G, color: kind === 1 ? 'var(--ink)' : mu });
    window.SC.snow(B.icons[2], 96, 0.75, t0 + 0.3, { w: 5, parent: G, color: kind === 2 ? 'var(--ink)' : mu });
    const hi = window.SC.glow(B.icons[kind] - 60, 40, 120, 112, G || WB.group());
    WB.seed(902 + kind);
    window.SC.srv(B.ax, B.ay, null, at.active, { sw: B.w, sh: B.h, w: 7, parent: G });
    const la = WB.text('active', B.ax + B.w / 2, B.ay + B.h + 12, at.active + 0.3, { align: 'center', size: 46 });
    WB.seed(950);
    return { hi, labels: [la] };
  };
})();

// ---- the four risks (s15-s19): one icon each, drawn at (cx, cy) with scale s.
// 0 lost changes (a document crossed), 1 time to switch (a clock), 2 split brain (two crowns), 3 the failover
// itself fails (a switch arrow, crossed).
(function () {
  const SC = window.SC, mu = 'var(--muted)';
  SC.riskIcon = function (k, cx, cy, s, t0, o = {}) {
    const q = (e = {}) => ({ w: o.w || 5, parent: o.parent, color: o.color, ...e });
    if (k === 0) { DRAW.doc(cx - 30 * s, cy - 38 * s, 60 * s, 76 * s, t0, q({ lines: 2 }));
      DRAW.cross(cx + 30 * s, cy + 30 * s, 16 * s, t0 + 0.5, q({ w: (o.w || 5) + 1 })); }
    if (k === 1) { WB.circle(cx, cy, 40 * s, t0, 0.4, q()); WB.line(cx, cy, cx, cy - 26 * s, t0 + 0.3, 0.15, q());
      WB.line(cx, cy, cx + 18 * s, cy + 6 * s, t0 + 0.4, 0.15, q()); }
    if (k === 2) { SC.crown(cx - 28 * s, cy + 16 * s, 42 * s, t0, q()); SC.crown(cx + 28 * s, cy + 16 * s, 42 * s, t0 + 0.2, q()); }
    if (k === 3) { WB.path(`M${cx - 40 * s} ${cy + 20 * s} Q${cx} ${cy - 50 * s} ${cx + 40 * s} ${cy + 10 * s}`, t0, 0.4, q());
      WB.poly([[cx + 22 * s, cy + 6 * s], [cx + 40 * s, cy + 10 * s], [cx + 44 * s, cy - 8 * s]], t0 + 0.35, 0.15, q({ amp: 0.3 }));
      DRAW.cross(cx, cy + 26 * s, 14 * s, t0 + 0.5, q({ w: (o.w || 5) + 1 })); }
  };
  // The strip of four risk icons at the top of s16-s19, with the current one tinted. Returns the tint element.
  SC.RISKX = [780, 900, 1020, 1140];
  SC.riskStrip = function (cur, t0, o = {}) {
    WB.seed(990);
    SC.RISKX.forEach((x, k) => SC.riskIcon(k, x, 90, 0.75, t0 + k * 0.1, { w: 4, color: k === cur ? 'var(--ink)' : mu, parent: o.parent }));
    return SC.glow(SC.RISKX[cur] - 54, 34, 108, 112, o.parent || WB.group());
  };
})();

// ---- the pipeline board (s20-s24): the course strip (lib/strip.js) plus the outside language model, a cloud
// below "answer". at: STRIP part times, plus at.llm. Returns the strip object with llm as an extra part.
(function () {
  const SC = window.SC;
  SC.PIPE = ['sources', 'collect', 'clean', 'chunk', 'embed', 'index', 'vec', 'retrieve', 'ask', 'answer', 'ret', 'meta'];
  SC.pipe = function (at, opt = {}) {
    const S = STRIP.make(at, { sub: false, ...opt });
    if (at.llm != null) {
      WB.seed(777); const g = WB.group(), els = [];
      DRAW.cloud(1700, 700, at.llm, { r: 1.7, w: 6, parent: g });
      WB.arrow(1590, 528, 1660, 636, at.llm + 0.3, 0.3, { w: 5, head: 16, parent: g });
      els.push(WB.text('language model', 1700, 760, at.llm + 0.4, { align: 'center', size: 40 }));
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
