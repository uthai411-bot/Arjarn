# g6-math: cartoon-class layer (episode + teach + watch), topics t19–t33

Course file: `public/school/g6-math.json`. Topics t01–t18 already had everything and were not touched.
Added to each of t19–t33: `episode` (18–20 lines, mood on every line, at least 2 suspense and 2 hype, ends on the puzzle with no answer), `teach` (exactly 2 parts, 20–28 beats, 3–5 check-ins), `watch` (mission, 3 questions, move). `quest`, `facts`, `lesson`, `practice`, `check`, `levels`, goals, ids and titles unchanged. Numbers in the classes are fresh (not copied from the practice sets).

| Topic | Title | Added | Opening style | Doubt |
|---|---|---|---|---|
| t19 | Decimal arithmetic: all four operations | episode, teach, watch, story rewritten | mystery (heist) | Old hook was wrong ("0.7 kg of rice at ฿0.4 per gram" gives ฿280, not 0.28). Replaced by "0.7 litre of juice, pour 0.4 of it, screen says 2.8 litres". Same lesson point (0.28 not 2.8); ending adjusted. |
| t20 | Standard form | episode, teach, watch | build it (museum poster) | None. Kaew's "8 zeros" kept exactly as in the hook. |
| t21 | Absolute value, inequalities and error intervals | episode, teach, watch | predict-then-check (freezer) | None. |
| t22 | Sequences and the nth term | episode, teach, watch | treasure hunt (safe code) | None. |
| t23 | Coordinates and linear graphs | episode, teach, watch | treasure hunt (map) | Coordinates are spoken as "negative 3, 2"; the symbols are in the picture. |
| t24 | Formulae, factorising, simple interest | episode, teach, watch | real-life errand (bank) | None. |
| t25 | Unit rates, speed and density | episode, teach, watch | predict-then-check (road trip) | None. |
| t26 | Inverse proportion, scale and maps | episode, teach, watch | story with missing ending (hike) | None. |
| t27 | Circles | episode, teach, watch | would-you-rather (pizza) | Uses pi = 3.14 as the lesson does. |
| t28 | Volume and surface area | episode, teach, watch | build it (box factory) | Hook says the tin radius is 3 cm but the box is 5 by 3 by 2: the tin is a separate item ("loose sweets"), as in the old story. |
| t29 | Angles in parallel lines and polygons | episode, teach, watch | spot the mistake (tile floor) | None. |
| t30 | Rotation, enlargement, shapes on the plane | episode, teach, watch | teach the robot | Old hook says only "quarter turn"; the episode says "anticlockwise", which the ending needs. |
| t31 | Pythagoras' theorem | episode, teach, watch | safe real-world planning (ladder rescue) | Safety line: only a grown-up climbs a real ladder; the move game is walked with a grown-up and a clear floor. |
| t32 | Data displays, quartiles and spread | episode, teach, watch | predict-then-check (marbles) | None. |
| t33 | Scatter graphs and Venn diagrams | episode, teach, watch | investigation (weather detective) | The old ending quotes "about 52 lollies at 30 degrees"; no graph is shown in the episode, so the number is left to the ending. |

## Checks done
- Every check-in and watch question re-solved by hand; exactly one correct option; answer positions vary.
- `node scripts/verify-school.mjs g6-math`: no errors. Remaining warnings are in existing practice sets, not in the new layer: t27–t30 "practice is all number", t33 "every choice answer is option 1". Fixing them means editing `practice`, which this brief forbids.
- Episode lines are 18 words or fewer. Teach lines are mostly under 24 words.
