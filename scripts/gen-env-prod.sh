#!/usr/bin/env bash
# Create infra/docker/.env.prod from .env.prod.example with strong random
# secrets. Never overwrites an existing .env.prod (secrets must stay stable).
#
# Optional environment:
#   MEDIA_BUCKET   S3 bucket for uploads. Turns on USE_S3 with no access keys,
#                  so django-storages uses the server's IAM role (AWS).
#                  Unset: uploads stay on local disk (USE_S3=false).
#   BACKUP_BUCKET  S3 bucket for the nightly pg_dump (scripts/backup-db.sh).
#   AWS_REGION     Region of those buckets (default ap-south-1).
#
# Starts in "verify-first" mode: e-mail is printed to the logs, OAuth and AI
# provider keys are blank (AI runs in mock mode). Fill those in later by
# editing .env.prod and redeploying.
set -euo pipefail

DOCKER_DIR="$(cd "$(dirname "$0")/../infra/docker" && pwd)"
TEMPLATE="$DOCKER_DIR/.env.prod.example"
OUT="$DOCKER_DIR/.env.prod"

if [ -f "$OUT" ]; then
  echo "[gen-env-prod] $OUT already exists; leaving it untouched."
  exit 0
fi

secret() { openssl rand -hex "$1"; }
DJANGO_KEY="$(secret 48)"
DB_PASSWORD="$(secret 24)"
INVITE_SECRET="$(secret 32)"

umask 077
sed \
  -e "s/__generate_a_long_random_string__/$DJANGO_KEY/" \
  -e "s/__same_value_as_DJANGO_SECRET_KEY__/$DJANGO_KEY/" \
  -e "s/__strong_db_password__/$DB_PASSWORD/g" \
  -e "s/__another_long_random_string__/$INVITE_SECRET/" \
  "$TEMPLATE" > "$OUT.tmp"

# set_kv KEY VALUE: replace the KEY= line, or append it.
set_kv() {
  if grep -q "^$1=" "$OUT.tmp"; then
    sed -i "s|^$1=.*|$1=$2|" "$OUT.tmp"
  else
    printf '%s=%s\n' "$1" "$2" >> "$OUT.tmp"
  fi
}

# E-mail goes to the container logs until SMTP is configured.
set_kv EMAIL_BACKEND django.core.mail.backends.console.EmailBackend

REGION="${AWS_REGION:-ap-south-1}"
if [ -n "${MEDIA_BUCKET:-}" ]; then
  set_kv USE_S3 true
  set_kv AWS_STORAGE_BUCKET_NAME "$MEDIA_BUCKET"
  set_kv AWS_S3_REGION_NAME "$REGION"
  set_kv AWS_S3_ENDPOINT_URL ""
  # AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY stay blank: the IAM role is used.
else
  set_kv USE_S3 false
fi

if [ -n "${BACKUP_BUCKET:-}" ]; then
  set_kv BACKUP_S3_BUCKET "$BACKUP_BUCKET"
  set_kv AWS_DEFAULT_REGION "$REGION"
fi

if grep -q "__[a-z_]*__" "$OUT.tmp"; then
  echo "[gen-env-prod] a placeholder was left unfilled; aborting." >&2
  rm -f "$OUT.tmp"
  exit 1
fi

mv "$OUT.tmp" "$OUT"
echo "[gen-env-prod] wrote $OUT"
