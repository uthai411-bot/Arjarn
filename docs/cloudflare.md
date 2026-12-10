# AJARN on Cloudflare

The site runs on Cloudflare Workers through the OpenNext adapter (`@opennextjs/cloudflare`).
Play-together rooms live in one Durable Object (`RoomsHub`, `src/lib/together/hub-do.ts`) that
runs the same room code as the home computer (`src/lib/together/rooms.ts`).

## Commands

| Command | What it does |
|---|---|
| `npm run cf:build` | Builds the site for Cloudflare and strips server secrets from the bundle (`scripts/cf-strip-env.mjs`). |
| `npm run cf:preview` | Builds, then runs it locally with Wrangler. |
| `npm run cf:deploy` | Builds, then publishes to Cloudflare. |

## First deploy

1. `npx wrangler login` (opens the browser; sign in to Cloudflare).
2. `npx wrangler secret put ANTHROPIC_API_KEY` (paste the key when asked; it is never in the code).
   This needs the worker to exist; if Wrangler says so, deploy first and run it again.
3. `npm run cf:deploy`. Wrangler prints the address, like `https://ajarn.<account>.workers.dev`.
4. Lock it to the family: Cloudflare dashboard → Workers & Pages → ajarn → Settings → Domains &
   Routes → `workers.dev` → **Enable Cloudflare Access**, then add the family's email addresses to
   the Access policy (Zero Trust → Access → Applications). Do the same for Preview URLs.

## Moving saves

Saves live in each browser and are tied to the address. On the old address: parent page → export.
On the new address: parent page → import. The export carries profiles, transcripts, Botopia saves,
game progress, settings and the chat log; set a new parent PIN on the new address.
