"""Narrate the Lesson 0.1 pilot in the owner's cloned voice (TASK-11).

Run with voice-lab's environment (read only; nothing in voice-lab is changed):
  PYTORCH_MPS_HIGH_WATERMARK_RATIO=0.3 ~/Desktop/git/voice-lab/.venv/bin/python narrate.py

For each scene in lib/narration.js: one take per sentence (very short sentences ride with their neighbours),
each checked with local Whisper (every script word heard, speech speed inside a band); up to MAX_TRIES seeds,
best take kept. Takes are cached in voice/takes/, so a killed run resumes. Output:
  voice/<scene>.wav           the scene's narration, trimmed takes joined with fixed pauses
  lib/narration-times.js      real word times per scene (window.NARR_TIMES), used by lib/narration.js
  voice/report.json           per take: seed, match, speed
"""
import difflib, json, os, re, sys
from pathlib import Path

import librosa
import numpy as np
import torch
import torchaudio as ta

VL = Path.home() / "Desktop/git/voice-lab"
sys.path.insert(0, str(VL))
import mlx_whisper  # noqa: E402
from pronounce import for_voice  # noqa: E402

HERE = Path(os.environ.get("PROJ") or os.getcwd()).resolve()   # the video project folder (kit/bin/make.sh sets it)
REF = VL / "refs" / "en.wav"
WHISPER = "mlx-community/whisper-small-mlx"
SR = 24000
VOICE = os.environ.get("VOICE", "ref")   # "ref": the 0.1 voice the owner chose (TASK-15); "stock": built-in; "clone": owner's
MAX_TRIES = 6
LPS_LO, LPS_HI = 9.5, 16.5            # letters per second of speech
PICK_SIMILAR = False
SIM_GOOD = 0.93                        # a word-perfect take this close to the 0.1 voice clip is kept at once
if VOICE == "ref":                     # Chatterbox clones a clip of the built-in voice as heard in 0.1 ("whatever. 0.1")
    REF = Path(__file__).resolve().parent.parent / "voice-ref" / "voice-01.wav"
    CFG, EXAG, PICK_SLOWEST, PICK_SIMILAR = 0.2, 0.4, False, True   # keep the take that sounds most like the clip
    GAP, GAP_LONG = 0.75, 0.95
elif VOICE == "stock":                 # slower, calmer pace from the model itself; never stretch audio (TASK-15)
    CFG, EXAG, PICK_SLOWEST = 0.1, 0.25, True
    GAP, GAP_LONG = 0.9, 1.1           # pause after a sentence; after a long one; matches the approved sample (TASK-15)
else:
    CFG, EXAG, PICK_SLOWEST = 0.3, 0.5, False
    GAP, GAP_LONG = 0.45, 0.65
MIN_WORDS = 5                          # shorter sentences join the next one
JOIN_NEXT = {"It doesn't need to be perfect.", "A longer answer from the model."}   # each rides with the next sentence: said too quickly alone (TASK-13); alone, the next 2.4 take began "As so" (TASK-24)
CAP = [1000]
GEN = [0]                              # generations in this process; MPS memory grows, so restart after RESTART
RESTART = 60
import os
RETAKE = set(filter(None, os.environ.get("RETAKE", "").split(",")))   # take ids like "library#0": fresh seeds, stricter band
RT_LO, RT_HI = 10.5, 14.0                           # max speech tokens for the take being generated


# What the voice model reads instead of an abbreviation it mispronounces (tested 2026-12-08, TASK-14). Screen and
# subtitles keep the real spelling. HTTP, HTTPS, IP, TCP, JSON, OK, REST, CAP, QUIC were said right as written.
SAY = [(r"\bAI\b", "Ay Eye"), (r"\bAPIs\b", "Ay Pee Eyes"), (r"\bAPI\b", "Ay Pee Eye"), (r"\bUDP\b", "You Dee Pee"),
       (r"\bDNS\b", "Dee En Ess"), (r"\bgRPC\b", "gee Are Pee See"), (r"\bRPC\b", "Are Pee See"), (r"\bPACELC\b", "pass-elk"),
       (r"\bCQRS\b", "See Queue Are Ess"),
       (r"\bEU\b", "E U"), (r"\bUS\b", "U S"), (r"\bHR\b", "Aitch Are")]


