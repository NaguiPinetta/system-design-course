// Scene s01: a kitchen, its five pieces of furniture, nobody argues which is best, ask about each food.
const K = S.K;
WB.line(70, 740, 1850, 740, 0.25, 0.8, { w: 6, color: mu });
WB.text('a kitchen', 960, 50, A('kitchen.') - 0.5, { align: 'center', size: 64 });
const fr = A('fridge,') - 0.3;
K.fridge(100, 260, 230, 480, fr);
WB.text('fridge', 215, 756, fr + 0.4, { align: 'center', size: 40, color: mu });
const fz = A('freezer,') - 0.3;
K.freezer(380, 560, 260, 180, fz);
WB.text('freezer', 510, 756, fz + 0.4, { align: 'center', size: 40, color: mu });
const sr = A('spice') - 0.3;
K.spiceRack(690, 410, 280, sr);
WB.text('spice rack', 830, 536, sr + 0.5, { align: 'center', size: 40, color: mu });
const bb = A('bread') - 0.3;
WB.line(1010, 606, 1290, 606, bb - 0.2, 0.25, { w: 7 });
WB.line(1035, 606, 1035, 740, bb - 0.05, 0.15, { w: 6 }); WB.line(1265, 606, 1265, 740, bb, 0.15, { w: 6 });
K.breadBin(1045, 600, 210, 150, bb + 0.1);
WB.text('bread bin', 1150, 756, bb + 0.5, { align: 'center', size: 40, color: mu });
const cb = A('cupboard.') - 0.3;
K.cupboard(1340, 280, 260, 460, cb);
WB.text('cupboard', 1470, 756, cb + 0.4, { align: 'center', size: 40, color: mu });
// nobody argues which is best
const best = WB.text('which is best?', 830, 170, A('Nobody') - 0.1, { align: 'center', size: 56 });
S.strike(best, A('best.') + 0.2, { color: ac, w: 7 });
// ask about each food
const fd = A('food');
K.milk(1695, 740, 1.1, A('questions') - 0.4);
K.flour(1805, 740, 0.9, A('each') - 0.2);
WB.text('milk', 1695, 756, A('questions'), { align: 'center', size: 40, color: mu });
WB.text('flour', 1805, 756, A('each'), { align: 'center', size: 40, color: mu });
WB.text('?', 1695, 470, fd - 0.1, { align: 'center', size: 72, dur: 0.2 });
WB.text('?', 1805, 520, fd + 0.3, { align: 'center', size: 72, dur: 0.2 });
MARK.hl(1630, 430, 230, 320, A('instead.'), { hold: 0.9, opacity: 0.3 });
// hold fixes (real voice): short tints on the thing named
const MK = WB.group();
MARK.hl(90, 250, 570, 500, A('argues'), { hold: 0.6, opacity: 0.25, parent: MK });
MARK.hl(1000, 270, 620, 480, A('one', I('which')), { hold: 0.6, opacity: 0.25, parent: MK });
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); } });
