// Scene s20: question and answer logs (example: about two million rows a year) -> a relational table for now;
// a wide-column store if it grows a lot.
const PB = S.placeBoard(F, 7, T), FG = PB.FG, fo = FG.o, ST = S.ST;
S.bubble(180, 200, 170, 80, 220, 320, 0.2, fo({ w: 5 }));
WB.line(205, 240, 320, 240, 0.6, 0.15, fo({ w: 4, color: mu }));
S.bubble(260, 300, 170, 70, 400, 400, 0.7, fo({ w: 5 }));
WB.line(285, 335, 400, 335, 1.0, 0.15, fo({ w: 4, color: mu }));
FG.text('Q&A logs', 300, 440, A('logs?') - 0.2, { align: 'center', size: 44 });
// the example number, as said
FG.k(S.chip(120, 580, 'example: about two million rows a year', A('About') - 0.2, fo({ size: 40, w: 5 })).el);
const re = A('relational');
WB.arrow(480, 300, 780, 300, re - 0.6, 0.45, fo({ w: 7, head: 26 }));
ST.rel(960, 300, 1.7, re - 0.2, fo({ w: 7 }));
FG.text('relational table', 960, 440, A('table') - 0.2, { align: 'center', size: 44 });
PB.SP.place(7, A('table'));
const fi = A('fine');
S.tick(1290, 150, fi - 0.1, fo({ w: 8 }));
FG.text('fine for now', 1350, 110, fi, { size: 44 });
// a wide-column store, if it grows a lot
const wc = A('wide-column');
ST.wide(1660, 380, 1.1, wc - 0.3, fo({ w: 6 }));
FG.text('wide-column', 1660, 450, wc + 0.1, { align: 'center', size: 40 });
const gr = A('grows');
WB.arrow(1260, 560, 1520, 400, gr - 0.4, 0.5, fo({ w: 6, head: 22, color: mu }));
FG.text('if it grows a lot', 1660, 510, gr, { align: 'center', size: 40, color: mu });
// hold fixes (real voice): short tints on the thing named
const MK = WB.group();
MARK.hl(830, 200, 280, 300, A('table'), { hold: 0.6, opacity: 0.45, parent: MK });
MARK.hl(1270, 100, 520, 120, A('now.'), { hold: 0.6, opacity: 0.45, parent: MK });
MARK.hl(1540, 310, 250, 200, A('store,'), { hold: 0.6, opacity: 0.45, parent: MK });
MARK.hl(1250, 380, 300, 200, A('grows'), { hold: 0.5, opacity: 0.45, parent: MK });
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); PB.apply(t); } });
