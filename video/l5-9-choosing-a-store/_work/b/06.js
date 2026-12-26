// Scene s06: question one, the access pattern: written / read, once or all the time, and five ways to read.
const SB = S.sideStep(F, -1, 0, A('access') - 0.2, { draw: 0.1, step: 0.15, div: 0.2 });
const R = F.group(T - 0.8, 0, 0.6), ro = R.o;
// written -> data -> read
const wr = A('written,', 0);
S.pen(690, 330, 1, wr - 0.7, ro({ w: 5 }));
WB.arrow(830, 250, 1110, 250, wr - 0.2, 0.4, ro({ w: 6, head: 22 }));
R.text('written', 970, 180, wr - 0.1, { align: 'center', size: 40 });
DRAW.doc(1130, 160, 130, 170, wr + 0.2, ro({ w: 6 }));
const rd = A('read?', 0);
WB.arrow(1280, 250, 1540, 250, rd - 0.4, 0.4, ro({ w: 6, head: 22 }));
R.text('read', 1410, 180, rd - 0.2, { align: 'center', size: 40 });
WB.path('M1580 250 Q1660 180 1740 250 Q1660 320 1580 250', rd, 0.4, ro({ w: 6 }));
WB.circle(1660, 250, 20, rd + 0.3, 0.2, ro({ w: 6, amp: 0.6 }));
// once, or updated all the time
R.k(S.chip(680, 420, 'once', A('once,') - 0.2, ro({ size: 40 })).el);
S.cycle(910, 420, 32, A('updated') - 0.2, ro({ w: 5 }));
R.text('all the time', 960, 394, A('all') - 0.1, { size: 40 });
// read by ...
R.text('read by', 640, 500, A('read by') - 0.1, { size: 44, color: mu });
const CX = [740, 990, 1240, 1490, 1730], cy = 640, ly = 710;
const it = [
  ['its id', A('id?'), (t) => S.tag(680, cy, 130, 64, t, ro({ w: 5 }))],
  ['date range', A('date'), (t) => S.calendar(935, cy - 52, 110, 96, t, ro({ w: 5 }))],
  ['exact words', A('exact'), (t) => { [0, 1, 2].forEach((k) => WB.line(1170, cy - 34 + k * 34, 1310, cy - 34 + k * 34, t + k * 0.08, 0.15, ro({ w: 4, color: mu })));
    WB.rect(1200, cy - 16, 72, 32, t + 0.3, 0.25, ro({ w: 5 })); }],
  ['meaning', A('meaning?'), (t) => S.ST.vec(1490, cy, 0.75, t, ro({ w: 5 }))],
  ['next one', A('next'), (t) => S.ST.queue(1730, cy, 0.85, t, ro({ w: 5 }))],
];
it.forEach(([s, t0, ic], k) => { ic(t0 - 0.35); R.text(s, CX[k], ly, t0, { align: 'center', size: 38 }); });
// usually the deciding question
const de = A('decides.');
S.ring(SB.rows[0].el, A('usually') - 0.2, ro({ color: ac, px: 14, py: 12 }));
R.text('usually decides', 1240, 790, de - 0.5, { align: 'center', size: 48, cls: 'accent' });
MG.scene({ duration: T, render(t) { WB.render(t); F.apply(t); SB.render(t); } });
