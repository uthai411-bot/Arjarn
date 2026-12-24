# Sequence audit (READ-ONLY) — is each course taught in a sensible, step-by-step order?

Project: D:\AI\Code\ajarn-demo. Courses are `public/school/<course>.json` (units -> topics, ids t01.. in order across units)
with a map overlay `public/school/map/<course>.json` (`topics.tNN.needs` = prerequisite topic ids; `units.uN`).
The parent wants each subject at each grade to run in a continuous order so a child learns in steps and content does not
jump back and forth.

For EACH course assigned to you:
1. Read the whole course in order: unit titles, topic titles, goals, lesson text (skim), and the map `needs`.
2. Judge, against how the real curriculum (UK NC / US CCSS-NGSS / Cambridge / IB as relevant to the course family) builds the subject:
   - Is any topic taught BEFORE a topic it depends on (uses a skill/vocabulary not yet taught in the course or the grade below)?
   - Does a theme get split across distant units (e.g. fractions in u2 and u7 with unrelated units between), or jump back and forth?
   - Are the later-added topics (ids at the end of the course, in units added at the end) placed at the end although they belong
     beside an earlier unit? (96 topics were just appended in new end units; many probably belong mid-course.)
   - Are the map `needs` consistent with the order (no need pointing forward; no missing obvious prerequisite)?
   - Does the grade start where the grade below ends, and end where the next begins (note gaps/overlaps briefly)?
3. Write your findings to `content-review/ordering/<group-name>.md` (group name is given in your task). For each course:
   verdict (OK / minor / needs reorder), then a concrete list of fixes. Each fix is ONE of:
   - NEEDS: add/remove a `needs` edge in the map (`tNN needs tMM`) — preferred, non-destructive.
   - MOVE: "topic tNN (title) should sit after tMM / in unit uK" — say exactly the final desired order of the whole course as a
     list of topic ids by unit (so a script can renumber): `u1: t01 t02 ...; u2: ...` and any unit renames/merges.
   Only propose a MOVE when the current order really hurts learning; do not reshuffle for taste. Keep unit sizes 3–14 units, 8–60 topics per unit total.
   Give a one-line reason for each.
4. Do NOT edit any file except your own report. No git. No scripts that write to public/. Be concrete; skip courses with nothing to fix with one line "OK".
