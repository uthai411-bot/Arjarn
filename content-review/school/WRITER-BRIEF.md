# Brief for an AJARN School course writer

You are writing ONE course for AJARN School, a Grade 1–12 self-study curriculum in the Next.js app at
D:\AI\Code\ajarn-demo (a parent's app for their own children in Thailand). Your course id is in your task.

Read first and follow exactly:
- `src/lib/school/AUTHORING.md` — rules, shape, lengths, question rules, language
- `src/lib/school/types.ts` — the JSON type `CourseContent`
- `src/lib/school/catalog.ts` — your course entry (grade, family, track, title, label, lang)
- `content-review/school/SYLLABUS.md` — the parent's topic list for your grade and subject. Cover all of it
  plus the rest of that year's official programme (National Curriculum in England / Cambridge / exam-board
  syllabus / Thai core curriculum, as named there) so the year is complete.
- `public/school/g1-math.json` — a finished, approved course. Use it as the model for structure, tone and
  quality (not for content).

Subject notes:
- Thai-language courses (`lang: "th"`): write in Thai with correct spelling and IPST/สพฐ. terms; double-check
  every grammar/tone/spelling rule. Original sentences only (never copy textbook passages). For วรรณคดี, discuss
  the work, its author, story and lessons, quoting at most a short line.
- Social Studies: Thailand-centred and respectful (nation, religion, monarchy taught factually as in Thai
  schools); religions taught neutrally; no political opinions. Thai words in brackets where helpful.
- Science: include working-scientifically skills right for the grade (questions, fair tests, variables,
  measuring, tables and graphs) with safe home experiments.
- Computing: the app has no code editor inside School lessons; teach with step lists, grids, pseudocode and
  code shown as text (Python from the grade the syllabus says), with questions like "what does this print?"
  and "which line has the bug?". Trace every program yourself. The app's coding game "Botopia" can be
  suggested in a tip for hands-on practice.
- English: original passages written by you (or public-domain works, quoted briefly); grammar and writing
  skills with clear models.

Then:
1. Write the whole JSON file to `public/school/<course id>.json` (a Python script in
   C:\Users\USER\AppData\Local\Temp\claude\s\618950114588\scratchpad is fine; valid UTF-8 JSON).
2. Run `npm run -s verify:school -- <course id>` in D:\AI\Code\ajarn-demo and fix every error; treat warnings
   seriously.
3. Re-check every question as a strict examiner: solve it without the key, confirm exactly one right option,
   word answers list every acceptable form, the hint doesn't give the answer away, and every fact is right.
   Fix anything wrong.

Edit no other file (the verifier rewriting public/school/index.json is expected). No git.
Final message: units/topics/questions counts, the verifier's last line, and anything you were unsure about (short).
