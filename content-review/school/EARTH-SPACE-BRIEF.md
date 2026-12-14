# Brief: add a unit "Our planet and space" to Grade 2–6 science (parent's request, 2026-12-14)

Append ONE new last unit (next u-number) with exactly 4 NEW topics (next t-numbers) to public/school/g<N>-science.json.
Never change, renumber or reorder existing units or topics (children's saved progress uses the ids).

| Grade | New topics |
|---|---|
| 2 | Day and night; The Sun, Moon and stars; Clouds and rain; Wind and thunderstorms |
| 3 | The planets of the Solar System; Thunder and lightning: staying safe; Storms and tornadoes; Inside the Earth and volcanoes |
| 4 | Earthquakes; How volcanoes erupt; Tropical storms and typhoons; Exploring space and astronauts |
| 5 | Moon phases and eclipses; The Earth's moving plates; Tsunamis; How cyclones and tornadoes form |
| 6 | Why we have seasons; Stars, galaxies and the universe; Lightning and static electricity; Getting ready for natural disasters |

Do not repeat what an existing topic of your grade already teaches (G4 already has Sun/planets and day/night/Moon);
go further instead. Read CLAUDE.md first.

## Each topic must be complete, like the existing ones
id, title, goals (2–4), standard, lesson, practice (at least 5, ids tNN-p1…), check (exactly 2, tNN-c1…), facts, quest,
story, episode, teach, watch. Copy the exact shapes from existing topics; follow docs/pedagogy-g1-g3.md and
content-review/school/WATCH-BRIEF-G4-6.md for level shape and writing (Grades 2–3: much easier English, short
sentences). Figures in lessons are optional; if used, simple and correct. Pictures of type table are
{"type":"table","table":{"header":[],"rows":[]}}. Add the unit (land, icon) and topics (icon, label) to
public/school/map/g<N>-science.json, and videos to public/school/media/g<N>-science.json.

## Accuracy and care
- Every fact and answer key must be correct; hedge what scientists are unsure of. Avoid records or numbers you are
  not sure of. Earthquakes cannot be predicted exactly.
- Children are Thai: use local examples (rainy season, storms, 2004 tsunami only gently, no death counts or graphic detail).
- Calm, not scary. Every hazard topic teaches what to do to stay safe and to tell and follow a grown-up (thunderstorm:
  go inside; never under a lone tree or in water; earthquake: drop, cover, hold on; tsunami: go to high ground at once
  with adults and follow warnings; never look straight at the Sun, including during an eclipse).

## Videos
1–3 per topic, as in WATCH-BRIEF-G4-6.md: trusted channels in scripts/verify-media.mjs only, clearly for children,
under 8 minutes preferred, never over 12, no footage-of-disaster or news clips, nothing frightening. Search with
node scripts/yt-search.mjs (one query at a time; stop at the first refusal), confirm with oEmbed (channel = returned
author_name, checked 2026-12-14). Never fetch captions or call YouTube internal APIs. No clip is better than a wrong one.

## Finish
Run node scripts/verify-school.mjs g<N>-science and node scripts/verify-media.mjs, then
git checkout -- public/school/index.json public/school/media/index.json, commit only your course, map and media files
(message ends "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"). No push, deploy or servers.
Report briefly: branch, commit, topics without video, doubts.

## Grade 7–9 (ม.1–ม.3), parent's request 2026-12-14

Same rules as above (one new last unit u6, new topics t15–t18, never touch existing ids). These are lower-secondary
levels: write English at the level of your grade's existing topics, teach the mechanism (why it happens), not only
what. Check your grade's existing topics and G2–G6 "Our planet and space" units and go further instead of repeating.
Pictures, numbers and formulae must be correct.

| Grade | t15 | t16 | t17 | t18 |
|---|---|---|---|---|
| 7 | Inside the Earth and plate boundaries | Rocks and the rock cycle | Weather: air pressure, wind, clouds and rain | The Moon, gravity and tides |
| 8 | Earthquakes and seismic waves | Volcanoes and tsunamis: the science and the warnings | Storms: monsoons, tropical cyclones, tornadoes and lightning | Exploring space: rockets, probes and telescopes |
| 9 | Gravity, orbits and satellites | The Sun and the life cycle of stars | Galaxies, the Big Bang and red-shift | How we know: evidence for plate tectonics and the Earth's interior |

Videos: under 12 minutes preferred for Grade 7–9, never over 15.
