// Scene s05: for each kind of data, four questions answered in writing (the sheet).
const Q = S.Q;
[[150, 220], [150, 400], [150, 580]].forEach(([x, y], k) => S.sdoc(x, y, 0.2 + k * 0.25, { dw: 100, dh: 126, lines: 3, w: 5 }));
WB.text('each kind of data', 230, 740, A('kind') - 0.2, { align: 'center', size: 40, color: mu });
WB.arrow(300, 470, 620, 470, A('answer') - 0.4, 0.4, { w: 6, head: 22 });
const sh = A('answer') - 0.1;
WB.rect(660, 90, 640, 780, sh, 0.6, { w: 6 });
const fq = A('four');
WB.text('four questions', 980, 110, fq - 0.1, { align: 'center', size: 56 });
WB.line(800, 190, 1160, 190, fq + 0.5, 0.3, { w: 5, color: mu });
const Y = [300, 450, 600, 750], ic = ['access', 'cons', 'size', 'shape'];
ic.forEach((k, i) => Q[k](770, Y[i], 0.8, fq + 0.2 + i * 0.25, { w: 5 }));
const wr = A('writing.');
Y.forEach((y, i) => { const t0 = wr - 0.7 + i * 0.4, x0 = 870, x1 = 1240 - (i % 2) * 60;
  WB.path(WB.roughD([...Array(25)].map((_, k) => [x0 + (x1 - x0) * k / 24, y + 8 * Math.sin(k * 1.7)]), 0.8), t0, 0.5, { w: 4, color: mu }); });
S.pen(1250, 770, 1, wr + 0.4, { w: 5 });
DRAW.person(1600, 760, A('you') - 0.2, { w: 7 });
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); } });
