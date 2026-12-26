// Project-only drawings for Lesson 10.5 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the cloakroom ticket = the claim check (s01, s03, s04, s06, s09, s16: the message on the queue
// is drawn as a ticket); the dry cleaner's receipt = the status address (s02, s03, s10, s12, s14, s17, s18);
// the claim-check board (producer, object storage bucket, queue, consumer: s06, s09, s16) and the
// request-reply board (caller laptop, service, job queue, worker: s11, s12, s14, s17).
// fader ... loop are copied from Lesson 9.6's lib/scene.js; jobs and stopwatch from Lesson 9.2.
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
  function shift(G, dx, dy) {
    G.g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
    G.els.forEach((el) => (el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`));
  }

  // ---- dashes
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
  // A curved arrow (quadratic) from (x1,y1) to (x2,y2) bulging by `bend` (negative = up). Returns the path.
  function arc(x1, y1, x2, y2, bend, t0, dur, o = {}) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend;
    const el = WB.path(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, t0, dur, P(o, { w: o.w || 5 }));
    if (o.head !== false) {
      const a = Math.atan2(y2 - my, x2 - mx), L = o.hl || 18;
      WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { w: o.w || 5, amp: 0.4 }));
    }
    return el;
  }
  function arcAt(x1, y1, x2, y2, bend, p) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend, q = 1 - p;
    return [q * q * x1 + 2 * q * p * mx + p * p * x2, q * q * y1 + 2 * q * p * my + p * p * y2];
  }
  // A tinted rect the scene fades itself (opacity starts at 0).
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  const place = (g, x, y, op = 1, sc = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc})`); g.style.opacity = op; };
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); parent.appendChild(e); return e; };
  // Moving tokens (solid, placed with place()): 'env' small envelope, 'ticket' claim ticket, 'file' big file.
  function token(kind, parent, s = 1, color = 'var(--ink)') {
    const g = document.createElementNS(NS, 'g'), st = { fill: 'var(--ground)', stroke: color, 'stroke-width': 5, 'stroke-linejoin': 'round' };
    if (kind === 'env') { el('rect', { x: -30 * s, y: -20 * s, width: 60 * s, height: 40 * s, rx: 3, ...st }, g);
      el('path', { d: `M${-30 * s} ${-20 * s} L0 ${4 * s} L${30 * s} ${-20 * s}`, fill: 'none', stroke: color, 'stroke-width': 4 }, g); }
    if (kind === 'ticket') { el('rect', { x: -34 * s, y: -20 * s, width: 68 * s, height: 40 * s, rx: 6, ...st }, g);
      el('circle', { cx: -20 * s, cy: 0, r: 6 * s, fill: 'none', stroke: color, 'stroke-width': 4 }, g);
      el('path', { d: `M${-2 * s} ${-6 * s} L${22 * s} ${-6 * s} M${-2 * s} ${7 * s} L${14 * s} ${7 * s}`, fill: 'none', stroke: color, 'stroke-width': 4, 'stroke-linecap': 'round' }, g); }
    if (kind === 'file') { el('path', { d: `M${-60 * s} ${-75 * s} L${36 * s} ${-75 * s} L${60 * s} ${-51 * s} L${60 * s} ${75 * s} L${-60 * s} ${75 * s} Z`, ...st }, g);
      for (let k = 0; k < 5; k++) el('path', { d: `M${-40 * s} ${(-35 + k * 24) * s} L${(k === 4 ? 10 : 40) * s} ${(-35 + k * 24) * s}`, stroke: mu, 'stroke-width': 4, 'stroke-linecap': 'round' }, g); }
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }

  // ---- small pictures (copied)
  function bubble(x, y, w, h, t0, o = {}) {
    const pts = o.left ? [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y + 90], [x - 40, y + 60], [x, y + 40]]
      : o.right ? [[x, y], [x + w, y], [x + w, y + h], [x + w - 40, y + h], [x + w - 30, y + h + 36], [x + w - 70, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 36], [x + 40, y + h], [x, y + h]];
    WB.poly(pts, t0, o.dur || 0.5, P(o, { closed: true, amp: 1.0 }));
  }
  function hourglass(cx, cy, h, t0, o = {}) {
    const w = h * 0.62, d = o.d == null ? 1 : o.d;
    WB.line(cx - w - 8, cy - h, cx + w + 8, cy - h, t0, 0.2 * d, P(o));
    WB.line(cx - w - 8, cy + h, cx + w + 8, cy + h, t0 + 0.1 * d, 0.2 * d, P(o));
    WB.poly([[cx - w, cy - h], [cx - 6, cy - 4], [cx - 6, cy + 4], [cx - w, cy + h]], t0 + 0.2 * d, 0.35 * d, P(o, { amp: 0.8 }));
    WB.poly([[cx + w, cy - h], [cx + 6, cy - 4], [cx + 6, cy + 4], [cx + w, cy + h]], t0 + 0.25 * d, 0.35 * d, P(o, { amp: 0.8 }));
    const g = o.parent || WB.group();
    const top = document.createElementNS(NS, 'path'), bot = document.createElementNS(NS, 'path');
    [top, bot].forEach((p) => { p.setAttribute('fill', 'var(--tint)'); p.style.opacity = 0; g.insertBefore(p, g.firstChild); });
    const at0 = t0 + 0.5 * d;
    return (t, f) => {
      const show = MG.prog(t, at0, 0.3);
      const a = 1 - f, hh = (h - 10) * Math.sqrt(Math.max(0.001, a)), ww = (w - 10) * Math.sqrt(Math.max(0.001, a));
      top.setAttribute('d', `M${cx - ww} ${cy - hh} L${cx + ww} ${cy - hh} L${cx} ${cy - 6} Z`);
      const b = Math.max(0.001, f), bh = (h - 10) * (1 - Math.sqrt(1 - b * 0.999));
      bot.setAttribute('d', `M${cx - (w - 8)} ${cy + h - 6} L${cx + (w - 8)} ${cy + h - 6} L${cx + (w - 8) * (1 - bh / h)} ${cy + h - 6 - bh} L${cx - (w - 8) * (1 - bh / h)} ${cy + h - 6 - bh} Z`);
      top.style.opacity = 0.55 * show * (a > 0.01 ? 1 : 0); bot.style.opacity = 0.55 * show * (f > 0.01 ? 1 : 0);
    };
  }
  function bolt(cx, cy, s, t0, o = {}) {
    const p = (x, y) => [cx + x * s, cy + y * s];
    WB.poly([p(12, -55), p(-26, 6), p(2, 6), p(-14, 55), p(28, -10), p(0, -10), p(12, -55)], t0, o.dur || 0.4, P(o, { closed: false, amp: 0.6, w: o.w || 6 }));
  }
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); WB.line(cx, cy + 3 * s, cx, cy + 16 * s, t0 + 0.7, 0.1, P(o, { w: 4 }));
  }
  function loop(cx, cy, r, t0, o = {}) {
    const a0 = Math.PI * 0.85, a1 = Math.PI * 2.25, pts = [...Array(21)].map((_, k) => { const a = a0 + (a1 - a0) * k / 20; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.6), t0, o.dur || 0.4, P(o, { w: o.w || 5 }));
    const [x2, y2] = pts[20], [x1, y1] = pts[18], a = Math.atan2(y2 - y1, x2 - x1), L = 16;
    WB.poly([[x2 - L * Math.cos(a - 0.5), y2 - L * Math.sin(a - 0.5)], [x2, y2], [x2 - L * Math.cos(a + 0.5), y2 - L * Math.sin(a + 0.5)]], t0 + (o.dur || 0.4), 0.12, P(o, { w: o.w || 5, amp: 0.3 }));
  }
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  const tick = (x, y, t0, o = {}) => WB.poly([[x, y], [x + 14, y + 18], [x + 40, y - 20]], t0, 0.3, P(o, { w: o.w || 7, amp: 0.5 }));
  function cross(x, y, s, t0, o = {}) { WB.line(x - s, y - s, x + s, y + s, t0, 0.2, P(o, { w: o.w || 8 })); WB.line(x + s, y - s, x - s, y + s, t0 + 0.15, 0.2, P(o, { w: o.w || 8 })); }

  // ---- this lesson's pictures
  // A coat on a hanger: hook top at (cx, y), s scale (1 = about 200 px wide, 280 tall). o.suit adds lapels and a tie.
  function coat(cx, y, s, t0, o = {}) {
    const p = (dx, dy) => [cx + dx * s, y + dy * s], d = o.d == null ? 1 : o.d;
    WB.path(`M${cx - 10 * s} ${y + 14 * s} Q${cx - 12 * s} ${y} ${cx} ${y} Q${cx + 14 * s} ${y} ${cx + 10 * s} ${y + 16 * s} L${cx} ${y + 30 * s}`, t0, 0.2 * d, P(o, { w: 5 }));
    WB.poly([p(0, 30), p(-80, 70), p(80, 70), p(0, 30)], t0 + 0.15 * d, 0.25 * d, P(o, { w: 5, amp: 0.6 }));
    WB.poly([p(-30, 56), p(-84, 74), p(-112, 210), p(-86, 214), p(-70, 130), p(-70, 280), p(70, 280), p(70, 130), p(86, 214), p(112, 210), p(84, 74), p(30, 56)],
      t0 + 0.35 * d, 0.6 * d, P(o, { amp: 1 }));
    if (o.suit) {
      WB.poly([p(-30, 56), p(0, 140), p(30, 56)], t0 + 0.9 * d, 0.25 * d, P(o, { w: 5, amp: 0.6 }));
      WB.poly([p(-8, 70), p(-12, 120), p(0, 136), p(12, 120), p(8, 70)], t0 + 1.05 * d, 0.2 * d, P(o, { w: 4, amp: 0.4 }));
      WB.line(cx, y + 140 * s, cx, y + 280 * s, t0 + 1.1 * d, 0.2 * d, P(o, { w: 4 }));
    } else {
      WB.line(cx, y + 56 * s, cx, y + 280 * s, t0 + 0.9 * d, 0.2 * d, P(o, { w: 4 }));
      [110, 160, 210].forEach((dy, k) => WB.circle(cx + 14 * s, y + dy * s, 5 * s, t0 + 1.0 * d + k * 0.05, 0.08, P(o, { w: 4 })));
    }
  }
  // A claim ticket: x,y top-left, w x h, hole on the left, perforation; o.label writes text in it (returns element).
  function ticket(x, y, w, h, t0, o = {}) {
    const d = o.d == null ? 1 : o.d;
    WB.rect(x, y, w, h, t0, 0.35 * d, P(o, { amp: 0.8 }));
    WB.circle(x + h * 0.35, y + h / 2, Math.max(5, h * 0.12), t0 + 0.3 * d, 0.12, P(o, { w: 4 }));
    dashLine(x + h * 0.7, y + 6, x + h * 0.7, y + h - 6, t0 + 0.35 * d, 0.15, P(o, { w: 3, dash: 8, gap: 7 }));
    if (o.label) return WB.text(o.label, x + h * 0.7 + (w - h * 0.7) / 2, y + h / 2 - (o.size || 44) * 0.62, t0 + 0.4 * d, { align: 'center', size: o.size || 44, color: o.color });
    if (o.lines !== false) { WB.line(x + h * 0.95, y + h * 0.38, x + w - h * 0.3, y + h * 0.38, t0 + 0.45 * d, 0.15, P(o, { w: 4, color: mu }));
      WB.line(x + h * 0.95, y + h * 0.64, x + w * 0.7, y + h * 0.64, t0 + 0.5 * d, 0.15, P(o, { w: 4, color: mu })); }
  }
  // A receipt: paper with a zigzag bottom edge and lines; x,y top-left.
  function receipt(x, y, w, h, t0, o = {}) {
    const d = o.d == null ? 1 : o.d, n = 6, zz = [];
    for (let k = 0; k <= n; k++) zz.push([x + w - (k * w) / n, y + h - (k % 2 ? 16 : 0)]);
    WB.poly([[x, y + h], [x, y], [x + w, y], ...zz], t0, 0.5 * d, P(o, { amp: 0.8 }));
    const nl = o.lines == null ? 3 : o.lines;
    for (let k = 0; k < nl; k++) WB.line(x + w * 0.16, y + h * (0.24 + k * 0.2), x + w * (k === nl - 1 ? 0.55 : 0.84), y + h * (0.24 + k * 0.2), t0 + 0.4 * d + k * 0.08, 0.15, P(o, { w: 4, color: mu }));
  }
  // Object storage: an open bucket (ellipse top, tapering sides). Top centre (cx, y), w wide, h tall.
  function bucket(cx, y, w, h, t0, o = {}) {
    const rx = w / 2, ry = Math.max(14, w * 0.13), d = o.d == null ? 1 : o.d;
    WB.circle(cx, y, rx, t0, 0.4 * d, P(o, { ry, amp: 1, turns: 1.0 }));
    WB.line(cx - rx, y, cx - rx * 0.8, y + h, t0 + 0.3 * d, 0.25 * d, P(o));
    WB.line(cx + rx, y, cx + rx * 0.8, y + h, t0 + 0.35 * d, 0.25 * d, P(o));
    WB.path(WB.roughD([...Array(17)].map((_, k) => [cx - rx * 0.8 + (k / 16) * w * 0.8, y + h + ry * 0.8 * Math.sin(Math.PI * k / 16)]), 1), t0 + 0.5 * d, 0.3 * d, P(o));
    if (o.label) return WB.text(o.label, cx, y + h + ry + 8, t0 + 0.6 * d, { align: 'center', size: o.size || 40, color: o.color });
  }
  // A queue: a long open box with slot dividers; x,y top-left. Returns slot centres.
  function queue(x, y, w, h, n, t0, o = {}) {
    const d = o.d == null ? 1 : o.d;
    WB.line(x, y, x + w, y, t0, 0.35 * d, P(o)); WB.line(x, y + h, x + w, y + h, t0 + 0.1 * d, 0.35 * d, P(o));
    const out = [];
    for (let k = 1; k < n; k++) WB.line(x + (k * w) / n, y + 8, x + (k * w) / n, y + h - 8, t0 + 0.3 * d + k * 0.04, 0.1, P(o, { w: 3, color: mu }));
    for (let k = 0; k < n; k++) out.push([x + ((k + 0.5) * w) / n, y + h / 2]);
    if (o.label) WB.text(o.label, x + w / 2, y + h + 12, t0 + 0.3 * d, { align: 'center', size: o.size || 40, color: o.color || mu });
    return out;
  }
  // A small envelope (a message), drawn: centre (cx, cy), s scale (1 = 60 x 40).
  function env(cx, cy, s, t0, o = {}) {
    WB.rect(cx - 30 * s, cy - 20 * s, 60 * s, 40 * s, t0, 0.25, P(o, { w: o.w || 4, amp: 0.4 }));
    WB.poly([[cx - 30 * s, cy - 20 * s], [cx, cy + 4 * s], [cx + 30 * s, cy - 20 * s]], t0 + 0.2, 0.15, P(o, { w: o.w || 4, amp: 0.3 }));
  }
  // A gear (a worker): centre, radius r.
  function gear(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    WB.circle(cx, cy, r * 0.35, t0 + 0.3, 0.15, P(o, { w: 4 }));
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4;
      WB.line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r + 16), cy + Math.sin(a) * (r + 16), t0 + 0.35 + k * 0.03, 0.08, P(o, { w: o.w || 7 })); }
  }
  // A browser tab window: x,y top-left; returns inner area.
  function windowBox(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    WB.line(x, y + 44, x + w, y + 44, t0 + 0.35, 0.2, P(o, { w: 4 }));
    [0, 1, 2].forEach((k) => WB.circle(x + 24 + k * 26, y + 22, 7, t0 + 0.45 + k * 0.04, 0.08, P(o, { w: 3 })));
    return { x: x + 16, y: y + 60, w: w - 32, h: h - 76 };
  }
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.35, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.4, 0.1, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.68, t0 + 0.45, 0.2, P(o, { parent: g, w: 5 }));
    WB.circle(cx, cy, 5, t0 + 0.5, 0.1, P(o, { w: 4 }));
    return g;
  }
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  // A box whose inside hides strokes drawn before it (ground fill). Returns the label element.
  function solidBox(x, y, w, h, label, t0, o = {}) {
    const el = WB.rect(x, y, w, h, t0, o.dur || 0.4, P(o)); el.setAttribute('fill', 'var(--ground)');
    if (label) return WB.text(label, x + w / 2, y + h / 2 - (o.size || 40) * 0.62, t0 + 0.3, { align: 'center', size: o.size || 40, color: o.color });
  }
  function keyIcon(x, y, r, t0, o = {}) {
    const L = o.L || r * 4;
    WB.circle(x, y, r, t0, 0.35, P(o));
    WB.circle(x, y, r * 0.35, t0 + 0.25, 0.15, P(o, { w: 4 }));
    WB.line(x + r, y, x + r + L, y, t0 + 0.3, 0.25, P(o));
    WB.poly([[x + r + L * 0.62, y], [x + r + L * 0.62, y + r * 0.7]], t0 + 0.5, 0.1, P(o));
    WB.poly([[x + r + L * 0.88, y], [x + r + L * 0.88, y + r * 0.9]], t0 + 0.55, 0.1, P(o));
  }
  const rot = (g, a, cx, cy) => g.setAttribute('transform', `rotate(${a.toFixed(1)} ${cx} ${cy})`);
  const quote = (s, x, y, t0, o = {}) => WB.text('“' + s + '”', x, y, t0, { size: o.size || 42, color: o.color || mu, align: o.align, cps: o.cps || 30 });


  // ---- the two patterns board (s03, s04, s10): left = coat + ticket -> "claim check"; right = suit + receipt
  // + clock -> "asynchronous request-reply". t = { L, R, lab, labR, div } start times; d scales durations.
  // Returns { L, R } fader groups (from F).
  function twoBoard(F, t, d = 1) {
    const ac = 'var(--accent)', L = F.group(), R = F.group();
    coat(400, 250, 0.95, t.L, L.o({ d }));
    ticket(540, 420, 210, 90, t.L + 0.5 * d, L.o({ color: ac, d, label: '#', size: 48 })) && 0;
    L.k(lastText());
    coat(1250, 250, 0.95, t.R, R.o({ d, suit: true }));
    receipt(1400, 380, 140, 180, t.R + 0.5 * d, R.o({ color: ac, d }));
    DRAW.clock(1650, 400, 70, t.R + 0.8 * d, R.o({ w: 6 }));
    WB.line(960, 230, 960, 800, t.div, 0.4 * d, { w: 4, color: mu });
    L.text('claim check', 520, 640, t.lab, { align: 'center', size: 64, dur: 0.6 * d });
    R.text('asynchronous', 1400, 610, t.labR, { align: 'center', size: 60, dur: 0.6 * d });
    R.text('request-reply', 1400, 690, t.labR + 0.3 * d, { align: 'center', size: 60, dur: 0.6 * d });
    return { L, R };
  }
  const lastText = () => { const a = document.querySelectorAll('.wb-text'); return a[a.length - 1]; };

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, place, token, bubble, hourglass, bolt, padlock, loop, magnifier, tick, cross,
    coat, ticket, receipt, bucket, queue, env, gear, windowBox, stopwatch, rot, quote, mu, warn, keyIcon, solidBox, twoBoard, lastText };
})();
