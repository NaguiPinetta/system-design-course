// Project file (not a kit file, sync.sh never touches it): the lesson's recurring pipeline strip.
// One layout for every scene, so the viewer sees one diagram growing. STRIP.make({ part: t0, ... }) draws only
// the parts listed, each at its own time; parts are SVG groups + HTML labels that the scene can fade (S.op).
// Layout: document path along the top row, left to right, into the index; question path as a loop on the right
// (person asks -> retrieve, which reads the index -> answer -> back to the person); support parts in a bottom band.
(function () {
  const mu = 'var(--muted)';
  const BOX = { collect: [286, 200], clean: [512, 200], chunk: [738, 200], embed: [964, 200], retrieve: [1456, 200], answer: [1456, 420] };
  const BW = 180, BH = 100, IDX = { x: 1200, y: 160, w: 200, h: 180 }, PX = 1772, PY = 470;
  const SUP = { meta: 270, queue: 720, monitor: 1170, acl: 1620 };
  const RECT = { sources: { x: 70, y: 180, w: 160, h: 200 }, index: IDX, ask: { x: 1690, y: 285, w: 170, h: 240 },
    meta: { x: 120, y: 600, w: 300, h: 270 }, queue: { x: 570, y: 600, w: 300, h: 270 }, monitor: { x: 1020, y: 600, w: 300, h: 270 }, acl: { x: 1470, y: 600, w: 300, h: 270 } };
  Object.entries(BOX).forEach(([k, [x, y]]) => (RECT[k] = { x, y, w: BW, h: BH }));
  const LABEL = { collect: 'collect', clean: 'clean', chunk: 'chunk', embed: 'embed', retrieve: 'retrieve', answer: 'answer' };

  function make(at, opt = {}) {
    const parts = {};
    const sub = opt.sub !== false, SA = opt.subAt || {};
    const subText = (n, str, c, t) => { const a = SA[n]; return WB.text(str, c, 808, a ? a[0] : t, { align: 'center', size: 34, color: mu, dur: a ? a[1] : undefined }); };
    function part(name) {
      const g = WB.group(); const els = [];
      return (parts[name] = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }), k: (el) => (el && els.push(el), el) });
    }
    const arrow = (p, x1, y1, x2, y2, t, e = {}) => WB.arrow(x1, y1, x2, y2, t, 0.3, p.o({ w: 5, head: 16, ...e }));
    const draw = {
      docLabel(t, p) { p.k(WB.text('document path', 610, 62, t, { align: 'center', size: 48 }));
        WB.line(440, 130, 780, 130, t + 0.55, 0.4, p.o({ w: 5, color: mu })); },
      qLabel(t, p) { p.k(WB.text('question path', 1658, 62, t, { align: 'center', size: 48 }));
        WB.line(1490, 130, 1826, 130, t + 0.55, 0.4, p.o({ w: 5, color: mu })); },
      sources(t, p) { DRAW.docs(84, 214, 92, 112, 3, t, p.o({ w: 5 }));
        p.k(WB.text('sources', 150, 336, t + 0.5, { align: 'center', size: 40 })); },
      index(t, p) { WB.rect(IDX.x, IDX.y, IDX.w, IDX.h, t, 0.5, p.o({ w: 7 }));
        p.k(WB.text('index', IDX.x + IDX.w / 2, IDX.y + 14, t + 0.35, { align: 'center', size: 46 }));
        arrow(p, 1150, 250, 1194, 250, t + 0.2); },
      vec(t, p) { DRAW.db(1253, 248, 62, 54, t, p.o({ w: 5 })); DRAW.db(1347, 248, 62, 54, opt.vec2 != null ? opt.vec2 : t + 0.5, p.o({ w: 5 })); },
      ask(t, p) { DRAW.person(PX, PY, t, p.o({ s: 0.95, w: 6 }));
        arrow(p, 1722, 345, 1646, 268, t + 0.6);
        p.k(WB.text('people & tools', PX - 14, PY + 6, t + 0.7, { align: 'center', size: 34, color: mu })); },
      ret(t, p) { arrow(p, 1646, 470, 1722, 420, t); },
      meta(t, p) { const c = SUP.meta; DRAW.db(c, 628, 150, 84, t, p.o());
        p.k(WB.text('metadata store', c, 752, t + 0.5, { align: 'center', size: 42 }));
        if (sub) p.k(subText('meta', 'what · when · where', c, t + 0.9)); },
      queue(t, p) { const c = SUP.queue;
        [0, 1, 2, 3].forEach((k) => WB.rect(c - 150 + k * 66, 650, 52, 64, t + k * 0.12, 0.3, p.o({ w: 5 })));
        WB.arrow(c + 116, 682, c + 168, 682, t + 0.5, 0.25, p.o({ w: 5, head: 16 }));
        p.k(WB.text('job queue', c, 752, t + 0.5, { align: 'center', size: 42 }));
        if (sub) p.k(subText('queue', 'work waiting', c, t + 0.9)); },
      monitor(t, p) { const c = SUP.monitor; p.needle = DRAW.gauge(c, 728, 92, t, p.o());
        p.k(WB.text('monitoring', c, 752, t + 0.6, { align: 'center', size: 42 }));
        if (sub) p.k(subText('monitor', 'up? fast? good? cost?', c, t + 1.0)); },
      acl(t, p) { const c = SUP.acl;
        WB.path(`M${c - 36} 672 L${c - 36} 650 A36 36 0 0 1 ${c + 36} 650 L${c + 36} 672`, t, 0.4, p.o());
        WB.rect(c - 60, 672, 120, 76, t + 0.3, 0.4, p.o());
        WB.circle(c, 702, 9, t + 0.6, 0.2, p.o({ w: 5 })); WB.line(c, 711, c, 728, t + 0.7, 0.15, p.o({ w: 5 }));
        p.k(WB.text('access control', c, 752, t + 0.5, { align: 'center', size: 42 }));
        if (sub) p.k(subText('acl', 'who may see what', c, t + 0.9)); },
    };
    const into = { collect: [236, 250], clean: [472, 250], chunk: [698, 250], embed: [924, 250] };
    Object.keys(LABEL).forEach((k) => (draw[k] = (t, p) => {
      const [x, y] = BOX[k];
      p.k(DRAW.box(x, y, BW, BH, LABEL[k], t, p.o({ size: 42 })));
      if (into[k]) arrow(p, into[k][0], into[k][1], x - 6, y + 50, t - 0.2);
      if (k === 'retrieve') arrow(p, 1404, 250, x - 6, 250, t - 0.2);
      if (k === 'answer') arrow(p, 1546, 304, 1546, 414, t - 0.2);
    }));
    // fixed drawing order, so strokes do not depend on the order of `at`
    ['docLabel', 'qLabel', 'sources', 'collect', 'clean', 'chunk', 'embed', 'index', 'vec', 'retrieve', 'ask', 'answer', 'ret',
      'meta', 'queue', 'monitor', 'acl'].forEach((n, i) => { if (at[n] != null) { WB.seed(500 + i * 37); draw[n](at[n], part(n)); } });
    WB.seed(opt.seed || 9);
    const op = (names, f) => [].concat(names).forEach((n) => { const p = parts[n]; if (!p) return;
      p.g.style.opacity = f; p.els.forEach((el) => (el.style.opacity = f)); });
    // A light tint behind a part, revealed at t0 (the scene controls its opacity afterwards).
    const tint = (n, t0, o = {}) => { const r = RECT[n];
      return WB.fill(r.x + 4, r.y + 4, r.w - 8, r.h - 8, t0, 0.4, 'var(--tint)', { opacity: o.opacity || 0.3, parent: o.parent }); };
    return { parts, op, tint, rect: (n) => RECT[n] };
  }

  // Fade groups: an SVG group plus HTML labels that leave together at tOut (over 0.6 s).
  function phase(tOut, list) {
    const g = WB.group(), els = [];
    const P = { g, els, tOut, o: (e = {}) => ({ w: 6, parent: g, ...e }), k: (el) => (el && els.push(el), el) };
    if (list) list.push(P); return P;
  }
  function fade(t, list) { for (const P of list) { const f = 1 - MG.prog(t, P.tOut, 0.6, 'inOutCubic');
    P.g.style.opacity = f; P.els.forEach((el) => (el.style.opacity = f)); } }
  // Small icons used by several scenes. o.parent puts them in a group.
  const ICON = {
    browser(x, y, w, h, t, o = {}) { WB.rect(x, y, w, h, t, 0.45, { w: 6, ...o }); WB.line(x, y + 34, x + w, y + 34, t + 0.35, 0.2, { w: 5, ...o });
      [0, 1, 2].forEach((k) => WB.circle(x + 20 + k * 22, y + 17, 6, t + 0.45 + k * 0.05, 0.12, { w: 4, ...o })); },
    folder(cx, cy, t, o = {}) { WB.poly([[cx - 100, cy - 60], [cx - 40, cy - 60], [cx - 24, cy - 40], [cx + 100, cy - 40], [cx + 100, cy + 60], [cx - 100, cy + 60]], t, 0.6, { w: 6, closed: true, amp: 1.2, ...o }); },
    bubble(x, y, w, h, t, o = {}) { WB.poly([[x, y], [x + w, y], [x + w, y + h], [x + 60, y + h], [x + 24, y + h + 34], [x + 34, y + h], [x, y + h]], t, 0.6, { w: 6, closed: true, amp: 1.2, ...o }); },
    tag(x, y, w, h, t, o = {}) { WB.poly([[x, y + h / 2], [x + 32, y], [x + w, y], [x + w, y + h], [x + 32, y + h]], t, 0.45, { w: 5, closed: true, amp: 1, ...o });
      WB.circle(x + 30, y + h / 2, 7, t + 0.4, 0.15, { w: 4, ...o }); },
    lens(cx, cy, r, t, o = {}) { WB.circle(cx, cy, r, t, 0.4, { w: 7, ...o }); WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t + 0.35, 0.2, { w: 9, ...o }); },
    lock(cx, y, t, o = {}, s = 1) { const a = 30 * s, b = 50 * s, h = 64 * s;
      WB.path(`M${cx - a} ${y} L${cx - a} ${y - 16 * s} A${a} ${a} 0 0 1 ${cx + a} ${y - 16 * s} L${cx + a} ${y}`, t, 0.35, { w: 6, ...o });
      WB.rect(cx - b, y, 2 * b, h, t + 0.25, 0.35, { w: 6, ...o }); WB.circle(cx, y + h * 0.42, 7 * s, t + 0.55, 0.15, { w: 4, ...o }); },
    stopwatch(cx, cy, r, t, o = {}) { WB.circle(cx, cy, r, t, 0.4, { w: 6, ...o }); WB.line(cx, cy - r, cx, cy - r - 14, t + 0.3, 0.1, { w: 6, ...o });
      WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t + 0.35, 0.1, { w: 6, ...o }); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t + 0.45, 0.15, { w: 5, ...o }); },
  };
  // Every part, already drawn before the scene starts (for scenes that continue the previous drawing).
  const ALL = ['docLabel', 'qLabel', 'sources', 'collect', 'clean', 'chunk', 'embed', 'index', 'vec', 'retrieve', 'ask', 'answer', 'ret', 'meta', 'queue', 'monitor', 'acl'];
  const before = (names) => Object.fromEntries(names.map((n) => [n, -3]));
  // Pointer highlight: a tint that wipes in over something as it is named, stays `hold` seconds, then fades
  // (so it marks the word without piling up). Call STRIP.marks(t) in the scene's render.
  const HL = [];
  function hl(x, y, w, h, t0, o = {}) { const el = WB.fill(x, y, w, h, t0, 0.35, o.color || 'var(--tint)', { opacity: o.opacity || 0.5, parent: o.parent, rx: o.rx });
    HL.push({ el, t0, hold: o.hold != null ? o.hold : 1.4, op: o.opacity || 0.5 }); return el; }
  const hlPart = (n, t0, o) => { const r = RECT[n]; return hl(r.x - 6, r.y - 6, r.w + 12, r.h + 12, t0, o); };
  function marks(t) { for (const m of HL) m.el.style.opacity = m.op * (1 - MG.prog(t, m.t0 + 0.35 + m.hold, 0.4, 'inOutCubic')); }
  window.STRIP = { make, ALL, before, RECT, phase, fade, ICON, hl, hlPart, marks };
})();
// The two story markers used by s13-s15 (same seed every time, so a cut between scenes does not jitter).
// Story 1: a wiki page (by the sources). Story 2: a question bubble (by the person). Each returns { g, els }.
window.STORY = {
  one(t0) { WB.seed(701); const g = WB.group(), els = [];
    const tint = WB.fill(114, 414, 48, 62, t0 + 0.3, 0.3, 'var(--tint)', { opacity: 0.45, parent: g });
    DRAW.doc(110, 410, 56, 70, t0, { w: 5, lines: 2, parent: g });
    els.push(WB.text('story 1: wiki edit', 70, 494, t0 + 0.2, { size: 36 }));
    return { g, els, tint }; },
  two(t0) { WB.seed(702); const g = WB.group(), els = [];
    STRIP.ICON.bubble(1650, 556, 110, 60, t0, { w: 5, parent: g });
    els.push(WB.text('?', 1705, 558, t0 + 0.4, { size: 44, align: 'center' }));
    els.push(WB.text('story 2: question', 1700, 648, t0 + 0.2, { size: 36, align: 'center' }));
    return { g, els }; },
};
