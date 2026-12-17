# TASK-54: Untrack the voice reference and add a publish guard

**Owner request (2026-12-14):** "remove my voice, untrack it", plus a guard against personal and business data (not
only secrets) and a check that still runs when a local hook is skipped. "Do it before pushing anything else."

## Scope
1. Stop tracking `video/kit/voice-ref/voice-01.wav` (the local file stays for narration) and ignore it, with all
   audio files under `video/`.
2. Publish guard, shared for all university course repos (`~/Desktop/git/university/guard/`):
   - **local pre-push** (global `~/.git-hooks/pre-push`, active only in repos that contain `.publish-guard`):
     - gitleaks over the commits being pushed;
     - a private block list of personal and business terms, kept outside every repo;
     - a file-type block list (audio, keys, `.env`, databases, data dumps) with a per-repo allow list;
   - **CI** (`.github/workflows/publish-guard.yml`): gitleaks over full history plus the generic rules, so a skipped
     hook (`--no-verify`) is still caught on GitHub. The private terms never go into a public repo.
3. Removing the file from history (rewrite plus force-push) is a separate decision for the owner; not done here.
