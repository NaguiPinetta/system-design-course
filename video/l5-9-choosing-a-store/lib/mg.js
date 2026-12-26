/* mg.js: a tiny motion-graphics helper for one HTML scene. No dependencies.
 *
 *   MG.scene({ duration: 4, render(t) { ... } })
 *
 * render(t) must depend only on t (seconds): no timers, no Date, no unseeded randomness, no state carried
 * between frames. CSS animations also work: the renderer pauses them and seeks them to t.
 * Open the HTML file in a browser to preview: Space plays/pauses, arrow keys step, ?t=1.5 shows one moment.
 */
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, p) => a + (b - a) * p;

  // Easing functions, all mapping 0..1 to 0..1 (back/elastic overshoot).
  const ease = {
    linear: (p) => p,
    inQuad: (p) => p * p,
    outQuad: (p) => 1 - (1 - p) * (1 - p),
    inOutQuad: (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2),
    inCubic: (p) => p * p * p,
    outCubic: (p) => 1 - Math.pow(1 - p, 3),
    inOutCubic: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    outQuart: (p) => 1 - Math.pow(1 - p, 4),
    inOutQuart: (p) => (p < 0.5 ? 8 * p ** 4 : 1 - Math.pow(-2 * p + 2, 4) / 2),
    inExpo: (p) => (p === 0 ? 0 : Math.pow(2, 10 * p - 10)),
    outExpo: (p) => (p === 1 ? 1 : 1 - Math.pow(2, -10 * p)),
    inOutExpo: (p) => (p === 0 ? 0 : p === 1 ? 1 : p < 0.5 ? Math.pow(2, 20 * p - 10) / 2 : (2 - Math.pow(2, -20 * p + 10)) / 2),
    outBack: (p, s = 1.70158) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2),
    inBack: (p, s = 1.70158) => (s + 1) * p * p * p - s * p * p,
    outElastic: (p) => (p === 0 ? 0 : p === 1 ? 1 : Math.pow(2, -10 * p) * Math.sin((p * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
    // Damped spring, closed form. zeta: 1 no bounce, 0.7-0.85 premium, 0.4-0.6 playful, <0.3 cartoon.
    spring: (zeta = 0.7, freq = 2.2) => (p) => {
      if (p <= 0) return 0;
      if (p >= 1) return 1;
      const w = freq * 2 * Math.PI, t = p * (1.0 + 1.6 / freq);
      if (zeta >= 1) return 1 - (1 + w * t) * Math.exp(-w * t);
      const wd = w * Math.sqrt(1 - zeta * zeta);
      return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
    },
    // Hold each value for a fraction of time: animate "on twos" with steps(fps).
    steps: (n) => (p) => Math.floor(p * n) / n,
  };
  const getEase = (e) => (typeof e === 'function' ? e : ease[e] || ease.outCubic);

  /** Progress 0..1 of a move that starts at `start` and lasts `dur` seconds, eased. */
  const prog = (t, start, dur, e = 'outCubic') => getEase(e)(clamp(dur <= 0 ? (t >= start ? 1 : 0) : (t - start) / dur));
  /** Value of a move from `from` to `to`. Works on numbers or arrays of numbers. */
  const tween = (t, start, dur, from, to, e) => {
    const p = prog(t, start, dur, e);
    return Array.isArray(from) ? from.map((f, i) => lerp(f, to[i], p)) : lerp(from, to, p);
  };
  /** Keyframes: [[time, value, ease?], ...]; value may be a number or an array. Ease applies to the segment ending at that key. */
  const keys = (t, frames) => {
    if (t <= frames[0][0]) return frames[0][1];
    for (let i = 1; i < frames.length; i++) {
      const [t1, v1, e] = frames[i];
      const [t0, v0] = frames[i - 1];
      if (t <= t1) return tween(t, t0, t1 - t0, v0, v1, e || 'inOutCubic');
    }
    return frames[frames.length - 1][1];
  };
  /** In, hold, out: opacity-like envelope with separate in/out eases. Exits ~40% shorter than entrances. */
  const life = (t, start, end, inDur = 0.4, outDur = 0.25, eIn = 'outCubic', eOut = 'inCubic') =>
    t < start || t > end ? 0 : Math.min(prog(t, start, inDur, eIn), 1 - prog(t, end - outDur, outDur, eOut));

  // Seeded randomness and smooth noise. Never use Math.random for anything that must match between frames.
  const rng = (seed = 1) => {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let r = Math.imul(s ^ (s >>> 15), 1 | s);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  };
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  /** 1D value noise in -1..1, smooth; use noise(t * speed + seed) for wiggle or camera drift. */
  const noise = (x) => {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return lerp(hash(i), hash(i + 1), u) * 2 - 1;
  };

  // Colour: mix two CSS colours (#rgb, #rrggbb, #rrggbbaa, rgb()/rgba(), or a named colour), alpha included.
  const colourCache = new Map();
  const rgba = (c) => {
    if (colourCache.has(c)) return colourCache.get(c);
    let v;
    const h = /^#([0-9a-f]{3,8})$/i.exec(String(c).trim());
    if (h && [3, 4, 6, 8].includes(h[1].length)) {
      const x = h[1].length <= 4 ? [...h[1]].map((d) => d + d).join('') : h[1];
      v = [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)).concat(x.length === 8 ? parseInt(x.slice(6, 8), 16) / 255 : 1);
    } else {
      // Anything else: let the browser parse it once (deterministic, cached).
      const ctx = (rgba.ctx ||= document.createElement('canvas').getContext('2d'));
      ctx.fillStyle = '#000'; ctx.fillStyle = c;
      const f = ctx.fillStyle; // "#rrggbb" or "rgba(r, g, b, a)"
      const m = /^#/.test(f) ? null : f.match(/[\d.]+/g);
      v = m ? [+m[0], +m[1], +m[2], m[3] !== undefined ? +m[3] : 1] : rgba(f);
    }
    colourCache.set(c, v);
    return v;
  };
  const mix = (a, b, p) => {
    const A = rgba(a), B = rgba(b), o = A.map((v, i) => lerp(v, B[i], p));
    return o[3] >= 1 ? `rgb(${o.slice(0, 3).map(Math.round).join(',')})` : `rgba(${o.slice(0, 3).map(Math.round).join(',')},${o[3].toFixed(3)})`;
  };

  /** Split an element's text into spans (by 'char' or 'word'); returns the spans. Call once at load. */
  const split = (el, by = 'char') => {
    const text = el.textContent;
    el.textContent = '';
    const parts = by === 'word' ? text.split(/(\s+)/) : [...text];
    return parts.map((part) => {
      const s = document.createElement('span');
      s.textContent = part;
      s.style.display = 'inline-block';
      s.style.whiteSpace = 'pre';
      el.appendChild(s);
      return s;
    }).filter((s) => s.textContent.trim() !== '');
  };
  /** Draw an SVG path or shape on, p from 0 to 1. */
  const draw = (el, p) => {
    const len = el.__len || (el.__len = el.getTotalLength());
    el.style.strokeDasharray = `${len}`;
    el.style.strokeDashoffset = `${len * (1 - clamp(p))}`;
  };
  /** Format a counting number. */
  const count = (v, { decimals = 0, prefix = '', suffix = '', sep = ',' } = {}) =>
    prefix + v.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, sep) + suffix;
  /** Typewriter: the visible part of `text` at time t, `cps` characters per second. */
  const type = (t, start, text, cps = 30) => text.slice(0, Math.max(0, Math.floor((t - start) * cps)));
  /** Quantize time to animate on twos (12 fps) or threes (8 fps) for a hand-made feel. */
  const onTwos = (t, fps = 12) => Math.floor(t * fps) / fps;
  /** Set many styles on one element. */
  const css = (el, styles) => { for (const k in styles) el.style[k] = styles[k]; return el; };
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // Pixel art for canvas 2D (MG.px). Everything is drawn with fillRect at integer coordinates, so it stays crisp
  // and depends only on its arguments. Draw on a small canvas (e.g. 320x180) and scale it up by a whole number in CSS.
  const FONT_SRC = {
    A: '.###. #...# #...# ##### #...# #...# #...#', B: '####. #...# #...# ####. #...# #...# ####.',
    C: '.#### #.... #.... #.... #.... #.... .####', D: '####. #...# #...# #...# #...# #...# ####.',
    E: '##### #.... #.... ####. #.... #.... #####', F: '##### #.... #.... ####. #.... #.... #....',
    G: '.#### #.... #.... #.### #...# #...# .###.', H: '#...# #...# #...# ##### #...# #...# #...#',
    I: '##### ..#.. ..#.. ..#.. ..#.. ..#.. #####', J: '..### ...#. ...#. ...#. ...#. #..#. .##..',
    K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#', L: '#.... #.... #.... #.... #.... #.... #####',
    M: '#...# ##.## #.#.# #.#.# #...# #...# #...#', N: '#...# ##..# ##..# #.#.# #..## #..## #...#',
    O: '.###. #...# #...# #...# #...# #...# .###.', P: '####. #...# #...# ####. #.... #.... #....',
    Q: '.###. #...# #...# #...# #.#.# #..#. .##.#', R: '####. #...# #...# ####. #.#.. #..#. #...#',
    S: '.#### #.... #.... .###. ....# ....# ####.', T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
    U: '#...# #...# #...# #...# #...# #...# .###.', V: '#...# #...# #...# #...# #...# .#.#. ..#..',
    W: '#...# #...# #...# #.#.# #.#.# ##.## #...#', X: '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
    Y: '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..', Z: '##### ....# ...#. ..#.. .#... #.... #####',
    0: '.###. #...# #..## #.#.# ##..# #...# .###.', 1: '..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.',
    2: '.###. #...# ....# ...#. ..#.. .#... #####', 3: '####. ....# ....# .###. ....# ....# ####.',
    4: '...#. ..##. .#.#. #..#. ##### ...#. ...#.', 5: '##### #.... ####. ....# ....# #...# .###.',
    6: '.###. #.... #.... ####. #...# #...# .###.', 7: '##### ....# ...#. ..#.. .#... .#... .#...',
    8: '.###. #...# #...# .###. #...# #...# .###.', 9: '.###. #...# #...# .#### ....# ....# .###.',
    ' ': '..... ..... ..... ..... ..... ..... .....', '.': '..... ..... ..... ..... ..... .##.. .##..',
    ',': '..... ..... ..... ..... .##.. .##.. .#...', '!': '..#.. ..#.. ..#.. ..#.. ..#.. ..... ..#..',
    '?': '.###. #...# ....# ...#. ..#.. ..... ..#..', ':': '..... ..#.. ..#.. ..... ..#.. ..#.. .....',
    '-': '..... ..... ..... .###. ..... ..... .....', '+': '..... ..#.. ..#.. ##### ..#.. ..#.. .....',
    '/': '....# ....# ...#. ..#.. .#... #.... #....', '%': '##..# ##..# ...#. ..#.. .#... #..## #..##',
    "'": '..#.. ..#.. .#... ..... ..... ..... .....', '"': '.#.#. .#.#. .#.#. ..... ..... ..... .....',
    '(': '...#. ..#.. .#... .#... .#... ..#.. ...#.', ')': '.#... ..#.. ...#. ...#. ...#. ..#.. .#...',
    '#': '.#.#. .#.#. ##### .#.#. ##### .#.#. .#.#.', '?unknown': '##### #...# #...# #...# #...# #...# #####',
  };
  // Compile once at load: each glyph is 7 row bitmasks, bit 4 = leftmost pixel.
  const FONT = {};
  for (const k in FONT_SRC) FONT[k] = FONT_SRC[k].split(' ').map((r) => parseInt(r.replace(/#/g, '1').replace(/\./g, '0'), 2));
  const glyph = (ch) => FONT[ch] || FONT[ch.toUpperCase()] || FONT['?unknown'];
  const pxInt = (v, min = 1) => Math.max(min, Math.round(v));
  const pxLayout = (str, o = {}) => {
    const scale = pxInt(o.scale ?? 4), spacing = o.spacing ?? 1, lineHeight = o.lineHeight ?? 9;
    const lines = String(str).split('\n');
    const widths = lines.map((l) => (l.length ? l.length * (5 + spacing) - spacing : 0) * scale);
    return { lines, widths, scale, spacing, lineHeight, width: Math.max(0, ...widths), height: ((lines.length - 1) * lineHeight + 7) * scale };
  };
  const px = {
    font: FONT,
    /** Size in pixels of `str` drawn with text(): {width, height}. Uses the same opts (scale, spacing, lineHeight). */
    measure(str, opts) { const m = pxLayout(str, opts); return { width: m.width, height: m.height }; },
    /** Draw pixel text; `chars` reveals only the first n characters (type-on). Returns the full {width, height}. */
    text(ctx, str, x, y, opts = {}) {
      const { color = '#fff', align = 'left', chars = Infinity } = opts;
      const m = pxLayout(str, opts), step = (5 + m.spacing) * m.scale;
      const keep = ctx.fillStyle;
      ctx.fillStyle = color;
      let left = Math.floor(chars);
      for (let li = 0; li < m.lines.length && left > 0; li++) {
        const line = m.lines[li];
        const lx = Math.round(x) - Math.round(align === 'center' ? m.widths[li] / 2 : align === 'right' ? m.widths[li] : 0);
        const ly = Math.round(y) + li * m.lineHeight * m.scale;
        for (let i = 0; i < line.length && left > 0; i++, left--) {
          const rows = glyph(line[i]), gx = lx + i * step;
          for (let r = 0; r < 7; r++) {
            for (let c = 0; c < 5; c++) {
              if (!(rows[r] & (16 >> c))) continue;
              let n = 1;
              while (c + n < 5 && rows[r] & (16 >> (c + n))) n++;
              ctx.fillRect(gx + c * m.scale, ly + r * m.scale, n * m.scale, m.scale);
              c += n - 1;
            }
          }
        }
      }
      ctx.fillStyle = keep;
      return { width: m.width, height: m.height };
    },
    /** 4x4 ordered-dither threshold for pixel (x, y), in [0, 1). */
    bayer(x, y) { return (BAYER[((Math.floor(y) & 3) << 2) | (Math.floor(x) & 3)] + 0.5) / 16; },
    /** Dither cover over a w x h area: fills the cells whose threshold is below `amount` (0 none, 1 all). */
    dither(ctx, w, h, amount, { cell = 8, color = '#000' } = {}) {
      const s = pxInt(cell), keep = ctx.fillStyle;
      ctx.fillStyle = color;
      for (let cy = 0; cy * s < h; cy++) {
        for (let cx = 0; cx * s < w; cx++) {
          if (px.bayer(cx, cy) >= amount) continue;
          let n = 1;
          while ((cx + n) * s < w && px.bayer(cx + n, cy) < amount) n++;
          ctx.fillRect(cx * s, cy * s, Math.min(n * s, w - cx * s), Math.min(s, h - cy * s));
          cx += n - 1;
        }
      }
      ctx.fillStyle = keep;
    },
    /** Draw a sprite from rows of palette keys ('.' or ' ' is transparent). Returns {width, height}. */
    sprite(ctx, rows, x, y, { scale = 4, palette = {} } = {}) {
      const s = pxInt(scale), ox = Math.round(x), oy = Math.round(y), keep = ctx.fillStyle;
      let wide = 0;
      rows.forEach((row, r) => {
        wide = Math.max(wide, row.length);
        for (let c = 0; c < row.length; c++) {
          const ch = row[c], col = palette[ch];
          if (ch === '.' || ch === ' ' || !col) continue;
          let n = 1;
          while (c + n < row.length && row[c + n] === ch) n++;
          ctx.fillStyle = col;
          ctx.fillRect(ox + c * s, oy + r * s, n * s, s);
          c += n - 1;
        }
      });
      ctx.fillStyle = keep;
      return { width: wide * s, height: rows.length * s };
    },
    /** Make a canvas crisp: no smoothing, pixelated CSS scaling. Call again after changing canvas.width/height. */
    crisp(canvas) {
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      canvas.style.imageRendering = 'pixelated';
      return ctx;
    },
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  let scene = null;
  const MG = {
    ease, clamp, lerp, prog, tween, keys, life, rng, noise, hash, mix, split, draw, count, type, onTwos, css, $, $$, px,
    get _scene() { return scene; },
    scene(def) {
      scene = def;
      if (def.width && def.height) {
        document.documentElement.style.setProperty('--w', def.width + 'px');
        document.documentElement.style.setProperty('--h', def.height + 'px');
      }
      if (!window.__MG_RENDER) queueMicrotask(preview);
      return def;
    },
    async _seek(t) {
      if (scene && scene.render) await scene.render(t);
    },
  };
  window.MG = MG;

  // Preview in an ordinary browser: real-time playback with a small time readout.
  function preview() {
    const q = new URLSearchParams(location.search);
    const fixed = q.has('t') ? Number(q.get('t')) : null;
    const dur = scene.duration || 5;
    let t = fixed ?? 0, playing = fixed === null, last = performance.now();
    const hud = document.createElement('div');
    css(hud, { position: 'fixed', left: '8px', bottom: '8px', font: '12px ui-monospace,monospace', color: '#fff', background: 'rgba(0,0,0,.6)', padding: '4px 8px', borderRadius: '4px', zIndex: 99999 });
    document.body.appendChild(hud);
    const show = () => {
      for (const a of document.getAnimations()) { a.pause(); a.currentTime = t * 1000; }
      scene.render && scene.render(t);
      hud.textContent = `${t.toFixed(2)} / ${dur}s  ${playing ? '▶' : '❚❚'}  space · ← →`;
    };
    addEventListener('keydown', (e) => {
      if (e.key === ' ') { playing = !playing; e.preventDefault(); }
      if (e.key === 'ArrowRight') { t = Math.min(dur, t + (e.shiftKey ? 1 : 1 / 30)); playing = false; }
      if (e.key === 'ArrowLeft') { t = Math.max(0, t - (e.shiftKey ? 1 : 1 / 30)); playing = false; }
      show();
    });
    const loop = (now) => {
      if (playing) { t += (now - last) / 1000; if (t > dur) t = 0; }
      last = now;
      show();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
})();
