# g3-english: non-lecture audit (report only, public/school not edited)

All 35 topics checked: lesson blocks, practice, check, levels[].practice, watch, story hook/ending, episode. Every question stem carries its own passage, sentence or script inline (no question uses `table`/`figure`, none needs one). Lesson "look at this letter / table / poem" lines are followed by the content block. Only minor items:

- t18 episode[13]: "Each card has a problem. Can you spot them?" The sticky board still shows only the third card (episode[10]); cards 1 and 2 are not visible. Fix: give episode[13] a `show` listing all three cards.
- t28 episode[4]: "The names are in capitals, with a colon after each." No script is on screen (episode[2] only shows an emoji). Fix: add `show` with two script lines, e.g. "INKY: (waving) Hello!".
- t22 episode[8]: "look at the river! There is no bridge" has only the earlier map emoji; low severity, spoken line carries the facts.
- t22 hook[2] / t25 hook[2] / t18 hook[2] ("Which words on the map / sign / cards are wrong?"): hook lines have no `show`; the wrong text is only in hook[0..1]. Only matters where `story.hook` is used instead of `episode` (episode replaces it, so low severity).
