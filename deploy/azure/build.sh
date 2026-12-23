#!/usr/bin/env bash
# Installs dependencies and builds the client for this machine's address.
# The site and the game server share one address, so the client talks to its own origin.
set -euo pipefail
APP_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
DOMAIN="$(cat /etc/study-space.domain)"
cd "$APP_DIR"
npm ci
VITE_SERVER_URL="https://${DOMAIN}" npm run build

# Accounts are on only when a database is configured; bring its tables up to date.
DATABASE_URL="$(grep '^DATABASE_URL=' /etc/study-space.env | cut -d= -f2- || true)"
if [ -n "$DATABASE_URL" ]; then
  DATABASE_URL="$DATABASE_URL" npm run db:deploy -w server
fi
