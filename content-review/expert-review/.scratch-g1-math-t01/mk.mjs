import fs from 'node:fs';
const dir = 'D:/AI/Code/ajarn-demo/content-review/expert-review/g1-math/';
const get = (o, p) => p.split('/').reduce((a, k) => a[Array.isArray(a) ? Number(k) : k], o);
function make(tid, list, notes) {
  if (fs.existsSync(dir + tid + '.fix.json')) { console.log(tid, 'exists, skip'); return; }
  const t = JSON.parse(fs.readFileSync(dir + tid + '.json', 'utf8'));
  const edits = list.map(([path, nw, kind, why, expectOld]) => {
    const old = get(t, path);
    if (old === undefined) throw new Error('no path ' + tid + ' ' + path);
    if (expectOld !== undefined && !JSON.stringify(old).includes(expectOld)) throw new Error('old mismatch ' + path + ': ' + JSON.stringify(old));
    if (typeof old !== typeof nw || Array.isArray(old) !== Array.isArray(nw)) throw new Error('type ' + path);
    if (JSON.stringify(old) === JSON.stringify(nw)) throw new Error('same ' + path);
    return { path, old, new: nw, kind, why };
  });
  fs.writeFileSync(dir + tid + '.fix.json', JSON.stringify({ edits, notes }, null, 1), 'utf8');
  console.log(tid, edits.length, 'edits', edits.filter(e => e.kind === 'answer' || e.kind === 'solution').length, 'answer/solution');
}

make('t01', [
  ['teach/13/text', 'Beep! Is 32 the same as 23?', 'clarity', 'Beep stated a false fact (32 is the same as 23) that no line corrects in words; as a question it leads into the ask that follows', '32 is the same'],
  ['levels/0/practice/0/solution/0', '1 ten = 10.', 'language', 'singular: 1 ten', '1 tens'],
  ['levels/0/practice/3/stem', '55 is 5 tens and how many ones?', 'clarity', '"How many ones are in 55?" can also be answered 55; the keyed answer 5 is the ones digit', 'How many ones are in 55'],
  ['levels/0/practice/15/stem', '61 is 6 tens and how many ones?', 'clarity', '"How many ones are in 61?" can also be answered 61; the keyed answer 1 is the ones digit', 'How many ones are in 61'],
  ['levels/0/practice/15/solution/1', 'So there is 1 one.', 'language', 'singular: 1 one', 'are 1 ones'],
  ['levels/1/practice/15/stem', 'I am a number. I have 8 tens and 1 one. What number am I?', 'language', 'singular: 1 one', '1 ones'],
], [
  'lecture/9 (ask "Now count the ones. How many ones are there?") has no picture of its own; it relies on the blocks (2 tens, 9 ones) shown on the beat before. Please check the blocks stay on screen during the question.',
  'Level 4 question 12 (85 - 58 = 27) needs a subtraction with regrouping that Grade 1 has not been taught; the key is correct, but a human may want an easier pair of digits.',
]);

make('t15', [
  ['levels/1/practice/11/hint', '10 and some ones make a teen number.', 'clarity', 'the letter k is algebra a Grade 1 child cannot read', '10 + k'],
  ['levels/1/practice/12/hint', '10 and some ones make a teen number.', 'clarity', 'the letter k is algebra a Grade 1 child cannot read', '10 + k'],
  ['levels/2/practice/13/solution', ['Tens: 20 + 20 = 40.', 'Ones: 8 + 1 = 9.', '40 + 9 = 49.'], 'solution', 'the solution only repeated the sum; show the steps the hint names (tens, then ones)', '28 + 21 = 49'],
  ['levels/2/practice/14/solution', ['Tens: 50 + 30 = 80.', 'Ones: 1 + 2 = 3.', '80 + 3 = 83.'], 'solution', 'the solution only repeated the sum; show the steps the hint names (tens, then ones)', '51 + 32 = 83'],
  ['lecture/8/text', 'We stop at 120 for now. Say them to a friend: 100 to 120.', 'clarity', 'numbers do not stop at 120; the lesson stops there', 'The numbers stop at 120'],
  ['lecture/26/yes', 'Right. 10 plus 3 is 13. One ten and three ones.', 'clarity', 'the praise began with "Yes." when the right option is "No, it is 13"', 'Yes. 10 plus 3 is 13'],
], [
  'Level 4 questions 5 and 17 pass through 124 and 123, beyond the 120 this topic teaches. Keys are correct.',
  'Level 4 questions 14 and 15 (28 + 21, 51 + 32) are two-digit additions that this topic does not teach; keys are correct, solutions now show the steps. A human may want to move them to an addition topic.',
  'The lesson writes "one hundred one" (US) and the lecture and check question 4 say "one hundred and twelve" (UK). The lesson text says both are right, so left as is.',
]);

