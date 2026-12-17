// Subtitles: the Lesson 0.1 script word for word, timed by lib/narration.js (real voice times when
// lib/narration-times.js exists) and out/timeline.json.
import fs from 'node:fs';
const times = new URL('./lib/narration-times.js', import.meta.url);
if (fs.existsSync(times)) new Function(fs.readFileSync(times, 'utf8')).call(globalThis);
const src = fs.readFileSync(new URL('./lib/narration.js', import.meta.url), 'utf8');
new Function(src).call(globalThis);
const tl = JSON.parse(fs.readFileSync(new URL('./out/timeline.json', import.meta.url), 'utf8'));
const fmt = (s) => { const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
let n = 0, out = '';
for (const shot of tl.shots) {
  const ws = globalThis.NARR.words(shot.id).words; let cue = [];
  const flush = () => { if (!cue.length) return; const a = shot.start + cue[0].start, b = shot.start + cue[cue.length - 1].end + 0.2;
    out += `${++n}\n${fmt(a)} --> ${fmt(b)}\n${cue.map((w) => w.w).join(' ')}\n\n`; cue = []; };
  // One sentence (to . ? ! or :) per cue; long ones split into balanced parts, preferring a comma.
  const sentences = []; let cur = [];
  for (const w of ws) { cur.push(w); if (/[.?!:]$/.test(w.w)) { sentences.push(cur); cur = []; } }
  if (cur.length) sentences.push(cur);
  const text = (a) => a.map((x) => x.w).join(' ');
  const splitBal = (a) => {
    if (text(a).length <= 48 || a.length < 4) return [a];
    let best = 1, score = 1e9; const total = text(a).length;
    for (let i = 2; i <= a.length - 2; i++) {
      const left = text(a.slice(0, i)).length, sc = Math.abs(left - total / 2) - (/,$/.test(a[i - 1].w) ? 14 : 0);
      if (sc < score) { score = sc; best = i; }
    }
    return [...splitBal(a.slice(0, best)), ...splitBal(a.slice(best))];
  };
  for (const snt of sentences) for (const part of splitBal(snt)) { cue = part; flush(); }
}
fs.writeFileSync(new URL('./voice.srt', import.meta.url), out);
console.log(n, 'cues');
