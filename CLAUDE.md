# Botopia — project context

WHAT THIS IS: Botopia (formerly "AJARN"; address https://botopia.samud.ai) —
a learning web app for 4 children (ages 5, 7, 10, 12): the Botopia robot-
coding game, Botopia School (Grade 1–12) and the career journey below.
The AI tutor character keeps the name AJARN; internal localStorage keys stay
"ajarn.*".
The career journey: a demo learning path for the same 4 children.
Each child picks a dream career (Doctor, IT Engineer or Scientist) and follows an
illustrated journey of missions (mini-lesson + activity + quiz) with an
AI tutor called AJARN. Parent area behind the parent's sign-in (PIN only in demo mode).

PRODUCT VISION — a real curriculum, not a taste of one: the roadmap is
designed so that a child who plays through every stage from their
starting age up to young_adult (age 22) ends up with the real subject
knowledge of that career track (school + university-level, Oxford entry
requirements-aligned), not just an engaging demo. This app is meant to
work as a legitimate self-paced "personal professor" alternative to
school for that knowledge — with one hard exception: careers that
require formal accreditation/licensing (e.g. becoming a licensed doctor
requires accredited medical school, licensing exams, and supervised
residency) are represented in Career.futurePath as required real-world
next steps the app explicitly cannot substitute for, never claimed as
completable in-app. Careers with no licensing requirement (e.g. IT
Engineer) can be framed as a genuine self-taught path all the way through.

CORE PRINCIPLE — careers are configuration, never code:
All career content lives in src/content/careers.json (stages, missions,
quizzes per age tier). Adding a career must require ZERO code changes.
Age tiers: explorer (4-6), discoverer (7-9), builder_a (10-11),
builder_b (12), teen_a (13-15), teen_b (16-18), young_adult (19-22 —
the last playable tier, university-level subject-stages per career).

STACK: Next.js 16 (App Router) + TypeScript + Tailwind CSS v4. Claude API
called ONLY from a server route (src/app/api/tutor/route.ts) using
ANTHROPIC_API_KEY from env. Model: claude-sonnet-4-6. Cloud accounts
(docs/accounts.md): one parent account per family + child profiles, each
with username + password; data lives in the Accounts Durable Object
(per-child cloud save) and localStorage is the offline cache. Demo mode
(ajarn.mode="demo", ".demo" keys) needs no account and never syncs.
Hosted at https://botopia.samud.ai (Cloudflare Worker "ajarn", static
export; see docs/cloudflare.md).
Note: this project was scaffolded on Next.js 16, not 14 as originally
drafted — params/searchParams in page.tsx are async (must be awaited).

LANGUAGES: UI strings in a simple i18n dictionary (th/en), Thai default.
Tutor replies in the language the child writes.
Rule: when English is chosen, every heading, title, toast, empty state,
error, confirm and aria-label is English (and the same for Thai).
Which language drives what:
- Parent area (demo /parent and the cloud parent area, plus the sign-in
  pages and the cloud-sync toast on a parent's device): the parent's
  choice, ajarn.account.lang, via useLang() in components/account/ui.tsx.
- Child-facing pages (home, journey, trophies, School chrome, prep,
  schedule pill/cards): the child's profile.language.
- English by design: Botopia game text; the EP-style School subjects;
  proper names (Botopia, AJARN, nicknames). Thai by design: lesson content
  of the Thai subject and the Thai-programme prep papers. The chrome around
  them follows the language above.
Pair strings with tx(lang, th, en) or {th, en}; `npm run verify:i18n`
(scripts/check-i18n.mjs) fails on unpaired Thai text. Exceptions go in
scripts/i18n-allowlist.json, each with a reason.

CHILD SAFETY (hard rules, enforced in the tutor system prompt and UI):
- Topic fence: schoolwork, the journey careers, safe general curiosity only.
- Never ask for or store personal info in chat; never suggest keeping
  secrets from parents; first-aid content always says "get an adult" first.
- Tutor GUIDES, never answer-dumps: explain one step, ask the child to try.
- All chat transcripts visible in the parent dashboard.
- Gentle session end after ~20 minutes ("good stopping point!").

QUALITY BAR: kid-friendly, joyful, big touch targets, works great on a
tablet browser. Celebrations on every completed mission. No dark patterns.
The parent decides how strongly the game pulls a child back (decision 2026-12-18): the default is gentle (no
streak, no timers, break suggestion after 20 min). Stronger rewards (daily chest, days-in-a-row chain, bigger
mini-game rewards) and the break length are optional per-child switches on the parent page (save.motivation,
src/lib/botopia/motivation.ts). Learning points and a family ranking are on by default (parent's decision 2026-12-26;
rules in src/lib/school/points.ts, family switch settings.ranking): points only go up, every grade earns the same, the
week starts again on Monday, siblings see points only. A ranking beyond one family needs consent rules and server-side
counting first. Never add real-money purchases, random-paid loot or pressure timers.
