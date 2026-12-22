// Lesson 1.7: the two rows of the assistant's answer (s05 writes them, s06 starts with them). Load after scene.js.
// CALLMAP.rows(tm, G): tm = start times by key (missing key = drawn before the scene starts); returns { r1, r2 }
// (arrays of HTML labels per row) so a scene can dim a row.
(function () {
  
  function rows(tm, G, o = {}) {
    const at = (k) => (tm[k] != null ? tm[k] : -2), q = o.fast ? { dur: 0.15 } : {};
    const r1 = [], r2 = [];
    const c = (row, k, i, lines, e = {}) => (row ? r2 : r1).push(...G.k(S.cell(row, i, lines, at(k), { ...q, ...e })));
    // row 1: retrieval -> model provider
    c(0, 'call1', 0, ['retrieval →', 'model provider'], { gap: tm.call1b != null ? tm.call1b - at('call1') : 0.3 });
    c(0, 'style1', 1, ['question +', 'chunks'], { gap: tm.style1b != null ? tm.style1b - at('style1') : 0.3 });
    c(0, 'wait1', 2, ['yes']);
    c(0, 'path1', 3, ['question']);
    c(0, 'tmo1', 4, ['30 s']);
    c(0, 'retry1', 6, ['retry ×3']);
    c(0, 'as1', 7, ['timeouts', 'not given']);
    // row 2: collector -> wiki
    c(1, 'call2', 0, ['collector →', 'wiki'], { gap: tm.call2b != null ? tm.call2b - at('call2') : 0.3 });
    c(1, 'style2', 1, ['changed since', 'last run']);
    c(1, 'path2', 3, ['document']);
    c(1, 'tmr2', 5, ['wait,', 'resume'], { gap: tm.tmr2b != null ? tm.tmr2b - at('tmr2') : 0.3 });
    c(1, 'as2', 7, ['wiki limits', 'unknown']);
    return { r1, r2 };
  }
  window.CALLMAP = { rows };
})();
