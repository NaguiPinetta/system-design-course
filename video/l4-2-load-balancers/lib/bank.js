// Project-only drawing for Lesson 4.2 (s01-s02): the bank. Five window slots along a counter, the door in the
// left wall, the line of customers along the floor (index 0 at the left-hand window, then leftwards and out of
// the door). Load after scene.js.
(function () {
  const mu = 'var(--muted)';
  const WX = [900, 1072, 1244, 1416, 1588], WW = 150, WY = 400, WH = 160;
  const QX = [975, 840, 705, 570, 435, 300, 165], QF = 850;
  // Draws the building into fader group G. at: { roof, walls, label, counter }.
  function building(G, at) {
    WB.seed(101);
    WB.poly([[520, 262], [1180, 90], [1840, 262]], at.roof, 0.6, G.o({ w: 7, amp: 1.5 }));
    WB.line(540, 262, 1820, 262, at.roof + 0.4, 0.5, G.o({ w: 7 }));
    WB.line(560, 262, 560, 640, at.walls, 0.35, G.o({ w: 7 }));
    WB.line(1800, 262, 1800, 860, at.walls + 0.1, 0.45, G.o({ w: 7 }));
    WB.line(540, 860, 1820, 860, at.walls + 0.3, 0.6, G.o({ w: 6, color: mu }));
    G.text('bank', 1180, 172, at.label, { align: 'center', size: 54 });
    return G;
  }
  // The counter: an opaque long desk in front of the cashiers (call after every cashier is created).
  function counter(G, t0) {
    WB.seed(102);
    const r = WB.rect(870, 560, 920, 66, t0, 0.6, G.o({ w: 7 })); r.setAttribute('fill', 'var(--ground)');
    return r;
  }
  function window_(k, t0, G) { WB.seed(110 + k); WB.rect(WX[k], WY, WW, WH, t0, 0.45, G.o({ w: 6 })); }
  function cashier(k, t0, G) { WB.seed(120 + k); SC.person(WX[k] + WW / 2, 612, t0, G.o({ s: 0.72 })); }
  // Customers idx from..: each in its own fader group (to move or fade). Returns the groups.
  function queue(F, times, o = {}) {
    return times.map((t0, j) => { const k = (o.from || 0) + j, G = F.group(); WB.seed(140 + k);
      SC.person(QX[k], QF, t0, G.o({ s: 0.8 })); G.k(null); G.idx = k; return G; });
  }
  window.BANK = { WX, WW, WY, WH, QX, QF, building, counter, window: window_, cashier, queue, wc: (k) => WX[k] + WW / 2 };
})();
