# Upgrade plan — three exam families (2026-12-22)
Sources: entrance-exam/ (สตรีวิทยา ม.1 sample, 85 items), asmopss/ (2025 official G4/G6 + 2022 papers), m1-exams/ (Hi-ed, Gifted set 2, Gifted book sample; 124 math + 44 science items). Excluded by the parent: ม.4 books, เตรียมอุดม, O-NET.

## Reading the three exams
| | Depth (steps/item) | Breadth | Format |
|---|---|---|---|
| สตรีวิทยา ม.1 sample | math 3.7-4.5; science ~3 (figure-led); English B1-B2 | contest-style, 2-3 concepts per item | 4-choice, figures/charts/picture options |
| ASMOPSS 2025 | math G4 4.2 / G6 3.6 (6-mark items 5.2-5.8); science ~3; English B1-B2 | math tricks + plants/earth science; one English paper for G4-G6 | math numeric-entry, science/English 4-choice with weighted marks, 90 min |
| M.1 gifted books | math 3.2 (shallower); science ~1-2 (recall) | wide classic ป.6 topics, ~15% beyond | 4-choice; books have 3-4 defective keys |
=> Binding constraints are the first two. The M.1 books are mostly covered (58% same type) and are a breadth check, not a depth target.

## Our program vs them (common findings)
- Hardest tier (L3 d3, ~11% of banks) ~ exam depth on average, but is too small and not deeper than L2 d3; 6-mark/5-mark tier (5+ steps) almost absent (3-11%).
- Typical item (L2 d2 ~3.1 steps) and curriculum practice (g4-g6 ~1.3-2.2 steps, 0% exam level) are clearly easier.
- Format: figures (science exams 35-62% of items; our banks 1-2 figures per 4000-5000), combination answers, student-claims, numeric entry, negation, mock timing — all missing.
- Concepts without lessons: see per-subject lists below.

## Phase 0 — engine (do first; blocks content)
1. Picture options + SVG in stem for prep questions (stem `figure` exists; picture options do not).
2. Combination answers ("A and C only") and numeric-entry answer type for prep; shuffle-proof.
3. Exam mode: fixed question count, time limit (90 min/60 min), mark weights (2.5/4.5/6; 1.25/2.5/5; 2/3/5), no hints, result by band. (Parent-controlled, no pressure timers by default; per CLAUDE.md it must be opt-in.)
4. Mixed-tier question authoring checklist: verify keys by code/brute force; no defective keys.

## Phase 1 — Math
| Grade | Do |
|---|---|
| ป.4 (ASMOPSS G4; our g4 follows UK Y5) | ~450 new Q + 3 mini-lessons: iterated rule machines 40, code/digit case analysis 70, leak & round-trip rates 30, balance weighing 30, pictograph hidden values 25, shortest tour 25, factorial/defined notation 30 (+lesson), last digit & cancel tricks 55, disguised series + Gauss lesson 25, overlapping figures 25, pictorial equations 25, surplus/shortage 25, big-number missing digit 15, 2022-style puzzles ~50. Add hard tier to g4 practice. Raise L3d3 share 12% -> ~30%. |
| ป.5 (bridge) | ~150 Q: custom operations intro, divisibility rules 4/6/8/11, remainder problems, fraction series intro, profit/loss intro, nets/cube folding; add 4-step tier to g5 practice (now 2.2 steps). |
| ป.6 (ASMOPSS G6 + สตรีวิทยา + M.1 books; overlaps) | ~600 unique Q: remainder HCF/LCM & prime-form 50, divisibility+digit counting 40, multi-constraint counting 45, telescoping & fraction series 40+, profit/loss chains 40 (+lesson), recurrence/Fibonacci 40, custom ops 20, geometry-insight with SVG 45, imperial units 15, many-unknown tables 25, cryptarithm/grid logic 30, entrance-paper items (nets, chained bills, pie-chart statement sets, congruence angle-chase, river-crossing/state puzzles, interval overlap, decimal grids, triangle-inequality counting, continued fractions, backward area, multi-parallel angles) ~150, M.1-book gaps (units digit of powers 30, heads/legs systems 40, proportional segments 30, solids 25, coordinate geometry 25, nested brackets/exponent 30). Add >=100 true 5+ step items. g6 practice: add a hard tier. |
Mock sets: 25 items numeric-entry, 90 min, 10x2.5/10x4.5/5x6; plus a 30-item contest mock.

