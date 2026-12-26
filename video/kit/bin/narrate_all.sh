#!/bin/zsh
# Narrate several video projects one after another (the GPU lock also guards against overlap).
#   video/kit/bin/narrate_all.sh l0-2-* l1-* ...   (a failed project is reported and skipped)
KIT=${0:A:h:h}; PY=${VOICE_PY:?set VOICE_PY to the python of your local voice tool}
export PYTORCH_MPS_HIGH_WATERMARK_RATIO=0.3 PYTORCH_MPS_LOW_WATERMARK_RATIO=0.2
for d in "$@"; do
  P=${d:A}; echo "$(date +%H:%M) start ${P:t}"
  for try in {1..30}; do                    # exit 3 = planned restart (GPU memory); a fresh process resumes from cached takes
    (cd $P && PROJ=$P $PY $KIT/bin/check_text.py >/dev/null && PROJ=$P $PY $KIT/bin/narrate.py >> narrate.log 2>&1); rc=$?
    [[ $rc == 0 ]] && break
    echo "  ${P:t}: restart $try (exit $rc)"; [[ $rc != 3 && $try -ge 3 ]] && break
    sleep 3                                 # nothing else narrates during a batch; a long wait only cost time (TASK-15)
  done
  echo "$(date +%H:%M) end ${P:t}: $(grep -a '^done' $P/narrate.log | tail -1)"
done
