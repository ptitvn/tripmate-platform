#!/usr/bin/env bash
# TripMate AI — PostgreSQL Backup Script (Phase 07B: T099)
# Never logs passwords. Verifies non-empty compressed dump and enforces retention policy.
# Usage: BACKUP_DIR=/var/backups/tripmate RETENTION_DAYS=7 ./deploy/scripts/backup-postgres.sh

set -euo pipefail

COMPOSE_FILE="${COMPOSE_FILE:-compose.prod.yml}"
DB_NAME="${DB_NAME:-tripmate}"
DB_USER="${DB_USERNAME:-tripmate}"
BACKUP_DIR="${BACKUP_DIR:-./backups/postgres}"
RETENTION_DAYS="${RETENTION_DAYS:-7}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT_FILE="${BACKUP_DIR}/tripmate_${DB_NAME}_${TIMESTAMP}.sql.gz"

mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

echo "[$(date -u +%FT%TZ)] Starting PostgreSQL backup -> ${OUT_FILE}"
docker compose -f "${COMPOSE_FILE}" exec -T postgres \
  pg_dump -U "${DB_USER}" -d "${DB_NAME}" --no-owner --no-privileges \
  | gzip -9 > "${OUT_FILE}"

if [ ! -s "${OUT_FILE}" ]; then
  echo "[ERROR] Backup file is empty: ${OUT_FILE}" >&2
  rm -f "${OUT_FILE}"
  exit 1
fi

SIZE_BYTES="$(wc -c < "${OUT_FILE}")"
echo "[$(date -u +%FT%TZ)] Backup succeeded (${SIZE_BYTES} bytes): ${OUT_FILE}"

# Enforce configured retention policy (only deletes .sql.gz files older than RETENTION_DAYS)
find "${BACKUP_DIR}" -maxdepth 1 -type f -name "tripmate_*.sql.gz" -mtime +"${RETENTION_DAYS}" -delete
echo "[$(date -u +%FT%TZ)] Retention cleanup complete (kept last ${RETENTION_DAYS} days)."
