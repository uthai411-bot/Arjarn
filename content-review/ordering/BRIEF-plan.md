# Turn a sequence-audit report into machine-readable plan files (no content edits)

Project D:\AI\Code\ajarn-demo. An audit report `content-review/ordering/<group>.md` lists, per course, a verdict and the fixes
(final topic order by unit, NEEDS edges). Your job: for every course in your report(s) that has a MOVE (new unit/topic order)
and/or NEEDS edits, write `content-review/ordering/plan/<course>.json` in the format described at the top of `scripts/apply-order.mjs`
(read it). Rules:
- Topic ids never change. "units" = the complete final order, every topic of the course exactly once; give each unit a good `title`
  (same language/style as the course's existing unit titles; new merged units need a fresh fitting title). Omit "units" when the
  course keeps its order.
- Use a MOVE only where the report says needs reorder / recommended, or the problem is real and the fix is clear. Skip purely optional
  or taste moves (use NEEDS edges instead). Keep unit sizes sensible (>= 2 topics per unit where possible, 3–14 units).
- "needs" REPLACES the map needs of the topics you list: write the FULL final prerequisite array for each topic you touch
  (start from the current `public/school/map/<course>.json`, apply the report's add/remove edits). Every need must point to a topic that is earlier in the new order,
  and only direct, real prerequisites (no dense edges; keep <= 3 per topic).
- Validate each plan: `DRY=1 node scripts/apply-order.mjs content-review/ordering/plan/<course>.json` must print ✓ . Fix until it does.
  NEVER run it without DRY=1 and never edit public/school yourself. No git.
- Also write `content-review/ordering/plan/<group>-notes.md`: for each topic that MOVED across units, grep its lesson/story/teach/lecture
  text (public/school/<course>.json and content-review/lecture/<course>/<tid>.json) for phrases that refer to order
  ("earlier topic", "last time", "next lesson", "in the previous unit", "as we saw") and list file+topic+phrase so a later pass can fix them.
Report: which plan files you wrote (course, number of units before/after, number of needs edits) and any course you deliberately left alone, with the reason.
