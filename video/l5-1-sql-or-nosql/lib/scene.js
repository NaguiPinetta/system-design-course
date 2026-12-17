// Project-only drawings for Lesson 5.1 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the ledger (two ruled tables: documents and chunks, s02, s04-s07), the folders (s03, s04, s09,
// s11), the NoSQL family grid (2 x 2 cells, s09-s13), the two-column choice (tables | NoSQL, s15-s17) and the
// mini pipeline strip with the kinds of data (s18-s22). fader/idx/dashLine/glow/dot/key/stopwatch/bubble are
// copied from Lesson 4.5 (lib/scene.js there).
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
          tint: (x, y, w, h, t0, d = 0.4, op = 0.35) => WB.fill(x, y, w, h, t0, d, 'var(--tint)', { opacity: op, parent: g }),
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
  // A default "group" used when a helper gets no fader group: strokes go to the root svg, labels are plain.
  const NOG = { g: null, o: (o = {}) => ({ w: 6, ...o }), text: (s, x, y, t0, o) => WB.text(s, x, y, t0, o), k: (el) => el,
    tint: (x, y, w, h, t0, d = 0.4, op = 0.35) => WB.fill(x, y, w, h, t0, d, 'var(--tint)', { opacity: op }) };
  const gg = (G) => G || NOG;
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
  // A small moving token: a filled dot the scene places.
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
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
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.35, 0.1, P(o)); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t0 + 0.45, 0.15, P(o, { w: 5 }));
  }
  // A padlock: shackle on top of a body whose top edge is at y.
  function lock(cx, y, t0, o = {}, s = 1) {
    const a = 30 * s, b = 50 * s, h = 64 * s;
    WB.path(`M${cx - a} ${y} L${cx - a} ${y - 16 * s} A${a} ${a} 0 0 1 ${cx + a} ${y - 16 * s} L${cx + a} ${y}`, t0, 0.35, P(o));
    WB.rect(cx - b, y, 2 * b, h, t0 + 0.25, 0.35, P(o)); WB.circle(cx, y + h * 0.42, 7 * s, t0 + 0.55, 0.15, P(o, { w: 4 }));
  }
  function lens(cx, cy, r, t0, o = {}) { WB.circle(cx, cy, r, t0, 0.4, P(o, { w: 7 })); WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.35, 0.2, P(o, { w: 9 })); }
  // A short wavy line: handwriting in a cell.
  function scrib(x, y, w, t0, o = {}) {
    const n = Math.max(4, Math.round(w / 14)), pts = [...Array(n + 1)].map((_, k) => [x + (k / n) * w, y + (o.amp || 6) * Math.sin(k * 1.9)]);
    return WB.path(WB.roughD(pts, 0.6), t0, o.dur || 0.25, P(o, { w: o.w || 4, color: o.color || mu }));
  }
  // A paperclip, top at (x, y), length L.
  function clip(x, y, L, t0, o = {}) {
    return WB.path(`M${x + 8} ${y + L * 0.75} L${x + 8} ${y + 10} A8 8 0 0 1 ${x + 24} ${y + 10} L${x + 24} ${y + L} A12 12 0 0 1 ${x} ${y + L} L${x} ${y + 18}`, t0, 0.35, P(o, { w: o.w || 4 }));
  }
  // A lightning bolt, centre (cx, cy), s scales (1 = 70 px tall).
  function bolt(cx, cy, s, t0, o = {}) {
    return WB.poly([[cx + 10 * s, cy - 35 * s], [cx - 14 * s, cy + 4 * s], [cx + 4 * s, cy + 4 * s], [cx - 10 * s, cy + 35 * s], [cx + 16 * s, cy - 6 * s], [cx - 2 * s, cy - 6 * s], [cx + 10 * s, cy - 35 * s]], t0, 0.35, P(o, { amp: 0.4 }));
  }
  // A curved "undo" arrow: arc from right to left over (cx, cy), radius r.
  function undo(cx, cy, r, t0, o = {}) {
    WB.path(`M${cx + r} ${cy} A${r} ${r} 0 0 0 ${cx - r} ${cy}`, t0, 0.45, P(o));
    WB.poly([[cx - r - 16, cy - 18], [cx - r, cy + 4], [cx - r + 18, cy - 16]], t0 + 0.45, 0.15, P(o, { amp: 0.4 }));
  }

  // ---- a ruled table. cw: column widths; hh: header height; rh: row height; n: rows.
  // at: { frame, heads: [t per column] or t, rows: t (row lines start), cells: t } ; o.heads labels, o.cells[r][c]
  // (string, or null for a scribble, or '' for empty), o.size header size, o.cs cell text size. G: fader group.
  function table(x, y, cw, hh, rh, n, at, o = {}, G) {
    G = gg(G);
    const w = cw.reduce((a, b) => a + b, 0), h = hh + rh * n, colX = [x];
    cw.forEach((c, i) => colX.push(colX[i] + c));
    const rowY = [...Array(n + 1)].map((_, r) => y + hh + r * rh);
    const sp = o.fast ? 0.4 : 1;
    WB.rect(x, y, w, h, at.frame, 0.6 * sp, G.o({ w: o.w || 6 }));
    WB.line(x, y + hh, x + w, y + hh, at.frame + 0.4 * sp, 0.35 * sp, G.o({ w: o.w || 6 }));
    const ht = (c) => (Array.isArray(at.heads) ? at.heads[c] : at.heads + c * 0.3 * sp);
    for (let c = 1; c < cw.length; c++) WB.line(colX[c], y, colX[c], y + h, ht(c) - 0.25, 0.4 * sp, G.o({ w: 4 }));
    const els = [];
    if (o.heads) o.heads.forEach((s, c) => els.push(G.text(s, colX[c] + cw[c] / 2, y + hh / 2 - (o.size || 40) * 0.62, ht(c), { align: 'center', size: o.size || 40, dur: o.fast ? 0.2 : undefined })));
    if (at.rows != null) for (let r = 1; r < n; r++) WB.line(x, rowY[r], x + w, rowY[r], at.rows + r * 0.1 * sp, 0.3 * sp, G.o({ w: 3, color: mu }));
    const cells = [];
    if (at.cells != null && o.cells) o.cells.forEach((row, r) => row.forEach((v, c) => {
      const t0 = at.cells + (r * 0.22 + c * 0.06) * sp, cx = colX[c] + cw[c] / 2, cy = rowY[r] + rh / 2;
      if (v === '') return;
      if (v == null) scrib(colX[c] + cw[c] * 0.2, cy, cw[c] * 0.6, t0, G.o());
      else cells.push(G.text(v, cx, cy - (o.cs || 38) * 0.62, t0, { align: 'center', size: o.cs || 38, dur: 0.2 }));
    }));
    return { x, y, w, h, hh, rh, colX, rowY, els, cells, cell: (r, c) => ({ x: colX[c], y: rowY[r], w: cw[c], h: rh }), col: (c) => ({ x: colX[c], y, w: cw[c], h }), row: (r) => ({ x, y: rowY[r], w, h: rh }) };
  }
  // The two ledger tables (same columns in every scene). DOC: documents; CH: chunks / pieces.
  const DOCCOLS = ['id', 'source', 'title', 'status'], DOCW = [110, 200, 260, 200];
  const CHCOLS = ['piece', 'document', 'position', 'text'], CHW = [150, 220, 210, 190];
  const IDS = ['a', 'b', 'c', 'd'], CHIDS = ['a', 'b', 'c', 'b', 'b'];

  // A book: rect with a spine and two page edges under it.
  function book(x, y, w, h, t0, G) {
    G = gg(G);
    WB.rect(x, y, w, h, t0, 0.6, G.o({ w: 7 }));
    WB.line(x + 26, y, x + 26, y + h, t0 + 0.45, 0.3, G.o({ w: 5 }));
    WB.line(x + 14, y + h + 12, x + w - 6, y + h + 12, t0 + 0.6, 0.3, G.o({ w: 4, color: mu }));
    WB.line(x + 22, y + h + 24, x + w - 14, y + h + 24, t0 + 0.7, 0.3, G.o({ w: 4, color: mu }));
  }

  // A sheet: page rect (opaque) with content of a kind: 'text' lines, 'grid', 'pic', 'check', 'cover'.
  function sheet(x, y, w, h, kind, t0, G, o = {}) {
    G = gg(G);
    const pg = WB.rect(x, y, w, h, t0, 0.4, G.o({ w: o.w || 5 })); pg.setAttribute('fill', 'var(--ground)');
    const t1 = t0 + 0.3, lw = (f) => x + w * f;
    if (kind === 'cover') { G.tint(x + 10, y + 12, w - 20, 40, t1, 0.3, 0.5); scrib(lw(0.15), y + 32, w * 0.6, t1 + 0.2, G.o({ color: 'var(--ink)', w: 5 }));
      [0, 1].forEach((k) => WB.line(lw(0.15), y + 80 + k * 30, lw(k ? 0.6 : 0.82), y + 80 + k * 30, t1 + 0.3 + k * 0.1, 0.15, G.o({ w: 4, color: mu }))); }
    if (kind === 'text') [0, 1, 2, 3].forEach((k) => WB.line(lw(0.15), y + 36 + k * 28, lw(k === 3 ? 0.55 : 0.85), y + 36 + k * 28, t1 + k * 0.08, 0.15, G.o({ w: 4, color: mu })));
    if (kind === 'grid') { [0, 1, 2].forEach((k) => WB.line(lw(0.1), y + 34 + k * 30, lw(0.9), y + 34 + k * 30, t1 + k * 0.08, 0.15, G.o({ w: 3, color: mu })));
      [0.37, 0.63].forEach((f, k) => WB.line(lw(f), y + 20, lw(f), y + 110, t1 + 0.25 + k * 0.08, 0.15, G.o({ w: 3, color: mu }))); }
    if (kind === 'pic') { WB.poly([[lw(0.12), y + 110], [lw(0.38), y + 50], [lw(0.55), y + 90], [lw(0.68), y + 70], [lw(0.88), y + 110]], t1, 0.3, G.o({ w: 4, color: mu, amp: 0.6 }));
      WB.circle(lw(0.75), y + 36, 12, t1 + 0.2, 0.15, G.o({ w: 4, color: mu })); }
    if (kind === 'check') [0, 1, 2].forEach((k) => { WB.rect(lw(0.14), y + 24 + k * 34, 20, 20, t1 + k * 0.1, 0.12, G.o({ w: 3, color: mu }));
      WB.line(lw(0.4), y + 34 + k * 34, lw(0.85), y + 34 + k * 34, t1 + 0.05 + k * 0.1, 0.12, G.o({ w: 4, color: mu })); });
    return pg;
  }
  // A folder holding sheets: back panel with a tab, sheets standing in it (kinds), a front panel hiding their bottoms.
  // (x, y) top-left of the back panel, w x h. kinds: list of sheet kinds, back to front (the last is in front).
  // at: { folder, sheets: t, front: t, clip }. Returns { g } when o.own is true (own group for moving it).
  function folder(x, y, w, h, kinds, at, G, o = {}) {
    G = gg(G);
    const own = o.own ? WB.group() : null; if (own && G.g) G.g.appendChild(own);
    const O = (e = {}) => (own ? { w: 6, ...e, parent: own } : G.o(e));
    const fill = (el) => (el.setAttribute('fill', 'var(--ground)'), el);
    fill(WB.poly([[x, y + h], [x, y], [x + w * 0.34, y], [x + w * 0.4, y + 26], [x + w, y + 26], [x + w, y + h]], at.folder, 0.6, O({ closed: true, amp: 1 })));
    const n = kinds.length, sw = w * 0.56, sh = h * 0.86;
    const Gs = own ? { ...G, o: O, tint: (a, b, c, d, t0, dd = 0.4, op = 0.35) => WB.fill(a, b, c, d, t0, dd, 'var(--tint)', { opacity: op, parent: own }) } : G;
    const ftop = y - h * 0.18 + 40;
    kinds.forEach((k, i) => { const j = n - 1 - i, st = Array.isArray(at.sheets) ? at.sheets[i] : (at.sheets != null ? at.sheets : at.folder + 0.5) + i * 0.25;
      sheet(x + w * 0.14 + j * w * 0.1, ftop - j * 26 + (n - 1) * 26 - (n - 1) * 26 + (n - 1 - j) * 0 , sw, sh, k, st, Gs, { w: 5 }); });
    if (at.clip != null) clip(x + w * 0.14 + 40, ftop - 30, 80, at.clip, O({ w: 5 }));
    fill(WB.poly([[x - 10, y + h * 0.5], [x + w + 10, y + h * 0.5], [x + w, y + h], [x, y + h]], at.front != null ? at.front : at.folder + 0.9, 0.5, O({ closed: true, amp: 1, w: 6 })));
    return { g: own };
  }

  // A tiny table icon (grid), top-left (x, y), w x h.
  function tableIcon(x, y, w, h, t0, G, o = {}) {
    G = gg(G);
    WB.rect(x, y, w, h, t0, 0.4, G.o({ w: o.w || 5 }));
    WB.line(x, y + h * 0.28, x + w, y + h * 0.28, t0 + 0.3, 0.15, G.o({ w: o.w || 5 }));
    [0.64].forEach((f) => WB.line(x, y + h * f, x + w, y + h * f, t0 + 0.4, 0.15, G.o({ w: 3, color: mu })));
    [0.33, 0.66].forEach((f, k) => WB.line(x + w * f, y, x + w * f, y + h, t0 + 0.45 + k * 0.05, 0.15, G.o({ w: 3, color: mu })));
    if (o.tint) G.tint(x + 3, y + 3, w - 6, h * 0.28 - 4, t0 + 0.3, 0.3, 0.45);
  }
  // A tiny folder icon (closed folder with a sheet peeking out), top-left (x, y), w x h.
  function folderIcon(x, y, w, h, t0, G, o = {}) {
    G = gg(G);
    const s = WB.rect(x + w * 0.18, y - h * 0.12, w * 0.56, h * 0.6, t0 + 0.3, 0.3, G.o({ w: 4 })); s.setAttribute('fill', 'var(--ground)');
    const f = WB.poly([[x, y + h], [x, y + h * 0.12], [x + w * 0.34, y + h * 0.12], [x + w * 0.42, y + h * 0.3], [x + w, y + h * 0.3], [x + w, y + h]], t0, 0.4, G.o({ closed: true, amp: 0.8, w: o.w || 5 }));
    // drawn after the sheet so it covers its lower half
    f.parentNode.appendChild(f); f.setAttribute('fill', 'var(--ground)');
    if (o.tint) G.tint(x + 4, y + h * 0.34, w - 8, h * 0.62, t0 + 0.4, 0.3, 0.4);
  }
  // A small key-value icon: key -> box.
  function kvIcon(x, y, t0, G, s = 1) {
    G = gg(G);
    key(x + 22 * s, y + 30 * s, 0.7 * s, t0, G.o({ w: 5 }));
    WB.arrow(x + 100 * s, y + 30 * s, x + 140 * s, y + 30 * s, t0 + 0.4, 0.2, G.o({ w: 4, head: 12 }));
    WB.rect(x + 148 * s, y + 6 * s, 60 * s, 48 * s, t0 + 0.55, 0.3, G.o({ w: 5 }));
  }
  // A small graph icon: nodes and links in a box w x h.
  function graphIcon(x, y, w, h, t0, G) {
    G = gg(G);
    const N = [[0.15, 0.3], [0.5, 0.15], [0.85, 0.35], [0.35, 0.8], [0.75, 0.82]].map(([a, b]) => [x + a * w, y + b * h]);
    [[0, 1], [1, 2], [0, 3], [1, 3], [2, 4], [3, 4]].forEach(([a, b], k) => WB.line(N[a][0], N[a][1], N[b][0], N[b][1], t0 + 0.3 + k * 0.05, 0.15, G.o({ w: 4, color: mu })));
    N.forEach(([cx, cy], k) => { const c = WB.circle(cx, cy, Math.min(w, h) * 0.1, t0 + k * 0.06, 0.2, G.o({ w: 5 })); c.setAttribute('fill', 'var(--ground)'); c.parentNode.appendChild(c); });
  }
  // A wide-column icon: one row of many thin cells, w x h.
  function wideIcon(x, y, w, h, t0, G) {
    G = gg(G);
    [0, 1].forEach((r) => { WB.rect(x, y + r * (h / 2 + 6), w * (r ? 0.7 : 1), h / 2 - 6, t0 + r * 0.15, 0.3, G.o({ w: 4 }));
      const n = r ? 7 : 10; for (let k = 1; k < n; k++) WB.line(x + (k / n) * w * (r ? 0.7 : 1), y + r * (h / 2 + 6), x + (k / n) * w * (r ? 0.7 : 1), y + r * (h / 2 + 6) + h / 2 - 6, t0 + 0.25 + k * 0.02, 0.06, G.o({ w: 3, color: mu })); });
  }

  // ---- the NoSQL family grid (s09-s13): four cells, each family drawn inside its own cell.
  const CELLS = [{ x: 90, y: 150, w: 850, h: 340 }, { x: 980, y: 150, w: 850, h: 340 }, { x: 90, y: 530, w: 850, h: 340 }, { x: 980, y: 530, w: 850, h: 340 }];
  function grid(t0, G, fast) {
    G = gg(G);
    CELLS.forEach((c, k) => WB.rect(c.x, c.y, c.w, c.h, t0 + k * (fast ? 0.05 : 0.25), fast ? 0.3 : 0.5, G.o({ w: 5, color: mu })));
  }
  // at: { title, ... } times; each returns nothing. fast = drawn already (for cuts).
  const FAM = {
    kv(at, G) { G = gg(G); const c = CELLS[0], x = c.x, y = c.y;
      G.text('key-value', x + 30, y + 16, at.title, { size: 54 });
      // a lookup table: keys left, values right
      const tx = x + 70, ty = y + 110, rw = 150, vw = 260;
      WB.rect(tx, ty, rw + vw, 210, at.table, 0.5, G.o({ w: 5 }));
      WB.line(tx + rw, ty, tx + rw, ty + 210, at.table + 0.3, 0.25, G.o({ w: 4 }));
      [1, 2].forEach((k) => WB.line(tx, ty + k * 70, tx + rw + vw, ty + k * 70, at.table + 0.4 + k * 0.08, 0.2, G.o({ w: 3, color: mu })));
      [0, 1, 2].forEach((k) => { key(tx + 34, ty + 35 + k * 70, 0.6, at.table + 0.6 + k * 0.15, G.o({ w: 4 }));
        scrib(tx + rw + 40, ty + 35 + k * 70, vw - 80, at.table + 0.7 + k * 0.15, G.o()); });
      if (at.give != null) { key(x + 620, y + 215, 0.8, at.give, G.o({ w: 6 }));
        WB.arrow(x + 590, y + 215, tx + rw + vw + 10, y + 215, at.give + 0.4, 0.3, G.o({ w: 5, head: 16 })); }
      if (at.get != null) { G.tint(tx + rw + 4, ty + 74, vw - 8, 62, at.get, 0.3, 0.5);
        WB.arrow(tx + rw + vw + 10, y + 240, x + 660, y + 290, at.get + 0.2, 0.3, G.o({ w: 5, head: 16 }));
        WB.rect(x + 670, y + 260, 110, 64, at.get + 0.4, 0.3, G.o({ w: 5 })); scrib(x + 690, y + 292, 70, at.get + 0.6, G.o()); }
      if (at.fast != null) { bolt(x + 770, y + 64, 0.8, at.fast, G.o({ w: 5 })); G.text('fast', x + 700, y + 30, at.fast + 0.1, { align: 'center', size: 40, color: mu }); }
      if (at.simple != null) G.text('simple', x + 690, y + 100, at.simple, { align: 'center', size: 40, color: mu }); },
    doc(at, G) { G = gg(G); const c = CELLS[1], x = c.x, y = c.y;
      G.text('document', x + 30, y + 16, at.title, { size: 54 });
      // one record: a page with fields, a list (bullets) and a nested box
      const px = x + 80, py = y + 100;
      const pg = WB.rect(px, py, 330, 220, at.rec, 0.5, G.o({ w: 6 })); pg.setAttribute('fill', 'var(--ground)');
      [0, 1].forEach((k) => scrib(px + 30, py + 34 + k * 34, 200 - k * 50, at.rec + 0.4 + k * 0.1, G.o({ color: 'var(--ink)', w: 4 })));
      if (at.list != null) [0, 1, 2].forEach((k) => { WB.circle(px + 40, py + 116 + k * 30, 5, at.list + k * 0.15, 0.1, G.o({ w: 5 }));
        WB.line(px + 60, py + 116 + k * 30, px + 150, py + 116 + k * 30, at.list + 0.05 + k * 0.15, 0.12, G.o({ w: 4, color: mu })); });
      if (at.nest != null) { WB.rect(px + 180, py + 100, 120, 100, at.nest, 0.35, G.o({ w: 5 })); G.tint(px + 184, py + 104, 112, 92, at.nest + 0.3, 0.3, 0.4);
        WB.rect(px + 200, py + 130, 80, 50, at.nest + 0.3, 0.25, G.o({ w: 4 })); }
      if (at.self != null) { WB.rect(px - 12, py - 10, 354, 242, at.self, 0.5, G.o({ w: 4, color: mu, amp: 1 }));
        G.text('self-contained', x + 640, y + 120, at.self + 0.2, { align: 'center', size: 40, color: mu }); }
      if (at.listL != null) G.text('lists', x + 640, y + 190, at.listL, { align: 'center', size: 40, color: mu });
      if (at.nestL != null) G.text('nested parts', x + 640, y + 250, at.nestL, { align: 'center', size: 40, color: mu }); },
    wide(at, G) { G = gg(G); const c = CELLS[2], x = c.x, y = c.y;
      G.text('wide-column', x + 30, y + 16, at.title, { size: 54 });
      // rows with very many columns, running past the cell's right edge (clipped at the cell)
      const ry = [y + 120, y + 190, y + 260], lens = [600, 640, 480];
      ry.forEach((yy, r) => { WB.rect(x + 200, yy, lens[r], 50, at.rows + r * 0.2, 0.4, G.o({ w: 4 }));
        const n = Math.round(lens[r] / 34); for (let k = 1; k < n; k++) WB.line(x + 200 + k * (lens[r] / n), yy, x + 200 + k * (lens[r] / n), yy + 50, (at.cols != null ? at.cols : at.rows + 0.4) + r * 0.15 + k * 0.03, 0.06, G.o({ w: 3, color: mu })); });
      if (at.writes != null) [0, 1, 2].forEach((r) => WB.arrow(x + 40, ry[r] + 25, x + 186, ry[r] + 25, at.writes + r * 0.12, 0.25, G.o({ w: 5, head: 16 })));
      if (at.many != null) G.text('very many columns', x + 560, y + 70 - 4, at.many, { align: 'center', size: 38, color: mu }); },
    graph(at, G) { G = gg(G); const c = CELLS[3], x = c.x, y = c.y;
      G.text('graph', x + 30, y + 16, at.title, { size: 54 });
      const N = [[220, 150], [420, 110], [640, 160], [330, 280], [560, 290], [760, 260]].map(([a, b]) => [x + a, y + b]);
      const L = [[0, 1], [1, 2], [0, 3], [1, 3], [3, 4], [2, 4], [2, 5], [4, 5]];
      if (at.links != null) L.forEach(([a, b], k) => WB.line(N[a][0], N[a][1], N[b][0], N[b][1], at.links + k * 0.12, 0.25, G.o({ w: 5, color: mu })));
      N.forEach(([cx, cy], k) => { const el = WB.circle(cx, cy, 34, at.things + k * 0.12, 0.3, G.o({ w: 6 })); el.setAttribute('fill', 'var(--ground)'); el.parentNode.appendChild(el); });
      if (at.thingsL != null) G.text('things', x + 110, y + 220, at.thingsL, { align: 'center', size: 40, color: mu });
      if (at.linksL != null) G.text('links', x + 790, y + 120, at.linksL, { align: 'center', size: 40, color: mu }); },
  };
  // The finished state of every family (for later scenes in the grid), drawn at t (fast).
  const FAMDONE = {
    kv: (t) => ({ title: t, table: t, give: t, get: t, fast: t, simple: t }),
    doc: (t) => ({ title: t, rec: t, list: t, nest: t, self: t, listL: t, nestL: t }),
    wide: (t) => ({ title: t, rows: t, cols: t, writes: t, many: t }),
    graph: (t) => ({ title: t, things: t, links: t, thingsL: t, linksL: t }),
  };

  // ---- the mini pipeline strip (s18-s20): six boxes along the top. at: time for the whole strip (drawn left to right).
  const STRIPX = [100, 400, 700, 1000, 1300, 1600], STRIPN = ['sources', 'collect', 'clean', 'chunk', 'embed', 'index'], SW = 220, SH = 84, SY = 70;
  function strip(t0, G, o = {}) {
    G = gg(G); const sp = o.fast ? 0.3 : 1, boxes = {};
    STRIPN.forEach((n, k) => { const x = STRIPX[k], t = t0 + k * 0.25 * sp;
      WB.rect(x, SY, SW, SH, t, 0.4 * sp, G.o({ w: 5 }));
      boxes[n] = { x, y: SY, w: SW, h: SH };
      G.text(n, x + SW / 2, SY + SH / 2 - 24, t + 0.2 * sp, { align: 'center', size: 38, dur: o.fast ? 0.2 : undefined });
      if (k) WB.arrow(x - 70, SY + SH / 2, x - 8, SY + SH / 2, t - 0.05, 0.2 * sp, G.o({ w: 4, head: 14 })); });
    return boxes;
  }

  window.SC = { fader, idx, dashLine, dashRect, glow, dot, person, bubble, key, stopwatch, lock, lens, scrib, clip, bolt, undo,
    table, DOCCOLS, DOCW, CHCOLS, CHW, IDS, CHIDS, book, sheet, folder, tableIcon, folderIcon, kvIcon, graphIcon, wideIcon,
    CELLS, grid, FAM, FAMDONE, strip, STRIPX, STRIPN, SW, SH, SY, mu, P, NOG };
})();
