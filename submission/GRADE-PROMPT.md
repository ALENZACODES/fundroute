# Grading prompt: FundRoute for Codegeist 2026

Paste everything below into the grader.

---

You are a strict judge for Atlassian Codegeist 2026 on Devpost. Grade the FundRoute entry below as it would be judged, using only the official rules and criteria quoted here. Do not give credit for anything that is not shown in the material.

## Official rules that matter

- Deadline: December 22, 2026, 12:00 PM Pacific (3:00 PM Eastern).
- Build an app on Atlassian Forge that integrates with at least one of Jira, Confluence, Jira Service Management, Bitbucket, Teamwork Graph or Rovo, in one category: Apps for Software Teams, Apps for Business Teams (marketing, sales, HR, finance, support, legal), or Apps for Specialized Industries.
- Functionality: the project must install in a judge's test environment through an installation link, run consistently, and work as shown in the video and text.
- Video: a public YouTube video under five minutes that shows the project working.
- Also required: an installation link (Forge "Start sharing your app"), detailed setup instructions for judges, a text description of features, an explanation of how it meets the technology requirement, and the category and bonus prizes chosen.
- Stage One (pass/fail): fits the theme and reasonably applies the required APIs/SDKs.
- Stage Two, five criteria at 20 percent each:
  - Technological Implementation: does the app feel like a genuine, working, non-trivial implementation when tested, not a shallow wrapper or a single hardcoded demo path?
  - Design: does it deliver a complete, coherent product experience, not just a technical proof of concept?
  - Potential Impact: does it make a credible, specific case for solving a real problem for a real audience, and does the solution address that problem based on what is demonstrated?
  - Innovation/Idea: how creative and novel is the concept, and does it differ from existing concepts?
  - Presentation: does the video clearly demonstrate the project working end to end? Does the pitch say what problem is solved, who it is for and why it matters? Is it easy to follow?

## Current status (fill in before each round)

- Forge deploy and install: DONE on Dec 10, 2026. Deployed to Forge production and installed in Jira on johnkhan-dev.atlassian.net; the development install was removed so only one copy shows. The round 1 fixes are deployed to production. Tried by hand in Jira: the project page and Result tab passed. The FundRoute funding panel also works when opened from the work item's app actions button.
- Installation link: CREATED (Distribution set to Sharing on Dec 10, 2026).
- Second account install test: not done. It would need a second Atlassian account or site, and the entrant is not creating new accounts for this.
- Video: public on YouTube, 1:53, https://youtu.be/dWB2x7a6LMQ . Recorded from the production app, with voiceover and burned-in captions. It shows the CAD 1,500.00 gap, the follow-up work item, saving a receipt, adding Contractors for a fully funded result, saving that plan and a second receipt (refused if the plan changed after the result was checked), the six checks and the work item panel showing the latest receipt.
- Submission: submitted on Devpost on December 10, 2026; it stays editable until the deadline. Four screenshots are in docs/screens and the README. Production run by hand on December 10, 2026 (one developer site): project page, Load example, Result tab, gap list, follow-up work item, allocation, Use due date, six checks, saving receipts, the contractor comparison, and the work item panel.
- Repository: https://github.com/ALENZACODES/fundroute
- Tests: 102 tests, 102 pass (node --test). Offline Forge lint: no issues. Offline UI Kit and backend bundles: ok.

## What to return

1. Stage One pass or fail, with the reason.
2. A score out of 20 for each criterion and a total out of 100, as the entry stands now (deployed to production, install link on the form, video public).
3. The exact fixes that would raise the score, ranked by points gained per hour, each with the criterion it helps and the expected gain. Name the file and the sentence or code to change.
4. Any claim in the text, script or README that the material does not back up.
5. Anything likely to break on a real Forge deploy.






## submission/DEVPOST.md

# Devpost text: FundRoute

**Project title:** FundRoute

**Category:** Apps for Business Teams (finance). **Bonus prizes:** none.

**Tagline (short):** Your grants add up. Their rules might not. FundRoute finds the money no allocation can cover, proves it in one sentence, and turns the fix into a Jira work item.

## Inspiration

A community program often runs on several pots of money at once: a city grant, an equipment fund, a foundation grant. Each pot comes with rules. One pays only for staff and supplies, another only for equipment, a third ends on May 31. The budget sheet can show CAD 27,500 of costs and CAD 27,500 of funding and look fine, while the money that is left is the wrong kind of money for the costs that are left. Found late, that can mean a cost paid from money that was not allowed to cover it, or restricted money left unspent when a grant closes. Finding that out by hand means trying combinations of pots and costs until something fits, and a first come, first served approach can miss an allocation that does exist.

