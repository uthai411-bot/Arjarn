// Round makers for g1-math t15 (counting to 120), t16 (make ten), t17 (equals sign and unknowns).
import { n, ch3, ch4, word, THINGS, say, cap } from "./g1-math-new-lib.mjs";

const pickName = (r) => r.pick(["Mali", "Ton", "Fah", "Krit", "Ana", "Leo", "Sam", "Mia", "Nok", "Ben", "Pim", "Jay"]);
const two = (r) => {
  const a = pickName(r);
  let b = pickName(r);
  while (b === a) b = pickName(r);
  return [a, b];
};
const tf = (stem, truth, hint, sol) => word(stem, [truth ? "true" : "false"], hint, sol);

// ===================================================================== t15
const t15 = {
  2: [
    (r) => { const a = r.int(88, 117); return n(`Count on: ${a - 2}, ${a - 1}, ${a}, ___`, `${a}+1`, "Say the next number in the count.", [`After ${a} comes ${a + 1}.`, `The answer is ${a + 1}.`]); },
    (r) => { const a = r.int(103, 120); return n(`Count back: ${a}, ${a - 1}, ${a - 2}, ___`, `${a}-3`, "Count back one more.", [`Before ${a - 2} comes ${a - 3}.`, `The answer is ${a - 3}.`]); },
    (r) => { const a = r.int(95, 118); return n(`${a}, ___, ${a + 2}`, `${a}+1`, "Which number sits between them?", [`Count on from ${a}: the next number is ${a + 1}.`, `${a}, ${a + 1}, ${a + 2}. The answer is ${a + 1}.`]); },
    (r) => { const a = r.int(99, 119); return n(`What number comes after ${a}?`, `${a}+1`, "Count on one more.", [`After ${a} comes ${a + 1}.`, `The answer is ${a + 1}.`]); },
    (r) => { const a = r.int(101, 120); return n(`What number comes just before ${a}?`, `${a}-1`, "Count back one.", [`Count back one from ${a}.`, `The answer is ${a - 1}.`]); },
    (r) => { const t = r.int(11, 19); return n(`${t} is 1 ten and ___ ones.`, `${t}-10`, "Take the ten off first.", [`${t} = 10 + ${t - 10}.`, `${t} is 1 ten and ${t - 10} ones.`]); },
    (r) => { const k = r.int(2, 9); return ch4(r, `Which number is 1 ten and ${k} ones?`, `${10 + k}`, [`${k}1`, `10${k}`, `${k}0`], "Write the ten, then the ones.", [`1 ten is 10 and ${k} ones is ${k}.`, `10 + ${k} = ${10 + k}.`]); },
    (r) => { const k = r.int(1, 9); return n(`10 + ${k} = ___`, `10+${k}`, "10 and some ones make a teen number.", [`10 + ${k} = ${10 + k}.`, `The answer is ${10 + k}.`]); },
    (r) => { const a = r.int(11, 89); if (a % 10 === 0) return null; return n(`What is 10 more than ${a}?`, `${a}+10`, "Add 1 to the tens digit.", [`${a} has ${Math.floor(a / 10)} tens.`, `10 more is ${a + 10}.`]); },
    (r) => { const a = r.int(21, 99); if (a % 10 === 0) return null; return n(`What is 10 less than ${a}?`, `${a}-10`, "Take 1 from the tens digit.", [`${a} has ${Math.floor(a / 10)} tens.`, `10 less is ${a - 10}.`]); },
    (r) => { const v = r.int(101, 120); return n(`Write the number: ${say(v)}`, `${v}`, "A hundred and the rest.", [`One hundred is 100.`, `100 and ${v - 100} more is ${v}.`]); },
    (r) => { const a = r.int(100, 117); return ch4(r, `Which number is between ${a} and ${a + 2}?`, `${a + 1}`, [`${a + 3}`, `${a - 1}`, `${a + 10}`], "Count on from the smaller number.", [`${a}, ${a + 1}, ${a + 2}.`, `${a + 1} is in the middle.`]); },
  ],
  3: [
    (r) => { const a = r.int(91, 99); return n(`What is 10 more than ${a}?`, `${a}+10`, "9 tens and 1 more ten make 10 tens.", [`10 tens is 100.`, `${a} + 10 = ${a + 10}.`]); },
    (r) => { const a = r.int(101, 110); return n(`What is 10 less than ${a}?`, `${a}-10`, "Take a ten from the hundred.", [`${a} is 100 and ${a - 100}.`, `10 less is ${a - 10}.`]); },
    (r) => { const a = r.int(70, 99); return n(`Start at ${a}. Jump 10 forward, then 10 forward again. Where do you land?`, `${a}+20`, "Two jumps of ten.", [`${a} + 10 = ${a + 10}.`, `${a + 10} + 10 = ${a + 20}.`]); },
    (r) => { const a = r.pick([7, 17, 27, 37, 47, 57, 67, 77, 8, 18, 28, 38, 48, 58, 68, 78, 9, 19, 29, 39, 49, 59, 69, 79]); return n(`Count in tens: ${a}, ${a + 10}, ${a + 20}, ___`, `${a}+30`, "Each jump is 10 more.", [`${a + 20} + 10 = ${a + 30}.`, `The answer is ${a + 30}.`]); },
    (r) => { const a = r.int(96, 110), d = r.int(3, 8); return n(`How many hops of 1 from ${a} to ${a + d}?`, `${a + d}-${a}`, "Count each hop on.", [`${a} to ${a + d}: count the hops.`, `${d} hops.`]); },
    (r) => { const k = r.int(2, 9); return n(`Ton writes 10 + ${k} as 10${k}. What is the correct number?`, `10+${k}`, "10 + k is a teen number.", [`10 + ${k} is 1 ten and ${k} ones.`, `The correct number is ${10 + k}.`]); },
    (r) => { const k = r.int(1, 7); return n(`I am 1 ten and ${k} ones. Then I jump 10 more. What number am I now?`, `10+${k}+10`, "Find the first number, then add a ten.", [`1 ten and ${k} ones is ${10 + k}.`, `${10 + k} + 10 = ${20 + k}.`]); },
    (r) => { const v = r.int(101, 120); return n(`How many more than 100 is ${v}?`, `${v}-100`, "Take the 100 away.", [`${v} is 100 and some more.`, `${v} − 100 = ${v - 100}.`]); },
    (r) => { const nums = r.shuffle([r.int(90, 99), r.int(100, 106), r.int(107, 112), r.int(113, 120)]); const m = Math.max(...nums); return ch4(r, `Which is the biggest number: ${nums.join(", ")}?`, `${m}`, nums.filter((x) => x !== m), "The biggest number comes last when you count.", [`Count: the biggest is the last one reached.`, `${m} is the biggest.`]); },
    (r) => { const a = r.int(105, 119); return ch4(r, `Which number is 10 less than ${a}?`, `${a - 10}`, [`${a - 1}`, `${a + 10}`, `${a - 100}`], "Take one ten away.", [`${a} − 10 = ${a - 10}.`]); },
    (r) => { const [x, y] = two(r), t = r.pick(THINGS), a = r.int(95, 108); return n(`${x} has ${a} ${t}. ${y} gives ${x} 10 more. How many now?`, `${a}+10`, "10 more is one more ten.", [`${a} + 10 = ${a + 10}.`, `${x} has ${a + 10} ${t}.`]); },
    (r) => { const a = r.int(91, 109), ok = r.next() < 0.5; const v = ok ? a + 10 : a + r.pick([1, 9, 11]); return tf(`True or false: 10 more than ${a} is ${v}.`, ok, "Work out 10 more first.", [`${a} + 10 = ${a + 10}.`, ok ? `So it is true.` : `${v} is not ${a + 10}, so it is false.`]); },
  ],
  4: [
    (r) => { const a = r.int(100, 115); return n(`Start at ${a}. Count on 4. Then find 10 less. What number do you get?`, `${a}+4-10`, "Do each step in order.", [`${a} + 4 = ${a + 4}.`, `${a + 4} − 10 = ${a - 6}.`]); },
    (r) => { const v = r.int(101, 120); return n(`Write in numbers: ${say(v)}`, `${v}`, "Start with the hundred.", [`One hundred is 100.`, `So the number is ${v}.`]); },
    (r) => { const a = r.int(100, 114), k = r.int(1, 3); const seq = [a, a + 1, a + 2, a + 3]; const bad = seq[k] + r.pick([2, 3, 10]); const shown = seq.map((x, i) => (i === k ? bad : x)); return word(`Mia counts on: ${shown.join(", ")}. Which number is wrong?`, [String(bad)], "Count on one at a time and compare.", [`The count should go ${seq.join(", ")}.`, `The wrong number is ${bad}.`]); },
    (r) => { const a = r.int(111, 116); const row = [a, a + 1, a + 2, a + 3, a + 4]; const hole = r.int(1, 3); const rows = [row.map((x, i) => (i === hole ? "?" : String(x)))]; return n(`The table is part of a number chart. What number goes in place of the question mark?`, `${row[hole]}`, "The numbers go up by 1.", [`Look at the numbers on each side of ?.`, `The missing number is ${row[hole]}.`], { table: { header: ["1st", "2nd", "3rd", "4th", "5th"], rows, caption: "Numbers in a row, in order." } }); },
    (r) => { const a = r.int(41, 68), b = r.int(2, 7); return n(`What is 10 more than ${a}, plus ${b} more?`, `${a}+10+${b}`, "Do 10 more first.", [`${a} + 10 = ${a + 10}.`, `${a + 10} + ${b} = ${a + 10 + b}.`]); },
    (r) => { const t = r.int(2, 9), o = r.int(1, 9); if (t === o) return null; return n(`What is the value of the ${t} in ${t}${o}?`, `${t}*10`, "The first digit counts tens.", [`${t}${o} has ${t} tens and ${o} ones.`, `The ${t} is worth ${t * 10}.`]); },
    (r) => { const a = r.int(23, 56), b = r.int(12, 33); return n(`${a} + ${b} = ___`, `${a}+${b}`, "Add the tens, then the ones.", [`${a} + ${b} = ${a + b}.`]); },
    (r) => { const v = r.int(101, 120); return n(`How many more than 100 is the number "${say(v)}"?`, `${v}-100`, "Write the number in digits first.", [`The number is ${v}.`, `${v} − 100 = ${v - 100}.`]); },
    (r) => { const a = r.int(108, 119); return ch4(r, `Which is 10 less than ${a}?`, `${a - 10}`, [`${a - 1}`, `${a + 10}`, `${a - 11}`], "Take away one ten, not one.", [`${a} − 10 = ${a - 10}.`]); },
    (r) => { const a = r.int(100, 115); return ch4(r, `Which list counts on correctly from ${a}?`, `${a}, ${a + 1}, ${a + 2}, ${a + 3}`, [`${a}, ${a + 10}, ${a + 20}, ${a + 30}`, `${a}, ${a + 1}, ${a + 3}, ${a + 4}`, `${a}, ${a - 1}, ${a - 2}, ${a - 3}`], "Each step goes up by exactly 1.", [`Counting on by ones goes ${a}, ${a + 1}, ${a + 2}, ${a + 3}.`]); },
    (r) => { const k = r.int(2, 9); return ch4(r, `Why is it wrong to write 10 + ${k} as 10${k}?`, `10 + ${k} is 1 ten and ${k} ones, which is ${10 + k}`, [`10${k} has 1 ten and ${k} ones`, `The ${k} should come before the 10`, `10 + ${k} should be 100${k}`], "What do the digits of a number tell you?", [`10 + ${k} = ${10 + k}.`, `10${k} would be 100 and ${k} ones, which is more.`]); },
    (r) => { const a = r.int(99, 118); return ch4(r, `Which number is 1 more than ${a} and 10 less than ${a + 11}?`, `${a + 1}`, [`${a - 1}`, `${a + 10}`, `${a + 11}`], "Find 1 more than the first number.", [`1 more than ${a} is ${a + 1}.`, `10 less than ${a + 11} is ${a + 1} too.`]); },
  ],
};

