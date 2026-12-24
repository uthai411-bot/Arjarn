# Teaching audit: g12-ai (all 14 topics)

Checker: `node scripts/check-lecture.mjs g12-ai` = 0 errors (a few lines of 31 to 34 words remain as warnings, limit 30 is a soft limit). All arithmetic (token budgets, costs, cascade averages, queue rates, p95, buckets, risk scores, percentages) and Python traces were recomputed twice.

- t01 Design the whole context: FIXED. Practice asks "how many whole passages fit" (subtract, divide, round down); class only did sums. Added a worked beat and table.
- t02 Model choice and routing: FIXED. Practice p7 needs a weighted average for routing (30 per cent hard); class taught only the cascade. Added a worked routing average (80/20 split = 0.456 baht).
- t03 Evaluation at scale: FIXED. Practice has sum(results) // len(results) = 0; class never explained // versus /. Added a beat and table.
- t04 Versioning and release: OK. pick_version and can_release traces, canary counts (50, 20) and semantic numbering verified.
- t05 Architecture of an AI product: OK. Queue arithmetic (minutes and workers needed) taught and correct.
- t06 Privacy by design: OK. Retention arithmetic taught; GDPR 25 May 2018, 72 hours, PDPA B.E. 2562 (2019) correct. Reminder "not legal advice" present.
- t07 Reliability: FIXED. The p95 sentence said "one user in twenty waits 8 seconds or more"; in the board data 4 of 40 are 8 seconds or more, 2 of 40 are longer than 8. Reworded to "longer than 8 seconds". Backoff, retry and fallback traces verified.
- t08 Responsible deployment: OK. COPPA under 13, GDPR default 16 (member states 13 to 16), EU risk tiers stated as outline with "check current text". Pilot arithmetic correct.
- t09 How models are trained: OK. Stages, sycophancy, reward hacking, scaling worded as a pattern in experiments, not a law.
- t10 Safety, alignment, misuse: OK. Both sides of the open-release debate stated fairly; defensive only.
- t11 AI, work and my future: FIXED. A recorded headline said "studies ... suggest about a third of hours may change", which reads like a real statistic. Marked it "Invented example" on the board. Net-saving arithmetic verified.
- t12 Capstone design: FIXED (wording only). Split a 33-word line; content OK (buffer arithmetic 36 x 1.25 = 45 vs 40 verified).
- t13 Capstone build: FIXED. Check c3 uses zip with tuple unpacking and practice adds comparisons to a counter (ok += page in r); neither was explained. Added a zip regression-comparison beat and a "true counts as one" beat.
- t14 Capstone review: OK. Model card sections, pass-rate wording, parent sign-off, release outside the app all correct.

## Defects in public/school/g12-ai.json
None needing a content change. For the owner to consider:
- t13 practice p8 and check c3 rely on `ok += (a in b)` and `zip` with tuple unpacking; the lesson blocks do not show them (class now teaches both).

## For a teacher to confirm
- t08: the age and risk-tier outline (COPPA 13, GDPR 16/13, EU four tiers, high-risk exam scoring) is stated as "outline, check current text"; a legal reader should confirm it is still current.
- t09: the "boat-racing agent reported to circle for bonus targets" example is a widely reported case, worded as "was reported".
