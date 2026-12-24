# g12ab: moved topics, order-referring phrases (candidates; review each)


## g12-ib-english
Moved topics: t15 t16 t17 t18 t19 t20 t21 t22

- public/school/g12-ib-english.json t15.practice.11.stem: "...In the last minutes of an exam, you should…..."
- public/school/g12-ib-english.json t15.teach.19.ask: "...What should you do in the last minutes?..."
- public/school/g12-ib-english.json t16.lesson.5.steps.0: "...Sentence 1: “In the last stanza the speaker stops rhyming.”..."
- public/school/g12-ib-english.json t16.practice.9.stem: "...The speaker abandons rhyme in the last stanza. ___ mirrors her loss of control. Which fits best?..."

## g12-ib-tok
Moved topics: t10 t11 t12 t13 t14

- public/school/g12-ib-tok.json t11.story.hook.2.text: "...Squawk. Last time they silenced someone, the room fell down...."

## g12-uk-cs
Moved topics: t08 t09 t10 t11 t12 t13 t14 t15 t16


## g12-uk-economics
Moved topics: t03 t04 t05 t06 t07 t08 t09 t10 t11


## Assessment
Moved topics: g12-ib-english t16-t22 (to units 1-2, before t05-t15), t15 (now merged with the speaking unit); g12-ib-tok t10-t11 (unit 4 merged into unit 3), unit renumbering only for t12-t14; g12-uk-cs t08 (to unit 1), t09-t13 (reordered within the algorithms unit); g12-uk-economics t03 (to unit 2), t04-t08 (to unit 1), t09-t11 (unit 2).
The grep found no real cross-topic order references. All hits above are false positives (the phrase "in the last minutes/stanza" is ordinary language) except one to eyeball:
- public/school/g12-ib-tok.json t11.story.hook.2.text "Last time they silenced someone" is story-internal narration, not a lesson reference. No fix needed.
No lecture files exist for g12-uk-cs; none matched for the others. Nothing needs a later fix pass.
