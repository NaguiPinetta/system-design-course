// Scene s17: metadata and permissions -> relational database: the highest consistency need; old permissions
// are a leak; transactions and strict rules.
const PB = S.placeBoard(F, 4, T), FG = PB.FG, fo = FG.o, ST = S.ST;
DRAW.doc(215, 200, 120, 160, 0.2, fo({ w: 6 }));
S.lock(350, 316, 0.9, A('permissions', 0) - 0.3, fo({ w: 6 }));
FG.text('metadata, permissions', 300, 440, A('metadata') - 0.2, { align: 'center', size: 40 });
const re = A('relational');
WB.arrow(480, 300, 780, 300, re - 0.6, 0.45, fo({ w: 7, head: 26 }));
ST.rel(960, 300, 1.7, re - 0.2, fo({ w: 7 }));
FG.text('relational database', 960, 440, A('database.') - 0.2, { align: 'center', size: 44 });
PB.SP.place(4, A('database.'));
// the highest consistency need: the gauge goes to the top
const hi = A('highest');
const nd = DRAW.gauge(1560, 300, 140, A('row') - 0.3, fo({ w: 7 }));
FG.text('consistency need', 1560, 320, A('consistency') - 0.1, { align: 'center', size: 40 });
FG.text('highest', 1560, 90, hi, { align: 'center', size: 44, cls: 'accent' });
// old permissions are a leak
const lk = A('leak.');
S.lock(190, 540, 1.2, A('Old') - 0.2, fo({ w: 6 }));
[[160, 620], [190, 638], [220, 620]].forEach(([x, y], k) => WB.path(`M${x} ${y} q -11 20 0 27 q 11 -7 0 -27`, lk - 0.3 + k * 0.12, 0.2, fo({ w: 5, color: ac })));
FG.text('old = leak', 270, 560, lk - 0.1, { size: 44 });
// transactions and strict rules
FG.k(S.chip(640, 580, 'transactions', A('transactions') - 0.2, fo({ size: 44, w: 5 })).el);
FG.k(S.chip(990, 580, 'strict rules', A('strict') - 0.2, fo({ size: 44, w: 5 })).el);
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); PB.apply(t);
  nd.setAttribute('transform', `rotate(${118 * prog(t, hi - 0.1, 0.8, 'inOutCubic')} 1560 300)`); } });
