// Project-only drawings for Lesson 5.6 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the sorted notebook (s01-s04), the wide-column table (s04-s08, s15), the pin-and-string wall
// map (s09-s11, s13, s16-s17) and the course pipeline strip (lib/strip.js, s14). Generic helpers copied from
// Lesson 4.5 (lib/scene.js there).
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

  // ---- Lesson 5.6 drawings
  // A spiral notebook: cover rect with rings on the left edge and a few page lines.
  function notebook(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    const n = Math.max(3, Math.round(h / 60));
    for (let k = 0; k < n; k++) WB.circle(x, y + (k + 0.5) * h / n, 11, t0 + 0.35 + k * 0.04, 0.12, P(o, { w: 5 }));
    const L = o.lines == null ? 4 : o.lines;
    for (let k = 0; k < L; k++) WB.line(x + 40, y + h * (0.3 + k * 0.14), x + w - 30, y + h * (0.3 + k * 0.14), t0 + 0.6 + k * 0.08, 0.2, P(o, { w: 4, color: mu }));
  }
  // A page with a title (one or two lines: [a, b]) and n text lines. Returns the label elements.
  function page(x, y, w, h, title, n, t0, o = {}) {
    const els = [], size = o.size || 38, T = [].concat(title);
    WB.rect(x, y, w, h, t0, 0.45, P(o, { w: o.w || 6 }));
    T.forEach((s, k) => els.push(WB.text(s, x + w / 2, y + 14 + k * size * 1.12, t0 + 0.25 + k * 0.2, { align: 'center', size, color: o.tc })));
    const ty = y + 24 + T.length * size * 1.15;
    WB.line(x + 18, ty, x + w - 18, ty, t0 + 0.45, 0.2, P(o, { w: 5 }));
    const la = o.linesAt != null ? o.linesAt : t0 + 0.6;
    for (let k = 0; k < n; k++) WB.line(x + 22, ty + 34 + k * 32, x + w - (k % 3 === 2 ? 70 : 26), ty + 34 + k * 32, la + k * 0.07, 0.15, P(o, { w: 4, color: mu }));
    return els;
  }
  // A wide-column row: key box (kw wide) with the key, then n cells (cw wide) each with a short value line.
  function wrow(x, y, key, n, t0, o = {}) {
    const kw = o.kw || 280, cw = o.cw || 110, h = o.h || 74, els = [], cd = o.cellsAt != null ? o.cellsAt : t0 + 0.4;
    WB.rect(x, y, kw, h, t0, 0.35, P(o, { w: o.w || 5 }));
    if (key) els.push(WB.text(key, x + kw / 2, y + h / 2 - (o.size || 38) * 0.62, t0 + 0.2, { align: 'center', size: o.size || 38 }));
    for (let k = 0; k < n; k++) { const cx = x + kw + 10 + k * (cw + 10);
      WB.rect(cx, y, cw, h, cd + k * 0.12, 0.25, P(o, { w: o.w || 5 }));
      WB.line(cx + 20, y + h / 2, cx + cw - 22 - (k % 2) * 18, y + h / 2, cd + 0.15 + k * 0.12, 0.12, P(o, { w: 4, color: mu })); }
    return els;
  }
  // A small grid icon (a table): cols x rows cells.
  function grid(x, y, cols, rows, cw, rh, t0, o = {}) {
    WB.rect(x, y, cols * cw, rows * rh, t0, 0.4, P(o));
    for (let r = 1; r < rows; r++) WB.line(x, y + r * rh, x + cols * cw, y + r * rh, t0 + 0.3 + r * 0.05, 0.15, P(o, { w: 4 }));
    for (let c = 1; c < cols; c++) WB.line(x + c * cw, y, x + c * cw, y + rows * rh, t0 + 0.4 + c * 0.05, 0.15, P(o, { w: 4 }));
  }
  // A pin on the wall map: kind 'person' | 'team' | 'doc', centred on (cx, cy) (icon about 110 x 120); a pin head
  // on top. Returns nothing; label separately.
  function pin(kind, cx, cy, t0, o = {}) {
    const s = o.s || 1, pp = P(o, { w: o.w || 6 });
    if (kind === 'person') DRAW.person(cx, cy + 58 * s, t0, { ...pp, s: 0.6 * s });
    else if (kind === 'team') {
      [-34, 0, 34].forEach((dx, k) => { const hx = cx + dx * s, hy = cy - 14 * s + (k === 1 ? -10 : 0) * s;
        WB.circle(hx, hy, 15 * s, t0 + k * 0.12, 0.2, pp);
        WB.path(`M${hx - 24 * s} ${hy + 50 * s} Q${hx} ${hy + 4 * s} ${hx + 24 * s} ${hy + 50 * s}`, t0 + 0.1 + k * 0.12, 0.2, pp); });
      WB.line(cx - 64 * s, cy + 40 * s, cx + 64 * s, cy + 40 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    } else DRAW.doc(cx - 40 * s, cy - 50 * s, 80 * s, 100 * s, t0, { ...pp, w: o.w || 5, lines: 2 });
    if (o.head !== false) { const hy = cy - (kind === 'person' ? 70 : 62) * s;
      const d = dot(o.parent, 9, o.hc || 'var(--ink)'); d.setAttribute('cx', cx); d.setAttribute('cy', hy); d.dataset.t0 = t0; PINS.push(d); }
  }
  const PINS = [];   // pin heads (filled dots): shown from their t0 by showPins(t)
  function showPins(t) { PINS.forEach((d) => (d.style.opacity = t >= +d.dataset.t0 ? 1 : 0)); }
  // A string between pins: a slightly sagging curve. Returns the path.
  function string(x1, y1, x2, y2, t0, o = {}) {
    const sag = o.sag == null ? 26 : o.sag, pts = [...Array(13)].map((_, k) => { const f = k / 12;
      return [x1 + (x2 - x1) * f, y1 + (y2 - y1) * f + sag * 4 * f * (1 - f)]; });
    return WB.path(WB.roughD(pts, 0.6), t0, o.dur || 0.45, P(o, { w: o.w || 5, color: o.color || mu }));
  }
  // Point on that string at f (0..1), for moving tokens.
  const along = (x1, y1, x2, y2, f, sag = 26) => [x1 + (x2 - x1) * f, y1 + (y2 - y1) * f + sag * 4 * f * (1 - f)];
  // A thumbs-down: a fist (rounded box) with the thumb pointing down, centre (cx, cy), s scales (1 = 90 px).
  function thumbDown(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    WB.path(`M${k(-34, -40)} L${k(30, -40)} Q${k(44, -40)} ${k(44, -26)} L${k(44, 10)} Q${k(44, 22)} ${k(30, 22)} L${k(-6, 22)} L${k(-12, 58)} Q${k(-16, 72)} ${k(-28, 66)} Q${k(-36, 60)} ${k(-34, 44)} L${k(-34, -40)}`, t0, 0.6, P(o));
    WB.rect(cx - 50 * s, cy - 52 * s, 16 * s, 70 * s, t0 + 0.5, 0.2, P(o, { w: 5 }));
    [-22, -6, 8].forEach((dy, i) => WB.line(cx + 8 * s, cy + dy * s, cx + 44 * s, cy + dy * s, t0 + 0.55 + i * 0.06, 0.1, P(o, { w: 4 })));
  }
  // A magnifier (lens + handle).
  function lens(cx, cy, r, t0, o = {}) { WB.circle(cx, cy, r, t0, 0.4, P(o, { w: o.w || 7 })); WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.35, 0.2, P(o, { w: 9 })); }
  // A padlock: shackle on top of a body; y = top of the body.
  function lock(cx, y, s, t0, o = {}) { const a = 30 * s, b = 50 * s, h = 64 * s;
    WB.path(`M${cx - a} ${y} L${cx - a} ${y - 16 * s} A${a} ${a} 0 0 1 ${cx + a} ${y - 16 * s} L${cx + a} ${y}`, t0, 0.35, P(o));
    WB.rect(cx - b, y, 2 * b, h, t0 + 0.25, 0.35, P(o)); WB.circle(cx, y + h * 0.42, 7 * s, t0 + 0.55, 0.15, P(o, { w: 4 })); }
  // An open book (learn): two pages from a spine.
  function book(cx, cy, s, t0, o = {}) { const k = (dx, dy) => [cx + dx * s, cy + dy * s];
    WB.poly([k(0, -34), k(-70, -46), k(-70, 40), k(0, 52)], t0, 0.4, P(o, { amp: 0.6 }));
    WB.poly([k(0, -34), k(70, -46), k(70, 40), k(0, 52)], t0 + 0.3, 0.4, P(o, { amp: 0.6 }));
    WB.line(cx, cy - 34 * s, cx, cy + 52 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); }
  // A small bar chart on baseline by.
  function bars(x, by, hs, bw, t0, o = {}) {
    WB.line(x - 10, by, x + hs.length * (bw + 14) + 4, by, t0, 0.3, P(o, { w: 5 }));
    hs.forEach((h, k) => WB.rect(x + k * (bw + 14), by - h, bw, h, t0 + 0.2 + k * 0.12, 0.25, P(o, { w: 5 })));
  }
  // A curly brace over [x1, x2] at y opening downward (tip up at the middle).
  function brace(x1, x2, y, t0, o = {}) { const m = (x1 + x2) / 2, d = o.d || 18;
    return WB.path(`M${x1} ${y + d} q 0 -${d} ${d} -${d} L${m - d} ${y} q ${d} 0 ${d} -${d} q 0 ${d} ${d} ${d} L${x2 - d} ${y} q ${d} 0 ${d} ${d}`, t0, o.dur || 0.5, P(o, { w: o.w || 5, color: o.color || mu })); }
  // Same brace, vertical, to the right of [y1, y2] at x (tip pointing right).
  function vbrace(x, y1, y2, t0, o = {}) { const m = (y1 + y2) / 2, d = o.d || 18;
    return WB.path(`M${x - d} ${y1} q ${d} 0 ${d} ${d} L${x} ${m - d} q 0 ${d} ${d} ${d} q -${d} 0 -${d} ${d} L${x} ${y2 - d} q 0 ${d} -${d} ${d}`, t0, o.dur || 0.5, P(o, { w: o.w || 5, color: o.color || mu })); }

  window.SC = { fader, idx, dashLine, dashRect, glow, dot, person, srv, heart, warn, doc, bubble, key, tag, folder, wall, gear, stopwatch,
    notebook, page, wrow, grid, pin, PINS, showPins, string, along, thumbDown, lens, lock, book, bars, brace, vbrace, mu, P };
})();

