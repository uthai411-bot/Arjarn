# Chips and circuits strand: Grade 4 Computing (g4-computing, unit u9)

New unit "Chips and circuits" with 4 new topics (existing t01-t21 untouched, no Round 4 of old topics changed).
Map overlay `public/school/map/g4-computing.json` has u9 (lab, 🔌) and the four topics.

| id | title | goal in one line | needs (map) |
|---|---|---|---|
| t22 | Switches in series and parallel: AND and OR | Series switches = AND, parallel = OR; fill and read 0/1 truth tables; circuit pictures | t17 |
| t23 | Binary codes: numbers and letters from 0 and 1 | Read/write 0-31 in five bits (16,8,4,2,1), A=1..Z=26 codes, count patterns (doubling) | none |
| t24 | Chips in action: sensors, programs and radio messages | Controller board = chip + inputs/outputs; forever loop and threshold; radio send/receive and radio groups | t17, t22 |
| t25 | From sand to silicon: how a chip is made | Sand, silicon, crystal (ingot), wafer, light-printed patterns, chips; semiconductor; salt-crystal activity with an adult; wafer grid counting | t22 |

Each topic: 12-14 lesson blocks (about 530-670 words), 13 practice, 2 check, Rounds 2/3/4 of 21-24 questions (Round 4: about 70% typed, 4-option choices only, multi-step, find-the-mistake, tables/figures, mixes with t17 and earlier chips topics), quest, story hook/ending, 2 facts, episode (18 lines), teach (24-27 beats, 3-4 check-ins, 2 parts), watch (mission, 3 questions, move). Circuit figures (series, parallel, master switch + parallel pair) are inline SVG, generated, with alt text.

Reused / avoided duplication:
- t17 (input, process, output, night-light trace with threshold 30): t22 and t24 build on it. t24 uses a different threshold (40) and a different angle (chip, board, radio groups, forever loop, AND of inputs in Round 4).
- Science G3 (electricity, switches, conductors/insulators) and Science G5 (circuits): t22 re-uses the circuit words and adds the computing view (0/1, truth tables, AND/OR). t25 re-uses conductor/insulator for "semiconductor".
- G3 binary (new G3 chips topic, 4 bits, 8-4-2-1) is assumed but t23 re-teaches place values from scratch, so it stands alone.
- G6 already has binary and logic gates (t09-t11, t18); G4 stays at the idea level (series/parallel, five bits) and does not use gate symbols.

Videos: none added (no clip checked; no YouTube searching in this task). `watch` has no video field.

Safety (kept in all four topics): only AA/AAA batteries or USB power with an adult, never mains, no soldering, hot water for crystals only by an adult, nobody tastes the experiment, chip factory furnace steps are "not for home".

Verifier results (last run):
- `npm run -s verify:school -- g4-computing`: `✓ g4-computing: 25 topics`; all course maps OK.
- `node scripts/verify-spoken.mjs g4-computing`: 0 errors (warnings only, older topics' long `watch.move` lines; mine were shortened).
- `node scripts/check-i18n.mjs`: pass.

Doubts / for the parent to decide:
- Part of the plan's "micro:bit" is described generically as a "controller board" (no brand named). The radio/button/light-sensor ideas map to a micro:bit-style board; the hands-on physical activity (real board, real salt crystals) cannot be done on screen.
- t23 assumes the G3 4-bit topic exists; it is also fine alone.
- Pretend baht amounts in two t25 Round 4 questions are marked "in a pretend problem".
- Facts used: silicon is the second most common element in Earth's crust; chips hold billions of tiny switches; cleanrooms are cleaner than normal rooms; A = 65 in a real code table; radio travels at the speed of light.
- Scripts: scratchpad folder `g4chips` (h.mjs, t22-t25.mjs, build.mjs); re-running `node build.mjs` replaces these four topics in place, keeping ids.
