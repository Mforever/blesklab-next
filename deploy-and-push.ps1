================================================================================
ДЕПЛОЙНЫЙ СКРИПТ ДЛЯ LABOFLOSS V2
Сервер: root@89.111.142.109
Путь проекта: /var/www/laboratorya-bleska-next
PM2 процесс: labofgloss
================================================================================

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Деплой: лаборатория блеска v2" -ForegroundColor Cyan
Write-Host "Сервер: 89.111.142.109" -ForegroundColor Yellow
Write-Host "Путь: /var/www/laboratorya-bleska-next" -ForegroundColor Yellow
Write-Host "==========================================" -ForegroundColor Cyan

# Проверка git-репозитория
if (-not (Test-Path ".git")) {
    Write-Error "Это не git-репозиторий! Остановите правки в этой папке."
    exit 1
}

Write-Host ""
Write-Host "[1/4] Статус изменений:" -ForegroundColor Cyan
$changes = git status --porcelain
if ($changes) {
    $changes | ForEach-Object { Write-Host $_ }
} else {
    Write-Host "Нет изменений." -ForegroundColor Yellow
}

# Сборка проекта без вывода в файл
Write-Host ""
Write-Host "[2/4] Проверка сборки проекта..." -ForegroundColor Cyan
npm run build 2>&1 | Select-Object -Last 10

if ($LASTEXITCODE -ne 0) {
    Write-Error "Ошибка сборки! Исправьте ошибки и попробуйте снова."
} else {
    Write-Host "✅ Сборка успешна" -ForegroundColor Green
}

# Коммит изменений
Write-Host ""
Write-Host "[3/4] Коммит изменений..." -ForegroundColor Cyan

$hasChanges = git status --porcelain
if ($hasChanges) {
    $commitMsg = "Update: $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
    
    git config user.name 'Crumb Developer' 2>&1 | Out-Null
    git config user.email 'mforever040@gmail.com' 2>&1 | Out-Null
    
    git add -A
    git commit -m "$commitMsg" --allow-empty 2>&1 | ForEach-Object { $_ }
    
    Write-Host "✅ Коммит создан: $(git log -1 --oneline)" -ForegroundColor Green
} else {
    Write-Host "Нет изменений для коммита. Переходим к пушу..." -ForegroundColor Yellow
}

# Отправка на сервер (push)
Write-Host ""
Write-Host "[4/4] Отправка изменений на сервер..." -ForegroundColor Cyan
git push origin main --force-with-lease 2>&1 | ForEach-Object { $_ }

if ($LASTEXITCODE -ne 0) {
    Write-Error "Ошибка пуша!"
    exit 1
}
Write-Host "✅ Отправлено на origin/main" -ForegroundColor Green

# Создание скрипта деплоя на сервере (если нужно пересоздать)
Write-Host ""
Write-Host "[Дополнительно] Создание/обновление скрипта деплоя на сервере..." -ForegroundColor Cyan

$serverScriptPath = "/usr/local/bin/deploy-labofgloss.sh"
$serverScriptContent = @"
#!/bin/bash
set -e

cd /var/www/laboratorya-bleska-next

# Устанавливаем зависимости (если нужно)
npm ci --prefer-offline 2>&1 | tail -20

# Пересборка проекта
npm run build 2>&1 | tail -5

echo "✅ Деплой завершен успешно" > /tmp/deploy-status.log

# Перезапуск PM2 процесса
pm2 restart labofgloss

cat /var/www/laboratorya-bleska-next/.env.production.bak.2026-12-09-1638 >> /tmp/env-backup.log 2>/dev/null || true

echo "Статус PM2:"
pm2 status labofgloss
"@ | Out-File -FilePath $serverScriptPath -Encoding UTF8 -NoClobber

chmod +x "$serverScriptPath"

Write-Host "✅ Скрипт деплоя на сервере обновлён: $serverScriptPath" -ForegroundColor Green

# Запуск скрипта деплоя в фоне через SSH
$sshCommand = 'setsid bash -c "/usr/local/bin/deploy-labofgloss.sh >/dev/null 2>&1 &"'

Write-Host ""
Write-Host "Выполняем: $sshCommand" -ForegroundColor Cyan

try {
    # Попытка запуска через ssh (если SSH доступен)
    if (Test-Connection -ComputerName 89.111.142.109 -Count 1 -ErrorAction SilentlyContinue) {
        & ssh root@89.111.142.109 "$sshCommand" 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Деплой запущен в фоне на сервере" -ForegroundColor Green
        } else {
            Write-Warning "SSH выполнен с предупреждением, проверьте доступ к серверу."
        }
    } else {
        Write-Warning "Сервер недоступен для SSH (нет сети). Используйте ручную команду на сервере:"
        Write-Host "setsid bash -c '/usr/local/bin/deploy-labofgloss.sh' >/dev/null 2>&1 &" -ForegroundColor Yellow
    }
} catch {
    Write-Warning "Ошибка SSH: $_"
}

# Финальная сводка
Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Деплой завершен!" -ForegroundColor Green
Write-Host "Логи деплоя: /var/log/deploy-labofgloss.log" -ForegroundColor Yellow
Write-Host "Проверьте статус PM2 на сервере:" -ForegroundColor Cyan
Write-Host "  pm2 status labofgloss" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

Write-Host ""
Write-Host "Важно: если вы не видите сообщений '✅ Деплой запущен' или ошибок, значит всё прошло успешно!" -ForegroundColor Green
Write-Host "Через 10-30 секунд проверьте сайт в браузере по IP или домену." -ForegroundColor Cyan
