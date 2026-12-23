# g1-computing: non-lecture audit (report only, public/school not edited)

Scanned every topic (t01-t25): practice, check, levels[].practice, lesson, episode, story, watch, and teach (teach is unused because every topic has a lecture). Almost every question carries its data in the stem or options. Real defects are few.

1. t11, levels[1].practice[8] (id t11-L3-p9, "The table shows 12 children. 5 like football. The rest like swimming..."). Why: the stem says "The table shows" but the question has no `table` field. The numbers are in the stem, so it is answerable. Fix: reword to "12 children voted. 5 like football. The rest like swimming...".
2. t15, episode[15] ("Don't start again, Krit. Look at the buttons at the top."). Why: the paint-app buttons are never shown (episode lines have no `show`). Fix: reword to "Don't start again, Krit. Is there a button that takes back your last line?" or add a `show` table of the tools.
3. t21, episode[17] ("Look at what you found. What do we use today instead?"). Why: the tapes and the map are only described in earlier narrator lines, nothing is on screen. Fix: add a `show` emoji (📼🗺️) or reword to "Think of the tapes and the paper map. What do we use today instead?".
4. t21, watch.questions[1] ("Which one is the oldest?", options paper letter / video call / tablet). Low risk: the options carry the content, but "Which one" refers to nothing before it. Fix: "Which of these is the oldest?".
5. t01, watch.questions[2] ("A picture shows on the screen. What is that?"). Low risk, but "that" is vague. Fix: "A picture shows on the screen. Is the screen input or output?".

Also noted: questions in t06, t07 and t08 use arrow symbols in the stem and have no grid picture (only 4-6 per topic have a `table`). They are all self-contained (start square, star position and program are in words), so no change is needed.
