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
