// Scene s15: chunk text -> search index (keyword search needs the words); a copy next to the vectors, so the
// answer step can fetch it by id.
const PB = S.placeBoard(F, 2, T), FG = PB.FG, fo = FG.o, ST = S.ST;
[0, 1, 2].forEach((k) => { WB.rect(200, 220 + k * 62, 200, 46, 0.2 + k * 0.15, 0.25, fo({ w: 5 }));
  WB.line(220, 243 + k * 62, 360 - k * 30, 243 + k * 62, 0.4 + k * 0.15, 0.15, fo({ w: 4, color: mu })); });
FG.text('chunk text', 300, 440, 0.7, { align: 'center', size: 44 });
const se = A('search', 0);
WB.arrow(480, 300, 780, 300, se - 0.6, 0.45, fo({ w: 7, head: 26 }));
ST.search(960, 300, 1.7, se - 0.2, fo({ w: 7 }));
FG.text('search index', 960, 440, A('index,') - 0.2, { align: 'center', size: 44 });
PB.SP.place(2, A('index,'));
const ws = FG.text('needs the words', 1290, 120, A('needs') - 0.2, { size: 44 });
S.under(ws, A('words.'), fo({ w: 6, color: ac }));
// a copy next to the vectors
const cp = A('copy');
ST.vec(1380, 330, 0.9, A('vectors,') - 0.5, fo({ w: 6 }));
FG.text('vectors', 1380, 410, A('vectors,'), { align: 'center', size: 40 });
S.sdoc(1520, 270, cp - 0.2, fo({ dw: 76, dh: 96, fresh: 0.35 }));
FG.text('copy', 1558, 380, cp + 0.3, { align: 'center', size: 40 });
// the answer step fetches it by id
const an = A('answer');
FG.k(S.chip(1640, 560, 'answer', an - 0.3, fo({ size: 44, w: 5 })).el);
WB.arrow(1720, 520, 1610, 430, A('fetch') - 0.3, 0.35, fo({ w: 6, head: 20 }));
FG.text('by id', 1740, 430, A('id.') - 0.3, { size: 40 });
// hold fixes (real voice): short tints on the thing named
const MK = WB.group();
MARK.hl(1600, 500, 300, 130, A('answer'), { hold: 0.5, opacity: 0.45, parent: MK });
MARK.hl(1480, 250, 240, 220, A('id.'), { hold: 0.6, opacity: 0.45, parent: MK });
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); PB.apply(t); } });
