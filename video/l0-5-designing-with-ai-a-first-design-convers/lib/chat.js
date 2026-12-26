// Lesson 0.5 only (not a kit file): the recurring chat panel (person and assistant bubbles), the assistant
// robot from Lesson 0.1 shot 08, fading layers, and the pipeline draft diagram shared by several scenes.
// Load after wb.js and draw.js. Call CHAT.render(t) after WB.render(t) in the scene's render.
(function () {
  const fades = [];
  // A layer: SVG group plus the HTML texts that fade with it. L.o() gives stroke options in the group.
  function layer(parent) {
    const g = WB.group(); if (parent) parent.g.appendChild(g);
    const L = { g, els: [], o: (o = {}) => ({ w: 6, parent: g, ...o }), k: (el) => (L.els.push(el), el) };
    L.text = (s, x, y, t0, o) => L.k(WB.text(s, x, y, t0, o));
    L.tint = (x, y, w, h, t0, op = 0.25, dur = 0.5) => WB.fill(x, y, w, h, t0, dur, 'var(--tint)', { opacity: op, parent: g });
    return L;
  }
  // Opacity keyframes for a layer: [[t, v], ...] (MG.keys).
  function op(L, frames) { fades.push({ L, frames }); }
  function render(t) {
    const m = new Map();
    for (const f of fades) m.set(f.L, (m.get(f.L) == null ? 1 : m.get(f.L)) * MG.keys(t, f.frames));
    for (const [L, v] of m) { L.g.style.opacity = v; L.els.forEach((e) => (e.style.opacity = v)); }
  }

  // The assistant robot (same drawing as Lesson 0.1, shot 08). cx = centre, top = top of the antenna ball.
  // s scales it; o.head = head only. Size at s = 1: 220 wide, 404 tall (head only: 204).
  function robot(L, cx, top, s, t0, o = {}) {
    const X = (v) => cx + v * s, Y = (v) => top + v * s, w = (v) => Math.max(3, v * Math.min(1, s * 1.3));
    const sp = o.speed || 1, T = (d) => t0 + d / sp, D = (d) => d / sp;
    WB.rect(X(-110), Y(54), 220 * s, 150 * s, T(0), D(0.5), L.o({ w: w(6) }));
    L.tint(X(-104), Y(60), 208 * s, 138 * s, T(0.3), 0.32);
    WB.line(X(0), Y(54), X(0), Y(22), T(0.4), D(0.2), L.o({ w: w(5) }));
    WB.circle(X(0), Y(12), 10 * s, T(0.5), D(0.2), L.o({ w: w(5) }));
    WB.circle(X(-45), Y(116), 16 * s, T(0.5), D(0.25), L.o({ w: w(5) }));
    WB.circle(X(45), Y(116), 16 * s, T(0.6), D(0.25), L.o({ w: w(5) }));
    WB.poly([[X(-38), Y(162)], [X(0), Y(180)], [X(38), Y(162)]], T(0.7), D(0.25), L.o({ w: w(5) }));
    if (o.head) return;
    WB.rect(X(-85), Y(224), 170 * s, 180 * s, T(0.7), D(0.5), L.o({ w: w(5) }));
    L.tint(X(-79), Y(230), 158 * s, 168 * s, T(1.0), 0.2);
    [[-140, 150, -172, 120], [140, 150, 172, 120]].forEach(([a, b, c, d], i) =>
      WB.line(X(a), Y(b), X(c), Y(d), T(0.9 + i * 0.06), D(0.15), L.o({ w: w(6), color: 'var(--muted)' })));
  }
  // A small person avatar (head and shoulders), centred on cx, bottom at y.
  function personHead(L, cx, y, s, t0, o = {}) {
    WB.circle(cx, y - 52 * s, 17 * s, t0, 0.3, L.o({ w: o.w || 5 }));
    const arc = [...Array(13)].map((_, k) => [cx - 30 * s * Math.cos(Math.PI * k / 12), y - 26 * s * Math.sin(Math.PI * k / 12)]);
    WB.path(WB.roughD(arc, 0.8), t0 + 0.2, 0.3, L.o({ w: o.w || 5 }));
  }

  // The chat window. Returns the panel box {x, y, w, h}.
  function panel(L, x, y, w, h, t0, o = {}) {
    const sp = o.speed || 1;
    WB.rect(x, y, w, h, t0, 0.6 / sp, L.o({ w: 6 }));
    WB.line(x + 6, y + 76, x + w - 6, y + 76, t0 + 0.4 / sp, 0.3 / sp, L.o({ w: 4, color: 'var(--muted)' }));
    robot(L, x + 50, y + 12, 0.26, t0 + 0.5 / sp, { head: true, speed: 2 * sp });
    L.text('chat with the assistant', x + 92, y + 14, t0 + 0.6 / sp, { size: 38, color: 'var(--muted)', dur: o.speed ? 0.3 : 0.8 });
    return { x, y, w, h };
  }
  // A bubble in the panel P. who: 'me' (person, tinted, tail and avatar on the right) or 'ai' (assistant, left).
  // lines: short labels (38 px by default). Returns the text elements; draws over [t0, t0 + about 0.8].
  function say(L, P, who, y, h, lines, t0, o = {}) {
    const sp = o.speed || 1, me = who === 'me';
    const x = me ? P.x + 140 : P.x + 108, w = P.w - 230, b = y + h;
    const pts = me
      ? [[x, y], [x + w, y], [x + w, b - 28], [x + w + 28, b + 10], [x + w - 34, b], [x, b]]
      : [[x, y], [x + w, y], [x + w, b], [x + 34, b], [x - 28, b + 10], [x, b - 28]];
    WB.poly(pts, t0, 0.5 / sp, L.o({ w: 5, closed: true, amp: 1.4 }));
    if (me) L.tint(x + 5, y + 5, w - 10, h - 10, t0 + 0.3 / sp, 0.16);
    if (me) personHead(L, x + w + 66, b + 12, 1, t0 + 0.1 / sp);
    else robot(L, P.x + 54, b - 48, 0.3, t0 + 0.1 / sp, { head: true, speed: 2 * sp });
    const size = o.size || 38, lh = o.lh || size * 1.32, els = [];
    lines.forEach((s, i) => {
      if (!s) return;
      const at = Array.isArray(o.at) ? o.at[i] : t0 + 0.35 / sp + i * 0.35 / sp;
      els.push(L.text(s, x + 26, y + 14 + i * lh, at, { size, color: o.color, cls: o.cls && o.cls[i] || '', dur: o.speed ? 0.3 : undefined }));
    });
    return { x, y, w, h, els };
  }

  // The first-draft pipeline diagram (scenes 07 and 08). Right half of the board. o.speed redraws it fast.
  // Parts: sources (doc stack) -> ingest -> index (database); user -> chat -> index; chat -> user (answer).
  const DG = { src: [1000, 250], ingest: [1250, 270, 200, 100], index: [1650, 262], user: [1060, 700], chat: [1250, 590, 200, 100] };
  function draft(L, t0, o = {}) {
    const sp = o.speed || 1, T = (d) => t0 + d / sp, D = (d) => d / sp, txt = (s, x, y, d, oo = {}) => L.text(s, x, y, T(d), { align: 'center', size: 40, dur: o.speed ? 0.3 : undefined, ...oo });
    for (let k = 0; k < 3; k++) DRAW.doc(1000 + k * 18, 270 - k * 14, 110, 130, T(k * 0.18), { parent: L.g, opaque: true, lines: k === 2 ? 3 : 0, w: 5 });
    txt('sources', 1080, 410, 0.6);
    WB.arrow(1160, 320, 1236, 320, T(0.8), D(0.35), L.o({ w: 5, head: 18 }));
    WB.rect(1250, 270, 200, 100, T(1.0), D(0.5), L.o()); txt('ingest', 1350, 292, 1.3);
    WB.arrow(1462, 320, 1556, 320, T(1.6), D(0.35), L.o({ w: 5, head: 18 }));
    DRAW.db(1650, 270, 160, 100, T(1.8), { parent: L.g, w: 6 }); txt('index', 1790, 300, 2.3);
    DRAW.person(1060, 720, T(2.4), { parent: L.g, s: 0.75, w: 6 }); txt('user', 1060, 732, 2.8, { size: 38 });
    WB.arrow(1112, 620, 1236, 620, T(2.9), D(0.35), L.o({ w: 5, head: 18 }));
    WB.rect(1250, 590, 200, 100, T(3.1), D(0.5), L.o()); txt('chat', 1350, 612, 3.4);
    WB.arrow(1462, 600, 1610, 412, T(3.6), D(0.4), L.o({ w: 5, head: 18 }));
    WB.arrow(1236, 664, 1112, 664, T(3.9), D(0.35), L.o({ w: 5, head: 18 }));
  }

  // The chat of scenes 07 and 08: the person's instruction, then the assistant's draft with its assumption.
  // tt = { me, ai, as1, as2 } start times; o.speed redraws fast. Returns { me, ai } bubbles.
  function draftChat(C, P, tt, o = {}) {
    const sp = o.speed ? { speed: o.speed } : {};
    const me = say(C, P, 'me', 180, 76, ['say what you assume'], tt.me, { ...sp, at: [tt.me + 0.3 / (o.speed || 1)] });
    const ai = say(C, P, 'ai', 320, 290, ["here's a draft:", '', '', 'assumption:', 'nightly refresh OK'], tt.ai,
      { ...sp, at: [tt.ai + 0.3 / (o.speed || 1), 0, 0, tt.as1, tt.as2], lh: 52 });
    [0, 1, 2].forEach((k) => WB.rect(ai.x + 30 + k * 120, ai.y + 76, 90, 50, tt.ai + (0.5 + k * 0.15) / (o.speed || 1), 0.25 / (o.speed || 1), C.o({ w: 4, color: 'var(--muted)' })));
    return { me, ai };
  }
  // The assumption tag over the draft (a sticky note with a moon), linked to the ingest box.
  function tag(L, tt, o = {}) {
    const sp = o.speed || 1, D = (d) => d / sp;
    WB.rect(1180, 110, 640, 96, tt.as1 - D(0.3), D(0.5), L.o({ w: 5 }));
    L.tint(1185, 115, 630, 86, tt.as1, 0.3);
    L.text('assumption: nightly refresh', 1290, 128, tt.as1 + D(0.1), { size: 42, dur: o.speed ? 0.3 : 1.4 });
    WB.path('M 1228 132 A 26 26 0 1 0 1256 184 A 20 20 0 1 1 1228 132', tt.as2 - D(0.1), D(0.4), L.o({ w: 5 }));
    WB.line(1350, 210, 1350, 266, tt.as2 + D(0.4), D(0.25), L.o({ w: 4, color: 'var(--muted)' }));
  }

  window.CHAT = { layer, op, render, robot, personHead, panel, say, draft, draftChat, tag, DG };
})();
