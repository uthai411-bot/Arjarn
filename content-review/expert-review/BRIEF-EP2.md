# Extra rules for the second set (Social Studies, Grades 10-12, Sky Bus English)

Read `BRIEF.md` first; everything there applies. These points are added.

## Which course you have
- `gN-social`: Social Studies in English for a child in Thailand (history, geography, civics, economics, religion
  and culture). Check dates, names, places, maps and causes. Stay neutral and respectful on religion, the monarchy,
  politics and neighbouring countries; state facts, not opinions.
- `g10-uk-*`, `g11-uk-*`, `g12-uk-*`: IGCSE (Grade 10) and A level (Grades 11-12). British spelling and UK notation.
- `g10-us-*` ... `g12-us-*`: US high school and AP courses. American spelling and US notation.
- `g11-ib-*`, `g12-ib-*`: IB Diploma. Follow IB terms and notation (TOK = Theory of Knowledge).
- `g10-ai`, `g11-ai`, `g12-ai`: AI building and literacy; Python code must really produce what is claimed.
- `en-pre`, `en-a1`, `en-a2`, `en-b1`, `en-b2`: Sky Bus English, an English-as-a-foreign-language ladder (CEFR
  Pre-A1 to B2) for Thai learners of any age. American English.

Work at the real level of the exam board: derive every numeric answer, check significant figures, units, signs,
formulae, constants, reaction equations and state symbols, code traces (trace the code by hand), quoted lines and
who said them, dates. A key that is "nearly right" is wrong.

## Sky Bus English (`en-*`) only
- A question may have `audio` (the words the app speaks; the learner hears it and does not see it) and `say`
  (words the learner says aloud). They must be plain English, at most 200 characters, and must match the question:
  the keyed answer must follow from what is heard.
- `{{th: ...}}` holds Thai help text shown to learners who need it. It must be correct, natural Thai that matches
  the English beside it. Keep the marker balanced: plain Thai inside, no `**`.
- Language must stay inside the course's CEFR level (grammar and words a learner at that level has met). Do not
  make a sentence harder. Many stems are short and generic on purpose ("Listen. What do you hear?"): leave them.
- Exactly one option must be natural, correct American English; a distractor must be clearly wrong for the level,
  not just less common. Accept the normal contracted and full forms in `answers` ("I'm" / "I am").

## Rules the app's checker enforces (a fix that breaks one will be thrown away)
- No two questions in the whole course may have exactly the same stem (ladder courses: same stem is allowed only
  when the audio, hint or options differ). If you reword a stem, keep it unlike the others.
- A hint or solution must not name an option by letter, and must not contain the words "the answer is a ..." or
  "answer A" (write "the frog is the answer" instead). No "all of the above".
- A solution has 1 to 7 steps. A `quest` is at most 40 characters. No HTML tags, no angle-bracket text, no LaTeX
  (fractions are written `[[3/4]]`), `**bold**` marks must stay balanced.
- `unit` may now be corrected when it is wrong; `id`, `kind`, `figure`, `who`, `mood`, `look` stay locked.
  `figureAlt` may be corrected.

## Settle your own doubts
There is no second round. When you are unsure, work it out and decide: fix it if a correct, safe fix exists inside
the text; otherwise leave the text and write one short line in `notes`. Use `notes` only for things a person must
do (a picture to redraw, a question to replace, an app change), not for things you could have fixed.