def voice_text(part):
    t = for_voice(part, "en")
    for pat, said in SAY:
        t = re.sub(pat, said, t)
    return t


def scenes():
    src = (HERE / "lib/narration.js").read_text()
    return {k: t for k, t in re.findall(r'(\w+): \{ lead: [\d.]+, text: "([^"]+)"', src)}


def takes_of(text):
    sents = re.split(r"(?<=[.?!])\s+", text.strip())
    out, cur = [], ""
    for s in sents:
        cur = f"{cur} {s}".strip()
        if len(cur.split()) >= MIN_WORDS and s not in JOIN_NEXT:
            out.append(cur); cur = ""
    if cur:
        if out: out[-1] += " " + cur
        else: out.append(cur)
    return out


def norm(s):
    s = s.lower().replace("’", "'").replace("a.i.", "ai")
    s = re.sub(r"\ba ?eye\b|\bay eye\b|\ba i\b", "ai", s)
    for pat, w in [(r"\b(ay pee eye|a p i)(s|'s)?\b", r"api\2"), (r"\b(you dee pee|u d p)\b", "udp"), (r"\b(dee en ess|d n s)\b", "dns"),
                   (r"\b(gee|g) ?-?r ?-?p ?-?c\b", "grpc"), (r"\b(are pee see|r -?p -?c)\b", "rpc"), (r"\bpass[ -]?elk\b", "pacelc"),
                   (r"\bjason\b", "json"), (r"\bokay\b", "ok")]:
        s = re.sub(pat, w, s)
    s = re.sub(r"\b(that|it|what|who)'s\b", r"\1 is", s); s = re.sub(r"\bdoesn't\b", "does not", s)
    return re.findall(r"[a-z0-9']+", s)


def hear(path):
    r = mlx_whisper.transcribe(str(path), path_or_hf_repo=WHISPER, language="en", word_timestamps=True)
    return [{"w": w["word"].strip(), "s": w["start"], "e": w["end"]} for seg in r["segments"] for w in seg.get("words", [])]


def evaluate(path, text, lo=LPS_LO, hi=LPS_HI):
    words = hear(path)
    heard = " ".join(w["w"] for w in words)
    ratio = difflib.SequenceMatcher(None, norm(text), norm(heard)).ratio()
    letters = sum(len(w) for w in norm(text))
    span = (words[-1]["e"] - words[0]["s"]) if words else 1e9
    lps = letters / max(span, 0.1)
    ok = ratio >= 0.975 and lo <= lps <= hi
    score = (1 - ratio) * 40 + max(0, lps - hi, lo - lps)   # a wrong or extra word is worse than a quick take
    return dict(ratio=float(round(ratio, 3)), lps=float(round(lps, 2)), ok=bool(ok), score=float(score), heard=heard)


