import {build} from './mk.mjs';
build('t08', [
 ['teach?I wrote: I am Pim','text', "I wrote: I am Mali from Hill School. Write a birthday card.", 'fact', 'Mali is speaking and the next question is about Mali, so the name in her message must be Mali, not Pim'],
 ['#p8','options/0', "Type them so you can start", 'clarity', 'the pop-up in the stem offers no prize'],
 ['#c4','stem', "A helper asks: What is your home address? It says it wants to know where to send a prize. What do you do?", 'clarity', '"You would like it to know" was garbled; it is the helper that asks'],
 ['#L2-p8','solution/0', "Only the message that just asks for the facts has no details about a person.", 'solution', '"the right message" can be read as a position'],
 ['#L2-p10','stem', "Is a photo of your front door with the house number private or safe? Type private or safe.", 'language', 'question word order'],
 ['#L2-p12','solution/1', "The answer is: Could a stranger use it to find me or be me?", 'language', 'stray full stop after the question mark'],
 ['#L3-p1','stem', "Mali typed: Write me a story about Bolt the puppy who lives at my house, 12 Park Road. Which part is private?", 'clarity', 'the stem did not say the address was Mali\'s real one, so it could be read as made up'],
 ['#L3-p1','hint', "Which part tells a stranger where a real person lives?", 'solution', '"Is Bolt a real address?" made no sense'],
 ['#L3-p1','solution/0', "The address is Mali's real home. Bolt the puppy is a made-up character.", 'solution', 'match the clearer stem'],
 ['#L3-p12','options/0', "It is fine to give a friendly helper your private details", 'clarity', '"may know" was unclear (allowed to, or might)'],
 ['#L4-p7','answers', ["find-me test","find me test","the find-me test","the find me test","find-me","find me"], 'answer', 'accept the short forms a child may type'],
 ['#L4-p11','solution/0', "Only the robot frog riddle has nothing a stranger could use.", 'solution', '"the right message" can be read as a position'],
 ['#L4-p11','solution/1', "The answer is: Write a funny riddle about a robot frog for a 7-year-old.", 'language', 'double full stop'],
], [
 "Several lines promise that a grown-up 'will not be angry' / 'nobody is angry'. Kind and it encourages telling, but it is a promise the app cannot keep; a human may prefer 'they want to help'.",
 "First names alone (My name is Ton, I am Mali) are counted as private throughout. This is the course rule (no names in prompts) and the keys follow it consistently.",
]);
