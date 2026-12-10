# Privacy

FundRoute runs inside your Jira Cloud site as an Atlassian Forge app.

- **What it stores:** the plan for each project (cost lines, funding pots and their rules) and up to 10 saved receipts. Each receipt keeps the inputs, the result, the time it was saved and the Atlassian account id of the person who saved it. The app also remembers the keys of the example work items and follow-up work items it made.
- **Where it is stored:** in Forge key value storage, which Atlassian hosts for the site where the app is installed.
- **What it does not do:** it sends nothing to servers outside Jira, has no analytics or tracking of its own, uses no Forge language models, and does not sell or share data.
- **Jira data:** it reads work items in the current project (key, summary, status and due date) and creates work items as the signed in person, using that person's Jira permissions.
- **Removal:** uninstalling the app from the site removes the data it stored.

Questions: https://github.com/ALENZACODES/fundroute/issues
