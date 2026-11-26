# Silent captioned demo video: about 4 minutes 20 seconds

Needs the app deployed and installed on a Jira Cloud site (it cannot be filmed before that). Upload to YouTube as **public** (the Codegeist rules ask for a public video under 5 minutes), then paste the link into Devpost.

No voice, no face. Record at 1920 x 1080, browser zoom 110 percent. Captions are burned in or uploaded as `captions.srt` (below). Each stays on screen 4 to 6 seconds at least, in large text, no music. Use the made up example only. No real person, funder, charity or school name on screen; the example names are all made up.

Before recording:
- A clean Jira project on a free Jira Cloud developer site, with FundRoute installed from the installation link (not from `forge tunnel`), signed in as a project administrator.
- Load the example once on a spare project first so you know the Result headline and the hall rental due date note. For the take, use a fresh project with no saved plan. Before shot 2, press Load example (this can be just off the start of the shot, or shown in a one-second cut) so shot 2 opens already on the Result | # | Time | On screen | Caption |
|---|---|---|---|
| 1 | 0:00 to 0:10 | Title card, navy and dark red on white | FundRoute: a Jira app for programs paid from several restricted grants. All names and amounts are made up. |
| 2 | 0:10 to 0:30 | FundRoute open as a tab in a Jira project, already on Result after Load example. Hold the headline, then the "Why CAD 1,500.00 cannot be covered" box | The totals balance. CAD 1,500.00 still cannot be covered. |
| 3 | 0:30 to 0:45 | Costs tab, then Funding pots, one 15 second pass | Here is why: CAD 27,500 of costs and of funding, each pot limited to certain costs and dates. |
| 4 | 0:45 to 0:55 | The work item list, filtered by `fundroute-example` if the project accepted the label | Load example made 6 work items and this plan, labelled fundroute-example where the project allows labels. |
| 5 | 0:55 to 1:15 | "What would close the gap" list | Each line reruns the allocation with one rule relaxed. Nothing changes until the funder agrees. |
| 6 | 1:15 to 1:35 | Press Create follow-up work item on the first line. Open the new work item from the link | The fix becomes a Jira work item for whoever talks to the funder. |
| 7 | 1:35 to 1:50 | Allocation table. Click one work item link | Every cent, cost by cost, linked to its work item and status. |
| 8 | 1:50 to 2:05 | Pick "Cooking instructor fees" in the "Why can or cannot a pot pay for this cost?" box | For any cost: which pots can pay, and why not. |
| 9 | 2:05 to 2:20 | The hall rental due date note (due Jun 15, 2027, planned May 31, 2027). Press Use due date, then the new result | A due date already in Jira can be used as the planned date, on purpose. |
| 10 | 2:20 to 2:30 | Discard the due date change (Discard changes, then Check plan) so the rest of the take matches the original example. The checks list | Allocation follows every rule (6 of 6 checks passed). |
| 11 | 2:30 to 2:40 | Save receipt, then the Receipts tab | A receipt records the inputs, the result, who saved it and when. |
| 12 | 2:40 to 3:00 | On Funding pots, add Contractors to the equipment fund, Check plan, open the comparison | The funder agrees. Fully funded, CAD 1,500 more than the last receipt. |
| 13 | 3:00 to 3:13 | Save plan, Save receipt, open a work item, then Apps, then FundRoute funding | On each work item: how it is paid, and whether the plan has changed since. |
| 14 | 3:13 to 3:27 | Type FR-999 into a cost line, Check plan | A missing work item stops the result instead of quietly hiding a cost. |
| 15 | 3:27 to 3:40 | End card | For program and finance leads who plan in Jira. Limits: CAD, 20 costs, 5 pots, rules typed in by you. Install link in the description. |

Notes for the take:
- Shot 2 needs the example already loaded so the payoff is on screen in the first 30 seconds. If you show Load example, keep it to a one-second cut before the Result headline.
- Shot 6 uses the follow-up button, so it must have been seen working on a real site first. If it does not work there, drop shot 6 and its caption, and take 15 seconds off the end card instead of padding.
- Shot 9 uses Use due date on the hall rental note. If the due date was dropped by the project's create screen, drop shot 9 and go on to the checks list.
- Shot 12 matches the numbers in the README: after the change the plan is fully funded and CAD 1,500.00 more is covered than the last receipt.
- Do not say or caption that the app passed any marketplace review, that anyone has used it, or that it has been tested on more than the sites you really tried.

## captions.srt

```
1
00:00:00,000 --> 00:00:10,000
FundRoute: a Jira app for programs paid from several restricted grants.
All names and amounts are made up.

2
00:00:10,000 --> 00:00:30,000
The totals balance. CAD 1,500.00 still cannot be covered.

3
00:00:30,000 --> 00:00:45,000
Here is why: CAD 27,500 of costs and of funding, each pot limited to certain costs and dates.

4
00:00:45,000 --> 00:00:55,000
Load example made 6 work items and this plan, labelled fundroute-example where the project allows labels.

5
00:00:55,000 --> 00:01:15,000
Each line reruns the allocation with one rule relaxed.
Nothing changes until the funder agrees.

6
00:01:15,000 --> 00:01:35,000
The fix becomes a Jira work item for whoever talks to the funder.

7
00:01:35,000 --> 00:01:50,000
Every cent, cost by cost, linked to its work item and status.

8
00:01:50,000 --> 00:02:05,000
For any cost: which pots can pay, and why not.

9
00:02:05,000 --> 00:02:20,000
A due date already in Jira can be used as the planned date, on purpose.

10
00:02:20,000 --> 00:02:30,000
Allocation follows every rule (6 of 6 checks passed).

11
00:02:30,000 --> 00:02:40,000
A receipt records the inputs, the result, who saved it and when.

12
00:02:40,000 --> 00:03:00,000
The funder agrees. Fully funded, CAD 1,500 more than the last receipt.

13
00:03:00,000 --> 00:03:13,000
On each work item: how it is paid, and whether the plan has changed since.

14
00:03:13,000 --> 00:03:27,000
A missing work item stops the result instead of quietly hiding a cost.

15
00:03:27,000 --> 00:03:40,000
For program and finance leads who plan in Jira.
Limits: CAD, 20 costs, 5 pots, rules typed in by you.
Install link in the description.
```
