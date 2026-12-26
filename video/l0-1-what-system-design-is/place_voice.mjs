// Lays each scene's narration (voice/<scene>.wav) at its shot start + lead, using out/timeline.json,
// into one track voice/voice.wav that video.json's audio.voice points at. Run after a build with --no-audio.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const here = new URL('.', import.meta.url).pathname;
new Function(fs.readFileSync(here + 'lib/narration.js', 'utf8')).call(globalThis);
const tl = JSON.parse(fs.readFileSync(here + 'out/timeline.json', 'utf8'));
const args = ['-hide_banner', '-loglevel', 'error', '-y'], chains = [];
tl.shots.forEach((s, i) => {
  args.push('-i', here + `voice/${s.id}.wav`);
  const ms = Math.round((s.start + globalThis.NARR.NARR[s.id].lead) * 1000);
  chains.push(`[${i}:a]aresample=48000,adelay=${ms}|${ms}[v${i}]`);
});
const mix = tl.shots.map((_, i) => `[v${i}]`).join('') + `amix=inputs=${tl.shots.length}:normalize=0,apad=whole_dur=${tl.total}[out]`;
args.push('-filter_complex', chains.concat(mix).join(';'), '-map', '[out]', '-ac', '1', here + 'voice/voice.wav');
execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', args);
console.log('voice/voice.wav for', tl.total.toFixed(2), 's');
