// Shared whiteboard drawings for every course video (TASK-14). Built on WB (wb.js); load after it.
// Each function draws at a position, starting at time t0, and returns nothing unless noted. o.parent puts the
// strokes in an SVG group (for fading or moving them together); o.w sets the stroke width.
// Sizes follow Lesson 0.1: labels 40-48 px (never under 34), strokes 5-8 px, accent on 1-2 things per scene.
(function () {
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // A stick person standing on y (feet), head at y-180. s scales it.
  function person(x, y, t0, o = {}) {
    const s = o.s || 1, top = y - 180 * s;
    WB.circle(x, top + 26 * s, 26 * s, t0, 0.3, P(o, { w: o.w || 7 }));
    WB.line(x, top + 52 * s, x, top + 136 * s, t0 + 0.25, 0.25, P(o, { w: o.w || 7 }));
    WB.poly([[x - 36 * s, top + 96 * s], [x, top + 74 * s], [x + 36 * s, top + 96 * s]], t0 + 0.4, 0.2, P(o, { w: o.w || 7, amp: 0.6 }));
    WB.poly([[x - 32 * s, y], [x, top + 136 * s], [x + 32 * s, y]], t0 + 0.5, 0.25, P(o, { w: o.w || 7, amp: 0.6 }));
  }

  // A labelled box. Returns the label element. o.fill tints it; o.size sets the label size (default 44).
  function box(x, y, w, h, label, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    if (o.fill) WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.4, 0.4, 'var(--tint)', { opacity: o.fill === true ? 0.3 : o.fill, parent: o.parent });
    if (!label) return null;
    const size = o.size || 44;
    return WB.text(label, x + w / 2, y + h / 2 - size * 0.62, t0 + 0.35, { align: 'center', size, color: o.color });
  }

  // A document: page with a folded corner and text lines.
  function doc(x, y, w, h, t0, o = {}) {
    const c = Math.min(w, h) * 0.22;
    const page = WB.poly([[x, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x, y + h], [x, y]], t0, 0.5, P(o));
    if (o.opaque) page.setAttribute('fill', 'var(--ground)');   // hides pages behind it (stacks)
    WB.poly([[x + w - c, y], [x + w - c, y + c], [x + w, y + c]], t0 + 0.4, 0.2, P(o, { w: (o.w || 6) - 2 }));
    const n = o.lines == null ? 3 : o.lines;
    for (let k = 0; k < n; k++) WB.line(x + w * 0.16, y + h * (0.35 + k * 0.18), x + w * (k === n - 1 ? 0.6 : 0.82), y + h * (0.35 + k * 0.18),
      t0 + 0.5 + k * 0.12, 0.2, P(o, { w: 4, color: 'var(--muted)' }));
  }

  // A stack of n documents (more data).
  function docs(x, y, w, h, n, t0, o = {}) { for (let k = 0; k < n; k++) doc(x + k * 18, y - k * 14, w, h, t0 + k * 0.18, { ...o, opaque: true, lines: k === n - 1 ? 3 : 0 }); }

  // Arrow with an optional label written above its middle (label masked by nothing: keep it off other strokes).
  function arrow(x1, y1, x2, y2, t0, o = {}) {
    WB.arrow(x1, y1, x2, y2, t0, o.dur || 0.4, P(o, { w: o.w || 5, head: o.head || 20 }));
    if (o.label) return WB.text(o.label, (x1 + x2) / 2, (y1 + y2) / 2 - (o.size || 40) - 14, t0 + 0.2, { align: 'center', size: o.size || 40, color: 'var(--muted)' });
  }

  // A cloud outline: flat bottom, three bumps, one stroke. r scales it (default 1 = 112 px wide).
  function cloud(cx, cy, t0, o = {}) {
    const r = o.r || 1, c = (dx, dy) => `${cx + dx * r} ${cy + dy * r}`;
    WB.path(`M${c(-56, 28)} L${c(56, 28)} A${20 * r} ${20 * r} 0 0 0 ${c(48, -6)} A${30 * r} ${30 * r} 0 0 0 ${c(-6, -24)} A${24 * r} ${24 * r} 0 0 0 ${c(-44, -2)} A${16 * r} ${16 * r} 0 0 0 ${c(-56, 28)}`,
      t0, 0.5, P(o, { w: o.w || 5 }));
  }

  // A database: cylinder.
  function db(cx, y, w, h, t0, o = {}) {
    const rx = w / 2, ry = Math.max(12, w * 0.14);
    WB.circle(cx, y, rx, t0, 0.4, P(o, { ry, amp: 1, turns: 1.0 }));
    WB.line(cx - rx, y, cx - rx, y + h, t0 + 0.3, 0.25, P(o));
    WB.line(cx + rx, y, cx + rx, y + h, t0 + 0.35, 0.25, P(o));
    WB.path(WB.roughD([...Array(17)].map((_, k) => [cx - rx + (k / 16) * w, y + h + ry * Math.sin(Math.PI * k / 16)]), 1), t0 + 0.5, 0.3, P(o));
    if (o.label) return WB.text(o.label, cx, y + h + ry + 10, t0 + 0.6, { align: 'center', size: o.size || 40 });
  }

  // A server: box with two slots and lights.
  function server(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    [0, 1].forEach((k) => { const yy = y + h * (0.3 + k * 0.4);
      WB.line(x + w * 0.15, yy, x + w * 0.6, yy, t0 + 0.35 + k * 0.1, 0.2, P(o, { w: 4 }));
      WB.circle(x + w * 0.8, yy, 6, t0 + 0.45 + k * 0.1, 0.15, P(o, { w: 4 })); });
    if (o.label) return WB.text(o.label, x + w / 2, y + h + 10, t0 + 0.5, { align: 'center', size: o.size || 40 });
  }

  // A laptop: screen and base. Returns the screen rectangle {x,y,w,h} for drawing on it.
  function laptop(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.6, P(o, { w: o.w || 7 }));
    WB.poly([[x, y + h], [x - w * 0.12, y + h + h * 0.18], [x + w * 1.12, y + h + h * 0.18], [x + w, y + h]], t0 + 0.5, 0.4, P(o, { w: o.w || 7, amp: 1 }));
    return { x: x + 10, y: y + 10, w: w - 20, h: h - 20 };
  }

  // A clock with hands at 12 and 3; label below (e.g. "10 min").
  function clock(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    WB.line(cx, cy, cx, cy - r * 0.62, t0 + 0.35, 0.2, P(o, { w: 5 })); WB.line(cx, cy, cx + r * 0.45, cy, t0 + 0.45, 0.2, P(o, { w: 5 }));
    if (o.label) return WB.text(o.label, cx, cy + r + 10, t0 + 0.5, { align: 'center', size: o.size || 40 });
  }

  // A gauge (half dial) with a needle group returned, so the scene can rotate it: g.setAttribute('transform', ...).
  function gauge(cx, cy, r, t0, o = {}) {
    const arc = [...Array(19)].map((_, k) => [cx + r * Math.cos(Math.PI + k * Math.PI / 18), cy + r * Math.sin(Math.PI + k * Math.PI / 18)]);
    WB.path(WB.roughD(arc, 1.2), t0, 0.6, P(o, { w: o.w || 7 }));
    WB.line(cx - r - 10, cy, cx + r + 10, cy, t0 + 0.5, 0.3, P(o, { w: o.w || 7 }));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    // the needle points low-left; rotate g about (cx, cy) to raise it
    WB.line(cx, cy, cx - r * 0.7, cy - r * 0.4, t0 + 0.7, 0.3, { w: 8, parent: g }); WB.circle(cx, cy, 9, t0 + 0.8, 0.2, { w: 6, parent: g });
    if (o.label) WB.text(o.label, cx, cy + 18, t0 + 0.8, { align: 'center', size: o.size || 40 });
    return g;
  }

  // A tick and a cross.
  const tick = (x, y, t0, o = {}) => WB.poly([[x, y], [x + 14, y + 18], [x + 40, y - 20]], t0, 0.3, P(o, { w: o.w || 7, amp: 0.5 }));
  function cross(x, y, s, t0, o = {}) { WB.line(x - s, y - s, x + s, y + s, t0, 0.2, P(o, { w: o.w || 8 })); WB.line(x + s, y - s, x - s, y + s, t0 + 0.15, 0.2, P(o, { w: o.w || 8 })); }

  // A heading at the top of the board, with an underline drawn after it. Returns the text element.
  function title(str, t0, o = {}) {
    const el = WB.text(str, o.x || 960, o.y || 50, t0, { align: 'center', size: o.size || 64, cps: o.cps || 24 });
    const half = Math.min(700, str.length * (o.size || 64) * 0.2);
    WB.line((o.x || 960) - half, (o.y || 50) + (o.size || 64) * 1.2, (o.x || 960) + half, (o.y || 50) + (o.size || 64) * 1.2, t0 + str.length / (o.cps || 24), 0.4, { w: 5, color: 'var(--muted)' });
    return el;
  }

  window.DRAW = { person, box, doc, docs, arrow, cloud, db, server, laptop, clock, gauge, tick, cross, title };
})();
