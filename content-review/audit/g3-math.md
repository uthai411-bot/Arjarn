# g3-math: non-lecture audit (public/school/g3-math.json, not edited)

Scanned every `practice`, `check`, `levels[].practice` question (stem/options/table/figure), `episode`, `story` (hook/ending), `watch`, `lesson` blocks of all 23 topics. Questions are self-contained: every stem that says "look at the bar chart / grid / time graph / shape / table" has a `figure` or `table`; lists and numbers are in the stem. No defect found there. Teach is unused (every topic has a lecture).

## Real defects (all minor)

1. t09 episode[0] (Hoot): "Look at these slide marks. Who do you think won?" No `show`, and the marks never appear (episode[1] starts on the beach after it). Fix: add a show (e.g. emoji "🏖️" with label "two slide marks") or reword to "Who do you think won the slide?".
2. t14 episode[1] and [3]: "A giant chart hangs on the wall" / "It shows visitors to two places." The only picture is emoji 📊 with label "0, 5, 10, 15, …"; the bars are never drawn. The numbers are given in words in episode[4] and [5], so the story still works. Fix: add a table show with Palm Isle and Crab Lake, or reword "chart" to the spoken description.
3. t15 episode[1] (Nok): "Numbers are carved all over it." Nothing shown. Low risk (decor line). Fix: show a short number list or reword.
4. t13 episode[2] (Hoot): "Our map pieces now make one big grid." No grid shown; the later lines use only (1, 1) and "3 right and 4 up", which are in words. Low risk.
5. t11 episode[0] and t03 episode[0]/[1]: "Look, munch marks on every bean leaf" and "Look what's in our kitchen freezer" have no show before the next beat, but the next beats show or say what it is. Low risk, listed for completeness.

## Doubts (not defects)

- t14 watch: mission "Watch the numbers up the side" depends on the video the child sees; nothing in the JSON to check.
- t21 levels/practice: many "arrow at the 5th mark" style questions are worded fully in the stem, so they are fine without a picture.
