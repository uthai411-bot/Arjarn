# Coverage report: g3-math (Grade 3 maths)

Build: `scripts/gen-rounds/g3-math-new.mjs` (+ `g3-math-new-lib.mjs`, `g3-math-new-t15..t23.mjs`).
Verify: `npm run -s verify:school -- g3-math` prints `✓ g3-math: 23 topics`.

## Gap item -> new topic

| Gap item (UK / US) | New topic |
|---|---|
| UK times-table recall fluency (MTC style), US 3.OA.9 patterns in the table | t15 Fast times tables and number patterns |
| US 3.OA.3-4 unknown factor, equal groups, arrays; 3.OA.8 two-step with a letter; bar models | t16 Find the unknown |
| US 3.NBT.3 multiply by multiples of 10 | t17 Multiples of 10 |
| US 3.MD.5-7 area by tiling, length x width | t18 Area by tiling |
| US 3.MD.7 distributive area model, L-shapes | t19 Split areas |
| UK money problems with decimals to 2 places (hundredths) | t20 Baht with decimals |
| US 3.NF.2 fractions on a number line; 3.G.2 equal parts of a shape | t21 Fractions on a line |
| US 3.NF.3 compare fractions; UK fractions beyond one whole, same-denominator addition above 1 | t22 Compare fractions |
| US 3.MD.4 line plots with halves and quarters; UK statistics displays | t23 Line plots |
| Count in hundredths | Partly already in t09; reinforced in t20 |
| Real 6-second timer (Multiplication Tables Check) | Not deliverable on screen: taught as a self-timing routine in t15, no timed test |
| Physical tiling and measuring with real tiles or rulers | Not deliverable on screen: simulated with squared diagrams and a "try it at home" tip |

## Counts

- New topics: 9 (units u7, u8, u9), t15-t23. Course now has 23 topics.
- Lesson words per topic: 777, 855, 660, 676, 716, 662, 672, 667, 695 (total about 6,380). Every lesson has 4 or more worked examples.
- Per topic: practice 14-15, check 2.
- Round questions per topic: R2 30, R3 30, R4 25 (t21 R2 has 29 because one duplicate stem was dropped). Total 764.

## Hours (`node scripts/school-hours.mjs 3`)

- Grade 3 maths: 14.0 h before, 26.1 h now.
- Grade 3 total: 87.2 h before, 126.3 h now.

## Not verified

- No browser playthrough of the new figures. Figures were only checked by size and viewBox in the verifier.
- Only about 15% of generated questions were read by hand.
