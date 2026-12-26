# Key points · 11.2 Sidecar and ambassador

## What this lesson covers
at: a helper process deployed next to each service to do shared chores
The **sidecar** (a helper next to each service for shared chores like logging, metrics and checking callers) and the **ambassador** (a helper for outgoing calls: retries, keys, rate limits).

## The co-driver
at: A rally driver focuses on the road.
A rally driver focuses on the road. The **co-driver** reads the notes, keeps time and talks to organisers. Same car, same job whichever driver is at the wheel.

## Chores written many times
at: Every service needs the same chores
Every service needs logs with a correlation ID, metrics, caller checks and encryption. Built into each service, the chores are written many times, in many languages, and **drift apart**.

## A helper beside each copy
at: Run the chores as a **separate helper process**
Run the chores as a **separate helper process** on the same machine, started and stopped with the service. It talks over a fast local connection. Use it for many services, many languages, or chores owned by a platform team.

## The cost is per copy
at: One or two services in one language
For one or two services in one language, a **shared library** is simpler. Costs: 40 worker copies mean 40 sidecars, a small delay per hop, one more thing to fail. Give it a **health check**.

## Spot a sidecar
at: A small box attached to every copy of a service
On a diagram: a small box attached to **every copy** of a service, inside the same outline, with arrows to monitoring or security parts, not other services.

## The ambassador's job
at: An ambassador is a sidecar with one specific job
An **ambassador** is a sidecar that represents the service to a **remote** service. The service makes a plain local call; the ambassador makes the real one.

## Calling outside needs care
at: Calls to an outside service, such as a model provider, need care
Calls to an outside service need a secret key, retries on "too many requests", a time limit and a rate limit. Done in every caller, it is inconsistent and puts the **key in every program**.

## One place for keys and retries
at: Route outgoing calls through an ambassador next to the service
The ambassador **holds the key**, retries with growing, slightly random waits, enforces a timeout and a local rate limit, and reports every call. Use it when several services call the same outside service.

## Retries that multiply
at: When retry decisions depend on what the caller is doing
Skip it when retry choices depend on the caller. Watch for **retries that multiply**: 3 in the worker and 3 in the ambassador make one failure nine calls. Only one layer retries.

## Shared limits and diagram signs
at: A per-copy ambassador also sees only its own traffic
Each ambassador sees only its own traffic, so a shared limit needs a **split budget** or a shared counter. On a diagram: a box on the outgoing arrow, labelled with retries, keys or limits.

![An embedding worker with two helpers deployed next to it: a sidecar that ships logs and metrics and checks callers, and an ambassador that adds the key, retries and keeps under the model provider's limit](../../.gitbook/assets/diagrams/m11-sidecar-ambassador.png)

## Why it matters
at: Shared chores stay identical.
- **Identical chores**: same log fields and correlation ID everywhere.
- **Secrets in fewer places**: the key can't leak from worker logs.
- **The cost is per copy**: cheap for one service, expensive across a fleet.

## Sidecars next to the workers
at: Sidecars next to the workers.
Five workers, two teams, two languages. A sidecar adds a missing **correlation ID**, reports jobs done and their time, and checks status calls come from monitoring. A new log field means updating the sidecar, not five workers.

## Splitting the provider limit
at: The embedding workers and the answer service both call
The provider allows 600 calls a minute. Five embedding copies at 60 and two answer copies at 150 keep the total at **600** and favour questions. The answer path **retries once at most**: a person is waiting.

## A modest alternative
at: A modest alternative: if all workers share one language
If all workers share one language, a **library** does the same job. The pattern earns its place when languages, teams or release speeds differ. Where does the key live today?
