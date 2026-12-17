# TASK-38 — Narrate several lessons at once (GPU slots)

**Owner decision (2026-12-12):** "I'm giving you priority for gpu, if you don't use it, I will allocate it for
other projects."

## Why
`narrate.py` holds a single folder lock, so only one narration runs on the Mac. Voice is the bottleneck of the
video batches (about 30 minutes per lesson) while the GPU is far from full (96 GB unified memory, about half free).

## Change
- `gpu_lock()` takes the first free of `NARRATE_SLOTS` locks (`.narrate.lock`, `.narrate.lock2`, …); default 1,
  so behaviour is unchanged unless the variable is set.
- The batch scripts run Modules 4, 5 and 6 narration side by side with `NARRATE_SLOTS=3`.

## Check
- Three narrate processes run at once; takes keep the same quality gate (similarity early stop, large-model
  re-check); memory pressure stays acceptable (`memory_pressure`), restarts on exit 3 keep working.
