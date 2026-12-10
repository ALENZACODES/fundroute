# Demo video: 2 minutes 36 seconds, recorded from the production app, with voiceover and captions

Codegeist rules: under five minutes (judges need not watch past five), must show the app working on Jira, uploaded to YouTube as **public**, link pasted into Devpost, and no third party music or copyrighted material. This script runs about 3:40, which leaves room for a slow take.

Needs the app deployed and installed on a Jira Cloud site from the installation link (not `forge tunnel`). It cannot be filmed before that.

Record at 1920 x 1080, browser zoom 110 percent, no face, no music. Voiceover is calm and plain, about 140 words a minute; each line below fits its shot. Captions repeat the key point of each shot in large text (burn them in or upload `captions.srt` below). Title and end cards: navy #011F5B and red #990000 on white. Use the made up example only. No real person, funder, charity or school name on screen.

Before recording:
- A clean Jira project on the free Jira Cloud developer site, with FundRoute installed from the installation link, signed in as a project administrator.
- Load the example once on a spare project first so you know the Result headline and the hall rental due date note. For the take, use a fresh project with no saved plan, and press Load example just before shot 2 (or show it in a one second cut) so shot 2 opens already on Result.

## Final recording

The recorded video runs 2:36 and follows the plan below, with these differences: it skips the work item list filter (shot 4), the "why can or cannot a pot pay" box (shot 8), the funded comparison after adding Contractors (shot 12) and the missing work item guard (shot 14), and it opens the work item panel through the app actions button. Start times in the recording: title 0:00, result 0:10, inputs 0:25, what would close the gap 0:36, follow-up 0:49, allocation 0:59, use due date 1:07, checks 1:27, receipt 2:02, work item panel 2:09, end card 2:27. `captions.srt` matches the recording.

## Shot list (the plan)

| # | Time | On screen | Voiceover | Caption |
|---|---|---|---|---|
| 1 | 0:00 to 0:10 | Title card | Many programs run on several grants, each with its own rules. FundRoute checks, inside Jira, whether those rules still let you pay for the plan. | FundRoute: a Jira app for programs paid from several restricted grants. All names and amounts are made up. |
| 2 | 0:10 to 0:30 | FundRoute open as a tab in a Jira project, already on Result after Load example. Hold the headline, then the "Why CAD 1,500.00 cannot be covered" box | Here the costs and the funding both come to twenty seven thousand five hundred dollars. The totals balance, yet fifteen hundred dollars still cannot be paid. FundRoute says which costs are stuck, which pots may pay for them, and why the money falls short. | The totals balance. CAD 1,500.00 still cannot be covered. |
| 3 | 0:30 to 0:45 | Costs tab, then Funding pots, one 15 second pass | Each cost line is tied to a Jira work item, with a category, a date and an amount. Each pot says how much is left, what it may pay for, and between which dates. | Here is why: CAD 27,500 of costs and of funding, each pot limited to certain costs and dates. |
| 4 | 0:45 to 0:55 | The work item list, filtered by `fundroute-example` if the project accepted the label | Load example made six work items in this project, so every cost points at real Jira work. | Load example made 6 work items and this plan, labelled fundroute-example where the project allows labels. |
| 5 | 0:55 to 1:15 | "What would close the gap" list | Next, FundRoute reruns the allocation with one rule relaxed at a time and lists changes that would reduce or close the gap, with the exact amount each one covers. Suggestions never change the plan by themselves; get the funder's approval before editing a rule. | Each line reruns the allocation with one rule relaxed. Suggestions never change the plan by themselves; get the funder's approval before editing a rule. |
| 6 | 1:15 to 1:35 | Press Create follow-up work item on the first line. Open the new work item from the link | One click turns a suggestion into a Jira work item. Its description holds the reason and the change to ask for, so whoever talks to the funder has it in writing. | The proposed funding change becomes a Jira follow-up work item. |
| 7 | 1:35 to 1:50 | Allocation table. Click one work item link | The allocation shows every cent, cost by cost, with a link to each work item and its current status. | Every cent, cost by cost, linked to its work item and status. |
| 8 | 1:50 to 2:05 | Pick "Cooking instructor fees" in the "Why can or cannot a pot pay for this cost?" box | For any cost you can ask which pots are allowed to pay for it, and get the reason for each one that is not. | For any cost: which pots can pay, and why not. |
| 9 | 2:05 to 2:20 | The hall rental due date note (due Jun 15, 2027, planned May 31, 2027). Press Use due date, then the new result | Jira says the hall rental is due on June fifteenth, but the plan says May thirty first. Use due date copies the Jira date in and runs the check again. | A due date already in Jira can be used as the planned date, on purpose. |
| 10 | 2:20 to 2:30 | Discard the due date change (Discard changes, then Check plan). The checks list | A separate checker rereads every rule and adds up the cents on its own. All six checks pass. | All 6 implemented checks pass for this result. |
| 11 | 2:30 to 2:40 | Save receipt, then the Receipts tab | Save a receipt to record the inputs, the result, who saved it and when. | A receipt records the inputs, the result, who saved it and when. |
| 12 | 2:40 to 3:00 | On Funding pots, add Contractors to the equipment fund, Check plan, open the comparison | Say the funder agrees to let the equipment fund pay for contractors. Check again, and the plan is fully funded. The comparison shows fifteen hundred dollars more covered than the last receipt. | The funder agrees. Fully funded, CAD 1,500 more than the last receipt. |
| 13 | 3:00 to 3:13 | Save plan, Save receipt, open a work item, click the app actions button (four squares, right of the work item title), then FundRoute funding, so the panel appears | On each work item, a panel shows how it is paid and whether the plan has changed since the last receipt. | On each work item: how it is paid, and whether the plan has changed since. |
| 14 | 3:13 to 3:27 | Type a work item key that is confirmed not to exist in the filmed project into a cost line, Check plan | If a cost points at a work item that does not exist, the check stops instead of quietly leaving the cost out. | A missing work item stops the result instead of quietly hiding a cost. |
| 15 | 3:27 to 3:40 | End card | FundRoute is for program and finance leads who plan their work in Jira. The install link is in the description. | For program and finance leads who plan in Jira. Limits: CAD, 20 costs, 5 pots, rules typed in by you. Install link in the description. |

Notes for the take:
- Shot 2 needs the example already loaded so the payoff is on screen in the first 30 seconds. If you show Load example, keep it to a one-second cut before the Result headline.
- Shot 6 uses the follow-up button. Check it on the production app before recording. If it fails, fix and retest it. If the feature is ever removed from the entry, remove its claims from the submission and README and regenerate the shot timings and captions.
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
Suggestions never change the plan by themselves; get the funder's approval before editing a rule.

6
00:01:15,000 --> 00:01:35,000
The proposed funding change becomes a Jira follow-up work item.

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
All 6 implemented checks pass for this result.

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
