// Scene s23: lab eight: place the data yourself before looking at the answer; several stores can be fine; the
// "rethink" ones skipped one of the four questions, usually consistency or the query shape.
const ST = S.ST;
WB.text('lab eight', 370, 70, 0.3, { align: 'center', size: 60 });
const lp = DRAW.laptop(130, 180, 480, 280, 0.6, { w: 6 });
const pl = A('placement');
[0, 1, 2].forEach((k) => WB.rect(170, 210 + k * 70, 130, 50, pl - 1.2 + k * 0.15, 0.25, { w: 4 }));
[['obj', 230], ['rel', 330], ['vec', 430]].forEach(([k, y], i) => ST[k](520, y - 0, 0.42, pl - 0.6 + i * 0.15, { w: 4 }));
const card = WB.group(); WB.rect(170, 210, 130, 50, pl, 0.25, { w: 5, parent: card });
WB.fill(173, 213, 124, 44, pl + 0.1, 0.2, 'var(--tint)', { opacity: 0.45, parent: card });
// before looking at the answer
const bf = A('before');
WB.rect(700, 200, 220, 270, bf - 0.3, 0.5, { w: 6 });
WB.fill(704, 204, 212, 262, bf + 0.1, 0.4, 'var(--tint)', { opacity: 0.3 });
WB.text('?', 810, 270, A('looking') - 0.1, { align: 'center', size: 96, dur: 0.2 });
WB.text('answer', 810, 490, A('answer.') - 0.2, { align: 'center', size: 44, color: mu });
// several stores can be fine for the same data
const sv = A('several');
DRAW.doc(1110, 200, 110, 140, sv - 0.4, { w: 6 });
[['rel', 160], ['doc', 330]].forEach(([k, y], i) => { WB.arrow(1240, 270, 1430, y, sv + i * 0.3, 0.35, { w: 5, head: 18 });
  ST[k](1530, y, 0.75, sv + 0.2 + i * 0.3, { w: 5 }); S.tick(1650, y, A('fine') - 0.1 + i * 0.2, { w: 7 }); });
WB.text('several can be fine', 1440, 420, A('fine') + 0.2, { align: 'center', size: 44 });
// "rethink": a skipped question
const rt = A('rethink');
WB.rect(130, 600, 330, 200, rt - 0.5, 0.5, { w: 6 });
[720, 755].forEach((y, k) => WB.line(160, y, 420 - k * 60, y, rt - 0.2 + k * 0.08, 0.15, { w: 4, color: mu }));
const stp = WB.text('rethink', 295, 618, rt + 0.1, { align: 'center', size: 60, dur: 0.3 });
stp.style.transform += ' rotate(-12deg)';
const sk = A('skipped');
S.dashLine(480, 700, 640, 700, sk - 0.1, 0.4, { w: 5, color: mu });
const qx = [760, 1020, 1280, 1540], fq = A('four');
['access', 'cons', 'size', 'shape'].forEach((k, i) => S.Q[k](qx[i], 690, 0.9, fq - 0.5 + i * 0.15, { w: 6 }));
const cn = A('consistency,'), qs = A('query');
WB.text('consistency', qx[1], 760, cn - 0.1, { align: 'center', size: 40 });
WB.circle(qx[1], 715, 95, cn, 0.5, { ry: 100, w: 6, amp: 3, color: ac });
WB.text('query shape', qx[3], 760, qs - 0.1, { align: 'center', size: 40 });
WB.circle(qx[3], 715, 115, qs, 0.5, { ry: 100, w: 6, amp: 3, color: ac });
// hold fixes (real voice): short tints on the thing named
const MK = WB.group();
MARK.hl(920, 620, 200, 190, A('or', I('Usually')), { hold: 0.6, opacity: 0.45, parent: MK });
MARK.hl(1430, 620, 220, 190, A('shape.'), { hold: 0.6, opacity: 0.45, parent: MK });
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t);
  const p = prog(t, pl + 0.4, 0.8, 'inOutCubic'); card.setAttribute('transform', `translate(${200 * p} ${50 * p})`); } });
