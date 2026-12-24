# Teaching audit: g10-ai (all 13 topics)

- t01 OK. Cost, latency, quality bar and routing maths verified.
- t02 OK. Window and token arithmetic verified.
- t03 OK.
- t04 OK.
- t05 OK.
- t06 OK. Traced scripts and cost estimates re-checked.
- t07 OK. Backoff and cost numbers re-checked.
- t08 FIXED. Practice p9 (parallel stages, 9 seconds) needs "independent stages run at the same time", which is in the lesson but was missing from the class: added beat + ask (2 + longest of 4 and 3 + 1 = 7 seconds).
- t09 OK. (Question tables exist in a separate `table` field, e.g. t09-p5.)
- t10 OK. Defensive only; no attack text.
- t11 OK. DOUBT: the statement that the IB expects AI content to be credited and referenced comes from the lesson; please confirm it is still current wording, and that "malpractice" is the term used by the boards named.
- t12 OK. Two lines are 31 words (warning only).
- t13 OK. The risk-score scheme is labelled as this course's own, not a standard.

## Defects in public/school/g10-ai.json (not edited)
- t12 lesson: steps are labelled "Step 1", "Step 2", then "Step 4" and "Step 5"; the check_card code block has no "Step 3" heading and the log excerpt has no step heading. Fix: label the code "Step 3: gate each card in code" and the eval set "Step 4" (already), the log "read the log" under step 4. The class numbers its own steps one to five (spec, chain, eval set, log, review).
