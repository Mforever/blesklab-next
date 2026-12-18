#!/usr/bin/env bash
# Деплой сайта Лаборатория блеска на VPS.
# Установка:
#   sudo cp scripts/deploy-labofgloss.sh /usr/local/bin/deploy-labofgloss.sh
#   sudo chmod +x /usr/local/bin/deploy-labofgloss.sh
#   sudo touch /var/log/deploy-labofgloss.log && sudo chown www-data:www-data /var/log/deploy-labofgloss.log
# В .env.production проекта:
#   CONTENT_STORAGE=github
#   DEPLOY_SCRIPT=/usr/local/bin/deploy-labofgloss.sh
# Скрипт не трогает .env.production и другие untracked-файлы (кроме загруженных админкой
# изображений в служебных папках, которые уже закоммичены в GitHub).

set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/laboratorya-bleska-next}"
BRANCH="${BRANCH:-main}"
PM2_APP="${PM2_APP:-labofgloss}"
LOG_FILE="${LOG_FILE:-/var/log/deploy-labofgloss.log}"

exec >>"$LOG_FILE" 2>&1

echo ""
echo "===== $(date '+%Y-%m-%d %H:%M:%S') deploy start ====="

# Защита от параллельных запусков (если доступен flock)
if command -v flock >/dev/null 2>&1; then
  LOCK_FILE="/tmp/deploy-labofgloss.lock"
  exec 9>"$LOCK_FILE"
  if ! flock -n 9; then
    echo "Деплой уже выполняется, выходим."
    exit 0
  fi
fi

cd "$APP_DIR"

# В GitHub-режиме админка пишет локальные копии файлов для предпросмотра.
# Убираем только untracked-файлы в папках загрузок, чтобы checkout не конфликтовал:
# все они уже отправлены в GitHub и вернутся после сброса.
UPLOAD_DIRS=(
  "public/images/articles"
  "public/images/gallery"
  "public/images/reels"
  "public/images/promotions"
  "public/images/banners"
  "public/images/uploads"
  "public/images/before-after"
)
for dir in "${UPLOAD_DIRS[@]}"; do
  if [ -d "$dir" ]; then
    git clean -fdq -- "$dir" || true
  fi
done

# Подтягиваем ровно то, что лежит в GitHub (изменения админки уже там).
# .env.production и прочие ignored-файлы не затрагиваются.
git fetch --prune origin "$BRANCH"
git reset --hard "origin/$BRANCH"

# Зависимости и сборка.
# --include=dev и NODE_ENV=development обязательны: скрипт запускается из pm2-процесса
# с NODE_ENV=production, и без этого npm ci пропускает devDependencies
# (нужен @tailwindcss/postcss для сборки).
NODE_ENV=development npm ci --include=dev --no-audit --no-fund
NODE_ENV=production npm run build

# Перезапуск только нашего pm2-процесса
pm2 restart "$PM2_APP" --update-env
pm2 save

echo "===== $(date '+%Y-%m-%d %H:%M:%S') deploy done ====="
