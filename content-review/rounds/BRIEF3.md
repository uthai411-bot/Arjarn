# Close the curriculum gaps: new topics for EP subjects G1-G6 (math, english, science, computing)

You write NEW topics for one course so it covers what the England National Curriculum and the US standards
(CCSS / NGSS / CSTA) teach in the matching school year and ours does not. The parent wants the gaps closed and the
study hours raised towards 30-35% of real school time, so every new topic must be full size, real learning.

Read first, in this order:
1. `content-review/curriculum-gap/<subject>-gap.md` (your subject's gap report: per-grade "UK gaps" and "US gaps",
   the Top-10 list, the extras) and `content-review/curriculum-gap/ours-<subject>.md` (what we teach now).
2. `src/lib/school/AUTHORING.md` (hard rules: accuracy, originality, child safety, baht, inline text),
   `src/lib/school/types.ts`, `content-review/rounds/BRIEF.md` and `BRIEF2.md` (round and exam-question rules).
3. Your course file `public/school/<course>.json`: match its voice, cast names (use the existing `cast`), lesson
   style and level. Look at two existing topics in full before you write.

Grade mapping: our G1 = England Year 2 = US Grade 1, G2 = Y3/Gr 2, G3 = Y4/Gr 3, G4 = Y5/Gr 4, G5 = Y6/Gr 5,
G6 = Y7 (KS3)/Gr 6. England Year 1 content is not in G1; for science and maths it is welcome as a new G1 topic.

## The job

1. **Make a coverage plan first.** Take every gap item listed for YOUR grade in the gap report (UK gaps and US gaps
   lines) and the Top-10 gaps that belong to your grade. Group them into topics. Everything that can be taught and
   practised on a screen must be covered. Things that need physical materials, a device or a teacher (building a
   3-D model, handwriting joins, live debate, a micro:bit) are not skipped silently: teach the idea and practise
   it with questions, and list the physical part in the report as "not deliverable on screen".
2. **Write the new topics** as one to three NEW units appended to the end of the course (never edit or renumber
   existing units or topics; existing topic ids and saves must not change). Target number of new topics: see the
   table below; closing the gaps matters more than hitting the number, but do not go below it.
3. **Full size per topic** (this is what raises the hours; about 1.3-1.6 study hours per topic):
   - `lesson`: 6-12 blocks, a real lesson: explanation, at least 3 worked `example`s going from easy to harder,
     a `terms` block when there is vocabulary, a common-mistake `tip`, a `table` or simple `figure` where it helps,
     end with a `think` block. Length: G1-G2 300-500 words, G3-G6 500-850 words. Reading passages (English) are
     your own original text.
   - `practice`: G1-G2 exactly 8 questions (the checker allows 5-8 there), G3-G6 12-15 (easiest first, every goal covered, mixed kinds).
   - `check`: exactly 2 new questions.
   - `levels`: Round 2 (core), Round 3 (challenge), Round 4 (exam style: at least half typed answers, 4-option
     choices, multi-step, find-the-mistake, data/passage contexts, a quarter mixing earlier topics), 25 questions
     each (15-30 accepted; G1-G2 may use 20). Rules in BRIEF.md and BRIEF2.md.
   - `goals` (2-4), `standard` (e.g. "NC Y5 Maths: add and subtract decimals" or "CCSS 4.NF.5"; only cite codes you
     are sure of, otherwise a plain description), `quest` (<= 40 chars), `story` {hook, ending} (1-6 lines each, the
     speakers are "teacher", "narrator" or a cast name, the story never contains answers), `facts` (1-2 true facts).
   - You do not need to write `teach`, `episode` or `watch` (the checker only warns).
