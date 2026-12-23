# g8-computing: non-lecture defects (report only, public/school not edited)

Checked every topic t01-t14: episode, story hook/ending, teach, lesson, practice, check and levels practice. Questions are self-contained: code, bytes, memory tables and instruction listings are written inside the stem or in the question's `table`. Lessons put each trace table right after the example that points at it. The course has no `watch` blocks. Only two low-severity story lines remain.

- t02 episode[14] (Dev): "But my code has a heavy rule. Look, it's right there: weight > 20!" The belt code is never shown, so "right there" points at nothing. Fix: add a `show` big on episode[14] with `if (weight > 20) { heavy belt }`, or reword to "But my code has a heavy rule for weight above 20!".
- t03 episode[13] (Dev): "My loop goes up to 10. I can see the 10 right there!" The loop header is not on screen. Fix: add a `show` big `for (let i = 1; i <= 10; i++)`? Check the intended bug first (the story is about a missed robot, so the header should match what the story says). Alternatively reword to "My loop is meant to go up to 10."
