// Lesson 3.5 project file: the timing board shared by s10-s12 (writer, primary, replica, the "done" reply).
// TB.make(t0, o) draws it; o.d scales draw times (small = quick redraw). Returns the layers and anchor points.
(function () {
  const mu = 'var(--muted)';
  const W = { x: 230, y: 660 }, P = { cx: 880, y: 360, w: 240, h: 130 }, R = { cx: 1500, y: 370, w: 220, h: 115 };
  const prow = (k) => [P.cx - 60 + k * 60, P.y + P.h * 0.58], rrow = (k) => [R.cx - 55 + k * 55, R.y + R.h * 0.58];
  function make(t0, o = {}) {
    const s = o.d == null ? 1 : o.d, at = (k) => t0 + k * s;
    const WL = S5.layer(), PL = S5.layer(), RL = S5.layer(), LK = S5.layer();
    DRAW.person(W.x, W.y, at(0), WL.o({ w: 7 }));
    WL.text('writer', W.x, W.y + 14, at(0.4), { align: 'center', size: 40, color: mu, dur: 0.4 * s + 0.1 });
    DRAW.db(P.cx, P.y, P.w, P.h, at(0.5), PL.o());
    PL.text('primary', P.cx, P.y + P.h + 42, at(0.9), { align: 'center', size: 44, dur: 0.4 * s + 0.1 });
    DRAW.db(R.cx, R.y, R.w, R.h, at(1.1), RL.o());
    RL.text('replica', R.cx, R.y + R.h + 38, at(1.5), { align: 'center', size: 44, dur: 0.4 * s + 0.1 });
    WB.arrow(300, 540, 745, 440, at(1.6), 0.4 * s, LK.o({ w: 5, head: 18 }));
    if (o.link !== 'none') {
      if (o.link === 'dash') S5.dashArrow(1012, 420, 1376, 420, o.linkAt != null ? o.linkAt : at(1.9), 0.4, { w: 5, head: 18, parent: LK.g });
      else WB.arrow(1012, 420, 1376, 420, o.linkAt != null ? o.linkAt : at(1.9), 0.4 * s, LK.o({ w: 5, head: 18 }));
    }
    return { WL, PL, RL, LK, W, P, R, prow, rrow };
  }
  // The reply: an arrow back from the primary to the writer and a speech bubble with a word in it.
  function reply(t0, word, o = {}) {
    const L = S5.layer();
    WB.arrow(745, 480, 310, 585, t0, 0.35, L.o({ w: 5, head: 18 }));
    S5.bubble(180, 250, 280, 120, t0 + 0.2, L.o({ w: 6, tail: 'l', th: 40 }));
    const el = L.text(word, 320, 270, t0 + 0.5, { align: 'center', size: 60, dur: 0.3, cls: o.cls || '' });
    return { L, el };
  }
  window.TB = { make, reply, W, P, R, prow, rrow };
})();
