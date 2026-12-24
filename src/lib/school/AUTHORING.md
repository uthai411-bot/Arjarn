# Botopia School — course authoring guide

One JSON file per course: `public/school/<courseId>.json` (type `CourseContent` in `src/lib/school/types.ts`).
Course ids, grades, titles and languages come from `src/lib/school/catalog.ts`. The source syllabus is the
parent's plan (summarised per grade in the brief you were given). Check a file with
`npm run verify:school -- <courseId>`; it must print no errors.

## Who reads it

Children working on their own at home, with an AI subject teacher they can ask. The lesson must teach
the topic properly on its own: a child who reads it carefully and does the practice should be able to
pass the check questions. Grades follow the Thai school year: Grade 1 = ป.1 = UK Year 2 = US Grade 1
(age 6–7) … Grade 12 = ม.6 = UK Year 13 (age 17–18).

## Language

- Every course is in **English** (international-school style) except Thai-language courses
  (`lang: "th"` in the catalog: ภาษาไทย, and the Thai-track science/maths courses at grades 10–12), which
  are written in **Thai** with correct spelling and IPST (สสวท.) terms.
- Match the reading level to the grade:
  - G1–2: very short sentences (≤ 10 words), common words, one idea per paragraph; it will be read aloud.
  - G3–5: short clear sentences; introduce each new term with a plain meaning.
  - G6–9: textbook-clear; proper terminology.
  - G10–12: exam-course depth and precision (IGCSE / A-Level / IB / AP / Thai syllabus wording).
- British spelling for UK-track and core courses; American spelling for US-track courses.

## Shape

- 3–6 **units**, 8–14 **topics** in all (G10–12: 10–16); a course may add one extra worksheet-practice unit of up to 4 more topics (the checker allows 18, G10–12: 20). Topic ids `t01`, `t02`, … in order across units;
  unit ids `u1`, `u2`, ….
- `intro`: 2–3 sentences on what the course covers, written to the child.
- Each topic:
  - `title` — short, child-friendly but precise.
  - `goals` — 2–4 "I can…"-style lines without the "I can" (e.g. "Add two 2-digit numbers by exchanging tens").
  - `standard` — the curriculum statement it covers, prefixed by its source, e.g.
    `"NC Y3 Maths: add and subtract numbers with up to three digits"`, `"IGCSE 0625 1.2 Motion"`,
    `"AP Calculus AB 2.1"`, `"หลักสูตรแกนกลางฯ ท 4.1 ป.2"`. Never invent a code you are unsure of; use a
    plain description after the source name instead.
  - `lesson` — 4–9 blocks (up to 14 when extra worked examples are added; Grade 3+ maths/science/English aim for ≥ 3 worked examples). At least one `text`, at least one `example` (worked, step by step), and one
    `terms` block when the topic introduces vocabulary. Use `tip` for a common mistake and end with a
    `think` question that invites discussion with the teacher. `table` and simple `figure` SVGs are welcome
    where they genuinely help (number lines, shapes, circuits).
    Length guide (all blocks together): G1–2 ≈ 120–250 words, G3–5 ≈ 250–450, G6–9 ≈ 400–700,
    G10–12 ≈ 600–1100.
  - `practice` — 5–8 questions (Grade 3+ maths, science and English, and extra-practice topics: 10–15; levels with 10+ play the whole set), easiest first, covering every goal. Mix kinds.
  - `check` — at least 5 **new** questions (not copies of practice) at the level of the goals. The course's
    grade check is all check questions together; 80% passes and opens the next grade.

## Questions

Every question has `id`, `kind`, `stem`, `hint`, `solution` (2–6 steps, last step states the answer).
Ids: practice `tNN-pK`, check `tNN-cK` (e.g. `t04-p3`, `t04-c1`).

- `choice`: 3 or 4 `options`, `answer` = index. Exactly one correct option; each wrong option comes from a
  real mistake. No "all of the above / none of the above". Vary the position of the right answer.
