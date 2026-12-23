# Audit 2: Botopia EP Maths G4, G5, G6 against US, UK, Cambridge and IB PYP

Courses audited: `public/school/g4-math.json` (25 topics), `g5-math.json` (24), `g6-math.json` (33). Nothing was edited; this is the audit and the plan.
Date: 2026-12-23.

## Grade mapping used (by age)

| Botopia | Age | US | England | Cambridge | IB PYP |
|---|---|---|---|---|---|
| G4 | 9-10 | Grade 4 | Year 5 | Primary Stage 5 | Phase 3-4 |
| G5 | 10-11 | Grade 5 | Year 6 (KS2 end, SATs) | Primary Stage 6 (Primary Checkpoint year) | Phase 4 |
| G6 | 11-12 | Grade 6 | Year 7 (KS3) | Lower Secondary Stage 7 | Phase 4-5 (PYP ends at age 12) |

The brief calls G6 "end of Primary Checkpoint level". By age, the Primary Checkpoint is taken at the end of Stage 6, which is G5. I audited G5 against the Checkpoint style and G6 against Stage 7.

## Sources actually read, and what could not be read

Read in full or in the relevant part:
- England National Curriculum maths programmes of study (gov.uk), Year 5, Year 6 and Key Stage 3 statutory lists: https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study
- Common Core State Standards for Mathematics, domain pages: Grade 4 NF, MD, OA, NBT; Grade 5 NF, MD, G; Grade 6 RP, NS, EE, SP, G (thecorestandards.org/Math/Content/N/XX/).
- IB PYP Mathematics scope and sequence (IB, 2009), phases 3 and 4 for all five strands (copy at aischool.net), plus a school's grade-level adaptation (Tema International School, tis.edu.gh) for Grades 4-6 pattern and number.
- Cambridge Primary Checkpoint Mathematics 0845/01 specimen paper 2014 (cienotes.com), 31 questions. This shows what is really tested at the end of Stage 6.

Could NOT read:
- The Cambridge Primary Mathematics framework 0096 (Stage 5, 6) and Lower Secondary Stage 7 objective text. The official copy needs the School Support Hub log-in, and the third-party copies returned 404, 429 or unreadable pages. Cambridge rows are therefore based on the Checkpoint specimen paper plus my memory of the framework strands. Each Cambridge-only item is flagged "C?" below. Treat Cambridge percentages as estimates.
- CCSS pages for 4.G, 5.OA, 5.NBT and 6.SP detail were taken from the domain summaries and memory (6.SP was read).
- The IB PYP Phase 5 column did not extract from the PDF text; Phase 5 is represented through the Phase 4 text and the TIS Grade 6 benchmarks.

Earlier audits read: `coverage-g4/g5/g6-math.md`, `classes-g4-math.md`, `review-uk-math-g5-g6.md`, `review-us-math-g5-g6.md`. I did not repeat them; I trusted the current JSON files and checked by keyword search (all text: lessons, practice, checks, Rounds 2-4) and by reading question stems.

## How the courses are built (for judging depth)

Each topic: 12-14 practice, 2 check, and Rounds 2/3/4 with 17-25 questions each (G4 t01-t14 and G5 t01-t14: about 20/20/17; later topics 25/25/25). Hardest Round 4 questions are mostly one or two steps with a "spot the mistake" or multi-step word problem now and then. The 2-question check per topic is thin evidence on its own: passing it does not prove mastery, but the Rounds add a lot of practice. Verdict meaning: `full` = taught and practised to the level the frameworks ask for; `shallow` = taught, but few questions, a lower level, or only reading the idea; `missing` = not found in lessons or questions (keyword search plus reading).

A cross-grade finding: **probability, Venn and Carroll diagrams, tally and frequency tables, pictograms and surveys appear nowhere in G4 or G5**, and tally/bar charts appear only in G3 t14 (Venn/Carroll and pictogram not found in G3 either). Probability first appears in G6 t14. Cambridge and IB expect these from Stage 3-5. The G1-G3 audit should be checked for the same hole; the G4 data topic below assumes the basics (tally, pictogram, bar chart) are NOT yet taught.

---

# G4 (Year 5, US 4, Cambridge Stage 5)