def trim(wav):
    y = wav.squeeze(0).numpy()
    _, (a, b) = librosa.effects.trim(y, top_db=38, frame_length=1024, hop_length=256)
    a = max(0, a - int(0.04 * SR)); b = min(len(y), b + int(0.12 * SR))
    y = y[a:b].copy(); f = int(0.01 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return torch.from_numpy(y).unsqueeze(0)


def align(script_text, heard_words):
    """Give every script word a start/end, from the Whisper word it matches (interpolated where none)."""
    sw = script_text.split()
    sn = [(norm(w) or [""])[0] for w in sw]
    hn = [(norm(w["w"]) or [""])[0] for w in heard_words]
    times = [None] * len(sw)
    for blk in difflib.SequenceMatcher(None, sn, hn).get_matching_blocks():
        for k in range(blk.size):
            h = heard_words[blk.b + k]; times[blk.a + k] = (h["s"], h["e"])
    known = [i for i, t in enumerate(times) if t]
    for i in range(len(sw)):
        if times[i] is None:
            prev = max([k for k in known if k < i], default=None); nxt = min([k for k in known if k > i], default=None)
            s = times[prev][1] if prev is not None else 0.0
            e = times[nxt][0] if nxt is not None else s + 0.3
            n0 = prev if prev is not None else -1; n1 = nxt if nxt is not None else len(sw)
            step = (e - s) / (n1 - n0)
            times[i] = (s + step * (i - n0), s + step * (i - n0 + 1))
    return [{"w": w, "start": round(t[0], 3), "end": round(t[1], 3)} for w, t in zip(sw, times)]


SENT_MAX, SENT_TO = 15.0, 14.0        # a sentence inside a take faster than this is slowed to SENT_TO (TASK-13)


def even(path, part):
    """Slow down only the sentences of a take that run faster than SENT_MAX (pitch kept, rest untouched).
    A sentence's time runs from its first word to the next sentence's first word (or the end of the take),
    because Whisper often ends the last word early. The original take is kept next to it as *-orig.wav."""
    y, _ = librosa.load(str(path), sr=SR)
    orig = path.with_name(path.stem + "-orig.wav")
    ta.save(str(orig), torch.from_numpy(y).unsqueeze(0), SR)      # this take before any slowing
    words = align(part, hear(path)); sw = part.split()
    sents, a = [], 0
    for i, w in enumerate(sw):
        if re.search(r"[.?!][\"”]?$", w) or i == len(sw) - 1:
            sents.append((a, i)); a = i + 1
    slowed = []
    for a, b in reversed(sents):
        s0 = max(0.0, words[a]["start"] - 0.03)
        s1 = (words[b + 1]["start"] - 0.05) if b + 1 < len(words) else len(y) / SR - 0.1
        letters = sum(len(t) for w in sw[a:b + 1] for t in norm(w))
        if s1 - s0 < 0.25:
            continue
        lps = letters / (s1 - s0)
        if lps > SENT_MAX:
            i0, i1 = int(s0 * SR), int(s1 * SR); rate = max(0.75, SENT_TO / lps)
            seg = librosa.effects.time_stretch(y[i0:i1], rate=rate)
            y = np.concatenate([y[:i0], seg, y[i1:]]); slowed.append((" ".join(sw[a:b + 1]), round(lps, 1), round(rate, 3)))
    if slowed:
        ta.save(str(path), torch.from_numpy(y.astype(np.float32)).unsqueeze(0), SR)
    return slowed


def gpu_lock():
    """Only one narration at a time on this Mac (the voice model fills GPU memory): a folder used as a lock."""
    import atexit, time
    slots = max(1, int(os.environ.get("NARRATE_SLOTS", "1")))       # TASK-38: several narrations at once
    names = [".narrate.lock"] + [f".narrate.lock{i}" for i in range(2, slots + 1)]
    lock = None
    while lock is None:
        for n in names:
            try:
                (HERE.parent / n).mkdir(); lock = HERE.parent / n; break
            except FileExistsError:
                continue
        if lock is None:
            print("waiting for another narration to finish ...", flush=True); time.sleep(30)
    (lock / "owner").write_text(str(HERE))
    atexit.register(lambda: ((lock / "owner").unlink(missing_ok=True), lock.rmdir()))


def main():
    gpu_lock()
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    model = None
    cache = HERE / {"stock": "voice/takes-stock", "ref": "voice/takes-ref"}.get(VOICE, "voice/takes"); cache.mkdir(parents=True, exist_ok=True)
    ref_emb = None
    report, times = {}, {}
    for key, text in scenes().items():
        pieces, t, words, rep = [], 0.0, [], []
        parts = takes_of(text)
        for i, part in enumerate(parts):
            path, meta = cache / f"{key}-{i:02d}.wav", cache / f"{key}-{i:02d}.json"
            info = json.loads(meta.read_text()) if meta.exists() else None
            tid = f"{key}#{i}"; retake = tid in RETAKE
            if not info or info.get("text") != part or (retake and not info.get("retaken")):
                if model is None:
                    model = ChatterboxMultilingualTTS.from_pretrained(device="mps", t3_model="v3")
                    # voice-lab lesson (2026-10-05): uncapped takes ran away to 45-69 GB; cap tokens from the text length
                    _inf = model.t3.inference
                    def _capped(*a, **k):
                        k["max_new_tokens"] = min(k.get("max_new_tokens") or 1000, CAP[0]); return _inf(*a, **k)
                    model.t3.inference = _capped
                CAP[0] = max(120, min(1000, int(3.4 * len(part)) + 50))
                best = None
                lo, hi = (RT_LO, RT_HI) if retake else (LPS_LO, LPS_HI)
                for seed in range(8 if retake else MAX_TRIES):
                    torch.manual_seed((3000 if retake else 2000) + seed)
                    try:
                        ref = {} if VOICE == "stock" else {"audio_prompt_path": str(REF)}
                        wav = model.generate(voice_text(part), language_id="en", cfg_weight=CFG, exaggeration=EXAG, **ref).cpu()
                    except RuntimeError as err:
                        print(f"  {key}#{i} seed{seed} skipped: {str(err)[:80]}", flush=True); torch.mps.empty_cache(); continue
                    torch.mps.empty_cache(); GEN[0] += 1
                    wav = trim(wav); tmp = cache / "_try.wav"; ta.save(str(tmp), wav, SR)
                    ev = evaluate(tmp, part, lo, hi)
                    if PICK_SIMILAR:             # how much this take sounds like the chosen voice clip (TASK-15)
                        if ref_emb is None:
                            ref_emb = model.ve.embeds_from_wavs([librosa.load(str(REF), sr=16000)[0]], sample_rate=16000).mean(0)
                        e = model.ve.embeds_from_wavs([librosa.load(str(tmp), sr=16000)[0]], sample_rate=16000).mean(0)
                        ev["sim"] = round(float(np.dot(e, ref_emb) / np.linalg.norm(e) / np.linalg.norm(ref_emb)), 3)
                    print(f"  {key}#{i} seed{seed} match {ev['ratio']} lps {ev['lps']} sim {ev.get('sim')} {'OK' if ev['ok'] else ''} | {ev['heard'][:60]}", flush=True)
                    if PICK_SIMILAR:             # the steadiest voice among takes heard word for word
                        key_of = lambda x: (x["ok"], x["sim"] if x["ok"] else -x["score"])
                        if best is None or key_of(ev) > key_of(best):
                            best = dict(ev, seed=seed); ta.save(str(path), wav, SR)
                        if ev["ok"] and ev["sim"] >= SIM_GOOD:   # good enough: stop early (about half the time per video)
                            break
                        continue
                    if PICK_SLOWEST:             # keep the slowest take heard word for word (TASK-15)
                        better = best is None or (ev["ok"], -ev["lps"] if ev["ok"] else -ev["score"]) > \
                            (best["ok"], -best["lps"] if best["ok"] else -best["score"])
                        if better:
                            best = dict(ev, seed=seed); ta.save(str(path), wav, SR)
                        continue
                    if best is None or ev["score"] < best["score"]:
                        best = dict(ev, seed=seed); ta.save(str(path), wav, SR)
                    if ev["ok"]:
                        break
                if not best:                 # every seed failed (usually MPS memory): a fresh process resumes here
                    print(f"  {key}#{i}: no take, restarting", flush=True); sys.exit(3)
                # no time-stretching: it made the voice sound metallic, "like from within a tin can" (TASK-15)
                info = dict(best, text=part, retaken=retake); meta.write_text(json.dumps(info))
            if GEN[0] >= RESTART:
                print(f"  {GEN[0]} takes generated: restarting to free GPU memory", flush=True); sys.exit(3)
            wav, _ = ta.load(str(path))
            for w in align(part, hear(path)):
                words.append({"w": w["w"], "start": round(t + w["start"], 3), "end": round(t + w["end"], 3)})
            rep.append({k: info[k] for k in ("seed", "ratio", "lps", "ok", "text")})
            pieces.append(wav); t += wav.shape[-1] / SR
            if i < len(parts) - 1:
                g = GAP_LONG if len(part.split()) >= 20 else GAP
                pieces.append(torch.zeros(1, int(g * SR))); t += g
        out = torch.cat(pieces, dim=-1); ta.save(str(HERE / f"voice/{key}.wav"), out, SR)
        times[key] = {"words": words, "speech": round(t, 3)}; report[key] = rep
        print(f"{key}: {t:.2f}s, {len(parts)} takes", flush=True)
    (HERE / "voice/report.json").write_text(json.dumps(report, indent=1))
    (HERE / "lib/narration-times.js").write_text(
        "// Generated by narrate.py from the owner's cloned voice: real word times per scene (seconds from the scene's lead).\n"
        "(typeof window !== 'undefined' ? window : globalThis).NARR_TIMES = " + json.dumps(times) + ";\n")
    print("done")


if __name__ == "__main__":
    main()
