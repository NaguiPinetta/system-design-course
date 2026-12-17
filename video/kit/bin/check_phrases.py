"""Warn about A('phrase') calls whose phrase is said more than once in the scene and that give no start
index: A() matches the FIRST time, which is often not the moment meant (found in Lesson 1.2, TASK-14).
Run from the project folder. Prints warnings; never fails the build (some first matches are intended)."""
import os, re
from pathlib import Path

P = Path(os.environ.get("PROJ") or os.getcwd()).resolve()
texts = dict(re.findall(r'(\w+): \{ lead: [\d.]+, text: "([^"]+)"', (P / "lib/narration.js").read_text()))
norm = lambda s: re.sub(r"[^a-z']", "", s.lower())
n = 0
for f in sorted((P / "shots").glob("*.html")):
    src = f.read_text()
    key = re.search(r"NARR\.at\('(\w+)'", src)
    if not key or key.group(1) not in texts:
        continue
    words = [norm(w) for w in texts[key.group(1)].split()]
    for m in re.finditer(r"\bA\('([^']+)'\s*\)", src):          # calls without a start index
        p = [norm(x) for x in m.group(1).split()]
        hits = sum(1 for i in range(len(words) - len(p) + 1) if words[i:i + len(p)] == p)
        if hits > 1:
            line = src[:m.start()].count("\n") + 1
            print(f"  {f.name}:{line} A('{m.group(1)}') is said {hits} times; first match used"); n += 1
print(f"phrase check: {n} warning(s)")