## Phase 2 — Science
| Grade | Do |
|---|---|
| ป.4 (ASMOPSS G4) | ~870 Q (min ~300 first): figure-based 270, combination-answer format 200 (+100 converted), concept lessons+Q 260 (monocot/dicot, seed leaf, phototropism, constellations, thermal expansion, stem types, living/non-living sort, materials, sound sources, soil, balance-pan, kinetic energy), experiment design/controls/anomalous data 80, harder plant-heavy tier 60. Plants are 24% of marks vs 6.5% of our bank: rebalance. |
| ป.5 (bridge) | ~200 Q: figure reading (circuits, food web, water cycle), student-claims and two-experiment formats, "NOT correct" items; heredity & digestion organ lessons; g5 practice hard tier. |
| ป.6 (ASMOPSS G6 + สตรีวิทยา + M.1 sample) | ~850 Q, >=500 with figures: stem-figure items 400 (graphs, circuits, apparatus, pedigrees, levers, rock cycle), claim-evaluation 150, magnet/circuit logic 110, photosynthesis/respiration/limiting-factor graphs 60, circulation & breathing graphs 50, Earth & atmosphere 100 (humidity, dew point, latent heat, rock cycle, orbit diagrams, zenith/azimuth, moonrise delay, eclipse umbra/penumbra/annular, dwarf planet/asteroid belt, monsoon rainfall charts), moments/F=ma 40, heredity & pedigrees 50, cooling curves 40, ecology 40, M.1-sample recall gaps ~60 short items (life stages, swallowing, intrusive/extrusive rocks, fossil types, space history, satellites) + ~40 negation items, glycogen & fat-soluble vitamins, gymnosperm. Add lessons for moments, latent heat, dew point, F=ma, dominant/recessive. Fix: Thai-bank translation quick wins (tap/fibrous roots, rock cycle, fog/dew, dominant/recessive). |
Our g6 follows UK KS3 (atoms, periodic table, waves) which these exams do not test, and omits plants-heavy facts they do: keep but add the exam-facing layer.

## Phase 3 — English
| Grade | Do |
|---|---|
| ป.4 | ~660 Q: B1-B2 vocabulary 200 (word list taught in g4), reading FK 6-7.5 news-style 120, long dialogues 100, cloze 90 (Thai-programme path has none), grammar (two-gap, embedded questions, connector logic) 120, notes 30. |
| ป.5 | bridge: shared pools with ป.4/ป.6 by level; vocabulary list continues; reading FK 6.5-8. |
| ป.6 | ~1,300 Q: B2 vocabulary 400 (abstract near-synonym choice, odd-one-out L2/L3: prevention, devotion, alternative, essential, exhibition, humidity, congestion...), reading FK 7.5-9 news-style 240 (main purpose, cause, phrase-in-context, author's emphasis; 40-50% higher-order), long dialogues 200, cloze 150, grammar 240 (whole-sentence correct/incorrect, multi-blank dialogue, "a little"+adj, "enough" word order, present simple for film/book content, either/or), chart-reading and picture-option items ~60 (needs Phase 0), notes 60. Topics: science/world news (EVs, WWF, eclipse) not only school stories. |
Mock: 30 items, 90 min, 2/3/5 marks.

## Sequencing and effort (rough)
- Phase 0: engine work, 1-2 sessions; blocks the figure and combination items.
- Math ~1,200 unique new Q, Science ~1,900, English ~1,950 (overlaps between G4/G6 and the three exams are large; unique total likely ~4,000-4,500). Needs authoring in batches of 50-100 with code-verified keys and spot review. Work in order: engine -> math -> science -> English, one grade-band per batch, commit per batch, deploy only on the parent's word.
- Quality gates: every answer key verified by code or independent re-solve; no copying of the books' problems (write original items on the same skills); curriculum lessons for taught-nowhere concepts; run verify:school / verify:spoken / verify:i18n; tutor stays guide-not-dump.

## Addendum — O-NET ป.6 (NIETS, 31 Jan 2569) — PARTIAL, files truncated
All three scans (mathP6, scienceP6, englishP6) are cut off mid-file; analysis covers only: math items 1-3 of 15, science items 17-20 (8 sub-items) of 20, English items 1-3 of 32. Reports: m1-exams/analysis-ONET-MATH.md / -SCI.md / -ENG.md. Request the parent for intact copies.
- Formats: math 15 items, 60 min, 11x6.5 + 4x7.125 marks (part-2 format unknown); science 60 min, 18 MCQ + 2 complex true/false (3 yes/no sub-statements, 5 marks each); English 32 items, 60 min, 3.125 marks each, 4 options.
- Level seen: easier than สตรีวิทยา/ASMOPSS/M.1 books (English ~A1-A2, science mostly 1-2 step recall, math items 1-3 at L2d2). No difficulty upgrade is driven by O-NET.
- Format/practice additions (small): O-NET mock presets (math 15/60 min; science 20/60 min; English 32/60 min, flat marks; opt-in per CLAUDE.md); complex true/false item type (engine + ~120 new + ~100 converted); conductor/insulator figure items ~30; over-claim wording traps ~40; math: fraction/mixed-number ordering in context ~20, large composite whole-number expressions ~15; English: blank-first "choose the question/opener" A1-A2 items ~80, directions idioms ~15, hobby small talk ~15; scratch-code and source-reliability items belong in the computing bank (~50).
- Re-run the O-NET analysis when intact files arrive; expect math items 6-15 and science 1-16 to be heavier than what is visible.
