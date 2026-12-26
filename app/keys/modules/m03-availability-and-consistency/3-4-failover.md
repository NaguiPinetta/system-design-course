# Key points · 3.4 Failover: active-passive and active-active

## What this lesson covers
at: what failover is, how a system notices a failure (heartbeats)
What **failover** is, how failure is noticed with heartbeats, active-passive with hot, warm and cold standbys, active-active, and the risks: lost changes, switch time and split brain.

## A clinic with two receptionists
at: A small clinic has one receptionist.
**One works, one waits:** the second keeps a copy of the book and takes over if the desk is empty too long.

**Both work:** two at the desk; if one leaves, the other carries on, busier.

## What failover means
at: means switching work from a part that has failed
**Failover** means switching work from a failed part to another part that can do the same job. Active-passive keeps a spare waiting; active-active shares the work between live servers.

![Two panels: active-passive with one server live and one on standby, and active-active with both live and syncing](../../.gitbook/assets/diagrams/m03-failover.png)

## Heartbeats
at: The standby, or a separate monitor, sends or listens
A **heartbeat** is a small regular "I am alive" signal. Miss several in a row and the server is declared failed. Too few misses: needless switches. Too many: longer downtime.

## Active-passive
at: One server handles all the traffic.
One server handles all traffic; a **standby** waits. On failure, it takes over the address, or the router sends traffic to it. Also called primary-standby.

## Hot, warm, cold
at: running, with data kept up to date continuously
- **Hot:** up to date, takes over in seconds, costs a whole idle server.
- **Warm:** data copied at intervals, takes minutes.
- **Cold:** started from backups, cheapest, tens of minutes to hours.

## Active-active
at: Two or more servers all handle traffic at once
All servers take traffic behind a router. If one fails, the rest absorb its share: **no switch-over, no idle hardware**. But they must stay in sync, and two servers at 70% cannot absorb each other.

## Lost changes and switch time
at: If data reaches the standby a little after it reaches
How much recent change you can lose is the **recovery point** (say 30 seconds). How long you can be down while detecting and switching is the **recovery time** (say 5 minutes).

## Split brain and untested failover
at: If the active server is not dead but merely cut off
**Split brain:** a cut-off server keeps working while the standby takes over, so two accept changes. Prevent it with a tie-breaker or a majority rule. An untested failover is **a hope, not a plan**.

## A ladder of cost and speed
at: Failover is how a design survives the loss of a part.
Without failover, one failed server stops the service. Hot, warm, cold and active-active are a **ladder**: each step up costs more and recovers faster.

## Business requirements, and corruption
at: Recovery point and recovery time are requirements.
"How much can we lose?" and "how long may we be down?" are **business questions**. Split brain is worse than an outage: two writers can leave data wrong in ways slow to untangle.

## Stateless services and the index
at: hold no data of their own; they read from the index
**Retrieval and answer services** hold no data, so active-active is easy. The **index** can be rebuilt from sources, but that takes hours, so use read replicas or a warm standby.

## Metadata, queue and model
at: holds things that may not exist anywhere else
The **metadata store** needs a hot standby. The **job queue** must not lose or double jobs; a managed service is better. An outside **model** is beyond our control: is there a fallback?

## Questions for the team
at: If the metadata store's server died right now
If the metadata store died now, how long to recover and how much lost? Has anyone tested a failover? Which parts could run as two live copies today?
