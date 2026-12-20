# g6-science: cartoon-class layer (BRIEF4)

World: Planet Builder (new planet, Builder Hub). Cast: Mali, Ton, Pip. Course had 28 topics; t01 to t18 were already complete.
Added `episode` (19-21 lines), `teach` (2 parts, 25-29 beats, 5-7 check-ins) and `watch` (3 questions + move) to t19 to t28.
`quest`, `story`, `facts` kept as they were (they already existed and fit). No other field changed (deep-equal checked against a backup).

| id | title | added | opening style | doubts |
|---|---|---|---|---|
| t19 | Photosynthesis and respiration | episode, teach, watch | mystery (pale beans in a dome) | The old ending says "the lamp had been unplugged"; the episode only says silver lamps hang over the beds (no hint it is off). |
| t20 | Breathing and digestion | episode, teach, watch | predict-then-check (jog on the spot) | none |
| t21 | Ecosystems, food webs and cycles | episode, teach, watch | build it (new mangrove lagoon, three suspects) | "Landing pad" suspect is a mild clue to the old ending (cutting mangroves); it sits among equal suspects. |
| t22 | Variation, genes and natural selection | episode, teach, watch | story with a missing ending (torn page) | Class uses a fresh pale/dark mice example, not the moths. |
| t23 | Atoms, elements, compounds and the periodic table | episode, teach, watch | treasure hunt (symbols map) | Formulas are spoken as words (O-two, H-two-O, C-H-four) and shown as a picture. |
| t24 | Chemical reactions and metals | episode, teach, watch | spot the mistake (rust is dirt) | none |
| t25 | Waves: sound and light | episode, teach, watch | teach the robot (canyon echo) | Episode states the echo took two seconds but never the speed of sound. |
| t26 | Current, potential difference and resistance | episode, teach, watch | real-life errand (fair lights) | Units are written as words (amps, volts, ohms) so the voice reads them well. |
| t27 | Earth's structure, the rock cycle and climate | episode, teach, watch | would-you-rather (dig down or climb up) | none |
| t28 | Engineering design and scatter graphs | episode, teach, watch | design challenge (rainwater filter) | Class uses a seedling shelter and a ramp for fresh numbers, then returns to the filter. |

Checks done
- verify-school: no errors, no warnings for g6-science.
- Every episode has at least 2 suspense and 2 hype lines; lines are 18 words or fewer (a few class lines are 19 to 20 tokens only because digits and signs count as words).
- Every check-in re-solved by hand (including 12 / 4 = 3 V, 0.04% of 10,000 L = 4 L, 3 g + 2 g = 5 g, weighted scores 23 and 20, 1 s echo = 170 m).
- Correct-answer positions vary within each class and watch set.
- Symbols that a voice could stumble on (Hz, A, V, cm, kJ, arrows, times and divide signs, subscripts) were replaced by words in spoken text; symbols stay only in `show` pictures.
