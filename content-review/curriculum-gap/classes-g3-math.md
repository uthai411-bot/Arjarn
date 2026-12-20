# g3-math: cartoon-class layer for t15-t23

Added to every topic below: `episode` (16-18 lines), `teach` (2 parts, 20-26 beats, 3-5 check-ins), `watch` (mission, 3 questions, move).
`quest`, `story.hook`, `story.ending` and `facts` were already present and consistent, so they are unchanged. Nothing else was touched (deep-equal checked).
World: Treasure Isle II, Hoot's map pieces, baby dragons; cast Nok, Win, Hoot.

| id | title | opening used | pieces added | doubt |
|---|---|---|---|---|
| t15 | Fast times tables and number patterns | mystery (stone door) | episode, teach, watch | none |
| t16 | Multiplication and division problems: find the unknown | teach the robot (Guard Gear) | episode, teach, watch | none |
| t17 | Multiplying by multiples of 10 | predict-then-check | episode, teach, watch | none |
| t18 | Area by tiling: length x width | build it (tiling the hall) | episode, teach, watch | none |
| t19 | Splitting areas: the area model and L-shapes | real-life errand (buying soil) | episode, teach, watch | none |
| t20 | Baht and satang with a decimal point | would-you-rather (night market) | episode, teach, watch | none |
| t21 | Fractions on a number line and equal parts | treasure hunt (rope bridge) | episode, teach, watch | none |
| t22 | Comparing fractions and fractions beyond one whole | spot the mistake (pie stalls) | episode, teach, watch | none |
| t23 | Line plots with halves and quarters | safe experiment with a grown-up (weigh-in) | episode, teach, watch | none |

Notes
- Verifier: `node scripts/verify-school.mjs g3-math` shows no errors and no warnings.
- All class numbers are fresh (not copied from practice); every check-in and watch answer was re-solved.
- Fractions in spoken lines use the course's `[[a/b]]` markup, as in existing topics; the read-aloud pass should confirm the voice reads them as words.
- Episode lines stay at 19 words or fewer (most 15 or fewer); a few long teacher lines were split in two for the ear.
