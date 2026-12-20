# Chips and circuits strand (Computing G1-G6)

Source plan: parent's Claude Doc was not opened (used the task summary). New unit "Chips and circuits" appended to each g1-g6 computing course: 26 new topics (G1 t22-t25, G2 t19-t22, G3 t24-t27, G4 t22-t25, G5 t24-t28, G6 t24-t28). Each has lesson, 8 or 12-15 practice, 2 check, Rounds 2/3/4 (about 18-27 questions), story, quest, facts, episode, teach, watch, and map overlay entries. Existing topic ids and content were not changed. No videos added (no trusted-channel clip was searched or confirmed; topics left without video).

Verifier results: verify:school g1..g6-computing all pass; verify:spoken 0 errors (63 warnings, mostly old topics); verify:i18n ok; verify:media ok; tsc --noEmit clean.

For the parent to decide / check:
- Facts to eyeball: wafer about 30 cm and under 1 mm thick, hair about 100,000 nm, silicon about 28% of the crust, clean room "cleaner than a hospital", Moore's law dates, USB about 500 mA, Thai chip packaging factories.
- Binary lights (0-7) sits in G2; could move to G1.
- Some Round 2 sets have 18-19 questions (limit is 10-30); G5 t27/t28 Round 4 is slightly under half typed answers.
- Hands-on parts (transistor LED build, conductor tests, crystals) are adult-supervised, AA/AAA/USB only, not deliverable on screen.
- G5 worker restored g5-computing.json from a snapshot once; existing units matched the snapshot, but check no Round 4 edit by another agent was lost.
- Videos: still to find from trusted channels if wanted.

---
# Chips and circuits strand: Grade 1 computing (unit u8)

New unit "Chips and circuits" at the end of `public/school/g1-computing.json` (t22-t25), map entries in `public/school/map/g1-computing.json`.
Each topic: 8 lesson-block-style lesson (300-420 words), 8 practice, 2 check, Rounds 2/3/4 of 16-24 questions, story, facts, episode (16-18 lines), cartoon class (20-22 beats, 3-5 check-ins), watch. No video added (coordinator does videos).

| id | title | goal |
|---|---|---|
| t22 | Electricity around us and staying safe | Name electric things; AA/AAA/USB are gentle; never touch sockets, keep water away, tell a grown-up |
| t23 | A complete circuit | A circuit is a loop (battery, wires, bulb); a gap turns it off; a switch opens/closes the gap; find the gap |
| t24 | On and off: 0 and 1 | 1 = on, 0 = off; read patterns; count 0-3 with two lights, 0-7 with three (worths 4, 2, 1); follow on/off sequences |
| t25 | The tiny brain: what is a chip? | Chip = tiny brain on a circuit board; button -> chip -> light in order; look inside a broken toy only with a grown-up who removes the batteries |

Reused/extended: t01 (input/output words), t18 (number boxes, "computers store everything as 0 and 1" fact), t12/t20 safety habits (tell a grown-up), t03/t04 (steps in order). Round 4 mixes t18-style score boxes and t23 circuit codes into t24/t25.

Verifier: `verify:school -- g1-computing` OK (25 topics, no warnings); `verify:spoken g1-computing` 0 errors (remaining warnings are old topics t15-t20); `verify:i18n` OK; `tsc --noEmit` clean. A course-map error reported for g4-computing t24/t25 belongs to another worker.

For the parent to decide: G1 stops at "chip = tiny brain" (no transistors, no silicon-from-sand story; those are in G5-G6). Some stems were dropped as duplicates, so round sizes are 16-24 (limit 10-30). SVG circuit drawings are simple; no videos.

---
# Chips and circuits strand: Grade 2 Computing (g2-computing, unit u7)

Source: the parent's 12-month chip plan (summary used; the Claude Doc was not opened). Ages 7-8 ladder: electricity at home and safety, complete circuit, switches, binary as on/off lights (0-7), step-by-step commands, looking at a circuit board.

