#!/usr/bin/env bash
# Copies the files the website serves into cloudflare/site (and nothing else: no README, desktop code or tests).
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf cloudflare/site && mkdir -p cloudflare/site
cp index.html manifest.json sw.js icon.svg icon-192.png icon-512.png icon-maskable.png privacy.html terms.html cloudflare/site/
# Browsers check _headers on Cloudflare: never cache the page or the offline worker for long, so updates arrive.
cat > cloudflare/site/_headers <<'H'
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(self), geolocation=(), microphone=()
/
  Cache-Control: no-cache
/index.html
  Cache-Control: no-cache
/sw.js
  Cache-Control: no-cache
H
echo "staged: $(ls cloudflare/site | tr '\n' ' ')"
