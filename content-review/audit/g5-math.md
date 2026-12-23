# g5-math audit: non-lecture defects (report only, public/school not edited)

Checked: practice, check, levels[].practice (all 24 topics, every stem/options for table/figure/passage references), lesson blocks, episode, story hook/ending, watch. `teach` is unused (all 24 topics have a lecture). All questions that mention a pie chart, table, map, sequence, net etc. are self-contained in their own stem, so no question defects were found.

Real defects (episode / story are not sticky: only the line that carries `show` has a board):

1. t24 episode[2], episode[14], story.ending[3] - "I drew each piece as an X above a number line", "Eight ribbon pieces lie on the table", "You read the plot, added the quarters". The line plot of the ribbon pieces is never shown (episode[0] has only a ribbon emoji), so the ending's "pieces add up to 6 metres, 6 ÷ 8 = 3/4" cannot be checked by the child. Fix: add a `show` table (the X plot, 8 pieces, total 6 m) on episode[2] and on the ending line that adds the quarters. Also story.ending[3] writes "3/4" and "3/4 m" as plain text instead of `[[3/4]]`.
2. t22 story.ending[0-1] (and episode[8]/[11]) - "It has a 2 by 2 block. Two squares would land on top of each other." and "The cross shape and the staircase shape are fine." No net is shown anywhere in the episode (only a box emoji). Fix: give the faulty net (2 by 2 block) and the cross net a `show` table, or reword to carry the shape in words.
3. t01 episode[6], [8], [11] - "Both numbers start with 34", "Read them quickly!" The two populations are on the board only at episode[2]; the board is gone by line 6. Fix: repeat `show` {"3405120   3450210"} on episode[6] (and [11]).
4. t21 episode[1], [7], [8-9] - "The map shows dotted markers", "Let's read the map again". Only a map emoji is shown; the markers (3,6) (6,12) are only spoken. Fix: show a small table of the two markers on episode[7], or drop "read the map again".
5. t19 episode[0] - "A long list scrolls across the screen." Empty promise, no list follows. Fix: remove the sentence or show the order (3 cakes, quarter slices).
6. t10 episode[12] - "Look at the neat rows left on the bottom." The scattered cubes and the neat rows are not shown. Fix: reword to carry it in words ("the cubes on the bottom are in 20 rows of 15") or add an emoji/table show.
7. t06 episode[8-11] - "Krit folds this sheet into quarters and colours three... Now I need half of only the coloured part." The paper is not drawn. Fix: show a table/emoji (4 parts, 3 coloured) on episode[9], and 8 parts on the ending line "Now there are 8 equal parts".

Doubts (not edited):
- watch.mission lines all say "Watch for ..." (a video). I could not see whether a video exists for each topic; if none plays, the mission is an empty promise (all 24 topics).
