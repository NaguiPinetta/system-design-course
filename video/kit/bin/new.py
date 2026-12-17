"""Scaffold a lesson video project from the lesson page's "Video script" (TASK-14).

  python3 video/kit/bin/new.py course/modules/m00-orientation/0-2-how-to-approach-a-design.md l0-2-how-to-approach

Creates video/<slug>/ with:
  lib/narration.js   one scene per script paragraph (keys s01, s02, ...), text word for word; edit freely
                     (merge paragraphs, rename keys) but keep every word: check_text.py enforces it
  video.json         one shot per scene, wipeleft 0.6 s, the Lesson 0.1 audio and caption settings
  shots/NN-key.html  a stub per scene (the scene's first words, drawn) to replace with the real drawing
  SOURCE.md          the lesson path, for check_text.py
Never overwrites an existing project.
"""
import json, re, sys
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent
REPO = KIT.parent.parent


def script_of(md):
    s = md.read_text()
    m = re.search(r"<summary>Video script</summary>\s*(.*?)\s*</details>", s, re.S)
    if not m:
        sys.exit(f"no Video script in {md}")
    return m.group(1).strip()


def paragraphs(script):
    out = []
    for p in re.split(r"\n\s*\n", script):
        p = " ".join(p.split())
        if not p or re.fullmatch(r"\[\s*pause\s*\]", p, re.I):
            continue
        out.append(curly(p))
    return out


def curly(p):
    """Straight double quotes become curly ones (narration.js keeps texts in straight double quotes)."""
    n = [0]
    def q(_):
        n[0] += 1; return "“" if n[0] % 2 else "”"
    return re.sub(r'"', q, p)


def main():
    md, slug = (REPO / sys.argv[1]).resolve() if not Path(sys.argv[1]).is_absolute() else Path(sys.argv[1]), sys.argv[2]
    proj = KIT.parent / slug
    if proj.exists():
        sys.exit(f"{proj} exists; not touching it")
    paras = paragraphs(script_of(md))
    (proj / "lib").mkdir(parents=True); (proj / "shots").mkdir()
    keys = [f"s{i + 1:02d}" for i in range(len(paras))]
    loader = (KIT / "lib" / "narration-loader.js").read_text()
    rows = ",\n".join(f'    {k}: {{ lead: 0.6, text: "{t}", tail: 1.4 }}' for k, t in zip(keys, paras))
    (proj / "lib/narration.js").write_text(loader.replace("/*SCENES*/", rows))
    (proj / "lib/narration-times.js").write_text("// Replaced by narrate.py with the real word times.\n")
    shots = []
    for i, k in enumerate(keys):
        f = f"shots/{i + 1:02d}-{k}.html"
        shots.append({"id": k, "file": f, **({"transition": {"type": "wipeleft", "duration": 0.6}} if i else {})})
        (proj / f).write_text((KIT / "shot-template.html").read_text().replace("__KEY__", k).replace("__SEED__", str(10 * (i + 1) + 1)))
    vj = json.loads((KIT / "video-template.json").read_text()); vj["shots"] = shots
    (proj / "video.json").write_text(json.dumps(vj, indent=2))
    (proj / "SOURCE.md").write_text(f"Lesson page: {md.relative_to(REPO)}\n")
    print(f"{proj}: {len(keys)} scenes from {md.name}")


if __name__ == "__main__":
    main()