Frameworks: US, UK, Cam (Cambridge), IB. `C?` = Cambridge row not verified against framework text.

| Item | Required by | Where taught | Verdict |
|---|---|---|---|
| Read, write, order, compare numbers to 1,000,000; digit values | US UK Cam IB | t01 | full |
| Round whole numbers to 10, 100, 1,000, 10,000, 100,000 | US UK Cam | t01 | full |
| Count forwards/backwards in steps of powers of 10 from any number | UK Cam | t01 (1 question) | shallow |
| Number names and expanded form of 6-digit numbers (4.NBT.2) | US | t01 (never asked) | shallow |
| Negative numbers in context, counting through zero | UK Cam | t02 | full |
| Roman numerals to 1000, years | UK | t02 | full |
| Add/subtract more than 4 digits, columns, mentally, estimate | US UK Cam | t03 | full |
| Multi-step word problems with all four operations; interpret remainders | US UK Cam | t03, t06, t18 | full |
| Multiplicative comparison ("times as many") vs additive | US | t18 | full |
| Factors, factor pairs, multiples, primes to 100, squares, cubes | US UK Cam IB | t04 | full |
| Tests of divisibility (by 2, 3, 4, 5, 6, 9, 10, 100) | Cam C? | none | missing |
| Multiply up to 4 digits by 1 and 2 digits (long multiplication) | US UK Cam | t05 | full |
| Short division with remainders in context | US UK Cam | t06 | full |
| Multiply/divide whole numbers and decimals by 10, 100, 1000 | UK Cam | t05, t06, t09, t17 | full |
| Mental calculation with large numbers: partition, compensate, double/halve | UK Cam | t18 | full |
| Distributive/associative properties; equals sign as "balance" | US UK | t18 (one mention) | shallow |
| Equivalent fractions, including tenths and hundredths | US UK Cam IB | t07 | full |
| Improper fractions <-> mixed numbers | US UK Cam IB | t07 | full |
| Compare/order fractions whose denominators are multiples of one number | UK | t07 | full |
| Compare fractions with unlike denominators or against a benchmark such as 1/2 (4.NF.2) | US Cam | t07 (only multiples) | shallow |
| Place fractions and decimals above 1 on a number line | US Cam IB | t07, t15, t25 (few questions) | shallow |
| Add/subtract fractions: same denominator, and multiples; mixed numbers | US UK Cam IB | t08 | full |
| Fraction or mixed number x whole number | US UK | t08 | full |
| Decompose a fraction into a sum of unit fractions (4.NF.3b) | US | t15 | full |
| Decimals to 3 places: read, write, order, thousandths | UK Cam IB | t09 | full |
| Round decimals to nearest whole and to 1 decimal place | UK Cam | t09 (9 questions) | full |
| Decimals <-> fractions (tenths, hundredths); add tenths and hundredths (4.NF.5-6) | US UK IB | t15 | full |
| Add/subtract decimals; decimal x or / whole number; money and measures | UK Cam | t16, t17 | full |
| Percent symbol; %<->fraction<->decimal; 1/2, 1/4, 1/5, 2/5, 4/5, 25ths; % of an amount | UK Cam IB | t10 | full |
| Scaling by simple fractions; simple rates | UK | t20 | full |
| Patterns from a rule; features the rule does not state (4.OA.5) | US Cam IB | t19 | full |
| Convert metric units; imperial equivalents (inch, pound, pint) | US UK Cam IB | t09, t21 | full |
| Converting units of time (s/min/h/day/week/month/year, leap year, 12h <-> 24h) | US UK Cam IB | none in questions; t14 only elapsed time | shallow |
| 24-hour clock, timetables, elapsed time | UK Cam IB | t14 | full |
| Perimeter of composite rectilinear shapes; area of rectangles; estimate irregular area | US UK Cam IB | t11 | full |
| Unknown side from area or perimeter (4.MD.3) | US | t11, t24 | full |
| Estimate and measure volume (cm3 cubes), capacity in l and ml | UK IB | t22 | full |
| Angle types; measure and draw angles with a protractor | US UK Cam IB | t12 (no protractor figure; reasoning only) | shallow |
| Angles on a line, around a point; angle addition (4.MD.7) | US UK | t12 | full |
| 3-D solids from 2-D drawings; faces, edges, vertices | UK Cam IB | t23 | full |
| Regular/irregular polygons; properties of rectangles; parallel and perpendicular; triangle types | US UK Cam | t24 | full |
| Lines of symmetry | US Cam IB | t24 | full |
| Coordinates in the first quadrant | Cam IB | t13 | full |
| Reflect and translate a shape (UK Y5) | UK Cam IB | t13 (vertical mirror lines only, no horizontal or diagonal) | shallow |
| Rotational symmetry, quarter/half/full turns, compass directions N/E/S/W | Cam IB | none | missing |
| Read line graphs; solve problems; tables | UK | t14 | full |
| Line plot with fractions (4.MD.4) | US | t25 | full |
| Tally, frequency tables (including grouped), bar charts with scales, pictograms | Cam IB | none at G4 (bar charts G3 only) | missing |
| Venn and Carroll diagrams | Cam IB | none | missing |
| Choose and use mode, median, range | Cam IB | t25 (range only; median 2 questions) | shallow |
| Plan a survey, choose a graph to show data | Cam IB | none | missing |
| Language of chance: impossible ... certain, likely/unlikely, simple trials | Cam IB | none | missing |

