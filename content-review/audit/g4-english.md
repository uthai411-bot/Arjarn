# g4-english: non-lecture audit (public/school not edited)

Scanned practice, check, levels[].practice (stems, options, table/figure fields), episode, story hook/ending, watch, teach and lesson of all 39 topics. Poem, passage, announcement and sentence questions carry their text inside the stem, so they are fine. Only the defects below were found. Question ids are given because `levels[k]` is zero-based (levels[0] = ids `-L2-`, levels[1] = `-L3-`, levels[2] = `-L4-`).

## Questions that point at material that is not in the question

- t04, levels[2].practice[6] (t04-L4-p7). Stem: "Why are there commas around "which was built long ago" in the passage?" The passage is the stem of a different question (t04-L4-p1). Fix: put the sentence in this stem ("Read: "The guide (Mr Chai) showed us a temple, which was built long ago, and a tall stone tower." Why are there commas...?") and drop "in the passage".
- t07, levels[2].practice[3] (t07-L4-p4). Stem: "In the passage, why is whose right in "Whose buffalo are those?"" The passage is in t07-L4-p2 only. Fix: reword to "Why is whose right in "Whose buffalo are those?" ...".
- t19, check[1] (t19-c2). Stem: "Which sentence about the picture is correct?" No `figure` field, and the options ("The picture is on the wall / in the wall / at the wall") do not say which picture. Fix: reword to "Which sentence is correct? A picture hangs flat against a wall." or attach a figure with figureAlt.
- t25, levels[2].practice[3] (t25-L4-p4). Stem: "Find the compound words in the text and write the one that is a book for notes." There is no text in the stem. Fix: add the text ("sunflower, rainbow, notebook, toothbrush...") or reword to "Which compound word means a book for notes?".
- t14, levels[1].practice[11] (t14-L3-p12). Stem: "Which sentence is an opinion, not a fact from the text?" No text is given. Options are self-contained, but "the text" and "the story" point at nothing. Fix: reword to "Which sentence is an opinion, not a fact?" and keep the options.
- t14, levels[1].practice[7] (t14-L3-p8) and levels[0].practice[3, 10] (t14-L2-p4, p11). "...the reason or proof from the text", "retrieve an answer from the text". These are definition questions, answerable without a text; low priority, change "from the text" to "from a text".
- t30, levels[2].practice[21] (t30-L4-p22). Stem: "How many myths are retold in this topic's table?" The child cannot see the lesson table. Fix: put "Persephone (Greek myth) and Amaterasu (Japanese myth) are retold in this topic. How many myths is that?" or remove the question.
- t34, levels[0].practice[23] (t34-L2-p24) and levels[2].practice[18] (t34-L4-p19). "Write the number used in this topic" / "in this topic's plan". The answer (3) depends on the lesson. Fix: state the rule in the stem ("A good talk has an opening, main points and an ending. How many main points...").
- t35, levels[2].practice[12] (t35-L4-p13). Stem: "How many meanings of bright are shown in this topic?" Nothing in the question shows them. Fix: list the meanings in the stem or delete the question.
- t31, levels[2].practice[10] (t31-L3-p11) and t31 levels[2].practice[12]. Fine as written (self-contained); no action.

## Story / episode lines

- t31, episode[6] and episode[14]. Dao: "Look, there is a chart taped inside the cover. It has tall and short bars." Arun: "What do the bars mean?" Squeak: "what is the chart telling us about the clock?" No `show` carries a chart, and the chart's content is never given, so the question hangs. Fix: add a `show` table on episode[6] (for example Day | Water level: Mon 3, Tue 9, Wed 5) or reword so it is only a clue that is later explained.
- t24, teach[16] (not used while a lecture exists). "Now look at the three boxes again." No boxes shown. Low priority.
- t09, teach[17] (not used). "Read it back. Is every "it" clear?" No text shown. Low priority.

## Not defects (checked)

Episode and hook lines such as "Look at the note taped on" (t18), "the sign says..." (t37), "Look at the screen" (t36) all quote the content in the next line or carry a `show`. The lesson blocks refer only to tables and examples that sit in the same lesson.
