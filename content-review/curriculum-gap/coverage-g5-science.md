# Coverage report: g5-science (Grade 5 = England Year 6 = US Grade 5)

New units appended to `public/school/g5-science.json` (existing units u1-u6 and topics t01-t17 untouched):
- u7 "Plants, food and energy": t18, t19
- u8 "Ecosystems, air and water": t20, t21, t22
- u9 "Matter, waves and design": t23, t24, t25

Map overlay `public/school/map/g5-science.json`: u7 (garden), u8 (river), u9 (mountain) and eight topic entries added.

## Gap item -> new topic

| Gap item (science-gap.md, G5 row and Top-10) | New topic | Notes |
|---|---|---|
| NGSS 5-LS1 plants get matter from air and water, i.e. photosynthesis (missing; Top-10 #1) | t18 Photosynthesis: how plants make their food | inputs/outputs, word equation, stomata, chlorophyll, starch test, van Helmont's willow, pondweed bubble data |
| NGSS 5-PS3 energy in food came from the Sun (missing) | t18 and t19 | glucose/starch as stored light energy; energy chain Sun -> rice -> person |
| Energy resources, energy transfers (Top-10 #3, NGSS 4-PS3 / 4-ESS3, G4-G5) | t19 Energy from the Sun and energy resources | fossil fuels, renewables, power-station and solar/wind energy chains, comparison table, units/baht data |
| NGSS 5-LS2 food webs, decomposers, matter cycling (missing; Top-10 #6) | t20 Food webs, decomposers and tiny living things | rice-field web table, decomposers, matter recycled vs energy flow, knock-on effects |
| UK Y6 micro-organisms in classification (thin) | t20 | bacteria, fungi/yeast, viruses; useful and harmful; bacterial doubling; hygiene |
| NGSS 5-ESS3 / MS-LS2 human impact on ecosystems | t20 (overfishing, pollution, mangroves, introduced species) and t21 (protecting water) | |
| NGSS 5-ESS2 water distribution, geosphere/hydrosphere (missing; Top-10 #7) | t21 Earth's spheres and the water we can use | four spheres and their interactions, salt/fresh/ice/groundwater numbers, percentages |
| NGSS 5-ESS3-1 protecting Earth's resources and environment | t21 (water, soil, communities) and t19 (saving energy) | |
| Breathing and gas exchange (Top-10 #9, G4-G5) | t22 Lungs, breathing and gas exchange | windpipe, bronchi, air sacs, diaphragm and ribs, gas exchange, inhaled/exhaled air table |
| UK Y6 drug and lifestyle effects (thin, one topic) | t22 | exercise, tobacco smoke, vaping, haze, asthma, "tell an adult" |
| UK Y6 recording with scatter graphs (thin; Top-10 #10) | t22 (scatter graph figure, line of best fit, outlier) and t25 (repeat readings, means, tables) | |
| NGSS 5-PS1 particles and conservation of matter (arrives G6) | t23 Particles and the conservation of matter | particle model, dissolving, melting, evaporation, gas has mass, sealed bag vs open cup, chemical vs physical change, property tests |
| Waves: sound and light, amplitude, wavelength (Top-10 #4, G4-G5) | t24 Waves: sound and light | amplitude, wavelength, frequency, pitch, medium vs vacuum, speed of sound and light, flash-to-bang rule, echoes, Morse code as information |
| NGSS 4-PS4-3 information carried by wave patterns | t24 | Morse code and radio waves |
| K-2/3-5 ETS1 engineering design (absent; Top-10 #5) | t25 Engineering design: the clear water challenge | criteria vs constraints, scoring table, fair test, three trials and mean, improving, trade-offs, safety |
| Making and testing real prototypes (filter bottle, bottle lung model, starch test on leaves, baking soda in a bag, wave machine) | not deliverable on screen | ideas, data and results are taught and practised with questions; the hands-on build is for a parent or teacher, with an adult for cutting, iodine and hot water |
| Using real instruments (microscope for micro-organisms, thermometer, balance) | not deliverable on screen | worked with data tables and diagrams instead |
| NGSS 5-LS1/4-LS1 the senses and the nervous system | not covered in G5 | gap report lists senses under G4-G6; left for the G4 and G6 agents |
| NGSS 5-LS1-1 plants and 5-PS1-1 particle detail at KS3 depth | left for G6 | G5 keeps to the Y6 / Gr 5 level |

## Counts

| | |
|---|---|
| New topics | 8 (target 6) |
| Lesson words per topic (text, examples, terms, tables) | t18 792, t19 820, t20 783, t21 760, t22 871, t23 873, t24 841, t25 827 (total about 6,570) |
| Lesson blocks per topic | 11 to 15 |
| Practice per topic | 14 each (112) |
| Check per topic | 2 each (16) |
| Round 2 questions | 158 (19 to 20 per topic) |
| Round 3 questions | 160 (20 per topic) |
| Round 4 questions | 167 (19 to 23 per topic; at least half typed in all topics, all choices have 4 options) |
| New questions in total | 613 |
| Estimated science hours (`node scripts/school-hours.mjs 5`) | 24.6 (the gap report estimated 16.2 for the earlier course) |

`npm run -s verify:school -- g5-science` prints `✓ g5-science: 25 topics`. The map checks for other courses (g2-science, g3-english, g5-math) show label-length errors that are not from this course.

## Not verified / watch

- Facts to double-check by a human: van Helmont's willow figures (about 2 kg to about 77 kg, soil lost under 100 g); the water split of about 97% salt, 3% fresh and about 7 in 10 of fresh water as ice (rounded; the lakes, rivers and air share is tiny); air about 21% oxygen in and 16% out, about 0.04% and 4% carbon dioxide; sound about 340 m/s in air, about 1,500 m/s in water, about 3 seconds per kilometre; sunlight about 8 minutes; Wright brothers tested more than 200 wing shapes; 20,000 breaths a day; a teaspoon of soil holds billions of bacteria; most coal from about 300 million years ago.
- Data tables (pondweed bubbles, breathing rate while jogging, rice-field counts, filter trials, school electricity) are invented for teaching and are labelled as such where they appear.
- The bacterial "splits every 20 minutes" is a best-case figure with warmth and food and is stated that way.
- The new topics have no `teach`, `episode` or `watch` (the checker shows "no class yet").
- Round 4 "mix earlier topics" items reuse earlier G5 content (circulation, plant parts, food chains, circuits, separating and dissolving) and were written from general knowledge of those lessons, not re-read line by line against each lesson.
- Scripts are in the scratchpad `gap-g5-science` folder (t18.mjs to t25.mjs, extras.mjs, run.mjs); backups of the course and map before the change are there too (`g5-science.orig.json`, `map.orig.json`).
