# VixenGames

Creators run guessing games for their fans. Fans play with just a name; when time is up, winners unlock the creator's prize automatically.

Cloudflare Worker + D1 (`src/`), React + Vite app (`web/`, builds into `public/`). Creators sign in with Clerk and pay $15 per 30 days through Bachs; the first 2 published games are free.

## Setup

```sh
npm install && (cd web && npm install)
# D1 database "vixengames" already exists (id in wrangler.jsonc)
npx wrangler secret put BACHS_SECRET_KEY
npx wrangler secret put BACHS_WEBHOOKS_SECRET
```

Set `CLERK_PUBLISHABLE_KEY` under `vars` in `wrangler.jsonc` (or `.dev.vars` locally, see `.dev.vars.example`).
In Clerk, add `email` to the session token claims (`{"email": "{{user.primary_email_address}}"}`) and add the site URL as an allowed origin.
In Bachs, point the webhook at `https://<your domain>/api/webhooks/payments` with events `checkout.completed`, `collection.succeeded`.

```sh
npm test            # rules + API tests
npm run deploy      # builds web/ and deploys the Worker
```

## How it works

- `src/engine.js`: pure rules: free-game gate, plan extension, scoring, prize rules (all / at least N / one question).
- `src/worker.js`: API. Fans never receive answers or prize contents before close. A cron every 5 minutes closes due games, scores players and grants prizes (idempotent).
- `src/payments.js`: Bachs checkout and signed webhook. Only the webhook credits a plan.
- `src/clerk-auth.js`: verifies Clerk session tokens against the instance JWKS.

Creator games (spin the bottle, flip & match, spot the difference) run from one JSON per creator: see `web/public/games/README.md`.

Not in v1: media uploads (prize and cover images are links), chat, bonus rounds.

## Deploys

Cloudflare Workers Builds deploys every push to `main` (build command `npm run build`, default deploy command).
`wrangler deploy` runs `scripts/migrate-before-deploy.sh` first (the `build` in `wrangler.jsonc`), so new migrations reach the live database before the code. Preview branches skip it.
