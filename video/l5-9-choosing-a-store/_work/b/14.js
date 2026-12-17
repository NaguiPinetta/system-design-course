// Scene s14: cleaned text -> object storage too; one file per document version; re-chunk without re-cleaning.
const PB = S.placeBoard(F, 1, T), FG = PB.FG, fo = FG.o, ST = S.ST;
S.sdoc(240, 220, 0.2, fo({ dw: 120, dh: 150, lines: 3, fresh: 0.35, w: 6 }));
FG.text('cleaned text', 300, 440, 0.6, { align: 'center', size: 44 });
const th = A('there');
WB.arrow(480, 300, 780, 300, th - 0.4, 0.4, fo({ w: 7, head: 26 }));
ST.obj(960, 300, 1.7, th - 0.1, fo({ w: 7 }));
FG.text('object storage, too', 960, 440, A('too.') - 0.3, { align: 'center', size: 44 });
PB.SP.place(1, A('too.') + 0.1);
// one file per document version
const on = A('One');
[0, 1].forEach((k) => { const y = 130 + k * 160, t0 = on - 0.2 + k * 0.9;
  S.sdoc(1300, y, t0, fo({ dw: 76, dh: 96 }));
  WB.arrow(1400, y + 48, 1540, y + 48, t0 + 0.4, 0.3, fo({ w: 5, head: 18 }));
  S.sdoc(1565, y, t0 + 0.6, fo({ dw: 76, dh: 96, fresh: 0.35 })); });
FG.text('version', 1338, 450, A('version,') - 0.3, { align: 'center', size: 40 });
FG.text('file', 1603, 450, A('version,') - 0.1, { align: 'center', size: 40 });
// re-chunk without re-cleaning
const rc = A('re-chunk');
S.sdoc(150, 520, rc - 0.6, fo({ dw: 76, dh: 96, fresh: 0.35 }));
WB.arrow(250, 568, 400, 568, rc - 0.2, 0.3, fo({ w: 5, head: 18 }));
[0, 1, 2].forEach((k) => WB.rect(420 + k * 66, 540, 52, 60, rc + k * 0.12, 0.2, fo({ w: 5 })));
FG.text('re-chunk', 520, 610, rc + 0.2, { align: 'center', size: 40 });
const re = A('re-cleaning.');
FG.k(S.chip(780, 570, 're-clean', re - 0.4, fo({ size: 44, w: 5 })).el);
S.cross(880, 570, 54, re + 0.3, fo({ color: ac, w: 8 }));
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); PB.apply(t); } });
