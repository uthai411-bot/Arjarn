# g4-computing: non-lecture audit (report only, public/school not edited)

Scope read: all 25 topics; `episode`, `story.hook/ending`, `watch` (mission, questions, move), `lesson` blocks, `practice`, `check`, `levels[].practice` (about 1,900 questions, pattern-scanned then read). Practice, check and level questions are self-contained: every list, script, packet order, number set and data table is in the stem, `table` or `figure` (checked the 18 `figure` questions against their `figureAlt` and answers: consistent). Every topic has a video overlay, so "Watch ..." missions are fine. `teach` was skipped (every topic has a `lecture`).

Real defects (all in episodes, where the line points at something only an emoji or nothing shows):

| Topic | Location | Quote | Problem | Suggested fix |
|---|---|---|---|---|
| t01 | episode[9] | "The code says: when you catch cheese, show 1." | The code is never on screen (only emoji "score: 1?" from episode[0]). | Give episode[9] `show: big "when you catch cheese: show 1"`. |
| t15 | episode[5] | "Krit, your script goes all the way down the screen." | The long script is not shown (only the dance emoji). | Show an emoji/big such as "wiggle, step, wiggle, step ... x9 (a very long script)". |
| t17 | episode[4] | "The thermometer on the screen says 35." | Number only in the words; board is the greenhouse emoji. | `show: big "temperature = 35, fan off"`. |
| t20 | episode[5], [6] | "Mango, banana and pomelo. Prices, numbers sold..." / "Look at the bananas! Everybody buys bananas!" | The stall figures are never shown; the child cannot see what to look at (only the stall emoji). | Show the stall table (Mango 20 x 15, Banana 10 x 30, Pomelo 40 x 6) on episode[5]; story.ending[1] "The bar chart showed bananas sold the most" also has no chart. |
| t25 | episode[1] | "Look through the magnifier. See the tiny lines on the chip?" | Empty promise: nothing shows the chip lines. | Add an emoji show (for example a chip close-up) or reword to "Imagine the tiny lines...". |
| t23 | episode[1] | "Look! Dark, light, light, dark, light." | Beads only in words; episode[16] repeats them. Low risk, but a bead row on screen would help. | `show: emoji "⚫⚪⚪⚫⚪"`. |

Minor, optional: t08 lesson[11] (think) says "Look at the test plan" but the test-plan table is lesson[2], nine blocks earlier; t18 lesson[7] says "The video above lasts 20 seconds" (the shot table is lesson[6], not a video).
