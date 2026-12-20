# Brief 5: find a good video for every topic that has none (EP courses G1–G6)

Project D:\AI\Code\ajarn-demo (Botopia School). Children aged 6–12, Thai children learning in English. Your task names the
courses you own (2–3 courses, e.g. g1-math g2-math g3-math).

## What to do
For each of your courses, list the topics with no video in `public/school/media/<course>.json` (keyed by topic id:
`{"photos":[...],"videos":[{id,title,channel,checked,minutes?}]}`). Find 1 (at most 2) clips per such topic that clearly teach
THAT topic's goals (read the topic's `goals`, `title` and `lesson` in `public/school/<course>.json`). Also fix a topic whose
only video is clearly wrong for its goals or its age.

## Rules (read these files first)
- `content-review/school/VIDEO-FILL.md` and the "Videos" and "Notes from Grade 4" parts of `content-review/school/WATCH-BRIEF-G4-6.md`: same rules.
- Trusted channels only: the list `TRUSTED_CHANNELS` in `scripts/verify-media.mjs`. Do not add channels.
- Search gently, ONE query at a time, with `node scripts/yt-search.mjs "query"` (wait a few seconds between queries; do not use the web search tool;
  do not fetch captions or transcripts and do not call YouTube's internal APIs). If YouTube refuses or asks for proof you are not a bot, stop searching, and list what is still missing.
- Confirm every new id with YouTube oEmbed: `https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=ID` — `channel` must equal the
  returned `author_name` exactly; `checked` = "2026-12-20"; `title` = the returned title; set `minutes` from the search listing. Never guess an id.
  User-Agent "BotopiaMediaBot/1.0", no personal details.
- Reuse good clips already used in other `public/school/media/*.json` files when they fit the goal (fastest, already audited).
- Fit: right age (G1–2 ages 6–8, G3–4 ages 8–10, G5–6 ages 10–12), prefer under 6 minutes, never over 12, English-language, made for learners,
  clean language (no crude words, nothing scary, not mainly selling something). Reject: Shorts, compilations of many topics, teacher-training or
  activity-description clips, GCSE/A-level clips for primary children, clips about a different grade's topic, titles that only loosely relate.
- No clip is better than a wrong one. Many new topics (English writing, speaking and listening, computing "IT toolkit", unusual science)
  may have no good trusted clip: that is fine, list them.
- Edit ONLY `public/school/media/<course>.json` for your courses (keep existing entries and their order unless you reorder to put a better clip first).
  Do NOT edit `public/school/<course>.json` (other agents are writing in them). No git, no builds, no servers.

## Finish
1. `node scripts/verify-media.mjs` must pass for your files (it may rewrite `public/school/media/index.json`; that is expected).
2. Write `content-review/curriculum-gap/videos-<first course>.md` (use the first course id in your list) with a table: course, topic id, topic title, video id, title,
   channel, minutes, and a one-line reason it fits the goals; then a list of topics still without a video and why.
3. Final message (short): per course, topics given a video / total topics still without; any weak fits; anything refused by YouTube.
