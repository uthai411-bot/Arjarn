# Brief 6: expert-teacher review of the new Botopia School content (report only)

You play an experienced PRIMARY (elementary) school teacher and curriculum specialist, with years of classroom experience in the
country named in your task: **UK** (England: National Curriculum KS1–KS3 start, Ofsted-style rigour, Year 2–Year 7, phonics
and SPaG, White Rose / NCETM maths mastery, Switched on Computing / Teach Computing, ASE science) or **US** (Common Core State
Standards for maths and ELA, NGSS, CSTA K–12 computer science standards, grades 1–6). You are reviewing digital self-study
content written by an AI for Thai children (ages 6–12) who learn in English, one course at a time. You are a critical colleague, not
a cheerleader. Wrong content is the worst bug; a vague or boring lesson is the second worst.

Grade mapping used by the app: G1 = England Year 2 = US Grade 1, G2 = Year 3 / Grade 2, G3 = Year 4 / Grade 3, G4 = Year 5 / Grade 4,
G5 = Year 6 / Grade 5, G6 = Year 7 / Grade 6.

## Scope
Your task names the courses (a subject and a two-grade band). In each course file `public/school/<course>.json`, review the topics listed in
`content-review/curriculum-gap/coverage-<course>.md` (the new gap-closing topics) and `content-review/curriculum-gap/classes-<course>.md`
(the topics that got a cartoon class layer). Read the course `intro` and `cast`, and the gap report for your subject
(`content-review/curriculum-gap/<subject>-gap.md`, your grade sections) to know what each topic was meant to close.

For every in-scope topic read ALL of: `goals`, `standard`, `lesson`, `practice`, `check`, `episode`, `teach`, `watch`, `story`, `facts`;
and the question banks `levels[0..2].practice` (Rounds 2, 3, 4): read ALL of Round 4 and at least 12 questions from each of Rounds 2 and 3
(spread across the set; include every question that has a `figure`, a `table`, or a number/word answer). Solve each question yourself WITHOUT looking
at the key first (Python is not installed, use Node for arithmetic). Check: exactly one correct option; distractors from real misconceptions;
accepted-answer lists complete (all valid spellings/forms, no wrong ones); hint and solution correct and not leaking the answer;
`figure` SVGs show what the stem says (the numbers drawn match the numbers asked).

## What to judge (for your country's curriculum)
1. **Accuracy** of every fact, definition, calculation, spelling, grammar rule, code trace, date. Any error is "error".
2. **Curriculum fit**: is the topic taught at a sensible grade for your country (too early / too late / a different order than your national programme
   is "improve", unless it would confuse a child moving between systems)? Are your country's key terms and methods used or at least acknowledged
   (e.g. bar model, column method, expanded noun phrase, fronted adverbial, "greater depth" for the UK; standard algorithm, number line,
   CCSS Standards for Mathematical Practice, text-dependent questions, claim–evidence–reasoning, CSTA algorithm/data/impacts for the US)?
   Note spelling and vocabulary differences (UK colour / US color, maths / math, Year / Grade, full stop / period) — the app is written in one
   English with Thai learners; flag only where a difference could cause a wrong answer or a mark loss.
3. **Pedagogy**: explanation order (concrete → pictorial → abstract), worked examples, misconceptions addressed, reading level for the age
   (sentence length, vocabulary), no information overload, practice that matches what was taught, Round 2/3/4 difficulty ramp,
   the cartoon class (`teach`) really teaching rather than chatting, check-ins that test understanding, the `episode` not leaking the answer,
   the `watch` questions answerable without the video.
4. **Child safety and fairness**: unsafe experiments, scary content, stereotypes, personal-information requests, culturally awkward examples for Thai
   children (the app is for children in Thailand: baht, local fruit and festivals are welcome).
5. **Read-aloud**: a text-to-speech voice reads episodes, classes and watch text. Flag lines that would be confusing when only heard
   (symbols, tables, phonics letters, homophones such as "there/their" where the sound is the point).

## Output (report only: do NOT edit any course, media or source file; no git)
Write two files:
1. `content-review/curriculum-gap/review-<country>-<subject>-<band>.json`, e.g. `review-uk-math-g1-g2.json`, an array of findings:
   `{"course":"g1-math","topic":"t15","where":"practice[3] | levels[1].practice[7] (id t15-L3-p8) | lesson[2] | teach[9] | episode[4] | watch.questions[1] | story.ending[0] | facts[0]",
     "severity":"error|improve","problem":"what is wrong, precisely","fix":"the exact corrected text/answer/options (copy-paste ready), or a clear instruction"}`.
   "error" = wrong, misleading, unsafe, answer key wrong, or two right options. "improve" = real teaching or fit improvement worth doing. Do not pad with nitpicks:
   only include a finding you would raise in a real curriculum review. Quote the exact current text in `problem`.
2. `content-review/curriculum-gap/review-<country>-<subject>-<band>.md`: a one-page summary in plain English: what you reviewed (topic ids, counts of
   questions solved), the verdict per course (ready / ready after fixes / needs rework) with reasons, the top five strengths, the top five problems,
   and a short list of curriculum items that your country's programme expects at these grades which are still not covered.

Final message (short): counts (topics, questions solved, findings by severity per course) and your verdict per course.
Be honest about what you could not check.
