// Scene s10: a fifth question people forget: what does one more store cost?
const fi = A('fifth');
const SB = S.sideStep(F, 3, -1, 0.2, { all: true });
const C = F.group();
S.dashRect(66, 706, 470, 128, fi - 0.2, 0.6, C.o({ w: 5, color: ac, dash: 18, gap: 10 }));
S.Q.cost(128, 770, 0.7, fi + 0.2, C.o({ w: 5, label: false }));
C.text('one more store?', 205, 744, fi + 0.4, { size: 40 });
// people forget: a thought bubble with the four, the fifth slot empty
const fg = A('forget.');
DRAW.person(800, 560, A('people') - 0.3, { w: 7 });
S.bubble(900, 110, 520, 200, 830, 360, fg - 0.5, { w: 5 });
['access', 'cons', 'size', 'shape'].forEach((k, i) => S.Q[k](970 + i * 96, 210, 0.42, fg - 0.2 + i * 0.12, { w: 4 }));
S.dashRect(1330, 172, 70, 76, fg + 0.4, 0.4, { w: 4, color: mu, dash: 12, gap: 8 });
WB.text('?', 1365, 176, fg + 0.7, { align: 'center', size: 48, color: mu, dur: 0.15 });
// one more store: what does it cost?
const om = A('one', I('What'));
S.ST.rel(860, 760, 0.7, A('What') - 0.3, { w: 5 }); S.ST.search(1040, 760, 0.7, A('What') - 0.1, { w: 5 }); S.ST.vec(1220, 760, 0.7, A('does'), { w: 5 });
WB.text('+', 1340, 718, om - 0.1, { align: 'center', size: 64, dur: 0.15 });
S.dashRect(1400, 690, 150, 140, om + 0.1, 0.5, { w: 5, dash: 16, gap: 10 });
DRAW.db(1475, 725, 80, 60, A('store', I('more')) - 0.1, { w: 5 });
const co = A('cost?');
S.Q.cost(1720, 760, 0.9, co - 0.3, { w: 6, mark: '?' });
MARK.hl(1390, 680, 420, 160, co + 0.5, { hold: 0.6, opacity: 0.3 });
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); SB.render(t); } });
