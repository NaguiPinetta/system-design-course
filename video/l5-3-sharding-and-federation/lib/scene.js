// Project-only drawings for Lesson 5.3 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the school library (rooms with shelves, s01-s04), the shard row (cylinders side by side, a
// router above them, s07-s17), and the pipeline's three databases (s06, s19). Some helpers are copied from
// Lessons 4.5 and 3.7 (lib/scene.js there).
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
  function idx(key, phrase, from = 0) {
    const n = (s) => s.toLowerCase().replace(/[^a-z']/g, ''), W = NARR.NARR[key].text.split(/\s+/).map(n), p = phrase.split(/\s+/).map(n);
    for (let i = from; i <= W.length - p.length; i++) if (p.every((x, j) => W[i + j] === x)) return i;
    throw new Error('phrase not found: ' + phrase);
  }

  // ---- measured text: underline, ring or strike centred on what the label really covers
  function span(el) {
    const w = el.offsetWidth, h = el.offsetHeight, x = parseFloat(el.style.left), y = parseFloat(el.style.top);
    const left = el.style.transform.includes('-50%') ? x - w / 2 : x;
    return [left, left + w, y, y + h];
  }
  function under(el, t0, o = {}) {
    const [l, r, , b] = span(el), pad = o.pad == null ? 6 : o.pad;
    return WB.line(l - pad, b + (o.dy || 2), r + pad, b + (o.dy || 2) - 3, t0, o.dur || 0.4, { w: 6, ...o });
  }
  function ring(el, t0, o = {}) {
    const [l, r, top, b] = span(el);
    return WB.circle((l + r) / 2, (top + b) / 2 + 2, (r - l) / 2 + (o.px || 30), t0, o.dur || 0.6, { ry: (b - top) / 2 + (o.py || 14), w: 6, amp: 3, ...o });
  }
  function strike(el, t0, o = {}) {
    const [l, r, top, b] = span(el), y = (top + b) / 2 + 4;
    return WB.line(l - 6, y + 4, r + 10, y - 4, t0, o.dur || 0.3, { w: 6, ...o });
  }
  // A heading with a measured underline. G: a fader group (or null).
  function title(G, str, t0, o = {}) {
    const el = (G ? G.text : WB.text)(str, o.x || 960, o.y || 56, t0, { align: 'center', size: o.size || 64, cps: o.cps || 22 });
    under(el, t0 + str.length / (o.cps || 22), { w: 5, color: mu, parent: G ? G.g : undefined, pad: 10, dy: 0 });
    return el;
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
  // A small moving token: a filled dot the scene places. Returns the circle.
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  // Warning triangle with "!".
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  // A key: ring at (cx, cy), shaft to the right, two teeth. s scales (1 = 120 px long).
  function key(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 20 * s, t0, 0.3, P(o));
    WB.line(cx + 20 * s, cy, cx + 100 * s, cy, t0 + 0.25, 0.2, P(o));
    WB.line(cx + 80 * s, cy, cx + 80 * s, cy + 20 * s, t0 + 0.4, 0.1, P(o)); WB.line(cx + 96 * s, cy, cx + 96 * s, cy + 16 * s, t0 + 0.45, 0.1, P(o));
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
  const tick = (x, y, t0, o = {}) => { const s = o.s || 1;
    return WB.poly([[x, y], [x + 14 * s, y + 18 * s], [x + 40 * s, y - 20 * s]], t0, 0.3, P(o, { w: o.w || 7, amp: 0.5 })); };
  // A small document.
  function doc(x, y, t0, o = {}) { DRAW.doc(x, y, o.dw || 56, o.dh || 70, t0, { w: o.w || 5, lines: o.lines == null ? 2 : o.lines, parent: o.parent, color: o.color }); }

  // ---- the library: a room seen from the front (rect), a bookcase with rows of book spines, a librarian.
  // books(x, y, w, t0): one shelf line at y with spines standing on it (heights vary, seeded).
  function books(x, y, w, t0, o = {}) {
    const R = MG.rng(o.seed || Math.round(x * 7 + y)), n = Math.floor(w / (o.bw || 30)), bw = w / n;
    WB.line(x - 6, y, x + w + 6, y, t0, 0.25, P(o, { w: 5 }));
    for (let k = 0; k < n; k++) {
      const h = (o.bh || 64) * (0.7 + 0.3 * R()), lean = k % 5 === 3 ? 6 : 0;
      WB.poly([[x + k * bw + 3, y], [x + k * bw + 3 + lean, y - h], [x + (k + 1) * bw - 3 + lean, y - h], [x + (k + 1) * bw - 3, y]], t0 + 0.15 + k * (o.step || 0.03), 0.12, P(o, { w: o.w || 4, amp: 0.4 }));
    }
  }
  // A bookcase: n shelves inside (x, y, w, h).
  function bookcase(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o, { w: o.w || 6 }));
    const n = o.n || 3, sh = h / n;
    for (let k = 0; k < n; k++) books(x + 14, y + (k + 1) * sh - 6, w - 28, t0 + 0.3 + k * 0.25, { ...o, w: 4, bh: Math.min(70, sh - 22), seed: o.seed ? o.seed + k : undefined, step: o.step || 0.02 });
  }
  // A room outline with a door gap at the bottom right (door from dx to dx + 90).
  function room(x, y, w, h, t0, o = {}) {
    const dx = o.door != null ? o.door : w - 150;
    WB.poly([[x + dx, y + h], [x, y + h], [x, y], [x + w, y], [x + w, y + h], [x + dx + 100, y + h]], t0, o.dur || 0.7, P(o, { w: o.w || 7, amp: 1.2 }));
    WB.line(x + dx, y + h, x + dx + 20, y + h - 90, t0 + (o.dur || 0.7), 0.2, P(o, { w: 5 }));   // the open door
  }

  // ---- the shard row: a database cylinder (w 170, body h 110 by default), label below it.
  function shard(cx, y, t0, o = {}) {
    DRAW.db(cx, y, o.dw || 170, o.dh || 110, t0, P(o, { w: o.w || 6 }));
    if (o.label) return WB.text(o.label, cx, y + (o.dh || 110) + Math.max(12, (o.dw || 170) * 0.14) + 10, t0 + 0.5, { align: 'center', size: o.size || 40, color: o.lc || mu });
  }
  // A tinted fill level inside a cylinder: returns a path whose level the scene sets with lvl(el, f) (0..1).
  function level(cx, y, parent, o = {}) {
    const el = document.createElementNS(NS, 'path'), w = (o.dw || 170) - 12;
    el.setAttribute('fill', 'var(--tint)'); el.style.opacity = o.opacity || 0.45;
    Object.assign(el.dataset, { cx, y, h: o.dh || 110, rx: w / 2, ry: Math.max(12, (o.dw || 170) * 0.14) - 4 });
    const p = parent || WB.group(); p.insertBefore(el, p.firstChild); lvl(el, 0); return el;
  }
  function lvl(el, f) {
    const { cx, y, h, rx, ry } = Object.fromEntries(Object.entries(el.dataset).map(([k, v]) => [k, +v]));
    const top = y + h - f * h, l = cx - rx, r = cx + rx;
    el.setAttribute('d', f <= 0 ? '' : `M${l} ${top.toFixed(1)} L${r} ${top.toFixed(1)} L${r} ${y + h} A${rx} ${ry} 0 0 1 ${l} ${y + h} Z`);
  }
  // A table of records: a header band and n rows inside (x, y, w), row height rh.
  function table(x, y, w, n, t0, o = {}) {
    const rh = o.rh || 44, h = rh * (n + 1);
    WB.rect(x, y, w, h, t0, 0.4, P(o, { w: o.w || 5 }));
    WB.fill(x + 3, y + 3, w - 6, rh - 6, t0 + 0.3, 0.3, 'var(--tint)', { opacity: 0.4, parent: o.parent });
    for (let k = 1; k <= n; k++) WB.line(x, y + k * rh, x + w, y + k * rh, t0 + 0.3 + k * (o.step || 0.08), 0.15, P(o, { w: 3, color: mu }));
    if (o.cols) WB.line(x + w * o.cols, y, x + w * o.cols, y + h, t0 + 0.35, 0.2, P(o, { w: 3, color: mu }));
  }
  // A small router box (decides where each row goes) with a key in it.
  function router(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o, { w: o.w || 6 }));
    if (o.label) return WB.text(o.label, x + w / 2, y + h / 2 - (o.size || 40) * 0.62, t0 + 0.3, { align: 'center', size: o.size || 40 });
  }
  // Fire: three flames above (cx, by). s scales.
  function flame(cx, by, s, t0, o = {}) {
    [[-26, 0.8], [0, 1.2], [26, 0.8]].forEach(([dx, k], i) => {
      const x = cx + dx * s, h = 60 * k * s;
      WB.path(`M${x - 14 * s} ${by} Q${x - 20 * s} ${by - h * 0.5} ${x} ${by - h} Q${x + 20 * s} ${by - h * 0.5} ${x + 14 * s} ${by} Z`, t0 + i * 0.1, 0.3, P(o, { w: o.w || 5 }));
    });
  }

  window.SC = { fader, idx, span, under, ring, strike, title, dashLine, dashRect, glow, dot, person, warn, key, gear, stopwatch, tick, doc,
    books, bookcase, room, shard, level, lvl, table, router, flame, mu, P };
})();
