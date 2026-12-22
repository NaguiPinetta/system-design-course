# Lab 5 · Cut the network

**Kind:** simulator. **Time:** about 30 minutes. **No code, no installation.**

## Goal
Watch the CAP choice happen. Cut the link between two replicas, choose CP or AP, and see what each reader
gets, how stale the answers become, and what has to be repaired when the link heals.

## Open the lab
Open the interactive lab page: **Lab 5 · Cut the network** (single offline page,
`labs/lab-05-cut-the-network/index.html` in the course repository; a hosted link will be added here).

The page shows two replicas of the index and metadata store (A and B), a writer next to replica A, and two
readers, one next to each replica. Each replica holds a version number for one example document. Buttons let
you write a new version, cut or heal the link, switch between CP and AP, and let a writer on side B write too.

## Steps
1. **Normal running.** With the link up, press "Write new version" three times. Watch both replicas and both
   readers: they all show the same version.
2. **Cut the link in CP mode.** Choose CP, then press "Cut the link". Write twice more. Note what reader A and
   reader B get, and the counts of errors and stale answers.
3. **Heal.** Press "Heal the link". Note what happens to replica B.
4. **Repeat in AP mode.** Choose AP, cut the link, write twice more. Note what each reader gets and how many
   versions behind reader B is.
5. **Writes on both sides.** Still in AP with the link cut, press "Write on side B" once. Then heal. Read the
   event log: which change survived the reconciliation, and which was lost?
6. **Decide.** For our pipeline, write one line: which mode for the content index, which for permission data,
   and why.

## What you should see
With the link up, every reader sees the latest version: no choice is needed. In CP mode with the link cut,
reader A keeps getting the latest version, and reader B gets errors (and a write on side B is refused): no
stale answers, but less availability. Healing lets B catch up, with nothing to merge. In AP mode with the link
cut, reader B keeps getting answers, with the staleness counter rising by one for every write on side A.
Healing copies the missing versions to B. If both sides wrote while cut off, the reconciliation rule
("latest timestamp wins" in this lab) keeps one change and discards the other, which the log shows.

## Check yourself
1. In CP mode, why does reader A still get answers while reader B does not? **Side A holds the primary copy and
   can confirm it is current; side B cannot, so it refuses rather than risk stale data.**
2. In AP mode, what does the staleness counter measure? **How many versions behind the latest write reader B's
   answer is.**
3. Why did a change disappear in step 5? **Both sides accepted a write to the same document while cut off;
   "latest timestamp wins" kept only one of them.**
