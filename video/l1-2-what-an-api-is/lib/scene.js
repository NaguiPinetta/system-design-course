// Lesson 1.2 drawings shared by several shots (project-only; not a kit file, sync.sh leaves it alone).
// Load after wb.js and draw.js. Everything takes a start time t0 and draws with WB, so it stays a function of t.
// Generic helpers copied from l0-3 (dashed shapes, fader) and l0-2 (bubble, warn, refresh, dot).
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)';

  function dashLine(x1, y1, x2, y2, t0, dur, o = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1), dash = o.dash || 24, gap = o.gap || 16;
    const n = Math.max(1, Math.floor((len + gap) / (dash + gap))), step = (len - n * dash) / Math.max(1, n - 1) + dash;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len, out = [];
    for (let k = 0; k < n; k++) {
      const a = k * (n > 1 ? step : 0), b = a + dash;
      out.push(WB.line(x1 + ux * a, y1 + uy * a, x1 + ux * Math.min(len, b), y1 + uy * Math.min(len, b), t0 + (dur * k) / n, Math.max(0.06, dur / n), P(o, { amp: 0.6 })));
    }
    return out;
  }
  function dashArrow(x1, y1, x2, y2, t0, dur, o = {}) {
    const L = o.head || 20, a = Math.atan2(y2 - y1, x2 - x1);
    dashLine(x1, y1, x2 - Math.cos(a) * 4, y2 - Math.sin(a) * 4, t0, dur, o);
    WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.18, P(o, { amp: 0.6 }));
  }
  function dashRect(x, y, w, h, t0, dur, o = {}) {
    const per = 2 * (w + h), d = (s) => (dur * s) / per;
    dashLine(x, y, x + w, y, t0, d(w), o); dashLine(x + w, y, x + w, y + h, t0 + d(w), d(h), o);
    dashLine(x + w, y + h, x, y + h, t0 + d(w + h), d(w), o); dashLine(x, y + h, x, y, t0 + d(2 * w + h), d(h), o);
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

  // Speech bubble with a tail ending at (tx, ty).
  function bubble(x, y, w, h, tx, ty, t0, o = {}) {
    const bx = Math.max(x + 30, Math.min(x + w - 90, tx - 30));
    if (ty > y + h) WB.poly([[bx, y + h], [x, y + h], [x, y], [x + w, y], [x + w, y + h], [bx + 60, y + h], [tx, ty], [bx, y + h]], t0, o.dur || 0.6, P(o, { amp: 1.4 }));
    else WB.poly([[bx, y], [x, y], [x, y + h], [x + w, y + h], [x + w, y], [bx + 60, y], [tx, ty], [bx, y]], t0, o.dur || 0.6, P(o, { amp: 1.4 }));
  }
  // Warning triangle with "!".
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 46 * s], [cx + 52 * s, cy + 40 * s], [cx - 52 * s, cy + 40 * s]], t0, 0.45, P(o, { closed: true, amp: 1 }));
    return WB.text('!', cx, cy - 36 * s, t0 + 0.35, { align: 'center', size: Math.max(34, Math.round(60 * s)), color: o.color, dur: 0.15 });
  }
  // Circular "again" arrow.
  function refresh(cx, cy, r, t0, o = {}) {
    const a0 = -0.3, a1 = a0 + 5.0;
    const pts = [...Array(25)].map((_, k) => { const a = a0 + (a1 - a0) * k / 24; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.8), t0, 0.5, P(o));
    const [ex, ey] = pts[24], ta = a1 + Math.PI / 2, L = r * 0.45;
    WB.poly([[ex - L * Math.cos(ta - 0.6), ey - L * Math.sin(ta - 0.6)], [ex, ey], [ex - L * Math.cos(ta + 0.6), ey - L * Math.sin(ta + 0.6)]], t0 + 0.5, 0.15, P(o, { amp: 0.4 }));
  }
  function lock(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 34 * s, cy - 10 * s, 68 * s, 56 * s, t0, 0.35, P(o));
    WB.path(`M${cx - 20 * s} ${cy - 10 * s} L${cx - 20 * s} ${cy - 30 * s} A${20 * s} ${20 * s} 0 0 1 ${cx + 20 * s} ${cy - 30 * s} L${cx + 20 * s} ${cy - 10 * s}`, t0 + 0.3, 0.3, P(o));
    WB.circle(cx, cy + 16 * s, 5 * s, t0 + 0.55, 0.15, P(o, { w: 4 }));
  }
  function magnifier(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 4 }));
  }
  function envelope(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    WB.poly([[x, y], [x + w / 2, y + h * 0.48], [x + w, y]], t0 + 0.4, 0.35, P(o, { amp: 1 }));
  }
  // A dot that travels along a polyline: returns update(t, t0, dur).
  function dot(pts, o = {}) {
    const g = o.parent || WB.group(), c = document.createElementNS(NS, 'circle');
    c.setAttribute('r', o.r || 14); c.setAttribute('fill', o.color || 'var(--accent)'); g.appendChild(c);
    const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = seg.reduce((a, b) => a + b, 0);
    return (t, t0, dur, stay = false) => {
      const p = MG.prog(t, t0, dur, 'inOutSine');
      c.style.visibility = t >= t0 && (stay || t <= t0 + dur + 0.2) ? 'visible' : 'hidden';
      let d = p * tot, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const f = seg[i] ? Math.min(1, d / seg[i]) : 0;
      c.setAttribute('cx', pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f); c.setAttribute('cy', pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f);
      return c;
    };
  }
  // A tinted rect that fades rather than wipes; set .style.opacity in render.
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }

  // ---- lesson drawings ----
  // A program: a window (frame + title bar + dots) with a label in its body. Returns the label element.
  function program(x, y, w, h, label, t0, o = {}) {
    const d = o.d == null ? 1 : o.d;
    WB.rect(x, y, w, h, t0, 0.5 * d, P(o, { w: o.w || 6 }));
    WB.line(x, y + 44, x + w, y + 44, t0 + 0.4 * d, 0.2 * d, P(o, { w: 4 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 26 + k * 26, y + 22, 7, t0 + 0.5 * d + k * 0.05, 0.12, P(o, { w: 4 })));
    if (!label) return null;
    const size = o.size || 44;
    return WB.text(label, x + w / 2, y + 44 + (h - 44) / 2 - size * 0.62, t0 + 0.35 * d, { align: 'center', size, color: o.color, dur: o.ldur });
  }
  // The API: a tinted tab on a box's edge (side 'l', 'r', 't' or 'b'), centred at (cx, cy). Returns the label.
  function socket(cx, cy, side, t0, o = {}) {
    const vert = side === 'l' || side === 'r', w = vert ? 70 : 120, h = vert ? 120 : 70;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.35, P(o, { w: o.w || 5, color: o.color }));
    WB.fill(cx - w / 2 + 3, cy - h / 2 + 3, w - 6, h - 6, t0 + 0.25, 0.3, 'var(--tint)', { opacity: o.op || 0.45, parent: o.parent });
    if (o.label === false) return null;
    const lab = o.label || 'API';
    if (vert) return WB.text(lab, cx + (side === 'l' ? -46 : 46), cy - 25, t0 + 0.3, { align: 'center', size: 36, dur: 0.2, color: o.lc });
    return WB.text(lab, cx, cy - 22, t0 + 0.3, { align: 'center', size: 36, dur: 0.2, color: o.lc });
  }
  // The four-part contract card: a page with four rows, each with an icon and a name.
  // o.times[k]: when row k appears (default t0 + k * 0.5 * d). Returns { els, rows: [{y, cy, tx}], page }.
  const PARTS = ['operations', 'inputs', 'outputs', 'errors'];
  function card(x, y, w, rh, t0, o = {}) {
    const d = o.d == null ? 1 : o.d, g = o.parent, q = (e = {}) => P({ parent: g }, e), els = [];
    const top = o.title ? 96 : 30, h = top + rh * 4 + 20, c = 44;
    WB.poly([[x, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x, y + h], [x, y]], t0, 0.6 * d, q({ w: 6 }));
    WB.poly([[x + w - c, y], [x + w - c, y + c], [x + w, y + c]], t0 + 0.5 * d, 0.2 * d, q({ w: 4 }));
    if (o.title) els.push(WB.text(o.title, x + w / 2, y + 20, t0 + 0.3 * d, { align: 'center', size: o.titleSize || 48, dur: Math.max(0.2, 0.6 * d) }));
    const rows = [], names = o.names || PARTS;
    for (let k = 0; k < 4; k++) {
      const ry = y + top + k * rh, cy = ry + rh / 2, tk = o.times && o.times[k] != null ? o.times[k] : t0 + (0.6 + k * 0.4) * d;
      if (k > 0) WB.line(x + 24, ry, x + w - 24, ry, tk - 0.2 * d, 0.3 * d, q({ w: 3, color: mu }));
      const ix = x + 58, s = Math.min(1, rh / 110);
      if (k === 0) { // a question: what can I ask for
        WB.circle(ix, cy - 4, 28 * s, tk, 0.3 * d, q({ w: 5 })); WB.poly([[ix - 14 * s, cy + 20 * s], [ix - 22 * s, cy + 36 * s], [ix + 2 * s, cy + 24 * s]], tk + 0.2 * d, 0.12, q({ w: 4, amp: 0.4 }));
        els.push(WB.text('?', ix, cy - 4 - 26 * s, tk + 0.2 * d, { align: 'center', size: 36, dur: 0.1 }));
      } else if (k === 1) { // arrow in
        WB.arrow(ix - 34 * s, cy, ix + 6 * s, cy, tk, 0.25 * d, q({ w: 5, head: 14 })); WB.poly([[ix + 30 * s, cy - 26 * s], [ix + 14 * s, cy - 26 * s], [ix + 14 * s, cy + 26 * s], [ix + 30 * s, cy + 26 * s]], tk + 0.15 * d, 0.2 * d, q({ w: 5, amp: 0.4 }));
      } else if (k === 2) { // arrow out
        WB.poly([[ix - 18 * s, cy - 26 * s], [ix - 34 * s, cy - 26 * s], [ix - 34 * s, cy + 26 * s], [ix - 18 * s, cy + 26 * s]], tk, 0.2 * d, q({ w: 5, amp: 0.4 })); WB.arrow(ix - 10 * s, cy, ix + 32 * s, cy, tk + 0.15 * d, 0.25 * d, q({ w: 5, head: 14 }));
      } else { // warning
        WB.poly([[ix, cy - 30 * s], [ix + 34 * s, cy + 26 * s], [ix - 34 * s, cy + 26 * s]], tk, 0.35 * d, q({ closed: true, w: 5, amp: 0.8, color: o.errColor }));
        els.push(WB.text('!', ix, cy - 24 * s, tk + 0.25 * d, { align: 'center', size: 36, dur: 0.1, color: o.errColor }));
      }
      const tx = x + 112;
      els.push(WB.text(names[k], tx, cy - (o.size || 44) * 0.62, tk + 0.1 * d, { size: o.size || 44, dur: Math.max(0.15, 0.4 * d), color: k === 3 ? o.errColor : undefined }));
      rows.push({ y: ry, cy, tx, t: tk });
    }
    return { els, rows, h };
  }
  // A menu card: page with a heading line and dish lines (each dish: name line + short muted line).
  function menu(x, y, w, h, t0, o = {}) {
    const d = o.d == null ? 1 : o.d, g = o.parent, q = (e = {}) => P({ parent: g }, e), els = [];
    WB.rect(x, y, w, h, t0, 0.6 * d, q({ w: 6 }));
    els.push(WB.text(o.title || 'menu', x + w / 2, y + 18, t0 + 0.4 * d, { align: 'center', size: 46, dur: Math.max(0.15, 0.4 * d) }));
    const n = o.dishes || 3, top = y + 100, step = (h - 130) / n;
    for (let k = 0; k < n; k++) {
      const yy = top + k * step, tk = (o.times && o.times[k]) || t0 + (0.6 + k * 0.2) * d;
      WB.line(x + 36, yy + 10, x + w * 0.62, yy + 10, tk, 0.25 * d, q({ w: 6 }));
      WB.circle(x + w - 48, yy + 10, 9, tk + 0.1 * d, 0.15, q({ w: 4 }));
      WB.line(x + 36, yy + 44, x + w * 0.78, yy + 44, tk + 0.15 * d, 0.25 * d, q({ w: 4, color: mu }));
    }
    return { els };
  }
  // A label in a rounded box ("chip"), left edge x, centred on cy. Width is measured from the label. Returns { el, w }.
  function chip(x, cy, str, t0, o = {}) {
    const size = o.size || 40, el = WB.text(str, x + 22, cy - size * 0.62, t0 + 0.15, { size, color: o.color, cls: o.cls, dur: o.ldur });
    const w = Math.ceil(el.getBoundingClientRect().width) + 44, h = size + 30;
    WB.rect(x, cy - h / 2, w, h, t0, 0.4, P(o, { w: o.w || 4, color: o.stroke || o.color }));
    if (o.fill) WB.fill(x + 3, cy - h / 2 + 3, w - 6, h - 6, t0 + 0.3, 0.3, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    return { el, w };
  }
  // Our pipeline (s11-s12): boundary, document path (ingestion, embedding, index), question path (answering, retrieval),
  // people and tools on the left. o.times: { boundary, ingestion, embedding, index, answering, retrieval, people } start times;
  // o.d scales every duration (small = quick redraw). Returns named points and the HTML labels drawn.
  function pipe(o = {}) {
    const d = o.d == null ? 1 : o.d, g = o.parent, q = (e = {}) => P({ parent: g }, e), ts = o.times || {}, els = [];
    const tx = (str, x, y, t, e = {}) => { const el = WB.text(str, x, y, t, { align: 'center', size: 40, dur: Math.max(0.12, 0.4 * d), ...e }); els.push(el); return el; };
    const B = (x, y, w, label, t) => { WB.rect(x, y, w, 100, t, 0.45 * d, q()); tx(label, x + w / 2, y + 24, t + 0.25 * d); };
    const tb = ts.boundary || 0;
    dashRect(400, 140, 1080, 725, tb, 1.2 * d, q({ w: 4, color: mu, dash: 18, gap: 12 }));
    tx('our pipeline', 940, 150, tb + 0.4 * d, { size: 44, color: mu });
    const ti = ts.ingestion || 0, te = ts.embedding || 0, tn = ts.index || 0;
    B(520, 230, 260, 'ingestion', ti);
    WB.arrow(790, 280, 870, 280, te - 0.15 * d, 0.25 * d, q({ w: 5, head: 16 }));
    B(880, 230, 270, 'embedding', te);
    WB.arrow(1160, 280, 1240, 280, tn - 0.15 * d, 0.25 * d, q({ w: 5, head: 16 }));
    DRAW.db(1340, 236, 170, 80, tn, { parent: g, w: 6 });
    tx('index', 1340, 346, tn + 0.4 * d);
    const ta = ts.answering || 0, tr = ts.retrieval || 0, tp = ts.people || 0;
    B(520, 580, 260, 'answering', ta);
    WB.arrow(790, 630, 862, 630, tr - 0.15 * d, 0.25 * d, q({ w: 5, head: 16 }));
    B(920, 580, 260, 'retrieval', tr);
    WB.arrow(1190, 590, 1275, 350, tr + 0.3 * d, 0.3 * d, q({ w: 5, head: 16 }));
    DRAW.person(150, 700, tp, { s: 0.8, parent: g, w: 6 });
    WB.rect(230, 600, 130, 60, tp + 0.3 * d, 0.35 * d, q({ w: 5 })); tx('tool', 295, 606, tp + 0.5 * d, { size: 38 });
    WB.arrow(370, 630, 462, 630, tp + 0.6 * d, 0.25 * d, q({ w: 5, head: 16 }));
    return { els, pt: { qapi: [505, 630], sapi: [905, 630], iapi: [505, 280], embed: [1150, 280], answer: [780, 630] } };
  }
  // Small ten-tool grid etc. use program(); a "tool" is a small box with a gear-ish cog: keep it a plain box.

  window.S = { dashLine, dashArrow, dashRect, fader, bubble, warn, refresh, lock, magnifier, envelope, dot, glow, program, socket, card, menu, chip, pipe, PARTS };
})();