## G4 new topics (priority order)

Existing last topic is t25 in unit u9. Put these in a new unit u10 "Data, chance, time and turns".

1. **t26 Collecting and showing data** (P1). Goals: sort data with tally charts and frequency tables, including grouped intervals (0-4, 5-9, ...); read and draw bar charts and pictograms with a scale of 2, 5, 10; sort with Venn and Carroll diagrams; find the mode, median and range; plan a short survey and pick a sensible graph. Unit u10. After t14 and t25. (If the G3 audit adds tally/pictogram/bar charts, trim this to grouped data, Venn/Carroll and median.)
2. **t27 Time and the calendar** (P2). Goals: convert between seconds, minutes, hours, days, weeks, months and years; use leap years; change between 12-hour and 24-hour time; solve timetable and elapsed-time problems that need conversion (e.g. 135 minutes to hours and minutes, 3 weeks 2 days to days). After t14.
3. **t28 Comparing fractions of different families** (P2). Goals: compare fractions with unlike denominators (3/5 v 2/3) using common denominators and common numerators; use 1/2 and 1 as benchmarks; place fractions and mixed numbers above 1 and decimals on one number line; order a mixed list of fractions and decimals. After t07, t15.
4. **t29 Chance** (P3, Cambridge/IB only). Goals: use impossible, unlikely, even chance, likely, certain; put events on a 0-to-1 line using words and simple fractions; run simple trials with a coin, spinner and dice and compare results with what you expect; list all outcomes of one event. After t26.
5. **t30 Turns, symmetry and compass points** (P3). Goals: use quarter, half and three-quarter turns, clockwise and anticlockwise; find rotational symmetry (order 1-4) of simple shapes; reflect shapes in horizontal, vertical and diagonal mirror lines on a grid; use the eight compass points to give directions. After t13, t24.

## G4 strengthen existing topics

- t01: add a Round 3/4 block of counting in steps of 10, 100, 1,000, 10,000 and 100,000 from awkward starts (e.g. 238,400 back in 10,000s), and expanded-form / word-name questions.
- t04: add a divisibility-rules lesson block and 8 Round questions ("is 4,356 divisible by 9?").
- t07: add questions comparing 3/5 v 2/3 and a benchmark (see t28 if it is not added).
- t12: add figures of a protractor with the angle reading, so the child must pick the correct scale (inner v outer scale). Right now only reasoning is tested.
- t13: add horizontal mirror lines and a "reflect, then translate" pair in Round 4; the lesson already warns about order, the questions rarely test it.
- t18: add 6 questions on the equals sign as balance (e.g. 7 + 8 = [] + 9) and the distributive law (13 x 7 = 10 x 7 + 3 x 7).
- t25: add questions with the median and mode for a line plot, not only range and total.
- All topics: Round 4 is mostly one step. Add 3-4 genuine two-step or three-step problems per topic in t01-t14 (which have only 17 Round 4 questions).

