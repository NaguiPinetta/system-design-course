// Scene s08: question three, size and growth: from the estimation sheet; a few gigabytes fit anywhere,
// hundreds of terabytes narrow the choice.
const SB = S.sideStep(F, 1, 2, A('size') - 0.2);
const R = F.group(T - 0.8, 0, 0.6), ro = R.o, ST = S.ST;
const es = A('estimation');
DRAW.doc(650, 90, 110, 140, es - 0.6, ro({ w: 6 }));
R.text('estimation sheet', 790, 120, es - 0.1, { size: 44 });
const KS = ['rel', 'kv', 'doc', 'wide', 'graph', 'vec', 'search', 'obj'], X = (i) => 980 + i * 122;
// a few gigabytes: everything fits
const fw = A('few');
DRAW.db(740, 310, 80, 56, fw - 0.4, ro({ w: 5 }));
R.text('a few gigabytes', 740, 400, A('gigabytes') - 0.1, { align: 'center', size: 38 });
KS.forEach((k, i) => ST[k](X(i), 350, 0.4, A('fit') - 0.3 + i * 0.07, ro({ w: 4 })));
KS.forEach((k, i) => S.tick(X(i) - 18, 278, A('anywhere.') - 0.2 + i * 0.07, ro({ w: 5, s: 0.7 })));
// hundreds of terabytes: the choice narrows fast
const hu = A('Hundreds');
DRAW.db(760, 540, 200, 190, hu - 0.4, ro({ w: 7 }));
R.text('hundreds of terabytes', 760, 790, A('terabytes') - 0.1, { align: 'center', size: 38 });
const keep = [3, 7], nar = A('narrow');
KS.forEach((k, i) => { const G = F.group(T - 0.8, 0, 0.6); if (!keep.includes(i)) G.then(A('very') - 0.3 + i * 0.08, 0.15, 0.35);
  ST[k](X(i), 640, 0.4, nar - 0.6 + i * 0.05, G.o({ w: 4 })); });
keep.forEach((i, k) => S.tick(X(i) - 18, 568, A('fast.') - 0.1 + k * 0.15, ro({ w: 6, s: 0.8 })));
MARK.hl(940, 570, 920, 140, A('fast.') + 0.4, { hold: 0.7, opacity: 0.25 });
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); SB.render(t); } });
