# g4-science: non-lecture audit (public/school not edited)

Scanned practice, check, levels[].practice, episode, story, watch, teach of all 25 topics for references to a table, picture, passage or earlier content that is not in the same question or line. Only the defects below were found.

- t12, practice[6] (id t12-p7). Stem: "Look at the parachute results table in the lesson. Which conclusion is correct?" No `table` field, and the data is not in the stem. The child cannot see the lesson table while answering. Fix: add a `table` (area 100/400/900 cm2, mean 1.2/1.9/2.7 s) or put the three pairs in the stem, as levels[1].practice[3] already does.
- t04, levels[2].practice[7] (id t04-L4-p8). Stem: "...the ages in the life-stage table are only a rough guide?" No table is attached. The options do not need it, but the stem points at it. Fix: reword to "Why do scientists say the ages for each life stage are only a rough guide?".
- t01, levels[2].practice[2] (id t01-L4-p3). Stem: "Which row of the table is correct for a cat?" There is no table. The options are complete rows, so it is answerable. Fix: reword to "Which description is correct for a cat?".
- t23, episode[8]. Mali: "Look at the beach below. Where did all that sand come from?" The only picture in this episode is a valley (episode[5]). Fix: add `show` emoji 🏖️ (a beach) on this line, or reword to "Think of the beach below the hill".
- t23, story hook[0]. Tao: "Look at this old stone step. A deep dip is worn in the middle..." No picture is shown for the step. Fix: add a `show` (emoji 🪨, "an old stone step with a dip worn in it") if story hooks can carry one, or reword to describe it ("There is an old stone step with a deep dip...").
- t13, story hook[1]. Tao: "Here is a long plank, a grooved wheel and some rope." Nothing is shown. Fix: add `show` emoji 🪵 ⚙️ 🪢 (a plank, a wheel, a rope), or reword to "We have a long plank, a grooved wheel and some rope."

Not a defect, noted only: teach[] blocks contain a few "Look at ..." lines (t07 teach[6], t08 teach[16], t10 teach[12], t18 teach[5], t20 teach[15]). They are figures of speech about the question text. teach is not used because every topic has a lecture.
