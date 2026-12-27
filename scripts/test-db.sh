#!/usr/bin/env bash
# Applies migrations to a scratch database and runs RLS tests.
# Uses PG* env vars (PGHOST, PGUSER, PGPASSWORD). Never point this at production.
set -euo pipefail
cd "$(dirname "$0")/.."
DB="linguora_test_$$"
createdb "$DB"
trap 'dropdb --if-exists "$DB"' EXIT
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f tests/db/stub-supabase.sql
for f in supabase/migrations/*.sql; do psql -q -v ON_ERROR_STOP=1 -d "$DB" -f "$f"; done
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f tests/db/rls.test.sql
