# Addendum: teacher-led classes ("lecture") for the AI subject, courses g3-ai … g12-ai

Read FIRST: `content-review/lecture/BRIEF-computing.md` (beat format, shape of a class, spoken-language rules: this is the base brief; everything applies), and for
grades 7–9 also `BRIEF-g79.md`, for grades 10–12 also `BRIEF-g1012.md` (line limit, spoken text vs board, code on the board). Then `content-review/ai/BRIEF.md`
(the AI subject rules: Teacher Echo, no brands, child safety, no live model, honesty about uncertainty).

## What you write
For each topic assigned to you (course `gN-ai`, topics `tNN`): `content-review/lecture/gN-ai/tNN.json`, a JSON array of beats. Read the topic first:
`node -e "const c=require('./public/school/gN-ai.json');const t=c.units.flatMap(u=>u.topics).find(t=>t.id==='tNN');console.log(JSON.stringify({title:t.title,goals:t.goals,standard:t.standard,lesson:t.lesson,teach:t.teach,practice:t.practice.slice(0,4)},null,1))"`
Teach exactly the goals, at the level of the lesson, with its vocabulary. The existing `teach` is a short cartoon-style class; yours is the full teacher-led class,
so do not copy it: explain more slowly, work examples aloud, ask more. Also read two finished lectures of the matching computing course (g3–4: `g4-computing`,
g5–6: `g6-computing`, g7–9: `g8-computing`, g10–12: `g10-uk-cs`) and copy the shape and rhythm, not the content.

## The teacher
The only speaker is `"teacher"` = **Teacher Echo**, a clever parrot who copies patterns very well, says "I might be wrong, how can we check?", is humble about AI
and never does the child's thinking for them. Warm and brisk; use the catchphrase naturally once or twice per class at most. For G10–12 the tone is adult and precise,
Echo only appears as the voice (no cute lines).

## AI-specific rules for classes
- There is no live model. Show "recorded" AI answers as a `table` (Prompt | A model answered) or `big`, clearly written by you as an example, never as something the child should
  go and try. Never tell the child to open or sign in to a real AI product. No brands, model names, versions, prices, links, benchmark numbers.
- Prompt lessons: show a weak prompt and a stronger prompt in a `table` (Version | Prompt | What changes); the teacher names each feature of the grade's prompt method
  (G3 Ask clearly; G4 Task+Audience+Format; G5 +Context+Example; G6 +Constraints+Check; G7 Role+steps+delimiters; G8 iterate+patterns; G9 spec+structure; G10 system prompts+evals+chains;
  G11 tools+retrieval; G12 context engineering+release) in the SAME words the topic's lesson uses. Asks: pick the better prompt, say which feature is missing, fix the prompt,
  spot the made-up claim in a recorded answer, say how to check it.
- Code topics: code only on the board (`table` one row per code line, header ["Code"] or ["Line","Code","What happens"]); trace in a table of variable values; the teacher
  says it in words ("set total to zero"). Run every program (python/node if available, else trace twice by hand) and state outputs exactly.
- Safety, privacy, honesty, bias topics: calm, practical, "tell a trusted adult"; never ask for or invent real personal data (made-up names only); AI is never a friend or a person.
  Security topics are defensive only: describe injected text instead of quoting working attack strings.
- Keep every fact durable and certain (next-word prediction, training/test data, tokens, context windows, hallucination, retrieval, tools, evaluation, privacy, bias). If unsure, do not say it.
- Remember-from-Computing: if the lesson says "Remember from Computing", do ONE line of recap, then go to the AI part. Do not re-teach syntax.
- Asks must differ from the topic's practice/check questions and from each other; exactly one correct option; wrong options are real mistakes; vary the answer position; never name an option letter.
- Portfolio/project topics: the class walks the plan: spec, steps, review checklist, AI-use statement ("No AI / AI helped / AI drafted") with an example of each; asks check the process.

## Check and hand-back
Run `node scripts/check-lecture.mjs gN-ai tNN [tNN …]` until 0 errors (line limit by grade as the checker enforces: G3–4 ≤ 20 words, G5+ ≤ 26). Touch ONLY your own lecture files
(no public/school, no git, no inject). Use your own private scratch folder named after your course and topics inside the scratchpad. Hand back in max 120 words: files written,
check summary, and any fact, code output or answer key you are unsure of.