## G4 verdict

Strong on number, calculation, fractions, decimals, percentages and measures: that part meets England Year 5 almost line by line, and covers US Grade 4 number and operations, fractions (the standards for denominators 10 and 100, decomposing, multiplying by a whole number) and measurement, with the Round practice at a good volume. Against the **UK** a passing child covers about 93% of the benchmark rows (gaps: converting units of time, protractor skill on screen, reflection variety). Against **US Grade 4** about 89% (gap: unlike-denominator comparison; expanded form; geometry classification is OK). Against **Cambridge Stage 5** about 75% (estimate, framework not read): the data handling and chance strands are absent and rotational symmetry and compass directions are missing. Against **IB PYP Phase 3-4** about 71%: data handling (graph types, mode/median/range, probability, Venn/Carroll), symmetry/turns and the survey-design outcomes are not there. A passing child is equivalent to a good England Year 5 child for number and measures but not for statistics and chance; add t26-t30 (plus the Round-4 strengthening) and the equivalence holds for all four.

---

# G5 (Year 6, US 5, Cambridge Stage 6 / Checkpoint)

| Item | Required by | Where taught | Verdict |
|---|---|---|---|
| Read, write, order, compare to 10,000,000; digit values | UK Cam | t01 | full |
| Round to a required accuracy; negative numbers in context, intervals across 0 | UK Cam IB | t01 | full |
| Long multiplication 4 digits x 2 digits | US UK Cam | t02 | full |
| Long division 4 digits / 2 digits; remainder as whole, fraction, decimal | US UK Cam | t03 | full |
| Order of operations with brackets and powers | US UK Cam | t04 | full |
| Mental calculation, mixed operations, estimation, inverse checks | UK Cam | t20 | full |
| Factors, multiples, primes (revisited, used to simplify) | UK Cam | G4 t04, t05 | full |
| Powers of 10, exponents, decimals x/÷ 10, 100, 1000 | US UK IB | t15 | full |
| Square roots and cube roots as the inverse of squares and cubes | Cam IB | none (only squares used) | missing |
| Simplify fractions; common denominators; add/subtract unlike and mixed numbers | US UK Cam IB | t05 | full |
| Compare and order fractions greater than 1, mixed with decimals and % | UK Cam | t05, t07 | full |
| Multiply two proper fractions; divide a proper fraction by a whole number; fraction of an amount | US UK Cam | t06 | full |
| Multiply fractions with mixed numbers (5.NF.6), fraction of a mixed quantity | US | t06 (1 question; t05, t18 incidental) | shallow |
| Area of a rectangle with fractional sides by tiling (5.NF.4b) | US | none | missing |
| Multiplication as scaling: product bigger/smaller than factor (5.NF.5) | US | t19 | full |
| Fraction as division; fraction -> decimal | US UK Cam IB | t18 | full |
| Divide unit fractions by whole numbers and the reverse (5.NF.7) | US | t19 | full |
| Decimals add, subtract, multiply, divide to 3 dp; money and measures | US UK Cam | t15-t17 | full |
| FDP equivalences; % of amounts (e.g. 15% of 360); compare forms | UK Cam IB | t07 | full |
| Ratio, sharing in a ratio, scale factor, similar shapes (UK Y6 unequal sharing) | UK Cam IB | t08 | full |
| Simple formulae, sequences, missing-number problems, two-unknown pairs, enumerate | UK | t09, t21 | full |
| Convert metric units to 3 dp; miles <-> km | US UK Cam | t10 | full |
| Convert and calculate with units of time (hours/min/s, days, years), 12h/24h, timetables | UK Cam IB | none beyond incidental | shallow |
| Volume of cubes and cuboids in cm3 and m3 | US UK Cam | t10 | full |
| Volume is additive: composite solids from two prisms (5.MD.5c) | US | none | missing |
| Area of parallelograms and triangles; same area, different perimeter | UK Cam | t11 | full |
| Angles at a point, on a line, vertically opposite; triangle 180, quadrilateral 360 | UK Cam | t12 | full |
| Parts of a circle; diameter = 2 x radius | UK Cam IB | t12 | full |
| Nets, 3-D shapes, surface area | UK Cam IB | t22 | full |
| Draw 2-D shapes from dimensions and angles; draw angles with a protractor | UK Cam | t23 (reasoning; no real drawing) | shallow |
| Angle sum of polygons; regular polygon angles; quadrilateral hierarchy (5.G.3-4) | US UK | t23 | full |
| Four-quadrant coordinates; translate; reflect in the axes | UK Cam | t13 | full |
| Ordered pairs from two rules, first-quadrant graph (5.OA.3) | US | t21 | full |
| Rotational symmetry and its order; reflective symmetry of any polygon | Cam IB | none at G5 (line symmetry G4 t24) | missing |
| Compass points and bearings | IB Cam C? | none | missing |
| Congruent and similar shapes explained (IB P4); scale enlargement | IB Cam | t08 (similar, 7 questions) | shallow |
| Pie charts and line graphs; read and construct | UK Cam | t14 | full |
| Mean (and fair-share meaning) | UK Cam IB | t14, t24 | full |
| Mode, range from a data set; median | Cam IB | t24 (mode, range); median lesson only | shallow |
| Line plot with fractions; redistribute (5.MD.2) | US | t24 | full |
| Frequency tables, bar charts, Venn and Carroll diagrams, survey design | Cam IB | none | missing |
| Probability on a 0-1 scale; experimental v theoretical; fair/unfair games | Cam IB | none (incidental only) | missing |

