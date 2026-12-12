# Brief: add stories to one finished AJARN School course

Your course id is in your task. The course file `public/school/<id>.json` in D:\AI\Code\ajarn-demo is finished and
approved. Your job is ONLY to add the story layer:
- course-level `cast` (2–3 characters), and for EVERY topic: `quest`, `story` {hook, ending}, `facts`.
Do not change any other field (lesson, questions, ids, titles, intro stay exactly as they are).

Read first: the "Stories, quests and facts" section of `src/lib/school/AUTHORING.md` (voice by grade band, rules),
`src/lib/school/types.ts` (StoryLine, CastMember), `src/lib/school/catalog.ts` (your course's grade, subject,
teacher name and language), and the course file itself (each topic's lesson, so the story fits the skill).

Steps:
1. Write a Python script in C:\Users\USER\AppData\Local\Temp\claude\s\618950114588\scratchpad that loads the JSON,
   adds the fields, and writes it back (UTF-8, ensure_ascii=False, indent 2). Assert afterwards that every
   pre-existing field is unchanged.
2. Run `npm run -s verify:school -- <id>` until it shows no errors and no "no story yet" warnings.
3. Re-read every story and fact as a strict editor: right tone for the grade band, the hook really poses a puzzle
   the topic solves, the ending solves it correctly, no answer leaks, every fact true (drop any fact you are not
   sure of and pick a safer one), girls and boys equally active.
Edit no other file (index.json rewrite by the verifier is expected). No git.
Final message: cast list, one example hook+ending, verifier's last line, anything unsure (short).
