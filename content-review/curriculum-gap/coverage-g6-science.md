# Coverage report: g6-science (Grade 6 = England Year 7 (KS3) = US Grade 6 / Middle School)

New units appended to `public/school/g6-science.json` (existing units u1-u6 and topics t01-t18 untouched):
- u7 "Living systems: plants, bodies, ecosystems and evolution": t19, t20, t21, t22
- u8 "Atoms, elements and reactions": t23, t24
- u9 "Waves, circuits, Earth's systems and design": t25, t26, t27, t28

Map overlay `public/school/map/g6-science.json`: u7 (forest), u8 (cave), u9 (sky) and ten topic entries added (`needs`: t21 needs t19, t22 needs t21, t24 needs t23, t28 needs t26).

## Gap item -> new topic

| Gap item (science-gap.md, G6 row and Top-10) | New topic | Notes |
|---|---|---|
| Photosynthesis and plant nutrition; respiration (Top-10 #1; KS3; MS-LS1-5/6) | t19 Photosynthesis and respiration | word and symbol equations, leaf adaptations, uses of glucose, limiting factors, aerobic and anaerobic respiration, gas-exchange data |
| Breathing and digestion systems; gas exchange; enzymes (Top-10 #9; KS3; MS-LS1-3) | t20 Breathing and digestion | breathing mechanism, alveoli, inhaled vs exhaled air, digestive organs, enzymes, villi, gut bacteria |
| Ecosystems, food webs, decomposers, matter cycling, human impact (Top-10 #6; MS-LS2) | t21 Ecosystems, food webs and cycles | food chains and webs, energy flow (10 percent), pyramids of biomass, carbon cycle, bioaccumulation, quadrat sampling, pollinators |
| Natural selection (only in G5 so far); variation, DNA, genes, extinction, biodiversity (MS-LS4) | t22 Variation, genes and natural selection | continuous and discontinuous variation, chromosomes, peppered moth, antibiotic resistance, selective breeding |
| Atoms, elements, compounds, periodic table (Top-10 #2; MS-PS1-1) | t23 Atoms, elements, compounds and the periodic table | symbols and formulae, atom counting, groups and periods, metals and non-metals, Groups 1, 7 and 0, Mendeleev |
| Chemical reactions and metals (Top-10 #2; MS-PS1-2/5) | t24 Chemical reactions and metals | word equations, conservation of mass, reactivity series, displacement, extraction, rusting and protection |
| Light and sound as waves (Top-10 #4; MS-PS4) | t25 Waves: sound and light | transverse and longitudinal waves, amplitude, wavelength, frequency, v = f x wavelength, echoes, reflection, refraction, colour, wave figure |
| Current and potential difference (KS3 electricity) | t26 Current, potential difference and resistance | ammeter and voltmeter, series and parallel rules, R = V / I, resistors in series, circuit figure |
| Earth structure and rock cycle; climate (Top-10 #7, #8; MS-ESS2) | t27 Earth's structure, the rock cycle and climate | layers and seismic evidence, three rock types and cycle, atmosphere, greenhouse effect, weather vs climate, climate change evidence, mitigation and adaptation |
| Engineering design (Top-10 #5; MS-ETS1) | t28 Engineering design and scatter graphs | criteria and constraints, weighted decision table, prototype, iteration, trade-offs, risk |
| Data handling with scatter graphs; line of best fit (Top-10 #10; thin "scatter graphs" in G5) | t28 | scatter graph figure, correlation types, interpolation vs extrapolation, anomalies, correlation vs cause |
| Energy earlier topics reviewed at KS3 level (must-cover list) | t19, t21, t24 (and t25 for wave energy) | energy stored in glucose, energy flow in ecosystems, energy released in burning, waves carry energy; the stand-alone energy topics t13 and t14 already exist |
| Hands-on: microscope or iodine tests, dissecting, burning magnesium, pondweed lamp test, quadrats in a field, ripple tank, building circuits, rock sample sets, building a filter | not deliverable on screen | taught with worked data, diagrams and questions; the practical needs a parent or teacher at home (burning, acids and mains electricity only with an adult) |

All listed G6 gaps are closed on screen; the physical practical parts are not. Not taught as separate topics (outside the must-cover list): magnetism and electromagnets, forces in fluids and pressure, heating and cooling, ozone layer, homeostasis and the nervous system (the senses were added for G4).

## Counts

| | |
|---|---|
| New topics | 10 (target 8) |
| Lesson words per topic | t19 860, t20 817, t21 896, t22 889, t23 852, t24 905, t25 781, t26 780, t27 980, t28 785 (total 8,545; a few topics are slightly above the 850 guide) |
| Lesson blocks per topic | 12 to 13 (at least 3 worked examples each, terms, tip, tables, think; figures in t25, t26 and t28) |
| Practice per topic | 15 each (150) |
| Check per topic | 2 each (20) |
| Round 2 questions | 199 (19 to 20 per topic) |
| Round 3 questions | 199 (19 to 20 per topic) |
| Round 4 questions | 201 (20 to 21 per topic; at least half typed or `number`/`word`, all choices have 4 options) |
| New questions in total | about 770 |
| Estimated science hours (`node scripts/school-hours.mjs 6`) | 28.1 (was 17.5 in the gap report) |

Rounds are about 20 per topic, not 25 (inside the accepted 15-30), to keep every question checked; if more hours are wanted, top the rounds up to 25.

`npm run -s verify:school -- g6-science` prints `✓ g6-science: 28 topics`. Correct-answer positions in choice questions are shuffled.

## Not verified / watch

- Facts for a human to double-check: Earth layer thicknesses (crust 5-10 km oceanic, 30-70 km continental, mantle about 2,900 km, radius 6,371 km, Kola borehole about 12 km); inner core temperature (about 5,000 C or more); air composition (78, 21, 0.04 percent) and exhaled values (about 16 percent oxygen, 4 percent carbon dioxide); CO2 about 280 ppm before industry and above 420 ppm now; global warming about 1.1 C; greenhouse effect 15 C vs minus 18 C; lungs about 70 square metres of gas-exchange area; speed of sound 340 m/s in air, about 1,500 m/s in water; 46 chromosomes; the peppered-moth story; mercury and bromine as the only liquid elements at room temperature; the melting and boiling points in one exam table (fluorine, sodium, iodine, copper).
- Data tables (pondweed bubbles, filter tests, quadrat counts, moth counts, rate and sampling data) are invented for teaching and are labelled as such in the lesson where it matters.
- Two stems were dropped as duplicates by `applyRounds` (t22 Round 3, t24 Round 2).
- A few chemistry mass questions use simple invented ratios that are consistent with conservation of mass (for example zinc plus sulfur, iron plus sulfur); the real combining ratios are not taught.
- The new topics have no `teach`, `episode` or `watch` (the checker shows "no class yet").
- `verify:school` over all courses was not run; the map check printed label-length errors for g2-science, g3-english and g5-math that are not part of this work.
