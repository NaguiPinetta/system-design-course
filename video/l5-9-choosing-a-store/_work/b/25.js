// Scene s25: next, the capsule: an AI assistant places the data for us, and we check what it says.
const ST = S.ST;
WB.text('next: the capsule', 960, 60, 0.2, { align: 'center', size: 60 });
const ai = A('AI');
S.robot(380, 250, 0.9, ai - 0.9, { speed: 1.4 });
// its placement, in a bubble
const pl = A('place');
WB.poly([[640, 330], [520, 360], [640, 380]], pl - 0.6, 0.3, { w: 5, amp: 0.6 });
WB.rect(640, 200, 700, 440, pl - 0.5, 0.6, { w: 6 });
const R = [['source files', 'obj'], ['permissions', 'rel'], ['embeddings', 'vec']];
R.forEach(([s, k], i) => { const y = 290 + i * 120, t0 = pl - 0.1 + i * 0.4;
  WB.text(s, 680, y - 26, t0, { size: 40 });
  WB.arrow(940, y, 1060, y, t0 + 0.2, 0.25, { w: 5, head: 16 });
  ST[k](1140, y, 0.5, t0 + 0.35, { w: 5 }); });
// check what it says
const ck = A('check');
DRAW.person(1640, 760, ck - 0.9, { w: 7 });
S.magnifier(1430, 420, 60, ck - 0.2, { w: 7, color: ac });
const sa = A('says.');
R.forEach((_, i) => S.tick(1240, 290 + i * 120, sa - 0.5 + i * 0.3, { w: 7 }));
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); } });
