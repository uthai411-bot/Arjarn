# Teaching audit: g7-ai

All 13 lectures read in full against lesson, practice and check. Code outputs and arithmetic re-traced by hand twice. `check-lecture`: 0 errors (3 line-length warnings, pre-existing).

| Topic | Result | Note |
|---|---|---|
| t01 Tokens, context, temperature | OK | All four goals taught with a worked example and a misconception ("low temperature is not true"). |
| t02 Tiny text generator (Markov) | OK | Followers, both functions, dead end, limits, comparison with a real model all covered. Traces correct. |
| t03 Neurons to networks | OK | Neuron, layers, weight counting, loss, training steps taught. Weight counts and totals correct. |
| t04 Prompt anatomy | OK | Six parts, missing-part detective work, one-change-at-a-time, role limits. |
| t05 Delimiters and JSON | OK | JSON rules, json.loads trace, check-before-trust all taught; practice needs nothing extra. |
| t06 Test on five inputs | OK | Five kinds of input, pass check first, pass rate, regression. |
| t07 Versions and changelog | OK | Percentage-point arithmetic correct; regression and rollback taught. |
| t08 Spec first | OK | Five parts of a spec, edge examples, vague versus clear. Size_label boundaries correct. |
| t09 Read before you run | FIXED | Ask in Part 1 said "a list of three numbers" but the list has four; reworded. |
| t10 Test first, assert | OK | Boundary, wrong operator, missing case, wrong thing returned all shown with traces. |
| t11 Debug with AI | OK | Traceback reading, four-part request, checking a fix. |
| t12 Quiz project | FIXED | Trace ask used the words "four" and "nine" while the answer keys were digits, so it was ambiguous; reworded to say "the digit four" and "the digit nine" and state the answers. Answer (2) unchanged. |
| t13 Safety review | FIXED | Ask "which part is missing" described a statement that was both "AI helped" and "the AI wrote code" (contradictory, and "I read it" half-covered "how I checked"); replaced with a clean statement that clearly lacks "How I checked". Answer unchanged. |

## Defects in public/school/g7-ai.json
None found that block a child. Minor: t10-p8 asks how many of four asserts "pass" when the third assert would stop the program; the intended answer (3) counts true claims, so the stem could say "how many of the four claims are true".

## Doubts for a parent or teacher
None on facts. All content is durable (no brands, no model names, no numbers claimed for real models).
