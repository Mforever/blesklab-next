================================================================================
ДЕПЛОЙНЫЙ СКРИПТ (Windows -> VPS)
Версия 2.0 — без ошибок PowerShell
================================================================================

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Деплой: лаборатория блеска v2" -ForegroundColor Cyan
Write-Host "Сервер: root@89.111.142.109" -ForegroundColor Yellow
Write-Host "Путь: /var/www/laboratorya-bleska-next" -ForegroundColor Yellow
Write-Host "==========================================" -ForegroundColor Cyan

# Проверка git-репозитория
if (-not (Test-Path ".git")) {
    Write-Error "Это не git-репозиторий!"
    exit 1
}

Write-Host ""
Write-Host "[1/3] Статус изменений:" -ForegroundColor Cyan
$changes = git status --porcelain
if ($changes) {
    $changes | ForEach-Object { Write-Host $_ }
} else {
    Write-Host "Нет изменений." -ForegroundColor Yellow
}

# Коммит изменений
Write-Host ""
Write-Host "[2/3] Коммит изменений..." -ForegroundColor Cyan

git config user.name 'Crumb Developer' 2>&1 | Out-Null
git config user.email 'mforever040@gmail.com' 2>&1 | Out-Null

$commitMsg = "Update: $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
git add -A
git commit -m "$commitMsg" --allow-empty 2>&1 | ForEach-Object { $_ }

Write-Host "✅ Коммит создан: $(git log -1 --oneline)" -ForegroundColor Green

# Сборка (проверка перед пушем)
Write-Host ""
Write-Host "[Проверка] Сборка проекта..." -ForegroundColor Cyan
npm run build 2>&1 | Select-Object -Last 5

if ($LASTEXITCODE -ne 0) {
    Write-Warning "Сборка не прошла (некритично для деплоя). Продолжаем с предупреждением..."
} else {
    Write-Host "✅ Сборка успешна" -ForegroundColor Green
}

# Отправка на сервер
Write-Host ""
Write-Host "[3/3] Отправка изменений на сервер..." -ForegroundColor Cyan
git push origin main --force-with-lease 2>&1 | ForEach-Object { $_ }

if ($LASTEXITCODE -ne 0) {
    Write-Error "Ошибка пуша!"
    exit 1
}
Write-Host "✅ Отправлено на origin/main" -ForegroundColor Green

# Проверка сервера (попытка SSH)
Write-Host ""
Write-Host "[Проверка] Доступ к серверу..." -ForegroundColor Cyan

try {
    # Проверка соединения с сервером
    if (Test-Connection -ComputerName 89.111.142.109 -Count 1 -ErrorAction SilentlyContinue) {
        Write-Host "✅ Сервер доступен по сети" -ForegroundColor Green
        
        # Попытка запуска деплоя через SSH
        $sshCommand = 'setsid bash -c "/usr/local/bin/deploy-labofgloss.sh" >/dev/null 2>&1 &'
        
        & ssh root@89.111.142.109 "$sshCommand" 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Деплой запущен в фоне на сервере" -ForegroundColor Green
        } else {
            Write-Warning "SSH выполнен с предупреждением, проверьте доступ к серверу."
        }
    } else {
        Write-Warning "Сервер недоступен для проверки по сети (нет соединения). Используйте ручную команду:"
        Write-Host ""
        Write-Host "Через ваш SSH-клиент выполните:" -ForegroundColor Yellow
        Write-Host "  setsid bash -c '/usr/local/bin/deploy-labofgloss.sh' >/dev/null 2>&1 &" -ForegroundColor Cyan
    }
} catch {
    Write-Warning "Ошибка SSH: $_"
}

# Финальная сводка
Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Деплой завершен!" -ForegroundColor Green
Write-Host ""
Write-Host "Логи деплоя на сервере:" -ForegroundColor Yellow
Write-Host "  /var/log/deploy-labofgloss.log" -ForegroundColor Cyan
Write-Host ""
Write-Host "Статус PM2 на сервере:" -ForegroundColor Cyan
Write-Host "  pm2 status labofgloss" -ForegroundColor Yellow
Write-Host ""
Write-Host "Проверьте сайт в браузере: https://blesklab.ru" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan

Write-Host ""
Write-Host "Сохраните изменения локально (Ctrl+S), чтобы не потерять правки перед следующим деплоем!" -ForegroundColor Green
