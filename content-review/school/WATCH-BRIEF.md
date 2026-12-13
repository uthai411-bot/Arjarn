# Brief: rewrite a whole Grade 1–3 course as video-centred, big-sibling levels

Project D:\AI\Code\ajarn-demo. Children aged 6–9, Thai children learning in English: use very easy English.
Read first: CLAUDE.md, docs/pedagogy-g1-g3.md (follow it), content-review/school/EPISODE-BRIEF.md, the `Watch` type in
src/lib/school/types.ts, and the finished pilot: topic t01 of your course (match its quality; do not change t01).

## Per topic (every topic that has no `watch` yet)
Rewrite `quest`, `episode` (15–18 lines), `story` and `teach` (15–26 beats, 2 parts, at least 3 asks), and add `watch`
(mission, 3 questions, one move break). Do not change practice, check, lesson, goals, ids or titles. Change a `facts`
line only if it refers to the old story.

## Variety (the parent's main complaint was "the same pattern every time")
- Rotate the openings; never the same pattern twice in a row, each used at most 3 times per course:
  mystery, predict-then-check, spot the mistake, teach the robot, real-life errand, treasure hunt,
  would-you-rather, build it, safe mini experiment with a grown-up, story with a missing ending.
- No "friends log into a game" opening. Vary the first speaker, the place (kitchen, market, garden, bus,
  beach, night sky…) and the move break.
- Teacher talks like a kind older brother or sister. Praise effort and strategy. Real things before symbols.
  No countdown or loss pressure. Experiments are safe and start with "get a grown-up" when anything could hurt.
- Facts, maths, spelling and science must be correct; re-read every answer key.

## Videos
public/school/media/<course>.json, keyed by topic id: {"photos":[...],"videos":[{id,title,channel,checked,minutes?}]}.
The FIRST video of each topic is the one the level plays: ideally under 6 minutes and right for ages 6–9.
Keep existing photos and videos (reorder if a better one is already there). Only trusted channels listed in
scripts/verify-media.mjs; confirm every new id with YouTube oEmbed (channel = returned author_name, checked
2026-12-13); never guess an id. If nothing suitable exists, leave it out and say so. User-Agent
"BotopiaMediaBot/1.0", no personal details. Watch questions must be answerable from the idea itself, because
nobody here can watch the video.

## Finish
Work in small batches and save as you go; use your own uniquely named scratch files. Run
`node scripts/verify-school.mjs <id>` and `node scripts/verify-media.mjs`, then
`git checkout -- public/school/index.json public/school/media/index.json`, and commit only your course and media
files (message ends "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"). No push, deploy or servers.
Report briefly: branch, commit, topics done, topics without video, doubts.
