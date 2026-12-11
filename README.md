# FundRoute

For judges: [JUDGES.md](JUDGES.md).

A Jira app, built on Atlassian Forge, that checks whether a project's restricted funding can actually pay for its planned costs. When it cannot, FundRoute names the costs that are stuck, the pots that are allowed to pay for them, and the exact amount that no allocation could cover, even when the totals balance.

Category: Apps for Business Teams (finance and program operations).

## The problem

A community program often runs on several pots of money at once: a city grant, an equipment fund, a foundation grant. Each pot comes with rules. One pays only for staff and supplies, another only for equipment, a third ends on May 31. The budget spreadsheet shows CAD 27,500 of costs and CAD 27,500 of funding, so it looks fine. It is not: the money that is left is the wrong kind of money for the costs that are left.

Spotting this by hand means trying combinations of pots and costs until something fits, and a first come, first served approach can miss an allocation that does exist. FundRoute does that search exactly, inside the Jira project where the work is already planned, and shows its working.

### Why not a spreadsheet or a budget app

A basic budget sheet can show balanced totals without checking whether every category and date rule can be met at the same time. FundRoute does that check inside Jira, explains a shortfall no allocation can avoid, and turns a proposed change into a follow-up work item. On December 10, 2026 I searched the Atlassian Marketplace for Jira Cloud apps matching "grant", "restricted fund" and "budget". The "grant" and "restricted fund" results were about permissions and restricted fields. The top "budget" results, such as Budgety, Clerk Budgets and Financials for Jira, track planned and actual costs against budgets. In the first ten results of each search I did not find an app that checks whether several funding sources, each limited to certain cost categories and dates, can cover a plan together, or that explains a shortfall.

Who it is for: a program coordinator or finance lead in a nonprofit or community group that already plans its work in Jira. It is not for teams that do not use Jira.

## What it does

On a **project page** in Jira:

