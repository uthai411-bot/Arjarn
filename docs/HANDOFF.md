# Botopia — handoff (2026-12-13)

Live: https://botopia.samud.ai (Cloudflare Worker "ajarn"), branch `feature/botopia`, last deployed
version 3c7d26e8 (commit f3427e7). Working tree clean, everything pushed.

## Update 2026-12-13 (later the same day)
- **Grade 10 written and live (64 courses)**: g10-thai, g10-social and UK IGCSE year 2 (uk-math 16, uk-addmath 17 incl.
  vectors, uk-english 16, uk-literature 15, uk-biology 16, uk-chemistry 16, uk-physics 16, uk-cs 16 topics), all with map
  overlays. Maths/science/English 12 practice per level, CS/Thai/Social 8. Brief: `content-review/school/G10-BRIEF.md`.
  **Remember:** commit `public/school/index.json` after adding courses (agents restore it; the build does not regenerate it).
- **Thai read-aloud in the Niwat voice** (parent's choice, edge-tts route, unofficial): `/api/tts` (signed-in members only,
  cached 30 days) → `src/lib/tts/` (Sec-MS-GEC port of edge-tts drm.py v2 + websocket protocol), client
  `src/lib/school/server-voice.ts`; falls back to the device voice on any failure. Demo mode = device voice (no session).
  If Microsoft changes the token/version, update `CHROMIUM_FULL` / the port and run `npm run verify:tts -- --live`.
- Teacher-check lists for the G10 courses were reported to the parent in chat (literature quotes from memory, Thai ม.4
  วรรณคดีวิจักษ์ list incl. มัทนะพาธา, 0500/0475 exam details, social dates/figures, etc.).
- Photos/videos (Look!/Watch) cover G1–G10 maths/science/social in all tracks (469 photos, 341 videos). Not done: addmath, CS, AP CSP, Thai, English, literature. Videos were picked by title, not watched: a parent/teacher should preview them.
- Grade 10 is complete: all UK, US and Thai IPST (ม.4) courses plus shared Thai and Social (73 courses ready). G10 courses await teacher review.

## What is live now
- **School G1–G9 complete**: 54 courses (6 subjects × 9 grades), all with map overlays
  (`public/school/map/*.json`, 54/54 OK). G10–G12 (75 courses in the catalog) not written yet.
- **Deeper practice**: maths, science and English G3–G9 have 12 practice questions per level
  (some 13–15). Levels with ≥10 questions play the whole set and show the written lesson as
  "📒 Class notes" (worked examples) after the cartoon class — `quizOf`/`buildSteps` in
  `src/components/school/TopicView.tsx`. verify-school allows 5–15 practice (G1–2: 5–8), 8–18 topics.
- **G6 maths unit 6 "Thai-programme practice"** (t15–t18): complex fractions, missing numbers/x with
  fractions, working backwards with squares/rectangles, tiles & cost. Built from the parent's I-STEP
  worksheets (skills only; questions original).
- **Working board + "teacher checks my working"** (`docs/working-board.md`): board on School practice and
  prep; AI check (one image) on School practice and prep review only; 3 checks/question, 15/child/day
  (AiQuota DO); parent transcript shows a thumbnail. `npm run verify:board` (52 checks).
- **Huawei Browser support**: it hides WebCrypto and has no speechSynthesis.
  - `src/lib/account/pbkdf2-js.ts`: plain-JS PBKDF2/SHA-256 fallback (verified byte-identical) so sign-in
    and demo PIN work there (slower, ~5–15 s).
  - `src/components/common/NoVoiceNotice.tsx`: notice on child pages when the browser can't read aloud.
  - `/check`: device check page (cookies, server, key speed, voices, Thai/English sound test).
  - Sign-in never hangs: `afterSignIn` opens the page after 8 s even if the first sync is slow.
- Earlier this period: prep set pages no longer prefetch 100 sets (taps were jammed on phones);
  "Saved ☁️" toast shows 2.5 s at bottom-left.

## Waiting on the parent
- Huawei phone: try signing in again (fallback is live). Huawei tablet: install Google Chrome +
  "Speech Services by Google", then test sound at /check in Chrome. If still silent, the option is
  server-side TTS (Google Cloud / Azure Thai voices) — needs the parent's own account + cost estimate.
- Teacher review lists (flagged by the writers): G7–G9 Thai placement/literature details, Social dates and
  current figures, English quotations from memory, rounded/illustrative science data, a few questions
  slightly above level (see the agents' notes summarised in chat; e.g. g6-math t10-p12 rounds up to whole
  tins, t08-p11 expands −2(3a − 4); g9-math t07-p11 x ≥ 5; g9-math t14-p12 conditional probability).
- Owner to-dos from before: create the family account on the site; optionally set ADMIN_RESET_TOKEN;
  teacher review of Scientist career content; spot-check the lesson video list; membership business setup
  before turning `MEMBERSHIP_ENABLED` on.

