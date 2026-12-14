#!/usr/bin/env bash
# TripMate AI — PostgreSQL Restore Verification Script (Phase 07B: T099)
# Always test restore against a SEPARATE test database before touching production!
# Usage: TARGET_DB=tripmate_restore_test ./deploy/scripts/restore-postgres.sh ./backups/postgres/tripmate_...sql.gz

set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: TARGET_DB=tripmate_restore_test $0 <backup-file.sql.gz>" >&2
  exit 1
fi

BACKUP_FILE="$1"
COMPOSE_FILE="${COMPOSE_FILE:-compose.prod.yml}"
DB_USER="${DB_USERNAME:-tripmate}"
TARGET_DB="${TARGET_DB:-tripmate_restore_test}"

if [ ! -s "${BACKUP_FILE}" ]; then
  echo "[ERROR] Backup file missing or empty: ${BACKUP_FILE}" >&2
  exit 1
fi

echo "[$(date -u +%FT%TZ)] Restoring ${BACKUP_FILE} into database '${TARGET_DB}'..."
docker compose -f "${COMPOSE_FILE}" exec -T postgres \
  psql -U "${DB_USER}" -d postgres -v ON_ERROR_STOP=1 \
  -c "DROP DATABASE IF EXISTS ${TARGET_DB};" \
  -c "CREATE DATABASE ${TARGET_DB};"

gunzip -c "${BACKUP_FILE}" | docker compose -f "${COMPOSE_FILE}" exec -T postgres \
  psql -U "${DB_USER}" -d "${TARGET_DB}" -v ON_ERROR_STOP=1 >/dev/null

echo "[$(date -u +%FT%TZ)] Verifying core table row counts in '${TARGET_DB}':"
docker compose -f "${COMPOSE_FILE}" exec -T postgres \
  psql -U "${DB_USER}" -d "${TARGET_DB}" -c "
    SELECT 'app_users' AS tbl, count(*) FROM app_users
    UNION ALL SELECT 'trips', count(*) FROM trips
    UNION ALL SELECT 'destinations', count(*) FROM destinations
    UNION ALL SELECT 'ai_itineraries', count(*) FROM ai_itineraries
    UNION ALL SELECT 'ai_credit_transactions', count(*) FROM ai_credit_transactions
    UNION ALL SELECT 'finance_expenses', count(*) FROM finance_expenses
    UNION ALL SELECT 'finance_settlements', count(*) FROM finance_settlements
    UNION ALL SELECT 'admin_audit_logs', count(*) FROM admin_audit_logs;
  "
echo "[$(date -u +%FT%TZ)] Restore verification completed."
