# Coverage report: g2-math (grade 2 = England Y3 = US Grade 2)

Source gap list: `math-gap.md` (G2 section, UK gaps and US gaps lines, Top-10 items 6 and 7) plus the G2 must-cover list in `rounds/BRIEF3.md`.
Existing units and topics t01-t14 were not touched. Three new units were appended (u7, u8, u9) with seven new topics (t15-t21).

## New topics

| id | unit | topic | what it closes |
|---|---|---|---|
| t15 | u7 Counting, arrays and times tables | Counting in 5s, odd and even, and arrays | US 2.NBT.2, 2.OA.3, 2.OA.4, 2.G.2 |
| t16 | u7 | Fast 3, 4 and 8 times tables | Top-10 #6 (fluency, mental strategies) |
| t17 | u8 Number lines, money and tenths | Number lines, missing numbers and bar models | US 2.MD.6; UK missing-number and correspondence problems; Top-10 #7 |
| t18 | u8 | Baht and satang with a decimal point | money with 2 decimals (NC Y3, CCSS 2.MD.8) |
| t19 | u8 | Fractions on a number line | fractions as numbers on a line (CCSS 3.NF.2 first look) |
| t20 | u8 | Dividing by 10: tenths and millimetres | UK tenths from dividing 1-digit numbers; mm-level measuring; inches/feet (partial) |
| t21 | u9 More data and graphs | Line plots, scaled charts and two-step data problems | US 2.MD.9; UK scaled bar chart two-step problems |

## Gap item -> new topic

| Gap item | Source | Covered in | Notes |
|---|---|---|---|
| Skip-count by 5s to 1,000 (also across a hundred and 1,000) | US 2.NBT.2 | t15 | lesson, practice, rounds (count on/back, gaps, find the mistake); counting in 100s in Round 3 |
| Odd and even (pairing, ones digit) | US 2.OA.3 | t15 | also reused in t16, t17, t21 rounds |
| Rectangular arrays, rows and columns, repeated addition (up to 5 x 5 first, then larger in Round 3/4) | US 2.OA.4 | t15 | dot-array figures |
| Partition a rectangle into rows and columns of equal squares | US 2.G.2 | t15 | grid figures, count and "not coloured" questions |
| Times-table fluency for 3, 4, 8 and mental strategies (doubling, double+one, fact families, commutativity, missing factor, division facts) | Top-10 #6, must-cover | t16 | Round 4 mixes earlier topics |
| Timed recall (UK Year 4 check style: 25 questions, 6 seconds each) | Top-10 #6 | t16 (partly) | **not deliverable on screen as a timer**: the app has no per-question timer. The idea (6 seconds, no counting) is taught and quick-fire sets of 30 questions give the practice; the real timed check starts in G3 per the plan |
| Number-line sums and differences (jumps in tens and ones, back jumps, to 100 and over 100) | US 2.MD.6 | t17 | jump figures drawn in SVG |
| Missing-number problems, unknown in any position (a + ? = b, ? - a = b, a - ? = b) | UK, Top-10 #7, US 1.OA/2.OA | t17 | |
| Correspondence problems ("n objects connected to m objects", outfits) | UK | t17 | |
| Bar-model word problems (part-whole, three parts) | Top-10 #7 | t17 | model figures |
| Critique/explain tasks ("find the mistake", "who is right and why") | Top-10 #7 | Round 3 and 4 of t15-t21 | typed corrections and reason-choice items |
| Money with 2 decimals (write, convert, add, subtract, change, compare, coin totals) | must-cover | t18 | baht and satang, coins 25/50 satang and 1/2/5/10 baht |
| Fractions on a number line (halves, thirds, quarters, fifths, tenths; beyond 1 up to 2; equivalence on the line; comparing unit fractions) | must-cover (CCSS 3.NF.2 first look) | t19 | |
| Dividing one-digit numbers by 10 (tenths) | UK | t20 | |
| mm-level measuring (read a ruler in mm, cm and mm, convert, compare, add) | UK | t20 | ruler figure; reading a real ruler is not possible on screen, the figure stands in |
| Inches and feet (2.MD.1-4) | US | t20 (partial) | lesson "Go further" and a few Round 3/4 questions (1 foot = 12 in, 1 inch about 2.5 cm). **Measuring with a physical inch ruler is not deliverable on screen.** Thai school measures are metric, so imperial is kept light |
| Line plots (make and read; measurements to whole cm; most common, shortest/longest, counts) | US 2.MD.9 | t21 | line-plot figures |
| Scaled bar chart and pictogram two-step problems (key 2/5/10/3/4/8, halfway bars on a scale of 10) | UK | t21 | |
| "Make 3-D shapes" (practical) | UK | **not deliverable on screen** | needs physical modelling materials; 3-D shape names and faces are already in the existing shapes unit (t13) |
| 2.NBT.8 mentally 10/100 more or less | US | already covered (t03) | no change |

## Counts

- New units: 3 (u7, u8, u9). New topics: 7 (target for G2 was 7).
- Lesson words per topic (the checker's word count): t15 395, t16 367, t17 401, t18 316, t19 347, t20 342, t21 355 (total about 2,500). Blocks per lesson 12-16, with 4 to 6 worked examples each, a `terms` block, a common-mistake tip, a figure or table and a final `think`.
- Questions per topic: 8 practice, 2 check, Round 2 / Round 3 / Round 4 = 30 / 30 / 30. Total 700 new questions (56 practice, 14 check, 630 round questions).
- Round 4: 22-24 of 30 are typed answers in every topic, every choice has 4 options, each Round 4 mixes earlier topics (place value, perimeter, money, tables, odd/even, fractions of amounts, time), plus find-the-mistake, table and chart contexts.
- Figures: SVG dots, grids, number lines, bar models, fraction lines, line plots, bar charts, pictograms and rulers, all under 4 KB (largest about 2.8 KB).
- Estimated hours (`node scripts/school-hours.mjs 2`, which counts only words and questions): G2 maths 12.3 h before, 21.3 h now (+9.0 h). The seven new topics average about 1.2-1.3 h each, a little under the 1.3-1.6 target because the lesson text stays at 316-401 words (the brief allows 300-500) and the rounds are capped at 30 questions.
- `npm run -s verify:school -- g2-math` prints `✓ g2-math: 21 topics`. Every `num` question has a Python `check` that the verifier ran.

## Not verified or left open

- Pedagogy and wording were reread on a sample of about 20% of the questions (all topics, all rounds) and on every new lesson fact (Egyptian unit fractions, Thai coin values, 1 inch about 2.5 cm, 12 inches in a foot, England Year 4 times tables check format, kangaroo leap, raffia palm leaf length, "milli" from Latin). Choice questions without a `check` expression (odd/even, "which is bigger", fraction-line choices) rely on values computed in the generator, not on the Python check.
- The kangaroo-leap and raffia-palm facts are rounded ("up to about 8 metres", "more than 20 metres"); worth a second look if a stricter source is wanted.
- No `teach`, `episode` or `watch` for the new topics (the checker only warns, as the brief allows).
- Generators (rerunnable, same output): `scripts/gen-rounds/g2-math-new.mjs` with `g2-math-new-lib.mjs` and `g2-math-new-t15.mjs` to `g2-math-new-t21.mjs`.
