# g7-science: non-lecture audit

Only real defects found outside the lecture (public/school/g7-science.json). Not edited.

Scanned: 244 questions (practice, check; `levels` is empty), 7 `table` questions (all carry their table), no `figure` questions, all `episode` / `story` / `watch` lines, all `lesson` blocks. `teach` is unused (all 18 topics have a lecture).

1. t15 episode[4] (teacher: "Look at the second image, cadets. A long underwater ridge."): episodes have no `show` and there is no "first image" or "second image" anywhere in episode[0]-[3]. Low severity. Fix: reword to "The scanner now shows a long underwater ridge, cadets." (and drop "second image").

2. t12 check[0] ("Two sounds are shown on an oscilloscope. Their waves are the same height, but sound Y's waves are closer together."): the traces are only described in words, never drawn. It is answerable from the words, so low severity. Fix: reword "Two sounds are shown" to "Two sounds are compared on an oscilloscope", or add a `table` (Sound X: height 4 squares, 2 waves; Sound Y: height 4 squares, 4 waves).

3. t03 lesson[6] ("Drawing and reading a line graph") and lesson[8] ("A graph shows the volume of oxygen ... rising in a straight line"): the graph is described only in steps, no `figure`. Low severity: the numbers are in the text, so nothing is missing for the answer. Optional fix: add a simple `figure` or a `table` of the points.

Checked and fine: every question that says "Use the table" has its `table` field; the generic "Which of these ..." questions (t05 practice[3], practice[8]; t07 practice[0], practice[8]; t11 practice[1]; t13 practice[0]) list the candidates in their options; episode lines that talk about labels, messages, pictures and readings (t01, t05, t06, t10, t13, t14, t17, t18) quote the content in the line itself.