## G5 new topics

Existing last topic is t24 in unit u8. New unit u9 "Data, chance, symmetry and extra measures".

1. **t25 Fractions with mixed numbers and fractional areas** (P1). Goals: multiply a fraction by a mixed number and a mixed number by a whole number; find the area of a rectangle with fractional sides by tiling and by multiplying; explain why multiplying by a fraction less than 1 shrinks a number; solve two-step fraction word problems. After t06, t19.
2. **t26 Time, units and composite solids** (P1). Goals: convert and calculate with hours, minutes, seconds, days, weeks and years; switch 12h/24h and read a timetable that crosses midnight; find the volume of an L-shaped solid by adding two cuboids; solve multi-step measure problems that mix units. After t10.
3. **t27 Handling data: tables, charts and Venn diagrams** (P1). Goals: collect data with tally and frequency tables, grouped data included; draw and read bar charts with scales; sort with Venn and Carroll diagrams; find mode, median, mean and range and say which average fits; plan a survey and spot a biased question. After t14, t24.
4. **t28 Probability: the 0-1 scale and fair games** (P2, Cambridge/IB). Goals: place events on a 0-1 scale as fractions, decimals and percentages; work out the probability of an event with equally likely outcomes; compare experimental results with theoretical probability; judge whether a game is fair; list outcomes with a table or simple tree diagram. After t27.
5. **t29 Symmetry, similar shapes and compass bearings** (P2). Goals: find the order of rotational symmetry of shapes; reflect shapes in any mirror line; say what makes two shapes congruent or similar; enlarge a shape by a scale factor on a grid; read the eight compass points and give three-figure bearings from a diagram. After t13, t23.

## G5 strengthen existing topics

- t04 or t15: add square roots and cube roots as inverse operations (sqrt of 81, cube root of 27, estimate sqrt 50).
- t06: add 6-8 questions with mixed numbers (2 1/2 x 3/4, 1 1/3 of a quantity).
- t08: add similar-shape questions that find a missing side from a scale factor (Round 3/4) and a proper unequal-sharing word problem set ("A gets 3 times as much as B").
- t12: add 8 questions on circles (radius/diameter in a figure, a chord is not a diameter).
- t23: add figures with a protractor where the child reads the angle (the review file already flagged t23-L4-p1/p2 as broken).
- t24: add median and mode questions with a frequency table and an even number of values.
- Round 4 in t01-t14 has only 15-17 items and is mostly one step; add 4 multi-step problems per topic, especially t13 and t14 (15 Round 4 items each).

## G5 verdict

