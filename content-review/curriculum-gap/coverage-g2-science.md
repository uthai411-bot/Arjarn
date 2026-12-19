# Coverage report: g2-science (Grade 2 = England Year 3 / US Grade 2)

Course file: `public/school/g2-science.json` (new units u7, u8, u9; topics t19-t27; existing u1-u6 and t01-t18 untouched).
Map: `public/school/map/g2-science.json` (lands lab, river, garden).
Scripts (scratchpad): `C:\Users\USER\AppData\Local\Temp\claude\s\309040487147\scratchpad\gap-g2-science\` (a19-a27.mjs, ext.mjs, run.mjs, u7-u9.mjs).

## Gap item to new topic

| Gap item (science-gap.md, G2) | New topic |
|---|---|
| US 2-PS1 properties of matter: describe and classify materials by observable properties | t19 Properties of matter (solids, liquids, gases, property words) |
| US 2-PS1 testing materials for a purpose, analysing test data | t20 Testing materials for a job (fair tests, tables, evidence) |
| US 2-PS1-3 / 2-PS1-4 building from small pieces; changes by heating and cooling that can or cannot be undone | t21 Heating, cooling and small pieces |
| US 2-ESS2 landforms and bodies of water, where water is found | t22 Landforms and bodies of water |
| US 2-ESS2 maps and models of land and water | t23 Reading maps (key, symbols, compass, models; map figure) |
| Top-10 #7 Earth surface processes in G2 (2-ESS2-1, 2-ESS1-1 fast and slow change, slowing erosion) | t24 Wind and water change the land |
| US 2-LS4 biodiversity of habitats | t25 Many kinds of life |
| UK thin: comparing skeletons | t25 Many kinds of life (backbone, outer skeleton, no skeleton) |
| UK thin: nutrients from soil and "room to grow", how needs vary plant to plant | t26 Plants: soil, space and different needs |
| Top-10 #5 and US K-2-ETS1 engineering design (fresh context: a paper bridge) | t27 Engineering: design, build, test, improve |
| Physical activity: real material tests, sand-tray erosion model, outdoor habitat survey, drawing a classroom map, building and testing a paper bridge, anything using heat | Not deliverable on screen. Each is taught and practised with questions and data tables; the lessons say "ask an adult" for heat. |

All listed gap items for G2 are covered. Over-covered items the report flags (plants, light, fossils, weather) were not extended.

## Counts

- New topics: 9 (target 6). New units: 3 (Materials and matter; Land, water and maps; Life, soil and design).
- Lesson length: about 300-370 words per topic, 9-11 blocks (three worked examples, terms, table or figure, tip, think). t23 has a map SVG.
- Per topic: 8 practice, 2 check, Round 2 / 3 / 4 with 25 questions each (75 round questions). 765 new questions in all.
- Round 4: at least half typed answers, 4-option choices, table and data contexts, find-the-mistake, about a quarter mixing earlier topics.
- `npm run -s verify:school -- g2-science` prints `✓ g2-science: 27 topics`. Warnings only: no `teach`/`episode`/`watch` for the new topics (not required).
- Hours (`node scripts/school-hours.mjs 2`), science: 15.2 before, 25.0 now (+9.8 h, about 1.1 h per new topic by the word and question estimator). This is under the 1.3-1.6 h target. Reaching it needs 30 questions per round (the checker maximum) and longer lessons.

## Could not verify

- No source outside my own knowledge was checked. Facts used: Doi Inthanon is Thailand's highest mountain at about 2,565 m; most of Earth's water is salty ocean; a giraffe has seven neck bones; Venus flytraps get extra nutrients from insects; the Grand Canyon was carved by a river; mangroves slow waves; folded paper is stronger than flat paper. All are well known, but were not looked up.
- Test numbers in lessons and questions (coins held, spoons of soil, drops soaked up) are invented example data, not real measurements.
