"""Word-for-word guard: the scenes in lib/narration.js, joined in shot order, must equal the lesson's video
script (minus "[ pause ]" markers; quotes and dashes may differ in style). Run from the project folder.
Exit 1 and show the first difference otherwise."""
import difflib, json, os, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from new import script_of, paragraphs  # noqa: E402

P = Path(os.environ.get("PROJ") or os.getcwd()).resolve()
REPO = Path(__file__).resolve().parents[3]
md = REPO / re.search(r"Lesson page: (\S+)", (P / "SOURCE.md").read_text()).group(1)
want = " ".join(paragraphs(script_of(md)))
texts = dict(re.findall(r'(\w+): \{ lead: [\d.]+, text: "([^"]+)"', (P / "lib/narration.js").read_text()))
order = [s["id"] for s in json.loads((P / "video.json").read_text())["shots"]]
have = " ".join(texts[k] for k in order)
tok = lambda s: re.findall(r"[a-z0-9']+", s.lower().replace("’", "'"))
a, b = tok(want), tok(have)
if a == b:
    print(f"text ok: {len(a)} words, word for word"); sys.exit(0)
for op, i0, i1, j0, j1 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if op != "equal":
        print(f"TEXT DIFFERS ({op}): script '{' '.join(a[max(0, i0 - 4):i1 + 4])}' vs narration '{' '.join(b[max(0, j0 - 4):j1 + 4])}'")
sys.exit(1)
