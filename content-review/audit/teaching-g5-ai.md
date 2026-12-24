# Teaching audit: g5-ai

All 12 classes read against goals, lesson, practice and check. Arithmetic, counts and code traced by hand.

- t01 Predict the next word: OK. Coverage, counts and ties correct.
- t02 Hallucination: OK.
- t03 Training data and old news: FIXED. check/practice ask "how many months after the cut-off" but the class never taught counting months. Added a short months-between-dates beat, table and ask (end of Part 3).
- t04 Context: FIXED. "A model cannot ask" was too strong (some can ask); now "cannot see your situation".
- t05 Examples (few-shot): OK.
- t06 Constraints: OK. Word counts in the class and in practice checked.
- t07 Rewrite lab (Prompt Check): OK.
- t08 Follow-up prompts: FIXED (small). The lesson lists "context window" in its terms but the class never said it; added two beats in Part 4 (very long chat, limited text at once).
- t09 Study buddy: FIXED. practice p4 and check c3 need percentages of a quiz score; the class and lesson never taught percentages. Added percent-of-20 beats, table and ask.
- t10 Stop, Check, Compare: FIXED. practice p7 and check c2 need percent of facts right; not taught. Added a percent micro-lesson and ask (end of Part 2).
- t11 Privacy: OK.
- t12 Fair pictures, AI is not a friend: FIXED. practice p3 and check c2 need percentages; not taught. Added a percent beat, table and ask (end of Part 1). Warning only: one older beat is 32 words.

## Defects in public/school/g5-ai.json (not edited)
- t09 lesson, t10 lesson (p7, c2) and t12 lesson (p3, c2): percentages are used in practice/check with no percent teaching in the lesson blocks. Suggest one line in each lesson: "percent means out of 100; out of 10 each is 10 percent, out of 20 each is 5 percent". Class now covers it, but the lesson should too.
- t03 lesson: "how many months after" arithmetic is not shown for whole-month gaps in the lesson; the new class beat covers it.
