# Brief: give every Grade 1–3 level good videos

Courses: your task names the subject; do g1, g2 and g3 of it. Files: public/school/media/<course>.json
(keyed by topic id: {"photos":[...],"videos":[{id,title,channel,checked,minutes?}]}).

Goal (the parent's words): every level has a video, and a level may have more than one. So:
1. Every topic with no video gets at least one.
2. Where the first video is too hard (made for much older pupils), too long, or covers only part of the topic,
   put a better one first or add videos that cover the rest. The level lists all of a topic's videos in order.
3. Up to 3 videos per topic; add a second only when it adds something (another part of the topic, or a song).

Choosing: children aged 6–9, Thai children learning in English. Prefer clips under 6 minutes (never over 10),
made for this age, from channels in TRUSTED_CHANNELS (scripts/verify-media.mjs), and among good matches the one
with more views. Search with: node scripts/yt-search.mjs "query" "query2"  (the web search tool's quota is used up;
do not use it). Do not add channels yourself; if a gap can only be filled from an untrusted popular channel, list it
in your report. Confirm every new id with YouTube oEmbed
(https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=ID): channel = the returned
author_name exactly, checked = 2026-12-14. Never guess an id. User-Agent "BotopiaMediaBot/1.0", no personal details.
Avoid Shorts and compilations, anything scary, and anything mainly selling a product.

If a topic's watch.mission or watch.move in public/school/<course>.json was written for "no video", or now
contradicts the videos, you may change the mission text only.

Finish: node scripts/verify-school.mjs <id>, node scripts/verify-media.mjs, then
git checkout -- public/school/index.json public/school/media/index.json, commit only your media/course files
(message ends "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"). No push, deploy or servers.
Report briefly: branch, commit, topics still without video, weak fits, channels you wished for.
