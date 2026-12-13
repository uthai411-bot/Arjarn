# Botopia on Cloudflare

Address: **https://botopia.samud.ai** (the worker keeps its old name `ajarn`; custom domain in
`wrangler.jsonc`; the zone samud.ai is in the same Cloudflare account). The old address
`ajarn.<account>.workers.dev` is switched off (`"workers_dev": false`).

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
| `npm run gen:icons` | Redraws the app icons (`scripts/gen-icons.mjs`: SVG, PWA PNGs, Apple touch icon, favicon). |

## First deploy

1. `npx wrangler login` (opens the browser; sign in to Cloudflare).
2. `npx wrangler secret put ANTHROPIC_API_KEY` (paste the key when asked; it is never in the code).
   This needs the worker to exist; if Wrangler says so, deploy first and run it again.
3. Optional but recommended: `npx wrangler secret put ADMIN_RESET_TOKEN` (a long random value) for the
   owner admin reset in [accounts.md](accounts.md).
4. `npm run cf:deploy`. The site is at https://botopia.samud.ai .
5. Optional (sign-in already protects the AI teacher and rooms): lock it to the family: Cloudflare dashboard → Workers & Pages → ajarn → Settings → Domains &
   Routes → `workers.dev` → **Enable Cloudflare Access**, then add the family's email addresses to
   the Access policy (Zero Trust → Access → Applications). Do the same for Preview URLs, and add an Access application for `botopia.samud.ai`
   (Zero Trust → Access → Applications → Self-hosted).

## Moving to botopia.samud.ai

The owner chose to move the existing worker rather than create a new one: the worker `ajarn` simply
gained the custom domain botopia.samud.ai. Same secrets (ANTHROPIC_API_KEY stays), same Durable
Objects (the AI budget counter carries on); migration v3 only adds the Accounts object.

No saves move: old saves lived in each browser, and everyone starts from zero with cloud accounts.

The old address `ajarn.<account>.workers.dev` was switched off on the owner's request
(`"workers_dev": false` in wrangler.jsonc); it no longer serves anything. No redirect: that would
need the worker to run on every request, which uses the free plan's daily worker requests.

### Steps (once)

1. `npm run cf:deploy`. Cloudflare adds the DNS record and certificate for botopia.samud.ai (give it
   a few minutes). If Wrangler says the hostname already has a DNS record, delete that record for
   `botopia` in the samud.ai zone (DNS → Records) and deploy again.
2. Optional: `npx wrangler secret put ADMIN_RESET_TOKEN` (see accounts.md).
3. Optional: Cloudflare Access for botopia.samud.ai (Zero Trust → Access → Applications →
   Self-hosted). Sign-in already protects the AI teacher, rooms and saves.
4. Open https://botopia.samud.ai: sign-up, a child's sign-in, the hub, the AI teacher, Team rooms.

## Saves

Saves now live in the cloud, per child (see [accounts.md](accounts.md)); each browser keeps an offline
copy. Saves from before cloud accounts are not moved over. The export/import buttons remain only on
the demo-mode parent page.

## School photos and videos

Lesson photos (Wikimedia Commons, free licences, credited on /school/credits) are stored with the site
under `public/school/media/img/` and listed in `public/school/media/<courseId>.json`; videos are
YouTube ids played through `youtube-nocookie.com`. `npm run verify:media` checks both. There is no
Content-Security-Policy today; if one is ever added, it needs `frame-src https://www.youtube-nocookie.com`
(and the media host below in `img-src`, if the photos move).

### Moving the photos to R2 later (config only)

Every photo URL goes through `mediaUrl()` in `src/lib/school/media.ts`, which puts one base in front
of the relative paths stored in the overlays (default `/school/media/img/`). To serve the photos from
a Cloudflare R2 bucket instead:

1. Create an R2 bucket (e.g. `botopia-media`) and connect a custom domain such as
   `media.botopia.samud.ai` (R2 → bucket → Settings → Custom Domains).
2. Upload the folder, keeping the paths: `public/school/media/img/*` → bucket root
   (e.g. `npx wrangler r2 object put botopia-media/g2-science/t08-ammonite.webp --file ...` per
   file, or rclone / the dashboard for the whole folder). Add a Cache-Control rule if wanted.
3. Build with `NEXT_PUBLIC_MEDIA_BASE=https://media.botopia.samud.ai/` (e.g. in `.env.production`
   or the build command) and deploy. The overlays need no change.
4. If a CSP exists by then, allow that host in `img-src`. Once the live site shows the photos from
   R2, the folder can leave `public/` (keep `verify:media` pointed at a local copy, or relax its
   file-exists check).
