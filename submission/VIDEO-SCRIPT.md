# Silent captioned demo video: about 4 minutes 25 seconds

Needs the app deployed and installed on a Jira Cloud site (it cannot be filmed before that). Upload to YouTube as **public** (the Codegeist rules ask for a public video under 5 minutes), then paste the link into Devpost.

No voice, no face. Record at 1920 x 1080, browser zoom 110 percent. Captions are burned in or uploaded as `captions.srt` (below). Each stays on screen 4 to 6 seconds at least, in large text, no music. Use the made up example only. No real person, funder, charity or school name on screen; the example names are all made up.

Before recording:
- A clean Jira project on a free Jira Cloud developer site, with FundRoute installed from the installation link (not from `forge tunnel`), signed in as a project administrator.
- No `fundroute-example` work items yet, and no saved plan, so the page opens on its empty state.
- Browser with no bookmarks bar, one tab, and the account name or email out of view if it shows.
- Practice the take once on a spare project: Load example creates work items, so use a fresh project for the final take.

| # | Time | On screen | Caption |
|---|---|---|---|
| 1 | 0:00 to 0:12 | Title card, navy and dark red on white | FundRoute: a Jira app for programs paid from several restricted grants. All names and amounts are made up. |
| 2 | 0:12 to 0:30 | The Jira project, open the FundRoute tab (show More if it is there). The empty state shows | Built on Atlassian Forge. It opens as a tab in a Jira project. |
| 3 | 0:30 to 0:50 | Press Load example. Then flash the work item list filtered by `fundroute-example` | Load example makes 6 work items and a plan for an imaginary community kitchen. |
| 4 | 0:50 to 1:05 | Costs tab | Costs: CAD 27,500, each linked to the work item it pays for. |
| 5 | 1:05 to 1:20 | Funding pots tab | 3 pots: CAD 27,500, each limited to certain costs and dates. |
| 6 | 1:20 to 1:35 | Result tab: the headline | The totals balance. CAD 1,500.00 still cannot be covered. |
| 7 | 1:35 to 1:55 | The "Why CAD 1,500.00 cannot be covered" box and the idle pot sentence under it | Four costs need CAD 19,500. The only pots allowed to pay for them hold CAD 18,000. The equipment fund has CAD 1,500 left but cannot pay for any of them. |
| 8 | 1:55 to 2:15 | "What would close the gap" list | Each line reruns the allocation with one rule relaxed. Nothing changes until the funder agrees. |
| 9 | 2:15 to 2:35 | Press Create follow-up work item on the first line. Open the new work item from the link | The fix becomes a Jira work item for whoever talks to the funder. |
| 10 | 2:35 to 2:50 | Allocation table. Click one work item link | Every cent, cost by cost, linked to its work item and status. |
| 11 | 2:50 to 3:05 | Pick "Cooking instructor fees" in the "Why can or cannot a pot pay for this cost?" box | For any cost: which pots can pay, and why not. |
| 12 | 3:05 to 3:15 | The checks list | A separate checker re-adds the cents: 6 of 6 passed. |
| 13 | 3:15 to 3:25 | Save receipt, then the Receipts tab | A receipt records the inputs, the result, who saved it and when. |
| 14 | 3:25 to 3:45 | On Funding pots, add Contractors to the equipment fund, Check plan, open the comparison | The funder agrees. Fully funded, CAD 1,500 more than the last receipt. |
| 15 | 3:45 to 3:58 | Save plan, Save receipt, open a work item, then Apps, then FundRoute funding | On each work item: how it is paid, and whether the plan has changed since. |
| 16 | 3:58 to 4:12 | Type FR-999 into a cost line, Check plan | A missing work item stops the result instead of quietly hiding a cost. |
| 17 | 4:12 to 4:25 | End card | For program and finance leads who plan in Jira. Limits: CAD, 20 costs, 5 pots, rules typed in by you. Install link in the description. |

Notes for the take:
- Shot 9 uses the follow-up button, so it must have been seen working on a real site first. If it does not work there, drop shot 9 and its caption, and take 15 seconds off the end card instead of padding.
- Shot 14 matches the numbers in the README: after the change the plan is fully funded and CAD 1,500.00 more is covered than the last receipt.
- Do not say or caption that the app passed any marketplace review, that anyone has used it, or that it has been tested on more than the sites you really tried.

## captions.srt

```
1
00:00:00,000 --> 00:00:12,000
FundRoute: a Jira app for programs paid from several restricted grants.
All names and amounts are made up.

2
00:00:12,000 --> 00:00:30,000
Built on Atlassian Forge. It opens as a tab in a Jira project.

3
00:00:30,000 --> 00:00:50,000
Load example makes 6 work items and a plan for an imaginary community kitchen.

4
00:00:50,000 --> 00:01:05,000
Costs: CAD 27,500, each linked to the work item it pays for.

5
00:01:05,000 --> 00:01:20,000
3 pots: CAD 27,500, each limited to certain costs and dates.

6
00:01:20,000 --> 00:01:35,000
The totals balance. CAD 1,500.00 still cannot be covered.

7
00:01:35,000 --> 00:01:55,000
Four costs need CAD 19,500. The only pots allowed to pay for them hold CAD 18,000.
The equipment fund has CAD 1,500 left but cannot pay for any of them.

8
00:01:55,000 --> 00:02:15,000
Each line reruns the allocation with one rule relaxed.
Nothing changes until the funder agrees.

9
00:02:15,000 --> 00:02:35,000
The fix becomes a Jira work item for whoever talks to the funder.

10
00:02:35,000 --> 00:02:50,000
Every cent, cost by cost, linked to its work item and status.

11
00:02:50,000 --> 00:03:05,000
For any cost: which pots can pay, and why not.

12
00:03:05,000 --> 00:03:15,000
A separate checker re-adds the cents: 6 of 6 passed.

13
00:03:15,000 --> 00:03:25,000
A receipt records the inputs, the result, who saved it and when.

14
00:03:25,000 --> 00:03:45,000
The funder agrees. Fully funded, CAD 1,500 more than the last receipt.

15
00:03:45,000 --> 00:03:58,000
On each work item: how it is paid, and whether the plan has changed since.

16
00:03:58,000 --> 00:04:12,000
A missing work item stops the result instead of quietly hiding a cost.

17
00:04:12,000 --> 00:04:25,000
For program and finance leads who plan in Jira.
Limits: CAD, 20 costs, 5 pots, rules typed in by you.
Install link in the description.
```
