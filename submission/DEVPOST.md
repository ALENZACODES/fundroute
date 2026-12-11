# Devpost text: FundRoute

Required on the Codegeist 2026 form (deadline December 22, 2026, 12:00 PM Pacific, which is 3:00 PM in Toronto): a public YouTube video under five minutes, the installation link from the Forge "Start sharing your app" step, setup instructions for judges, a text description of features, how the project meets the technology requirement, and the category and any bonus prizes. Fill in by hand before submitting: the installation link, the public repository link (https://github.com/ALENZACODES/fundroute), the YouTube link, any tools disclosure field, the team member entry, and the category: **Apps for Business Teams** (finance is named in that category). No bonus prize applies: the app has no Rovo, MCP or Teamwork Graph module and is not on the Marketplace.

Do not paste this text until the app has been deployed and the "Things to check on the first real deploy" list in `DEPLOY.md` has been worked through. Two sentences below say what happens on a Jira site; read them again after the first real run and change anything that differs.

**Project title:** FundRoute

**Tagline (short):** Your grants add up. Their rules might not. FundRoute finds the money no allocation can cover, proves it in one sentence, and turns the fix into a Jira work item.

## Inspiration

A community program often runs on several pots of money at once: a city grant, an equipment fund, a foundation grant. Each pot comes with rules. One pays only for staff and supplies, another only for equipment, a third ends on May 31. The budget sheet can show CAD 27,500 of costs and CAD 27,500 of funding and look fine, while the money that is left is the wrong kind of money for the costs that are left. Found late, that can mean a cost paid from money that was not allowed to cover it, or restricted money left unspent when a grant closes. Finding that out by hand means trying combinations of pots and costs until something fits, and a first come, first served approach can miss an allocation that does exist.

The work itself is already planned in Jira. FundRoute answers the funding question inside the project where the work lives.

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

**How it compares.** On December 10, 2026 I searched the Atlassian Marketplace for Jira Cloud apps matching "grant", "restricted fund" and "budget". The "grant" and "restricted fund" results were about permissions and restricted fields. The top "budget" results, such as Budgety, Clerk Budgets and Financials for Jira, track planned and actual costs against budgets. In the first ten results of each search I did not find an app that checks whether several funding sources, each limited to certain cost categories and dates, can cover a plan together, or that explains a shortfall.

## How we built it

- **The engine.** A minimum cost maximum flow on a network of pots and costs, in integer cents, so the result is exact and is the largest amount any allocation could cover. Two tie break rules keep it predictable: the pot that closes first pays first, and when money is short the costs planned later are left uncovered first. When there is a shortfall, the groups of costs and pots still blocked after the flow give the proof: each group's need is more than everything its allowed pots hold, and the group gaps add up to the whole shortfall.
- **Forge.** Modules: `jira:projectPage` and `jira:issuePanel` (both UI Kit), and one resolver function. Storage: Forge key value storage, one plan per project and up to 10 receipts, each receipt as its own value. Jira calls are made as the signed in user (`asUser`): permissions, reading each linked work item, creating the example work items and creating a follow-up. Scopes: `storage:app`, `read:jira-work`, `write:jira-work`. No egress, no licensing, no calls outside Jira.
- **Connected context.** Costs are tied to real work items. A cost linked to a work item that is missing, in another project or not visible to the person stops the result with "inputs are incomplete" instead of leaving a cost out and making a short plan look funded. Statuses and links come from Jira. The project always comes from the Forge context on the server, never from the page.
- **Checked from two sides.** 100 automated tests, including 400 random small plans compared with a brute force answer worked out a different way (Hall's condition over every subset of costs), a checker that catches tampered results, handler tests against a fake Jira, and the page code of both UI Kit pages rendered against stand ins for the Forge libraries. The Forge CLI's own linter and bundlers pass.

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

FundRoute is a Forge app (`manifest.yml` in the repository) built during the submission period. It uses two Forge modules on Jira, `jira:projectPage` and `jira:issuePanel`, both in UI Kit, with one resolver function. It reads and writes Jira through the Jira Cloud REST API as the signed in user: it checks permissions, reads each linked work item's status and due date, and creates the example work items and the follow-up work items. Plans and receipts live in Forge key value storage. It runs entirely on Forge, with no outside servers and no paid services.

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
If you tried **Use due date** on the hall rental note, press **Discard changes**, then **Check plan**, before the next step.
6. On **Funding pots**, add **Contractors** to Example equipment fund and press **Check plan**. The plan is now fully funded, and the comparison shows CAD 1,500.00 more covered than the baseline receipt. Press **Save plan**, then **Save receipt**.
7. Open one of the example work items, click the app actions button (four small squares, named **View app actions**, just right of the work item title next to the **+** button), and choose **FundRoute funding** to see how that work item is paid. Forge panels do not open by themselves in the new Jira work item view.
8. Optional, two minutes, in a second new project (FundRoute keeps one plan per project, so do not add these to the example). Create two work items. Add two costs dated within 2027, Staff CAD 100 and Equipment CAD 100, one per work item. Add two pots with CAD 100 left, open January 1 to December 31, 2027: one Staff only, one Staff and Equipment. Check plan: fully funded, CAD 200.00. Untick Equipment on the second pot and check again: the totals still balance and CAD 100.00 cannot be covered.

You need these permissions in the project: browse, create work items, edit work items (to save a receipt) and project administration (to load the example). Use a project whose ordinary work item type accepts Summary and Description on its create screen and has no other required fields. Labels and Due date are optional: FundRoute retries without them if Jira rejects those fields. A new team-managed project where you are the administrator is the simplest way to get that. The app has no settings page and connects to nothing outside Jira.