The Canada Revenue Agency defines restricted funds as funds "tied to a specific use and not available for the general purposes of the organization" ([CRA glossary](https://www.canada.ca/en/revenue-agency/services/charities-giving/charities/charities-giving-glossary.html)). Dates matter too: a pot cannot cover a cost dated outside the eligibility dates entered for it. The work itself is already planned in Jira, so the funding question belongs next to it. FundRoute answers the funding question inside the project where the work lives.

## What it does

FundRoute is a Jira app on Atlassian Forge for the person who runs a program's money, such as a program coordinator or finance lead at a nonprofit or community group that plans its work in Jira.

On a project page you enter up to 20 cost lines (each linked to a work item, with a category, a planned date and an amount in CAD) and up to 5 funding pots (each with the amount left, the categories it may pay for, its first and last eligible dates, and a note on where the rule comes from). Check plan then says whether every cost can be paid within the rules. If not, it names the stuck costs, the pots that are allowed to pay for them, and the exact amount no allocation could cover, even when the totals balance.

- **A proof, not just a number.** Each shortfall comes with one sentence you can check: "Program coordinator wages, Cooking instructor fees, Hall rental and Flyers and outreach need CAD 19,500.00, but the only pots allowed to pay for them (Example city grant and Example foundation grant) hold CAD 18,000.00 in total, so CAD 1,500.00 cannot be covered."
- **Why a pot with money left cannot help.** For the same example, the equipment fund still has CAD 1,500.00 but may only pay for equipment and supplies.
- **What would close the gap.** The allocation is rerun with one rule relaxed at a time, for pots that still have money left and costs they cannot pay, and the best five are shown with the exact extra amount each would cover. Suggestions never change the plan by themselves; get the funder's approval before editing a rule.
- **A due date already in Jira.** Where a work item's due date differs from the planned date on the cost line, **Use due date** copies it in and reruns the check. The planned date is never filled in on its own. In the example, the hall rental work item is due June 15, 2027 and the cost is planned for May 31, 2027.
- **From answer to Jira work.** A button beside each suggestion creates a work item such as "Ask Example equipment fund to also pay for Contractors costs (covers CAD 1,500.00)". Its description holds the proof sentence and the suggested change, and the page links to it.
- **Receipts.** Saving a receipt records the exact inputs, the result, the date and who saved it. Later edits are compared with the latest receipt, change by change, with the effect on the amount covered.
- **On each work item,** a panel shows the cost lines linked to it, how the latest receipt pays for them, and whether the plan has changed since.
- **A separate checker** rereads the rules without using the solver and adds up the cents itself. The page lists each check.

Everything in the example is made up and labelled as such: Load example creates six work items and a plan for an imaginary community kitchen where costs and funding both total CAD 27,500 and CAD 1,500 still cannot be covered.

**How it compares.** On December 10, 2026 I searched the Atlassian Marketplace for Jira Cloud apps matching "grant", "restricted fund", "budget", "funding", "fund accounting", "grant management" and "cost allocation". The "grant" and "restricted fund" results were about permissions and restricted fields. The top "budget" results, such as Budgety, Clerk Budgets and Financials for Jira, track planned and actual costs against budgets. In the first ten results of each search I did not find an app that checks whether several funding sources, each limited to certain cost categories and dates, can cover a plan together, or that explains a shortfall. The queries, results and limits are recorded in docs/marketplace-review.md.

## How we built it

- **The engine.** A minimum cost maximum flow on a network of pots and costs, in integer cents, so the result is exact and is the largest amount any allocation could cover. Two tie break rules keep it predictable: the pot that closes first pays first, and when money is short the costs planned later are left uncovered first. When there is a shortfall, the groups of costs and pots still blocked after the flow give the proof: each group's need is more than everything its allowed pots hold, and the group gaps add up to the whole shortfall.
- **Forge.** Modules: `jira:projectPage` and `jira:issuePanel` (both UI Kit), and one resolver function. Storage: Forge key value storage, one plan per project and up to 10 receipts, each receipt as its own value. Jira calls are made as the signed in user (`asUser`): permissions, reading each linked work item, creating the example work items and creating a follow-up. Scopes: `storage:app`, `read:jira-work`, `write:jira-work`. No egress, no licensing, no calls outside Jira.
- **Connected context.** Costs are tied to real work items. A cost linked to a work item that is missing, in another project or not visible to the person stops the result with "inputs are incomplete" instead of leaving a cost out and making a short plan look funded. Statuses and links come from Jira. The project always comes from the Forge context on the server, never from the page.
- **Checked from two sides.** 102 automated tests (two need the Forge CLI), including 400 random small plans compared with a brute force answer worked out a different way (Hall's condition over every subset of costs), a checker that catches tampered results, handler tests against a fake Jira, and the page code of both UI Kit pages rendered against stand ins for the Forge libraries. The Forge CLI's own linter and bundlers pass.

## Challenges we ran into

- **Showing the working.** A solver answer such as "CAD 1,500.00 short" is not enough for someone who has to talk to a funder. Turning the blocked groups into one checkable sentence, and the relaxed reruns into specific asks, took most of the design time.
- **Not hiding a missing cost.** Dropping an unreadable work item would make the plan look better than it is, so the check stops and says why.
- **Jira search can lag behind a create.** The example would have been duplicated on a quick second load, so the app remembers the keys of the work items it made and reuses them.
- **Keeping storage safe.** Ten receipts in one stored value could outgrow the size limit of a single value, so each receipt is its own value. Receipts keep no work item titles.
- **Testing without a Jira site.** Before the first install, the Jira calls were tested against a fake Jira and the pages against stand ins. On December 10, 2026 the app was deployed to Forge production and run by hand on a Jira Cloud site; the README lists what was checked there.

## Accomplishments that we're proud of

- A shortfall that survives balanced totals, proved in a sentence and cross checked by a second piece of code.
- The step from "this is why" to a work item someone can pick up and take to the funder.
- A result that names its limits: it only tries pots that still have money left, shows the best five, and changes nothing by itself.

## What we learned

- For finance questions inside a work tracker, the useful output is the explanation and the next task, not the optimal number.
- An exact method is easier to trust when a second, simpler checker agrees with it in front of the user.
- Honest scoping, such as CAD only, 20 costs, 5 pots and rules typed by the user, makes the product easier to explain than a promise to model everything.

## What's next

- Let a project define its own cost categories, instead of the ten fixed ones in this version.
- Matching requirements and cash flow timing, which the version here does not model.
- Put it in front of program coordinators and finance leads who plan in Jira, and change what does not fit how they work.

## How it meets the technology requirement

FundRoute is a Forge app (`manifest.yml` in the repository) built during the submission period (the first commit in the repository is dated November 26, 2026). It uses two Forge modules on Jira, `jira:projectPage` and `jira:issuePanel`, both in UI Kit, with one resolver function. It reads and writes Jira through the Jira Cloud REST API as the signed in user: it checks permissions, reads each linked work item's status and due date, and creates the example work items and the follow-up work items. Plans and receipts live in Forge key value storage. It runs entirely on Forge, with no outside servers and no paid services.

## Built with

Atlassian Forge, Jira Cloud REST API, Forge UI Kit (`@forge/react`), Forge key value storage (`@forge/kvs`), `@forge/resolver`, Node.js, JavaScript, min cost max flow

## Try it

Install with the installation link on a Jira Cloud site and follow the judge steps below. To run the engine without Jira, clone the repository, run `npm ci`, `npm test` and `npm run demo` (Node 22 or 24).

### Instructions for judges

1. Open the installation link, choose your site, and install on **Jira**. Approve the requested access.
2. Create a new team-managed project where you are the administrator (a project with extra required fields will refuse the example), then open **FundRoute** in the project's navigation. On December 10, 2026 it appeared as a **FundRoute** tab next to **Reports**; on a narrow screen it may be under **More**.
3. Press **Load example**. It creates six work items, labelled `fundroute-example` where the project allows labels (safe to delete afterwards), and a made up plan. The Result tab opens with the check already run and shows why CAD 1,500.00 cannot be covered even though costs and funding both total CAD 27,500.00.
4. While the shortfall is still showing, press **Save receipt**. This is the baseline for the comparison later.
5. Under **What would close the gap**, press **Create follow-up work item** on the first line, then open the new work item from the link. Return to FundRoute.
6. On **Funding pots**, add **Contractors** to Example equipment fund and press **Check plan**. The plan is now fully funded, and the comparison shows CAD 1,500.00 more covered than the baseline receipt. Press **Save plan**, then **Save receipt**.
7. Open one of the example work items, click the app actions button (four small squares, named **View app actions**, just right of the work item title next to the **+** button), and choose **FundRoute funding** to see how that work item is paid. On the site we tested, Forge panels do not open by themselves in the new Jira work item view.

Optional, after step 7: on the project page, open the Result tab and find the hall rental note, then press **Use due date**. It copies the work item's due date (June 15, 2027) into the planned date and reruns the check. Then press **Discard changes** and **Check plan** before the next step. (If your project has no Due date field, the due date is left off and this note does not appear.)

8. Optional, two minutes, in a second new project (FundRoute keeps one plan per project, so do not add these to the example). Create two work items. Add two costs dated within 2027, Staff CAD 100 and Equipment CAD 100, one per work item. Add two pots with CAD 100 left, open January 1 to December 31, 2027: one Staff only, one Staff and Equipment. Check plan: fully funded, CAD 200.00. Untick Equipment on the second pot and check again: the totals still balance and CAD 100.00 cannot be covered.

You need these permissions in the project: browse, create work items, edit work items (to save a receipt) and project administration (to load the example). Use a project whose ordinary work item type accepts Summary and Description on its create screen and has no other required fields. Labels and Due date are optional: FundRoute retries without them if Jira rejects those fields. A new team-managed project where you are the administrator is the simplest way to get that. The app has no settings page and connects to nothing outside Jira.

## submission/VIDEO-SCRIPT.md

# FundRoute demo video script

Length: 1:53. Voiceover is read as written below. Captions are in captions.srt.

| Time | Shot | On screen caption |
|---|---|---|
| 0:00 | problem | The budget balances, but grant rules can still leave costs uncovered. For program and finance leads who plan in Jira. |
| 0:17 | result | The totals balance. CAD 1,500.00 still cannot be covered, and here is why. |
| 0:31 | inputs | Costs are tied to work items. Each pot has its own categories and dates. |
| 0:39 | gap | Suggestions never edit the plan. One click makes a Jira follow-up for the funder conversation. |
| 0:50 | receipt | A receipt records the inputs, the result, who saved it and when. |
| 1:01 | funded | With the funder's approval, every planned cost can be covered: CAD 1,500.00 more than the receipt. |
| 1:14 | savechanged | Saving a receipt is refused if the plan changed after you checked it. |
| 1:28 | checks | All 6 implemented checks pass for this result. |
| 1:34 | panel | On each work item: app actions, then FundRoute funding. |
| 1:46 | end | Runs on Forge. Plans and receipts stay in your Jira site's Forge storage. |

## Voiceover

**0:00, problem.** A community program often runs on several grants, and each one pays only for certain costs, between certain dates. The budget can balance and still fail, because the money left is the wrong kind for the costs that remain. FundRoute is for program and finance leads who plan their work in Jira.

**0:17, result.** FundRoute checks this inside Jira. Here the costs and the funding both come to twenty seven thousand five hundred dollars, yet fifteen hundred dollars cannot be paid. It names the stuck costs and the only pots allowed to pay for them.

**0:31, inputs.** Each cost is linked to a Jira work item. Each pot has an amount left, the categories it may pay for, and its dates.

**0:39, gap.** It reruns the allocation with one rule relaxed at a time and shows what each change would cover. One click turns a suggestion into a Jira work item, with the reason written in.

**0:50, receipt.** Save a receipt to record this answer. It keeps the plan, the result, who saved it and when, so you can compare against it later, and so the team can see what was checked before anyone talks to the funder.

**1:01, funded.** Say the funder lets the equipment fund pay for contractors. Add the category and check again. Every planned cost can now be covered under the entered rules, and the comparison shows fifteen hundred dollars more covered than the receipt.

**1:14, savechanged.** Now save the changed plan, then save a second receipt. The app compares the checked plan's fingerprint with the saved plan, and refuses the receipt if they differ.

**1:28, checks.** A separate checker rereads every rule and adds up the cents on its own. All six checks pass.

**1:34, panel.** On any work item, open app actions and choose FundRoute funding. The panel shows which funding pots cover that work item's costs in the latest saved receipt, and says if the plan has changed since.

**1:46, end.** Plans and receipts stay in your Jira site's Forge storage. FundRoute has no outside server.

## README.md

# FundRoute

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

https://youtu.be/dWB2x7a6LMQ (1:53, recorded from the app running on a Jira Cloud site).

## Screenshots

Taken on a Jira Cloud site on December 10, 2026. All names and amounts are made up.

| | |
|---|---|
| ![Result: the totals balance but CAD 1,500.00 cannot be covered](docs/screens/01-result-gap.png) | ![Suggestions to close the gap, with follow-up work items created](docs/screens/02-follow-up-created.png) |
| The totals balance, yet CAD 1,500.00 cannot be covered. | Each suggestion can become a Jira follow-up. |
| ![After the funder agrees, every planned cost can be covered](docs/screens/03-fully-funded.png) | ![The FundRoute funding panel on a work item](docs/screens/04-issue-panel.png) |
| In this made up example, adding Contractors makes every planned cost coverable. | The panel on a work item shows how it is covered. |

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

You should see `tests 102` and `fail 0` (2 of the tests use the Forge CLI and are skipped if it is not installed), then the example plan printed by `npm run demo`, starting with:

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

Judges: install FundRoute with the installation link on the Devpost entry, then follow "Instructions for judges" in [submission/DEVPOST.md](submission/DEVPOST.md). To make your own separate copy of the app, follow [DEPLOY.md](DEPLOY.md); `forge register` registers that separate app.

## Tests

`npm test` runs 102 tests with Node's built in test runner:

- money parsing and formatting in cents, date checks, and validation of every field;
- allocation cases: fully funded, the balanced but short case, a cost no pot may pay for, date window edges, splitting a cost to the cent, a case a first come, first served approach gets wrong, two separate shortages, tie break rules, and the full size of 5 pots and 20 costs;
- 400 random small plans checked against a brute force answer worked out a different way (Hall's condition over every subset of costs), and every result passing the independent checker;
- the checker catching tampered results;
- the what if suggestions, the plan comparison and the input fingerprint;
- the server handlers with fake storage and a fake Jira: permissions, incomplete inputs, receipts (one storage value each, no work item titles), the example loader (including Jira search lagging, a plan that must not be replaced without a second click, and keys saved if a later create fails), follow-up work items (including that they come back in getState), due date notes, the search and permission routes, and the work item panel;
- the page code of both UI Kit pages rendered against stand ins for `@forge/react` and `@forge/bridge`, clicking through opening on the Result tab, loading the example, using a work item due date as the planned date, changing a rule, checking the draft, saving, saving a receipt, a refused receipt, and creating a follow-up. Every stand in component must exist in the real `@forge/react`, and every prop the pages pass must be listed in the installed `@atlaskit/forge-react-types`. The stand ins are not the real renderer. The project page, Result tab, Load example and FundRoute funding panel were checked by hand on one developer Jira site on December 10, 2026; the other workflows in `DEPLOY.md` still need their checks;
- the manifest, checked with the Forge manifest validator and linter.

## Limits of this version

- Saving checks the version you saw. The server refuses a receipt unless it is sent the version of the result you checked and the saved plan still matches it. A plan save needs the version you opened and is refused if someone else changed the plan after that. A suggestion that already has a follow-up reuses it, and two requests at the same moment cannot both claim it. The follow-up claim uses Forge's create-if-absent write (`FAIL_IF_EXISTS`), so only one request can claim a suggestion. A claim left by a request that never finished is taken over after 30 seconds, which is not atomic. Plans and the receipt list use plain writes with a version check and a read back: two saves in the very same instant can still leave only the later one.
- One plan per project, CAD only, up to 20 cost lines and 5 funding pots, and the 10 cost categories in the app (Staff, Contractors, Equipment, Supplies, Travel, Rent, Software, Outreach, Training, Administration).
- The app was deployed to Forge production and installed on a developer Jira site on December 10, 2026. Checked there by hand: the project page, Load example, the Result tab with the CAD 1,500.00 shortfall, the what would close the gap list, creating a follow-up work item, the allocation table, Use due date, the six checks, saving a receipt, and the FundRoute funding panel on a work item. The contractor comparison after the funder agrees was also run there and is shown in the demo video. Not yet done: an install by a second account on another site, other project types, and issue level security. The automated tests run the Jira calls against a fake Jira that follows the REST calls the app makes.
- Costs are divisible, so a cost can be split across pots. Matching requirements, indivisible invoices, tax, and cash flow timing are not modelled.
- The rules are what the user types in. FundRoute does not read funding agreements.
- A receipt is a dated record of a calculation, not a commitment of money.
- The example is made up and labelled as such everywhere it appears.

## Licence

MIT. See [LICENSE](LICENSE).

## Privacy

See [PRIVACY.md](PRIVACY.md) for what FundRoute stores and where.

## A second plan to try

Use a second new project for this, because FundRoute keeps one plan per project. Besides the kitchen example, this small plan checks that the answer follows the rules and is not fixed. Make two work items, then two costs (Staff CAD 100 and Equipment CAD 100) and two pots with CAD 100 left each: a staff only pot, and a flexible pot allowed to pay for Staff and Equipment, both open for the dates of the costs. The check pays everything (CAD 200 covered), because the staff only pot pays the staff cost and the flexible pot pays the equipment cost. Now remove Equipment from the flexible pot: the totals still balance at CAD 200, but CAD 100 cannot be covered. The engine gives exactly these two answers when run on this plan.

## Who can see what

Anyone who can browse the project can open FundRoute and see its plan, cost labels, amounts and receipts. The app checks that you can browse the project before it shows anything, and it checks each linked work item with your own Jira permissions, but the plan and receipts themselves are stored per project in Forge storage and do not hide a cost line from someone who cannot see the work item it points to. Saving a receipt needs permission to edit work items, making a follow up needs permission to create work items, and loading the example needs project administration. Storage writes are not locked, so two people saving at the very same moment can overwrite each other; the last write wins.

## DEPLOY.md

# Deploying FundRoute

Everything below needs an Atlassian account, a free Atlassian Cloud Developer site, and an Atlassian API token for the Forge CLI. Nothing here needs a card. Stop if any step asks for one.

The app makes no paid calls. Forge has a free usage allowance; this app only runs when someone opens its page or panel, and stores at most one plan and 10 receipts per project.

## 1. Tools

```bash
node --version                 # 22 or newer (package.json asks for >=22). The Forge CLI may ask for a newer patch version; if it does, follow its message.
npm install -g @forge/cli      # do not use sudo
forge --version
forge settings set usage-analytics false
```

## 2. API token and login

1. Go to https://id.atlassian.com/manage-profile/security/api-tokens and choose **Create API token with scopes**.
2. Name it (for example `forge-cli`), pick an expiry, choose **Forge** as the app, keep the recommended scopes, and create it.
3. Copy the token once and keep it in a password manager. Do not put it in this repo or in a shell history file.
4. Log in:

```bash
forge login
# email: the Atlassian account email
# token: paste the API token
```

On a machine where the CLI cannot save credentials, set `FORGE_EMAIL` and `FORGE_API_TOKEN` in the environment instead, entering the token with `read -s` so it is not echoed.

## Shortcut: one script

Once a scoped API token exists, `scripts/forge-deploy.sh` runs steps 3, 4 and the first half of 6 without prompts. It reads `FORGE_EMAIL` and `FORGE_API_TOKEN` from the environment, or from a `KEY=value` file passed as its first argument, and never prints the token. `FORGE_SITE` picks the site and `FORGE_DEV_SPACE_ID` the Developer Space if the CLI asks for one.

```bash
read -s FORGE_API_TOKEN && export FORGE_API_TOKEN FORGE_EMAIL=you@example.com
FORGE_SITE=<your-site>.atlassian.net scripts/forge-deploy.sh
```

Sharing and the installation link (step 6, developer console) still need a browser. On a first register, the CLI asks you to name a Developer Space; it only asks when it detects a real terminal, so run `forge register fundroute --accept-terms` by hand once if the script reports a missing Developer Space.

## 3. Register the app

`manifest.yml` in this repository already holds the registered FundRoute app id, so this step is only for creating your own separate copy. In an unregistered copy it holds a placeholder app id (`ari:cloud:ecosystem::app/00000000-0000-0000-0000-000000000000`). Registering creates the app in your developer console and should write the real id into `manifest.yml` (check with `git diff`).

```bash
cd fundroute
npm ci
forge register fundroute     # accept the terms when asked
git diff manifest.yml        # only the app id should change
git commit -am "Register the Forge app"
```

## 4. Check, deploy and install on the developer site

```bash
npm test
npm run lint:forge
forge lint                   # the online version, now that you are logged in
forge deploy                 # development environment
forge install --site <your-site>.atlassian.net --product Jira --environment development
```

Accept the scopes when asked: `storage:app`, `read:jira-work`, `write:jira-work`.

## 5. Try it on the site

1. In Jira, create a project (any template; a team managed software or business project works). Note its key, for example `FR`.
2. Open the project. FundRoute should appear as a tab in the project's navigation, titled **FundRoute (development)**. It may sit under **More**. Note where it lands and update the judge steps below to match.
3. As a project administrator, press **Load example**. Six work items labelled `fundroute-example` are created (the label is dropped if the project will not accept it) and the Result tab shows CAD 1,500.00 that cannot be covered. The hall rental work item is given a due date of June 15, 2027, which differs from its planned date of May 31, 2027; **Use due date** on that note should copy June 15 into the planned date and rerun the check. Close and reopen the page: it should open on the Result tab with the check already run, and any follow-up already created should still show its link. Press **Reload example** once: it should ask first and keep your plan until you press **Replace my plan with the example**.

   After trying **Use due date**, press **Discard changes**, then **Check plan**, so the next steps use the original example dates.
4. Under **What would close the gap**, press **Create follow-up work item** on the first line, while the shortfall is still showing (press **Save receipt** first so there is a baseline). A work item titled "Ask Example equipment fund to also pay for Contractors costs (covers CAD 1,500.00)" should be created and its key shown as a link. Press it again after reloading: it should say the follow-up already exists.
5. On **Funding pots**, add **Contractors** to "Example equipment fund", press **Check plan**: every cost is now covered. Press **Save plan**, then **Save receipt**.
6. Open one of the example work items, click the app actions button (four small squares, named **View app actions**, just right of the work item title next to the **+** button), and choose **FundRoute funding**. The panel does not show until then; this is how Forge work item panels work in the new Jira view.
7. Try a cost line linked to a key that does not exist, for example a key in your project that does not exist, such as `KAN-999`, and press **Check plan**: the result says the inputs are incomplete and shows no allocation.

While developing, `forge tunnel` runs the backend from this machine and shows its logs.

## Things to check on the first real deploy

Status on December 10, 2026: the app is deployed to production and installed on one developer Jira site. Checked there by hand: the project page, Load example, the Result tab, the gap list, a follow-up work item, the allocation, Use due date, the checks, saving a receipt, the contractor comparison after the funder agrees, and the FundRoute funding panel. Not yet checked: items 3 and 4 below (other project types, issue level security), and an install by a second account. The automated tests use stand ins and a fake Jira. Fix what differs and note it in the submission.

1. **Where the page appears.** Tab or under **More**, and what the site calls projects and work items (some Marketplace listings say "Spaces" and "Work items"). Match the wording in the page if needed.
2. **UI Kit behaviour.** The installed type definitions list every prop the pages pass, and `Tabs` is controlled through `selected` and `onChange`. On the production site on December 10, 2026 it rendered as expected. On another site, check that Check plan jumps to the Result tab, that each label focuses its field, that `Box` with both a background colour and `xcss` looks right, that element cells in the tables render, and that the six fields in a cost row do not look cramped on a narrow screen.
3. **Creating work items.** The example creates work items with a label and a due date on the hall rental, and retries without the label or the due date if the project's create screen has no such field. A project with other required fields will refuse; the page then shows Jira's own message. Try it on both a team managed and a company managed project.
4. **Issue level security.** A person who can browse the project but not one linked work item sees "inputs are incomplete". Confirm that is what happens.
5. **Runtime.** `nodejs24.x` with `architecture: arm64` passed the offline manifest check. Confirm both at `forge deploy` and with the online `forge lint`.
6. **Search lag.** The example remembers its work item keys, so a quick second load should not duplicate them. On December 10, 2026 Reload example straight after Load example reused the same six work items and made no duplicates. Try it again on another site.

## 6. Production and the installation link

```bash
forge deploy --environment production
forge install --site <your-site>.atlassian.net --product Jira --environment production
```

Then in the developer console (https://developer.atlassian.com/console/myapps/):

1. Open FundRoute and choose **Distribution** in the left menu.
2. Under **Distribution controls**, choose **Edit**.
3. Choose **Sharing** (not "Sharing within organization": judges are outside your organization). Fill in the app details, select **Jira**, and save.
4. Copy the **installation link**.

Do not add licensing to the manifest and do not submit the app to the Marketplace before judging ends. I could not confirm from Atlassian's documentation whether either one blocks sharing by installation link, so this is the cautious choice. Check the sharing page in the developer console and the hackathon rules before changing it.

## 7. Test the link as someone else

Open the installation link signed in as an administrator of a site where you are not an app contributor, install it on Jira, and repeat step 5. If that is not possible, at least install from the link on a second site and note that in the submission.

## Instructions for judges

The judge steps live in one place, the "Instructions for judges" section of `submission/DEVPOST.md`, so there is only one version to keep right.

## Keep it running through judging

Judging runs from January 5 to February 3, 2027, with winners around February 15, 2027. Keep the production deployment, the sharing status and the installation link unchanged until then, and check usage in the developer console now and then.

## PRIVACY.md

# Privacy

FundRoute runs inside your Jira Cloud site as an Atlassian Forge app.

- **What it stores:** the plan for each project (cost lines, funding pots and their rules) and up to 10 saved receipts. Each receipt keeps the inputs, the result, the time it was saved and the Atlassian account id of the person who saved it. The app also remembers the keys of the example work items and follow-up work items it made.
- **Where it is stored:** in Forge key value storage, which Atlassian hosts for the site where the app is installed.
- **What it does not do:** it sends nothing to servers outside Jira, has no analytics or tracking of its own, uses no Forge language models, and does not sell or share data.
- **Jira data:** it reads the work items a plan links to (key, summary, status, assignee name, project and due date), reads the project's work item types, searches for work items labelled fundroute-example when Load example is pressed, and creates work items as the signed in person, using that person's Jira permissions.
- **Removal:** after the app is uninstalled, Atlassian deletes FundRoute's Forge storage under its Forge data retention rules. Work items FundRoute created, such as the example and follow-up work items, stay in Jira until you delete them.
- **Who can see the plan:** everyone who can browse the project can see its funding plan, including cost labels and amounts linked to restricted work items. Do not type anything into a cost label that people with project access should not see.

Questions: https://github.com/ALENZACODES/fundroute/issues

## docs/marketplace-review.md

# Marketplace comparison

Searched on December 10, 2026 (the first three queries) and again later the same day (the last four) with the Atlassian Marketplace REST search (`https://marketplace.atlassian.com/rest/2/addons?text=<query>&hosting=cloud&application=jira&limit=10`). Only the first ten results of each query were read, and only each app's listing summary, so this is a bounded check and not a survey of every app. A listing summary that does not mention a feature is not proof that the app lacks it.

| Query | Results 1 to 10 (listing summaries) | Relevant to category and date rules for funding pots? |
|---|---|---|
| grant | Customfield Editor for Jira; Custom Field Ambassadors; Github Access Automation for Jira; Access Governance Reporter; My Requests Extension for JSM; Permission Access Audit for Jira; Manage Users for Jira Cloud; Access Audit for Jira; AI Clearance; Dashboard Hub Pro | No. "Grant" here means permissions and access. |
| restricted fund | Restrict Issue Types for Jira; Sealfield: Restricted Fields for Jira; Comment Defaults; SubRule; API Key Manager for Jira; Protected Fields; Secure Custom Fields for Jira; Secure Admin; Fieldify; Vera Electronic Signatures | No. "Restricted" here means access control. |
| budget | Budgety for Jira; ESU - Progress Bars, Budget & Hierarchy Sum-Up; Clerk Budgets; Worklog360; Time & Cost Tracker for Jira; HawkBudget; OnBudget; Financials for Jira; Budget Dashboard; Budgeting and Cost Tracking by Zen | Closest. Their summaries describe tracking planned and actual cost, time or CAPEX and OPEX. None of the ten summaries mentions checking several restricted sources together against each cost's category and date. |
| funding | Find Duplicates; Workforce Intelligence by Tempo; Dependency Map for Jira; My Requests Extension for JSM; TIK for Jira; Duplicate AI; OnePlan; Flow Time Report; Time Metrics Tracker; Trophies | No. Unrelated to restricted funding. |
| fund accounting | Clients List for Jira CRM; Service Account Assistant; User Account Manager; Resurface; Users - User Management; Figma for Jira Pro; TIK for Jira; Real Signature; Salesforce (CRM) Importer for JSM Assets; Checklists for Jira | No. "Account" here means user or customer accounts. |
| grant management | Xray; Zephyr; Asset Management for Jira; Extension for JSM; Structure by Tempo; Configuration Manager for Jira; Label Manager; Advanced Label Manager; Manage Users for Jira Cloud; Zephyr Essential | No. Test, asset and user management. |
| cost allocation | Financial Manager - Jira Project Cost Tracking by Tempo; Cost Tracker; WorklogPRO; Budgety for Jira; Time & Cost Tracker for Jira; Worklog360; Team Allocation Visibility; License Cost Optimizer; Earned Value (EVM) & Project Cost Tracking by Aneto; Budgeting and Cost Tracking by Zen | Closest again, with the budget results. These track cost, time, CAPEX and OPEX against budgets. None of the listing summaries mentions category or date eligibility rules for several funding sources. |

What remains uncertain: a listing summary is short, so one of these apps may do more than it says, and an app outside the first ten results may do this. FundRoute does not claim that no such app exists.

## manifest.yml

```yaml
modules:
  jira:projectPage:
    - key: fundroute-project-page
      resource: main
      resolver:
        function: resolver
      render: native
      title: FundRoute
  jira:issuePanel:
    - key: fundroute-issue-panel
      resource: panel
      resolver:
        function: resolver
      render: native
      title: FundRoute funding
      icon: https://developer.atlassian.com/platform/forge/images/icons/issue-panel-icon.svg
  function:
    - key: resolver
      handler: index.handler
resources:
  - key: main
    path: src/frontend/index.jsx
  - key: panel
    path: src/frontend/panel.jsx
permissions:
  scopes:
    - storage:app
    - read:jira-work
    - write:jira-work
app:
  runtime:
    name: nodejs24.x
    memoryMB: 256
    architecture: arm64
  id: ari:cloud:ecosystem::app/240f902b-f7ac-4915-932b-784865367129
```

## src/resolvers/index.js

```js
import ResolverModule from '@forge/resolver';
import { kvs } from '@forge/kvs';
import { jira } from './jira.js';
import { makeHandlers, safe } from './handlers.js';

// @forge/resolver is CommonJS; this works whether the bundler hands back the class or the module.
const Resolver = ResolverModule.default || ResolverModule;
const handlers = makeHandlers({ store: {
    get: (k) => kvs.get(k),
    set: (k, v) => kvs.set(k, v),
    delete: (k) => kvs.delete(k),
    // Create only if the key is absent. Resolves false when another request already wrote it.
    create: async (k, v) => {
      try {
        await kvs.set(k, v, { keyPolicy: 'FAIL_IF_EXISTS' });
        return true;
      } catch (e) {
        if (e?.code === 'KEY_CONFLICT' || e?.responseDetails?.status === 409) return false;
        throw e;
      }
    },
  }, jira });
const resolver = new Resolver();
for (const [name, fn] of Object.entries(handlers)) resolver.define(name, safe(fn));

export const handler = resolver.getDefinitions();
```

## src/resolvers/jira.js

```js
// Jira REST calls, always made as the signed in user, so FundRoute never shows a work item the
// person could not open themselves.
import { asUser, route } from '@forge/api';
import { EXAMPLE_LABEL } from '../engine/sample.js';
import { UserError } from './errors.js';
import { JIRA_PERMISSIONS } from './jira-const.js';

export { JIRA_PERMISSIONS };
export { JIRA_SEARCH_PATH } from './jira-const.js';

async function json(res, what) {
  if (!res.ok) {
    const err = new Error(`${what} failed with status ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

// One more try after the wait Jira asks for when it answers 429.
async function getWithRetry(path) {
  let res = await asUser().requestJira(path);
  for (let n = 0; n < 2 && res.status === 429; n += 1) {
    const wait = Math.min(Number(res.headers?.get?.('retry-after')) || 1, 3);
    await new Promise((r) => setTimeout(r, wait * 1000));
    res = await asUser().requestJira(path);
  }
  return res;
}

export const jira = {
  async permissions(projectKey) {
    const res = await asUser()
      .requestJira(route`/rest/api/3/mypermissions?projectKey=${projectKey}&permissions=${JIRA_PERMISSIONS}`);
    const body = await json(res, 'Permission check');
    return Object.fromEntries(Object.entries(body.permissions || {}).map(([k, v]) => [k, Boolean(v.havePermission)]));
  },

  async getIssues(keys) {
    const out = {};
    // A few at a time, so a page with many work items does not trip Jira's rate limit.
    for (let i = 0; i < keys.length; i += 5) {
      await Promise.all(
        keys.slice(i, i + 5).map(async (key) => {
          const res = await getWithRetry(route`/rest/api/3/issue/${key}?fields=summary,status,assignee,project,duedate`);
          if (res.status === 404 || res.status === 403) return;
          const x = await json(res, `Reading ${key}`);
          out[key] = {
            key: x.key,
            summary: x.fields?.summary || '',
            status: x.fields?.status?.name || '',
            assignee: x.fields?.assignee?.displayName || null,
            projectKey: x.fields?.project?.key || '',
            dueDate: x.fields?.duedate || null,
          };
        }),
      );
    }
    return out;
  },

  async findExampleIssues(projectKey) {
    const res = await asUser().requestJira(route`/rest/api/3/search/jql`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ jql: `project = "${projectKey}" AND labels = "${EXAMPLE_LABEL}"`, fields: ['summary'], maxResults: 50 }),
    });
    const body = await json(res, 'Searching for example work items');
    return (body.issues || []).map((i) => ({ key: i.key, summary: i.fields?.summary || '' }));
  },

  // Creates work items of the project's first ordinary type (Task if there is one). The project is read
  // once. If Jira refuses the label or the due date because the project's create screen has no such
  // field, that field is dropped and the item is created again. Any other refusal is passed on in
  // Jira's own words. Keys made before a later failure are returned so the caller can remember them.
  async createWorkItems(projectKey, items) {
    const project = await json(await asUser().requestJira(route`/rest/api/3/project/${projectKey}`), 'Reading the project');
    const type = (project.issueTypes || []).find((t) => !t.subtask && t.hierarchyLevel === 0 && t.name === 'Task') || (project.issueTypes || []).find((t) => !t.subtask && t.hierarchyLevel === 0) || (project.issueTypes || []).find((t) => !t.subtask);
    if (!type) throw new UserError('This project has no ordinary work item type to create items with.');
    const keys = [];
    for (const item of items) {
      try {
        keys.push(await createOne(projectKey, type.id, item));
      } catch (error) {
        return { keys, error };
      }
    }
    return { keys };
  },
};

async function createOne(projectKey, typeId, item) {
  const dropped = new Set();
  for (;;) {
    const fields = {
      project: { key: projectKey },
      issuetype: { id: typeId },
      summary: item.summary,
    };
    if (!dropped.has('description')) {
      fields.description = {
        type: 'doc',
        version: 1,
        content: String(item.text).split('\n').filter(Boolean).map((line) => ({ type: 'paragraph', content: [{ type: 'text', text: line }] })),
      };
    }
    if (item.label && !dropped.has('labels')) fields.labels = [item.label];
    if (item.dueDate && !dropped.has('duedate')) fields.duedate = item.dueDate;
    const res = await asUser().requestJira(route`/rest/api/3/issue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ fields }),
    });
    if (res.ok) return (await res.json()).key;
    if (res.status === 401) {
      const err = new Error('Creating a work item needs sign in');
      err.status = 401;
      throw err;
    }
    if (res.status === 403) throw new UserError('Jira did not let you create a work item here. Ask a project administrator for the Create work items permission.');
    const body = await res.json().catch(() => ({}));
    if (res.status === 400 && body?.errors?.labels && item.label && !dropped.has('labels')) {
      dropped.add('labels');
      continue;
    }
    if (res.status === 400 && body?.errors?.description && !item.requireDescription && !dropped.has('description')) {
      dropped.add('description');
      continue;
    }
    if (res.status === 400 && body?.errors?.duedate && item.dueDate && !dropped.has('duedate')) {
      dropped.add('duedate');
      continue;
    }
    throw new UserError(jiraMessage(body, `Jira did not create the work item (status ${res.status}).`));
  }
}

function jiraMessage(body, fallback) {
  const parts = [...(body?.errorMessages || []), ...Object.values(body?.errors || {})].filter(Boolean);
  return parts.length ? `Jira said: ${parts.join(' ')}` : fallback;
}
```

## src/resolvers/handlers.js

```js
// The app's backend logic, written against two small interfaces so it can be tested offline:
//   store: { get(key), set(key, value), delete(key) }  (Forge KVS in production)
//   jira:  { permissions(projectKey), getIssues(keys), (Jira REST as the signed in user)
//            findExampleIssues(projectKey), createWorkItems(projectKey, [{ summary, text, label?, dueDate? }]) }
import {
  CATEGORIES,
  MAX_COSTS,
  MAX_FUNDS,
  allocate,
  costOptions,
  diffPlans,
  examplePlan,
  EXAMPLE_ISSUES,
  EXAMPLE_LABEL,
  formatCents,
  friendlyDate,
  normalizePlan,
  repairOptions,
  resultDelta,
  verifyAllocation,
} from '../engine/index.js';
import { createHash, randomBytes } from 'node:crypto';
import { fingerprint } from '../engine/fingerprint.js';

import { UserError } from './errors.js';

export { UserError };
export const MAX_RECEIPTS = 10;
const MAX_FOLLOW_UPS = 50;

// One storage value per receipt, so a receipt can never push the others past the size limit of a
// single Forge storage value. The list under receiptsKey holds only the short summary of each.
const planKey = (projectId) => `plan:${projectId}`;
const receiptsKey = (projectId) => `receipts:${projectId}`;
const receiptKey = (projectId, id) => `receipt:${projectId}:${id}`;
const exampleKey = (projectId) => `example:${projectId}`;
const followUpsKey = (projectId) => `followups:${projectId}`;
const followUpClaimKey = (projectId, memoKey) => `fuclaim:${projectId}:${createHash('sha256').update(memoKey).digest('hex').slice(0, 24)}`;

function projectFrom(context) {
  const p = context?.extension?.project;
  if (!p?.id || !p?.key) throw new UserError('Open FundRoute from a Jira project.');
  return { id: String(p.id), key: String(p.key) };
}

async function requirePermission(jira, projectKey, permission, message) {
  const perms = await jira.permissions(projectKey);
  if (!perms.BROWSE_PROJECTS) throw new UserError('You do not have access to this project.');
  if (permission && !perms[permission]) throw new UserError(message);
  return perms;
}

function emptyPlan() {
  return { costs: [], funds: [] };
}

function summary(result) {
  return {
    status: result.status,
    demandCents: result.demandCents,
    availableCents: result.availableCents,
    allocatedCents: result.allocatedCents,
    shortfallCents: result.shortfallCents,
  };
}

// Checks every linked work item as the signed in user. If any is missing or in another
// project, the inputs are incomplete and no allocation is returned: silently dropping a
// cost could make a short plan look funded.
async function linkedIssues(jira, projectKey, plan) {
  const keys = [...new Set(plan.costs.map((c) => c.issueKey).filter(Boolean))];
  if (!keys.length) return { issues: {}, problems: [] };
  const found = await jira.getIssues(keys);
  const problems = [];
  for (const k of keys) {
    const i = found[k];
    if (!i) problems.push({ issueKey: k, text: `${k} cannot be found, or you do not have permission to see it.` });
    else if (i.projectKey !== projectKey) problems.push({ issueKey: k, text: `${k} belongs to project ${i.projectKey}, not ${projectKey}.` });
  }
  return { issues: found, problems };
}

// Costs whose planned date differs from the due date of the work item they are linked to.
// The planned date stays as typed; the page only points out the difference.
function dateNotes(plan, issues) {
  return plan.costs
    .filter((c) => c.issueKey && issues[c.issueKey]?.dueDate && issues[c.issueKey].dueDate !== c.date)
    .map((c) => ({ costId: c.id, issueKey: c.issueKey, plannedDate: c.date, dueDate: issues[c.issueKey].dueDate }));
}

async function compute(jira, projectKey, plan, latest) {
  const { plan: clean, errors } = normalizePlan(plan);
  if (errors.length) return { state: 'invalid', errors, plan: clean };
  const { issues, problems } = await linkedIssues(jira, projectKey, clean);
  if (problems.length) return { state: 'incomplete', problems, plan: clean, issues };
  if (!clean.costs.length || !clean.funds.length) {
    return { state: 'empty', plan: clean, issues, message: 'Add at least one cost line and one funding pot.' };
  }
  const result = allocate(clean);
  const verification = verifyAllocation(clean, result);
  if (!verification.ok) {
    return { state: 'unverified', plan: clean, issues, verification, message: 'The separate checker did not agree with this allocation, so nothing can be saved or turned into a follow-up. Please report this with the plan.' };
  }
  const fp = fingerprint(clean);
  const comparison = latest
    ? {
        receiptId: latest.id,
        savedAt: latest.savedAt,
        current: latest.fingerprint === fp,
        diff: diffPlans(latest.plan, clean),
        delta: resultDelta(latest.summary, summary(result)),
      }
    : null;
  return {
    state: 'ok',
    plan: clean,
    issues,
    fingerprint: fp,
    result,
    verification,
    repairs: repairOptions(clean, result),
    dateNotes: dateNotes(clean, issues),
    options: Object.fromEntries(clean.costs.map((c) => [c.id, costOptions(clean, result, c.id)])),
    comparison,
  };
}

const FOLLOW_UP_CLAIM_MS = 30000;

export function makeHandlers({ store, jira, now = () => new Date().toISOString(), newId = () => randomBytes(6).toString('hex') }) {
  // Shared lists use plain writes, so they are written, read back, and merged again if another request
  // replaced them in between. This catches many overlapping writes but is not atomic. The follow-up
  // claim does not use this: it uses the create-if-absent write (store.create).
  async function updateList(key, id, build) {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const current = (await store.get(key)) || [];
      await store.set(key, build(current.filter((r) => r.id !== id)));
      const after = (await store.get(key)) || [];
      if (after.some((r) => r.id === id)) return after;
    }
    throw new UserError('Another change was saving at the same moment. Try again.');
  }
  // Only return follow-up links for work items this person can open now.
  async function visibleFollowUps(projectId) {
    const memo = (await store.get(followUpsKey(projectId))) || {};
    const entries = Object.entries(memo);
    if (!entries.length) return {};
    const made = entries.filter(([, v]) => v.key);
    if (!made.length) return {};
    const live = await jira.getIssues([...new Set(made.map(([, v]) => v.key))]);
    return Object.fromEntries(made.filter(([, v]) => live[v.key]));
  }
  async function readPlan(projectId) {
    return (await store.get(planKey(projectId))) || emptyPlan();
  }
  async function readReceipts(projectId) {
    return (await store.get(receiptsKey(projectId))) || [];
  }
  async function readLatestReceipt(projectId) {
    const first = (await readReceipts(projectId))[0];
    return first ? (await store.get(receiptKey(projectId, first.id))) || undefined : undefined;
  }

  return {
    async getState({ context }) {
      const project = projectFrom(context);
      const perms = await requirePermission(jira, project.key);
      const plan = await readPlan(project.id);
      const receipts = await readReceipts(project.id);
      return {
        project,
        plan,
        categories: CATEGORIES,
        limits: { costs: MAX_COSTS, funds: MAX_FUNDS },
        canEditCosts: Boolean(perms.EDIT_ISSUES),
        canEditFunds: Boolean(perms.ADMINISTER_PROJECTS),
        canCreateItems: Boolean(perms.CREATE_ISSUES),
        planVersion: fingerprint(normalizePlan(plan).plan),
        receipts,
        followUps: await visibleFollowUps(project.id),
      };
    },

    // Saves the working plan. Changing funding rules needs project admin; changing cost lines
    // needs permission to edit work items.
    async savePlan({ payload, context }) {
      const project = projectFrom(context);
      const perms = await requirePermission(jira, project.key);
      const { plan, errors } = normalizePlan(payload?.plan);
      if (errors.length) throw new UserError('Fix the highlighted fields before saving.', errors);
      const before = await readPlan(project.id);
      const beforeVersion = fingerprint(normalizePlan(before).plan);
      if (!payload?.baseVersion || payload.baseVersion !== beforeVersion) {
        throw new UserError('Someone else changed this plan after you opened it. Reload the page to see their version, then make your change again.');
      }
      const d = diffPlans(normalizePlan(before).plan, plan);
      if (d.funds.length && !perms.ADMINISTER_PROJECTS) throw new UserError('Only a project administrator can change funding pots.');
      if (d.costs.length && !perms.EDIT_ISSUES) throw new UserError('You need permission to edit work items to change cost lines.');
      await store.set(planKey(project.id), plan);
      return { plan, changed: d.changed, planVersion: fingerprint(plan) };
    },

    // Runs the allocation on the plan sent from the page (a draft) without saving anything.
    async run({ payload, context }) {
      const project = projectFrom(context);
      await requirePermission(jira, project.key);
      const plan = payload?.plan || (await readPlan(project.id));
      return compute(jira, project.key, plan, await readLatestReceipt(project.id));
    },

    // Records a dated receipt of the saved plan and its result. It keeps no work item titles or other
    // text from Jira, only the plan, the allocation and the totals.
    async saveReceipt({ context, payload }) {
      const project = projectFrom(context);
      await requirePermission(jira, project.key, 'EDIT_ISSUES', 'You need permission to edit work items to save a receipt.');
      const out = await compute(jira, project.key, await readPlan(project.id), await readLatestReceipt(project.id));
      if (out.state !== 'ok') throw new UserError('The saved plan cannot be run yet. Fix the inputs first.', out.errors || out.problems);
      if (!payload?.reviewedVersion || payload.reviewedVersion !== out.fingerprint) {
        throw new UserError('A receipt records the saved plan, and the saved plan is not the one you just checked. Save your changes or reload the page, press Check plan, then save the receipt.');
      }
      const receipt = {
        id: `r${Date.parse(now())}-${newId()}`,
        savedAt: now(),
        savedBy: context.accountId || null,
        note: String(payload?.note ?? '').trim().slice(0, 200),
        fingerprint: out.fingerprint,
        plan: out.plan,
        summary: summary(out.result),
        allocations: out.result.allocations,
        verified: out.verification.ok,
      };
      if (fingerprint(normalizePlan(await readPlan(project.id)).plan) !== out.fingerprint) {
        throw new UserError('The saved plan changed while the receipt was being made, so no receipt was saved. Press Check plan, then save the receipt again.');
      }
      await store.set(receiptKey(project.id, receipt.id), receipt);
      const short = { id: receipt.id, savedAt: receipt.savedAt, savedBy: receipt.savedBy, fingerprint: receipt.fingerprint, summary: receipt.summary };
      const before = await readReceipts(project.id);
      const after = await updateList(receiptsKey(project.id), receipt.id, (rest) => [short, ...rest].slice(0, MAX_RECEIPTS));
      for (const old of before.filter((r) => !after.some((k) => k.id === r.id))) await store.delete(receiptKey(project.id, old.id));
      return { receipt: short };
    },

    // Creates labelled example work items (reusing the ones made earlier, which are remembered by key
    // because Jira's search can lag behind a create) and an example plan. Replacing a plan that already
    // has content needs payload.replace, which the page only sends after a second click.
    async loadExample({ context, payload }) {
      const project = projectFrom(context);
      const perms = await requirePermission(jira, project.key, 'ADMINISTER_PROJECTS', 'Only a project administrator can load the example.');
      if (!perms.CREATE_ISSUES) throw new UserError('You need permission to create work items in this project to load the example.');
      const current = await readPlan(project.id);
      if ((current.costs.length || current.funds.length) && !payload?.replace) {
        throw new UserError('Loading the example replaces the plan saved for this project. Confirm to continue. Saved receipts are kept.');
      }
      const remembered = (await store.get(exampleKey(project.id))) || {};
      const live = await jira.getIssues(Object.values(remembered));
      const keys = {};
      for (const [ref, key] of Object.entries(remembered)) {
        if (live[key] && live[key].projectKey === project.key) keys[ref] = key;
      }
      const missing = EXAMPLE_ISSUES.filter((it) => !keys[it.ref]);
      if (missing.length) {
        // The search only avoids duplicates, so a failure other than a sign in problem is not fatal.
        const found = await jira.findExampleIssues(project.key).catch((e) => {
          if (e?.status === 401) throw e;
          return [];
        });
        for (const it of missing) {
          const hit = found.find((e) => e.summary === it.summary);
          if (hit) keys[it.ref] = hit.key;
        }
      }
      const toCreate = EXAMPLE_ISSUES.filter((it) => !keys[it.ref]);
      if (toCreate.length) {
        const { keys: made, error } = await jira.createWorkItems(project.key, toCreate.map((it) => ({
          summary: it.summary,
          text: 'Made up example work item created by FundRoute. Safe to delete.',
          label: EXAMPLE_LABEL,
          dueDate: it.dueDate,
        })));
        toCreate.forEach((it, n) => { if (made[n]) keys[it.ref] = made[n]; });
        await store.set(exampleKey(project.id), keys);
        if (error) throw error;
      } else {
        await store.set(exampleKey(project.id), keys);
      }
      const { plan } = normalizePlan(examplePlan((ref) => keys[ref]));
      await store.set(planKey(project.id), plan);
      return { plan, created: toCreate.length, reused: EXAMPLE_ISSUES.length - toCreate.length };
    },

    // Turns one "what would close the gap" line into a Jira work item for whoever will ask the funder.
    // The text is written by the server from its own check of the plan, not typed on the page, and asking twice for the same
    // line on the same plan returns the work item already made.
    async createFollowUp({ context, payload }) {
      const project = projectFrom(context);
      await requirePermission(jira, project.key, 'CREATE_ISSUES', 'You need permission to create work items to make a follow-up.');
      const plan = payload?.plan || (await readPlan(project.id));
      const out = await compute(jira, project.key, plan, await readLatestReceipt(project.id));
      if (out.state !== 'ok') throw new UserError('The plan cannot be checked yet, so there is nothing to follow up.');
      const repair = out.repairs.find((r) => r.key === payload?.repairKey);
      if (!repair) throw new UserError('That suggestion no longer applies to this plan. Check the plan again.');
      const memoKey = `${repair.key}|${out.fingerprint}`;
      const memo = (await store.get(followUpsKey(project.id))) || {};
      const existing = memo[memoKey];
      if (existing?.key && (await jira.getIssues([existing.key]))[existing.key]) {
        return { key: existing.key, title: existing.title, reused: true };
      }
      // Claim this suggestion with Forge's create-if-absent write (store.create), so two requests at the
      // same moment cannot both go on to create a work item.
      const claim = newId();
      const mine = { claim, claimedAt: now() };
      const claimKey = followUpClaimKey(project.id, memoKey);
      if (!(await store.create(claimKey, mine))) {
        const cur = await store.get(claimKey);
        if (cur?.key && (await jira.getIssues([cur.key]))[cur.key]) return { key: cur.key, title: cur.title, reused: true };
        if (cur && !cur.key && Date.parse(now()) - Date.parse(cur.claimedAt) < FOLLOW_UP_CLAIM_MS) {
          throw new UserError('This follow-up is already being made. Wait a moment, then check the plan again to see its link.');
        }
        // An old claim whose request never finished, or a work item that has since been deleted.
        await store.set(claimKey, mine);
        if ((await store.get(claimKey))?.claim !== claim) {
          throw new UserError('This follow-up is already being made. Wait a moment, then check the plan again to see its link.');
        }
      }
      const text = [
        ...out.result.groups.map((g) => g.sentence),
        `Suggested change: ${repair.sentence}`,
        "FundRoute does not change the plan by itself. Get the funder's approval before the plan is edited.",
        `Made from a FundRoute check run on ${friendlyDate(now().slice(0, 10))}.`,
      ].join('\n');
      const created = await jira.createWorkItems(project.key, [{ summary: repair.title, text, requireDescription: true }]).catch((error) => ({ keys: [], error }));
      if (created.error) {
        if ((await store.get(claimKey))?.claim === claim) await store.delete(claimKey);
        throw created.error;
      }
      const key = created.keys[0];
      await store.set(claimKey, { claim, key, title: repair.title });
      const next = { ...((await store.get(followUpsKey(project.id))) || memo) };
      delete next[memoKey];
      next[memoKey] = { key, title: repair.title };
      const entries = Object.entries(next).slice(-MAX_FOLLOW_UPS);
      await store.set(followUpsKey(project.id), Object.fromEntries(entries));
      return { key, title: repair.title, reused: false };
    },

    // For the work item panel: the cost lines on this work item and how the latest receipt pays them.
    async issueView({ context }) {
      const project = projectFrom(context);
      await requirePermission(jira, project.key);
      const issueKey = context?.extension?.issue?.key;
      if (!issueKey) throw new UserError('Open this panel from a work item.');
      const plan = normalizePlan(await readPlan(project.id)).plan;
      const latest = await readLatestReceipt(project.id);
      const lines = plan.costs.filter((c) => c.issueKey === issueKey);
      const current = latest ? latest.fingerprint === fingerprint(plan) : false;
      const fundName = (id, from) => from.funds.find((f) => f.id === id)?.name || id;
      return {
        issueKey,
        lines: lines.map((c) => ({ id: c.id, label: c.label, category: c.category, date: friendlyDate(c.date), amount: formatCents(c.amountCents) })),
        receipt: latest
          ? {
              savedAt: latest.savedAt,
              current,
              status: latest.summary.status,
              lines: latest.plan.costs
                .filter((c) => c.issueKey === issueKey)
                .map((c) => {
                  const paid = latest.allocations.filter((a) => a.costId === c.id);
                  const covered = paid.reduce((s, a) => s + a.cents, 0);
                  return {
                    label: c.label,
                    amount: formatCents(c.amountCents),
                    short: c.amountCents - covered > 0 ? formatCents(c.amountCents - covered) : null,
                    paidBy: paid.map((a) => `${fundName(a.fundId, latest.plan)}: ${formatCents(a.cents)}`),
                  };
                }),
            }
          : null,
      };
    },
  };
}

// Wraps a handler so user mistakes come back as a message instead of a stack trace.
export function safe(fn) {
  return async (req) => {
    try {
      return { ok: true, data: await fn(req) };
    } catch (e) {
      if (e.userError) return { ok: false, error: e.message, details: e.details || null };
      // Let Forge handle a sign in problem itself instead of hiding it behind a generic message.
      if (e?.status === 401 || /NEEDS_AUTHENTICATION/.test(`${e?.name} ${e?.message}`)) throw e;
      console.error('FundRoute error', e?.message);
      return { ok: false, error: 'Something went wrong. Try again, and check the app logs if it keeps happening.' };
    }
  };
}
```

