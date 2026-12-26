// Scene s24: in the design document, the data placement list: one row per kind of data, each marked as a
// source of truth or something we can rebuild; a decision log entry for any new store, saying why.
const ST = S.ST;
WB.rect(110, 70, 820, 800, 0.2, 0.7, { w: 6 });
WB.text('design document', 520, 90, 0.4, { align: 'center', size: 52 });
const pl = A('placement');
WB.text('data placement list', 520, 170, pl - 0.2, { align: 'center', size: 40, color: mu });
const rows = [['source files', 'obj', 1], ['cleaned text', 'obj', 0], ['chunk text', 'search', 0], ['embeddings', 'vec', 0], ['permissions', 'rel', 1], ['records', 'rel', 1]];
const RY = (k) => 290 + k * 92, ro = A('one row');
rows.forEach(([s, ic, truth], k) => { const y = RY(k), t0 = ro - 0.3 + k * 0.35;
  WB.line(140, y - 46, 900, y - 46, t0 - 0.1, 0.3, { w: 3, color: mu });
  WB.text(s, 160, y - 24, t0, { size: 38 });
  ST[ic](600, y, 0.42, t0 + 0.2, { w: 4 }); });
// legend and marks: star = source of truth, circular arrows = can rebuild
const star = (cx, cy, r, t0, o = {}) => WB.poly([...Array(10)].map((_, j) => { const a = -Math.PI / 2 + j * Math.PI / 5, rr = j % 2 ? r * 0.45 : r; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; }), t0, 0.4, { w: 5, closed: true, amp: 0.4, ...o });
const tr = A('truth,'), rb = A('rebuild.');
star(1060, 170, 36, A('source') - 0.2);
WB.text('source of truth', 1120, 138, A('source'), { size: 44 });
S.cycle(1060, 280, 32, rb - 0.5, { w: 5 });
WB.text('can rebuild', 1120, 250, rb - 0.3, { size: 44 });
let a = 0, b = 0;
rows.forEach(([, , truth], k) => { if (truth) star(800, RY(k), 26, tr + 0.2 + (a++) * 0.2); else S.cycle(800, RY(k), 24, rb + (b++) * 0.2, { w: 4 }); });
// the decision log: why this new store?
const dl = A('decision');
const lg = A('store', I('any'));
WB.rect(1150, 470, 600, 380, lg - 0.3, 0.6, { w: 6 });
WB.line(1200, 470, 1200, 850, lg + 0.2, 0.3, { w: 5 });
WB.text('decision log', 1475, 490, dl, { align: 'center', size: 48 });
const nr = A("doesn't");
S.dashRect(1240, 600, 130, 110, nr - 0.3, 0.5, { w: 4, dash: 14, gap: 8 });
ST.graph(1305, 655, 0.6, nr + 0.1, { w: 4 });
WB.text('new store', 1305, 720, A('run,') - 0.2, { align: 'center', size: 36, color: mu });
const wy = A('why.');
WB.text('why?', 1420, 620, wy - 0.3, { size: 60 });
[700, 750].forEach((y, k) => WB.line(1420, y, 1700 - k * 60, y, wy + 0.1 + k * 0.15, 0.3, { w: 4, color: mu }));
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); } });
