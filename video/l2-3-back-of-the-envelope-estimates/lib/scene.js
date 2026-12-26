// Project-only drawings for Lesson 2.3 (load after draw.js; sync.sh never touches this file).
// The visual thread: the back of an envelope, where every estimate is written one line at a time.
(function () {
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)';

  // A fade layer: an SVG group plus the HTML labels drawn in it.
  function layer() {
    const g = WB.group(), els = [];
    const L = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }),
      text: (s, x, y, t0, o) => { const el = WB.text(s, x, y, t0, o); els.push(el); return el; },
      k: (el) => { if (el) els.push(el); return el; },
      set(op, tf) { g.style.opacity = op; els.forEach((el) => (el.style.opacity = op)); if (tf) g.setAttribute('transform', tf); } };
    return L;
  }
  // Fade value from keyframes [[t, value, dur], ...] starting at 1.
  function fadeKeys(t, ks) { let v = 1; for (const [t1, to, d = 0.6] of ks) v += (to - v) * MG.prog(t, t1, d, 'inOutCubic'); return v; }

  // Measured span of a text element: [left, right, top, bottom] in stage pixels.
  function span(el) {
    const w = el.offsetWidth, h = el.offsetHeight, x = parseFloat(el.style.left), y = parseFloat(el.style.top);
    const left = el.style.transform.includes('-50%') ? x - w / 2 : x;
    return [left, left + w, y, y + h];
  }
  // Underline a text element (measured), drawn at t0.
  function under(el, t0, o = {}) {
    const [l, r, , b] = span(el), pad = o.pad == null ? 6 : o.pad;
    return WB.line(l - pad, b + (o.dy || 4), r + pad, b + (o.dy || 4) - 3, t0, o.dur || 0.4, { w: 7, ...o });
  }
  // Ring around a text element (measured), drawn at t0.
  function ring(el, t0, o = {}) {
    const [l, r, top, b] = span(el);
    return WB.circle((l + r) / 2, (top + b) / 2 + 4, (r - l) / 2 + (o.px || 34), t0, o.dur || 0.6, { ry: (b - top) / 2 + (o.py || 16), w: 7, amp: 3, ...o });
  }

  // The front of an envelope (flap lines meeting in the middle).
  function envelope(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.6, P(o, { w: o.w || 7 }));
    WB.poly([[x, y], [x + w / 2, y + h * 0.56], [x + w, y]], t0 + 0.5, 0.45, P(o, { amp: 1 }));
    WB.line(x, y + h, x + w * 0.4, y + h * 0.45, t0 + 0.8, 0.25, P(o, { w: 4, color: mu }));
    WB.line(x + w, y + h, x + w * 0.6, y + h * 0.45, t0 + 0.9, 0.25, P(o, { w: 4, color: mu }));
  }
  // The back of an envelope: the working sheet. Rows of working start at y + 70; returns row(i) -> y.
  function sheet(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.6, P(o, { w: o.w || 6 }));
    WB.poly([[x, y], [x + w / 2, y + 44], [x + w, y]], t0 + 0.4, 0.4, P(o, { w: 4, color: mu, amp: 0.8 }));
    if (o.fill !== false) WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.3, 0.5, 'var(--tint)', { opacity: 0.08, parent: o.parent });
    return (i) => y + 70 + i * (o.gap || 100);
  }
  // A pen, lying at an angle; tip at (x, y).
  function pen(x, y, t0, o = {}) {
    const L = o.len || 220, a = -0.7, ux = Math.cos(a), uy = Math.sin(a), nx = -uy * 14, ny = ux * 14;
    const bx = x + ux * 40, by = y + uy * 40, ex = x + ux * L, ey = y + uy * L;
    WB.poly([[bx + nx, by + ny], [ex + nx, ey + ny], [ex - nx, ey - ny], [bx - nx, by - ny]], t0, 0.4, P(o, { closed: true, amp: 0.6 }));
    WB.poly([[bx + nx, by + ny], [x, y], [bx - nx, by - ny]], t0 + 0.35, 0.2, P(o, { amp: 0.4 }));
  }
  // A robot head: the language model.
  function robot(cx, cy, s, t0, o = {}) {
    const w = 120 * s, h = 96 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.45, P(o));
    WB.line(cx, cy - h / 2, cx, cy - h / 2 - 26 * s, t0 + 0.35, 0.15, P(o, { w: 5 }));
    WB.circle(cx, cy - h / 2 - 34 * s, 8 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    WB.circle(cx - 26 * s, cy - 8 * s, 11 * s, t0 + 0.5, 0.15, P(o, { w: 5 }));
    WB.circle(cx + 26 * s, cy - 8 * s, 11 * s, t0 + 0.55, 0.15, P(o, { w: 5 }));
    WB.line(cx - 24 * s, cy + 24 * s, cx + 24 * s, cy + 24 * s, t0 + 0.6, 0.15, P(o, { w: 5 }));
  }
  // A small person (head + body), feet at y.
  function mini(x, y, s, t0, o = {}) {
    const r = 16 * s, c = P(o, { w: o.w || 5, amp: 0.5 });
    WB.circle(x, y - 70 * s - r, r, t0, 0.2, c);
    WB.line(x, y - 70 * s, x, y - 30 * s, t0 + 0.12, 0.12, c);
    WB.poly([[x - 18 * s, y], [x, y - 30 * s], [x + 18 * s, y]], t0 + 0.2, 0.12, c);
    WB.line(x - 20 * s, y - 56 * s, x + 20 * s, y - 56 * s, t0 + 0.26, 0.1, c);
  }
  // A row of chunk blocks (tokens laid out), each w wide.
  function blocks(x, y, n, w, h, t0, dt, o = {}) { for (let k = 0; k < n; k++) WB.rect(x + k * w, y, w - 8, h, t0 + k * dt, 0.25, P(o, { w: o.w || 5 })); }
  // A sun and a moon (day / night).
  function sun(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; WB.line(cx + Math.cos(a) * (r + 12), cy + Math.sin(a) * (r + 12), cx + Math.cos(a) * (r + 32), cy + Math.sin(a) * (r + 32), t0 + 0.3 + k * 0.04, 0.1, P(o, { w: 5 })); }
  }
  function moon(cx, cy, r, t0, o = {}) {
    const x1 = cx + r * 0.5, y1 = cy - r * 0.866, y2 = cy + r * 0.866, rr = r * 0.95;
    WB.path(`M${x1} ${y1} A${r} ${r} 0 1 0 ${x1} ${y2} A${rr} ${rr} 0 0 1 ${x1} ${y1}`, t0, 0.6, P(o));
  }
  // A small server rack unit.
  function rack(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o));
    WB.line(x + w * 0.15, y + h / 2, x + w * 0.55, y + h / 2, t0 + 0.3, 0.15, P(o, { w: 4 }));
    WB.circle(x + w * 0.8, y + h / 2, 5, t0 + 0.4, 0.1, P(o, { w: 4 }));
  }
  // A calculator.
  function calc(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    WB.rect(x + w * 0.12, y + h * 0.08, w * 0.76, h * 0.2, t0 + 0.4, 0.3, P(o, { w: 5 }));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      WB.rect(x + w * (0.12 + c * 0.27), y + h * (0.38 + r * 0.19), w * 0.2, h * 0.12, t0 + 0.6 + (r * 3 + c) * 0.04, 0.12, P(o, { w: 4 }));
  }
  // A bar that grows from (x, y) to the right, length L at p = 1 (returns the SVG rect to set width on).
  function bar(x, y, h, color, parent) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    Object.entries({ x, y, height: h, width: 0, rx: 4, fill: color || 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0.35; (parent || WB.group()).appendChild(el); return el;
  }


  // The four conversions, as a strip of icons at the top (s04-s08). Icons and labels live in one SVG group, so a
  // scene can scale the whole strip (s04 shows it large in the middle; s05 shrinks it to the top).
  const CX = [600, 840, 1080, 1320], CL = ['time', 'storage', 'text', 'numbers'];
  function svgText(str, x, y, size, parent, o = {}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    Object.entries({ x, y, 'text-anchor': 'middle', 'font-size': size, fill: o.color || 'var(--ink)', 'font-weight': 700 }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.fontFamily = 'var(--hand)'; el.textContent = str; el.style.opacity = 0; parent.appendChild(el); return el;
  }
  function conv(at, o = {}) {
    const g = WB.group(), q = (e = {}) => ({ w: 5, parent: g, ...e }), labels = [], tints = [];
    const ts = [].concat(at); const T = (i) => (ts.length > 1 ? ts[i] : ts[0] + i * 0.15);
    CX.forEach((cx, i) => {
      const t = T(i), tint = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      Object.entries({ x: cx - 105, y: 56, width: 210, height: 170, rx: 10, fill: 'var(--tint)' }).forEach(([k, v]) => tint.setAttribute(k, v));
      tint.style.opacity = 0; g.insertBefore(tint, g.firstChild); tints.push(tint);
      if (i === 0) { WB.circle(cx, 120, 42, t, 0.35, q()); WB.line(cx, 120, cx, 92, t + 0.25, 0.12, q({ w: 4 })); WB.line(cx, 120, cx + 22, 120, t + 0.3, 0.12, q({ w: 4 })); }
      if (i === 1) DRAW.db(cx, 88, 96, 52, t, q());
      if (i === 2) DRAW.doc(cx - 36, 74, 72, 92, t, q({ lines: 3 }));
      if (i === 3) [0, 1, 2, 3].forEach((k) => WB.rect(cx - 56 + k * 28, 98, 24, 44, t + k * 0.06, 0.15, q({ w: 4 })));
      labels.push([svgText(CL[i], cx, 208, 36, g, { color: 'var(--muted)' }), t + 0.25]);
    });
    return { g, labels, tints, apply(t, active, hiAt) {
      labels.forEach(([el, t0]) => (el.style.opacity = MG.prog(t, t0, 0.3)));
      tints.forEach((r, i) => (r.style.opacity = i === active ? 0.3 * MG.prog(t, hiAt, 0.5) : 0));
    } };
  }

  // The worked-example layout (s11-s17): heading at the top, picture on the left, working on the envelope's back
  // on the right. W.line(i, str, t0, o) writes row i of the working.
  function work(heading, t0, o = {}) {
    const x = o.x || 900, y = o.y || 150, w = o.w || 940, h = o.h || 720, gap = o.gap || 100;
    const hd = WB.text(heading, o.hx || 450, 54, t0, { align: 'center', size: 56, color: 'var(--muted)', dur: o.hdur });
    const row = sheet(x, y, w, h, t0 + (o.sd || 0), { parent: o.parent, gap, fill: o.fill });
    return { hd, row, x, y, w, h,
      line(i, str, t, e = {}) { return WB.text(str, x + 50, row(i) - 8, t, { size: 48, cps: 30, ...e }); } };
  }

  // A day of questions as dots (s15-s16): 68 dots over 17 columns along a day axis. even = spread flat (4 a column);
  // busy = bunched into the working morning. Returns { dots, even, busy, place(p) } (p = 0 even .. 1 busy).
  function dayDots(parent) {
    const NS = 'http://www.w3.org/2000/svg', X = (c) => 140 + c * 40, Y = (r) => 780 - r * 24;
    const H = [0, 0, 0, 0, 1, 3, 9, 12, 8, 6, 6, 7, 5, 4, 3, 2, 2], even = [], busy = [];
    for (let c = 0; c < 17; c++) for (let r = 0; r < 4; r++) even.push([X(c), Y(r)]);
    H.forEach((h, c) => { for (let r = 0; r < h; r++) busy.push([X(c), Y(r)]); });
    const dots = even.map(() => { const d = document.createElementNS(NS, 'circle'); d.setAttribute('r', 9); d.setAttribute('fill', 'var(--ink)'); d.style.opacity = 0; parent.appendChild(d); return d; });
    return { dots, even, busy, X, Y, place(p, show = 1) { dots.forEach((d, i) => {
      const q = MG.ease.inOutCubic(Math.min(1, Math.max(0, p * 1.4 - (i % 17) * 0.024)));
      d.setAttribute('cx', (even[i][0] + (busy[i][0] - even[i][0]) * q).toFixed(1));
      d.setAttribute('cy', (even[i][1] + (busy[i][1] - even[i][1]) * q).toFixed(1));
      d.style.opacity = typeof show === 'function' ? show(i) : show; }); } };
  }

  window.SC = { layer, fadeKeys, span, under, ring, envelope, sheet, pen, robot, mini, blocks, sun, moon, rack, calc, bar, mu, conv, work, svgText, dayDots };
})();
