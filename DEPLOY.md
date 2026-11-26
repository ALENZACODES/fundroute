# Deploying FundRoute

Everything below needs an Atlassian account, a free Atlassian Cloud Developer site, and an Atlassian API token for the Forge CLI. Nothing here needs a card. Stop if any step asks for one.

The app makes no paid calls. Forge has a free usage allowance; this app only runs when someone opens its page or panel, and stores at most one plan and 10 receipts per project.

## 1. Tools

```bash
node --version                 # 22.x (22.23.4 or later) or 24.x (24.22.1 or later)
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

## 3. Register the app

`manifest.yml` ships with a placeholder app id (`ari:cloud:ecosystem::app/00000000-0000-0000-0000-000000000000`). Registering creates the app in your developer console and should write the real id into `manifest.yml` (check with `git diff`).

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
2. Open the project. FundRoute appears in the project's navigation as **FundRoute (development)**.
3. As a project administrator, press **Load example**. Six work items labelled `fundroute-example` are created and the Result tab shows CAD 1,500.00 that cannot be covered.
4. On **Funding pots**, add **Contractors** to "Example equipment fund", press **Check plan**: every cost is now covered. Press **Save plan**, then **Save receipt**.
5. Open one of the example work items, select the **Apps** button in the work item view and choose **FundRoute funding**.
6. Try a cost line linked to a key that does not exist, for example `FR-999`, and press **Check plan**: the result says the inputs are incomplete and shows no allocation.

While developing, `forge tunnel` runs the backend from this machine and shows its logs.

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

Do not add licensing to the manifest and do not submit the app to the Marketplace before judging ends: apps with either cannot be shared by installation link.

## 7. Test the link as someone else

Open the installation link signed in as an administrator of a site where you are not an app contributor, install it on Jira, and repeat step 5. If that is not possible, at least install from the link on a second site and note that in the submission.

## Instructions for judges

1. Open the installation link, choose your site, and install on **Jira**. Approve the requested access.
2. Open any Jira project where you are a project administrator, then open **FundRoute** in the project's navigation.
3. Press **Load example**. It creates six work items labelled `fundroute-example` (safe to delete afterwards) and a made up plan.
4. The **Result** tab shows why CAD 1,500.00 cannot be covered even though costs and funding both total CAD 27,500.00, and what rule change would close the gap.
5. Edit any cost or funding pot and press **Check plan**. Save the plan and a receipt to see the comparison with the earlier receipt, and open a linked work item to see the **FundRoute funding** panel.

No other configuration is needed. The app has no settings page and connects to nothing outside Jira.

## Keep it running through judging

Judging runs from January 5 to February 3, 2027, with winners around February 15, 2027. Keep the production deployment, the sharing status and the installation link unchanged until then, and check usage in the developer console now and then.
