# REPORT-54: Untrack the voice reference and add a publish guard

**Task:** [TASK-54](TASK-54.md) · **Date:** 2026-12-14 · **Status:** DONE locally (not pushed)

- `video/kit/voice-ref/voice-01.wav` is no longer tracked; the local file stays for narration. `.gitignore`
  now ignores `video/kit/voice-ref/` and all audio files. The file is still in past commits.
- Publish guard (shared, `~/Desktop/git/university/guard/`, see its README):
  - global `~/.git-hooks/pre-push`, active only in repos with `.publish-guard`;
  - CI workflow `.github/workflows/publish-guard.yml` with its own copy of the script, `.github/publish-guard.sh`;
  - a private term list that stays outside every repo.
- Tests (throwaway repo): blocks an audio file, a real email address, a home path and a private term; allows
  `pat@example.com`; gitleaks scans only the pushed range. This repo: `guard.sh tree` passes.
- During the task the owner made the repo private. GitHub Pages is off for it (Free plan), so the site and the
  `videos-v1` release links no longer work publicly.

## Follow-up (2026-12-17)
- Commit re-authored to the GitHub no-reply address (owner decision); repo-local user.email set.
- Guard refreshed from university/guard: range mode strips the diff "+" and the email pattern needs a letter or digit first, fixing false positives on `git@github.com` and `@AGENTS.md`.
