# demosophia

Демо-визард: аватар → рамка → ник → профиль (мотиваторы / механики / жанры).

| | |
|---|---|
| UI | React + Vite → `web/` |
| API | Cloudflare Worker → `src/` |
| Live | [demosophia.pages.dev](https://demosophia.pages.dev) |
| Worker | [demosophiaapi.dwulanding.workers.dev](https://demosophiaapi.dwulanding.workers.dev) |

## Локальный запуск

```bash
cp .dev.vars.example .dev.vars
npm install
npm run build
npm run dev
```

| | |
|---|---|
| UI | http://127.0.0.1:5181 |
| Worker | http://127.0.0.1:8791 |

В `.dev.vars` — `OPENROUTER_API_KEY` (нужен только для live `/api/profile`).  
В dev UI по умолчанию mock (`web/.env.development`), ключ не обязателен.

`npm run build` один раз нужен: wrangler отдаёт assets из `dist/`.

### Скрипты

```bash
npm run dev      # Vite + wrangler вместе
npm run build    # production-сборка UI → dist/
npm run check    # tsc
npm run deploy   # build + wrangler deploy
```

### Проверка API

```bash
curl http://127.0.0.1:8791/health

curl -s -X POST http://127.0.0.1:8791/api/profile/mock \
  -H "Content-Type: application/json" \
  -d '{"avatarId":"scout","frameId":"square","frameWidth":3,"frameRadius":12,"frameColor":"#AA69FC","bgColor":"#000510","nickname":"CyanFox"}'
```

Live-модель: `POST /api/profile` (тот же body).

## Production

- Pages: `npm run build`, затем drag-and-drop содержимого `dist/`
- Worker: `npx wrangler deploy` (секрет `OPENROUTER_API_KEY` уже на аккаунте)
- Модель: `OPENROUTER_MODEL` в `wrangler.toml` (сейчас `openrouter/free`)
- UI → API: `web/.env.production` (`VITE_USE_MOCK=false`, `VITE_API_BASE_URL`)
