// Scene s07: question two, the consistency need: old data, a lost write; permissions need strong guarantees,
// a usage dashboard can lag a minute.
const SB = S.sideStep(F, 0, 1, A('consistency') - 0.2);
const R = F.group(T - 0.8, 0, 0.6), ro = R.o;
// someone reads old data
const rd = A('reads');
S.mini(720, 330, 1.5, A('someone') - 0.2, ro({ w: 6 }));
DRAW.doc(800, 170, 110, 140, rd - 0.1, ro({ w: 6 }));
S.Q.cons(965, 200, 0.6, A('old', 0) - 0.3, ro({ w: 5 }));
R.text('old data', 860, 340, A('old', 0) + 0.1, { align: 'center', size: 40 });
// or a write gets lost
const wl = A('write');
S.pen(1270, 330, 0.9, wl - 0.4, ro({ w: 5 }));
WB.arrow(1400, 250, 1560, 250, wl - 0.1, 0.35, ro({ w: 6, head: 20 }));
S.dashRect(1580, 180, 110, 140, A('lost?') - 0.4, 0.5, ro({ w: 5, dash: 16, gap: 10 }));
R.text('?', 1635, 205, A('lost?'), { align: 'center', size: 64, dur: 0.2 });
R.text('lost write', 1560, 340, A('lost?') + 0.2, { align: 'center', size: 40 });
WB.line(640, 430, 1840, 430, A('permissions,') - 0.6, 0.5, ro({ w: 4, color: mu }));
// permissions: old data can be a leak -> strong
const pm = A('permissions,');
R.text('permissions', 900, 470, pm - 0.1, { align: 'center', size: 44 });
S.lock(790, 620, 2, pm + 0.2, ro({ w: 6 }));
const lk = A('leak,');
[[760, 740], [800, 760], [840, 740]].forEach(([x, y], k) => WB.path(`M${x} ${y} q -12 22 0 30 q 12 -8 0 -30`, lk - 0.2 + k * 0.12, 0.2, ro({ w: 5, color: ac })));
R.text('leak', 900, 740, lk, { size: 40 });
const sg = A('strong');
const se = R.text('strong', 1080, 600, sg - 0.1, { align: 'center', size: 60 });
S.under(se, A('guarantees.') - 0.1, ro({ w: 6 }));
// a usage dashboard: a minute late is fine
const us = A('usage');
R.text('usage dashboard', 1560, 470, us - 0.1, { align: 'center', size: 44 });
DRAW.gauge(1420, 690, 100, us + 0.2, ro({ w: 6 }));
const mn = A('minute');
S.Q.cons(1720, 630, 0.8, mn - 0.4, ro({ w: 5 }));
R.text('a minute of delay', 1600, 728, mn, { align: 'center', size: 38 });
const fi = A('fine.');
S.tick(1560, 812, fi - 0.2, ro({ w: 7 }));
R.text('fine', 1620, 786, fi - 0.1, { size: 44 });
// hold fixes (real voice): short tints on the thing named
const MK = WB.group();
MARK.hl(680, 540, 240, 260, A('old', I('permissions,')), { hold: 0.6, opacity: 0.45, parent: MK });
MARK.hl(700, 700, 300, 170, A('leak,'), { hold: 0.6, opacity: 0.45, parent: MK });
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); SB.render(t); } });
