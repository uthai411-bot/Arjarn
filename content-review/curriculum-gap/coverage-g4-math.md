# Coverage report: g4-math (Grade 4 maths)

New units u6-u9, new topics t15-t25 (11 topics, target was 9). Existing t01-t14 untouched.
Verify: `npm run -s verify:school -- g4-math` prints `✓ g4-math: 25 topics`.

| Gap item | New topic |
|---|---|
| UK: decimals read as fractions (0.71 = 71/100) | t15 Decimals as fractions |
| US 4.NF.3 decompose a fraction as a sum | t15 |
| US 4.NF.5-6 denominators 10 and 100, decimal notation | t15 |
| Decimal arithmetic: add and subtract | t16 Add and take decimals |
| x and / by 10, 100, 1000; decimal x or / whole number | t17 Decimals x and / |
| US 4.OA.1-2 multiplicative comparison (bar models) | t18 Times as many |
| UK: mental calculation with large numbers | t18 |
| US 4.OA.5 patterns from a rule | t19 Patterns from a rule |
| UK: scaling by simple fractions, simple rates | t20 Scaling and rates |
| UK: imperial equivalents (inches, pounds, pints) | t21 Inches and pounds |
| UK: estimating volume and capacity; area/volume | t22 Volume and capacity |
| UK: 3-D shapes from 2-D drawings | t23 Solids from drawings |
| UK: regular vs irregular polygons; classifying shapes | t24 Polygons and lines |
| UK: missing lengths and angles from rectangle properties | t24 |
| US 4.G.1-2 parallel/perpendicular lines, right triangles | t24 |
| US 4.G.3 line symmetry | t24 |
| US 4.MD.4 line plots with fractions | t25 Line plots |
| Not deliverable on screen | Building real 3-D models from found cubes; measuring real water or drawing with ruler and protractor (practised only via pictures and numbers) |

## Counts
- New topics: 11. Lesson words per topic: roughly 680-930 (my count, includes table and step text).
- Each topic: 14 practice (t25: 13), 2 check, Rounds 2/3/4 = 25 questions each (825 round questions in total).
- `node scripts/school-hours.mjs 4`: math 27.6 h, total grade 4 114.5 h (rounds 79.5 h).

## Not verified / deviations
- Lessons have 13-18 blocks (brief says 6-12; the verifier allows up to 20).
- Every stated fact was reread; none checked against an outside source (Napier, Fibonacci, cheetah speed, Great Pyramid size are well known but unconfirmed here).
- Figures checked visually only for the cuboid, hundred-square and solids; others by reading code.
