# Privacy

FundRoute runs inside your Jira Cloud site as an Atlassian Forge app.

- **What it stores:** the plan for each project (cost lines, funding pots and their rules) and up to 10 saved receipts. Each receipt keeps the inputs, the result, the time it was saved and the Atlassian account id of the person who saved it. The app also remembers the keys of the example work items and follow-up work items it made.
- **Where it is stored:** in Forge key value storage, which Atlassian hosts for the site where the app is installed.
- **What it does not do:** it sends nothing to servers outside Jira, has no analytics or tracking of its own, uses no Forge language models, and does not sell or share data.
- **Jira data:** it reads the work items a plan links to (key, summary, status, assignee name, project and due date), reads the project's work item types, searches for work items labelled fundroute-example when Load example is pressed, and creates work items as the signed in person, using that person's Jira permissions.
- **Removal:** after the app is uninstalled, Atlassian deletes FundRoute's Forge storage under its Forge data retention rules. Work items FundRoute created, such as the example and follow-up work items, stay in Jira until you delete them.

Questions: https://github.com/ALENZACODES/fundroute/issues
- **Who can see the plan:** everyone who can browse the project can see its funding plan, including cost labels and amounts linked to restricted work items. Do not type anything into a cost label that people with project access should not see.
