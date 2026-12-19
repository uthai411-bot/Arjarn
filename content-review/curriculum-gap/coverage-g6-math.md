# G6 Maths: gap coverage (course g6-math)

15 new topics (t19-t33) were appended to `public/school/g6-math.json` in 3 new units. Existing topics t01-t18 are unchanged. Map entries were added in `public/school/map/g6-math.json`. Generator scripts: `scripts/gen-rounds/g6-math-new.mjs` and `g6-math-new-t19.mjs` ... `t33.mjs`.

`npm run -s verify:school -- g6-math` prints `✓ g6-math: 33 topics`. The remaining warnings say "no class yet" (teach, episode and watch are optional) and "practice is all number" for t27-t30.

## Gap item -> new topic

| Gap item | New topic |
|---|---|
| Decimal arithmetic (add, subtract, multiply, divide, using known facts) | t19 Decimal arithmetic |
| Standard form (large and small numbers) | t20 Standard form |
| Absolute value | t21 Absolute value, inequalities and error intervals |
| Inequalities (solving, number line) and error intervals | t21 |
| Sequences and the nth term | t22 Sequences and the nth term |
| Rational numbers on the coordinate plane (four quadrants) | t23 Coordinates and linear graphs |
| Linear graphs and y = mx + c | t23 |
| Independent and dependent variables | t23 |
| Rearranging formulae | t24 Formulae: rearranging, factorising, simple interest |
| Factorising | t24 |
| Simple interest | t24 |
| Unit rates | t25 Unit rates, speed and density |
| Ratio tables and ratio graphs | t25 |
| Speed (distance, speed, time) | t25 |
| Density | t25 |
| Unit conversion by ratio | t25 |
| Inverse proportion | t26 Inverse proportion, scale and maps |
| Scale (maps, plans, models) | t26 |
| Circles (circumference and area, semicircles, composite shapes) | t27 Circles |
| Volume of prisms and cylinders | t28 Volume and surface area |
| Volume with fractional edges | t28 |
| Nets and surface area | t28 |
| Parallel-line angles | t29 Angles in parallel lines and polygons |
| Polygon angle sums (interior and exterior) | t29 |
| Rotation | t30 Rotation, enlargement and shapes on the plane |
| Enlargement (including fractional scale factors) | t30 |
| Polygons on the coordinate plane | t30 |
| Pythagoras' theorem | t31 Pythagoras' theorem |
| Dot plots, frequency tables, histograms | t32 Data displays, quartiles and spread |
| Box plots, quartiles and IQR | t32 |
| Mean absolute deviation (MAD) | t32 |
| Scatter graphs, correlation, line of best fit | t33 Scatter graphs and Venn diagrams |
| Venn diagrams | t33 |

## Not deliverable on screen

| Item | Reason |
|---|---|
| Drawing with a protractor or compass (angles, circles, constructions of new shapes) | No physical tools. The lessons use ready-made figures and coordinates. |
| Building a real net of a cuboid or prism and folding it | It needs paper and scissors. The lesson shows the net as a figure and asks for face areas. |
| Taking real measurements (a wheel, a pond, speed on a track) | Done with given numbers. |
| Drawing a line of best fit with a ruler, or plotting a scatter graph by hand | The child reads a drawn line, or uses its equation, and cannot draw it. |
| Drawing a rotation or enlargement as a picture | The child gives coordinates of the image, not a drawing. |

## Counts

| | Value |
|---|---|
| New topics | 15 (t19-t33) in units u7, u8 and u9 |
| New lesson words (text, steps, term meanings) | about 10 900, about 650 to 900 per topic |
| Lesson blocks per topic | 11 to 12 |
| Practice per topic | 13 questions (about 195 in total) |
| Check per topic | 2 questions (30 in total) |
| Rounds 2, 3 and 4 | 25 questions each per topic, so 75 per topic and 1 125 in all |
| Estimated hours, maths G6 (`node scripts/school-hours.mjs 6`) | 18.6 h before, 36.9 h now (base 18.6 + rounds) |

Maths on the G6 rounds is now about double the former total. All four subjects together are 129.9 h at G6.

## Checks made

- Every `num` question has a Python `check` that equals its value, and the verifier ran it.
- I reread the dump of well over 10% of the generated questions across all 15 topics, and every new fact. Several wrong or awkward templates were fixed this way (a false stem about light, duplicate stems, "21th", a non-terminating MAD, equal medians in a "higher median" question).
- Not checked: how the figures look on screen in a browser. Figures are SVG under 4 KB, and the verifier checks their size and structure only.
- Not checked: Thai UI text, as this course is in English.
