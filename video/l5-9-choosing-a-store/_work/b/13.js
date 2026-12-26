// Scene s13: source files -> object storage (big, written once, read whole); keep the versions, so you can
// clean again without fetching again.
const PB = S.placeBoard(F, 0, T), FG = PB.FG, fo = FG.o, ST = S.ST;
DRAW.docs(215, 230, 110, 140, 3, 0.2, fo({ w: 5 }));
FG.text('source files', 300, 440, 0.7, { align: 'center', size: 44 });
const ob = A('object');
WB.arrow(480, 300, 780, 300, ob - 0.5, 0.45, fo({ w: 7, head: 26 }));
ST.obj(960, 300, 1.7, ob - 0.1, fo({ w: 7 }));
FG.text('object storage', 960, 440, A('storage.') - 0.3, { align: 'center', size: 44 });
PB.SP.place(0, A('storage.') + 0.2);
// big, written once, read whole
[['big', A('big,')], ['written once', A('written')], ['read whole', A('read')]].forEach(([s, t0], k) =>
  FG.k(S.chip(1300, 150 + k * 120, s, t0 - 0.25, fo({ size: 44, w: 5 })).el));
// keep the versions -> clean again, without fetching again
const vr = A('versions,');
[0, 1, 2].forEach((k) => S.sdoc(130 + k * 26, 510 + k * 18, vr - 0.5 + k * 0.15, fo({ dw: 70, dh: 88, lines: k === 2 ? 2 : 0 })));
FG.text('versions', 300, 560, vr, { size: 44 });
const cl = A('clean');
S.cycle(560, 590, 40, cl - 0.4, fo({ w: 5 }));
FG.text('clean again', 620, 562, cl, { size: 44 });
const fe = A('fetching');
DRAW.cloud(1040, 556, fe - 0.4, fo({ r: 1.1, w: 5 }));
FG.text('fetch again', 1040, 606, fe, { align: 'center', size: 38, color: mu });
S.cross(1040, 566, 50, A('again.', I('fetching')) - 0.1, fo({ color: ac, w: 8 }));
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); PB.apply(t); } });
