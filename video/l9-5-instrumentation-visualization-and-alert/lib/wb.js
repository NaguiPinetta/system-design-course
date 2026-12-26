// Whiteboard helpers: hand-drawn strokes (seeded wobble), written labels, timed reveals.
(function () {
  const { prog, rng } = MG;
  const NS = 'http://www.w3.org/2000/svg';
  const items = [];
  let svg, layer, R = rng(7);
  function init(stage) {
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 1920 1080'); svg.setAttribute('width', 1920); svg.setAttribute('height', 1080);
    svg.style.position = 'absolute'; svg.style.inset = '0';
    stage.appendChild(svg); layer = stage; return svg;
  }
  const j = (a) => (R() - 0.5) * 2 * a;
  // Polyline with each segment subdivided and nudged, slight overshoot at the end: reads as marker.
  function roughD(pts, amp = 2.2, closed = false) {
    const P = closed ? [...pts, pts[0]] : pts; let d = '';
    for (let i = 0; i < P.length - 1; i++) {
      const [x1, y1] = P[i], [x2, y2] = P[i + 1];
      const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.round(len / 60));
      for (let k = 0; k <= n; k++) {
        if (i > 0 && k === 0) continue;
        const f = k / n, x = x1 + (x2 - x1) * f + (k && k < n ? j(amp) : j(amp * 0.4)), y = y1 + (y2 - y1) * f + (k && k < n ? j(amp) : j(amp * 0.4));
        d += (d ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
    }
    return d;
  }
  function circleD(cx, cy, rx, ry = rx, amp = 2.5, turns = 1.06) {
    const n = 40; let d = ''; const a0 = R() * Math.PI * 2;
    for (let k = 0; k <= n * turns; k++) {
      const a = a0 + (k / n) * Math.PI * 2, r = 1 + j(amp) / Math.max(rx, 1);
      d += (k ? ' L' : 'M') + (cx + Math.cos(a) * rx * r).toFixed(1) + ' ' + (cy + Math.sin(a) * ry * r).toFixed(1);
    }
    return d;
  }
  function path(d, start, dur, o = {}) {
    const el = document.createElementNS(NS, 'path');
    el.setAttribute('d', d); el.setAttribute('fill', 'none');
    el.setAttribute('stroke', o.color || 'var(--ink)'); el.setAttribute('stroke-width', o.w || 5);
    el.setAttribute('stroke-linecap', 'round'); el.setAttribute('stroke-linejoin', 'round');
    (o.parent || svg).appendChild(el);
    items.push({ kind: 'path', el, start, dur, o }); return el;
  }
  const line = (x1, y1, x2, y2, s, d, o) => path(roughD([[x1, y1], [x2, y2]], o && o.amp != null ? o.amp : 1.6), s, d, o);
  const poly = (pts, s, d, o = {}) => path(roughD(pts, o.amp != null ? o.amp : 2.2, o.closed), s, d, o);
  const rect = (x, y, w, h, s, d, o = {}) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], s, d, { ...o, closed: true });
  const circle = (cx, cy, r, s, d, o = {}) => path(circleD(cx, cy, r, o.ry || r, o.amp || 2.5, o.turns || 1.06), s, d, o);
  function arrow(x1, y1, x2, y2, s, d, o = {}) {
    const g = [line(x1, y1, x2, y2, s, d, o)];
    const a = Math.atan2(y2 - y1, x2 - x1), L = o.head || 22;
    const h = [[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]];
    g.push(path(roughD(h, 0.8), s + d, 0.18, o)); return g;
  }
  // Filled area (marker tint) that wipes in left to right after its outline.
  function fill(x, y, w, h, start, dur, color, o = {}) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx: o.rx || 4, fill: color }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = o.opacity || 0.35; (o.parent || svg).insertBefore(el, (o.parent || svg).firstChild);
    items.push({ kind: 'fill', el, start, dur }); return el;
  }
  // Written label: HTML text revealed left to right at about hand speed.
  function text(str, x, y, start, o = {}) {
    const el = document.createElement('div'); el.className = 'wb-text ' + (o.cls || '');
    el.textContent = str; el.style.left = x + 'px'; el.style.top = y + 'px';
    if (o.size) el.style.fontSize = o.size + 'px';
    if (o.color) el.style.color = o.color;
    if (o.align === 'center') { el.style.transform = 'translateX(-50%)'; el.style.textAlign = 'center'; }
    layer.appendChild(el);
    const dur = o.dur || Math.max(0.35, str.length * (o.cps ? 1 / o.cps : 0.045));
    items.push({ kind: 'text', el, start, dur }); return el;
  }
  function render(t) {
    for (const it of items) {
      if (it.kind === 'path') {
        const p = prog(t, it.start, it.dur, it.o.ease || 'inOutQuad');
        MG.draw(it.el, p); it.el.style.visibility = p > 0 ? 'visible' : 'hidden';
      } else if (it.kind === 'fill') {
        const p = prog(t, it.start, it.dur, 'outCubic');
        it.el.style.clipPath = `inset(0 ${100 - 100 * p}% 0 0)`;
      } else {
        const p = prog(t, it.start, it.dur, 'linear');
        it.el.style.clipPath = `inset(-20% ${100 - 100 * p}% -20% -2%)`;
        it.el.style.visibility = p > 0 ? 'visible' : 'hidden';
      }
    }
  }
  function group(){ const g=document.createElementNS(NS,'g'); svg.appendChild(g); return g; }
  window.WB = { group, init, path, line, poly, rect, circle, arrow, fill, text, render, roughD, seed: (s) => (R = rng(s)) };
})();
