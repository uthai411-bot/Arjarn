# Teaching audit: "does the teacher teach this topic the way a good school class would?"

The parent asked: check what the teacher (Teacher Echo) teaches. Every class must teach THAT topic of THAT lesson properly, like a real school lesson at that grade, not a loose chat around it.
Courses g3-ai … g12-ai. Lectures: `content-review/lecture/<course>/tNN.json`. Read `content-review/lecture/BRIEF-ai.md` (format and AI rules), `content-review/ai/BRIEF.md`, and `BRIEF-audit.md` (board rules) first.

## For every topic of your courses
Read the topic: `node -e "const c=require('./public/school/<course>.json');const t=c.units.flatMap(u=>u.topics).find(t=>t.id==='tNN');console.log(JSON.stringify({title:t.title,goals:t.goals,standard:t.standard,lesson:t.lesson,practice:t.practice,check:t.check},null,1))"` then read the whole lecture, then judge:

1. COVERAGE. Each goal is actually taught (definition, how it works, a worked example, the usual mistake), not just named. Vocabulary matches the `lesson`/`standard`. Nothing the lesson requires is missing.
2. PRACTICE/CHECK ALIGNMENT. Read every `practice` and `check` question. If answering one needs a fact, method, rule or word that the class never teaches (and the lesson blocks do not give), the class is incomplete: add the teaching to the lecture. A child must be able to pass the topic from the class plus the lesson.
3. ACCURACY. Every fact, number, definition, code output and worked example is correct and durable. Run code (node is available; Python is not: trace by hand twice). Fix errors. Remove or soften anything uncertain; keep AI honesty (no brands, no model names, no benchmark numbers, no live-model promises).
4. LEVEL. Right depth and words for the grade (G3–4 very simple and concrete; G5–6 simple steps; G7–9 reasons and small code; G10–12 precise and professional). Not too thin (a class of a few vague sentences), not above the grade.
5. CLASS SHAPE like a real lesson: hook or question, link to what the child knows, explain in small steps, worked example aloud, child tries (asks with real distractors), common misconception named, recap with the goals. Fix a class that only lists facts, repeats itself, or rambles.
6. SAFETY RULES in BRIEF-ai.md still hold (no real personal data, AI is not a friend, defensive security only, tell a trusted adult).

## How to fix
Edit the lecture JSON directly where the defect is clear: add, replace or reword beats. Keep the format, 30–80 beats, 3–6 parts, every part has goals/ask/show as `scripts/check-lecture.mjs` requires, ≥8 asks, one correct option, line-length limits, words not symbols in spoken text, new asks must differ from practice/check questions. Do not delete good content. Run `node scripts/check-lecture.mjs <course> tNN …` until 0 errors.
If a class is already good, leave the file alone.
If the problem is in `public/school/<course>.json` (lesson, practice, check, goals), do NOT edit it; list it in the report file.

## Rules
Edit only `content-review/lecture/<course>/*.json` of your courses and write `content-review/audit/teaching-<course>.md` (per topic: OK / FIXED (what) / DOUBT (what), one or two lines each, plus any defect found in public/school content with location and suggested fix). No git, no inject, no other files. Use a private scratch folder named after your course in the scratchpad. Work through ALL topics; do not stop early.
Hand back in max 150 words: per course, topics OK / fixed / doubtful, the worst remaining doubt, and facts you want the parent or a teacher to confirm.
