// Scene s18: processing records -> the same database; one transaction updates a record and its metadata together.
const PB = S.placeBoard(F, 5, T), FG = PB.FG, fo = FG.o, ST = S.ST;
WB.rect(200, 210, 200, 170, 0.2, 0.4, fo({ w: 6 }));
[0, 1, 2].forEach((k) => { const y = 250 + k * 45; WB.line(220, y, 320, y, 0.5 + k * 0.12, 0.15, fo({ w: 4, color: mu }));
  S.tick(340, y - 4, 0.6 + k * 0.15, fo({ w: 5, s: 0.55 })); });
FG.text('records', 300, 440, 0.8, { align: 'center', size: 44 });
const sa = A('same');
WB.arrow(480, 300, 780, 300, sa - 0.6, 0.45, fo({ w: 7, head: 26 }));
ST.rel(960, 300, 1.7, sa - 0.2, fo({ w: 7 }));
FG.text('the same database', 960, 440, A('database.') - 0.2, { align: 'center', size: 44 });
PB.SP.place(5, A('database.'));
// one transaction: a record and its metadata
const on = A('One');
WB.rect(1300, 150, 440, 84, A('record') - 0.4, 0.4, fo({ w: 6 }));
FG.text('record', 1330, 164, A('record') - 0.1, { size: 44 });
WB.rect(1300, 280, 440, 84, A('metadata') - 0.4, 0.4, fo({ w: 6 }));
FG.text('metadata', 1330, 294, A('metadata') - 0.1, { size: 44 });
WB.path('M1770 140 Q1800 140 1800 170 L1800 230 Q1800 256 1824 256 Q1800 256 1800 282 L1800 344 Q1800 374 1770 374', on - 0.2, 0.6, fo({ w: 6, color: ac }));
FG.text('one transaction', 1520, 410, A('transaction') - 0.1, { align: 'center', size: 44 });
const tg = A('together.');
WB.fill(1304, 154, 432, 76, tg - 0.2, 0.3, 'var(--tint)', { opacity: 0.35, parent: FG.g });
WB.fill(1304, 284, 432, 76, tg - 0.2, 0.3, 'var(--tint)', { opacity: 0.35, parent: FG.g });
S.tick(1660, 192, tg + 0.1, fo({ w: 7 })); S.tick(1660, 322, tg + 0.1, fo({ w: 7 }));
WB.arrow(1100, 330, 1290, 322, A('update') - 0.3, 0.3, fo({ w: 5, head: 18, color: mu }));
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); PB.apply(t); } });
