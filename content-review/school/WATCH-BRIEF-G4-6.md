# Brief: rewrite a whole Grade 4–6 course as video-centred, big-sibling levels

Children aged 9–12, Thai children learning in English: clear, easy English (sentences ≤ 16 words), but not babyish.
Read first: CLAUDE.md, docs/pedagogy-g1-g3.md (same level shape), content-review/school/EPISODE-BRIEF.md, the `Watch`
type in src/lib/school/types.ts, and one finished Grade 3 topic of your subject (public/school/g3-<subject>.json t01)
for the shape to match.

## Per topic (every topic that has no `watch` yet)
Rewrite `quest`, `episode` (15–20 lines), `story` and `teach` (16–28 beats, 2 parts, at least 3 asks), and add `watch`
(mission, 3–4 questions, one move break). Do not change practice, check, lesson, goals, ids or titles. Change a
`facts` line only if it refers to the old story.

## Variety and age
- Rotate openings: mystery, predict-then-check, spot the mistake, teach the robot, real-life problem, investigation,
  design challenge, would-you-rather, experiment (safe; "get a grown-up" when anything could hurt), unfinished story.
  Never the same twice in a row, each at most 3 times per course. No "friends log into a game" opening.
- Teacher talks like a kind older brother or sister. For this age: ask for reasons ("how do you know?"), let the child
  predict and explain, show a common mistake and fix it, link to real life. No countdown or loss pressure.
- Facts, maths, spelling and science must be correct; re-read every answer key.

## Videos
public/school/media/<course>.json, keyed by topic id: {"photos":[...],"videos":[{id,title,channel,checked,minutes?}]}.
Every topic should have 1–3 videos that teach THAT topic's goals. Under 8 minutes preferred, never over 12.
Keep existing photos and videos if they fit. Only channels in TRUSTED_CHANNELS (scripts/verify-media.mjs); do not add
channels. Search with: node scripts/yt-search.mjs "query" "query2" (do not use the web search tool). Confirm every new
id with YouTube oEmbed (channel = returned author_name exactly, checked 2026-12-14); never guess an id. User-Agent
"BotopiaMediaBot/1.0", no personal details.
- Do not fetch captions or transcripts, and do not call YouTube's internal APIs. If YouTube asks you to prove you are
  not a bot or refuses requests, stop searching, finish the writing and list the topics still without video.
- Pick clips that are clearly FOR CHILDREN and clearly about the goal. Reject teacher-training or activity-description
  clips, product demos, Shorts, compilations, and titles that only loosely relate. No clip is better than a wrong one.

## Watch questions
Nobody can watch the videos, so mission and questions must rest on the level's own goals and lesson, never on details
assumed to be in the clip, and must not say "the video showed".

## Finish
Work in small batches and save as you go; use your own uniquely named scratch files. Run
`node scripts/verify-school.mjs <id>` and `node scripts/verify-media.mjs`, then
`git checkout -- public/school/index.json public/school/media/index.json`, and commit only your course and media
files (message ends "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"). No push, deploy or servers.
Report briefly: branch, commit, topics done, topics without video, doubts.

## Notes from Grade 4
- A topic with no video: its mission says think or say aloud, never "watch" or "listen".
- Math Antics is trusted; oEmbed names it `mathantics`, which is already on the list.
- YouTube search has been refusing requests at times. Reuse good clips already in other public/school/media files where
  they fit the goal; search gently (one query at a time) and stop at the first refusal.
