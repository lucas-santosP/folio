#!/usr/bin/env bash
set -euo pipefail

if [ "$EVENT_NAME" = "workflow_dispatch" ] || [ -z "${BEFORE:-}" ] || [ "$BEFORE" = "0000000000000000000000000000000000000000" ] || ! git cat-file -e "$BEFORE^{commit}" 2>/dev/null; then
  echo "web=true" >> "$GITHUB_OUTPUT"
  echo "app=true" >> "$GITHUB_OUTPUT"
  echo "Deploying everything (manual run or no previous commit)."
  exit 0
fi

changed=$(git diff --name-only "$BEFORE" "$AFTER")
echo "Changed files:"
echo "$changed"

web=false
app=false
if echo "$changed" | grep -qE '^(apps/web/|packages/shared/|\.github/workflows/deploy\.yml$|bun\.lock$)'; then
  web=true
fi
if echo "$changed" | grep -E '^(apps/mobile/|packages/shared/|\.github/workflows/deploy\.yml$|bun\.lock$)' | grep -qvE '^apps/mobile/\.maestro/'; then
  app=true
fi

echo "web=$web" >> "$GITHUB_OUTPUT"
echo "app=$app" >> "$GITHUB_OUTPUT"
echo "web=$web app=$app"
