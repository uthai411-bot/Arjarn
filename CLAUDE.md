# AJARN Demo — project context

WHAT THIS IS: A demo learning web app for 4 children (ages 5, 7, 10, 12).
Each child picks a dream career (Doctor or IT Engineer) and follows an
illustrated journey of missions (mini-lesson + activity + quiz) with an
AI tutor called AJARN. Parent dashboard behind a PIN.

CORE PRINCIPLE — careers are configuration, never code:
All career content lives in src/content/careers.json (stages, missions,
quizzes per age tier). Adding a career must require ZERO code changes.
Age tiers: explorer (4-6), discoverer (7-9), builder (10-12).
Builder tier has difficulty bands: band A (~10y) and band B (~12y).

STACK: Next.js 16 (App Router) + TypeScript + Tailwind CSS v4. Claude API
called ONLY from a server route (src/app/api/tutor/route.ts) using
ANTHROPIC_API_KEY from env. Model: claude-sonnet-4-6. All user data in
localStorage under key "ajarn.profiles" (no backend, no accounts).
Note: this project was scaffolded on Next.js 16, not 14 as originally
drafted — params/searchParams in page.tsx are async (must be awaited).

LANGUAGES: UI strings in a simple i18n dictionary (th/en), Thai default.
Tutor replies in the language the child writes.

CHILD SAFETY (hard rules, enforced in the tutor system prompt and UI):
- Topic fence: schoolwork, the two careers, safe general curiosity only.
- Never ask for or store personal info in chat; never suggest keeping
  secrets from parents; first-aid content always says "get an adult" first.
- Tutor GUIDES, never answer-dumps: explain one step, ask the child to try.
- All chat transcripts visible in the parent dashboard.
- Gentle session end after ~20 minutes ("good stopping point!").

QUALITY BAR: kid-friendly, joyful, big touch targets, works great on a
tablet browser. Celebrations on every completed mission. No dark patterns.