// ===================================================================== t16
const t16 = {
  2: [
    (r) => { const a = r.int(1, 9); return n(`${a} + ___ = 10`, `10-${a}`, "Which partner makes ten?", [`${a} and ${10 - a} are partners.`, `The answer is ${10 - a}.`]); },
    (r) => { const a = r.int(1, 9); return n(`___ + ${a} = 10`, `10-${a}`, "Think of the partner of the number.", [`10 − ${a} = ${10 - a}.`, `The answer is ${10 - a}.`]); },
    (r) => { const a = r.int(1, 9); return n(`10 − ${a} = ___`, `10-${a}`, "Take from ten.", [`10 − ${a} = ${10 - a}.`]); },
    (r) => { const a = r.int(2, 8); return ch4(r, `Which number is the partner of ${a} to make ten?`, `${10 - a}`, [`${a}`, `${11 - a}`, `${9 - a}`], "Add it to the number. Do you get 10?", [`${a} + ${10 - a} = 10.`]); },
    (r) => { const a = r.int(6, 9), b = r.int(11 - a, 9); return n(`${a} + ${b} = ___`, `${a}+${b}`, `Make ten with ${a} first.`, [`${a} + ${10 - a} = 10.`, `${b} is ${10 - a} and ${b - (10 - a)}. 10 + ${b - (10 - a)} = ${a + b}.`]); },
    (r) => { const a = r.int(6, 9), b = r.int(11 - a, 9); return n(`To add ${a} + ${b}, first make ten. ${a} + ___ = 10.`, `10-${a}`, "How many does it need?", [`${a} needs ${10 - a} to make 10.`, `The answer is ${10 - a}.`]); },
    (r) => { const a = r.int(7, 9), b = r.int(11 - a + 1, 9); return n(`For ${a} + ${b}, we use ${10 - a} from the ${b} to make ten. How many of the ${b} are left over?`, `${b}-${10 - a}`, `Take ${10 - a} away from ${b}.`, [`${b} − ${10 - a} = ${b - (10 - a)}.`, `${b - (10 - a)} are left over.`]); },
    (r) => { const a = r.int(12, 17), b = r.int(a - 9, 9); if (b < 2) return null; return n(`${a} − ${b} = ___`, `${a}-${b}`, "Go back to 10 first.", [`${a} − ${a - 10} = 10.`, `${b} is ${a - 10} and ${b - (a - 10)}. 10 − ${b - (a - 10)} = ${a - b}.`]); },
    (r) => { const a = r.int(1, 9), c = r.int(2, 9); const arr = r.shuffle([a, 10 - a, c]); return n(`${arr[0]} + ${arr[1]} + ${arr[2]} = ___`, `${arr[0]}+${arr[1]}+${arr[2]}`, "Look for the pair that makes ten.", [`${a} and ${10 - a} make 10.`, `10 + ${c} = ${10 + c}.`]); },
    (r) => { const [x, y] = two(r), t = r.pick(THINGS), a = r.int(7, 9), b = r.int(4, 9); return n(`${x} has ${a} ${t}. ${y} gives ${x} ${b} more. How many now?`, `${a}+${b}`, "Add. Make ten first.", [`${a} + ${b} = ${a + b}.`, `${x} has ${a + b} ${t}.`]); },
    (r) => { const a = r.int(7, 9), b = r.int(11 - a + 1, 9); const need = 10 - a, left = b - need; return ch4(r, `Which split of ${b} helps to make ten with ${a}?`, `${need} and ${left}`, [`${need + 1} and ${left - 1}`, `${need - 1} and ${left + 1}`, `${a} and ${b - a < 1 ? 1 : Math.abs(b - a)}`], `${a} needs how many to reach 10?`, [`${a} + ${need} = 10.`, `So split ${b} into ${need} and ${left}.`]); },
  ],
  3: [
    (r) => { const a = r.int(7, 9), b = r.int(6, 9); return n(`${a} + ${b} = ___`, `${a}+${b}`, "Make ten, then add what is left.", [`${a} + ${10 - a} = 10.`, `10 + ${b - (10 - a)} = ${a + b}.`]); },
    (r) => { const a = r.int(13, 17), b = r.int(6, 9); return n(`${a} − ${b} = ___`, `${a}-${b}`, "Go back to 10 first.", [`${a} − ${a - 10} = 10.`, `${b} − ${a - 10} = ${b - (a - 10)} more to take.`, `10 − ${b - (a - 10)} = ${a - b}.`]); },
    (r) => { const a = r.int(2, 8), c = r.int(2, 9); const arr = r.shuffle([c, a, 10 - a]); return n(`${arr[0]} + ${arr[1]} + ${arr[2]} = ___`, `${arr[0]}+${arr[1]}+${arr[2]}`, "Which two numbers are partners?", [`${a} + ${10 - a} = 10.`, `10 + ${c} = ${10 + c}.`]); },
    (r) => { const [x, y] = two(r), a = r.int(6, 9), b = r.int(5, 9), c = r.int(3, 7); if (a + b - c < 1) return null; return n(`${x} has ${a} stickers. ${y} gives ${x} ${b} more. Then ${x} gives away ${c}. How many are left?`, `${a}+${b}-${c}`, "Do the adding first, then the taking away.", [`${a} + ${b} = ${a + b}.`, `${a + b} − ${c} = ${a + b - c}.`]); },
    (r) => { const nm = pickName(r), a = r.int(6, 9), b = r.int(5, 9); return n(`${nm} says ${a} + ${b} = ${a + b + 1}. What is the right answer?`, `${a}+${b}`, "Make ten first and check.", [`${a} + ${10 - a} = 10.`, `10 + ${b - (10 - a)} = ${a + b}. The right answer is ${a + b}.`]); },
    (r) => { const p = r.int(2, 8), c = r.int(2, 9); return n(`___ + ${p} + ${10 - p} = ${10 + c}`, `${c}`, "Two of the numbers make ten.", [`${p} + ${10 - p} = 10.`, `${10 + c} − 10 = ${c}. The missing number is ${c}.`]); },
    (r) => { const x = r.int(2, 8); return ch4(r, "Which two numbers add up to 10?", `${x} and ${10 - x}`, [`${x} and ${11 - x}`, `${x + 1} and ${10 - x + 2}`, `${x - 1} and ${10 - x}`], "Add each pair.", [`${x} + ${10 - x} = 10.`]); },
    (r) => { const a = r.int(6, 9), b = r.int(4, 9); return n(`${a} + ${b} = ${a + b}. So ${a + b} − ${a} = ___`, `${b}`, "Use the fact family.", [`Take ${a} from ${a + b}.`, `The answer is ${b}.`]); },
    (r) => { const nm = pickName(r), a = r.int(12, 16), b = r.int(6, 9); return n(`A box has ${a} cookies. ${nm} eats ${b}. How many are left?`, `${a}-${b}`, "Take away through ten.", [`${a} − ${b} = ${a - b}.`, `${a - b} cookies are left.`]); },
    (r) => { const a = r.int(6, 9), b = r.int(6, 9), ok = r.next() < 0.5; const v = ok ? a + b : a + b + r.pick([-1, 1]); return tf(`True or false: ${a} + ${b} = ${v}`, ok, "Make ten to check.", [`${a} + ${b} = ${a + b}.`, ok ? `So it is true.` : `${v} is not ${a + b}, so it is false.`]); },
    (r) => { const a = r.int(11, 19); return n(`${a} + ___ = 20`, `20-${a}`, "How many more to reach 20?", [`20 − ${a} = ${20 - a}.`, `The answer is ${20 - a}.`]); },
    (r) => { const a = r.int(8, 9), b = r.int(4, 9); return n(`${a} + ${b} = 10 + ___`, `${a + b - 10}`, "Make ten first. How many are left?", [`${a} + ${b} = ${a + b}.`, `${a + b} = 10 + ${a + b - 10}.`]); },
  ],
  4: [
    (r) => { const a = r.int(2, 8), c = r.int(2, 9), d = r.int(2, 4); const arr = r.shuffle([a, c, 10 - a]); return n(`${arr[0]} + ${arr[1]} + ${arr[2]} + ${d} = ___`, `${arr[0]}+${arr[1]}+${arr[2]}+${d}`, "Make ten, then add the other two.", [`${a} + ${10 - a} = 10.`, `10 + ${c} = ${10 + c}, and ${10 + c} + ${d} = ${10 + c + d}.`]); },
    (r) => { const [x] = two(r), a = r.int(6, 9), b = r.int(5, 9), c = r.int(4, 8); return n(`${x} has ${a} stickers. ${x} gets ${b} more. Then ${x} gives away ${c}. How many now?`, `${a}+${b}-${c}`, "Two steps: add, then take away.", [`${a} + ${b} = ${a + b}.`, `${a + b} − ${c} = ${a + b - c}.`]); },
    (r) => { const nm = pickName(r), a = r.int(6, 9), b = r.int(5, 9); return n(`${nm} says ${a} + ${b} = ${a + b - 1}. Find the right answer.`, `${a}+${b}`, "Make ten first.", [`${a} + ${10 - a} = 10.`, `10 + ${b - (10 - a)} = ${a + b}.`]); },
    (r) => { const a = r.int(23, 54), b = r.int(12, 33); return n(`${a} + ${b} = ___`, `${a}+${b}`, "Add the tens, then add the ones.", [`${a} + ${b} = ${a + b}.`]); },
    (r) => { const a = r.int(6, 9), b = r.int(6, 9); return n(`Mon: ${a} stickers. Tue: ${b} stickers. How many stickers in the two days?`, `${a}+${b}`, "Add the two days. Make ten first.", [`${a} + ${b} = ${a + b}.`], { table: { header: ["Day", "Stickers"], rows: [["Monday", String(a)], ["Tuesday", String(b)]] } }); },
    (r) => { const a = r.int(7, 9), s = r.int(13, 17); return n(`${a} + ___ = ${s}`, `${s}-${a}`, "How far from the first number to the total?", [`${s} − ${a} = ${s - a}.`, `The missing number is ${s - a}.`]); },
    (r) => { const a = r.int(13, 17), s = r.int(6, 9); return n(`${a} − ___ = ${a - s}`, `${s}`, "What was taken away?", [`${a} − ${a - s} = ${s}.`, `The missing number is ${s}.`]); },
    (r) => { const a = r.int(6, 9), b = r.int(6, 9); return n(`Fah takes ${10 - a} from the ${b} to make ten with ${a}. How many in all are ${a} and ${b}?`, `${a}+${b}`, "Ten plus what is left.", [`${a} + ${10 - a} = 10.`, `${b} − ${10 - a} = ${b - (10 - a)} left, so 10 + ${b - (10 - a)} = ${a + b}.`]); },
    (r) => { const t = r.int(12, 16); const opts = [`${t - 3} + 3`, `${t - 5} + 5`, `${t - 7} + 7`]; const odd = `${t - 4} + ${5}`; return ch4(r, `Which sum is NOT equal to ${t}?`, odd, opts, "Work out every sum.", [`The other sums all equal ${t}.`, `${t - 4} + 5 = ${t + 1}, so it is the odd one out.`]); },
    (r) => { const a = r.int(7, 9), b = r.int(5, 9); const need = 10 - a, left = b - need; return ch4(r, `Which is the best way to work out ${a} + ${b}?`, `${a} + ${need} = 10, then 10 + ${left}`, [`${a} + ${need} = 10, then 10 + ${b}`, `${a} + ${left} = ${a + left}, then add ${need + 1}`, `${b} + ${need} = ${b + need}, then take away ${a}`], `How many does ${a} need to make ten?`, [`Use ${need} of the ${b} to fill up to 10.`, `${left} are left, so 10 + ${left} = ${a + b}.`]); },
    (r) => { const a = r.int(2, 8); return ch4(r, "Which pair of numbers is a pair of partners for 10?", `${a} and ${10 - a}`, [`${a} and ${9 - a < 1 ? 1 : 9 - a}`, `${a} and ${11 - a}`, `${a} and ${12 - a}`], "Add each pair.", [`${a} + ${10 - a} = 10.`]); },
    (r) => { const a = r.int(8, 9), b = r.int(6, 9); const s = a + b; return ch4(r, `Which number sentence is true?`, `${a} + ${b} = ${s}`, [`${a} + ${b} = ${s + 1}`, `${a} + ${b} = ${s - 1}`, `${a} + ${b} = ${s + 2}`], "Make ten and work out each side.", [`${a} + ${b} = ${s}.`]); },
  ],
};

