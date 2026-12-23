# g5-science audit: non-lecture defects (report only, public/school not edited)

Checked: practice, check, levels[].practice (every stem/options/table/figure field), watch, lesson blocks, episode, story hook/ending, for all 25 topics. `teach` is unused (all topics have a lecture). Lesson blocks are fine (every "below"/"table" they mention is a real table/figure block). Episode/story lines carry their facts in words; no real defects found there.

Real defects: questions that point at the lesson's key/table/diagram, which a question does not display (QuestionCard shows only stem, options, and the question's own `table`/`figure`).

1. t02 practice[0], practice[1], check[0], levels[0].practice[2], levels[0].practice[8], levels[1].practice[9] - "Using the key in the lesson, ..." / "Use the key. Which animal has 8 legs?" The key (Q1 legs? yes -> Q2 6 legs? ant / spider; no -> Q3 shell? snail / earthworm) is only in the lesson. Fix: add `table` to each question with that key (header Question | If yes | If no), or put the key in the stem. (levels[2].practice[2] already spells the key in the stem, so it is fine.)
2. t06 practice[6] (id t06-p7) - "Use the results table in the lesson. Which conclusion is correct?" No table in the question. Fix: add `table` (Jogging time 0,1,2,3 min | Mean pulse 80,100,112,120), as the solution already quotes it.
3. t12 practice[1] (id t12-p2) - "Why does the bulb in the lesson's circuit diagram not light?" No diagram. Fix: add a `figure` of cell + bulb + open switch, or reword: "A circuit has a cell, a bulb and an open switch. Why does the bulb not light?" (options already fit).
4. t20 levels[0].practice[19] (id t20-L2-p20) - "In the rice-field table, which of these animals has 'nothing here' under 'What eats it'?" No table. Fix: add the rice-field table (copy of lesson[2]) as `table`, or reword with the facts in words (eagle eats snakes and nothing eats the eagle; options are eagle/rat/frog/grasshopper).
5. t08 levels[0].practice[11] (id t08-L2-p12) - "...inherit features from, in the lesson's examples?" Points at examples not shown. Fix: drop "in the lesson's examples".
6. t01 levels[2].practice[6] - "Which other group from the lesson does yeast belong to?" (word answer, no list of groups). Minor: fix by saying "plants, animals, fungi or micro-organisms: which other group...". Same style (recall of lesson facts, answerable but vague): t09 levels[0].practice[11] and t16 levels[0].practice[5] ("according to the lesson"), not wrong, no action needed.

Doubts (not defects I can confirm):
- Every watch.mission is a prompt ("Say aloud...", "Find out...") that assumes a video/cartoon plays before it. I could not check that a video exists for each topic; if none plays, the missions are empty promises (all 25 topics).
- t19 episode[3] "Here is your map. Three clues..." and t17 episode[4] "Read the sizes": no map or sizes are shown on screen, but the following lines name the three clues / wide vs narrow in words, so it works as story. t19 ending[2] and t21 ending[2] praise "facts and numbers" / "big numbers" that the cartoon never showed (the lecture does).
