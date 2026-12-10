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
4. Under **What would close the gap**, press **Create follow-up work item** on the first line, while the shortfall is still showing (press **Save receipt** first so there is a baseline). A work item titled "Ask Example equipment fund to also pay for Contractors costs (covers CAD 1,500.00)" should be created and its key shown as a link. Press it again after reloading: it should say the follow-up already exists.
5. On **Funding pots**, add **Contractors** to "Example equipment fund", press **Check plan**: every cost is now covered. Press **Save plan**, then **Save receipt**.
6. Open one of the example work items, click the app actions button (four small squares, named **View app actions**, just right of the work item title next to the **+** button), and choose **FundRoute funding**. The panel does not show until then; this is how Forge work item panels work in the new Jira view.
7. Try a cost line linked to a key that does not exist, for example a key in your project that does not exist, such as `KAN-999`, and press **Check plan**: the result says the inputs are incomplete and shows no allocation.

While developing, `forge tunnel` runs the backend from this machine and shows its logs.

## Things to check on the first real deploy

Status on December 10, 2026: the app is deployed and installed on one developer Jira site, and the project page, the Result tab, the Load example button and the FundRoute funding panel were checked there by hand. Items 3 and 4 below (other project types, issue level security), a second-account install, and the follow-up and receipt flows on a second site are not yet checked. The automated tests use stand ins and a fake Jira, so treat everything not listed as checked as unverified. Fix what differs and note it in the submission.

1. **Where the page appears.** Tab or under **More**, and what the site calls projects and work items (some Marketplace listings say "Spaces" and "Work items"). Match the wording in the page if needed.
2. **UI Kit behaviour.** The installed type definitions list every prop the pages pass, and `Tabs` is controlled through `selected` and `onChange`. What is not known is how it renders: check that Check plan jumps to the Result tab, that each label focuses its field, that `Box` with both a background colour and `xcss` looks right, that element cells in the tables render, and that the six fields in a cost row do not look cramped on a narrow screen.
3. **Creating work items.** The example creates work items with a label and a due date on the hall rental, and retries without the label or the due date if the project's create screen has no such field. A project with other required fields will refuse; the page then shows Jira's own message. Try it on both a team managed and a company managed project.
4. **Issue level security.** A person who can browse the project but not one linked work item sees "inputs are incomplete". Confirm that is what happens.
5. **Runtime.** `nodejs24.x` with `architecture: arm64` passed the offline manifest check. Confirm both at `forge deploy` and with the online `forge lint`.
6. **Search lag.** The example remembers its work item keys, so a quick second load should not duplicate them. Try Load example, then Reload example straight away.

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

Use the same steps as the "Instructions for judges" section in `submission/DEVPOST.md`. In short:

1. Open the installation link, choose your site, and install on **Jira**. Approve the requested access.
2. Open a Jira project where you are a project administrator, then open **FundRoute** in the project's navigation. It may be under **More**.
3. Press **Load example**. It creates six work items, labelled `fundroute-example` where the project allows labels (safe to delete afterwards), and a made up plan. The Result tab opens with the check already run and shows why CAD 1,500.00 cannot be covered even though costs and funding both total CAD 27,500.00.
4. While the shortfall is still showing, press **Save receipt**. This is the baseline for the comparison later.
5. Under **What would close the gap**, press **Create follow-up work item** on the first line, then open the new work item from the link. Return to FundRoute.
6. On **Funding pots**, add **Contractors** to Example equipment fund and press **Check plan**. The plan is now fully funded, and the comparison shows CAD 1,500.00 more covered than the baseline receipt. Press **Save plan**, then **Save receipt**.
7. Open one of the example work items, click the app actions button (four small squares, named **View app actions**, just right of the work item title next to the **+** button), and choose **FundRoute funding** to see how that work item is paid. Forge panels do not open by themselves in the new Jira work item view.

You need these permissions in the project: browse, create work items, edit work items (to save a receipt) and project administration (to load the example), Use a project whose ordinary work item type accepts Summary and Description on its create screen and has no other required fields. Labels and Due date are optional: FundRoute retries without them if Jira rejects those fields. A new team-managed project where you are the administrator is the simplest way to get that. The app has no settings page and connects to nothing outside Jira.

## Keep it running through judging

Judging runs from January 5 to February 3, 2027, with winners around February 15, 2027. Keep the production deployment, the sharing status and the installation link unchanged until then, and check usage in the developer console now and then.
