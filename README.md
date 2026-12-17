# Лаборатория блеска — сайт детейлинг-студии

Next.js 16 (App Router) + TypeScript + Tailwind CSS 4. Сайт: [blesklab.ru](https://blesklab.ru).

## Возможности

- Публичный сайт: главная, услуги (полировка, керамика, бронирование PPF, реставрация сколов), галерея кейсов, статьи/советы, акции, контакты, политика конфиденциальности.
- Заявки и отзывы уходят в мессенджер MAX через серверные API-роуты (`/api/order`, `/api/review`).
- Отзывы с сайта сохраняются со статусом `pending` и публикуются только после модерации в админке.
- Единое хранилище контента: `data/content/*.json` (статьи, кейсы, короткие видео, отзывы, акции, блоки «до/после», настройки сайта и цены).
- Админка `/admin` (один логин/пароль): статьи с WYSIWYG-редактором TipTap (фото, ссылки, видео VK), галерея и кейсы, короткие видео VK, модерация отзывов, акции с генератором рекламных текстов и UTM для Яндекс Директа/соцсетей, контакты, соцсети (включая Instagram) и цены.

## Локальная разработка

```bash
npm install
cp .env.example .env.local   # заполните MAX_* и ADMIN_* / SESSION_SECRET
npm run dev
```

По умолчанию `CONTENT_STORAGE=local`: изменения из админки пишутся в файлы `data/content/*.json`, загруженные изображения — в `public/images/<folder>/<year>/<month>/`.

Сгенерировать хеш пароля администратора:

```bash
node -e "console.log(require('bcryptjs').hashSync('ваш-пароль', 12))"
```

Сгенерировать секрет сессии:

```bash
openssl rand -hex 32
```

Открыть админку: `http://localhost:3000/admin` (перенаправит на `/admin/login`).

## Проверки

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Переменные окружения

См. `.env.example`. Основные группы:

| Переменная | Назначение |
| --- | --- |
| `MAX_BOT_TOKEN`, `MAX_CHAT_ID` | Отправка заявок и уведомлений об отзывах в MAX |
| `MAX_CA_CERT_PATH` | Необязательный путь к корневому сертификату для MAX API |
| `ADMIN_USER`, `ADMIN_PASSWORD_HASH` | Учётные данные администратора (bcrypt-хеш, cost 12) |
| `SESSION_SECRET` | Секрет подписи JWT-сессии (минимум 16 символов) |
| `CONTENT_STORAGE` | `local` или `github` |
| `GITHUB_TOKEN`, `GITHUB_REPO`, `GITHUB_BRANCH` | Доступ к GitHub Contents API для режима `github` |
| `DEPLOY_SCRIPT` / `DEPLOY_WEBHOOK_URL`, `DEPLOY_SECRET` | Запуск деплоя после сохранения в админке |
| `ADMIN_AUTO_DEPLOY` | `false` — отключить автодеплой после сохранения |

## Акции, реклама и UTM

Акции (промо) хранятся в `data/content/promotions.json` и редактируются в админке `/admin/promotions`:

- `services` — к каким услугам применяется акция (`all` — ко всем).
- `discountType` / `discountValue` — скидка в процентах или сумме.
- `promoCode` — промокод, который попадает в UTM (`utm_content`) и в заявку клиента.
- `startsAt` / `endsAt` — период действия (даты `YYYY-MM-DD`).
- `showInTopBar`, `showOnHome`, `status` — где показывать и в каком статусе.

Публичная страница акции: `/promo/<slug>`. Из неё строятся ссылки с UTM:

- для Яндекс Директа: `utm_source=yandex`, `utm_medium=cpc`;
- для Instagram: `utm_source=instagram`, `utm_medium=social`;
- для VK: `utm_source=vk`, `utm_medium=social`.

В админке акции также генерируются тексты для рекламных кампаний (в пределах лимитов Яндекс Директа: заголовок ≤ 56 символов, текст ≤ 81 символ) и ссылки для соцсетей. Instagram и другие соцсети уже заданы в `data/content/site.json` (поля `instagram`, `instagramHandle`, `socials`) и используются в шапке, футере и на странице «Контакты».

## Хранилище и деплой на VPS

Продакшен работает по схеме: **GitHub — источник правды**.

1. На сервере в `.env.production` задаются `CONTENT_STORAGE=github`, `GITHUB_TOKEN` (fine-grained PAT с правом Contents: Read and write), `GITHUB_REPO=Mforever/blesklab-next`, `GITHUB_BRANCH=main`, данные админки и `DEPLOY_SCRIPT=/usr/local/bin/deploy-labofgloss.sh`.
2. При сохранении в админке изменения коммитятся в GitHub через Contents API (изображения предварительно сжимаются в WebP через `sharp` и также коммитятся).
3. Затем запускается скрипт деплоя: он делает `git fetch` + `git reset --hard origin/main`, `npm ci`, `npm run build`, `pm2 restart labofgloss --update-env`. Файл `.env.production` и остальные ignored-файлы не затрагиваются.
4. Кнопка «Задеплоить на сайт» на дашборде запускает тот же деплой вручную.

Установка скрипта деплоя на VPS:

```bash
sudo cp scripts/deploy-labofgloss.sh /usr/local/bin/deploy-labofgloss.sh
sudo chmod +x /usr/local/bin/deploy-labofgloss.sh
sudo touch /var/log/deploy-labofgloss.log
sudo chown www-data:www-data /var/log/deploy-labofgloss.log
```

Пути по умолчанию: проект `/var/www/laboratorya-bleska-next`, pm2-процесс `labofgloss`, ветка `main`. При необходимости переопределите через `APP_DIR`, `PM2_APP`, `BRANCH` в окружении или в начале скрипта.

## Структура

- `app/` — страницы и API-роуты (публичные, `/admin`, `/api/admin/*`, `/api/order`, `/api/review`).
- `components/admin/` — UI админки (оболочка, TipTap-редактор, поля загрузки изображений).
- `lib/content/` — zod-схемы, репозиторий, хранилище local/GitHub, акции, VK, санитизация HTML, обработка изображений.
- `data/content/` — JSON-контент (единый формат).
- `contexts/` — SiteContext, PromotionsContext, ModalContext.
- `tests/` — unit-тесты Vitest.
- `scripts/migrate-content.mjs` — миграция старого контента в `data/content` (выполнена).
- `scripts/deploy-labofgloss.sh` — скрипт деплоя для VPS.
