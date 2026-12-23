# g2-computing: non-lecture defects (public/school/g2-computing.json)

Scanned all 22 topics: practice, check, levels[].practice (L2-L4), lesson, episode, story hook/ending, watch. Every question that shows code, a script, a tally or a table carries it inside `stem` (multi-line code) or `table`; no question points at material that is missing. `teach` is unused (all topics have a lecture). Only low-severity items:

1. t16 episode[0]-[9] and story.hook[1]-[2] - "Nice robot! But can you read the words?", "The title is tiny!", "It also has no date or place." The poster the cast critiques is only an emoji (episode[0] show 🤖🎪). Nothing asked, but the child cannot see the flaws. Fix: give episode[2] a `show` table/big that mimics the poster (tiny title, big robot, no date or place).
2. t02 lesson[6] (example "An easy one: find the sprite") - "Look at the stage. You see a cat and a beach picture." No figure precedes it in t02's lesson. Fix: add a `figure` block (cat on a beach) before it, or reword to "Imagine a stage with a cat and a beach picture."
3. t11 lesson[2] (example) - "Look at the results. Pick one from a trusted site." No results list is shown. Fix: add a small `table` of 3 sample results (one Ad, one museum page) before the example, or reword to "Imagine the list of results."
4. t03 episode[6] - "Are you sure? Look at the top." Relies on the script from episode[3] still being on screen. Fix: repeat the `show` (Hop! -> move -> Stop!) on episode[6].
