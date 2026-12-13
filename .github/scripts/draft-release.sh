#!/usr/bin/env bash
set -euo pipefail

builds=$(bunx eas-cli@28 build:list \
  --platform android \
  --build-profile production \
  --git-commit-hash "$GITHUB_SHA" \
  --status finished \
  --limit 1 \
  --json \
  --non-interactive)

apk_url=$(echo "$builds" | jq -r '.[0].artifacts.applicationArchiveUrl // empty')
version=$(echo "$builds" | jq -r '.[0].appVersion // empty')

if [ -z "$apk_url" ]; then
  echo "No new production APK for $GITHUB_SHA (OTA update or reused build). Nothing to release."
  exit 0
fi

tag="v$version"
if gh release view "$tag" >/dev/null 2>&1; then
  echo "::error::Release $tag already exists. Bump version in apps/mobile/app.json before releasing a new APK."
  exit 1
fi

apk="folio-$version.apk"
curl -fsSL "$apk_url" -o "$apk"

apk_sha256=$(sha256sum "$apk" | cut -d' ' -f1)
build_tools="$ANDROID_HOME/build-tools/$(ls "$ANDROID_HOME/build-tools" | sort -V | tail -1)"
cert_sha256=$("$build_tools/apksigner" verify --print-certs "$apk" | grep -m1 'SHA-256 digest' | sed 's/.*: //')

changelog=$(gh api "repos/$GITHUB_REPOSITORY/commits/$GITHUB_SHA/pulls" --jq '.[0].body // ""' \
  | awk '/^## Changelog/ {inside=1; next} /^## / {inside=0} inside')

{
  if [ -n "$changelog" ]; then
    echo "## What's new"
    echo "$changelog"
  else
    echo "## What's new"
    echo
    echo "_No changelog found in the release PR. Write it before publishing._"
  fi
  echo
  echo "## Install"
  echo
  echo "Download \`$apk\` on your Android phone and open it. Your browser may ask you to allow installing apps from unknown sources."
  echo
  echo "## Verify"
  echo
  echo "- APK SHA-256: \`$apk_sha256\`"
  echo "- Signing certificate SHA-256: \`$cert_sha256\`"
  echo
  echo "Check with \`sha256sum $apk\` and \`apksigner verify --print-certs $apk\`."
} > release-notes.md

gh release create "$tag" "$apk" \
  --draft \
  --target "$GITHUB_SHA" \
  --title "Folio $version" \
  --notes-file release-notes.md

echo "Draft release $tag created. Review and publish it on GitHub."
