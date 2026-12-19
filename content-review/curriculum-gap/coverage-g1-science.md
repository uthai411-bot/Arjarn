# Coverage report: g1-science (grade 1 science)

New unit ids u6, u7, u8 appended after u5. Topics t14-t23 (10 new). Existing topics t01-t13 and their ids, questions and rounds are untouched. Map overlay `public/school/map/g1-science.json` has u6-u8 and t14-t23 (labels in English and Thai, `needs` only to earlier topics).

## Gap item -> new topic

| Gap item (science-gap.md G1, BRIEF3 must-cover) | New topic |
|---|---|
| UK Y1: seasons and weather, day length through the year | t14 Seasons and weather |
| UK Y1: names of weather and the tools (thermometer, rain gauge, wind sock) | t14 |
| US 1-ESS1-1 / 1-ESS1-2: Sun, Moon, star patterns, daylight and shadows | t15 The Sun, the Moon and sky patterns |
| UK Y1: identify and name common animals, groups, carnivore/herbivore/omnivore | t16 Animal groups and what they eat |
| UK Y1: body parts and senses; US 1-LS1-1 structure and function (animal parts) | t17 Body parts and senses |
| UK Y1: common wild and garden plants, deciduous and evergreen trees, basic plant structure; US 1-LS1-1 (plant parts) | t18 Plants and trees up close |
| US 1-LS3-1 parent-offspring traits (thin in G1) | t19 Parents and their young |
| Thin item: microhabitats and naming local species | t20 Minibeast hunt: small homes |
| UK Y1: properties of everyday materials, object vs material, group and compare | t21 Materials: looking, testing and sorting |
| US K-2-ETS1 engineering design (absent) | t22 Design and make: solve a problem |
| US 1-PS4 sound and vibrations, light needed to see, materials that block light | t23 Light and sound |

All listed G1 gaps are covered on screen. Top-10 gap items that belong to G1: no 5 (engineering design, t22) and no 10 (England Year 1 content, depth and volume: t14-t21 and the extra practice).

## Not deliverable on screen (taught as ideas, practised with questions)

- Real weather records over a month, a home rain gauge, a shadow stick in the playground (t14, t15): lesson describes how, questions use given charts and tables.
- A real minibeast hunt, pond dipping and handling live animals (t20): safe-hunt rules and tally/pictogram reading are taught and tested; the hunt itself needs a garden and an adult.
- Building and testing a roof, tower, bridge or boat (t22): the full design-test-improve cycle is taught and practised with result tables; making the object needs materials.
- Feeling a vibration, torch and shadow tests, float and sink tests (t21, t23): each is described step by step in a worked example; hands-on testing needs materials.
- Looking at the Moon over a month (t15): needs real night skies.

## Counts

| Item | Value |
|---|---|
| New units | 3 (u6 Year 1 science: seasons and the sky; u7 Animals, plants and our bodies; u8 Materials, design, light and sound) |
| New topics | 10 (target was 5) |
| Lesson blocks per topic | 10-12, each with at least 3 worked examples, a terms block, a tip and a final think block |
| Lesson words (text only, all new topics) | about 3,800 (346-456 per topic) |
| Practice questions | 8 per topic (80) plus 2 check questions per topic (20) |
| Round 2 / Round 3 / Round 4 | 20-22 questions per round per topic; Round 4: 4-option choices and more than half typed answers, with table contexts, find-the-mistake items and earlier-topic review |
| Round questions in total | 612 |
| Estimated hours (`node scripts/school-hours.mjs 1`) | science 20.5 h (was about 11.2 h); all G1 subjects 86.5 h |

## Checks

- `npm run -s verify:school -- g1-science` prints `✓ g1-science: 23 topics`.
- About 10% of the new questions (60+) and all lesson facts were reread. Warnings left: "no class yet" for t14-t23 (teach/episode/watch are optional in this brief).
- Facts I could not check against a source: day-length wording for Thailand ("a little longer in the rainy season, a little shorter in the cool season", from general knowledge); the Moon cycle "about a month"; rainy/hot/cool season names and months were kept general (no dates). A teacher or parent should glance at t14 and t15 first.
- Scratch sources for the questions are in `C:\Users\USER\AppData\Local\Temp\claude\s\309040487147\scratchpad\gap-g1-science\` (build.mjs rebuilds everything).
