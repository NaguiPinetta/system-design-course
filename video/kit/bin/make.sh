#!/bin/zsh
# One command per video: sync the kit, narrate, build, inspect, listen, watch.
#   video/kit/bin/make.sh <project-dir> [--no-voice]
# Steps stop at the first failure. Output: out/final.mp4, out/listen.json, out/watch/sheet-NN.png.
set -e
P=${1:A}; KIT=${0:A:h:h}; S=~/.claude/skills/motion-graphics/scripts
PY=${VOICE_PY:?set VOICE_PY to the python of your local voice tool}
export PROJ=$P PYTORCH_MPS_HIGH_WATERMARK_RATIO=0.3 PYTORCH_MPS_LOW_WATERMARK_RATIO=0.2
cd $P
$KIT/bin/sync.sh $P
$PY $KIT/bin/check_text.py
$PY $KIT/bin/check_phrases.py
[[ "$2" == "--no-voice" ]] || $PY $KIT/bin/narrate.py > narrate.log 2>&1
node $S/build.mjs . --no-audio --no-captions > build1.log 2>&1
node $KIT/bin/make_srt.mjs
node $KIT/bin/place_voice.mjs
node $S/build.mjs . > build2.log 2>&1
node $S/inspect.mjs out/final.mp4 > inspect.log 2>&1 || true
grep -E "LUFS|nothing moves" inspect.log || true
$PY $KIT/bin/listen.py 2>&1 | grep -vi warn | grep -v Fetching
$PY $KIT/bin/watch.py
