# Coverage report: g4-science (Grade 4 = England Year 5 = US Grade 4)

New units appended to `public/school/g4-science.json` (existing units u1-u5 and topics t01-t17 untouched):
- u6 "Energy on the move": t18, t19, t20
- u7 "Waves, breathing and the senses": t21, t22
- u8 "Changing Earth, new materials and design": t23, t24, t25

Map overlay `public/school/map/g4-science.json`: u6 (sky), u7 (sea), u8 (garden) and eight topic entries added (`needs`: t19 and t20 need t18, t25 needs t20).

## Gap item -> new topic

| Gap item (science-gap.md, G4 row and Top-10) | New topic | Notes |
|---|---|---|
| NGSS 4-PS3 energy transfer and converting energy (missing; Top-10 #3) | t18 Energy: stores, transfers and conversions | forms and stores, five transfer routes, energy chains, useful vs wasted energy with joule balances (4-PS3-2, 4-PS3-4) |
| NGSS 4-PS3 speed and collisions (missing; Top-10 #3) | t19 Speed, motion and collisions | speed = distance / time, speed tables, speed and movement energy, collision predictions, seat belts and crumple zones (4-PS3-1, 4-PS3-3) |
| NGSS 4-ESS3 energy resources (missing; Top-10 #3) | t20 Energy resources: fuels and the Sun, wind and water | fossil fuels, renewable resources, power-station chain, comparing resources, saving energy, baht savings, Thailand mix (4-ESS3-1) |
| NGSS 4-PS4 waves, amplitude, wavelength, information transfer (missing; Top-10 #4) | t21 Waves: sound, light and sending messages | wave diagram (SVG), sound loudness and pitch, light as waves and colour, thunder timing, Morse and other codes, comparing signal solutions (4-PS4-1, 4-PS4-3) |
| NGSS 4-LS1 internal and external structures; breathing, gas exchange and senses (Top-10 #9) | t22 Breathing and the senses | air path, gas exchange, diaphragm and ribs, breathing rate data, five senses, nerves and brain, reflex, pupil, gills (4-LS1-1, 4-LS1-2) |
| UK thin: Sun, Earth and Moon as spherical bodies | t23 Earth's shape and surface: weathering and erosion | evidence for a spherical Earth (ship hull, lunar eclipse, photographs) taught at the start of the topic |
| NGSS 4-ESS2 weathering and erosion; map patterns (missing; Top-10 #7) | t23 | weathering, erosion, deposition, rivers, coasts, deltas (Chao Phraya), erosion fair test with means, patterns on maps (4-ESS2-1, 4-ESS2-2) |
| UK thin: burning and acid on bicarbonate of soda (little practice) | t24 New materials: burning and acid on bicarbonate of soda | fire needs, products of burning, candle-in-jar, vinegar and bicarbonate, limewater test, mass in sealed vs open container, reversible vs irreversible, fire safety |
| US ETS1 engineering design (absent; Top-10 #5) | t25 Engineering design: a wind-powered lifter | criteria and constraints, comparing three designs, means of repeats, decision scores, improving one thing at a time, baht budget (3-5-ETS1-1, -2, -3) |
| UK thin: accurate repeat readings (Top-10 #10) | t19, t23, t25 (also t22) | means of repeat trials and data tables in lessons and Round 3 and 4 |
| Making a real windmill, candle, erosion tray or vinegar experiment | not deliverable on screen | taught with worked data tables and questions; the physical build and test is for a parent or teacher at home (fire only with an adult) |
| Using a real force meter, stopwatch, limewater, torch or drum | not deliverable on screen | the method and the results are practised on screen; hands-on use needs the equipment |

All listed G4 gaps are closed on screen.

## Counts

| | |
|---|---|
| New topics | 8 (target 6) |
| Lesson words per topic | t18 699, t19 689, t20 666, t21 654, t22 781, t23 800, t24 661, t25 649 (total 5,599) |
| Lesson blocks per topic | 11 to 13 (at least 3 worked examples each, terms, tip, table, think; wave figure in t21) |
| Practice per topic | 12 each (96) |
| Check per topic | 2 each (16) |
| Round 2 questions | 199 (24 to 25 per topic) |
| Round 3 questions | 194 (23 to 25 per topic) |
| Round 4 questions | 202 (24 to 27 per topic; at least half typed answers, all choices have 4 options) |
| New questions in total | 707 |
| Estimated science hours (`node scripts/school-hours.mjs 4`) | 23.9 (was 14.4 in the gap report) |

`npm run -s verify:school -- g4-science` prints `✓ g4-science: 25 topics`. Correct-answer positions in choice questions are shuffled (about 25 percent in each position).

## Not verified / watch

- Facts to double-check by a human: air composition figures (about 21 % oxygen in, 16 % out, 0.04 % and 4 % carbon dioxide); sound about 340 m/s and 1 km in 3 s; light about 300,000 km/s and 8 minutes from the Sun; Sun delivers in about an hour roughly the energy people use in a year; Bhumibol Dam on the Ping River; Chao Phraya Delta and Phang Nga limestone cliffs; fire number 199 in Thailand; braking distance about four times as long at double speed (qualitative only); more than 10,000 breaths a day.
- Data tables (wind lifter tests, erosion trays, breathing rates, candle burn times, speed tables) are invented for teaching and are labelled made-up where they appear.
- Two Round 2/4 stems were dropped as duplicates by `applyRounds`, and a few Round 3 sets have 23 to 24 questions (inside the accepted 15-30).
- The new topics have no `teach`, `episode` or `watch` (the checker shows "no class yet").
- `verify:school` over all courses was not run; the map check for other courses reports label-length errors in g2-science and g3-english that are not part of this work.
