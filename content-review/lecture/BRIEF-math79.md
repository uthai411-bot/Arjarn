# Brief: teacher-led class ("lecture") for EP maths topics (Grades 7–9, age 12–15, secondary level)

Project: Botopia School (D:\AI\Code\ajarn-demo), EP maths courses `public/school/g7-math.json` … `g9-math.json`, written in English for children
(Grade 1 = age 6–7 … Grade 6 = age 11–12). Each topic already has goals, a written lesson, a story-style cartoon class (`teach`), practice and check
questions. You write a NEW teacher-led class for each topic you are given: one teacher who really teaches the topic, then the child tries.
It is read aloud by a text-to-speech voice (Emma) and shown with a board (tables, pictures) beside it.

## Your job
For each assigned topic `tNN` of course `gN-math`:
1. Read the topic: `node -e "const c=require('./public/school/gN-math.json');const t=c.units.flatMap(u=>u.topics).find(t=>t.id==='tNN');console.log(JSON.stringify({title:t.title,goals:t.goals,standard:t.standard,lesson:t.lesson,teach:t.teach,practice:t.practice.slice(0,4)},null,1))"`
   Teach exactly what the goals say, at the level of the standard, using the lesson's methods and vocabulary (so the practice that follows matches).
2. Write `content-review/lecture/gN-math/tNN.json`: a JSON array of beats (format below).
3. Run `node scripts/check-lecture.mjs gN-math tNN [tNN ...]` until it prints 0 errors. Fix warnings about symbols in spoken text and
   about very long lines where reasonable (a few lines slightly over the limit are fine).
4. Check every number with code (node): every calculation, table cell, answer index and option. Wrong maths is the worst possible mistake here.
Touch ONLY files `content-review/lecture/gN-math/tNN.json` for your topics. Do not edit public/school, do not run inject-lecture, do not use git.
Other agents are writing other topics at the same time. Work through all your topics; keep going until all are done and checked.

## Models to copy
`content-review/lecture/g4-math/t05.json` (long multiplication), `t10.json` (percentages), `t11.json` (perimeter and area). Read at least two before you start.

## Beat format
- `{"part": "Part 1 · Title", "goals": [1]}`: starts a part. `goals` = which of the topic's goals (1-based) this part teaches. The last part is
  `{"part": "Recap"}` with no goals.
- `{"who": "teacher", "text": "...", "mood": "calm", "show": {...}}`: the teacher speaks. `show` is optional.
- `{"who": "teacher", "ask": "...", "options": ["..",".."], "answer": 1, "yes": "...", "no": "...", "mood": "curious"}`: a check-in question (2–4 options,
  `answer` = index). `yes` = what the teacher says when right (say why), `no` = a hint when wrong (a nudge toward the idea, never the answer).
  The child can retry until right. Never name an option letter.
- Only `"who": "teacher"` speaks. No cartoon characters talk (they may appear as names inside examples, e.g. "Mali has 24 stickers").
- moods: calm (default), excited, hype, curious, suspense, sad. Use `excited`/`hype` for the opening and the last line.
- `show` types: `{"type":"big","text":"1,346 × 4 = 5,384"}`; `{"type":"table","table":{"header":[..],"rows":[[..]],"caption":".."}}` (every row as wide as
  the header); `{"type":"blocks","h":1,"t":3,"o":4,"label":".."}` (hundreds/tens/ones blocks, each 0–20: use for place value in G1–3);
  `{"type":"line","from":0,"to":20,"step":1,"hops":[3,8],"label":".."}` (number line, at most 60 steps); `{"type":"emoji","text":"🍎🍎🍎","label":".."}` (counting pictures).
  There are no other picture types. Tables can draw grids, arrays, charts, place-value charts, timetables and bar-chart-like rows.
- Fractions inside any text, option or table cell: `[[3/4]]`, mixed `[[2 3/4]]` (digits only inside). Bold `**x**` allowed.

## Shape of every class
- 3–6 parts: usually 3–5 teaching parts + the Recap. 30–80 beats in all (about 35–50 for G1–3, 35–60 for G4–6).
- Each teaching part: (1) a short hook or why-it-matters line only at the very start of the class, not every part; (2) the teacher EXPLAINS the idea in
  small steps with a board (`show`); (3) the teacher WORKS an example aloud, one step per beat ("I do"); (4) a second example where the teacher does
  the first step and the child is asked for the next ("we do", as an `ask`); (5) the child tries one on their own (an `ask`); (6) the usual mistake,
  said kindly. Every teaching part has at least one `show` and at least one `ask`.
- The whole class has at least 8 `ask`s, spread across the parts. Ask questions must differ from the topic's practice and check questions
  (use different numbers/contexts) and must not repeat each other. Wrong options should be real mistakes children make.
- Cover EVERY goal, in order, so a child who only does this class could attempt the practice. The Recap is a table or short list of the key ideas,
  the common mistakes, and one encouraging last line (`hype`).
- Teach the idea, never just the trick: say WHY (place value, equal groups, same-size parts…). Use concrete things children know (sweets, stickers,
  buses, rulers, baht, football).
- Keep the teacher warm and brisk, no long speeches: ONE idea per beat.

## Language (it is spoken aloud)
- Line length limit by grade, in words: G1–2 ≤ 16 (aim 6–12), G3–4 ≤ 20, G5–9 ≤ 26. Short sentences. G1–2: very simple words, one step at a time, lots of counting out loud.
- In spoken text write words, not symbols: "times", "divided by", "equals" or "is", "per cent", "squared", "square centimetres", "degrees", "baht".
  Symbols (×, ÷, =, <, >, %, ², °) are fine inside `show` (big/table) and inside `ask` option texts, not in teacher `text`, `ask`, `yes`, `no`.
  Numbers: write 1,346 with the comma; very long numbers (7+ digits) avoid.
- British spelling (centimetres, colour). Currency: baht (฿ in a table is fine). Names in word problems: Thai nicknames are fine (Mali, Ton, Fah, Krit, Nok, Win).
- No real brands, no links, no scary content. A tiny joke is fine.

## Hand-back
Reply with: the files written, the check output summary, and any topic where you were unsure the maths, wording or level was right (max 120 words).

## Secondary-level note (G7–G9)
Topics are algebra, geometry, statistics, probability etc. Pictures: coordinate grids, graphs and geometry diagrams must be drawn with `table` (grids of cells) or described in words with a table of values; number lines up to 60 steps. Verify ALL arithmetic and algebra with node (substitute answers back; check every table of values). Worked examples must show each algebra step as its own beat with the rule named ("do the same to both sides"). Read the grade 7–9 topic text carefully: stay inside its goals.
