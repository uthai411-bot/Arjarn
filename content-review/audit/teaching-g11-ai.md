# Teaching audit: g11-ai (all 14 topics)

Checker: `node scripts/check-lecture.mjs g11-ai` = 0 errors, 0 warnings. All code outputs, token budgets, hit rate/MRR, agent traces, version counts and git history counts were re-traced by hand (twice for the Python).

- t01 Why RAG: OK. Goals taught, practice/check aligned (token arithmetic covered in class).
- t02 Search by hand: OK. Chunk traces, TF-IDF weights and embeddings intuition verified; all practice/check outputs match.
- t03 Build a Q&A: OK. Pipeline, min score, stop-word issue all traced and correct.
- t04 Evaluate RAG: OK. Hit rate at k, MRR, faithful vs correct, held-out set all correct.
- t05 Tool calling: OK. Dispatcher traces match practice/check answers.
- t06 Agent loop: OK. agent/agent2 traces and budget arithmetic verified.
- t07 Human in the loop: OK (one line shortened). gate() traces match practice; check count of "wait" = 3.
- t08 Validating output: FIXED. The class never taught the multiplication rule behind "three steps at 90 per cent give 72.9" / "95, 90, 80 give 68.4" (practice p7, check c4). Added a worked beat and board (independent steps: multiply the decimals; two steps 0.9 x 0.9, three mixed 0.9/0.5/0.8). Also added "check before you use" (check c5 asked about the order of check and use).
- t09 TDD with AI: FIXED. Practice/check use "each further kilogram, or part of one" (round up) but the class never taught rounding up of part units, nor the "int() rounds down" AI trap. Added a worked hourly-fee example (3.2 hours, base plus further hours rounded up) and the int() draft trap.
- t10 Review AI code: FIXED. Check asks a loop over range(len(items) - 1); the class only showed the loop that starts at one. Added a three-loop table (range(len), range(1, len), range(len - 1)) showing which item each skips.
- t11 Version control: FIXED. Check c1 asks which command throws away an uncommitted change (git restore); the class never listed it. Added git restore, revert and log with when to use each.
- t12 README and docs: OK. Percentages (9 of 12, 18 of 20) are simple arithmetic, not taught but below the grade.
- t13 Red-team (defensive): OK. Allowlist, rate-limit and failure-rate arithmetic verified (5 per cent of 240 = 12). No attack text.
- t14 Capstone project: FIXED. Practice asks "by how many percentage points did the pass rate improve"; term was never taught. Added a beat (96 - 88 = 8 percentage points, not per cent).

## Defects in public/school/g11-ai.json
None blocking. Notes:
- t14 practice: "100 percentage points" wording fine; no change needed.
- t12: practice/check percentage questions (75, 90) rely on basic percent skills only.

## For a teacher to confirm
- t09 uses "each further kilogram, or part of one" = round up (ceiling); confirm this reading of the shipping spec matches what the lesson intends (answers 70, 85, 145 assume it).
