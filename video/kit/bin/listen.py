"""Listen check: transcribe the finished video with Whisper and compare it with the script, word by word.

Run with voice-lab's environment:  ~/Desktop/git/voice-lab/.venv/bin/python listen.py [out/final.mp4]
Reports (and writes out/listen.json):
  - word match over the whole video, and every place where heard words differ from the script (with times);
  - sentences spoken faster or slower than the band (letters per second, until the next sentence starts);
  - silences longer than 1.6 s inside a scene (not at scene changes or in a scene's tail);
  - the background level in pauses against the voice level (dB).
It cannot judge how natural the voice sounds; that stays with a human ear.
"""
import os, difflib, json, re, subprocess, sys
from pathlib import Path

import numpy as np

HERE = Path(os.environ.get("PROJ") or os.getcwd()).resolve()   # the video project folder (kit/bin/make.sh sets it)
sys.path.insert(0, str(Path(__file__).resolve().parent))
import narrate  # noqa: E402  (norm, scenes; voice-lab imports inside are read-only)
import mlx_whisper  # noqa: E402

VIDEO = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "out/final.mp4"
LO, HI, GAP = 6.5, 15.5, 1.6       # slow flags only for real drags (pauses after a sentence count in)


def main():
    wav = HERE / "out/listen.wav"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(VIDEO), "-ac", "1", "-ar", "16000", str(wav)], check=True)
    r = mlx_whisper.transcribe(str(wav), path_or_hf_repo=narrate.WHISPER, language="en", word_timestamps=True,
                               condition_on_previous_text=False)
    heard = [{"w": w["word"].strip(), "s": w["start"], "e": w["end"]} for seg in r["segments"] for w in seg.get("words", [])]
    tl = json.loads((HERE / "out/timeline.json").read_text())
    texts = narrate.scenes()
    script = []          # (token, scene, sentence index)
    for shot in tl["shots"]:
        for si, sent in enumerate(re.split(r"(?<=[.?!])\s+", texts[shot["id"]])):
            script += [(tok, shot["id"], si, sent) for tok in narrate.norm(sent)]
    htok = []
    for i, h in enumerate(heard):
        htok += [(tok, i) for tok in narrate.norm(h["w"])]
    sm = difflib.SequenceMatcher(None, [t[0] for t in script], [t[0] for t in htok], autojunk=False)
    diffs = []
    for op, a0, a1, b0, b1 in sm.get_opcodes():
        if op == "equal":
            continue
        t = heard[htok[b0][1]]["s"] if b0 < len(htok) else heard[-1]["e"]
        diffs.append({"at": round(t, 1), "scene": script[min(a0, len(script) - 1)][1],
                      "script": " ".join(x[0] for x in script[a0:a1]), "heard": " ".join(x[0] for x in htok[b0:b1])})
    match = sm.ratio()
    # sentence speed: map each script sentence to the heard words matched inside it
    pos = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            pos[blk.a + k] = htok[blk.b + k][1]
    sents = {}
    for i, (tok, sc, si, sent) in enumerate(script):
        if i in pos:
            d = sents.setdefault((sc, si), {"sent": sent, "idx": []}); d["idx"].append(pos[i])
    speed = []
    keys_ = list(sents)
    for n, ((sc, si), d) in enumerate(sents.items()):
        a, b = heard[min(d["idx"])], heard[max(d["idx"])]
        # a sentence runs until the next sentence of the same scene starts (Whisper often ends the last word early)
        nxt = sents[keys_[n + 1]] if n + 1 < len(keys_) and keys_[n + 1][0] == sc else None
        end = min(heard[min(nxt["idx"])]["s"] - 0.05, b["e"] + 0.6) if nxt else b["e"] + 0.15
        span = end - a["s"]; letters = sum(len(t) for t in narrate.norm(d["sent"]))
        if span > 0.3:
            lps = letters / span
            if lps > HI or (lps < LO and len(d["sent"].split()) > 3):
                speed.append({"at": round(a["s"], 1), "scene": sc, "lps": round(lps, 1), "sentence": d["sent"]})
    # long silences inside scenes
    bounds = [(s["start"], s["start"] + s["duration"]) for s in tl["shots"]]
    gaps = []
    for x, y in zip(heard, heard[1:]):
        g = y["s"] - x["e"]
        if g > GAP and not any(x["e"] < b0 + 1.5 < y["s"] or x["e"] < b1 - 0.5 < y["s"] for b0, b1 in bounds):
            gaps.append({"at": round(x["e"], 1), "seconds": round(g, 1), "after": x["w"]})
    # background level in pauses vs voice
    import soundfile as sf
    y, sr = sf.read(str(wav))
    mask = np.zeros(len(y), bool)
    for h in heard:
        mask[int(h["s"] * sr):int(h["e"] * sr)] = True
    rms = lambda v: 20 * np.log10(np.sqrt(np.mean(v ** 2)) + 1e-9)
    level = {"voice_db": round(rms(y[mask]), 1), "pauses_db": round(rms(y[~mask]), 1)}
    level["difference_db"] = round(level["voice_db"] - level["pauses_db"], 1)
    out = {"video": str(VIDEO), "word_match": round(match, 4), "differences": diffs, "speed": speed, "gaps": gaps, "level": level}
    (HERE / "out/listen.json").write_text(json.dumps(out, indent=1))
    print(f"word match {match:.1%} · {len(diffs)} differences · {len(speed)} speed flags · {len(gaps)} long silences")
    print(f"voice {level['voice_db']} dB, pauses {level['pauses_db']} dB, difference {level['difference_db']} dB")
    for d in diffs:
        print(f"  {d['at']:7.1f}s [{d['scene']}] script: '{d['script']}'  heard: '{d['heard']}'")
    for s in speed:
        print(f"  {s['at']:7.1f}s [{s['scene']}] {s['lps']} letters/s: {s['sentence'][:70]}")
    for g in gaps:
        print(f"  {g['at']:7.1f}s silence {g['seconds']} s after '{g['after']}'")


if __name__ == "__main__":
    main()
