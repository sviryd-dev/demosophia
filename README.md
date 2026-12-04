# demosophia

Wizard demo: avatar → frame → nick → OpenRouter profile (motivators / mechanics / genres).

- UI: React + Vite (`web/`)
- API: Cloudflare Worker (`src/`)
- Live: [demosophia.pages.dev](https://demosophia.pages.dev) → [demosophiaapi.dwulanding.workers.dev](https://demosophiaapi.dwulanding.workers.dev)

## Local

```bash
cp .dev.vars.example .dev.vars   # OPENROUTER_API_KEY=…
npm install
npm run build
npm run dev
```

- UI http://127.0.0.1:5181
- Worker http://127.0.0.1:8791

Dev UI uses mock (`web/.env.development`). Production build hits the live worker (`web/.env.production`).

```bash
curl http://127.0.0.1:8791/health
curl -s -X POST http://127.0.0.1:8791/api/profile/mock \
  -H "Content-Type: application/json" \
  -d '{"avatarId":"scout","frameId":"square","frameWidth":3,"frameRadius":12,"frameColor":"#AA69FC","bgColor":"#000510","nickname":"CyanFox"}'
```

## Deploy

```bash
npm run build
npx wrangler secret put OPENROUTER_API_KEY
npx wrangler deploy
```

Pages: drag-and-drop `dist/`. Model: `OPENROUTER_MODEL` in `wrangler.toml` (default `openrouter/free`).
