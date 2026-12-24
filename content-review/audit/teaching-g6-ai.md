# Teaching audit: g6-ai

All 12 classes read against goals, lesson, practice and check. Code outputs, trace tables, distances, pixel-grid differences and all arithmetic recomputed by hand (twice for t01, t02, t03, t10).

- t01 Rules vs examples (nearest neighbour): OK. All distances, ties (strict d < best_d) and test results verified.
- t02 Pixels to labels: OK. Byte counts and T/L/plus difference counts (13, 13, 9, 1) verified.
- t03 Bias in, bias out: OK. 8/8, 1/4, 9/12 = 75% verified; != variant gives 3 of 4.
- t04 Roles and audiences: FIXED (wording). Class said constraints are new this year, but G5 t06 already taught constraints. Reworded to "context, an example and limits you already know; today a role and a check".
- t05 Big tasks in small steps: OK.
- t06 Steps then check: OK. 4 x 18 = 72, change 28, 3 x 250 + 150 = 900 verified.
- t07 Output formats: FIXED (wording). Same "constraint is new" problem; now "a limit you met before".
- t08 Writing helper: OK.
- t09 Image prompts: OK.
- t10 Explain code, then check: OK. Traces 14, 12, 4, 3 and range(2, 6) verified.
- t11 Whose work is it: OK. Law statement kept general and durable.
- t12 Project: fact-checked report: OK.

## Defects in public/school/g6-ai.json (not edited)
- t04 lesson ("This year you add two more parts: constraints and a check") and t07 lesson (same sentence): G5 t06 already teaches Constraints (length, level, avoid) and G5 t07 has Limits in the Prompt Check. Suggest: "you add a role and a check, and you use constraints more precisely".
- t04 lesson/practice use "Year 2" and "Year 5" wording in places while the rest uses ages; consider "age 7" for consistency (minor).
