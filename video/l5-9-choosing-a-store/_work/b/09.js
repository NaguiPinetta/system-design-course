// Scene s09: question four, the query shape: joins, counts, nearest, best match, by key; a store is fast at
// the shapes it was built for (round peg drops in) and slow at the rest (square peg stuck).
const SB = S.sideStep(F, 2, 3, A('query') - 0.2);
const R = F.group(T - 0.8, 0, 0.6), ro = R.o, ST = S.ST;
const CX = [740, 980, 1220, 1470, 1720], cy = 200, ly = 280;
const it = [
  ['joins', A('joins?'), (t) => { ST.rel(690, cy, 0.4, t, ro({ w: 4 })); ST.rel(790, cy, 0.4, t + 0.15, ro({ w: 4 }));
    WB.line(717, cy, 763, cy, t + 0.4, 0.15, ro({ w: 5 })); }],
  ['counts', A('Counts?'), (t) => { [0, 1, 2, 3].forEach((k) => WB.line(945 + k * 20, cy - 38, 945 + k * 20, cy + 38, t + k * 0.06, 0.1, ro({ w: 5 })));
    WB.line(932, cy + 26, 1028, cy - 26, t + 0.3, 0.15, ro({ w: 5 })); }],
  ['nearest', A('Nearest'), (t) => { const d = S.dot(R.g, 9); d.setAttribute('cx', 1220); d.setAttribute('cy', cy); R.k(null);
    R.dots = { d, t }; [[-28, -20], [24, -22], [6, 30], [-70, 30], [72, 24], [60, -40]].forEach(([x, y], k) =>
      WB.circle(1220 + x, cy + y, 6, t + k * 0.05, 0.1, ro({ w: 4, amp: 0.3 })));
    WB.circle(1220, cy, 50, t + 0.35, 0.3, ro({ w: 4, color: mu, amp: 1 })); }],
  ['best match', A('best'), (t) => { [0, 1, 2].forEach((k) => WB.line(1430, cy - 34 + k * 34, 1540, cy - 34 + k * 34, t + k * 0.08, 0.15, ro({ w: k ? 4 : 7, color: k ? mu : 'var(--ink)' })));
    S.tick(1392, cy - 36, t + 0.35, ro({ w: 5, s: 0.6 })); }],
  ['by key', A('key?'), (t) => ST.kv(1720, cy, 0.75, t, ro({ w: 5 }))],
];
it.forEach(([s, t0, ic], k) => { ic(t0 - 0.35); R.text(s, CX[k], ly, t0, { align: 'center', size: 38 }); });
// a store: a board with holes for the shapes it was built for
const ev = A('Every');
WB.rect(720, 620, 760, 150, ev - 0.3, 0.6, ro({ w: 7 }));
WB.circle(840, 695, 44, ev + 0.2, 0.35, ro({ w: 6, amp: 0.8 }));
WB.poly([[1050, 650], [1098, 735], [1002, 735]], ev + 0.4, 0.35, ro({ w: 6, closed: true, amp: 0.6 }));
R.text('a store', 1100, 790, ev + 0.4, { align: 'center', size: 40, color: mu });
// fast: the round peg drops in
const fa = A('fast');
const pc = WB.group(); R.g.appendChild(pc); WB.circle(840, 470, 38, fa - 0.7, 0.3, { w: 7, amp: 0.8, parent: pc });
R.text('fast', 950, 440, fa + 0.1, { size: 52 });
WB.arrow(890, 520, 890, 600, fa - 0.4, 0.2, ro({ w: 5, head: 16, color: mu }));
// slow: the square peg creeps and does not fit
const sl = A('slow');
const ps = WB.group(); R.g.appendChild(ps); WB.rect(1570, 440, 86, 86, sl - 0.6, 0.35, { w: 7, parent: ps });
R.text('slow', 1612, 360, sl, { align: 'center', size: 52, cls: 'accent' });
// hold fixes (real voice): short tints on the thing named
const MK = WB.group();
MARK.hl(720, 620, 760, 150, A('built'), { hold: 0.6, opacity: 0.35, parent: MK });
MARK.hl(1340, 340, 360, 280, A('rest.'), { hold: 0.6, opacity: 0.4, parent: MK });
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); SB.render(t);
  pc.setAttribute('transform', `translate(0 ${225 * prog(t, fa + 0.1, 0.35, 'inQuad')})`);
  const s = prog(t, sl + 0.2, 3.5, 'linear'); ps.setAttribute('transform', `translate(${-180 * s} ${60 * Math.min(1, s * 2)})`);
  R.dots && (R.dots.d.style.opacity = prog(t, R.dots.t, 0.1)); } });
