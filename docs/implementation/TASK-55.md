# TASK-55: Fresh public repo with clean history

**Owner request (2026-12-17):** "clone the repo, or create a new one. We push content with both stripped. That way the
worktree/history will not contain any sensitive data."

## Why
The private repo's pushed history still holds the voice reference (`video/kit/voice-ref/voice-01.wav`, added in
af94734) and the owner's personal email on all 300 commits. Making it public again would expose both.

## Scope
1. Export the current tracked tree (branch `task-14-module0-3-videos`, which already untracks the voice file) with
   `git archive` into a new local repo `~/Desktop/git/system-design-course-public`.
2. One initial commit, author and committer `NaguiPinetta <138220271+NaguiPinetta@users.noreply.github.com>`.
3. Verify: no audio in the tree; `publish-guard.sh range --all` and `tree` pass; author emails are only the no-reply
   address.
4. GitHub (lock-matrix row 26 covers the public `system-design-course` repo, its Pages and the `videos-v1` release):
   naming and push wait for the owner's word. The old private repo is kept unchanged as the archive; nothing is
   deleted or force-pushed.

## Out of scope
Rewriting or deleting the old repo; any purge request to GitHub support.
