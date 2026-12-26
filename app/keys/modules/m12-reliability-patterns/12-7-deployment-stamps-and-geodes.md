# Key points · 12.7 Deployment stamps and geodes

## What this lesson covers
at: several identical copies of the whole stack, each serving a group of tenants
**Deployment stamps** (identical full-stack copies per tenant group or region, limiting blast radius) and **geodes** (identical nodes in several regions, each able to serve anyone), with their honest costs.

## One big bakery or a chain
at: Picture a bakery that becomes popular.
One ever-bigger bakery means one fire closes everything and one queue for all. A **chain** of identical shops: a fire closes one shop, and growing means **opening another**.

## Limits money cannot remove
at: one shared deployment of a system has limits that more money does not remove
Every store and account has a **ceiling**. Everyone shares one **blast radius**: one bad release hits all users. And some data must stay in a region by law or contract.

## Stamps and a catalog
at: package the whole stack, every service and store it needs, as a unit called a **stamp**
A **stamp** is the whole stack as one unit. Each serves fixed tenants or a region. A thin **global layer** checks the **stamp catalog** and routes there. Grow by adding a stamp; release one stamp first.

## When to use stamps
at: many tenants or regions; hard limits a single deployment will hit
Use stamps for many tenants or regions, **hard limits** one deployment will hit, data that must stay in a region, or a promise that **one tenant's problem** won't reach the others.

## Stamps are expensive
at: Stamps are one of the most expensive patterns in this course
Not for one team, one region, a few hundred people. **Three stamps cost close to three times** the base. Operations must be **automated**, cross-stamp questions are hard, moving a tenant is a migration, and the global layer must be very reliable.

## Spot stamps
at: two or more identical groups of boxes, each labelled with a region
Look for identical groups labelled by region or tenant, a router with a **"tenant → stamp"** lookup, and **no arrows between** the groups. A failure in US-1 reaches only its tenants.

![Deployment stamps: a global router with a stamp catalog sends each tenant to one of several identical full-stack copies](../../.gitbook/assets/diagrams/m12-deployment-stamps.png)

## The problem geodes solve
at: people all over the world use the system
Far from the one site, every answer is **slow**, and if its region fails, everyone is down until **failover** finishes.

## Geodes serve anyone
at: deploy identical nodes, called **geodes**
**Geodes** in several regions; any one serves any request. A global load balancer picks the **nearest healthy** one. Data is copied between all regions. Stamps **split** users; geodes **share** them.

## When to use geodes
at: users spread across continents
Use geodes for users across continents, surviving a **whole region failing** without a switch-over, and work that is **mostly reading**.

## When geodes do not fit
at: data that must stay in one region (geodes copy it everywhere)
Not for data that must stay in one region, changes that must show **everywhere at once**, or frequent writes from several regions. Every region runs everything. Spot it: **two-way replication** arrows between regions.

## Why it matters
at: Blast radius is a design choice.
- **Blast radius is a design choice.**
- **Some limits cannot be bought away.**
- **Releases become experiments**, one stamp first.
- **The costs are permanent**, so write the reasons down.

## The honest default
at: The honest default: one deployment.
One company, one region, one small team: **don't stamp**. A **bulkhead** plus a warm standby gives most of the protection at a fraction of the cost.

## When stamps might pay
at: Suppose the pipeline grows to serve several business units
If one unit must keep documents in the EU: stamps **EU-1** and **US-1**, plus **test-0** where every release goes first. The router, catalog, scripts and model provider stay shared. A broken US-1 goes unnoticed in EU-1.

## The catch, and a partial geode
at: Check the catch: the global search feature
"Search all business units" must ask both stamps and respect EU rules; that alone may mean **no**. A **read-only geode** in Asia copies the question service and indexes; ingestion stays put.
