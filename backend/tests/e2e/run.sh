#!/usr/bin/env bash
# End-to-end HTTP checks against a throwaway database.
#
# Creates a fresh SQLite file, migrates + seeds it, starts `php artisan serve` on it, runs every
# tests/e2e/*.sh check, then stops the server. The database in .env is never touched.
#
# Usage (from backend/):  bash tests/e2e/run.sh [port]
set -u
cd "$(dirname "$0")/../.."

PORT=${1:-8090}
DB_FILE="$(pwd)/storage/framework/testing-e2e.sqlite"
case "$(uname -s)" in MINGW*|MSYS*|CYGWIN*) DB_FILE="$(cygpath -m "$DB_FILE")" ;; esac

export DB_CONNECTION=sqlite DB_DATABASE="$DB_FILE" CACHE_STORE=array SESSION_DRIVER=array QUEUE_CONNECTION=sync
export BASE="http://127.0.0.1:${PORT}/api/v1"

rm -f "$DB_FILE" && touch "$DB_FILE"
php artisan migrate:fresh --seed --force >/dev/null || { echo "migration failed"; exit 1; }

PHP_CLI_SERVER_WORKERS=8 php artisan serve --port="$PORT" >/dev/null 2>&1 &
SERVER_PID=$!
trap 'kill $SERVER_PID 2>/dev/null; pkill -f "artisan serve --port=$PORT" 2>/dev/null; rm -f "$DB_FILE"' EXIT

for _ in $(seq 1 30); do
  curl -s -o /dev/null "$BASE/destinations" && break
  sleep 0.5
done

status=0
for check in tests/e2e/*.sh; do
  [ "$(basename "$check")" = "run.sh" ] && continue
  echo "== $(basename "$check")"
  bash "$check" || status=1
done

exit $status