| Topic | Title | Goal (one line) |
|---|---|---|
| t19 | Circuits that work: switches and loops | A circuit is a complete loop; find the gap; a switch opens or closes the loop; AA/AAA only, never a wall socket |
| t20 | Binary lights: counting 0 to 7 | On = 1, off = 0; read and make numbers 0-7 with three lights worth 4, 2, 1 |
| t21 | Step by step: how a chip follows instructions | A chip follows exact steps in order; input, process, output; cause and effect |
| t22 | Tiny chips, big jobs | What has a chip; silicon from sand; circuit board; conductor vs insulator (light touch); look safely with a grown-up |

Each topic: 8 practice, 2 check, Rounds 2/3/4 of 20 questions, 9-11 lesson blocks, episode (17-18 lines), class (teach, 2 parts, 4-5 check-ins), watch, story, facts, quest, map entry (u7 "lab", needs: t21 needs t10; t22 needs t19). Unit ids/topic ids continue (u7; t19-t22). No existing topic changed.

Reused/extended (not repeated): t10 Computers: input, process, output (t21 puts the chip in the "process" box); t03/t01 sequences and algorithms (t21 stresses exact, ordered steps); t17 variables and t20 binary mixed in Round 4; G3 Science "Electricity and simple circuits" and "Switches, conductors and insulators" go deeper (t19/t22 are the gentle first step); G2 Science has no electricity topic, so t19 is its first.

Safety kept everywhere: only AA/AAA batteries, never mains/wall sockets, a grown-up removes batteries and opens toys, nothing plugged in is opened, no soldering mentioned.

Videos: none added (no search done, per instructions); media overlay for g2-computing untouched.

