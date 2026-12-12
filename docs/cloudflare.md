# Botopia on Cloudflare

Address: **https://botopia.samud.ai** (worker `botopia`, custom domain in `wrangler.jsonc`; the zone
samud.ai is in the same Cloudflare account). `botopia.<account>.workers.dev` stays on as well. The
old address `ajarn.<account>.workers.dev` only redirects here (see "Moving to botopia.samud.ai").

The site is a static Next.js export: every page is a ready-made file in `out/`, which Cloudflare
serves without running any code. That keeps it inside the free Workers plan, whose 10 ms CPU limit
per request a server-rendered Next.js page can't meet (Error 1102). `worker.ts` runs only for the
paths in `wrangler.jsonc` `run_worker_first`: `/api/*` (rooms, tutor, quiz) and the family-game
pages `/botopia/play/*` and `/botopia/game/*`, which all share one ready-made page that reads the
owner and id from the address (`src/components/botopia/UrlRoutes.tsx`).

Rules for pages that come from this: a dynamic route needs `generateStaticParams` (it is built for
every value ahead of time), and pages read `?query` values in the browser (`useSearchParams` inside
`<Suspense>`), never from server `searchParams`. Route handlers (`route.ts`) are left out of the
static build; add any new API to `worker.ts` too, with its logic in `src/lib/api/`.

Play-together rooms live in a Durable Object (`RoomsHub`, `src/lib/together/hub-do.ts`), one per
family, that runs the same room code as the home computer (`src/lib/together/rooms.ts`).

Cloud accounts (families, sign-in, cloud saves) live in the `Accounts` Durable Object with SQLite
storage (migration `v3`); see [accounts.md](accounts.md). Every `/api/*` path except `/api/account/*`
needs a signed-in family member.

## Commands

| Command | What it does |
|---|---|
| `npm run cf:build` | Static export into `out/` (`scripts/cf-build.mjs`): fixes Next's prefetch file names for a plain file host, adds `out/_headers`, refuses to finish if an Anthropic key is in any file or the site is over Cloudflare's file limits. |
| `npx wrangler dev` | Runs the built site locally (http://localhost:8787) with the worker and rooms. |
| `npm run cf:deploy` | Builds, then publishes the site (worker `botopia`, `wrangler.jsonc`). |
| `npm run cf:deploy:redirect` | Publishes the old-address redirect (worker `ajarn`, `wrangler.redirect.jsonc`). |
| `npm run gen:icons` | Redraws the app icons (`scripts/gen-icons.mjs`: SVG, PWA PNGs, Apple touch icon, favicon). |

## First deploy

1. `npx wrangler login` (opens the browser; sign in to Cloudflare).
2. `npx wrangler secret put ANTHROPIC_API_KEY` (paste the key when asked; it is never in the code).
   This needs the worker to exist; if Wrangler says so, deploy first and run it again.
3. Optional but recommended: `npx wrangler secret put ADMIN_RESET_TOKEN` (a long random value) for the
   owner admin reset in [accounts.md](accounts.md).
4. `npm run cf:deploy`. The site is at https://botopia.samud.ai (and `https://botopia.<account>.workers.dev`).
5. Optional (sign-in already protects the AI teacher and rooms): lock it to the family: Cloudflare dashboard → Workers & Pages → botopia → Settings → Domains &
   Routes → `workers.dev` → **Enable Cloudflare Access**, then add the family's email addresses to
   the Access policy (Zero Trust → Access → Applications). Do the same for Preview URLs, and add an Access application for `botopia.samud.ai`
   (Zero Trust → Access → Applications → Self-hosted).

## Moving to botopia.samud.ai

No saves move: saves live in each browser and are tied to the address, so everyone starts from zero
on the new address (cloud accounts are coming separately). The old rooms and the AI budget counter
also start from zero, because the new worker has its own Durable Objects.

### Why a separate redirect worker

Static files are served without running `worker.ts` (only the `run_worker_first` paths run it).
The worker can't see the host before that choice, so redirecting the old host from `worker.ts`
would need `run_worker_first: true` for every path, and then **every** request on the new domain
(each page plus ~20 JS/CSS chunks, Pyodide files, sounds) would count against the free plan's
100,000 worker requests a day, while static file requests are free and unlimited. A Cloudflare
Redirect Rule can't do it either: Rules work only on your own zones, and `*.workers.dev` is not one.

So the old worker name `ajarn` (which owns `ajarn.<account>.workers.dev`) becomes a tiny worker
(`redirect-worker.ts`) that answers every request with a **301** to the same path and query on
https://botopia.samud.ai, and the site itself is the worker `botopia`. New-domain traffic stays
free static files; only visits to the old address run code. `worker.ts` also redirects the old
host on its own worker-first paths, as a fallback.

### Steps for the owner (once, in this order)

1. `npx wrangler login`.
2. `npm run cf:deploy`. This creates the worker `botopia` and attaches the custom domain
   botopia.samud.ai (Cloudflare adds the DNS record and certificate; give it a few minutes). If
   Wrangler says the hostname already has a DNS record, delete that record for `botopia` in the
   samud.ai zone (DNS → Records) and deploy again.
3. `npx wrangler secret put ANTHROPIC_API_KEY` (asks for the key; secrets belong to a worker, so the
   new worker needs it again). Without it the AI teacher answers "napping".
4. Lock the new site to the family **before** sharing the link: Zero Trust → Access → Applications
   → Add → Self-hosted, domain `botopia.samud.ai` (and a second one for
   `botopia.<account>.workers.dev`, or turn that one off), with the same family-email policy as the
   old app. Also Workers & Pages → botopia → Settings → Domains & Routes → `workers.dev` and
   Preview URLs → **Enable Cloudflare Access**.
5. Open https://botopia.samud.ai and check: the hub loads, the AI teacher answers, Team rooms work.
6. `npm run cf:deploy:redirect`. This replaces the old `ajarn` worker with the redirect. Wrangler
   applies migration v3, which **deletes the old worker's rooms and AI-budget Durable Objects and
   their data** (it can't be undone; nothing in them needs keeping). The old Access application on
   `ajarn.<account>.workers.dev` can stay: family members sign in there once and are then sent on.
7. Check: `curl -sI https://ajarn.<account>.workers.dev/botopia?x=1` shows `301` and
   `location: https://botopia.samud.ai/botopia?x=1`. (While Access still guards the old address,
   curl sees Access's sign-in redirect instead; check in a signed-in browser, or remove that Access
   application, since nothing is left behind it.)

Nothing else is needed in the dashboard: no Redirect Rule, no Page Rule, no extra route.

## Saves

Saves now live in the cloud, per child (see [accounts.md](accounts.md)); each browser keeps an offline
copy. Saves from before cloud accounts are not moved over. The export/import buttons remain only on
the demo-mode parent page.
