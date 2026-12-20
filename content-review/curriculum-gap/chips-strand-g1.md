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
