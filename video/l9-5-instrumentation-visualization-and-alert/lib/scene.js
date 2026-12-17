// Lesson 9.5 drawings shared by several shots (project-local; not a kit file, sync.sh leaves it alone).
// Load after wb.js and draw.js. Everything takes a start time t0 and draws with WB, so it stays a function of t.
// dashLine and fader are copied from l0-3's lib/l03.js.
(function () {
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

  // Groups that fade out (or dim) together, SVG strokes and HTML labels alike. Call F.apply(t) in render.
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

  // Heartbeat trace points from x1 to x2 around baseline yb, peak height a, n beats.
  function ecgPts(x1, x2, yb, a, n) {
    const bw = (x2 - x1) / n, pts = [[x1, yb]];
    for (let k = 0; k < n; k++) {
      const s = x1 + k * bw;
      pts.push([s + 0.3 * bw, yb], [s + 0.37 * bw, yb - 0.18 * a], [s + 0.44 * bw, yb], [s + 0.5 * bw, yb - a], [s + 0.57 * bw, yb + 0.45 * a],
        [s + 0.63 * bw, yb], [s + 0.78 * bw, yb - 0.12 * a], [s + 0.86 * bw, yb], [s + bw, yb]);
    }
    return pts;
  }
  function ecg(x1, x2, yb, a, n, t0, dur, o = {}) { return WB.poly(ecgPts(x1, x2, yb, a, n), t0, dur, P(o, { w: o.w || 5, amp: 0.3 })); }

  // Bedside monitor: screen, stand and a heartbeat line inside. Returns the screen box.
  function monitor(x, y, w, h, t0, o = {}) {
    const st = o.stand == null ? 50 : o.stand;
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    if (st > 0) {
      WB.line(x + w / 2, y + h, x + w / 2, y + h + st, t0 + 0.4, 0.15, P(o, { w: o.w || 7 }));
      WB.line(x + w * 0.3, y + h + st, x + w * 0.7, y + h + st, t0 + 0.5, 0.15, P(o, { w: o.w || 7 }));
    }
    if (o.ecg !== false) ecg(x + w * 0.07, x + w * 0.93, y + h * (o.base || 0.6), h * (o.peak || 0.42), o.beats || 2, t0 + 0.45, o.ecgDur || 0.7, P(o, { w: o.ecgW || 5, color: o.ecgColor }));
    return { x, y, w, h };
  }

  // Clipboard with a clip and n written lines.
  function clipboard(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: o.w || 7 }));
    WB.rect(x + w * 0.32, y - 16, w * 0.36, 36, t0 + 0.4, 0.25, P(o, { w: 5 }));
    const n = o.lines == null ? 3 : o.lines;
    for (let k = 0; k < n; k++) WB.line(x + w * 0.15, y + h * (0.32 + k * 0.2), x + w * (k === n - 1 ? 0.6 : 0.85), y + h * (0.32 + k * 0.2),
      t0 + 0.5 + k * 0.1, 0.18, P(o, { w: 4, color: mu }));
  }

  // A small trace: waterfall of bars (x offsets and widths in fractions of w). Draws bars only.
  function traceIcon(x, y, w, h, t0, o = {}) {
    const rows = o.rows || [[0, 0.3], [0.25, 0.25], [0.45, 0.55]], bh = h / (rows.length * 1.6);
    rows.forEach(([a, b], k) => WB.rect(x + a * w, y + k * bh * 1.6, b * w, bh, t0 + k * 0.15, 0.3, P(o, { w: o.w || 5 })));
  }

  // A bell (alarm). (cx, cy) is the bell's centre; s scales it (1 = about 90 px tall).
  function bell(cx, cy, s, t0, o = {}) {
    const p = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    WB.path(`M${p(-44, 30)} L${p(44, 30)} Q${p(30, 18)} ${p(30, -8)} Q${p(30, -44)} ${p(0, -46)} Q${p(-30, -44)} ${p(-30, -8)} Q${p(-30, 18)} ${p(-44, 30)}`,
      t0, 0.45, P(o, { w: o.w || 6 }));
    WB.circle(cx, cy + 40 * s, 8 * s, t0 + 0.4, 0.15, P(o, { w: Math.max(4, (o.w || 6) - 1) }));
    if (o.ring) [1, -1].forEach((d) => [0, 1].forEach((k) => {
      const r = (58 + k * 18) * s;
      WB.path(`M${cx + d * r * Math.cos(-0.5)} ${cy + r * Math.sin(-0.5)} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${cx + d * r * Math.cos(0.5)} ${cy + r * Math.sin(0.5)}`,
        t0 + 0.5 + k * 0.1, 0.15, P(o, { w: 5 }));
    }));
  }

  // Luggage tag (the correlation ID). Pointed end on the left with a hole. Returns the label element if o.label.
  function tag(x, y, w, h, t0, o = {}) {
    const n = h * 0.42;
    WB.poly([[x, y + h / 2], [x + n, y], [x + w, y], [x + w, y + h], [x + n, y + h]], t0, o.dur || 0.45, P(o, { closed: true, amp: 0.8, w: o.w || 6 }));
    WB.circle(x + n * 0.8, y + h / 2, Math.max(5, h * 0.09), t0 + 0.35, 0.15, P(o, { w: 4 }));
    if (o.fill) WB.fill(x + n + 4, y + 5, w - n - 9, h - 10, t0 + 0.3, 0.3, 'var(--tint)', { opacity: o.fill === true ? 0.35 : o.fill, parent: o.parent });
    if (o.label) return WB.text(o.label, x + n + (w - n) / 2, y + h / 2 - (o.size || 40) * 0.6, t0 + 0.3, { align: 'center', size: o.size || 40, color: o.color, dur: 0.25 });
  }

  // Magnifying glass: lens centre (x, y), radius r, handle down-right.
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }

  // Hospital bed seen from the side, with a patient lying in it. (x, y) = mattress top-left.
  function bed(x, y, w, t0, o = {}) {
    WB.line(x, y - 110, x, y + 120, t0, 0.3, P(o, { w: 8 }));                 // headboard
    WB.rect(x, y, w, 50, t0 + 0.2, 0.4, P(o));                                   // mattress
    WB.line(x + w, y - 40, x + w, y + 120, t0 + 0.45, 0.25, P(o, { w: 8 }));      // footboard
    WB.line(x + 30, y + 50, x + 30, y + 120, t0 + 0.6, 0.15, P(o)); WB.line(x + w - 30, y + 50, x + w - 30, y + 120, t0 + 0.65, 0.15, P(o));
    WB.rect(x + 20, y - 34, 110, 34, t0 + 0.7, 0.3, P(o, { w: 5 }));            // pillow
    WB.circle(x + 90, y - 58, 30, t0 + 0.9, 0.3, P(o));                          // head
    WB.path(WB.roughD([[x + 130, y - 4], [x + w * 0.45, y - 40], [x + w * 0.75, y - 32], [x + w - 12, y - 8]], 1.2), t0 + 1.1, 0.4, P(o)); // blanket
  }

  // Dashboard screen with a few panels (sparklines). Returns the screen box.
  function spark(x, y, w, h, t0, o = {}) {
    const n = 6, pts = [...Array(n + 1)].map((_, k) => [x + (w * k) / n, y + h * (0.25 + 0.5 * (0.5 + 0.5 * Math.sin(k * 1.7 + (o.ph || 0))))]);
    return WB.poly(pts, t0, o.dur || 0.4, P(o, { w: o.w || 4, amp: 0.6 }));
  }

  // A phone that buzzes (a page). Returns nothing.
  function phone(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + w * 0.35, y + h - 22, x + w * 0.65, y + h - 22, t0 + 0.35, 0.15, P(o, { w: 5 }));
    if (o.buzz !== false) [-1, 1].forEach((d) => [0, 1].forEach((k) => {
      const bx = d < 0 ? x - 24 - k * 22 : x + w + 24 + k * 22;
      WB.line(bx, y + h * 0.3, bx, y + h * 0.6, t0 + 0.45 + k * 0.1, 0.12, P(o, { w: 5 }));
    }));
  }

  // A ticket: rectangle with a dashed tear line near the left end.
  function ticket(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o, { w: o.w || 6 }));
    dashLine(x + w * 0.24, y + 8, x + w * 0.24, y + h - 8, t0 + 0.4, 0.25, P(o, { w: 4, dash: 12, gap: 10 }));
  }

  // Calendar page.
  function calendar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    WB.line(x, y + h * 0.25, x + w, y + h * 0.25, t0 + 0.35, 0.2, P(o, { w: 5 }));
    [0.3, 0.7].forEach((f, k) => WB.line(x + w * f, y - 16, x + w * f, y + 14, t0 + 0.45 + k * 0.08, 0.12, P(o, { w: 6 })));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) WB.circle(x + w * (0.18 + c * 0.21), y + h * (0.45 + r * 0.18), 4, t0 + 0.55 + (r * 4 + c) * 0.02, 0.08, P(o, { w: 4, color: mu }));
  }

  // A key (secret).
  function key(x, y, s, t0, o = {}) {
    WB.circle(x, y, 26 * s, t0, 0.3, P(o));
    WB.line(x + 26 * s, y, x + 120 * s, y, t0 + 0.25, 0.2, P(o));
    WB.line(x + 96 * s, y, x + 96 * s, y + 24 * s, t0 + 0.4, 0.1, P(o)); WB.line(x + 116 * s, y, x + 116 * s, y + 30 * s, t0 + 0.45, 0.1, P(o));
  }

  // A processor chip with pins.
  function chip(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 50 * s, cy - 50 * s, 100 * s, 100 * s, t0, 0.4, P(o));
    WB.rect(cx - 22 * s, cy - 22 * s, 44 * s, 44 * s, t0 + 0.3, 0.25, P(o, { w: 4 }));
    [-25, 0, 25].forEach((d, k) => {
      const tt = t0 + 0.4 + k * 0.05;
      WB.line(cx + d * s, cy - 50 * s, cx + d * s, cy - 70 * s, tt, 0.08, P(o, { w: 4 })); WB.line(cx + d * s, cy + 50 * s, cx + d * s, cy + 70 * s, tt, 0.08, P(o, { w: 4 }));
      WB.line(cx - 50 * s, cy + d * s, cx - 70 * s, cy + d * s, tt, 0.08, P(o, { w: 4 })); WB.line(cx + 50 * s, cy + d * s, cx + 70 * s, cy + d * s, tt, 0.08, P(o, { w: 4 }));
    });
  }

  // A small "z z z" (sleep / ignore). Returns the text elements.
  function zzz(x, y, t0, o = {}) {
    return [0, 1, 2].map((k) => WB.text('z', x + k * 34, y - k * 46, t0 + k * 0.3, { size: 44 + k * 12, dur: 0.15, color: o.color }));
  }

  // A speech bubble with a tail pointing down-left to (tx, ty).
  function bubble(x, y, w, h, tx, ty, t0, o = {}) {
    WB.poly([[x + w * 0.18, y + h], [x, y + h], [x, y], [x + w, y], [x + w, y + h], [x + w * 0.32, y + h], [tx, ty], [x + w * 0.18, y + h]], t0, 0.6, P(o, { amp: 1 }));
  }

  window.S = { P, mu, dashLine, fader, ecgPts, ecg, monitor, clipboard, traceIcon, bell, tag, magnifier, bed, spark, phone, ticket, calendar, key, chip, zzz, bubble };
})();

// The three rule cards (s15) in miniature at the top right; card `k` is tinted. Thread for s16-s18.
(function () {
  function rules(k, t0) {
    [0, 1, 2].forEach((j) => { const x = 1600 + j * 90;
      WB.rect(x, 64, 70, 88, t0 + j * 0.12, 0.3, { w: 5, color: j === k ? 'var(--ink)' : 'var(--muted)' });
      S.bell(x + 35, 98, 0.32, t0 + 0.2 + j * 0.12, { w: 4, color: j === k ? 'var(--ink)' : 'var(--muted)' });
      if (j === k) WB.fill(x + 4, 68, 62, 80, t0 + 0.5, 0.3, 'var(--tint)', { opacity: 0.5 }); });
  }
  S.rules = rules;
})();