4. **Use the helpers** in `scripts/gen-rounds/lib.mjs` (import from `file:///D:/AI/Code/ajarn-demo/scripts/gen-rounds/lib.mjs`):
   - `addUnit(courseId, { title, intro, topics:[{title, goals, standard, lesson, practice, check, quest, story, facts}] })`
     appends the unit, assigns topic ids and question ids, returns the ids. Re-running with the same unit title
     replaces those topics but keeps ids and rounds.
   - `applyRounds(courseId, { tNN: {2:[...],3:[...],4:[...]} })` for the rounds of the new ids (it drops duplicate
     stems and tells you).
   - `addMap(courseId, { units:{u8:{land,icon}}, topics:{ t27:{icon,label,labelTh?,needs:[...]} } })` for the map:
     one emoji icon, a label of at most 22 characters, an optional Thai label, and `needs` pointing only to EARLIER
     topics that the new topic truly builds on (often none). Lands: meadow forest jungle sea beach river island
     mountain desert snow volcano space sky city castle cave farm garden lab temple.
   - applyRounds prints "(no bank)" notes for every existing topic you did not give it: ignore those, but fix notes about your own new topic ids.
   - `num`, `choice`, `word`, `rng`, `NAMES`, `words` for questions. Maths: every `num` question needs a Python
     `check` expression and `value`; generate numbers in JS so the answers are exact.
   Put your scripts in your scratchpad folder (path in your prompt), not in the project, except maths generators
   that you keep as `scripts/gen-rounds/<course>-new.mjs`.
5. **Verify.** `npm run -s verify:school -- <course>` must print `✓ <course>`. Then reread at least 10% of your new
   questions and every new fact in the lessons. A wrong fact or wrong answer is the worst bug.
6. **Report.** Write `content-review/curriculum-gap/coverage-<course>.md`: a table "gap item -> new topic id (or
   not deliverable on screen, with the reason)", then counts (new topics, lesson words, questions per round, the
   estimated hours from `node scripts/school-hours.mjs <grade>`, which only counts words and questions). Final reply
   to me: under 150 words: topics added, gaps closed vs. listed, what you could not verify.

Only edit: your course file, its map file, your scripts, your coverage file. No commits, deploys, dev servers, no
`verify:school` over all courses.

## Per-subject must-cover lists (in addition to the grade lines of the gap report)

**math** (use generators; maths topics also need clear `figure` SVGs where a picture helps, plain shapes and text, <4KB):
- G1: counting to 120, 11-19 as ten plus ones, make-ten strategies, true/false equations and the equals sign, unknown in
  any position (word problems), indirect length comparison, block diagrams, odd/even, counting in 3s, times-table
  fluency for 2, 5, 10, composing shapes.
- G2: skip-counting by 5s to 1000, odd/even and arrays, times-table fluency for 3, 4, 8 and mental strategies, number-line
  sums and differences, line plots and scaled bar charts with two-step problems, money with 2 decimals, fractions on
  a number line, dividing 1-digit numbers into tenths.
- G3: timed times-table recall (UK check style), multiplication and division word problems with the unknown in any
  position, multiplying by multiples of 10, area by tiling and length x width and the distributive model, fractions on a
  number line and comparing by numerator/denominator, line plots with halves and quarters, money with decimals, fractions
  beyond one whole.
- G4: all four decimal operations, multiplying and dividing by 10/100/1000, decimals as fractions, multiplicative
  comparison ("5 times as many"), patterns from a rule, volume and capacity, imperial units, 3-D shapes from 2-D
  drawings, regular/irregular polygons and classifying shapes, line plots with fractions, scaling and simple rates.
- G5: decimal arithmetic (all four operations), fractions as division, dividing with unit fractions, ordered-pair
  patterns and graphs, nets and 3-D shapes, drawing angles and angles in regular polygons, line plots and statistics,
  powers of 10 and exponents, mental mixed calculation and arithmetic-paper fluency, interpreting expressions.
- G6: decimal arithmetic, sequences and nth term, linear graphs and y = mx + c, rearranging formulae, standard form,
  dot plots/histograms/box plots/scatter graphs/frequency charts and IQR, unit rates, speed, inverse proportion,
  scale, circles (area/circumference), volume of prisms and cylinders, nets and surface area, absolute value,
  inequalities, rational numbers on the coordinate plane, transformations (rotation, enlargement), parallel-line
  angles and polygon angle sums, Venn diagrams.
