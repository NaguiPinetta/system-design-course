// Scene s22: which of these can we rebuild? Indexes, cache, cleaned text: yes. Permissions, processing
// records, possibly source files: no. Those are the sources of truth: where backups matter most.
const icons = {}; for (let k = 0; k < 9; k++) icons[k] = -3;
const SP = S.strip(F, { icons });
const C = SP.cards, MY = 640;
MARK.hl(60, 690, 1800, 190, 0.2, { hold: 1.4, opacity: 0.28 });
const wh = A('which');
WB.text('can we rebuild it?', 860, 70, wh - 0.2, { align: 'center', size: 60 });
S.cycle(1260, 120, 40, A('rebuild') - 0.2, { w: 6 });
const yes = (i, t0) => S.tick(C[i].cx - 20, MY, t0, { w: 7 });
const no = (i, t0) => S.cross(C[i].cx, MY, 22, t0, { w: 7 });
const ix = A('indexes,'); yes(2, ix); yes(3, ix + 0.25);
yes(8, A('cache,'));
yes(1, A('cleaned'));
no(4, A('permissions,'));
no(5, A('processing'));
const sf = A('source');
no(0, sf);
WB.text('?', C[0].cx + 46, MY - 40, A('possibly') + 0.1, { align: 'center', size: 48, color: mu, dur: 0.15 });
// sources of truth: the three that cannot be rebuilt
const tr = A('truth.');
const st = WB.text('sources of truth', 640, 300, A('sources') - 0.2, { align: 'center', size: 56, cls: 'accent' });
[0, 4, 5].forEach((i, k) => {
  WB.arrow(640 + (C[i].cx - 640) * 0.15, 380, C[i].cx, MY - 50, tr - 0.2 + k * 0.15, 0.4, { w: 5, head: 18 });
  WB.fill(C[i].x + 4, S.SY + 4, C[i].w - 8, S.SH - 8, tr + k * 0.15, 0.4, 'var(--tint)', { opacity: 0.4 }); });
// backups matter most there
const bk = A('backups');
WB.arrow(860, 330, 1250, 330, bk - 0.5, 0.4, { w: 6, head: 22 });
DRAW.db(1340, 270, 110, 80, bk - 0.2, { w: 6 });
DRAW.db(1380, 250, 110, 80, bk + 0.1, { w: 6 });
WB.text('backups', 1400, 400, bk + 0.3, { align: 'center', size: 48 });
S.ring(st, A('most.') - 0.2, { color: ac, px: 30, py: 14 });
// hold fixes (real voice): short tints on the thing named
const MK = WB.group();
MARK.hl(C[0].x, 600, C[0].w, 270, A('possibly'), { hold: 0.6, opacity: 0.4, parent: MK });
MARK.hl(C[4].x, 600, C[5].x + C[5].w - C[4].x, 270, A('no.'), { hold: 0.6, opacity: 0.4, parent: MK });
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); SP.apply(t); } });
