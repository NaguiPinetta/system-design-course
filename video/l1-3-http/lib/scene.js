// Lesson 1.3 drawings shared by several shots (project-only; not a kit file, sync.sh leaves it alone).
// Load after wb.js and draw.js. Everything takes a start time t0 and draws with WB, so it stays a function of t.
// Generic helpers copied from l0-3 (dashed shapes, fader, browser, padlock, queue, magnifier).
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)';

  function dashLine(x1, y1, x2, y2, t0, dur, o = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1), dash = o.dash || 24, gap = o.gap || 16;
    const n = Math.max(1, Math.floor((len + gap) / (dash + gap))), step = (len - n * dash) / Math.max(1, n - 1) + dash;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    for (let k = 0; k < n; k++) {
      const a = k * (n > 1 ? step : 0), b = a + dash;
      WB.line(x1 + ux * a, y1 + uy * a, x1 + ux * Math.min(len, b), y1 + uy * Math.min(len, b), t0 + (dur * k) / n, Math.max(0.06, dur / n), P(o, { amp: 0.6 }));
    }
  }
  function dashArrow(x1, y1, x2, y2, t0, dur, o = {}) {
    const L = o.head || 20, a = Math.atan2(y2 - y1, x2 - x1);
    dashLine(x1, y1, x2 - Math.cos(a) * 4, y2 - Math.sin(a) * 4, t0, dur, o);
    WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.18, P(o, { amp: 0.6 }));
  }

  // Groups that fade out (or dim) together, SVG strokes and HTML labels alike.
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }), k: (el) => (el && els.push(el), el),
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

  // A browser window: frame, top bar, three dots, address bar. Returns the content area.
  function browser(x, y, w, h, t0, o = {}) {
    const s = o.d == null ? 1 : o.d;
    WB.rect(x, y, w, h, t0, 0.7 * s, P(o, { w: o.w || 7 }));
    WB.line(x, y + 70, x + w, y + 70, t0 + 0.5 * s, 0.3 * s, P(o));
    [0, 1, 2].forEach((k) => WB.circle(x + 40 + k * 36, y + 35, 10, t0 + (0.6 + k * 0.08) * s, 0.15, P(o, { w: 4 })));
    if (o.bar !== false) WB.rect(x + 170, y + 16, Math.min(620, w - 220), 38, t0 + 0.7 * s, 0.3 * s, P(o, { w: 4, color: mu }));
    return { x: x + 20, y: y + 90, w: w - 40, h: h - 110 };
  }
  // A padlock: shackle on top of a body whose top edge is at y.
  function lock(cx, y, s, t0, o = {}) {
    const a = 30 * s, b = 50 * s, h = 64 * s;
    WB.path(`M${cx - a} ${y} L${cx - a} ${y - 16 * s} A${a} ${a} 0 0 1 ${cx + a} ${y - 16 * s} L${cx + a} ${y}`, t0, 0.35, P(o));
    WB.rect(cx - b, y, 2 * b, h, t0 + 0.25, 0.35, P(o)); WB.circle(cx, y + h * 0.42, 7 * s, t0 + 0.55, 0.15, P(o, { w: 4 }));
  }
  function queue(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    for (let k = 1; k < n; k++) WB.line(x + (w * k) / n, y + 6, x + (w * k) / n, y + h - 6, t0 + 0.4 + k * 0.06, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 2) }));
  }
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  // Speech bubble with a tail ending at (tx, ty).
  function bubble(x, y, w, h, tx, ty, t0, o = {}) {
    const bx = Math.max(x + 30, Math.min(x + w - 90, tx - 30));
    if (ty > y + h) WB.poly([[bx, y + h], [x, y + h], [x, y], [x + w, y], [x + w, y + h], [bx + 60, y + h], [tx, ty], [bx, y + h]], t0, o.dur || 0.6, P(o, { amp: 1.4 }));
    else WB.poly([[bx, y], [x, y], [x, y + h], [x + w, y + h], [x + w, y], [bx + 60, y], [tx, ty], [bx, y]], t0, o.dur || 0.6, P(o, { amp: 1.4 }));
  }
  // A key (the access token): ring on the left, shaft and two teeth to the right. Size s (1 = 130 px long).
  function key(x, y, s, t0, o = {}) {
    WB.circle(x + 22 * s, y, 22 * s, t0, 0.3, P(o));
    WB.line(x + 44 * s, y, x + 130 * s, y, t0 + 0.25, 0.2, P(o));
    WB.line(x + 104 * s, y, x + 104 * s, y + 22 * s, t0 + 0.4, 0.12, P(o));
    WB.line(x + 124 * s, y, x + 124 * s, y + 18 * s, t0 + 0.48, 0.12, P(o));
  }
  // A tinted rectangle that fades rather than wipes (the scene sets its opacity); returns the element.
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }

  // The HTTP message card (request or response): outer box, labelled rows. rows = [[name, height], ...].
  // Returns { rows: [{ name, y, h, cy }], vx (x where values start), x, y, w, H, els }.
  // o.d scales draw times (small = fast redraw), o.parent / o.k collect strokes and labels.
  const REQ = [['method', 130], ['address', 130], ['headers', 170], ['body', 190]];
  const RES = [['status', 150], ['headers', 170], ['body', 190]];
  function card(x, y, w, rows, t0, o = {}) {
    const s = o.d == null ? 1 : o.d, lw = o.lw || 230, size = o.size || 40, H = rows.reduce((a, r) => a + r[1], 0), els = [];
    const q = (e = {}) => P({ parent: o.parent }, { w: 6, ...e });
    const tx = (str, xx, yy, t, e = {}) => { const el = WB.text(str, xx, yy, t, { size, dur: Math.max(0.15, 0.4 * s), ...e }); els.push(el); if (o.k) o.k(el); return el; };
    WB.rect(x, y, w, H, t0, 0.6 * s, q({ w: 7 }));
    WB.line(x + lw, y + 8, x + lw, y + H - 8, t0 + 0.4 * s, 0.3 * s, q({ w: 4, color: mu }));
    const out = []; let yy = y;
    rows.forEach(([name, h], i) => {
      const ti = t0 + (o.rowAt && o.rowAt[i] != null ? o.rowAt[i] : (0.5 + i * 0.35) * s);
      if (i > 0) WB.line(x + 8, yy, x + w - 8, yy, ti - 0.1, 0.3 * s, q({ w: 4 }));
      tx(name, x + 24, yy + h / 2 - size * 0.62, ti, { color: mu });
      out.push({ name, y: yy, h, cy: yy + h / 2 }); yy += h;
    });
    return { rows: out, vx: x + lw + 26, x, y, w, H, els };
  }
  // A small message icon (the card in miniature) for things that travel: box with n lines. Returns its group.
  function mini(x, y, w, h, n, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.rect(x, y, w, h, t0, 0.3, { w: 5, ...o, parent: g });
    for (let k = 0; k < n; k++) WB.line(x + 12, y + (h * (k + 1)) / (n + 1), x + w - 12 - (k === n - 1 ? w * 0.3 : 0), y + (h * (k + 1)) / (n + 1), t0 + 0.2 + k * 0.06, 0.12, { w: 4, color: mu, parent: g });
    return g;
  }
  // A small framed tag ("Module 8"): text in a box. Width is estimated from the text.
  function tag(str, cx, y, t0, o = {}) {
    const size = o.size || 40, w = str.length * size * 0.52 + 44;
    WB.rect(cx - w / 2, y, w, size * 1.5, t0, 0.4, P(o, { w: 5, color: o.color || 'var(--ink)' }));
    return WB.text(str, cx, y + size * 0.12, t0 + 0.25, { align: 'center', size, color: o.textColor });
  }
  // A chat window: frame, top bar, one bubble of text lines. Returns the content area.
  function chat(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.6, P(o, { w: 7 }));
    WB.line(x, y + 50, x + w, y + 50, t0 + 0.4, 0.2, P(o, { w: 5 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 26 + k * 26, y + 25, 7, t0 + 0.5 + k * 0.05, 0.12, P(o, { w: 4 })));
    return { x: x + 16, y: y + 66, w: w - 32, h: h - 82 };
  }
  // The client on the left and the server on the right, used by every "conversation" scene (same seed and place).
  const CL = { x: 120, y: 360, w: 340, h: 220 }, SV = { x: 1520, y: 330, w: 260, h: 300 };
  function ends(t0, o = {}) {
    const s = o.d == null ? 1 : o.d, els = [];
    WB.seed(901); DRAW.laptop(CL.x, CL.y, CL.w, CL.h, t0, { parent: o.parent });
    if (o.labels !== false) els.push(WB.text('client', CL.x + CL.w / 2, CL.y + CL.h + 60, t0 + 0.4 * s, { align: 'center', size: 44, dur: 0.3 * s }));
    WB.seed(902); DRAW.server(SV.x, SV.y, SV.w, SV.h, t0 + 0.3 * s, { parent: o.parent, w: 7 });
    if (o.labels !== false) els.push(WB.text('server', SV.x + SV.w / 2, SV.y + SV.h + 20, t0 + 0.7 * s, { align: 'center', size: 44, dur: 0.3 * s }));
    WB.seed(o.seed || 77);
    return { els, CL, SV };
  }
  // A status-code card: a box with the code written big and its meaning below.
  function code(str, label, x, y, w, h, t0, o = {}) {
    const els = [];
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: 6 }));
    els.push(WB.text(str, x + w / 2, y + 14, t0 + 0.3, { align: 'center', size: o.size || 80, color: o.color, cls: o.cls }));
    if (label) els.push(WB.text(label, x + w / 2, y + h - 60, t0 + 0.6, { align: 'center', size: o.lsize || 38, color: mu }));
    if (o.k) els.forEach(o.k);
    return els;
  }


  // The request card used by s05-s09 (same place, same seed): x 120, y 190, w 820; values per row.
  const RC = { x: 120, y: 190, w: 820 };
  const RV = [[['POST', 48]], [['/v2/search', 44]], [['Authorization: token', 36], ['Content-Type: json', 36], ['Accept: json', 36]],
    [['{ "question": "...?",', 36], ['   "options": { ... } }', 36]]];
  // Value text positions: [row][line] -> [x, y].
  const rvAt = (c, r, l) => { const row = c.rows[r], n = RV[r].length, lh = 52, top = row.cy - (n * lh) / 2 + (lh - RV[r][l][1] * 1.15) / 2;
    return [c.vx, top + l * lh]; };
  // Draw the card with the values of the first n rows, fast (for scenes that continue the previous one).
  function reqCard(t0, n, o = {}) {
    WB.seed(950);
    const k = o.k || (() => {});
    const c = card(RC.x, RC.y, RC.w, REQ, t0, { d: o.d == null ? 0.3 : o.d, parent: o.parent, k });
    c.title = WB.text('request', RC.x + RC.w / 2, 96, t0, { align: 'center', size: 56, dur: 0.3 }); k(c.title);
    c.vals = [];
    for (let r = 0; r < n; r++) RV[r].forEach(([str, sz], l) => { const [x, y] = rvAt(c, r, l);
      const el = WB.text(str, x, y, t0 + 0.15 + r * 0.05, { size: sz, dur: 0.25 }); k(el); c.vals.push(el); });
    WB.seed(o.seed || 77);
    return c;
  }

  window.H = { dashLine, dashArrow, fader, browser, lock, queue, magnifier, bubble, key, glow, card, REQ, RES, mini, tag, chat, ends, CL, SV, code, mu, RC, RV, rvAt, reqCard };
})();
