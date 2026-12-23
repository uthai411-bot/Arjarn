# Addendum for teacher-led classes in Grades 7–9 SCIENCE, ENGLISH and SOCIAL (age 12–15)

Read your subject's base brief FIRST and follow it for beat format, shape of a class, spoken-language rules and hand-back:
- science → `content-review/lecture/BRIEF-science.md`
- english → `content-review/lecture/BRIEF-english.md`
- social → `content-review/lecture/BRIEF-science.md` (same shape; the facts rules below replace its science notes)
Then read `BRIEF-math79.md` section "Secondary-level note". Everything in the base brief that says `gN-science` / `gN-english` means your course (for example `g8-english`). The courses are `g7|g8|g9-science`, `g7|g8|g9-english`, `g7|g8|g9-social`, all English-language.

## What changes at secondary level
- Line length limit: ≤ 26 words per spoken line (aim 10–18). The class may be a little longer: 35–70 beats, 3–6 parts, still ≥ 8 asks and every goal covered.
- Tone: warm and brisk but treat the child as a young teenager: less baby talk, real vocabulary (name it, define it once, use it).
- Read the topic's `lesson`, `terms`, tables and `standard` closely: they are the source of every fact. Do not add facts that are not in the lesson unless you are certain they are true and standard for this level. Use your own NEW examples and numbers in asks (different from the practice and check questions).
- Exactly ONE correct option in every ask. Wrong options are the usual misconceptions. If a topic is debatable (interpretation, opinion), the ask must be about what the lesson/text clearly supports, never "which opinion is best".
- Verify every number, unit, formula, date and chemical/biological fact with the lesson text (and node for calculations). A wrong fact or a wrong answer key is the worst mistake.
- Pictures: only `big`, `table`, `line`, `emoji`, `blocks` exist. Diagrams (cells, circuits, food webs, maps, timelines) must be done as tables (e.g. rows for a timeline: Year | Event; a food web as "eater | eats" rows; labelled parts as Part | Job).

## Science (G7–9)
Cover the mechanism in words, give the equation or formula as a `big`/table line, work a numerical example step by step if the topic has calculations (verify with node), and ask prediction/"what happens if" questions. Spoken text uses words for symbols and formulas: say "carbon dioxide plus water" not "CO2 + H2O" (symbols are fine in `show` and in ask option texts). Chemical names and unit symbols are spoken as words ("metres per second", "joules", "per cent").

## English (G7–9: literature, reading, writing, language)
These courses study set texts and skills (for example Shakespeare, pre-1914 prose, poetry, non-fiction, rhetoric, grammar and punctuation, writing). Rules:
- Teach from the lesson. Quote only SHORT phrases (under 12 words) from public-domain works (Shakespeare, Dickens, pre-1914 authors) and only if the lesson itself quotes them or you are certain the words are exact. Never quote modern copyrighted texts, poems, songs or films; write your own short model passages instead.
- Text-based asks must be answerable from a passage shown on the board (a `table` with one row per sentence, or `big`) or from facts in the lesson. Exactly one option clearly supported.
- Language asks: every option natural British English; exactly one breaks no rule. Avoid debatable usage. Name punctuation in words (full stop, comma, apostrophe, colon, semicolon, dash, hyphen) in spoken text; show the marks in `show`.
- Writing topics: model a plan (table), a short model text built step by step, then multiple-choice asks (no free typing). Literature topics: context → plot/character/theme in small steps → how the writer's methods create effect (use the lesson's terms) → a short "PEE/PEEL"-style model paragraph if the lesson has one → recap.
- Never invent plot details, dates or facts about a play/book/author that are not in the lesson; if unsure, leave it out.

## Social (G7–9: Thai history, geography, civics, economics, culture — written in English)
- Use exactly the lesson's names, dates (Buddhist Era and CE as the lesson gives them), places and terms; spell Thai names as the lesson does. Do not add dates or figures that are not in the lesson unless certain.
- Timelines, maps and comparisons go in `table`s (Year | Event | Why it matters; Place | Feature; Cause | Effect). Teach cause and effect, not only lists.
- Keep it neutral and respectful: no opinions on current politics, no disparaging any group or religion; describe religions and cultures factually as the lesson does.
- Asks test understanding (cause/effect, which came first, which source is more reliable, which term fits), with one clearly right option from the lesson.

## Files
Write `content-review/lecture/gN-<subject>/tNN.json`, run `node scripts/check-lecture.mjs gN-<subject> tNN ...` until 0 errors. Touch only your own files. No git, no inject. Hand back in max 120 words, listing any topic where you were unsure of a fact, answer key or level.
