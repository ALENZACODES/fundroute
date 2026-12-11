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

## Other kinds of tool a finance team may already use

These are general comparisons by kind of tool, not a review of particular products.

- **Fund accounting software** is generally used to keep the books by fund and to record spending after it happens. FundRoute works earlier, on the plan: it checks whether the planned costs can be covered within each pot's rules, inside the Jira project where the work is planned.
- **Grant management software** is generally used to manage applications, awards and reporting to funders. FundRoute does not manage grants. It answers one planning question: which planned costs the restricted pots on hand can pay for, and why not.
- **A spreadsheet with a solver** can find an allocation if someone builds the model and the rules by hand. FundRoute does the same kind of calculation inside Jira, ties costs to work items, explains a shortfall in plain sentences, and turns a suggested change into a Jira follow-up work item.
