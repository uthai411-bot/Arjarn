# g6-english: audit outside the lecture (report only, public/school not edited)

Questions (practice, check, levels[].practice) carry only stem + options (no table/figure fields in this course) and all were checked: every passage, poem or sentence a stem mentions is inline. Lesson blocks, story.hook (shown as one whole panel), watch and teach (unused, all topics have a lecture) are fine.

## Defects

1. **Episode puzzles lose their material.** The episode shows only the current line (no sticky board, `show` is per line). In these topics the sentences/lines to fix are spoken in earlier bubbles, then 6 to 14 beats later someone asks "which two words are wrong?" while nothing is on screen. Fix: add `show: {type:"big", text:"<the quoted lines>"}` to the asking line (and ideally to the first line after the gap).
   - t15 episode[14] "So which line is wrong, and what is the reason?" (lines at [5],[6])
   - t17 episode[15] "So which came first, Krit or the dark?" (lines at [5],[6])
   - t19 episode[14] "Which three words, and how do we fix them?" (lines at [5],[6])
   - t20 episode[15] "Which verbs must change, and what should they become?" (lines at [4]-[6])
   - t21 episode[18] "which two [words are wrong]" (captions at [10],[11])
   - t22 episode[20] "Which two words are wrong, and what should we put instead?" (review at [5],[6])
   - t24 episode[17] "Which two words are wrong?" (sign at [6])
   - t25 episode[21]/[22] "what does the first one mean ... And the second?" (idioms at [6],[7])
   - t26 episode[18] "Two? Which two?" (card at [6]-[8])
   - t06 episode[14] "Some lines sound like partners. But which ones?" (poem lines at [3]-[6])
2. t01 levels[1].practice[7] stem "Two chapter endings are shown. Which is the stronger cliffhanger?" There are four options and no "shown" endings. Fix: "Which ending is the strongest cliffhanger?"
3. t20 practice[4] stem "Look at those dark clouds! It ___." No picture exists. Fix: "The sky is full of dark clouds. It ___." (low severity)
