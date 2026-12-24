# g10 order-reference notes

Moved topics (across units or position): g10-uk-addmath t17; g10-uk-cs t10-t14; g10-uk-english t17-t23; g10-uk-math t06;
g10-us-algebra2 t09; g10-us-english t11-t20. Grepped lesson/story/teach/lecture text for phrases like "earlier topic",
"last time", "next lesson", "previous unit", "as we saw", "we learned", and Thai equivalents.

Result: no real order-referring phrases found. Only false positives (words "soon", "saw" in example sentences):
- public/school/g10-uk-cs.json t10 (Found flag "as soon as the target is found") - ignore
- public/school/g10-uk-english.json t17 ("we saw the lighthouse"), t19 ("fix it soon"), t23 ("You saw that choosing a word...") - ignore
- public/school/g10-us-english.json t13 ("how you saw something") - ignore
Nothing to fix in a later pass.