Verifier results: `verify:school g2-computing` ok (22 topics); `verify:spoken g2-computing` 0 errors, 2 old warnings (t04 and Pip's emoji, not mine); `verify:i18n` ok; `verify:media` ok; `tsc --noEmit` clean. Note: `verify:school` shows an error for map/g4-computing (t25 missing), from another agent's work, not this one.

For the parent to decide: (1) whether G2 should keep the binary-lights topic here or move it to G1; (2) whether to add a video later (none of the trusted channels checked for these topics); (3) the plan Doc was not read directly.

---
# Chips and circuits strand: Grade 3 Computing (unit u9, topics t24-t27)

World: Bot Builders Workshop. Cast: Fah, Krit, Pip. Map land "space" (icon plug). Existing t01-t23 unchanged; no Round 4 of old topics touched.

| id | title | goal |
|---|---|---|
| t24 | Conductors, insulators and safe circuits | Complete vs open circuit, sort conductors/insulators with a test table, choose switch and wire materials, safety (AA/AAA only, never mains) |
| t25 | Binary numbers: counting with on and off | Bits, place values 8-4-2-1, read and write 0 to 15, count on, how many patterns n bits make |
| t26 | Yes/no rules: AND, OR and NOT | AND/OR/NOT, series = AND and parallel = OR, read small truth tables, 1 = true |
| t27 | What is a chip? Silicon and tiny switches | Chip = integrated circuit on silicon, sand to wafer to chip, transistors as on/off switches linked to bits and AND/OR, where chips are, safe exploration |

Each topic: 11-12 lesson blocks (about 550-650 words, 3 worked examples, terms, tips, figure or table), 14 practice, 2 check, Rounds 2/3/4 of 18-23 questions (Round 4: 11-15 typed answers each, multi-step, find-the-mistake, mixes with earlier topics), story, facts, episode (18 lines), teach (2 parts, 4-5 check-ins), watch. Map: t24 none, t25 none, t26 needs t24, t27 needs t24 and t25.

Reused rather than repeated: Science G3 "Electricity and simple circuits" and "Switches, conductors and insulators" (t24 is the computing view: test table, switch design, chain = AND idea); Computing G3 t05-t07 (if/else) and t13/t22 (sensors, input-process-output) are used in Round 4 mixes. G6 t09-t11 (binary) and t18 (logic gates) go deeper later; t25 stops at 4 bits and t26 at AND/OR/NOT with 2-3 inputs.

Verifier results: `verify:school g3-computing` OK (27 topics); `verify:spoken g3-computing` 0 errors (remaining warnings are old topics); `verify:i18n` OK. verify:media not changed (no media entries added; no videos: none checked, no YouTube searching done). Note: verify:school printed one map error for g4-computing (t25 missing), which belongs to the G4 worker, not this file.

Doubts for the parent:
- Round sizes are 18-23 per round (the brief target was about 25); all within the checker's 10-30.
- Facts to eyeball: clean-room claim ("much cleaner than a hospital"), "billions of transistors on a phone chip", "far thinner than a hair", beach sand is mostly silicon joined with oxygen (silicon dioxide).
- Source plan doc was not opened; the summary in the task was used.
- Soldering is not mentioned in G3 (older children only).

---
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

---
# Chips and circuits strand: Grade 5 Computing (g5-computing, unit u8)

Source: the parent's 12-month plan (read from the supplied summary, not the Claude Doc itself). Plan age ladder used: about 10-11 years, transistors, gates, binary, adders, semiconductors, chip making, technical English.

| id | title | goal |
|---|---|---|
| t24 | Transistors: tiny switches with no finger | A transistor is a switch turned on or off by a signal; series (AND idea) and parallel (OR idea); safe AA/USB circuits |
| t25 | Logic gates and truth tables | AND, OR, NOT, NAND, XOR; truth tables; trace two- and three-gate circuits; NAND builds the others |
| t26 | Gates that add: binary and the adder | Binary to 8 bits, binary addition, half adder = XOR (sum) + AND (carry), CPU as billions of gates |
| t27 | Semiconductors and silicon: sand to switch | Conductor, insulator, semiconductor; why silicon; sand to pure silicon; doping idea |
| t28 | How a chip is made: from sand to wafer to chip | Ingot, wafer, photolithography, etching, layers, test, cut, package; clean room; nanometres; engineering jobs |

Each topic has: lesson (8-13 blocks, with figure/table/terms/tip/think), 13-14 practice, 2 check, Rounds 2, 3, 4 (20-23 questions each), story, facts, quest, episode (20 lines), teach (25-28 beats, 4-5 check-ins), watch. Map overlay entries added (unit u8 "lab"; t24 needs t07, t25 needs t24, t26 needs t25, t27 needs t24, t28 needs t27).

## Reused (not repeated)
- t02 / t10 (and, or, not in if decisions) reused in t25: truth tables and gates are new, Python conditions are only linked.
- t07 / t21 (sensors, outputs, control loops) reused in t24 (input, output, loop vocabulary).
- t20 (inside a computer, CPU) reused in t26.
- Science G3 (simple circuits, switches, conductors) and G5 (circuits) reused in t24 and t27 (circuit, switch, conductor, insulator, resistor, LED); nothing re-taught from scratch.
- G6 t09-t11 (binary) and t18 (Boolean logic and gates) come later: t26 and t25 are a gentle first look so G6 extends, not repeats.

## Verifier results
- `npm run -s verify:school -- g5-computing`: passes with 28 topics (0 errors, 0 warnings for g5).
- `node scripts/verify-spoken.mjs g5-computing`: 0 errors; the remaining warnings are old topics (t02, t03) only.
- `node scripts/check-i18n.mjs`: passes.
- `npm run -s verify:media`: ok. `npx tsc --noEmit`: clean.
- Existing units u1-u7 and cast checked deep-equal to a copy taken before the edit.
- (Not mine) `verify:school` prints an error for `map/g4-computing: topics.t25: no such topic` from another agent's work.

## Videos
None added. No clip from a trusted channel was searched or confirmed (no searching in this task). t24-t28 have no media overlay entry.

## For the parent to decide
- Videos: a chip-factory or transistor clip from a trusted channel is not yet chosen.
- Hands-on parts are not on screen: the transistor LED build (2N2222, resistors, AA or USB power, adult checks), the conductor/insulator battery-and-bulb test, a magnifier look at a chip. Soldering stays adult-only with safety glasses.
- Facts to check before release: wafer about 30 cm and under 1 mm thick, hair about 100,000 nm, silicon about 28 percent of the crust, first transistor 1947, Thailand has chip test and packaging factories.
- Round 4 of t27 and t28 has fewer typed answers (about half or just under) than BRIEF3 asks for.
- The Claude Doc itself was not opened; the plan was taken from the summary.

---
# Chips and circuits strand: G6 Computing (unit u9, topics t24 to t28)

Source plan: the parent's 12-month chip plan (summary used; the Claude Doc itself was not opened). Existing topics t01 to t23 and the existing map entries are unchanged (deep-compared before and after). No video added (none looked up). No Round 4 of existing topics touched.

| id | title | goal in one line | rounds R2/R3/R4 | reuses |
|---|---|---|---|---|
| t24 | Volts, amps and ohms: the rules of a circuit | Ohm's law, LED resistor = (supply - LED voltage) / current, series resistors, multimeter, AA/AAA/USB only | 24/27/20 | Science G6 "Current, potential difference and resistance"; G6 t09 (bits) and t18 (gates) in Round 4 |
| t25 | From gates to a CPU: adders and the clock | transistor as switch, switches in series/parallel = AND/OR, half and full adder, 4-bit ripple adder, register, clock | 19/23/20 | extends t18 ("Go further" half adder), t10 (binary addition, overflow), t12 (fetch-decode-execute) |
| t26 | Hexadecimal: binary written short | hex digits, binary <-> hex <-> denary up to FF, colour codes, addresses, Python 0x / int(..., 16) / hex() | 23/23/22 | t09, t10 |
| t27 | How a chip is made: from sand to silicon wafer | semiconductor and doping, sand -> wafer -> photolithography layers -> test -> package, nanometres, clean room, yield, Moore's law as observation | 18/24/20 | Science G6 "Atoms, elements, compounds"; t12; t09 (bytes) |
| t28 | Designing a chip: simulate gates in Python | gates as Python functions, truth-table loops, half/full adder modules, design flow, why simulate, technical English vocabulary | 19/20/23 | t18, t16 (functions), t05/t06 (loops); t25 |

Each topic: 12 to 16 lesson blocks (about 560 to 790 words, several worked examples, terms, tip, tables/SVG), 13 to 14 practice, 2 check, 3 rounds, 18-line episode, 22 to 24 beat class (2 parts, 3+ check-ins), watch (3 questions + move), story, quest, facts. Map: unit u9 (lab, plug icon) and five topic nodes with `needs` pointing to earlier topics only.

Python code in questions: every program (41) was run in Pyodide and its output compared with the key (`verify-py.mjs`, scratchpad folder g6chips); numeric `check` expressions are run by verify:school.

## Verifier results
- `npm run -s verify:school -- g6-computing`: passes (28 topics, no warnings for the new topics).
- `node scripts/verify-spoken.mjs g6-computing`: 0 errors (15 warnings, all in old topics t03 to t10).
- `node scripts/check-i18n.mjs`: ok. `npm run -s verify:media`: ok. `npx tsc --noEmit`: no output (pass).

## For the parent to decide
- Round 2 of t25, t27 and t28 has 18 to 19 questions (allowed 10 to 30); can be topped up to 22 later.
- Soldering, 9 V batteries and mains are never used; all circuits are AA/AAA (1.5, 3, 4.5, 6 V) or USB 5 V. Safety text is in t24 (lesson, class, Round 4) and t27.
- Some numbers are marked "made-up" (wafer cost in baht, bug cost) to teach cost per good chip; they are not real prices.
- Facts a parent may want to double check: silicon purity "about one stranger atom in a billion", wafer about 30 cm, transistor invented 1947, Moore 1965 / revised 1975 (about every two years), USB port "up to about 500 mA".
- A real video (chip factory tour) was not added; if wanted, a trusted-channel clip must be found first.
- Older grades (G7 to G9 computing) could extend Ohm's law and the Python gate simulation; not done here.

---
