# g6-english: cartoon-class layer (BRIEF4)

Course file: `public/school/g6-english.json` (36 topics). World: Lantern Theatre Club (Fah, Krit, Quill).
Result: all 36 topics now have `quest`, `story {hook, ending}`, `facts`, `episode`, `teach`, `watch`.
Verifier: `✓ g6-english: 36 topics` with no errors and no warnings.
Only the missing fields were set; every other field was deep-compared before and after and is unchanged.

| Topic | Title | Added | Doubts |
|---|---|---|---|
| t15 | Present perfect: from the past to now | watch | none |
| t16 | Present perfect progressive: how long? | watch | none |
| t17 | Past perfect: which came first? | watch | none |
| t18 | Irregular verbs: set 2 | watch | none |
| t19 | Adjectives and adverbs: good or well? | watch | none |
| t20 | Mixed tenses: pick and keep the right one | watch | none |
| t21 | Feelings and personality words | watch | existing episode has 26 lines (brief says 18–24); left untouched |
| t22 | Story words | watch | existing episode 26 lines; left untouched |
| t23 | Greek and Latin roots 1 | watch | existing episode 26 lines; left untouched |
| t24 | Homophones and easily confused words | watch | existing episode 26 lines; left untouched |
| t25 | Idioms and figurative phrases | watch | existing episode 26 lines; left untouched |
| t26 | Academic basics | watch | existing episode 27 lines; left untouched |
| t27 | Reading across cultures and centuries | episode (20), teach (29 beats, 5 check-ins), watch | opening "treasure hunt" |
| t28 | Narrator, point of view and comparing texts | episode (19), teach (22, 5), watch | opening "predict then check" |
| t29 | Evaluating arguments | episode (18), teach (23, 6), watch | opening "spot the trick / investigation" |
| t30 | Writing an argument with counterclaims | episode (19), teach (24, 6), watch | opening "build it" |
| t31 | Research, notes and informative writing | episode (18), teach (24, 4), watch | opening "teach the robot" (Krit in a robot suit) |
| t32 | Letters, reports, reviews and instructions | episode (19), teach (21, 5), watch | opening "real-life errand: post office" |
| t33 | Pronoun case, agreement and connectives | episode (20), teach (23, 6), watch | opening "escape-room riddles"; hook says one wrong answer locks them out, episode softens it to "the lock only buzzes" (no loss pressure) |
| t34 | Punctuation and sentence variety | episode (19), teach (22, 5), watch | opening "mini experiment" with one comma |
| t35 | Spelling, dictionaries, thesaurus and keyboarding | episode (20), teach (23, 5), watch | opening "spot the mistake" (banner) |
| t36 | Speaking, listening and performing | episode (19), teach (23, 5), watch | opening "backstage"; the poem lines are original |

Notes
- Every teach has exactly 2 parts (Power-up 1/2), covers all goals of its topic with fresh examples (not copied from practice), a common mistake, and a last beat that returns to the story.
- Check-in answer positions were rebalanced by a script (options swapped, answers re-pointed); every check-in was re-solved by hand afterwards.
- Episodes end on the open puzzle; endings in `story.ending` already matched and were kept.
- Speakers are only teacher, narrator, Fah, Krit, Quill. No new speaker (the "robot" in t31 is Krit in a costume).
- The `watch` questions rest on the lesson's ideas, never on what a video shows.
