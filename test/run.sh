#!/usr/bin/env bash
# Full local test run: fresh MySQL/MariaDB database + mock SMTP + production build + e2e suite.
# Needs a local MySQL/MariaDB server; DATABASE_URL in .env.local must point to it.
set -e
cd "$(dirname "$0")/.."
DB_NAME=$(node -e "require('dotenv').config({path:['.env.local','.env'],quiet:true});console.log(new URL(process.env.DATABASE_URL).pathname.slice(1))")
pkill -f next-server 2>/dev/null || true
pkill -f "mock-smtp.mjs" 2>/dev/null || true
sleep 1
mysql -uroot -e "DROP DATABASE IF EXISTS \`$DB_NAME\`; CREATE DATABASE \`$DB_NAME\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -uroot "$DB_NAME" < prisma/hostinger-setup.sql
node test/mock-smtp.mjs 2525 > /tmp/cbm-smtp.log 2>&1 &
rm -rf .next/cache/fetch-cache storage/uploads
[ "$1" = "--no-build" ] || npm run build > /tmp/cbm-build.log 2>&1
npx next start -p 3000 > /tmp/cbm-app.log 2>&1 &
sleep 4
[ "$1" = "--ui" ] || [ "$2" = "--ui" ] && exit 0
node --env-file=.env.local test/e2e.mjs
