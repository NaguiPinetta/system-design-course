// Scene s11: what one more store costs (run, learn, monitor, secure, back up, pay, permissions); several
// stores are normal, a pipeline needs a few; but fewer is better: a relational database can be a small queue
// or hold a log, and for modest sizes beat running another system.
const ST = S.ST;
const P1 = F.group(A('Using') - 0.6), P2 = F.group(A('But') - 0.5), P3 = F.group();
// 1. one more store and its chores
const ev = A('Every');
DRAW.db(960, 330, 220, 170, ev - 0.2, P1.o({ w: 7 }));
P1.text('one more store', 960, 560, A('add') - 0.1, { align: 'center', size: 44 });
const ch = [
  ['run', A('run,'), 460, 210, (t, o) => S.gear(460, 210, 44, t, o)],
  ['learn', A('learn,'), 460, 460, (t, o) => { WB.path('M400 430 Q430 410 460 430 L460 500 Q430 480 400 500 Z', t, 0.35, o); WB.path('M460 430 Q490 410 520 430 L520 500 Q490 480 460 500', t + 0.2, 0.3, o); }],
  ['monitor', A('monitor,'), 460, 700, (t, o) => DRAW.gauge(460, 730, 66, t, o)],
  ['secure', A('secure,'), 1460, 210, (t, o) => S.lock(1460, 190, 1.3, t, o)],
  ['back up', A('back'), 1460, 460, (t, o) => { DRAW.db(1405, 425, 70, 50, t, o); WB.arrow(1448, 460, 1490, 460, t + 0.4, 0.2, { ...o, head: 14 }); DRAW.db(1530, 425, 70, 50, t + 0.5, o); }],
  ['pay for', A('pay'), 1460, 700, (t, o) => P1.k(S.Q.cost(1460, 720, 0.9, t, o))],
];
ch.forEach(([s, t0, x, y, ic], k) => {
  ic(t0 - 0.35, P1.o({ w: 6 }));
  P1.text(s, x, y + 60 + (k === 2 || k === 5 ? 24 : 0), t0 - 0.05, { align: 'center', size: 40 });
  const L = x < 960 ? [x + 110, y, 840, 330 + 85] : [x - 110, y, 1080, 330 + 85];
  S.dashLine(L[0], L[1], L[2] + (L[1] - 415) * 0.1, L[3] + (L[1] - 415) * 0.35, t0 - 0.2, 0.4, P1.o({ w: 4, color: mu }));
});
const pm = A('permissions');
S.lock(960, 676, 1, pm - 0.4, P1.o({ w: 6, color: ac }));
P1.text('permissions right?', 960, 740, pm, { align: 'center', size: 40 });
// 2. several kinds of store, each for what it does best: normal; a pipeline needs a few
const us = A('several');
[['rel', 560], ['search', 860], ['vec', 1160], ['obj', 1460]].forEach(([k, x], i) => {
  ST[k](x, 330, 1.1, us - 0.2 + i * 0.3, P2.o({ w: 6 }));
  P2.text(S.STN[k], x, 410, us + i * 0.3, { align: 'center', size: 40, color: mu });
  S.tick(x - 20, 200, A('best,') - 0.2 + i * 0.15, P2.o({ w: 7 }));
});
P2.text('normal', 960, 500, A('normal.') - 0.2, { align: 'center', size: 60 });
const kn = A('knowledge');
WB.path('M440 620 Q440 650 480 650 L960 650 Q1000 650 1010 690 Q1020 650 1060 650 L1540 650 Q1580 650 1580 620', kn - 0.3, 0.7, P2.o({ w: 5, color: mu }));
P2.text('a knowledge pipeline', 1010, 710, kn + 0.2, { align: 'center', size: 44 });
// 3. fewer is better: a relational database doing the small jobs
const fe = A('fewer');
P3.text('fewer is better', 960, 60, fe - 0.1, { align: 'center', size: 64, cls: 'accent' });
const rl = A('relational');
ST.rel(560, 400, 1.8, A('close,') - 0.2, P3.o({ w: 7 }));
P3.text('relational database', 560, 530, rl, { align: 'center', size: 44 });
const qu = A('queue,');
WB.arrow(700, 360, 880, 310, qu - 0.5, 0.35, P3.o({ w: 6, head: 20 }));
ST.queue(1000, 300, 0.8, qu - 0.3, P3.o({ w: 5 }));
P3.text('small queue', 1000, 350, qu, { align: 'center', size: 40 });
const lg = A('log,');
WB.arrow(700, 450, 880, 520, lg - 0.5, 0.35, P3.o({ w: 6, head: 20 }));
WB.rect(935, 470, 130, 110, lg - 0.3, 0.4, P3.o({ w: 5 }));
[495, 520, 545].forEach((y, k) => WB.line(955, y, 1045, y, lg + k * 0.08, 0.12, P3.o({ w: 4, color: mu })));
P3.text('log', 1000, 590, lg + 0.1, { align: 'center', size: 40 });
const md = A('modest');
S.Q.size(560, 720, 0.8, md - 0.3, P3.o({ w: 5 }));
P3.text('modest sizes', 560, 780, md + 0.2, { align: 'center', size: 40 });
const an = A('another');
DRAW.server(1400, 260, 280, 170, an - 0.6, P3.o({ w: 6 }));
P3.text('another system', 1540, 450, an - 0.2, { align: 'center', size: 40 });
S.cross(1540, 345, 70, A('system.') + 0.2, P3.o({ w: 9, color: ac }));
P3.text('>', 1230, 300, A('beat') - 0.1, { align: 'center', size: 96, dur: 0.2 });
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); } });
