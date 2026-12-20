# Round 4 harder: g1-computing, g2-computing, g3-computing (Brief 8)

Only `levels[2].practice` was edited. Same question ids, same counts per topic, same line endings and JSON layout.
`npm run verify:school` passes for all three courses; `verify-spoken` for g3 has 0 errors (warnings were there before).

| Course | Topics rewritten / total | Questions changed / total |
|---|---|---|
| g1-computing | 21 / 21 | 94 / 353 |
| g2-computing | 18 / 18 | 73 / 314 |
| g3-computing | 23 / 23 | 102 / 414 |

## Kinds of challenge added
- g1: net-movement traces with cancelling arrows, shortest-program choice, number-track traces with several groups of arrows,
  counting a changed order (swap steps, how many still in place), inputs/outputs reasoning ("why both"), privacy and safety
  scenarios that need a reason (username giveaways, pressure to send a photo), file-saving traps (moving does not change a count),
  multi-step word problems (play and break time, screen-time minutes), pictogram keys with a two-step calculation.
- g2: robot and Scratch traces with turns, nested loops and extra blocks, "find the bug and fix it" (triangle turn, say block
  inside a loop, set instead of change), timing traps (start sound does not wait), variable traces where a value changes inside the loop,
  decomposition tied to events and variables, keyword and source-checking choices, animation frame and time arithmetic.
- g3: traces of loops and conditions that change the value being tested, repeat until with a boundary (50 > 50), if-else repeated,
  loop-and-if combined traces, bug finding with a boundary or a missing loop, procedures calling procedures, time arithmetic for
  sound and logging, packet and network arithmetic with a trap (lost packets counted twice), pixel arithmetic that mixes crop and
  resize, email reply-all and inbox changes, and reasoning choices (open curve, sample, anomaly in sensor data, licence).

## Left alone and why
About half of each Round 4 stays as the easier one- or two-step questions so the round is not discouraging.
Questions that depend on a table or a figure (g1 t11 and t17, g2 t13, g3 t05, t06, t12, t13) were kept as they are: their figures
and tables are Round 4 specific and already ask two steps. Existing multi-step code traces in g3 (loops, nested loops, if/else,
procedures) were left, since they were already above Round 3.

## Doubts
None on arithmetic; every changed number question was recomputed by hand. Two items rely on a convention taught in the topic
and are worth a quick teacher check: g3 t20 p14 (Reply all leaves out the Bcc person) and g2 t13 p9 / g3 t21 p8 (half picture
means half the key value).
