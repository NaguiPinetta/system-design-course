// Scene s16: embeddings -> vector index; nothing else searches by meaning at speed.
const PB = S.placeBoard(F, 3, T), FG = PB.FG, fo = FG.o, ST = S.ST;
[0, 1, 2].forEach((k) => { const y = 230 + k * 64, t0 = 0.2 + k * 0.18;
  WB.path(`M215 ${y - 22} L203 ${y - 22} L203 ${y + 22} L215 ${y + 22}`, t0, 0.15, fo({ w: 5 }));
  WB.path(`M385 ${y - 22} L397 ${y - 22} L397 ${y + 22} L385 ${y + 22}`, t0 + 0.1, 0.15, fo({ w: 5 }));
  [0, 1, 2, 3, 4].forEach((j) => WB.circle(235 + j * 33, y, 5, t0 + 0.15 + j * 0.04, 0.08, fo({ w: 6, amp: 0.3 }))); });
FG.text('embeddings', 300, 440, 0.6, { align: 'center', size: 44 });
const ve = A('vector');
WB.arrow(480, 300, 780, 300, ve - 0.6, 0.45, fo({ w: 7, head: 26 }));
ST.vec(960, 300, 1.7, ve - 0.2, fo({ w: 7 }));
FG.text('vector index', 960, 440, A('index.') - 0.2, { align: 'center', size: 44 });
PB.SP.place(3, A('index.'));
// nothing else: the other stores, crossed
const no = A('Nothing');
[['rel', 1320], ['search', 1500], ['obj', 1680]].forEach(([k, x], i) => {
  ST[k](x, 200, 0.6, no - 0.3 + i * 0.15, fo({ w: 4, color: mu }));
  S.cross(x, 200, 40, A('else') + i * 0.15, fo({ w: 6, color: mu })); });
FG.text('by meaning', 1500, 300, A('meaning') - 0.2, { align: 'center', size: 44 });
// at speed: a bolt by the vector index
const sp = A('speed.');
WB.poly([[1160, 170], [1126, 250], [1156, 250], [1122, 330]], sp - 0.3, 0.3, fo({ w: 7, amp: 0.5, color: ac }));
FG.text('at speed', 1500, 400, sp - 0.1, { align: 'center', size: 44 });
// hold fixes (real voice): short tints on the thing named
const MK = WB.group();
MARK.hl(800, 160, 330, 260, A('searches'), { hold: 0.6, opacity: 0.45, parent: MK });
MARK.hl(1280, 280, 440, 200, A('speed.'), { hold: 0.6, opacity: 0.45, parent: MK });
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); PB.apply(t); } });
