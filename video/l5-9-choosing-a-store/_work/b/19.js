// Scene s19: jobs -> a queue, built for handing out work (to workers); more in module seven.
const PB = S.placeBoard(F, 6, T), FG = PB.FG, fo = FG.o, ST = S.ST;
[0, 1, 2].forEach((k) => { const x = 200 + k * 24, y = 210 + k * 50;
  const r = WB.rect(x, y, 150, 80, 0.2 + k * 0.15, 0.3, fo({ w: 5 })); r.setAttribute('fill', 'var(--ground)');
  S.gear(x + 40, y + 40, 16, 0.35 + k * 0.15, fo({ w: 4 })); WB.line(x + 72, y + 40, x + 130, y + 40, 0.45 + k * 0.15, 0.12, fo({ w: 4, color: mu })); });
FG.text('jobs', 300, 440, 0.6, { align: 'center', size: 44 });
const qu = A('queue,');
WB.arrow(480, 300, 760, 300, qu - 1.0, 0.4, fo({ w: 7, head: 26 }));
ST.queue(960, 300, 1.9, qu - 0.6, fo({ w: 7 }));
FG.text('queue', 960, 440, qu, { align: 'center', size: 44 });
PB.SP.place(6, qu + 0.3);
// handing out work: one job to each worker
const ha = A('handing');
const W = [170, 330, 490];
W.forEach((y, k) => { S.mini(1640, y + 80, 1.1, ha - 0.6 + k * 0.15, fo({ w: 6 }));
  WB.arrow(1150, 300, 1560, y + 10, ha - 0.3 + k * 0.15, 0.35, fo({ w: 5, head: 18 })); });
FG.text('handing out work', 1360, 560, A('work.') - 0.3, { align: 'center', size: 44 });
const ds = W.map(() => S.dot(FG.g, 11));
FG.k(S.chip(160, 600, 'module seven', A('module') - 0.3, fo({ size: 44, w: 5 })).el);
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); PB.apply(t);
  ds.forEach((d, k) => { const p = (((t - ha) / 1.3 + k * 0.33) % 1 + 1) % 1, y = W[k] + 10;
    d.setAttribute('cx', 1150 + 410 * p); d.setAttribute('cy', 300 + (y - 300) * p); d.style.opacity = t > ha + 0.3 ? 1 : 0; }); } });