Against the **UK** National Curriculum Year 6 a passing child is about 96% there. The only gaps are unit-of-time problems and real drawing with a protractor (screen limit); rotational symmetry and bearings are not required by England. Against **US Grade 5** about 86%: gaps are fraction x mixed number, fractional-side areas and additive volume. Against **Cambridge Stage 6** about 78% by table rows, but lower in marks that matter at the Checkpoint (estimate; Cambridge framework not read, but the Checkpoint specimen paper includes a Venn diagram, grouped frequency table, mode, range, a 24-hour clock question and a symmetry question that G5 never trains): the data and chance strands are largely absent, and a G5 child would lose around 6-8 of the 40 marks on Paper 1 in those areas, though they are strong on the calculation questions. Against **IB PYP Phase 4** about 62%: data handling, probability, symmetry/similarity and bearings outcomes are missing. A passing child is equivalent for England SATs-style content and for most of US Grade 5, but NOT for the Cambridge Primary Checkpoint or the PYP exhibition-year mathematics. Adding t25-t29 closes that.

---

# G6 (Year 7, US 6, Cambridge Stage 7)

Note: G6 is already ahead of Year 7 in places (Pythagoras, quartiles and IQR, MAD, standard form, simple interest, rearranging formulae, y = mx + c). Those extras do not make up for the gaps below, because the basics are what a Year 7 or Stage 7 test checks.

| Item | Required by | Where taught | Verdict |
|---|---|---|---|
| Negative integers, all four operations | US UK Cam | t01 | full |
| Prime factorisation, HCF, LCM, GCF/LCM word problems | US UK Cam | t02 | full |
| Powers, roots, order of operations | US UK Cam | t03 | full |
| Decimals: ordering, rounding to d.p. and s.f., estimating by 1 s.f. | UK Cam | t04 | full |
| Decimal arithmetic, all four operations (6.NS.3) | US UK | t19 | full |
| Fractions: four operations, mixed, negative; divide by a fraction (6.NS.1) | US UK Cam | t05, t15, t16 | full |
| Standard form | UK Cam | t20 | full |
| Fractions <-> decimals including recurring decimals | UK Cam | t06 (recurring only mentioned in lessons) | shallow |
| Percentages: of an amount, as a percentage, increase and decrease | US UK Cam IB | t06 | full |
| Reverse percentages, original value, percentages over 100%, VAT, discount, profit | US UK Cam | t06 (few Round 4 questions) | shallow |
| Ratio notation, sharing, ratio and fractions, direct proportion | US UK Cam | t07 | full |
| Unit rates, ratio tables, speed, density, unit conversion by ratio | US UK Cam | t25 | full |
| Inverse proportion, scale, maps | UK Cam IB | t26 | full |
| Currency exchange and everyday financial maths (simple interest, exchange rates) | UK Cam | t24 (interest only) | shallow |
| Absolute value, ordering rational numbers, inequality symbols | US UK | t21 | full |
| Rational numbers (negative fractions/decimals) placed on a number line (6.NS.6) | US | t05, t21 (few) | shallow |
| Use a calculator sensibly and interpret the display | UK Cam | none (5 passing mentions) | missing |
| Algebraic notation, collect like terms, expand one bracket, substitute | US UK Cam | t08 | full |
| Vocabulary: term, coefficient, factor, quotient; equivalent expressions (6.EE.2b, 3, 4) | US | t08 (lesson mention only) | shallow |
| One- and two-step equations, brackets, negative answers, forming from words | US UK Cam | t09 | full |
| Equations with the unknown on both sides (e.g. 5x + 3 = 2x + 15) | UK Cam | t09 lesson mentions "both sides", no such question | missing |
| Solve inequalities, number-line display | US UK | t21 | full |
| Sequences, term-to-term, nth term | UK Cam | t22 | full |
| Coordinates, tables of values, linear graphs, y = mx + c, independent/dependent | US UK Cam | t23 | full |
| Rearrange formulae, factorise by HCF | UK | t24 | full |
| Real-life graphs: distance-time, conversion graphs, reading a rate from a graph | UK Cam | none | missing |
| Area of triangle, parallelogram, trapezium, compound shapes | US UK Cam | t10 | full |
| Circles: circumference, area, composite shapes | UK Cam | t27 | full |
| Volume and surface area of prisms and cylinders, nets, fractional edges | US UK Cam | t28 | full |
| Angle facts, parallel lines, polygons | UK Cam | t11, t29 | full |
| Constructions with ruler and compasses | UK Cam | t12 (figure reasoning only) | shallow |
| Pythagoras' theorem (ahead of Year 7) | UK US | t31 | full |
| Translate, reflect in the axes, rotate and enlarge about the origin | UK Cam IB | t30 | full |
| Reflect in lines other than the axes (x = 2, y = x), rotate/enlarge about any centre | UK Cam | t30 (1 mention) | shallow |
| Congruent triangles: SSS, SAS, ASA, RHS; congruence vs similarity | UK IB | t30 (4 lesson mentions, 1 question) | missing |
| Reflective and rotational symmetry of polygons; tessellation | UK Cam IB | none at G6 (line symmetry G4 only) | missing |
| 3-D properties: cone, sphere; plan and elevation views | UK Cam | t28 (cylinder only) | shallow |
| Bearings | IB (UK Y9) | none | missing |
| Mean, median, mode, range; frequency tables; outliers | UK US Cam | t13 | full |
| Dot plots, histograms, box plots, IQR, MAD | US | t32 | full |
| Scatter graphs, correlation, line of best fit, Venn diagrams | UK | t33 | full |
| Probability scale, equally likely outcomes, sample spaces | UK Cam IB | t14 | full |
| Experimental probability, relative frequency, expected counts, mutually exclusive | UK Cam IB | t14 (one lesson paragraph, 1 question) | shallow |
| Statistical questions, variability, describe shape, centre and spread in context (6.SP.1-3, 5) | US | none | missing |
| Stem-and-leaf diagrams; grouped frequency tables and estimated mean | UK Cam | none | missing |
| Choose a graph; survey design; bias; spreadsheet to handle data | Cam IB | none | missing |