- `number`: `answer` as text ("36", "2.5", "3/4", "-4"); equivalent forms are accepted automatically. Put a
  unit in `unit`, never in `answer`. Use it for calculations whenever possible (it can't be guessed).
- `word`: a short word or phrase; list every acceptable form in `answers` (spellings, singular/plural,
  with/without article). Only when the answer really is one word or a short phrase.
- **Never name an option letter** in a hint or solution ("so the answer is B"); state the answer itself.
- The `hint` nudges the first step; it must not give the answer away.
- Maths and physics/chemistry calculations: add `check`, a Python expression that computes the answer,
  and `value`, the expected result as text. The checker runs it: its value must equal `value`, and
  `value` must equal the `number` answer, or appear in the correct option (and in no other option).
  Example: `"check": "48 * 25", "value": "1200"`. Use `Fraction` (already imported) for exact fractions:
  `"check": "Fraction(3,4) + Fraction(1,8)", "value": "7/8"`. `math` is also imported.

## Inline text

`[[3/4]]` stacked fraction, `[[2 1/2]]` mixed number, `**bold**`, `__underlined__`, `___` an answer blank,
`\n` a new line. Other maths as plain text: `x²`, `√2`, `×`, `÷`, `≤`, `π`, `°`. No LaTeX, no HTML, no Markdown
headings or lists (use separate blocks or `\n`).

## Hard rules

- **Accurate.** Every fact, definition, date and answer must be right. If unsure, choose a different
  example you are sure of. Wrong content is the worst possible bug.
- **Original.** Write your own explanations and questions. Never copy textbook, exam-board or past-paper
  text; for literature, discuss works and quote at most a short line of public-domain text.
- **Child-safe and neutral.** Everyday contexts (school, market, park, family, sport, nature), diverse
  names (Thai and international), no brands, no violence or scary content beyond what the syllabus needs
  (history and biology are taught factually and calmly), no religious or political opinion. Social
  studies about Thailand follows the Thai core curriculum respectfully.
- **Money** in grades 1–9 uses Thai baht (฿) and satang (100 satang = 1 baht); UK/US-track courses at 10–12 may use £/$ where the syllabus needs it.
- **No calculator** below Grade 7 (numbers that work by hand); state π's value whenever it is needed.
- SVG figures: plain shapes and text only, `viewBox` set, no scripts, links, images or external fonts,
  under 4 KB, readable on white.

## Code in lessons
- Lesson text collapses leading spaces, so indent Python/pseudocode lines with non-breaking spaces (U+00A0), 4 per level, as g5-computing does.
- Scratch-style blocks: one block per line, blocks inside a loop/if start with `| `, close with `end` (explain once that real Scratch has no end block).

## Stories, quests and facts (every topic)
Each level opens with a short story that poses a puzzle the lesson lets the child solve, and closes with the
ending where the child's new skill solves it (curiosity gap, then pay-off). Fields (see `types.ts`):
- course `cast`: 2–3 recurring characters besides the subject teacher, `{name, emoji, role}`. Mix girls and boys
  (and animals/robots); give girls and boys equally active roles in science, maths and computing. Thai names are
  welcome (e.g. Mali, Ton, Fah, Krit). Same cast all year so children get attached.
- topic `quest`: mission name ≤ 40 characters ("Catch the Moon Train").
- topic `story.hook`: 1–6 lines `{who, text}`; `who` is "teacher", "narrator" or a cast name. Ends on a question
  or problem the child can't yet answer.
- topic `story.ending`: 1–6 lines that solve the hook using the topic's skill, and praise effort/strategy
  ("You checked both hands — smart thinking!"), never "you're so clever".
- topic `facts`: 1–2 true, surprising, checkable "Did you know?" facts tied to the topic. Accuracy first.
- The story never contains the practice/check answers and never needs reading to answer a question.

Voice by grade band (research: Self-Determination Theory, curiosity gap, age-appropriate narrative):
| Grades | Hook length | Style |
|---|---|---|
| 1–2 | 2–4 lines, ≤ 12 words each | picture-book adventure with the teacher mascot and cast; sounds, silliness, warmth |
| 3–4 | 3–5 lines | ongoing quest across the course (a map, a mystery to collect clues for); light humour |
| 5–6 | 3–6 lines | detective cases, lab mishaps, real-world missions; a choice or dilemma; witty |
| 7–9 | 2–5 lines, can be a short paragraph per line | real problems, real scientists/inventors, case files; respectful, not babyish |
| 10–12 | 1–3 lines | a real-world scenario, career or research context; no cartoon tone |
Thai-language courses write the cast lines in Thai. Avoid gender stereotypes, scary content, brands, and real
living people as characters (historical figures may appear in facts).
