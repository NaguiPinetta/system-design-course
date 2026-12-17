"""Watch check: one frame per second of the finished video, each labelled with its time and the words spoken
in the second before it, tiled into sheets (out/watch/sheet-NN.png, 5 x 4 frames, 20 s per sheet).

Run with voice-lab's environment (PIL):  ~/Desktop/git/voice-lab/.venv/bin/python watch.py [out/final.mp4]
Every sheet is meant to be looked at: is each drawing there when its word is said, is anything overlapping,
clipped, half-drawn for too long, or drawn on the wrong word?
"""
import os, json, subprocess, sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(os.environ.get("PROJ") or os.getcwd()).resolve()   # the video project folder (kit/bin/make.sh sets it)
VIDEO = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "out/final.mp4"
OUT = HERE / "out/watch"; FR = OUT / "frames"
W, H, COLS, ROWS, CAP = 384, 216, 5, 4, 44


def spoken():
    """(global start time, word) for every word, from the narration times and the shot starts."""
    src = (HERE / "lib/narration-times.js").read_text()
    times = json.loads(src[src.index("NARR_TIMES =") + 12:].strip().rstrip(";"))
    import re
    leads = dict(re.findall(r"(\w+): \{ lead: ([\d.]+)", (HERE / "lib/narration.js").read_text()))
    tl = json.loads((HERE / "out/timeline.json").read_text())
    out = []
    for s in tl["shots"]:
        for w in times[s["id"]]["words"]:
            out.append((s["start"] + float(leads[s["id"]]) + w["start"], w["w"], s["id"]))
    return out, tl


def main():
    FR.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(VIDEO), "-vf", f"fps=1,scale={W}:-1",
                    str(FR / "f-%04d.png")], check=True)
    frames = sorted(FR.glob("f-*.png"))
    words, tl = spoken()
    font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 13)
    bold = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 13)
    per = COLS * ROWS
    for n in range(0, len(frames), per):
        sheet = Image.new("RGB", (COLS * W, ROWS * (H + CAP)), "white"); d = ImageDraw.Draw(sheet)
        for k, f in enumerate(frames[n:n + per]):
            t = n + k + 0.5          # fps=1 samples the middle of each second
            x, y = (k % COLS) * W, (k // COLS) * (H + CAP)
            sheet.paste(Image.open(f), (x, y))
            shot = next((s["id"] for s in reversed(tl["shots"]) if s["start"] <= t), "")
            said = " ".join(w for (ts, w, _) in words if t - 1.0 <= ts < t)
            d.text((x + 4, y + H + 2), f"{t:6.1f}s  {shot}", fill=(200, 60, 30), font=bold)
            d.text((x + 4, y + H + 20), said[:58], fill=(30, 30, 30), font=font)
        sheet.save(OUT / f"sheet-{n // per + 1:02d}.png")
    print(len(frames), "frames,", (len(frames) + per - 1) // per, "sheets in", OUT)


if __name__ == "__main__":
    main()