## Not started / next ideas
- School G10–G12 (75 courses): start with g10-thai, g10-social, then UK IGCSE year 2 (math, addmath,
  english, literature, biology, chemistry, physics, cs), then US / Thai tracks. Brief:
  `content-review/school/COURSE-BRIEF.md` (extend for 10–16 topics and exam-board depth). Practice 12/level
  for maths/science/English from the start.
- G1–G2 still 5–8 questions per level (by the parent's request: G3+ only).
- Optional: Thai-programme practice units for other grades (like g6-math u6) if the parent sends more
  worksheets.
- iPad/Android app: deferred until content is complete. R2 for media only when near the file limit
  (currently 3,073 files / 20,000; the parent creates the bucket).

## How to work (rules that keep applying)
- Report to the parent in Thai. Read CLAUDE.md (child safety, i18n rules).
- Browser tests: demo mode only (`ajarn.mode="demo"`) on your own dev server port (not 3000, never real
  saves); clean storage from `/manifest.json`; stop only processes you started. A child's real save
  exists on this machine.
- Checks before deploy: `npx tsc --noEmit` (ignore `.next/dev/types`), `npx eslint src scripts worker.ts
  --quiet`, `node scripts/verify-school.mjs`, `npm run -s verify:botopia|accounts|schedule|membership|
  i18n|media|careers|board`.
- Deploy (the parent authorised deploying finished work): `npm run -s cf:build` then `npx wrangler deploy`.
  After builds restore generated files: `git checkout -- src/lib/botopia/islands/ public/school/index.json
  public/school/media/index.json`.
- Never handle secret values (the parent sets them with `npx wrangler secret put`). No new npm packages
  without asking. Never commit .env*. Commits end with the Co-Authored-By line.
- Leftover agent worktrees under `.claude/worktrees/` (all merged) can be cleaned up.

## 2026-12-13 — G11 and the Grade 1–3 redesign
- G11 live: UK, IB, Thai and social courses. Not yet written: g11-us-{calcab,physics1,chemistry,englang,csa,ushistory}, g11-th-{math,physics,chemistry,biology} (parked by the parent's newer request).
- Parent's priority: Grade 1–3 EP maths, science, English, computing (NOT social) rewritten as video-centred, big-sibling levels. Design: docs/pedagogy-g1-g3.md; agent brief: content-review/school/WATCH-BRIEF.md; new `watch` topic field (WatchTalk.tsx). Pilot (t01 of maths/science/English) is live.
- 2026-12-14: all 163 Grade 1–3 EP maths/science/English/computing levels have `watch` (live). 43 have no video yet (mostly computing and g1-english/science; the session's web-search quota ran out). Open parent decision: add "BBC Bitesize for Teachers" to TRUSTED_CHANNELS. Waiting for the parent's review before other subjects/grades.
- 2026-12-14: videos filled: 162/163 Grade 1–3 levels have one (118 have 2–3); only g1-computing t10 has none. Trusted list grew at the parent's request (BBC Bitesize for Teachers + large children's channels, CodeAI = Code.org). Search helper: scripts/yt-search.mjs. No video has been watched by a person.

## 2026-12-14: Grades 4–6 video-centred levels (math, science, english, computing)
- Live. Brief: content-review/school/WATCH-BRIEF-G4-6.md. Each grade was reviewed by a second agent. No clip was watched.
- Some topics still have no video (mostly G5 science/computing; G5 Python). Khan Academy Python clips for G5 wait for
  the parent's yes (made for older pupils).
- verify-school does not yet check every picture shape; it now checks tables.
- Do not fetch YouTube captions: YouTube answered with a bot check.

## 2026-12-14: planet-and-space science units and game links
- G2–G9 science have a last unit "Our planet and space" (4 topics each, 32 in all); brief: content-review/school/EARTH-SPACE-BRIEF.md.
- Computing G3–G11 end screens link into the Botopia game: src/lib/school/game-links.ts + components/school/GameBreak.tsx.
- Nobody has watched the videos of these units.

## 2026-12-15: caption scan, replaced clips, all 129 courses written
- Caption scan of all site videos: results in content-review/school/video-profanity-scan.tsv (later rows for an id win). 5 clips replaced or removed. Still open: 3 clips with "crap" (Yocja_N5s1I g7-social, sohXPx_XZ6Y g8-social, Q-mkVSasZIM g10-social); the 558 clips of the first pass were not searched for "crap"; 9 clips with no transcript (G1–G3 mostly, NEsGX1ck2F4 g6-english) need a person.
- New rule for new clips: read the English transcript in full via the watch page's transcript panel (add ?hl=en&gl=US&persist_hl=0&persist_gl=0).
- All 129 School courses now exist (G11 US/Thai and all G12 written this session, no videos yet, no teacher review, never opened in the app). 492 → about 380 levels still without video: Thai-language subjects (no Thai channel on the trusted list; candidates ThaiPBS Kids, OBEC Channel, ครูตู้ DLTV, ECT MEDIA await the parent's yes), Thai-specific social topics, some computing/English levels.
- Business study for selling packages and language learning: docs/business-study-th.md. Package names and a self-signup flow for teens 13+ are proposed, not built.
