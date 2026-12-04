# Sophia prototype

Мини-демо: выбор аватара / рамки / цветов / ника → Cloudflare Worker → OpenRouter → мотиваторы, механики, жанры.

Стек: **React + Vite** (`web/`) + Worker API (`src/`).

## Что нужно от тебя

Только **API-ключ OpenRouter**.

1. Зайди на https://openrouter.ai и зарегистрируйся / войди.
2. Открой https://openrouter.ai/settings/keys
3. Create API Key → скопируй ключ (`sk-or-v1-…`).
4. В этой папке:

```bash
cp .dev.vars.example .dev.vars
```

5. Вставь ключ в `.dev.vars`:

```bash
OPENROUTER_API_KEY=sk-or-v1-твой-ключ
```

Карту для старта можно не привязывать: по умолчанию стоит бесплатная модель `openrouter/free` (лимит ~50 запросов/день).

## Запуск локально

```bash
npm install
npm run build
npm run dev
```

- UI: http://127.0.0.1:5181 (Vite, проксирует `/api` и `/health` на worker)
- Worker: http://127.0.0.1:8791

`npm run build` один раз нужен, чтобы у wrangler был `dist/` для assets.

Проверка ключа без UI:

```bash
curl http://127.0.0.1:8791/health
```

`hasKey: true` — ключ подхвачен.

## Mock без OpenRouter

UI по умолчанию бьёт в `POST /api/profile/mock` — лимит free не тратится.

```bash
curl -s -X POST http://127.0.0.1:8791/api/profile/mock \
  -H "Content-Type: application/json" \
  -d '{"avatarId":"scout","frameId":"square","frameWidth":3,"frameRadius":12,"frameColor":"#AA69FC","bgColor":"#000510","nickname":"CyanFox"}'
```

Live model: `POST /api/profile`.

- Local UI mock: `web/.env.development` → `VITE_USE_MOCK=true`
- Production Pages build: `web/.env.production` → `VITE_USE_MOCK=false` + `VITE_API_BASE_URL` на worker

```bash
npm run build
npx wrangler secret put OPENROUTER_API_KEY
npx wrangler deploy
```

Pages: залить содержимое `dist/` drag-and-drop. Worker уже с CORS `*` для кросс-домена.

## Смена модели

В `wrangler.toml` → `[vars] OPENROUTER_MODEL`, например:

- `openrouter/free`
- `deepseek/deepseek-chat`
- `openai/gpt-4o-mini`