// ===================================================================== t17
const stories = {
  start: (r) => { const [x] = two(r), t = r.pick(THINGS), a = r.int(3, 9), s = a + r.int(2, 9); return n(`${x} has some ${t}. Then ${x} gets ${a} more. Now ${x} has ${s}. How many did ${x} have at first?`, `${s}-${a}`, `Write ___ + ${a} = ${s}.`, [`___ + ${a} = ${s}.`, `${s} − ${a} = ${s - a}.`]); },
  change: (r) => { const [x] = two(r), t = r.pick(THINGS), a = r.int(3, 9), s = a + r.int(2, 9); return n(`${x} has ${a} ${t}. ${x} gets some more. Now ${x} has ${s}. How many more did ${x} get?`, `${s}-${a}`, `Write ${a} + ___ = ${s}.`, [`${a} + ___ = ${s}.`, `${s} − ${a} = ${s - a}.`]); },
  takeFrom: (r) => { const [x] = two(r), t = r.pick(THINGS), s = r.int(10, 18), a = r.int(3, s - 3); return n(`${x} has ${s} ${t}. ${x} gives some away. Now ${x} has ${a}. How many did ${x} give away?`, `${s}-${a}`, `Write ${s} − ___ = ${a}.`, [`${s} − ___ = ${a}.`, `${s} − ${a} = ${s - a}.`]); },
  takeStart: (r) => { const [x] = two(r), t = r.pick(THINGS), a = r.int(3, 8), s = r.int(4, 9); return n(`${x} had some ${t}. ${x} gave away ${a}. Now ${x} has ${s}. How many did ${x} have at first?`, `${s}+${a}`, `Write ___ − ${a} = ${s}.`, [`___ − ${a} = ${s}.`, `${s} + ${a} = ${s + a}.`]); },
  compare: (r) => { const [x, y] = two(r), t = r.pick(THINGS), q = r.int(3, 9), p = q + r.int(2, 8); return n(`${x} has ${p} ${t}. ${y} has ${q}. How many more has ${x}?`, `${p}-${q}`, `How many must ${y} add to have ${p}?`, [`${q} + ___ = ${p}.`, `${p} − ${q} = ${p - q}. ${x} has ${p - q} more.`]); },
  fewer: (r) => { const [x, y] = two(r), t = r.pick(THINGS), q = r.int(3, 9), p = q + r.int(2, 8); return n(`${x} has ${p} ${t}. ${y} has ${q}. How many fewer has ${y}?`, `${p}-${q}`, "Find the gap between the two numbers.", [`${p} − ${q} = ${p - q}.`, `${y} has ${p - q} fewer.`]); },
  apart: (r) => { const s = r.int(10, 18), a = r.int(3, s - 3); return n(`There are ${s} fruits. ${a} are apples and the rest are pears. How many pears?`, `${s}-${a}`, "Take the apples away from the total.", [`${s} − ${a} = ${s - a}.`, `There are ${s - a} pears.`]); },
};
const t17 = {
  2: [
    (r) => { const a = r.int(2, 8), b = r.int(2, 8), ok = r.next() < 0.5; const c = ok ? a + b : a + b + r.pick([-1, 1, 2]); return tf(`True or false? ${a} + ${b} = ${c}`, ok, "Work out the left side first.", [`${a} + ${b} = ${a + b}.`, ok ? `${c} is the same, so it is true.` : `${c} is not ${a + b}, so it is false.`]); },
    (r) => { const a = r.int(2, 8), b = r.int(2, 8), c = r.int(2, 8), ok = r.next() < 0.5; const d = ok ? a + b - c : a + b - c + r.pick([-1, 1]); if (d < 0 || (ok && d < 1)) return null; return tf(`True or false? ${a} + ${b} = ${c} + ${d}`, ok, "Work out both sides.", [`${a} + ${b} = ${a + b}.`, `${c} + ${d} = ${c + d}.`, ok ? "Both sides are the same, so it is true." : "The sides are not the same, so it is false."]); },
    (r) => { const a = r.int(3, 9), s = a + r.int(2, 9); return n(`___ + ${a} = ${s}`, `${s}-${a}`, "What goes with the number to make the total?", [`${s} − ${a} = ${s - a}.`, `The missing number is ${s - a}.`]); },
    (r) => { const a = r.int(3, 9), s = a + r.int(2, 9); return n(`${a} + ___ = ${s}`, `${s}-${a}`, "Take the part from the total.", [`${s} − ${a} = ${s - a}.`, `The missing number is ${s - a}.`]); },
    (r) => { const s = r.int(10, 19), a = r.int(3, s - 3); return n(`${s} − ___ = ${a}`, `${s}-${a}`, "Which number is taken away?", [`${s} − ${a} = ${s - a}.`, `The missing number is ${s - a}.`]); },
    (r) => { const a = r.int(3, 9), b = r.int(3, 9); return n(`___ − ${a} = ${b}`, `${a}+${b}`, "Put the number back.", [`${b} + ${a} = ${a + b}.`, `The missing number is ${a + b}.`]); },
    (r) => { const a = r.int(3, 9), s = a + r.int(2, 9); return n(`${s} = ___ + ${a}`, `${s}-${a}`, "The total is on the left this time.", [`${s} − ${a} = ${s - a}.`, `The missing number is ${s - a}.`]); },
    (r) => { const a = r.int(3, 9), s = a + r.int(2, 9); return n(`${s} = ${a} + ___`, `${s}-${a}`, "Same as the others, written backwards.", [`${s} − ${a} = ${s - a}.`, `The missing number is ${s - a}.`]); },
    (r) => { const a = r.int(3, 8), b = r.int(2, 6), c = r.int(2, 7); const x = a + b - c; if (x < 1) return null; return ch4(r, `Which number makes ${a} + ${b} = ___ + ${c} true?`, `${x}`, [`${x + 1}`, `${a + b}`, `${x - 1 < 0 ? x + 2 : x - 1}`], "Work out the left side. Then find what goes with the number.", [`${a} + ${b} = ${a + b}.`, `${x} + ${c} = ${a + b}, so the number is ${x}.`]); },
    stories.start, stories.takeFrom, stories.compare, stories.apart,
  ],
  3: [
    (r) => { const a = r.int(12, 18), b = r.int(2, 6), c = r.int(12, 18), ok = r.next() < 0.5; const d = ok ? c - (a - b) : c - (a - b) + 1; if (d < 1) return null; return tf(`True or false? ${a} − ${b} = ${c} − ${d}`, ok, "Work out both sides.", [`${a} − ${b} = ${a - b}.`, `${c} − ${d} = ${c - d}.`, ok ? "Both sides match, so it is true." : "They are different, so it is false."]); },
    (r) => { const a = r.int(5, 9), b = r.int(5, 9), c = r.int(2, 6); return n(`${a} + ${b} = ___ + ${c}`, `${a + b - c}`, "Work out the left side first.", [`${a} + ${b} = ${a + b}.`, `${a + b} − ${c} = ${a + b - c}.`]); },
    (r) => { const a = r.int(5, 9), b = r.int(5, 9), c = r.int(2, 8); if (a + b - c < 1) return null; return n(`${a} + ${b} = ${c} + ___`, `${a + b - c}`, "Both sides must be the same.", [`${a} + ${b} = ${a + b}.`, `${a + b} − ${c} = ${a + b - c}.`]); },
    (r) => { const c = r.int(2, 6), d = r.int(2, 6), a = c + d + r.int(2, 7); return n(`${a} − ___ = ${c} + ${d}`, `${a - c - d}`, "Work out the right side first.", [`${c} + ${d} = ${c + d}.`, `${a} − ${c + d} = ${a - c - d}.`]); },
    stories.takeStart, stories.change,
    (r) => { const [x, y] = two(r), t = r.pick(THINGS), q = r.int(4, 8), d = r.int(2, 5); return n(`${x} has ${q} ${t}. ${y} has ${d} more than ${x}. How many has ${y}?`, `${q}+${d}`, `${y} has ${d} more, so add.`, [`${q} + ${d} = ${q + d}.`, `${y} has ${q + d}.`]); },
    (r) => { const [x, y] = two(r), t = r.pick(THINGS), q = r.int(8, 14), d = r.int(2, 5); return n(`${x} has ${q} ${t}. ${y} has ${d} fewer than ${x}. How many has ${y}?`, `${q}-${d}`, `${y} has fewer, so take away.`, [`${q} − ${d} = ${q - d}.`, `${y} has ${q - d}.`]); },
    (r) => { const nm = pickName(r), s = r.int(9, 15), a = r.int(3, 7); return n(`${nm} says ${s} − ___ = ${a}, so the number is ${s + a}. What is the right number?`, `${s}-${a}`, "Is 'take away' working with a larger number?", [`${s} − ${a} = ${s - a}.`, `The right number is ${s - a}.`]); },
    (r) => { const a = r.int(2, 8), b = r.int(2, 8), c = r.int(2, 8), ok = r.next() < 0.5; const v = ok ? b + c : b + c + 1; return tf(`True or false? ${v} = ${b} + ${c}`, ok, "Work out the sum on the right.", [`${b} + ${c} = ${b + c}.`, ok ? `It matches ${v}, so it is true.` : `${v} is not ${b + c}, so it is false.`]); },
    (r) => { const a = r.int(5, 9), b = r.int(3, 6); if (a === b) return null; const eqs = [`${a} + ${b} = ${a + b}`, `${a + b} − ${b} = ${a}`, `${a + b} = ${a} + ${b}`]; const bad = `${a + b} − ${a} = ${a}`; return ch4(r, "Which equation is false?", bad, eqs, "Check each one.", [`${a + b} − ${a} = ${b}, not ${a}.`, "That equation is false."]); },
    (r) => { const x = r.int(3, 9), a = r.int(2, 8), y = r.int(12, 18); if (y - x < 1) return null; return n(`One number makes both true: ___ + ${a} = ${x + a} and ${y} − ___ = ${y - x}. What is it?`, `${x}`, "Solve one of them first, then check the other.", [`${x + a} − ${a} = ${x}.`, `Check: ${y} − ${x} = ${y - x}. The number is ${x}.`]); },
  ],
  4: [
    (r) => { const nm = pickName(r), a = r.int(5, 9), s = a + r.int(3, 8); return n(`${nm} says ___ + ${a} = ${s} is ${s + a}, because ${s} + ${a} = ${s + a}. What is the right number?`, `${s}-${a}`, "To find the start you take away.", [`${s} − ${a} = ${s - a}.`, `The right number is ${s - a}.`]); },
    (r) => { const [x] = two(r), a = r.int(8, 12), s = a + r.int(3, 7); return n(`${x} has ${a} cards. Ana gives ${x} some more. ${x} now has ${s}. How many did Ana give?`, `${s}-${a}`, `${a} + ___ = ${s}`, [`${a} + ___ = ${s}.`, `${s} − ${a} = ${s - a}.`]); },
    (r) => { const a = r.int(2, 7), b = r.int(3, 8), c = r.int(2, 6); return n(`${a} + ___ = ${b} + ${c}`, `${b + c - a}`, "Work out the right side first.", [`${b} + ${c} = ${b + c}.`, `${b + c} − ${a} = ${b + c - a}.`]); },
    (r) => { const a = r.int(21, 45), b = r.int(12, 30); return n(`___ + ${b} = ${a + b}`, `${a}`, "Take the 10s and 1s away.", [`${a + b} − ${b} = ${a}.`]); },
    (r) => { const k = r.int(3, 9), m = r.pick([2, 5, 10]); return n(`___ × ${m} = ${k * m}`, `${k}`, `How many ${m}s make ${k * m}?`, [`${k} × ${m} = ${k * m}.`, `The missing number is ${k}.`]); },
    (r) => { const a = r.int(4, 8), b = r.int(3, 6), s = r.int(14, 20); const c = s - a - b; return n(`There are ${s} children in a club. ${a} are girls. ${b} are boys who wear red. The rest are boys who wear blue. How many boys wear blue?`, `${s}-${a}-${b}`, "Take away each group from the total.", [`${s} − ${a} = ${s - a}.`, `${s - a} − ${b} = ${c}.`]); },
    (r) => { const a = r.int(4, 9), b = r.int(3, 8); return n(`${a}, ${b} and ${a + b} are in one fact family. ${a} + ___ = ${a + b}. What is the missing number?`, `${b}`, "Which number goes with the first to make the total?", [`${a + b} − ${a} = ${b}.`, `The missing number is ${b}.`]); },
    (r) => { const [x, y] = two(r), s = r.int(12, 18), a = r.int(4, 7); const t = r.pick(THINGS); return n(`${x} and ${y} have ${s} ${t} in all. ${x} has ${a}. How many has ${y}?`, `${s}-${a}`, `${a} + ___ = ${s}`, [`${s} − ${a} = ${s - a}.`, `${y} has ${s - a}.`]); },
    (r) => { const a = r.int(3, 7), b = r.int(3, 7), c = r.int(2, 6); const x = a + b - c; if (x < 1) return null; return ch4(r, `Which equation is true?`, `${a} + ${b} = ${c} + ${x}`, [`${a} + ${b} = ${c} + ${x + 1}`, `${a} + ${b} = ${c} + ${x + 2}`, `${a} + ${b} = ${c} + ${x - 1}`], "Work out both sides of each.", [`${a} + ${b} = ${a + b}.`, `${c} + ${x} = ${a + b}. They match.`]); },
    (r) => { const [x] = two(r), a = r.int(3, 8), s = a + r.int(3, 8); return ch4(r, `Which story matches ___ + ${a} = ${s}?`, `${x} had some stickers. ${x} got ${a} more. Now ${x} has ${s}.`, [`${x} had ${s} stickers. ${x} got ${a} more. How many now?`, `${x} had some stickers. ${x} gave away ${a}. Now ${x} has ${s}.`, `${x} had ${a} stickers. ${x} got ${s} more. How many now?`], "The missing number is how many there were at the start.", [`The start is not known, then ${a} more are added.`, "That is the story that matches."]); },
    (r) => { const a = r.int(5, 9), b = r.int(5, 9); const c = a + b - r.int(2, 4); const ok = a + b; return ch4(r, `Which number makes ${a} + ${b} = ___ + ${c} true?`, `${ok - c}`, [`${ok - c + 1}`, `${ok}`, `${ok - c - 1 < 1 ? ok - c + 2 : ok - c - 1}`], "Work out the left side first.", [`${a} + ${b} = ${ok}.`, `${ok - c} + ${c} = ${ok}.`]); },
    (r) => { const s = r.int(11, 18), a = r.int(3, s - 4); return ch4(r, `Which is the same as ${s} − ___ = ${a}?`, `${a} + ___ = ${s}`, [`___ + ${a} = ${s + a}`, `${s} + ${a} = ___`, `___ − ${s} = ${a}`], "Think about the fact family.", [`If ${s} − ___ = ${a}, then ${a} and the missing number make ${s}.`, `So ${a} + ___ = ${s}.`]); },
  ],
};

export default { t15, t16, t17 };
