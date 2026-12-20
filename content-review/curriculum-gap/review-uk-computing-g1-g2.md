# UK primary computing review: g1-computing and g2-computing (new topics)

Reviewer role: England primary computing lead (Teach Computing / NCETM style). Report only; no course file was edited.
Findings: `review-uk-computing-g1-g2.json` (46 findings).

## What was reviewed
- g1-computing (Year 2): t14 Typing, t15 Paint/photos/credit, t16 Music, t17 Pictograms, t18 Programs remember, t19 Computer problems, t20 Passwords, t21 Technology then and now.
- g2-computing (Year 3): t13 Pictograms and tally charts, t14 Animation, t15 Sound sequences, t16 Posters/desktop publishing, t17 Variables, t18 Hardware, software, fixing problems.
- For each of the 14 topics: goals, standard, lesson, practice, check, episode, teach, watch, story, facts, and Round 2, 3 and 4.
- About 780 questions solved: all of Round 4 (about 20 per topic), about 13 or more of Round 2 and of Round 3 per topic (every other item plus every typed, figure or table item), and every practice and check question. Number and trace answers were recomputed by hand and with Node; pictogram figures were parsed (circle count per row) and compared with every stated answer: all matched. Key values were compared with my own working as I read, so "without looking at the key" was only partly possible.

## Verdict
- **g1-computing t14-t21: ready after fixes.** Content is accurate, gentle, safe and well suited to age 6-7. Four answer-key problems (typing item ambiguity, log off / log out, who to tell) and a large share of filler arithmetic need fixing.
- **g2-computing t13-t18: ready after fixes.** Everything computes correctly, but there are four marking or option errors (two-right options and a poster with no date in t16, "1 children" in t13). The question banks are too template-driven (one pupil can pass t14, t15, t17 on one multiplication skill). t18 repeats G1 t19.

## Top five strengths
1. Facts and calculations are accurate: every pictogram figure matches its stem, every program trace and script-timing answer is correct, and no wrong definition was found.
2. Safety is handled well and consistently: never open a device, tell a grown-up about spills and hot plugs, keep passwords secret, ask before sharing a photo, screen breaks.
3. Reading level and sentence length suit the ages; every lesson has three worked examples (easy, medium, harder), a "common mistake" tip and a think prompt.
4. The cartoon classes really teach: each `teach` has two parts, 4-5 check-ins with feedback for right and wrong, and the episodes do not give away the answer.
5. Good match with the English programme where it exists: digital music, pictograms, animation, sequencing sounds, desktop publishing, and attribution all line up with Teach Computing Y2/Y3 units; hardware and software, passwords and variables cover CSTA 1A items.

## Top five problems
1. Marking errors: "log out" and "sign out" are rejected in four typed items (G1 t20), valid people to tell (mum, dad, teacher) are rejected (G1 t19, t20), and a typing item is ambiguous (G1 t14 L4-p13).
2. G2 t16: two options that are both right (chess club poster, hand-washing sign) and a poster with no day counted as complete (Pet Parade).
3. G2 t13: "1 children" is printed in 12 figures and solutions.
4. Filler and templates: about a third of the G1 rounds is plain arithmetic with a computing label; in G2 t14, t15 and t17 most of Round 2-4 is one repeated trace/timing template, so mastery of the lesson ideas (small frame changes, start sound v play until done, set v change) is only lightly tested.
5. Repetition between grades and layers: G2 t13 is the G1 t17 pictogram topic again, G2 t18 re-tells G1 t19 (same silent-robot plot and 1947 moth), and the G2 t13 story, episode and lesson use four different data sets.

Smaller points: pictogram figures have no title inside the drawing and use generic circles; H/L pattern letters (G1 t16) and symbols like ×, − and ½ are poor for text-to-speech; the pitch "small = high" rule is not hedged in G2 t15; the lesson colour rule contradicts the answer key in G2 t16; "change x by another variable" is tested but never taught (G2 t17).

## Curriculum items for these grades that are still not covered
- Year 2: programming a physical floor robot (Bee-Bot style) and the pupil's own programming quiz (the course has arrow-grid programming, but the Year 2 "Programming A/B" units expect a real device or on-screen quiz building); using a camera and a paint program for real (the topic teaches the ideas and tool choices only); real typing practice with a keyboard.
- Year 2: "recognise common uses of information technology beyond school" is only lightly met (t21); online safety "who to tell if something worries you" beyond passwords and photos (reporting concerns, kind behaviour online).
- Year 3: networks and the internet ("Connecting computers") is placed in G3 (acceptable, but note the order differs from Teach Computing, which has it in Year 3); stop-frame animation with real photos; email and safe online communication; touch typing; using search carefully (only two search-word items appear).
- Year 3 maths-linked data: scaled pictograms and bar charts (scales 2, 5, 10) and reading a table, which G2 t13 could cover instead of repeating G1 t17.
- Year 3: selection (if/else) is not taught (the gap report accepts this); variables are above the England Year 3 expectation, so the extra G2 t17 content is a bonus rather than a gap.

## What I could not check
- How the SVG figures and tables look on screen (I read their text and shapes, not the rendering).
- How the text-to-speech voice actually reads symbols; the read-aloud notes are predictions.
- External facts used in the topics (1947 moth, first email 1971, 24 frames per second, tally bones about 20,000 years old, the 1980s birth of desktop publishing) were judged from general knowledge only; they look correct.
- Whether the question stems and answer lists shown here are exactly what the app marks (typed-answer normalisation, such as upper and lower case or spaces, was not tested).