- **Costs:** up to 20 cost lines. Each has a name, the work item it belongs to (for example FR-12), a category, a planned date and an amount in CAD.
- **Funding pots:** up to 5. Each has the amount left to spend, the cost categories it may pay for, the first and last eligible dates, and an optional note on where the rule comes from.
- **Check plan** works on unsaved edits, so you can try a change before saving it. When a saved plan has at least one cost and one pot, the page opens on the Result tab with the check already run.
- **Result:**
  - a headline that says whether every cost can be paid within the rules, or how much cannot be covered and whether the totals balance anyway;
  - for each shortfall, one sentence that proves it, for example: *"Program coordinator wages, Cooking instructor fees, Hall rental and Flyers and outreach need CAD 19,500.00, but the only pots allowed to pay for them (Example city grant and Example foundation grant) hold CAD 18,000.00 in total, so CAD 1,500.00 cannot be covered."*;
  - the pots that still have money but cannot help, and why;
  - **what would close the gap:** the allocation rerun with one rule relaxed at a time (a pot allowing one more category, or a cost moved inside a pot's dates), with the exact extra amount each change would cover. It only tries pots that still have money left and costs they cannot pay, and shows the best five. Suggestions do not edit the plan. Get the funder's approval before changing a funding rule; FundRoute does not check that approval. Next to each line, **Create follow-up work item** makes a Jira work item such as "Ask Example equipment fund to also pay for Contractors costs (covers CAD 1,500.00)", whose description holds the proof sentence and the suggested change, and shows its key as a link. The text is written by the server from its own result, and pressing the button twice for the same suggestion on the same plan returns the work item already made. Follow-up links are remembered and shown again when the page is reopened;
  - the allocation itself, cost by cost, with links to the work items and their status, and a note where a work item's due date differs from the planned date typed on the cost line. **Use due date** copies that due date into the planned date and reruns the check. The planned date is never filled in on its own;
  - how much of each pot is used;
  - for any cost, why each pot can or cannot pay for it;
  - an independent check of the result (see below).
- **Receipts:** saving a receipt records the exact inputs, the result, the date and who saved it. It does not keep work item titles. Later edits are compared with the latest receipt, change by change, with the effect on the amount covered.
- **Load example:** creates six work items labelled `fundroute-example` in the project and a made up plan where the totals balance but CAD 1,500.00 cannot be covered. The keys of those work items are remembered, so loading it again reuses them even if Jira's search has not caught up. Loading it again when the project already has a plan asks for a second click first, because it replaces that plan (saved receipts are kept). If the project's create screen has no labels field, the work items are made without the label.

On each **work item**, a panel shows the cost lines linked to it and how the latest receipt pays for them, and says if the plan has changed since. To open it, open the work item and click the app actions button (four small squares, named **View app actions**, just right of the work item title next to the **+** button), then choose **FundRoute funding**. It does not show on its own.

## Demo video

https://youtu.be/Rat0rx2vMKE (1:54, recorded from the app running on a Jira Cloud site).

## Screenshots

Taken on a Jira Cloud site on December 10, 2026. All names and amounts are made up.

| | |
|---|---|
| ![Result: the totals balance but CAD 1,500.00 cannot be covered](docs/screens/01-result-gap.png) | ![Suggestions to close the gap, with follow-up work items created](docs/screens/02-follow-up-created.png) |
| The totals balance, yet CAD 1,500.00 cannot be covered. | Each suggestion can become a Jira follow-up. |
| ![After the funder agrees, every planned cost can be covered](docs/screens/03-fully-funded.png) | ![The FundRoute funding panel on a work item](docs/screens/04-issue-panel.png) |
| In this made up example, adding Contractors makes every planned cost coverable. | The panel on a work item shows how it is covered. |

On the second Jira Cloud site, December 11, 2026:

| | |
|---|---|
| ![Result on the second site: CAD 1,500.00 cannot be covered](docs/screens/05-second-site-result.png) | ![A saved receipt on the second site](docs/screens/06-second-site-receipt.png) |
| Load example on the second site gives the same CAD 1,500.00 uncovered result. | A receipt saved on the second site. |

## How it works

The rules form a network: money flows from each pot to the costs it is allowed to pay for, limited by what each pot holds and what each cost needs. FundRoute runs a minimum cost maximum flow on that network in integer cents, so the result is exact and is the largest amount any allocation could cover.

Two tie break rules make the result predictable:

- when a cost could be paid by more than one pot, the pot that closes first is used first, so money about to expire is not left idle;
- when money is short, costs planned later are left uncovered first, since there is more time to find money for them.

When there is a shortfall, FundRoute reads the groups of costs and pots that are still blocked after the flow. Each group is a set of costs whose total need is more than everything held by the pots allowed to pay any of them. That gap cannot be avoided with the rules as entered, and the gaps add up to the whole shortfall.

A separate checker, written without the solver or its helpers, rereads the rules and adds up the cents itself. It confirms that every allocated amount follows its pot's category and date rules, that no pot pays out more than it holds, that no cost is overpaid, that the totals add up, and, for a shortfall, that the groups prove no allocation could cover more. The page lists each check.

Every result comes from this fixed calculation. FundRoute keeps its plans and receipts in Forge storage and creates example and follow-up work items in Jira. It uses no third-party backend.

## Forge and Jira

- Modules: `jira:projectPage` (UI Kit), `jira:issuePanel` (UI Kit), and one resolver function.
- Storage: Forge key value storage (`@forge/kvs`). Per project: one plan, a short list of the last 10 receipts, each receipt as its own value (so ten receipts can never push one value past the size limit of a single storage value), the keys of the example work items, and the follow-ups already made.
- Jira calls are made as the signed in user (`asUser`), so FundRoute never shows the title or status of a work item the person could not open:
  - permissions for the project, to decide who may edit;
  - each linked work item, to show its title and status and to make sure it exists and belongs to this project;
  - the project's work item types, read once before creating a work item, and a search for work items labelled `fundroute-example`, used only to avoid duplicates when Load example is pressed;
  - creating the example work items, only when someone presses Load example, and one follow-up work item only when someone presses Create follow-up work item.
- Scopes: `storage:app`, `read:jira-work`, `write:jira-work`. No egress, no licensing.
- Who can do what: anyone who can browse the project can open the page and check plans, as long as they can also open every work item the plan links to (see the next point). Editing cost lines and saving receipts needs permission to edit work items. Editing funding pots needs project administration. Loading the example needs project administration and permission to create work items. Creating a follow-up needs permission to create work items.
- If a linked work item is missing, belongs to another project, or is one the signed in person cannot open (for example under issue level security), the result says the inputs are incomplete and shows no allocation. Leaving a cost out quietly could make a short plan look funded. So someone who can browse the project but not one linked work item sees "inputs are incomplete" for the whole plan; this is deliberate.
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

You should see `tests 119` and `fail 0` (2 of the tests use the Forge CLI and are skipped if it is not installed), then the example plan printed by `npm run demo`, starting with:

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

Installed on two Jira Cloud sites (production environment, December 10 and December 11, 2026).

Judges: install FundRoute with the installation link on the Devpost entry, then follow "Instructions for judges" in [submission/DEVPOST.md](submission/DEVPOST.md). To make your own separate copy of the app, follow [DEPLOY.md](DEPLOY.md); `forge register` registers that separate app.

## Tests

`npm test` runs 119 tests with Node's built in test runner:

- money parsing and formatting in cents, date checks, and validation of every field;
- allocation cases: fully funded, the balanced but short case, a cost no pot may pay for, date window edges, splitting a cost to the cent, a case a first come, first served approach gets wrong, two separate shortages, tie break rules, and the full size of 5 pots and 20 costs;
- 400 random small plans checked against a brute force answer worked out a different way (Hall's condition over every subset of costs), and every result passing the independent checker;
- the checker catching tampered results, including a shortage group that lists a cost twice;
- the what if suggestions, the plan comparison, the input fingerprint and the saved-document version (notes and row order), and an answer that stays the same when rows are reordered;
- the server handlers with fake storage and a fake Jira: permissions, incomplete inputs, receipts (one storage value each, no work item titles), the example loader (including Jira search lagging, a plan that must not be replaced without a second click, and keys saved if a later create fails), follow-up work items (including that they come back in getState), due date notes, the search and permission routes, and the work item panel;
- the page code of both UI Kit pages rendered against stand ins for `@forge/react` and `@forge/bridge`, clicking through opening on the Result tab, loading the example, using a work item due date as the planned date, changing a rule, checking the draft, saving, saving a receipt, a refused receipt, and creating a follow-up. Every stand in component must exist in the real `@forge/react`, and every prop the pages pass must be listed in the installed `@atlaskit/forge-react-types`. The stand ins are not the real renderer. The production app was checked by hand on two Jira Cloud sites. On December 10, 2026, on the first site: the project page, Load example, Result tab, shortfall explanation, suggestions, follow-up creation, allocation, Use due date, the six checks, receipt saving, the contractor comparison and the work item panel. On December 11, 2026, on the second site: Load example, the CAD 1,500.00 uncovered result, a follow-up work item, a saved receipt and the work item panel. The same Atlassian account did that install, so an install by another account, other project types and issue level security remain untested;
- the manifest, checked with the Forge manifest validator and linter.

## Limits of this version

- Saving checks the version you saw. The server refuses a receipt unless it is sent the version of the result you checked and the saved plan still matches it, and it checks again just before writing. A plan save needs the version you opened (it covers every saved field, including the funding rule notes and the order of the rows) and is refused if someone else changed the plan after that. Changing any stored field, including a rule note or the row order, needs the same permission as the matching edit. The page marks a result as out of date after any edit and turns off follow-ups until you check again. New follow-up requests use a create-if-absent claim (`FAIL_IF_EXISTS`), so two requests at the same moment cannot both claim a suggestion; a claim left by an interrupted request is taken over after 30 seconds. A takeover needs its own create-if-absent write for that exact old claim, so two requests that find the same old claim at the same moment cannot both go on. If a recovery stops after writing that takeover record, the record goes stale after 30 seconds and a later request can take it over in turn, the same way. If the interrupted request is only slow and finishes later, it can still leave a second work item. Plan saves check the version before writing but do not read it back. Receipt list updates write, read back and retry. Neither is atomic, so two saves in the very same instant can still leave only the later one.
- One plan per project, CAD only, up to 20 cost lines and 5 funding pots, and the 10 cost categories in the app (Staff, Contractors, Equipment, Supplies, Travel, Rent, Software, Outreach, Training, Administration).
- The app was deployed to Forge production and installed on two Jira Cloud sites, on December 10 and December 11, 2026. Checked by hand on the first site: the project page, Load example, the Result tab with the CAD 1,500.00 shortfall, the what would close the gap list, creating a follow-up work item, the allocation table, Use due date, the six checks, saving a receipt, and the FundRoute funding panel on a work item. The contractor comparison after the funder agrees was also run there and is shown in the demo video. On the second site, on December 11, 2026, Load example, the CAD 1,500.00 uncovered result, a follow-up work item, a saved receipt and the work item panel all passed. The same Atlassian account did that install, so an install by another account, other project types, and issue level security remain untested. The automated tests run the Jira calls against a fake Jira that follows the REST calls the app makes.
- Costs are divisible, so a cost can be split across pots. Matching requirements, indivisible invoices, tax, and cash flow timing are not modelled.
- The rules are what the user types in. FundRoute does not read funding agreements.
- A receipt is a dated record of a calculation, not a commitment of money.
- The example is made up and labelled as such everywhere it appears.

## A second plan to try

Use a second new project for this, because FundRoute keeps one plan per project. Besides the kitchen example, this small plan checks that the answer follows the rules and is not fixed. Make two work items, then two costs (Staff CAD 100 and Equipment CAD 100) and two pots with CAD 100 left each: a staff only pot, and a flexible pot allowed to pay for Staff and Equipment, both open for the dates of the costs. The check pays everything (CAD 200 covered), because the staff only pot pays the staff cost and the flexible pot pays the equipment cost. Now remove Equipment from the flexible pot: the totals still balance at CAD 200, but CAD 100 cannot be covered. The engine gives exactly these two answers when run on this plan.

## Who can see what

Anyone who can browse the project can open FundRoute and see its plan, cost labels, amounts and receipts. The app checks that you can browse the project before it shows anything, and it checks each linked work item with your own Jira permissions, but the plan and receipts themselves are stored per project in Forge storage and do not hide a cost line from someone who cannot see the work item it points to. Saving a receipt needs permission to edit work items, making a follow up needs permission to create work items, and loading the example needs project administration. Storage writes are not locked, so two people saving at the very same moment can overwrite each other; the last write wins.

## Licence

MIT. See [LICENSE](LICENSE).

## Privacy

See [PRIVACY.md](PRIVACY.md) for what FundRoute stores and where.

