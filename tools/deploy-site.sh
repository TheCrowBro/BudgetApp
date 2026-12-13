#!/usr/bin/env bash
# Publishes budgie.crowmade.app from committed and pushed work only, so what is live can always be fetched again.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -z "$(git status --porcelain)" ] || { echo "Commit your changes first."; exit 1; }
git fetch -q origin main && [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] || { echo "Push to main first (HEAD must equal origin/main)."; exit 1; }
node tools/stage-site.mjs
cd cloudflare && npx --yes wrangler@4 deploy
