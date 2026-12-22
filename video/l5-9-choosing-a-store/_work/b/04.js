// Scene s04: the data store "furniture" (seven families) on one shelf; the method decides what goes where,
// starting from the data, never from the product.
const ST = S.ST;
// choosing a data store works the same way: fridge = database
S.K.fridge(800, 70, 90, 150, 0.2, { w: 5 });
WB.text('=', 960, 92, 0.8, { align: 'center', size: 72, dur: 0.15 });
DRAW.db(1080, 100, 110, 84, 1.0, { w: 5 });
const names = [['rel', 'Relational,'], ['kv', 'key-value,'], ['doc', 'document,'], ['wide', 'wide-column,'], ['graph', 'graph,'], ['vec', 'vector'], ['search', 'search.']];
const fu = A('furniture.');
WB.line(70, 490, 1850, 490, fu - 0.4, 0.8, { w: 6, color: mu });
names.forEach(([k, w], i) => { const x = 150 + i * 270, t0 = A(w) - 0.3;
  ST[k](x, 350, 1, t0, { w: 6 });
  WB.text(S.STN[k], x, 422, t0 + 0.3, { align: 'center', size: 40, color: mu }); });
// what goes where: data -> method -> ?
const wh = A('what');
DRAW.docs(160, 610, 110, 140, 3, A('method') - 0.6, { w: 5 });
const dl = WB.text('data', 250, 770, A('method') - 0.2, { align: 'center', size: 48 });
const md = A('method');
WB.rect(640, 570, 190, 220, md - 0.1, 0.5, { w: 6 });
[620, 680, 740].forEach((y, k) => { WB.rect(665, y, 30, 30, md + 0.3 + k * 0.12, 0.15, { w: 4 });
  WB.line(715, y + 15, 805, y + 15, md + 0.35 + k * 0.12, 0.2, { w: 4, color: mu }); });
WB.text('the method', 735, 802, md + 0.4, { align: 'center', size: 40, color: mu });
WB.arrow(340, 680, 625, 680, A('deciding') - 0.1, 0.4, { w: 6, head: 22 });
WB.arrow(845, 680, 1060, 680, wh, 0.35, { w: 6, head: 22 });
WB.text('where?', 1160, 650, A('where.') - 0.2, { align: 'center', size: 52 });
// starts from the data, never from the product
S.ring(dl, A('data,', I('starts')) - 0.2, { color: ac, px: 40, py: 16 });
const pr = A('product.');
WB.rect(1460, 590, 230, 170, A('never') - 0.4, 0.5, { w: 6 });
WB.poly([[1460, 590], [1500, 545], [1730, 545], [1690, 590]], A('never') - 0.1, 0.3, { w: 6, amp: 0.8 });
WB.poly([[1690, 760], [1730, 715], [1730, 545]], A('never'), 0.25, { w: 6, amp: 0.8 });
WB.poly([[1575, 630], [1588, 662], [1622, 664], [1596, 686], [1605, 720], [1575, 700], [1545, 720], [1554, 686], [1528, 664], [1562, 662]], A('from', I('never')), 0.4, { w: 5, closed: true, amp: 0.5 });
WB.text('product', 1585, 776, pr - 0.3, { align: 'center', size: 40, color: mu });
S.cross(1590, 670, 90, pr + 0.2, { color: ac, w: 9 });
// hold fixes (real voice): short tints on the thing named
const MK = WB.group();
MARK.hl(120, 540, 360, 300, A('starts'), { hold: 0.6, opacity: 0.45, parent: MK });
MARK.hl(620, 550, 240, 300, A('the', I('starts')), { hold: 0.5, opacity: 0.45, parent: MK });
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); } });
