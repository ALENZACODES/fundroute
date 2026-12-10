#!/usr/bin/env bash
# Register, deploy and install FundRoute with the Forge CLI, without prompts.
# Needs FORGE_EMAIL and FORGE_API_TOKEN in the environment, or a file passed as
# the first argument that sets them (KEY=value lines). The token is never printed.
# Optional: FORGE_SITE (default johnkhan-dev.atlassian.net), FORGE_DEV_SPACE_ID.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ "${1:-}" != "" ]; then
  set -a; . "$1"; set +a
fi
: "${FORGE_EMAIL:?set FORGE_EMAIL}"
: "${FORGE_API_TOKEN:?set FORGE_API_TOKEN}"
export FORGE_EMAIL FORGE_API_TOKEN
SITE="${FORGE_SITE:-johnkhan-dev.atlassian.net}"

forge settings set usage-analytics false >/dev/null 2>&1 || true
forge whoami

if grep -q 'app/00000000-0000-0000-0000-000000000000' manifest.yml; then
  if [ -n "${FORGE_DEV_SPACE_ID:-}" ]; then
    forge register fundroute --accept-terms --non-interactive -s "$FORGE_DEV_SPACE_ID"
  else
    forge developer-spaces list || true
    forge register fundroute --accept-terms --non-interactive
  fi
  git diff --stat manifest.yml
fi

npm test
npm run lint:forge
forge lint
forge deploy --non-interactive -e development
forge install --non-interactive --confirm-scopes -e development -s "$SITE" -p Jira \
  || forge install --non-interactive --confirm-scopes --upgrade -e development -s "$SITE" -p Jira
forge deploy --non-interactive -e production
forge install --non-interactive --confirm-scopes -e production -s "$SITE" -p Jira \
  || forge install --non-interactive --confirm-scopes --upgrade -e production -s "$SITE" -p Jira
forge install list
echo "Done. Next: developer console > FundRoute > Distribution > Sharing, then copy the installation link."
