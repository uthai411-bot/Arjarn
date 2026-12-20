# g5-math: cartoon-class layer (Brief 4)

World: Star Base Tycoon (space station). Cast: Fah, Krit, Bit. All 10 topics that lacked `episode`, `teach` and `watch` now have them. Topics t01 to t14 were already complete and were not touched. `quest`, `story` and `facts` were kept (they already existed and fit). Verifier: `node scripts/verify-school.mjs g5-math` shows "g5-math: 24 topics", no errors, no warnings.

| id | title | added | opening | doubt |
|---|---|---|---|---|
| t15 | Powers of ten and decimal places | episode (20), teach (25, 6 check-ins), watch | mystery (machine prints 2.50) | none |
| t16 | Adding and subtracting decimals | episode (19), teach (22, 4), watch | spot the mistake (till shows 6.625) | the fair is set on Star Base; money stays in baht to keep the puzzle numbers |
| t17 | Multiplying and dividing decimals | episode (20), teach (22, 4), watch | predict then check | none |
| t18 | Fractions as division | episode (20), teach (21, 4), watch | teach the robot | none |
| t19 | Dividing with unit fractions | episode (18), teach (20, 4), watch | real-life errand (bakery order) | none |
| t20 | Expressions and fast mental maths | episode (18), teach (22, 5), watch | would-you-rather | the story says "60 seconds"; the episode says it is just for fun, no loss pressure |
| t21 | Patterns and ordered pairs | episode (20), teach (20, 4), watch | treasure hunt | none |
| t22 | Nets and 3-D shapes | episode (19), teach (23, 3), watch | build it (box factory) | none |
| t23 | Angles in polygons and drawing shapes | episode (20), teach (23, 4), watch | investigation (why hexagons tile) | none |
| t24 | Line plots, data and the mean | episode (19), teach (20, 4), watch | design challenge (ribbon stall) | the plot is shown as a table of X marks (no new picture type); the class uses 6 pieces of string, so it does not repeat the puzzle's 8 ribbons |

## Checks done
- Script `lib.js` set only the three missing fields. It asserted that every other field was deep-equal before and after, kept CRLF and the 2-space indent, and added the trailing CRLF.
- Lint: episodes 18 to 20 lines; every spoken line at most 18 words (teach at most 22); at least 2 `suspense` and 2 `hype` per episode; exactly 2 `{part}` beats per class; at least 3 check-ins per class; 3 watch questions each.
- Every puzzle in an episode uses the numbers of the existing `story.hook` and ends on the open question without the answer. The class uses fresh numbers (not the practice or check numbers).
- Every check-in and watch answer was re-solved by hand. Answer positions are varied. No spoken line uses the symbols x, ÷, %, ², °, or unit abbreviations (symbols appear only in `show` pictures and options).
