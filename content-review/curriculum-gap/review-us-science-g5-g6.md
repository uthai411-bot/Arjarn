# US primary/elementary science review: g5-science and g6-science

Reviewer role: US elementary/middle-school science curriculum specialist (NGSS, CCSS maths links). Report only; no course, media or source file was edited.

## What was reviewed
- g5-science t18-t25 (8 topics) and g6-science t19-t28 (10 topics): 18 topics.
- Text read per topic: goals, standard, lesson, episode, teach, watch, story, facts.
- Questions read and solved per topic: practice (about 15), check (2), about 13 of 20 in Round 2, about 13 of 20 in Round 3, all of Round 4 (about 20 to 23). That is roughly 1,000 questions solved by hand or in Node; every computed answer checked was correct.
- All questions (not only the sample) were run through a script for option counts, duplicate options, positional solution text, hint leaks, number-check expressions and answer-position spread.
- Findings: 81 in `review-us-science-g5-g6.json` (g5: 5 error, 30 improve; g6: 14 error, 32 improve).

## Verdicts
- g5-science (t18-t25): READY AFTER FIXES. Science is accurate and age-appropriate. Fix 2 wrong positional solutions (t18), 1 orphan stem set in t18, t20 and t23, the duplicate-pair distractors (t21), and add a graph to t21. t22 (scatter graph, alveoli) is above US Grade 5 and should be labelled enrichment.
- g6-science (t19-t28): READY AFTER FIXES. No wrong core science. 9 "Using the same table" or "that circuit" questions have no table and cannot be answered when shuffled; 1 garbled limewater question accepts a wrong answer; one fact (tennis court) is wrong; US group numbering (1-18), US spelling and "voltage" are missing; some answer lists are too narrow.

## Top 5 strengths
1. Numbers and arithmetic are correct in every item checked; data tables are labelled as invented.
2. Common misconceptions are built into the stories (arrow direction, plants eating soil, matter vs energy).
3. Safety is handled well (no tasting, adults for iodine and heat, alkali metals only for teachers, haze masks).
4. Thai context is natural and fair (baht, mangroves, rice fields, haze, apple snail).
5. Episodes end on a puzzle without leaking the answer, and teach segments have real check-ins; g6 writes sums as words for read-aloud.

## Top 5 problems
1. Questions that depend on a neighbour ("same table", "that web", "the design above", "that circuit") break because the app shuffles questions: 5 in g5 and 14 in g6.
2. Answer keys: positional solution text ("first equation") mismatches in 3 questions; limewater item accepts a wrong answer.
3. Typed-answer lists too narrow (free-text definitions, "find the mistake" with 2-3 defensible words).
4. UK terms for US children: Group 0/7 vs 17/18, p.d. vs voltage, oesophagus/faeces/haemoglobin, litres/metres, scatter graph vs scatter plot.
5. Round 4 does not rise in difficulty (recall items) and correct answers cluster in some positions; items test facts the lesson never taught (limewater, phloem, K and Au symbols, biuret).

## US items not covered (by this band, not verified against earlier units)
- g5: NGSS 5-PS2-1 gravity, 5-ESS1 (Sun brightness, shadows, day/night, seasons), senses and nervous system, an explicit hands-on 5-PS1-3 material-identification investigation, claim-evidence-reasoning writing.
- g6: MS-LS1-2 cell structure, MS-LS3-2 sexual vs asexual reproduction, MS-LS2-1/2/5 competition, symbiosis, biodiversity, MS-LS4 evidence for evolution, MS-PS2 magnetism/electromagnets and fluid forces, MS-PS3 kinetic/potential and thermal energy, MS-ESS1 Earth-Sun-Moon, MS-ESS2 water cycle, weather and plate tectonics, MS-PS4-3 digital vs analog signals.

## Could not check
Audio and video files, the app's real free-text answer matching, SVG rendering (only labels read), the unseen 7 of 20 questions per topic in Rounds 2 and 3 (structure only), and `science-gap.md` (not read).
