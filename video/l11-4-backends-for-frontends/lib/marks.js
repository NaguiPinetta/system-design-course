// Lesson-local (copied from l3-2, from l3-1, from l2-5, from l2-2, from l2-1) (not a kit file): pointer highlights, copied from l0-5's lib/marks.js (from l0-3's L3.hl / L3.marks).
// MARK.hl(x, y, w, h, t0) wipes a light tint over the thing the voice names at t0, holds `hold` s (default 1),
// then fades. Thin strokes barely change pixels; a tint in and out reads as motion to the inspector
// (freezedetect n=0.002), so area x opacity is kept at >= 50 000 px. Call MARK.marks(t) in the scene's render.
(function () {
  const HL = [];
  // MARK.T = scene length: a mark that would still show 0.3 s before the end is shortened or moved earlier.
  function hl(x, y, w, h, t0, o = {}) { const MIN = 50000; let hold = o.hold != null ? o.hold : 1.0;
    if (MARK.T) { const last = MARK.T - 0.3 - 0.75; if (t0 + hold > last) { hold = Math.max(0.2, last - t0); t0 = Math.min(t0, last - hold); } } let op = Math.min(0.45, Math.max(o.opacity || 0.45, MIN / (w * h)));
    if (w * h * op < MIN) { const k = Math.sqrt(MIN / (w * h * op)), nw = w * k, nh = h * k; x -= (nw - w) / 2; y -= (nh - h) / 2; w = nw; h = nh;
      x = Math.max(60, Math.min(x, 1860 - w)); y = Math.max(60, Math.min(y, 880 - h)); }
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);   // l9-3: whole pixels, so a mark that has not started leaves no hairline
    const el = WB.fill(x, y, w, h, t0, 0.35, o.color || 'var(--tint)', { opacity: op, parent: o.parent, rx: o.rx });
    HL.push({ el, t0, hold, op }); return el; }
  function marks(t) { for (const m of HL) m.el.style.opacity = m.op * (1 - MG.prog(t, m.t0 + 0.35 + m.hold, 0.4, 'inOutCubic')); }
  window.MARK = { hl, marks, T: 0 };
})();
