#!/usr/bin/env bash
set -euo pipefail

# One-command build & reload script for aaPanel (Node 24 + pnpm + PM2)
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"

echo "==> Installing dependencies..."
pnpm install --frozen-lockfile

echo "==> Building shared, client, and server..."
pnpm build

echo "==> Starting / Reloading PM2 app..."
if pm2 describe lao-english-trainer >/dev/null 2>&1; then
  pm2 reload ecosystem.config.cjs --update-env
else
  pm2 start ecosystem.config.cjs
fi

pm2 save
echo "==> Done! Checking health..."
sleep 2
curl -fsS http://127.0.0.1:3001/api/health && echo ""
