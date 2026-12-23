# g1-english: non-lecture audit (report only)

Scanned `lesson`, `practice`, `check`, `levels[].practice`, `episode`, `story`, `watch` for all 30 topics. Questions that say "Read:" carry their passage in the stem; tables and figures in t27 questions match their stems. Only one real defect found.

## Defects

- **t08, levels[1].practice[10]**: stem "Which noun phrase fits this picture? A duck with yellow feet." The question has no `figure` and no `table`, so the "picture" does not exist. The stem text and option 1 are the same phrase, so the answer is also given away. Suggested fix: add a `figure` (SVG of a duck with yellow feet) with `figureAlt`, or reword to "Which noun phrase describes a duck that has yellow feet?" and drop the stem phrase.

## Doubts (cartoon `episode`, low priority, not edited)

- **t18 episode[15-16]**: "I know the pictures, but not the words!" and "Seven pictures, seven blanks." The board shows only one emoji (🥤), so the seven pictures are never on screen. Suggested fix: add a `show` with seven food and drink emoji on episode[16].
- **t16 episode[21]** and **t17 episode[22]**: "which words go with which picture?" and "these colours, numbers and shapes". The board shows only the timer emoji. Suggested fix: show the family, house, colour or shape emoji on the earlier beat.
