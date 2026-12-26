#!/bin/bash
cd "$(dirname "$0")/.."
a=$1; b=$2; tag=$3
T=$(node -e "require('./lib/narration.js');console.log(NARR.words('s$a').duration)")
node ~/.claude/skills/motion-graphics/scripts/render.mjs shots/$a-s$a.html --still $(python3 -c "print('%.2f'%($T-0.03))") --still-dir stills/seam-$a$b-$tag >/dev/null 2>&1
node ~/.claude/skills/motion-graphics/scripts/render.mjs shots/$b-s$b.html --still 0.02 --still-dir stills/seam-$a$b-$tag >/dev/null 2>&1
_work/mont.sh seam-$a$b-$tag