## G6 new topics

Existing last topic is t33 in unit u9. New unit u10 "Data, graphs and symmetry" and u11 "Algebra and money extras".

1. **t34 Statistical questions, surveys and data displays** (P1). Goals: tell a statistical question from a non-statistical one; design a survey and spot bias; draw and read stem-and-leaf diagrams; handle grouped frequency tables and estimate the mean; describe a distribution by centre, spread and shape in context; choose a suitable graph. After t13, t32.
2. **t35 Experimental probability and combined events** (P2). Goals: find relative frequency from trials and use it to predict; compare experimental and theoretical probability; expected outcomes; mutually exclusive events and P(A or B); P(not A). After t14.
3. **t36 Real-life graphs** (P1). Goals: read and draw distance-time graphs and find speed from the gradient; use conversion graphs (currency, units); explain a flat line, steeper line and a return journey; match stories to graphs. After t23, t25.
4. **t37 Equations on both sides and equivalent expressions** (P1). Goals: solve equations with the unknown on both sides, including negatives and brackets; name terms, coefficients, factors and quotients; decide if two expressions are equivalent by substitution and by simplifying; form and solve problems such as "two taxi prices equal". After t08, t09.
5. **t38 Percentages and money in real life** (P2). Goals: reverse percentages (find the original after a % change); percentages over 100%; discounts, VAT, profit and loss; best buy; convert currency with an exchange rate; spot compound v simple changes. After t06, t24.
6. **t39 Symmetry, congruence and transformations in any line** (P2). Goals: find lines and the order of rotational symmetry of polygons, and tessellate; reflect in x = a, y = a and y = x; rotate and enlarge about a given centre; use SSS, SAS, ASA and RHS to decide congruent triangles. After t30.

Optional (P3, IB only): **t40 Bearings, plans and elevations** (three-figure bearings; plan, front and side views of cones, spheres and prisms; cone and sphere vocabulary). Skip if time is tight.

## G6 strengthen existing topics

- t04: add a calculator lesson block and 6-8 questions that read calculator output (rounding, brackets, memory, fraction key).
- t06: add recurring decimals (1/3, 2/9 as repeating), and 6-8 more reverse-percent and over-100% questions in Round 4.
- t08: add the vocabulary block (term, coefficient, factor, quotient) with 6-8 matching questions.
- t09: Round 3/4 questions with the unknown on both sides (or leave to t37).
- t12 and t28: add figure-based questions; add cone and sphere vocabulary to t28.
- t14: add 8 relative-frequency questions in Round 3 (or leave to t35).
- t21: add rational numbers (-2.5, -3/4) on a number line.
- t30: add reflections in x = a and y = x in Round 3/4.
- Review items the earlier reviews flagged: the t29 parallel-line questions have no diagrams; typed-number boxes used with "Show your working" in about 70 G6 questions.

