# g7-computing: non-lecture audit

Only real defects outside the lecture (public/school/g7-computing.json). Not edited.

Scanned: all 14 topics, practice (7-8 each) and check (2 each) questions, 14 `episode` lists (24-27 lines), `story`, `lesson` blocks, `facts`. `watch` and `levels` are empty. Every practice/check question that shows code or data carries it in its own `stem` (code is inline in the stem), so no question needs a `table`/`figure`.

1. t07 practice[5] ("Using the linear_search function from the lesson, what does this print? print(linear_search([5, 3, 8, 3], 3))"): the function is not in the stem, only in lesson[2]. Low severity. Fix: add the 5-line `def linear_search(items, target): ...` to the stem, or reword to "A linear search function returns the index of the first match, or -1. What does this print?".

2. t07 practice[6] (same wording, `linear_search(["red", "blue"], "green")`): same problem and same fix.

3. t06 lesson[7] (tip: "In the program above, test 5 finds a real bug: int("ten") crashes ..."): it means the age-box test plan table in lesson[5], not a program, and terms/tip blocks sit in between. Low severity. Fix: "In the test plan above" -> "In the age-box test plan, test 5 (the word ten) finds a real bug ...".

Checked and fine: t01 episode[15] ("Look at what the program actually received") follows lines that state the typed 5 and 5 and the score 55; t14 episode[12] and t06 episode[6]-[10] quote the content in the line itself; t10 lesson[7] ("step 3 above") matches the example in the same lesson.
