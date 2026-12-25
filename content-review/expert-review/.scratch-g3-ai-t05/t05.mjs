import {build} from './mk.mjs';
build('t05', [
 ['facts/1','', "A computer follows instructions exactly. A person who says \"make a sandwich\" is often thinking of details they did not say, and a computer cannot read minds.", 'clarity', '"reading their own mind" is confusing; say plainly that unsaid details are the problem'],
 ['lesson/3/table/caption','', "Two recorded answers. A model gave these answers in 2026; another day it may answer differently.", 'language', 'word order was not natural English'],
 ['lesson/5/text','', "A clear prompt says **what** you want. It can also say how many and in what way. You do not need fancy words. You need clear words. When you make a sandwich, a grown-up helps with the knife. When you ask an AI helper, a grown-up can help too, and can help you check the answer.", 'clarity', '"they" was unclear: it read as if the AI helper checks its own answer'],
 ['teach?Which prompt is clearer?','no', "\"Tell me 3 facts about elephants\" says what you want and how many. It is clear.", 'clarity', 'name the option instead of pointing at a position'],
 ['teach?Should a prompt contain','yes', "Right. Private things stay out.", 'clarity', 'the right option starts with "No", so "Yes." as feedback is confusing'],
 ['watch/questions/1','no', "\"Give me 3 facts about frogs\" says exactly what you want.", 'clarity', 'name the option instead of "the first"'],
 ['watch/questions/2','yes', "Right. It only has your words, so clear words help.", 'clarity', 'the right option starts with "No", so "Yes." is confusing'],
 ['#p9','solution/2', "The answer is: write a 4-line poem about rain for a child.", 'solution', 'solution pointed at "the first prompt" (Poem) but the key is the third option'],
 ['#c2','answers', ["words","word","message","prompt"], 'answer', '"A helper only has your message / prompt" is equally correct and likely to be typed'],
 ['#c3','solution/2', "The answer is: give me 4 fruits that grow in Thailand, as a list.", 'solution', 'name the answer instead of a position'],
 ['#L2-p1','solution/1', "\"Tell me 3 facts about whales\" tells the helper what to do.", 'solution', 'said "the first one" but the right option is the second'],
 ['#L2-p6','solution/2', "The answer is: write 3 words that rhyme with cat, for a child.", 'solution', 'name the answer instead of a position'],
 ['#L2-p13','stem', "Which words make this prompt clearer? \"Tell me ___ animals.\"", 'language', 'the right option "3 big" is two words'],
 ['#L3-p3','solution/2', "The answer is: list 3 healthy snacks for a school picnic, one per line.", 'solution', 'said "the first" but the right option is the second'],
 ['#L3-p5','stem', "Mali typed: \"Make food.\" A model answered: \"Here are some ideas: pizza, salad, noodles.\" What does this answer show?", 'clarity', 'put the prompt before the answer and fix "asked for Make food"'],
 ['#L3-p7','stem', "To make a prompt clear, add what you want and how ___. Type one word.", 'clarity', '"many / much / long" are not question words, so the bracket misled'],
 ['#L3-p13','solution/2', "The answer is: the card prompt with Mrs Lee and Sunny Hill School.", 'solution', 'name the answer instead of a position'],
 ['lecture?Can an AI helper see','yes', "Right. It cannot see your room or your mind. It only has the words you give it.", 'clarity', 'the right option starts with "No", so "Yes." is confusing'],
], [
 "Story hook and practice p5 say Ton gave the instruction 'make a sandwich'; in the episode Mali gives it and Ton plays the robot. Not wrong inside each part, but a human may want one version.",
 "L2-p5 (2 slices + 1 spoon = 3 things) is keyed 3; a child could argue '2 kinds of things'. Left as is because the hint says to add.",
]);
