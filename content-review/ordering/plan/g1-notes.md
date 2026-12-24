# g1 notes: moved topics with order-referring phrases

Files: public/school/<course>.json (lesson/story/teach text) and content-review/lecture/<course>/<tid>.json. Moved = topic changed unit group in the plan.

## g1-math (moved: t05 t15 t16 t17 t18 t19 t20 t21 t23 t24)

## g1-science (moved: t16 t17 t18 t19 t20 t21 t22 t24 t25 t26)

## g1-english (moved: t01 t10 t11 t12 t13 t21 t22 t23 t24 t25 t26 t34 t35 t36)
- public/school/g1-english.json t01: "...,"text":"Let us remember what we learned today.","mood":"calm","show":{"type":"t..."
- content-review/lecture/g1-english/t01.json t01: "...,"text":"Let us remember what we learned today.","mood":"calm","show":{"type":"t..."

## g1-computing (moved: t10 t17 t18 t19 t20 t21 t26 t27 t28)
- public/school/g1-computing.json t10: "...ptions":["The story up to the last time he saved","Nothing at all, even from bef..."

## g1-social (moved: t10)

## g1-thai (moved: none)

Notes: all hits above are false positives (no real cross-topic order references found). g1-thai swapped whole units (t07-t09 before t04-t06); no phrase search hits there either, but t04-t06 text was not checked for "tone marks come first" style wording by hand. g1-english t01/t10 hits are "what we learned today" (same lesson, harmless).
