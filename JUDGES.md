# FundRoute: notes for judges

FundRoute is a Forge app for Jira. It checks whether a project's funding pots can pay for its planned costs within each pot's rules (which categories it may pay for, and between which dates), explains any shortfall, and turns a suggested change into a Jira follow-up work item.

Criteria are quoted from the [Codegeist 2026 rules](https://codegeist2026.devpost.com/rules). Stage One is pass or fail: the project "reasonably fits the theme and reasonably applies the required APIs/SDKs". Stage Two uses five equally weighted criteria, listed below. Evidence below comes from this repository and from runs on Jira Cloud sites.

## Stage One fit

- Built on Atlassian Forge with two Jira modules, `jira:projectPage` and `jira:issuePanel`, declared in [manifest.yml](manifest.yml).
- Reads and writes Jira as the signed in user (`asUser`) in [src/resolvers/jira.js](src/resolvers/jira.js), and stores plans and receipts in Forge key value storage ([src/resolvers/index.js](src/resolvers/index.js)).
- Category: Apps for Business Teams (finance).

## Technological Implementation

"Does the app feel like a genuine, working, non-trivial implementation when tested, not just a shallow wrapper or a single hardcoded demo path?"

- The answer is exact. A minimum cost flow in whole cents finds the most any allocation could cover ([src/engine/flow.js](src/engine/flow.js), [src/engine/allocate.js](src/engine/allocate.js)).
- It checks itself. A separate checker, written without the solver, adds up the cents again, and a failed check blocks saving and follow-ups ([src/engine/verify.js](src/engine/verify.js)).
- It is not one scripted path. 119 of 119 tests pass, including 400 random plans compared with a brute force answer ([test/allocate.test.js](test/allocate.test.js)), and the README's second plan gives two different results.
- Guards on saved data: a receipt needs the version of the result that was checked, a plan save is refused if the plan changed after it was opened, and follow-ups use Forge's create-if-absent write. The README states the limits of these guards.
- It runs in production on two Jira Cloud sites. On the second site (December 11, 2026), Load example, the CAD 1,500.00 uncovered result, a follow-up work item, a saved receipt and the work item panel all passed. The same Atlassian account did that install, so an install by another account, other project types and issue level security remain untested.

## Design

"Does the project deliver a complete, coherent product experience, not just a technical proof of concept?"

- One complete loop inside Jira: enter costs and pots, check the plan, read the reason, create a follow-up, save a receipt, compare later results, and see the funding on each work item ([src/frontend/index.jsx](src/frontend/index.jsx), [src/frontend/panel.jsx](src/frontend/panel.jsx), [docs/screens](docs/screens), with two shots from the second site).
- Results are sentences, not only totals. Each shortfall names the stuck costs, the pots allowed to pay them and the gap.
- It refuses to guess. Incomplete inputs stop the result, suggestions never edit the plan, and loading the example over an existing plan takes a second click ([src/resolvers/handlers.js](src/resolvers/handlers.js)).
- One click to a working state: Load example creates six work items and a plan. Known limits are listed in the README.

## Potential Impact

"Does the project make a credible, specific case for solving a real problem for a real audience, and does the solution actually address that problem based on what's demonstrated?"

- A named audience and a named failure: program and finance leads who plan grant funded work in Jira, where totals can balance while the rules on each pot leave costs uncovered.
- The demo shows the problem and the cure. CAD 27,500.00 of costs against CAD 27,500.00 of funding leaves CAD 1,500.00 uncovered, and letting one pot also pay for Contractors covers everything ([docs/screens](docs/screens), with two shots from the second site).
- Restricted funds are defined by the Canada Revenue Agency as funds "tied to a specific use and not available for the general purposes of the organization" ([CRA glossary](https://www.canada.ca/en/revenue-agency/services/charities-giving/charities/charities-giving-glossary.html)).
- The result becomes work: a follow-up work item carries the proof sentence and the change to ask the funder for.
- No feedback from users is claimed. The project has not been shown to program coordinators or finance leads yet.

## Innovation/Idea

"How creative and novel is the concept and does the project differ from existing concepts?"

- It asks a different question from budget trackers: can several restricted pots, each with category and date rules, cover this plan together?
- It proves a "no". One sentence shows why no allocation can cover more, then single rule changes are listed with the exact amount each would cover ([src/engine/repairs.js](src/engine/repairs.js)).
- The difference is documented with dates and its limits in [docs/marketplace-review.md](docs/marketplace-review.md), which also compares FundRoute in general terms with fund accounting software, grant management software and a spreadsheet with a solver.

## Presentation

"Does the video clearly demonstrate the project working end-to-end? Does the pitch communicate what problem is solved, who it's for, and why it matters? Is the overall presentation easy to follow?"

- Demo video: https://youtu.be/Rat0rx2vMKE (1:54). It is a recording of the real app on a Jira Cloud site, with voiceover and captions.
- The pitch can be read without sound: [submission/VIDEO-SCRIPT.md](submission/VIDEO-SCRIPT.md), [submission/captions.srt](submission/captions.srt).
- A judge can repeat what the video shows. The installation link, the instructions in [submission/DEVPOST.md](submission/DEVPOST.md) and Load example give the same CAD 1,500.00 gap.
- Privacy notes: [PRIVACY.md](PRIVACY.md).

## Single best reason it should win

FundRoute proves its answer, and a judge can check the proof. A budget that balances at CAD 27,500.00 hides CAD 1,500.00 that no allocation can pay. The app finds it, gives the reason in one sentence, has an independent checker confirm the cents, and turns the remedy into a Jira work item. One click reproduces all of it.
