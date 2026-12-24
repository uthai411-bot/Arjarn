# Teaching audit: g8-ai

All 13 lectures read in full against lesson, practice and check. Arithmetic and code re-traced by hand twice. `check-lecture`: 0 errors (2 warnings, pre-existing).

| Topic | Result | Note |
|---|---|---|
| t01 Training, validation, overfitting | OK | Three sets, accuracy function trace, overfitting table, model choice, test used once. Numbers correct. |
| t02 Embeddings | FIXED | Run-it table for nearest("horse") listed whale 17 but left out shark (distance 15, which is nearer); replaced by shark 15 so the candidate list is true. Answer (mouse, 9) unchanged. All other distances re-checked. |
| t03 How a chat model is made | OK | Three stages, which-stage detective work, cutoff, chat does not train the model. |
| t04 Step-by-step reasoning | OK | When steps help and hurt, first wrong step, step prompt with Answer: line. Sums correct. |
| t05 Few-shot design | FIXED | Recorded test claimed "the same six shots in two orders" but the two label orders had different counts (3 Praise, 2 Complaint, 1 Mixed against 2 each), which contradicts "two Mixed shots" later. First order changed to Praise, Praise, Complaint, Complaint, Mixed, Mixed. Scores unchanged. |
| t06 Prompt patterns | OK | Persona, critic, planner, grader, with invented-criticism check and rubric scores. |
| t07 Prompt injection | OK | Defensive only, injected line described not quoted, layered defences. |
| t08 User stories, MoSCoW, MVP | OK | Story pattern, priorities, scope creep, planning prompt, review. |
| t09 AI + JavaScript page | OK | getElementById, value, textContent, event handler, text-plus-number bug traced correctly (0205). |
| t10 Refactor and explain | OK | Same tests before and after, dead code can crash (max of empty list), explanation checked by test. round(2.46, 1) = 2.5 verified. |
| t11 CSV data helper | OK | split, strip, lower, missing is not zero, recomputed summary. Drinks file gives 4 rows, tea 11, milk 4. |
| t12 Personal data audit | OK (see defect) | Lecture teaches the six questions correctly. |
| t13 Mini-game project | OK | Design doc, prompt log, trace, AI-use statement. |

## Defect in public/school/g8-ai.json (not edited)
- t12 practice `t12-p5` (answer 4): its table says FitTrail PASSES question 4 (Control) and question 6 (Safety and time). The lesson and the lecture say FitTrail "keeps data forever", which fails question 6 (so five questions fail: 1, 2, 3, 5, 6). Suggested fix: in the p5 table set row 6 to "No" and change the answer to 5 (and its solution to "Rows 1, 2, 3, 5 and 6 say No"), or change the lesson so FitTrail deletes data on time. A child who follows the class will answer 5 and be marked wrong.

## Doubts for a parent or teacher
- t12: the PDPA (B.E. 2562, 2019) and GDPR are described only in outline (access, correction, withdraw consent, often deletion). Please confirm you are happy with that level.
