// Scene s12: let's place our own data: the nine kinds of data become the placement strip (each "?" waits for
// a store), with the example numbers from the estimation sheet.
const pl = A('place');
const G = F.group(T - 0.8, 0, 0.6);
G.text('our data', 960, 70, 0.3, { align: 'center', size: 64 });
WB.line(830, 160, 1090, 160, 0.9, 0.3, G.o({ w: 5, color: mu }));
const SP = S.strip(F, { cards: pl - 0.2, q: A('numbers.') - 0.4 });
const ex = A('example');
DRAW.doc(870, 250, 180, 230, ex - 0.5, G.o({ w: 6 }));
G.text('example numbers', 960, 520, ex + 0.1, { align: 'center', size: 48 });
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); SP.apply(t); } });
