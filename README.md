# FundRoute

A Jira app, built on Atlassian Forge, that checks whether a project's restricted funding can actually pay for its planned costs. When it cannot, FundRoute names the costs that are stuck, the pots that are allowed to pay for them, and the exact amount that no allocation could cover, even when the totals balance.

Category: Apps for Business Teams (finance and program operations).

## The problem

A community program often runs on several pots of money at once: a city grant, an equipment fund, a foundation grant. Each pot comes with rules. One pays only for staff and supplies, another only for equipment, a third ends on May 31. The budget spreadsheet shows CAD 27,500 of costs and CAD 27,500 of funding, so it looks fine. It is not: the money that is left is the wrong kind of money for the costs that are left.

Spotting this by hand means trying combinations of pots and costs until something fits, and a first come, first served approach can miss an allocation that does exist. FundRoute does that search exactly, inside the Jira project where the work is already planned, and shows its working.

Who it is for: a program coordinator or finance lead in a nonprofit or community group that already plans its work in Jira. It is not for teams that do not use Jira.

## What it does

On a **project page** in Jira:

- **Costs:** up to 20 cost lines. Each has a name, the work item it belongs to (for example FR-12), a category, a planned date and an amount in CAD.
- **Funding pots:** up to 5. Each has the amount left to spend, the cost categories it may pay for, the first and last eligible dates, and an optional note on where the rule comes from.
- **Check plan** works on unsaved edits, so you can try a change before saving it.
- **Result:**
  - a headline that says whether every cost can be paid within the rules, or how much cannot be covered and whether the totals balance anyway;
  - for each shortfall, one sentence that proves it, for example: *"Program coordinator wages, Cooking instructor fees, Hall rental and Flyers and outreach need CAD 19,500.00, but the only pots allowed to pay for them (Example city grant and Example foundation grant) hold CAD 18,000.00 in total, so CAD 1,500.00 cannot be covered."*;
  - the pots that still have money but cannot help, and why;
  - **what would close the gap:** the allocation rerun with one rule relaxed at a time (a pot allowing one more category, or a cost moved inside a pot's dates), with the exact extra amount each change would cover. Nothing is changed; a funding rule only changes when the funder agrees to it;
  - the allocation itself, cost by cost, with links to the work items and their status;
  - how much of each pot is used;
  - for any cost, why each pot can or cannot pay for it;
  - an independent check of the result (see below).
- **Receipts:** saving a receipt records the exact inputs, the result, the date and who saved it. Later edits are compared with the latest receipt, change by change, with the effect on the amount covered.
- **Load example:** creates six work items labelled `fundroute-example` in the project and a made up plan where the totals balance but CAD 1,500.00 cannot be covered. Loading it twice reuses the same work items.

On each **work item**, a panel shows the cost lines linked to it and how the latest receipt pays for them, and says if the plan has changed since.

## How it works

The rules form a network: money flows from each pot to the costs it is allowed to pay for, limited by what each pot holds and what each cost needs. FundRoute runs a minimum cost maximum flow on that network in integer cents, so the result is exact and is the largest amount any allocation could cover.

Two tie break rules make the result predictable:

- when a cost could be paid by more than one pot, the pot that closes first is used first, so money about to expire is not left idle;
- when money is short, costs planned later are left uncovered first, since there is more time to find money for them.

When there is a shortfall, FundRoute reads the groups of costs and pots that are still blocked after the flow. Each group is a set of costs whose total need is more than everything held by the pots allowed to pay any of them. That gap cannot be avoided with the rules as entered, and the gaps add up to the whole shortfall.

A separate checker, written without the solver or its helpers, rereads the rules and adds up the cents itself. It confirms that every allocated amount follows its pot's category and date rules, that no pot pays out more than it holds, that no cost is overpaid, that the totals add up, and, for a shortfall, that the groups prove no allocation could cover more. The page lists each check.

Every result comes from this fixed calculation. The app makes no calls outside Jira and stores nothing outside Forge storage.

## Forge and Jira

- Modules: `jira:projectPage` (UI Kit), `jira:issuePanel` (UI Kit), and one resolver function.
- Storage: Forge key value storage (`@forge/kvs`), one plan and up to 10 receipts per project.
- Jira calls are made as the signed in user (`asUser`), so FundRoute never shows a work item the person could not open:
  - permissions for the project, to decide who may edit;
  - each linked work item, to show its title and status and to make sure it exists and belongs to this project;
  - creating the example work items, only when someone presses Load example.
- Scopes: `storage:app`, `read:jira-work`, `write:jira-work`. No egress, no licensing.
- Who can do what: anyone who can browse the project can view and check plans. Editing cost lines and saving receipts needs permission to edit work items. Editing funding pots and loading the example needs project administration.
- If a linked work item is missing, or belongs to another project, the result says the inputs are incomplete and shows no allocation. Leaving a cost out quietly could make a short plan look funded.
- The project comes from the Forge context on the server, never from the page, so one project cannot read or overwrite another project's plan.

## Try it without a Jira site

Needs Node.js 22 or 24.

```bash
git clone https://github.com/ALENZACODES/fundroute.git
cd fundroute
npm ci
npm test
npm run demo
```

You should see `tests 66` and `fail 0` (2 of the tests use the Forge CLI and are skipped if it is not installed), then the example plan printed by `npm run demo`, starting with:

```
== Made up example, as loaded
Costs need CAD 27,500.00. Pots hold CAD 27,500.00. Allocated CAD 26,000.00. Not covered CAD 1,500.00.
```

With the Forge CLI installed (`npm install -g @forge/cli`), two more checks run without logging in:

```bash
npm run lint:forge   # the Forge CLI's own linter, prints "No issues found."
npm run check        # bundles both UI Kit pages and the backend with the Forge CLI's bundlers
```

## Install it on a Jira site

See [DEPLOY.md](DEPLOY.md). The short version: `forge register`, `forge deploy -e production`, then share an installation link from the developer console.

## Tests

`npm test` runs 66 tests with Node's built in test runner:

- money parsing and formatting in cents, date checks, and validation of every field;
- allocation cases: fully funded, the balanced but short case, a cost no pot may pay for, date window edges, splitting a cost to the cent, a case a first come, first served approach gets wrong, two separate shortages, tie break rules, and the full size of 5 pots and 20 costs;
- 400 random small plans checked against a brute force answer worked out a different way (Hall's condition over every subset of costs), and every result passing the independent checker;
- the checker catching tampered results;
- the what if suggestions, the plan comparison and the input fingerprint;
- the server handlers with fake storage and a fake Jira: permissions, incomplete inputs, receipts, the example loader and the work item panel;
- the real UI Kit pages rendered with stand ins for `@forge/react` and `@forge/bridge`, clicking through loading the example, changing a rule, checking the draft, saving, and saving a receipt;
- the manifest, checked with the Forge manifest validator and linter.

## Limits of this version

- One plan per project, CAD only, up to 20 cost lines and 5 funding pots.
- Costs are divisible, so a cost can be split across pots. Matching requirements, indivisible invoices, tax, and cash flow timing are not modelled.
- The rules are what the user types in. FundRoute does not read funding agreements.
- A receipt is a dated record of a calculation, not a commitment of money.
- The example is made up and labelled as such everywhere it appears.

## Licence

MIT. See [LICENSE](LICENSE).
