#!/usr/bin/env bash
# Sauvegarde complète (données + pièces jointes + images, tout est en base). À planifier (cron) chaque jour.
set -euo pipefail
: "${DATABASE_URL:?DATABASE_URL manquante}"
mkdir -p backups
pg_dump "$DATABASE_URL" --no-owner | gzip > "backups/doneweb-$(date +%F-%H%M).sql.gz"
find backups -name 'doneweb-*.sql.gz' -mtime +30 -delete
echo "Sauvegarde terminée."
