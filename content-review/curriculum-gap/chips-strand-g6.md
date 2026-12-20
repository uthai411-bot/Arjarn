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