## G6 verdict

Against the **UK** Year 7 programme (with KS3 stretch) a passing child is about 74% of the benchmark rows: the algebra, number and geometry cores are covered and many topics go beyond Year 7; gaps are equations with the unknown on both sides, real-life graphs, congruence, symmetry and stem-and-leaf/grouped data. Against **US Grade 6** about 89%: gaps are 6.SP.1-3 (statistical questions and variability), the expressions vocabulary and the full 6.RP.3c "find the whole" work. Against **Cambridge Stage 7** about 72% (estimate; framework not read): the same gaps plus data-handling and probability experiments and calculator use. Against **IB PYP** end-of-phase outcomes about 50% of the (few, 9) rows I could verify: the pattern/function and number outcomes are well covered; data handling (survey design, spreadsheets), congruence/similarity and bearings are not. A passing child is equivalent to a good Year 7 / Grade 6 child in number, algebra and geometry (and ahead in Pythagoras and statistics spread), but not yet equivalent in data, graphs of real situations, symmetry and probability experiments. Adding t34-t39 closes it for the three Western frameworks; t40 and a spreadsheet exercise are only needed for IB.

---

# Cannot be delivered on a screen (and the nearest substitute)

| Item | Why | Nearest on-screen substitute |
|---|---|---|
| Measuring and drawing angles with a real protractor; drawing a 68 mm line with a ruler (Checkpoint Q8) | Needs physical tools | On-screen virtual protractor/ruler widget: drag the arm and read the scale; questions with a figure of a protractor reading |
| Ruler-and-compass constructions (G6 t12), drawing 2-D shapes from dimensions (G5 t23) | Needs real compasses | Interactive construction widget (drag compass arc, snap to points), or a step-by-step "which step comes next" task |
| Folding a net, building a 3-D model from cubes | Hands-on | Drag-and-fold net animation, isometric cube-building builder; a short parent-led offline activity |
| Real measurement of length, mass, capacity, volume of water | Needs real objects | Virtual balance, jug and ruler with a few objects; one optional offline "measure at home" card for a parent |
| Running real probability trials (coin, dice, spinner) | Physical | A coin/dice/spinner simulator with 10, 100, 1000 trials and a result table |
| Surveying a real class | Needs people | A built-in class data set plus an optional "ask your family" survey sheet the parent enters |
| Handwritten working and written layout (long division by hand) | Handwriting | Stepwise column-method widget where the child types each digit; Show-your-working boxes |
| Spreadsheets for data (IB) | Software | A small simulated spreadsheet with sum/average formulas |
| Reading an analogue clock face | Visual | On-screen clock widget (supported) |

# Doubts and limits of this audit

- The Cambridge framework text was not readable. Cambridge percentages are estimates built on the Checkpoint specimen paper and memory of the strands; "C?" rows (divisibility tests, compass directions) need checking against the framework.
- I judged depth from keyword searches across all text, plus reading question stems for about 15 topics (G4 t07, t08, t10, t12, t13, t14, t24; G5 t05, t06, t08, t10, t14, t22; G6 t09, t13, t14, t30). Topics I did not read stem-by-stem were judged from goals and keyword hits, so a "full" there could be somewhat generous.
- Coverage percentages were computed from the table rows tagged with each framework (full = 1, shallow = 0.5, missing = 0); G5 row counts are US 18, UK 28, Cam 32, IB 17 and G6 IB only 9; a framework with few rows (IB, Cambridge) is a rough estimate.
- The hole in data and probability probably starts in G1-G3 (not audited here); if the G1-G3 audit adds tally/pictogram/Venn/Carroll, trim G4 t26 accordingly.
- Not checked: how the courses actually look on screen, how hard the Round 4 feels to a child, and whether the teaching is understood. I read text, not played the lessons.
