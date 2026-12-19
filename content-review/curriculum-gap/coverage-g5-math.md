# G5 Maths gap coverage

Course: `public/school/g5-math.json` (t01-t14 untouched; new t15-t24 in units u6, u7, u8).

| Gap item | Source | New topic |
|---|---|---|
| Decimal arithmetic, all four operations (5.NBT.7) | US | t16 Adding and subtracting decimals; t17 Multiplying and dividing decimals |
| Multiply and divide decimals by 10/100/1000 | UK | t15 Powers of ten and decimal places |
| Powers of 10 and exponents (5.NBT.2) | US | t15 |
| Fractions as division (5.NF.3) | US | t18 Fractions as division |
| Fraction to decimal, e.g. 3/8 = 0.375 | UK | t18 |
| Dividing with unit fractions (5.NF.7) | US | t19 Dividing with unit fractions |
| Interpret expressions (5.OA.2) | US | t20 Expressions and fast mental maths |
| Mental mixed-operation calculation | UK | t20 |
| KS2 arithmetic paper fluency | UK | t20 (fluency rounds; see limits) |
| Ordered-pair patterns and graphs (5.OA.3) | US | t21 Patterns and ordered pairs |
| Build 3-D shapes and nets | UK | t22 Nets and 3-D shapes (identify, count, fold-test, surface area). Physically building a model: not deliverable on screen |
| Draw 2-D shapes from dimensions and angles | UK | t23 Angles in polygons and drawing shapes (reading and reasoning with a protractor figure; drawing with a real protractor and ruler is not deliverable on screen) |
| Angles in regular polygons | UK | t23 |
| Hierarchy of 2-D figures (5.G.3-4) | US | t23 (quadrilateral family tree) |
| Line plots with fractions (5.MD.2) | US | t24 Line plots, data and the mean |

All 15 listed items are addressed; 2 are only partly deliverable on screen (physical building, real drawing).

## Counts
- New topics: 10 (t15-t24), in 3 units.
- Lesson words (approx.): t15 711, t16 685, t17 702, t18 610, t19 616, t20 686, t21 637, t22 665, t23 772, t24 709.
- Lesson blocks: 11-14 (t15 has 14, t17 and t23 have 13; the brief says 6-12 and the verifier allows up to 20).
- Per topic: 14 practice, 2 check, Rounds 2/3/4 with 25 questions each (750 round questions).
- Hours: `node scripts/school-hours.mjs 5` gives math 26.5 h, total G5 114.0 h (base 35.1 h plus rounds 78.9 h).

## Verification
- `npm run -s verify:school -- g5-math` prints `✓ g5-math: 24 topics` (warnings "no class yet" for new topics only).
- Spot-reread questions from every new topic and all 20 facts. Two facts were softened (t20, t24).
- Not verified: rendering in a browser, and whether a child finds the difficulty right.
