# Video gap fill, computing G1-G6 + science G3/G5, final pass (2026-12-20)

`node scripts/verify-media.mjs` passes (1853 videos). Every id confirmed with oEmbed; channel names match the trusted list exactly ("Tynker" and "TED-Ed"). Not committed, not deployed. `verify-media.mjs` untouched.

Search note: the newly approved "Khan Academy Computing" channel (oEmbed reports exactly that name) has nothing on searching/sorting, sensors, audio or databases at primary level (only Python/JS/SQL and a generic "What is an algorithm" clip). "BBC Learning English" has nothing relevant. Tynker's "All About Computers" series was the useful source.

| Course | Topic | Id | Title | Channel | Min | Why it fits |
|---|---|---|---|---|---|---|
| g1-computing | t21 Technology then and now | 4fUvbLKWYkk | Computers: Then vs Now (All About Computers) | Tynker | 4.2 | Computing devices past vs present, why they changed |
| g1-computing | t21 | 9jnbTBvg4Pk | The Evolution of Technology (All About Computers) | Tynker | 4.3 | Older devices were more limited than today's |
| g3-computing | t17 Which algorithm is better? | k10nTuCngP4 | Comparing Algorithms (All About Computers) | Tynker | 4.8 | One problem, several algorithms, some more effective (grades 3-5 series) |
| g3-computing | t23 Computing and people | qTh9DnZZ4I8 | Accessibility and Usability (All About Computers) | Tynker | 4.4 | Goal 2: devices easy for anyone to use |
| g3-computing | t23 | uQxWhT351sM | How to Give Credit to an Author? (All About Computers) | Tynker | 5.1 | Goal 3: ask and give credit (WEAK: example is code found online) |
| g4-computing | t13 Databases | P5q0LOdfVKY | Data Organization and Visualization (All About Computers) | Tynker | 6.0 | Organising data in a table-like way (WEAK: no records/fields/search vocabulary) |
| g4-computing | t16 Comparing algorithms | k10nTuCngP4| Comparing Algorithms (reused g3 t17) | Tynker | 4.8 | Goal 1 (WEAK: no step counting, no linear vs halving) |
| g4-computing | t21 Accessibility and fair sharing | qTh9DnZZ4I8 | Accessibility and Usability | Tynker | 4.4 | Goal 1 accessibility |
| g4-computing | t21 | Bdb8kiSmJio | What is a Copyright? (All About Computers) | Tynker | 4.1 | Goal 2: others own what they publish (no Creative Commons) |
| g5-computing | t19 Searching and sorting | WaNLJf8xzC4 | What's the fastest way to alphabetize your bookshelf? | TED-Ed | 4.6 | Sorting a long list, comparing algorithms by steps (WEAK: no searching, no bubble/selection) |
| g5-computing | t23 Working together online | Bdb8kiSmJio | What is a Copyright? | Tynker | 4.1 | Goal 3 copyright (WEAK: no collaboration/accessibility/CC) |
| g5-computing | t23 | uQxWhT351sM | How to Give Credit to an Author? | Tynker | 5.1 | Goal 3 giving credit |
| g6-computing | t17 Searching and sorting | WaNLJf8xzC4 | What's the fastest way to alphabetize your bookshelf? | TED-Ed | 4.6 | Sorting and comparing step counts (WEAK: no searching, no bubble sort trace) |

## Still without a video (nothing honest in trusted channels)
- g2-computing t15 Sound and music sequences; g3-computing t18 Sound: record, edit and mix (only Khan "Analog vs. digital signals" at middle/high-school physics level, too hard; Tynker "What is Digital Data?" unverified for sound).
- g3-computing t13 Collecting data with sensors; g5-computing t21 Physical computing (no sensor clip in trusted channels; SciShow Kids "Real-Life Robots" not about sensors).
- g4-computing t07 Collisions, scores, random; g4-computing t18 Slides and video.
- g5-computing t22 3D models and abstraction.
- g3-science t02 Classification keys (only Amoeba Sisters, MooMooMath etc., untrusted); g3-science t19 Patterns in motion; g5-science t13 Changing circuits (existing circuit clips do not cover brightness/loudness).
