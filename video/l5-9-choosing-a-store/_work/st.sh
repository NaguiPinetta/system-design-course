#!/bin/bash
# usage: st.sh NN tag t1,t2,...
cd "$(dirname "$0")/.."
python3 _work/build.py $1 >/dev/null && node ~/.claude/skills/motion-graphics/scripts/render.mjs shots/$1-s$1.html --still $3 --still-dir stills/$1-$2 2>&1 | tail -1