make('t02', [
  ['levels/0/practice/16/stem', 'Which sign makes this true? 1 ten and 2 ones ___ 37', 'language', 'singular: 1 ten', '1 tens'],
  ['levels/0/practice/16/solution/0', '1 ten and 2 ones = 12.', 'language', 'singular: 1 ten', '1 tens'],
  ['levels/1/practice/17/stem', 'Count back in 2s: 6, 4, 2, ___', 'other', 'the old pattern 4, 2, 0 needed a negative number (-2), far beyond Grade 1', '4, 2, 0'],
  ['levels/1/practice/17/answer', '0', 'answer', 'new pattern 6, 4, 2 ends at 0; negative answers are not Grade 1', '-2'],
  ['levels/1/practice/17/check', '2 - 2', 'answer', 'match the new answer', '0 - 2'],
  ['levels/1/practice/17/value', '0', 'answer', 'match the new answer', '-2'],
  ['levels/1/practice/17/solution', ['2 − 2 = 0.'], 'solution', 'match the new answer', '-2'],
  ['levels/2/practice/2/solution/0', '89 has 8 tens and 56 has 5 tens, so 89 > 56.', 'clarity', '"89 has more than 56" is not a clear reason; name the tens', '89 has more than 56'],
  ['levels/2/practice/6/options/0', '7 ones is more than 1 one, so 27 is bigger.', 'language', 'singular: 1 one', '1 ones'],
  ['levels/2/practice/11/solution', ['Count in 2s, one for each hour: 2, 4, 6, 8.', 'The snail has climbed 8 cm.'], 'solution', 'the times sign is not taught yet in Grade 1; show the count in 2s and end with the answer and unit', '2 × 4 = 8'],
  ['lecture/34/text', 'When tens are the same, use the ones. 45, 49 and 41 go 41, 45, 49.', 'clarity', 'the line asked the child to order 45, 49 and 41 but the answer was never given; the next beat is a different question', 'Order 45, 49 and 41'],
], [
  'teach: the last line says "check Beep\'s shells", but the shells in the story belong to Krit and Fah. Harmless, left as is.',
]);

make('t03', [
  ['levels/0/practice/3/solution/1', 'So the missing number is 60.', 'clarity', '"So ___ = 60" cannot be read aloud and is not a sentence', '___ = 60'],
  ['levels/0/practice/6/solution/1', 'So the missing number is 50.', 'clarity', '"So ___ = 50" cannot be read aloud and is not a sentence', '___ = 50'],
  ['levels/0/practice/13/solution', ['1 ten + 9 tens = 10 tens = 100.', 'So the missing number is 90.'], 'language', 'singular: 1 ten; and a readable last line', '1 tens'],
  ['levels/0/practice/17/solution/1', 'So the missing number is 80.', 'clarity', '"So ___ = 80" cannot be read aloud and is not a sentence', '___ = 80'],
  ['levels/1/practice/4/hint', 'Think: 5 + ? = 14.', 'solution', 'the hint "Use the fact 5 + 9 = 14" gave the answer 9 away', '5 + 9 = 14'],
  ['levels/1/practice/6/hint', 'Think: 2 + ? = 5.', 'solution', 'the hint "Use the fact 2 + 3 = 5" gave the answer 3 away', '2 + 3 = 5'],
  ['levels/1/practice/13/hint', 'Make 10 first: move 1 from one 9 to the other 9.', 'clarity', '"take some from 9 to join 9 up to 10" is confusing when both numbers are 9', 'take some from 9'],
  ['levels/1/practice/17/solution/0', '1 ten + 3 tens = 4 tens.', 'language', 'singular: 1 ten', '1 tens'],
  ['levels/2/practice/4/stem', 'Look at the fact family: 6 + 5 = 11, 5 + 6 = 11, 11 − 6 = 6, 11 − 5 = 6. One take-away fact has the wrong answer. What should its answer be?', 'clarity', 'both take-away facts show the answer 6, so "which answer is wrong? write it" (key 6) did not tell the right fact from the wrong one', 'Which answer is wrong'],
  ['levels/2/practice/4/answers', ['5'], 'answer', 'the question now asks for the corrected answer: 11 − 6 = 5', '6'],
  ['levels/2/practice/4/solution', ['11 − 5 = 6 is right, because 5 + 6 = 11.', '11 − 6 = 6 is wrong, because 6 + 6 = 12, not 11.', '11 − 6 should be 5. The answer is 5.'], 'solution', 'match the new question and end with the answer 5', 'wrong answer is 6'],
], [
  'Level 3 questions 3 and 12 (80 + 60 = 140, 90 + 90 = 180) go past 100, beyond the "facts to 100" in the title. Keys are correct; a human may want sums that stay within 100.',
  'Level 4 question 14 (100 − 60 − 15 = 25) needs 40 − 15, a regrouping subtraction not taught in this topic. Key is correct.',
  'Level 4 question 15 (value of the 3 in 36) is a place-value question that repeats t01 practice question 1; it does not fit this topic but is correct.',
]);