**science**:
- G1: England Year 1 content (seasons and weather, body parts and senses, identifying common animals and plants,
  properties of everyday materials), microhabitats, structure and function of plant/animal parts, parent-offspring,
  sun/moon patterns, an engineering design topic (define, design, test, improve) with simple contexts.
- G2-G5: engineering design every grade (a fresh context each year), Earth surface processes (landforms, bodies of
  water and maps G2; weathering and erosion G4; water distribution, geosphere/hydrosphere G5), balanced and unbalanced
  forces and predicting motion (G3), climate data and climate zones (G3), energy transfers, speed and collisions,
  energy resources (G4-G5), waves: sound and light as waves, amplitude, wavelength (G4-G5), photosynthesis and
  plants getting matter from air and water (G5), food webs, decomposers, matter cycling and human impact (G5),
  breathing/gas exchange and the senses (G4-G5), properties of matter and testing materials for a purpose (G2),
  adaptation and environmental change (G3).
- G6: photosynthesis and respiration, breathing and digestion systems, ecosystems and food webs, atoms, elements and
  compounds, the periodic table, chemical reactions and metals, light and sound as waves, current and potential
  difference, Earth structure and the rock cycle, climate, natural selection, engineering design, energy earlier
  topics reviewed at KS3 level, data handling with scatter graphs.
**english** (the existing Grammar Power-up and Word Ladder units are now flagged optional review and stay as they
are; new topics are native-speaker grade content):
- G1-G2: phonics and decoding fluency (blending, segmenting, syllables, exception words, print concepts), retelling
  fables and folktales, story structure, text features (captions, diagrams, headings), opinion and informative
  writing, shared research and simple note-taking, speaking and listening (listening for detail, explaining, taking
  turns: practised with planning, checklists and questions), statutory spelling lists, dictionary use, collective and
  irregular plurals, contractions.
- G3-G6: a reading range (myths, fables, plays and play scripts, poems learned by heart, comparing two texts or two
  accounts, point of view and narrator, text structure), informative writing and research (notes, sources,
  summarising, paraphrasing), opinion and argument writing, other text types (letters, instructions, explanations,
  biographies, reports, reviews), spoken language (presenting, debating, performing: planning, self-check lists,
  question practice), statutory spelling word lists (Appendix 1), dictionary and thesaurus skills, missing grammar
  items for your grade (see the gap report: e.g. correlative conjunctions, interjections, ellipsis, relative adverbs,
  subject-verb agreement, pronoun case, non-restrictive punctuation), handwriting/keyboarding as a short topic.
  Reading passages in lessons and questions are your own original texts (up to about 250 words), never copied.
**computing** (screen-only: teach the idea, practise with questions, trace code, choose the right tool; Python from G5):
- An "IT toolkit" strand every grade: G1 drawing and typing/keyboard skills, G2 pictograms and data presentation,
  G3 audio and sound/email and communication, G4 presentation slides and planning video, G5 spreadsheets and charts,
  G6 spreadsheet models and writing a web page (HTML basics).
- Programming: variables at G3, procedures/functions at G4-G5, lists and data structures (G6), sorting and searching
  algorithms and comparing algorithms (G5-G6), Boolean logic and logic gates (G6), abstraction and modelling,
  physical computing and sensors (idea level), troubleshooting and the system model of hardware and software,
  computing and society (bias, accessibility, licensing and attribution, history, basic AI and machine learning),
  protocols and encryption at G6.

## Target number of new topics per course
| | G1 | G2 | G3 | G4 | G5 | G6 |
|---|---|---|---|---|---|---|
| math | 6 | 7 | 8 | 9 | 9 | 11 |
| english | 7 | 7 | 8 | 8 | 8 | 8 |
| science | 5 | 6 | 6 | 6 | 6 | 8 |
| computing | 4 | 4 | 5 | 5 | 5 | 6 |
