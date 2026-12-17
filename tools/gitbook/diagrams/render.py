"""Check and export diagram-design HTML sources to 2x PNGs for GitBook (TASK-027).

Usage: python3 tools/gitbook/diagrams/render.py [stem ...]   (default: every *.html here)

For each <stem>.html: runs the skill's self_check.py and the repo's verify-geometry.py, extracts the diagram
<svg> with the skill's export_svg.py, and screenshots it with headless Chrome at 2x on the paper background
(not transparent: GitBook's dark mode would swallow dark ink on a transparent PNG). Writes <stem>.png here.
"""
import re
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
SKILL = Path.home() / ".claude/skills/diagram-design"
REPO = SKILL.resolve().parents[1]
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
FONTS = ("https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist:wght@400;500;600"
         "&family=Geist+Mono:wght@400;500;600&display=swap")


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    return r.returncode, (r.stdout + r.stderr).strip()


def render(src: Path) -> list[str]:
    errors = []
    for cmd in ([sys.executable, str(SKILL / "scripts/self_check.py"), str(src)],
                [sys.executable, str(REPO / "scripts/verify-geometry.py"), str(src)]):
        code, out = run(cmd)
        if code:
            errors.append(f"{Path(cmd[1]).name}: {out}")
    with tempfile.TemporaryDirectory() as tmp:
        svg_path = Path(tmp) / f"{src.stem}.svg"
        code, out = run([sys.executable, str(SKILL / "scripts/export_svg.py"), str(src), str(svg_path)])
        if code:
            return errors + [f"export_svg.py: {out}"]
        svg = svg_path.read_text()
        w, h = (float(v) for v in re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', svg).groups())
        svg = re.sub(r"<svg\b", f'<svg width="{w:g}" height="{h:g}"', svg, count=1)
        page = Path(tmp) / "page.html"
        page.write_text(f'<!DOCTYPE html><html><head><meta charset="utf-8"><link href="{FONTS}" rel="stylesheet">'
                        f'<style>html,body{{margin:0;background:#f5f5f5}}svg{{display:block}}</style></head>'
                        f'<body>{svg}</body></html>')
        out_png = HERE / f"{src.stem}.png"
        code, out = run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                         "--force-device-scale-factor=2", f"--window-size={int(w)},{int(h)}",
                         "--virtual-time-budget=8000", f"--screenshot={out_png}", page.as_uri()])
        if code or not out_png.exists():
            errors.append(f"chrome: {out}")
    return errors


def main():
    stems = sys.argv[1:] or sorted(p.stem for p in HERE.glob("*.html"))
    bad = 0
    for stem in stems:
        errs = render(HERE / f"{stem}.html")
        print(("FAIL " if errs else "ok   ") + stem)
        for e in errs:
            print("     " + e.replace("\n", "\n     "))
        bad += bool(errs)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
