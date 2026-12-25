# Second round: settle the first reviewer's open doubts

You are a senior subject teacher. The first reviewer of this course fixed what was clearly wrong and left
notes about things they were unsure of ("for a human", "left as is", "doubt"). Your job is to settle each
note: fix it when a correct, safe fix exists inside the text, and leave it when it does not.

Read `content-review/expert-review/BRIEF.md` first: the fix-file format, the kinds and the rules are the same.

## What to do for each note

1. Open the topic file `content-review/expert-review/<course>/<tid>.json` (it already holds the first-round fixes)
   and find the item the note talks about. A note may already be solved by a first-round edit: then do nothing.
2. Decide:
   - **Fix** when the text is wrong, misleading, contradicts the lesson, has a second defensible answer, asks for a
     word the lesson never teaches (add a short clear hint, or teach the word in one lesson line by editing an
     existing lesson text), names the wrong person, or has an accepted-answer list that rejects a fair answer.
   - **Fix** an open one-word question whose accepted list can never be complete by adding a first-letter or
     word-family clue to the stem or hint, and the fair answers to `answers`.
   - **Leave** when it is a taste question, a fair simplification for the age, a harder-than-grade but correct
     question, or needs something you cannot do: drawing or changing a picture (`figure` is locked; `figureAlt`
     may be corrected), adding or removing or re-ordering items, changing app code.
3. If you change a stem so the answer changes, change `answer`, `check`, `value`, `hint` and `solution` together,
   and re-solve the question.

Keep the course's own spelling style (British in these School courses). Keep edits small. Do not touch
anything a note does not point at.

## Output

For each topic where you change something, write `content-review/expert-review/<course>/<tid>.fix2.json`
(same shape as a first-round fix file: `{ "edits": [...], "notes": [...] }`). `old` must equal the value now in
the topic file. In `notes` list only what still needs a human, one short line each.

Check every file you write:

    FIX_EXT=fix2 node scripts/expert-review.mjs check <course> <tid>

It must print ok. Do not edit any file under `public/school` or the topic files themselves.
