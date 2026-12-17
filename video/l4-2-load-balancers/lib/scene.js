// Project-only drawings for Lesson 4.2 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the bank (one window, then five, the greeter at the door: s01-s02); the load-balancer board
// (people on the left, the load balancer in the middle, four copies stacked on the right, request dots flowing:
// s03, s05-s08, s11-s14); the strip of three jobs at the top (s04-s07); the course pipeline strip (lib/strip.js,
// s15-s17). Generic helpers copied from Lesson 3.4 (fader, dashes, glow, dot, bubble, clipboard, bolt).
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
  function glow(x, y, w, h, parent, rx = 8, color = 'var(--tint)') {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: color }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  function bolt(cx, cy, s, t0, o = {}) {
    WB.poly([[cx + 14 * s, cy - 70 * s], [cx - 20 * s, cy - 4 * s], [cx + 16 * s, cy + 4 * s], [cx - 14 * s, cy + 70 * s]], t0, 0.35, P(o, { w: o.w || 8, amp: 0.6 }));
  }
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  // A heart (health), centre (cx, cy), size s (1 = 80 px wide).
  function heart(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    return WB.path(`M${k(0, 26)} C${k(-40, -2)} ${k(-34, -34)} ${k(-14, -30)} C${k(-6, -28)} ${k(0, -20)} ${k(0, -14)} C${k(0, -20)} ${k(6, -28)} ${k(14, -30)} C${k(34, -34)} ${k(40, -2)} ${k(0, 26)}`,
      t0, o.dur || 0.4, P(o, { w: o.w || 5 }));
  }
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.35, 0.1, P(o)); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t0 + 0.45, 0.15, P(o, { w: 5 }));
  }
  // A small moving token: a dot the scene places. Returns the circle.
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  // A speech bubble with a tail at the lower left (o.right puts the tail at the lower right).
  function bubble(x, y, w, h, t0, o = {}) {
    const pts = o.right ? [[x, y], [x + w, y], [x + w, y + h], [x + w - 40, y + h], [x + w - 30, y + h + 40], [x + w - 70, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 40], [x + 40, y + h], [x, y + h]];
    WB.poly(pts, t0, o.dur || 0.6, P(o, { closed: true, amp: 1.2 }));
  }
  // A clipboard list: board, clip, n rows (box + line). Returns the row centre ys.
  function clipboard(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: 6 }));
    WB.rect(x + w / 2 - 40, y - 16, 80, 34, t0 + 0.4, 0.25, P(o, { w: 5 }));
    const ys = [];
    for (let k = 0; k < n; k++) { const yy = y + 50 + k * ((h - 80) / Math.max(1, n - 1)); ys.push(yy);
      WB.line(x + 30, yy, x + w - 30, yy, t0 + 0.55 + k * 0.1, 0.2, P(o, { w: 4, color: mu })); }
    return ys;
  }
  // A small server (copy). o.sw, o.sh size.
  function srv(x, y, t0, o = {}) { DRAW.server(x, y, o.sw || 240, o.sh || 120, t0, P(o)); }
  // A load balancer: box with the label inside and a small fan (one in, three out) under the label.
  function lb(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    const cx = x + w / 2, fy = y + h - 34;
    WB.line(cx - 60, fy, cx - 10, fy, t0 + 0.4, 0.15, P(o, { w: 4 }));
    [-16, 0, 16].forEach((dy, k) => WB.arrow(cx - 10, fy, cx + 50, fy + dy, t0 + 0.5 + k * 0.06, 0.15, P(o, { w: 4, head: 10 })));
    if (o.label === false) return null;
    return WB.text(o.label || 'load balancer', cx, y + 14, t0 + 0.3, { align: 'center', size: o.size || 40 });
  }
  // An eye (watching), a pin (an address), a fork (spreading): the three jobs.
  function eye(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 56 * s} ${cy} Q${cx} ${cy - 50 * s} ${cx + 56 * s} ${cy} Q${cx} ${cy + 50 * s} ${cx - 56 * s} ${cy}`, t0, 0.5, P(o));
    WB.circle(cx, cy, 16 * s, t0 + 0.4, 0.25, P(o));
  }
  function pin(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx} ${cy + 50 * s} C${cx - 20 * s} ${cy + 20 * s} ${cx - 40 * s} ${cy} ${cx - 40 * s} ${cy - 18 * s} A${40 * s} ${40 * s} 0 0 1 ${cx + 40 * s} ${cy - 18 * s} C${cx + 40 * s} ${cy} ${cx + 20 * s} ${cy + 20 * s} ${cx} ${cy + 50 * s}`, t0, 0.5, P(o));
    WB.circle(cx, cy - 18 * s, 13 * s, t0 + 0.4, 0.2, P(o, { w: 5 }));
  }
  function fork(cx, cy, s, t0, o = {}) {
    WB.line(cx - 56 * s, cy, cx - 10 * s, cy, t0, 0.2, P(o));
    [-34, 0, 34].forEach((dy, k) => WB.arrow(cx - 10 * s, cy, cx + 50 * s, cy + dy * s, t0 + 0.2 + k * 0.08, 0.2, P(o, { w: 5, head: 14 })));
  }
  function jobIcon(k, cx, cy, s, t0, o = {}) { [fork, eye, pin][k](cx, cy, s, t0, o); }
  // The strip of three job icons at the top (s05-s07), the current one tinted. Returns the tint element.
  const JOBX = [800, 960, 1120];
  function jobStrip(cur, t0, o = {}) {
    WB.seed(990);
    JOBX.forEach((x, k) => jobIcon(k, x, 96, 0.8, t0 + k * 0.1, { w: 5, color: k === cur ? 'var(--ink)' : mu, parent: o.parent }));
    return glow(JOBX[cur] - 66, 40, 132, 112, o.parent || WB.group());
  }

  // ---- the load-balancer board: people left, load balancer middle, four copies on the right
  const B = { px: [250, 370], pf: 610, lb: { x: 640, y: 440, w: 300, h: 150 }, cx: 1340, cw: 240, ch: 120, cy: [200, 370, 540, 710], ay: 515 };
  B.a0 = B.px[1] + 70; B.lr = B.lb.x + B.lb.w; B.lc = B.lb.x + B.lb.w / 2;
  B.mid = (k) => [B.cx - 6, B.cy[k] + B.ch / 2];
  // at: { people, lb, copies: [t,t,t,t] or t, links: [..] or t, label }. Each part is a fader group (o.F) so the
  // scene can fade or move it. Returns { people, lbG, copy: [G], link: [G], labels }.
  function board(F, at, o = {}) {
    const R = { copy: [], link: [] };
    const arr = (v) => (Array.isArray(v) ? v : [0, 1, 2, 3].map((k) => (v == null ? null : v + k * 0.15)));
    WB.seed(o.seed || 421);
    if (at.people != null) { const G = (R.people = F.group());
      person(B.px[0], B.pf, at.people, G.o({ s: 0.9 })); person(B.px[1], B.pf, at.people + 0.2, G.o({ s: 0.9 }));
      G.text('people', (B.px[0] + B.px[1]) / 2, 630, at.people + 0.5, { align: 'center', size: 40, color: mu });
      if (!o.noArrow) WB.arrow(B.a0, B.ay, B.lb.x - 10, B.ay, at.people + 0.6, 0.35, G.o({ w: 6, head: 20 })); }
    if (at.lb != null) { const G = (R.lbG = F.group());
      G.k(lb(B.lb.x, B.lb.y, B.lb.w, B.lb.h, at.lb, G.o({ label: o.lbLabel }))); }
    const cs = arr(at.copies), ls = arr(at.links);
    for (let k = 0; k < 4; k++) {
      WB.seed(430 + k);
      const G = F.group(); R.copy.push(G);
      if (cs[k] != null) srv(B.cx, B.cy[k], cs[k], G.o({ w: 6 }));
      const L = F.group(); R.link.push(L);
      if (ls[k] != null) { const [x2, y2] = B.mid(k); WB.arrow(B.lr + 6, B.ay, x2, y2, ls[k], 0.35, L.o({ w: 5, head: 18 })); }
    }
    if (at.label != null) { const G = (R.labelG = F.group()); G.text('copies', B.cx + B.cw / 2, 130, at.label, { align: 'center', size: 42, color: mu }); }
    WB.seed(o.seed2 || 77);
    return R;
  }
  // Request dots: one every `period` s from t0 to t1. route(i, te) -> copy index (or -1: stops at the load
  // balancer; null: no request); fail(i, te, k) -> true: the dot turns orange at the copy and stops there. o.from/o.to override.
  function traffic(parent, o) {
    const from = o.from || [B.a0 + 6, B.ay], via = o.via || [B.lb.x + B.lb.w / 2, B.ay], d1 = o.d1 || 0.5, d2 = o.d2 || 0.6;
    const to = o.to || ((k) => [B.cx - 18, B.cy[k] + B.ch / 2]);
    const reqs = [];
    for (let te = o.t0, i = 0; te < o.t1; te += o.period, i++) reqs.push({ i, te, el: dot(parent, o.r || 12) });
    return {
      render(t) {
        for (const q of reqs) {
          const a = t - q.te, k = o.route(q.i, q.te), bad = o.fail ? o.fail(q.i, q.te, k) : false;
          const el = q.el; let x, y, op = 0, col = 'var(--ink)';
          if (a >= 0 && k != null) {
            if (a < d1) { const f = a / d1; x = from[0] + (via[0] - from[0]) * f; y = from[1] + (via[1] - from[1]) * f; op = 1; }
            else if (k < 0) { x = via[0] - 60; y = via[1]; op = a < d1 + 0.5 ? 1 : 0; col = 'var(--accent)'; }
            else { const [tx, ty] = to(k), f = Math.min(1, (a - d1) / d2), e = f * f * (3 - 2 * f);
              x = via[0] + (tx - via[0]) * e; y = via[1] + (ty - via[1]) * e;
              const end = a - d1 - d2;
              if (bad) { op = end < 0.45 ? 1 : 0; if (end > -0.05) col = 'var(--accent)'; }
              else op = end < 0 ? 1 : Math.max(0, 1 - end / 0.15); }
          }
          if (op > 0) { el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1)); }
          el.setAttribute('fill', col); el.style.opacity = op * (o.opacity ? o.opacity(t) : 1);
        }
      },
    };
  }
  // A load bar (outline) beside something; returns the fill rect to size from the scene (bottom anchored).
  function bar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o, { w: 5 }));
    const r = document.createElementNS(NS, 'rect'); r.setAttribute('x', x + 4); r.setAttribute('width', w - 8);
    r.setAttribute('fill', o.fill || 'var(--tint)'); r.style.opacity = 0.5; (o.parent || WB.group()).appendChild(r);
    return { set(f, col) { const hh = Math.max(0, Math.min(1, f)) * (h - 8); r.setAttribute('y', y + h - 4 - hh); r.setAttribute('height', hh); if (col) r.setAttribute('fill', col); }, el: r };
  }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, glow, person, bolt, warn, heart, stopwatch, dot, bubble, clipboard, srv, lb,
    eye, pin, fork, jobIcon, jobStrip, JOBX, B, board, traffic, bar, mu, P };
})();

// ---- the pipeline board (s15-s17): the course strip (lib/strip.js) plus the outside language model, a cloud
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
      els.push(WB.text('language model', 1700, 760, at.llm + 0.4, { align: 'center', size: 40 }));
      S.parts.llm = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }), k: (el) => (el && els.push(el), el) };
      WB.seed(opt.seed || 9);
    }
    return S;
  };
  SC.PIPE_ALL = [...SC.PIPE, 'llm', 'queue'];
  // Dim every part except `keep` to `lo` (fade f 0..1).
  SC.focus = function (S, keep, f, lo = 0.22) {
    SC.PIPE_ALL.forEach((n) => S.op(n, keep.includes(n) ? 1 : 1 - (1 - lo) * f));
  };
})();
