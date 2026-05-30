#!/usr/bin/env bash
# =============================================================================
# Dilavia SSR (Next.js) — деплой обновлений (без интерактива)
#
# Запускать КАЖДЫЙ РАЗ после загрузки новой версии папки на VPS:
#   cd /opt/ssr-base-master
#   bash deploy.sh
#
# Делает:
#   1) Проверяет/создаёт .env из вшитых значений.
#   2) Ставит/обновляет зависимости.
#   3) Пересобирает Next.js.
#   4) Перезапускает процесс pm2.
# =============================================================================

set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_NAME="dilavia-ssr"
APP_PORT=3000

echo "============================================="
echo " Dilavia SSR — деплой обновлений"
echo " Папка проекта: $PROJECT_DIR"
echo "============================================="

cd "$PROJECT_DIR"

# ── 0) .env: восстанавливаем при отсутствии ───────────────────────────────────
if [ ! -f ".env" ]; then
  echo "[0/4] .env отсутствует — восстанавливаем из вшитых значений…"
  cat > .env <<'ENV_EOF'
NEXT_PUBLIC_STRAPI_URL=https://admin.dilavia.by/api
NEXT_PUBLIC_BASE_URL=https://dilavia.by
REVALIDATE_SECRET=JK7xD1nP1tD-HGhsrCggJTFG_20ADLZ8xQacaDEXlP4
# Примечание: отправка писем живёт в Strapi (GMAIL_* в dilavia-strapi/.env), не здесь.
ENV_EOF
  chmod 600 .env
fi

echo "[1/4] Зависимости…"
npm ci --no-audit --no-fund || npm install --no-audit --no-fund

echo "[2/4] Сборка…"
NODE_ENV=production npm run build

echo "[3/4] Перезапуск Next.js…"
if pm2 describe "$APP_NAME" >/dev/null 2>&1; then
  pm2 restart "$APP_NAME" --update-env
else
  echo "  pm2-процесс не зарегистрирован — стартуем как новый."
  PORT="$APP_PORT" pm2 start npm --name "$APP_NAME" --cwd "$PROJECT_DIR" -- run start
fi

echo "[4/4] Сохранение pm2…"
pm2 save

echo
echo "============================================="
echo " Готово. Изменения применены."
echo "============================================="
pm2 status
