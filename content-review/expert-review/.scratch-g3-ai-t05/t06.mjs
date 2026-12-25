import {build} from './mk.mjs';
build('t06', [
 ['lesson/5/steps/0','', "Prompt: \"Write a story.\" What is missing? What it is about, who it is for, and how long.", 'clarity', 'the example goes on to add the topic too, so step 1 must list it as missing'],
 ['teach?Ton asked: ','text', "Ton asked: \"Write a poem.\" It says a poem, but not what about, who for, or how long.", 'clarity', 'the episode says three things were left out (topic, who, how long); this line said only two'],
 ['watch/questions/2','yes', "Right. Private things stay out.", 'clarity', 'the right option starts with "No", so "Yes." is confusing'],
 ['#p3','answers', ["child","kid","girl","boy"], 'answer', '"for a girl/boy of 8" is also a correct young person'],
 ['#c4','solution/2', "The answer is: tell me 3 facts about space in short sentences for a child.", 'solution', 'said "the first" (the prompt with an address) but the key is the second option'],
 ['#L2-p4','solution/0', "\"Write 3 facts about owls\" has no reader.", 'solution', 'name the answer instead of a position'],
 ['#L3-p7','solution/2', "The answer is: the poem for Ana Wong at 5 Palm Street.", 'solution', 'said "the first" but the key is the second option'],
 ['#L3-p9','options/2', "When it does not change the answer you want", 'clarity', 'match the lesson rule: add only details that change the answer'],
 ['#L3-p11','answers', ["guessing","guessing.","guess","guesses"], 'answer', 'accept the plural noun a child may type'],
 ['#L3-p14','stem', "\"Write a poem\" does not say who it is for. Which two other details are missing?", 'clarity', 'three details are missing (the solution says so), so "which two" needed the who stated first'],
 ['#L4-p12','hint', "Think about details, private things and checking.", 'solution', '"It has four parts" did not fit the answer and only pointed at the longest option'],
], [
 "Lecture line 'These answers are written by me, as examples' sits next to a table headed 'A model answered (recorded)'. Honest, but a human may want one wording for example answers across the course.",
 "L4-p14: the prompt also gives the child's age (9); the key removes only the name and the street. Acceptable for this grade.",
]);
