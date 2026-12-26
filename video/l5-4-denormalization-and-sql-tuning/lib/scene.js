// Project-only drawings for Lesson 5.4 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the manual (s01-s03), the documents table with its index beside it (s04-s08, s11),
// the planner (s09-s10), the documents + sources tables (s13-s15), the chunks with access tags (s17).
// fader, idx, dashLine, glow, dot, doc, bubble, tag, stopwatch, gear copied from Lesson 4.5 (lib/scene.js there);
// lock and magnifier from Lesson 0.3 (lib/l03.js there).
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
          fill: (x, y, w, h, t0, d, op = 0.35) => WB.fill(x, y, w, h, t0, d || 0.4, 'var(--tint)', { opacity: op, parent: g }),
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
  // A tinted rect the scene fades itself (opacity starts at 0).
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  function doc(x, y, t0, o = {}) {
    const w = o.dw || 56, h = o.dh || 70;
    if (o.fresh) WB.fill(x + 3, y + 3, w - 14, h - 6, t0 + 0.25, 0.3, 'var(--tint)', { opacity: 0.55, parent: o.parent });
    DRAW.doc(x, y, w, h, t0, { w: o.w || 5, lines: o.lines == null ? 2 : o.lines, parent: o.parent, color: o.color });
  }
  function bubble(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y], [x + w, y], [x + w, y + h], [x + 0.45 * w, y + h], [x + 0.2 * w, y + h + 0.45 * h], [x + 0.25 * w, y + h], [x, y + h]], t0, o.dur || 0.5, P(o, { closed: true, amp: 0.8 }));
  }
  // A tag: pointed left end with a hole, w x h at (x, y).
  function tag(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y + h / 2], [x + 22, y], [x + w, y], [x + w, y + h], [x + 22, y + h]], t0, 0.4, P(o, { w: o.w || 5, closed: true, amp: 0.8 }));
    WB.circle(x + 20, y + h / 2, 5, t0 + 0.35, 0.12, P(o, { w: 4 }));
  }
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.35, 0.1, P(o)); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t0 + 0.45, 0.15, P(o, { w: 5 }));
  }
  function gear(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.circle(cx, cy, r * 0.35, t0 + 0.3, 0.2, P(o, { w: 5 }));
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4;
      WB.line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r + 16), cy + Math.sin(a) * (r + 16), t0 + 0.4 + k * 0.03, 0.08, P(o, { w: 9 })); }
  }
  function lock(x, y, s, t0, o = {}) {
    WB.rect(x - 30 * s, y, 60 * s, 46 * s, t0, 0.3, P(o));
    WB.path(`M${x - 18 * s} ${y} L${x - 18 * s} ${y - 16 * s} A${18 * s} ${18 * s} 0 0 1 ${x + 18 * s} ${y - 16 * s} L${x + 18 * s} ${y}`, t0 + 0.25, 0.3, P(o));
  }
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  // A closed book standing up: cover, spine band, page edges on the right. (x, y) top left.
  function book(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    WB.line(x + w * 0.12, y, x + w * 0.12, y + h, t0 + 0.35, 0.2, P(o, { w: 5 }));
    [0, 1, 2].forEach((k) => WB.line(x + w + 6 + k * 7, y + 10 + k * 6, x + w + 6 + k * 7, y + h - 4 + k * 6, t0 + 0.45 + k * 0.06, 0.15, P(o, { w: 3, color: mu })));
  }
  // A page with lines (opaque, so pages can stack). Returns nothing.
  function page(x, y, w, h, t0, o = {}) {
    const el = WB.rect(x, y, w, h, t0, o.dur || 0.35, P(o, { w: o.w || 5 }));
    el.setAttribute('fill', 'var(--ground)');
    const n = o.lines == null ? 4 : o.lines;
    for (let k = 0; k < n; k++) WB.line(x + w * 0.15, y + h * (0.22 + k * 0.17), x + w * (k === n - 1 ? 0.55 : 0.85), y + h * (0.22 + k * 0.17), t0 + 0.2 + k * 0.05, 0.12, P(o, { w: 3, color: mu }));
  }

  // ---- a table grid. cols: widths; headers: labels; n rows of height rh. Returns geometry.
  // o.hs header size; o.fast scales durations.
  function table(x, y, cols, headers, n, rh, t0, o = {}) {
    const sp = o.sp || 1, w = cols.reduce((a, b) => a + b, 0), hh = o.hh || rh, h = hh + n * rh;
    WB.rect(x, y, w, h, t0, 0.6 * sp, P(o, { w: o.w || 6 }));
    WB.line(x, y + hh, x + w, y + hh, t0 + 0.4 * sp, 0.3 * sp, P(o, { w: o.w || 6 }));
    let cx = x; const xs = [x];
    cols.forEach((c, j) => { cx += c; xs.push(cx); if (j < cols.length - 1) WB.line(cx, y, cx, y + h, t0 + (0.45 + j * 0.08) * sp, 0.3 * sp, P(o, { w: 4 })); });
    for (let i = 1; i < n; i++) WB.line(x, y + hh + i * rh, x + w, y + hh + i * rh, t0 + (0.55 + i * 0.04) * sp, 0.2 * sp, P(o, { w: 3, color: mu }));
    const els = headers.map((s, j) => s && WB.text(s, xs[j] + cols[j] / 2, y + hh / 2 - (o.hs || 40) * 0.62, t0 + 0.3 * sp, { align: 'center', size: o.hs || 40, color: mu, dur: o.fast ? 0.2 : undefined }));
    return { x, y, w, h, hh, rh, xs, cols, els, rowY: (i) => y + hh + i * rh, cellX: (j) => xs[j] + cols[j] / 2 };
  }
  // Write values into rows of a table geometry G. rows: [[...], ...]. Returns the list of text elements.
  function cells(G, rows, t0, step, o = {}) {
    const out = [];
    rows.forEach((r, i) => r.forEach((s, j) => { if (s == null || s === '') return;
      out.push(WB.text(s, G.cellX(j), G.rowY(i) + G.rh / 2 - (o.size || 38) * 0.62, t0 + i * step + j * 0.05, { align: 'center', size: o.size || 38, color: o.color, dur: o.dur || 0.25 })); }));
    return out;
  }

  // ---- the documents table (s04-s08): source and status of seven rows.
  const ROWS = [['wiki', 'failed'], ['chat', 'ok'], ['drive', 'ok'], ['wiki', 'ok'], ['mail', 'failed'], ['chat', 'failed'], ['wiki', 'failed']];
  window.SC = { fader, idx, dashLine, glow, dot, person, doc, bubble, tag, stopwatch, gear, lock, magnifier, book, page, table, cells, ROWS, mu, P };
})();
