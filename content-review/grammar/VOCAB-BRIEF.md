# Brief: add a "Word Ladder" (English vocabulary) unit to one English course

Same rules as `content-review/grammar/BRIEF.md` (read it first, plus `src/lib/school/AUTHORING.md` and `content-review/school/EPISODE-BRIEF.md`): you ADD one unit and change nothing else; full topic layer (goals, standard, lesson, practice, check, quest, story, facts, episode, 2-page teach with 3+ check-ins; skip `watch`); map overlay entries; write the JSON with a node script (UTF-8, 2-space, CRLF, assert the old units unchanged); run `node scripts/verify-school.mjs g<N>-english` until clean. Work in your own scratchpad subfolder (other agents share the scratchpad: use `<scratchpad>\vocab-g<N>\`).

## What is different from grammar
- Unit title exactly `Word Ladder`. Its id is the next free `u<k>` (G3-G9: u7, after Grammar Power-up; G1-G2: u6; read the file to see). Topic ids continue from the last topic (G1-2: t15-t20 if the course has 14; check).
- Exactly 6 topics for G1-G9 (themes below). Learn vocabulary in steps: words close to the child first, then wider; later grades move toward academic and exam words. About 12-18 target words per topic in G1-G5 (fewer, richer words per topic later).
- Teach each word with: a plain English meaning (or a picture/emoji for G1-G3), an example sentence, and one memory hook (related word, root, picture). Use `terms` blocks for the word lists and `table` where useful. Recycle earlier words from the same course inside the sentences.
- Practice kinds: `choice` (meaning, best word for a sentence, odd one out), `word` (spell or fill the blank; list every acceptable form in `answers`). Wrong options come from real confusions (similar-looking words, Thai-English false friends such as "ฟรี"/free vs fee, "สมาร์ท"/smart (clever, not slim), "ไอซ์"/ice, "คอนโด"/condo for apartment etc. only when you are sure). Exactly one defensible answer per stem.
- Word choice is anchored to public, general ideas: high-frequency lists (Oxford 3000/5000 ideas), Cambridge Pre-A1 to B1 TOPICS, Coxhead's Academic Word List idea, IGCSE command words. Do NOT copy any published word list or exam text; choose and explain words yourself. Check each word's meaning and spelling is right; British spelling.
- Reading level: G1-G2 very short sentences (<= 10 words), G3-G5 short and clear, G6-G9 textbook-clear. The course world, cast and tone are the course's existing ones (read `cast`, `intro` and the t01-t03 episodes first). Child safe, no brands.
- Map overlay: add the unit (land + emoji) and each topic (icon, label <= 22 chars, Thai `labelTh`; `needs` only to an earlier Word Ladder topic when it truly builds on it).

## Topic themes by grade (6 each; you may rename a topic to fit, but keep the idea and the ladder)
- G1 (pre-A1, ~90 words): Me and my body; Family and home; Colours, numbers and shapes; Food and drink; Animals and pets; Things in my classroom and action words.
- G2: School day and school things; Clothes and weather; Places in town; Toys, games and sports; Feelings and describing words; Time: days, months, daily routine.
- G3: Jobs and workplaces; Transport and directions; Nature and seasons; Health and the body; Shopping and money (baht); Opposites and word families (un-, -ful).
- G4: Hobbies and free time; Food, cooking and restaurants; Travel and holidays; Homes and household things; Compound words and synonyms; Phrasal verbs 1 (get up, turn on, look for).
- G5: Technology and media; Everyday science words (matter, forces, living things); Community and environment; Prefixes and suffixes (re-, dis-, -ness, -able); Synonyms, antonyms and shades of meaning; Phrasal verbs 2 and collocations (make/do/take/have).
- G6: Feelings and personality words; Story words (plot, setting, character vocabulary); Greek and Latin roots 1; Homophones and easily confused words; Idioms and figurative phrases; Academic basics (compare, cause, effect, evidence).
- G7: Words from other languages (loanwords, including Thai words in English); Word roots 2; Connotation (positive, neutral, negative); Collocations and word partners; Subject words (science and humanities); Academic words set 1 (analyse, interpret, factor ...).
- G8: Academic words set 2; Formal and informal vocabulary; Etymology and word building; Multi-word verbs 3 and fixed phrases; Persuasive and argument vocabulary; Exam command words (describe, explain, compare, evaluate).
- G9: Academic words set 3; Tone and register; Figurative-language vocabulary (metaphor, irony ...); Nuance among near-synonyms; Describing data, graphs and trends; Strategies for unknown words (context, morphology, dictionary use).

## Final message (3-5 lines)
Topics written, the verifier's last line, anything you were unsure of (meanings, spellings, facts).