// ---- the pipeline board (s14): the course strip (lib/strip.js) plus access control. at: STRIP part times.
(function () {
  const SC = window.SC;
  SC.PIPE = ['docLabel', 'qLabel', 'sources', 'collect', 'clean', 'chunk', 'embed', 'index', 'vec', 'retrieve', 'ask', 'answer', 'ret'];
  SC.focus = function (S, keep, f, lo = 0.22) { STRIP.ALL.forEach((n) => S.op(n, keep.includes(n) ? 1 : 1 - (1 - lo) * f)); };
})();

// ---- the wall map (s09-s11): pins (people, teams, documents) and strings (member of, shared with, links to).
// SC.wallMap(at, F, o): at = { frame, title, pins, nodes: {id: t}, edges: [t per edge], nlab, elab } (missing
// keys are not drawn). F: a SC.fader(); groups are returned so scenes can fade them.
(function () {
  const SC = window.SC, mu = SC.mu;
  const N = { p1: ['person', 300, 330], p2: ['person', 300, 730], t1: ['team', 760, 330], t2: ['team', 760, 640],
    d1: ['doc', 1230, 300], d2: ['doc', 1230, 620], d3: ['doc', 1620, 470], d4: ['doc', 1620, 770] };
  const S = 1.35;   // pin size
  const E = [['p1', 't1', 'member of'], ['t1', 't2', 'member of'], ['p2', 't2', 'member of'], ['t1', 'd1', 'shared with'],
    ['t2', 'd2', 'shared with'], ['p2', 'd4', 'shared with'], ['d2', 'd3', 'links to']];
  const R = 100;
  function ends(i) { const [a, b] = E[i], [, x1, y1] = N[a], [, x2, y2] = N[b], L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    return [x1 + ux * R, y1 + uy * R, x2 - ux * R, y2 - uy * R]; }
  const SAG = (i) => (E[i][0][0] === E[i][1][0] || i === 1 ? 0 : 22);
  SC.MAP = { N, E, ends, SAG, S, FRAME: [100, 150, 1720, 720] };
  SC.wallMap = function (at, F, o = {}) {
    WB.seed(o.seed0 || 901);
    const G = { frame: F.group(), edges: F.group(), nodes: F.group(), nlab: F.group(), elab: F.group(), title: F.group(), edgeEls: [] };
    const [fx, fy, fw, fh] = SC.MAP.FRAME;
    if (at.frame != null) { WB.rect(fx, fy, fw, fh, at.frame, 0.8, G.frame.o({ w: 7 }));
      [[fx + 18, fy + 18], [fx + fw - 18, fy + 18], [fx + 18, fy + fh - 18], [fx + fw - 18, fy + fh - 18]].forEach(([x, y], k) =>
        WB.circle(x, y, 7, at.frame + 0.6 + k * 0.05, 0.12, G.frame.o({ w: 5 }))); }
    if (at.title != null) G.title.text(o.title || 'the wall map', 960, 50, at.title, { align: 'center', size: 56 });
    if (at.edges) E.forEach((e, i) => { if (at.edges[i] == null) return; const [x1, y1, x2, y2] = ends(i);
      G.edgeEls[i] = SC.string(x1, y1, x2, y2, at.edges[i], G.edges.o({ w: 5, sag: SAG(i) })); });
    if (at.nodes) Object.entries(N).forEach(([id, [kind, x, y]]) => { if (at.nodes[id] == null) return;
      SC.pin(kind, x, y, at.nodes[id], { parent: G.nodes.g, head: false, w: 6, s: S }); });
    if (at.pins != null) Object.entries(N).forEach(([id, [kind, x, y]]) => {
      const d = SC.dot(G.nodes.g, 9); d.setAttribute('cx', x); d.setAttribute('cy', y - (kind === 'person' ? 70 : 62) * S); d.dataset.t0 = at.pins; SC.PINS.push(d); });
    if (at.nlab) { const L = { p1: ['person', 300, 430], t1: ['team', 880, 400], d1: ['document', 1230, 402] };
      Object.entries(at.nlab).forEach(([id, t]) => { const [s, x, y] = L[id]; G.nlab.text(s, x, y, t, { align: 'center', size: 40, color: mu }); }); }
    if (at.elab) { const P = { 0: [530, 266], 3: [995, 248], 6: [1455, 588] };
      Object.entries(at.elab).forEach(([i, t]) => { const [x, y] = P[i]; G.elab.text(E[i][2], x, y, t, { align: 'center', size: 38 }); }); }
    WB.seed(o.seed || 9);
    return G;
  };
})();
