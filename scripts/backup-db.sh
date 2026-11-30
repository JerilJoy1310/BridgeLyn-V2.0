#!/usr/bin/env bash
# Nightly logical Postgres backup → gzip → (optional) offsite object storage.
# Logical dumps are portable: restore into ANY Postgres (managed or container).
#
# Cron (as the deploy user):
#   0 2 * * *  /home/<user>/bridgelyn-mvp/scripts/backup-db.sh >> /home/<user>/backup.log 2>&1
set -euo pipefail

COMPOSE_DIR="$(cd "$(dirname "$0")/../infra/docker" && pwd)"
cd "$COMPOSE_DIR"

# Load BACKUP_S3_BUCKET / AWS_* if present (for the optional offsite copy).
set -a; [ -f .env.prod ] && . ./.env.prod; set +a

TS="$(date -u +%Y%m%dT%H%M%SZ)"
OUT="bridgelyn-${TS}.sql.gz"
mkdir -p ./backups

echo "[$(date -u)] dumping → ./backups/${OUT}"
docker compose --env-file .env.prod -f docker-compose.prod.yml exec -T postgres \
  sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB"' | gzip > "./backups/${OUT}"

# Optional offsite copy (reuses the media R2/S3 credentials). Requires awscli.
if [ -n "${BACKUP_S3_BUCKET:-}" ] && command -v aws >/dev/null 2>&1; then
  echo "[$(date -u)] uploading → s3://${BACKUP_S3_BUCKET}/db/${OUT}"
  aws s3 cp "./backups/${OUT}" "s3://${BACKUP_S3_BUCKET}/db/${OUT}" \
    ${AWS_S3_ENDPOINT_URL:+--endpoint-url "$AWS_S3_ENDPOINT_URL"}
fi

# Keep 14 days of local dumps.
find ./backups -name 'bridgelyn-*.sql.gz' -mtime +14 -delete
echo "[$(date -u)] done"
