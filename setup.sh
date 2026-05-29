#!/usr/bin/env bash
# =============================================================================
# Dilavia SSR (Next.js) — первичная установка на VPS (без интерактива)
#
# Запуск ОДИН РАЗ на чистом сервере:
#   cd /opt/ssr-base-master
#   chmod +x setup.sh && bash setup.sh
#
# Делает:
#   1) Ставит Node 22 LTS и pm2 (если их нет).
#   2) Создаёт .env из вшитых prod-значений, если его нет.
#   3) Ставит зависимости проекта.
#   4) Собирает Next.js.
#   5) Поднимает приложение под pm2 с автозапуском.
# =============================================================================

set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_NAME="dilavia-ssr"
APP_PORT=3000
NODE_MAJOR=22

echo "============================================="
echo " Dilavia SSR — первичная установка"
echo " Папка проекта: $PROJECT_DIR"
echo "============================================="

# ── 0) .env: создаём из вшитых значений, если отсутствует ─────────────────────
if [ ! -f "$PROJECT_DIR/.env" ]; then
  echo "[0/5] .env отсутствует — создаём из вшитых prod-значений…"
  cat > "$PROJECT_DIR/.env" <<'ENV_EOF'
# ──── Strapi CMS ──────────────────────────────────────────────
NEXT_PUBLIC_STRAPI_URL=https://admin.dilavia.by/api

# ──── Базовый URL фронта ──────────────────────────────────────
NEXT_PUBLIC_BASE_URL=https://dilavia.by

# ──── On-demand revalidation ──────────────────────────────────
REVALIDATE_SECRET=JK7xD1nP1tD-HGhsrCggJTFG_20ADLZ8xQacaDEXlP4

# ──── Email (отправка форм через Gmail SMTP) ──────────────────
GMAIL_USER=
GMAIL_APP_PASSWORD=
ENV_EOF
  chmod 600 "$PROJECT_DIR/.env"
else
  echo "[0/5] .env уже существует — используем как есть."
fi

# sudo-обёртка (если уже root — пусто)
if [ "$(id -u)" -eq 0 ]; then SUDO=""; else SUDO="sudo"; fi

# ── 1) Системные пакеты + Node.js ─────────────────────────────────────────────
echo "[1/5] Системные пакеты и Node.js…"
export DEBIAN_FRONTEND=noninteractive
$SUDO apt-get update -y
$SUDO apt-get install -y curl ca-certificates build-essential python3
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" | $SUDO -E bash -
  $SUDO apt-get install -y nodejs
else
  echo "  Node уже установлен: $(node -v)"
fi

# ── 2) pm2 ────────────────────────────────────────────────────────────────────
echo "[2/5] pm2…"
if ! command -v pm2 >/dev/null 2>&1; then
  $SUDO npm install -g pm2
else
  echo "  pm2 уже установлен: $(pm2 -v)"
fi

# ── 3) Зависимости ────────────────────────────────────────────────────────────
echo "[3/5] Зависимости проекта…"
cd "$PROJECT_DIR"
npm ci --no-audit --no-fund || npm install --no-audit --no-fund

# ── 4) Сборка ─────────────────────────────────────────────────────────────────
echo "[4/5] Сборка Next.js…"
NODE_ENV=production npm run build

# ── 5) Запуск под pm2 ─────────────────────────────────────────────────────────
echo "[5/5] Запуск через pm2…"
pm2 delete "$APP_NAME" >/dev/null 2>&1 || true
PORT="$APP_PORT" pm2 start npm --name "$APP_NAME" --cwd "$PROJECT_DIR" -- run start
pm2 save
pm2 startup systemd -u "$(whoami)" --hp "$HOME" 2>/dev/null \
  | tail -n 1 | $SUDO bash 2>/dev/null || true

echo
echo "============================================="
echo " Готово. Next.js запущен под pm2 на порту $APP_PORT."
echo " Лог:        pm2 logs $APP_NAME"
echo " Статус:     pm2 status"
echo " Перезапуск: bash deploy.sh"
echo "============================================="
pm2 status
