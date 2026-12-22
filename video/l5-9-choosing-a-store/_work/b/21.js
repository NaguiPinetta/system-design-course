// Scene s21: cached answers -> a key-value store with an expiry; module six covers the rules.
const PB = S.placeBoard(F, 8, T), FG = PB.FG, fo = FG.o, ST = S.ST;
S.bubble(180, 210, 240, 120, 230, 380, 0.2, fo({ w: 5 }));
[250, 290].forEach((y, k) => WB.line(210, y, 380 - k * 50, y, 0.6 + k * 0.12, 0.15, fo({ w: 4, color: mu })));
FG.text('cached answers', 300, 440, A('answers') - 0.2, { align: 'center', size: 44 });
const kv = A('key-value');
WB.arrow(480, 300, 780, 300, kv - 0.6, 0.45, fo({ w: 7, head: 26 }));
ST.kv(960, 300, 1.7, kv - 0.2, fo({ w: 7 }));
FG.text('key-value store', 960, 440, A('store') - 0.1, { align: 'center', size: 44 });
PB.SP.place(8, A('store') + 0.2);
// with an expiry: a clock, and an entry that fades away
const ex = A('expiry.');
S.Q.cons(1360, 240, 1.2, ex - 0.6, fo({ w: 6 }));
FG.text('expiry', 1360, 320, ex, { align: 'center', size: 44 });
const E = F.group(ex + 0.8, 0, 1.2);
S.sdoc(1560, 190, A('with') - 0.2, E.o({ dw: 90, dh: 112, fresh: 0.35 }));
WB.arrow(1440, 240, 1540, 240, ex + 0.2, 0.3, fo({ w: 5, head: 18, color: mu }));
const m6 = FG.k(S.chip(1300, 560, 'module six', A('Module') - 0.3, fo({ size: 44, w: 5 })).el);
S.under(m6, A('rules.') - 0.1, fo({ w: 6, color: ac, dy: 22, pad: 24 }));
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); PB.apply(t); } });
