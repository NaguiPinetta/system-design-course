// Scene s02: the four questions you ask about each food (icons echoed by the four data questions in s05).
const K = S.K;
WB.line(90, 660, 520, 660, 0.1, 0.4, { w: 6, color: mu });
K.milk(210, 660, 1.6, 0.2);
K.flour(400, 660, 1.35, 0.5);
const Y = [170, 340, 510, 680], X = 800;
const rows = [
  [(t) => S.cycle(700, Y[0], 50, t, { w: 6 }), 'how often?', A('often')],
  [(t) => S.hourglass(700, Y[1], 0.95, t, { w: 6 }), 'how long must it keep?', A('long')],
  [(t) => S.heap(700, Y[2] + 52, 0.95, t, { w: 6 }), 'how much of it?', A('much')],
  [(t) => S.magnifier(690, Y[3] - 12, 38, t, { w: 6 }), 'how do I look for it?', A('look')],
];
const els = rows.map(([ic, s, t0], i) => { ic(t0 - 0.5); return WB.text(s, X, Y[i] - 40, t0 - 0.2, { size: 60, cps: 22 }); });
// a brace: every question is asked of the food
const br = A('look') + 0.9;
WB.path('M590 120 Q560 120 560 160 L560 380 Q560 420 530 420 Q560 420 560 460 L560 690 Q560 730 590 730', br, 0.7, { w: 6, color: mu });
MARK.hl(120, 300, 400, 370, br + 0.4, { hold: 0.8, opacity: 0.3 });
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); } });
