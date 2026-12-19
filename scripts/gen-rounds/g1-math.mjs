// Round 2 (core) and Round 3 (challenge) practice for g1-math, 20 questions each, answers computed.
//   node scripts/gen-rounds/g1-math.mjs   then   npm run verify:school -- g1-math
import { NAMES, choice, num, word, words, writeRounds } from "./lib.mjs";

const THINGS = ["marbles", "stickers", "apples", "shells", "pencils", "balloons", "coins", "cards", "stones", "flowers"];
const sgn = (a, b) => (a < b ? "<" : a > b ? ">" : "=");

// ---- t01 Tens and ones
const t01 = {
  2: (r) => {
    const n = r.int(11, 99);
    const [t, o] = [Math.floor(n / 10), n % 10];
    switch (r.int(0, 6)) {
      case 0: return num(`How many tens are in ${n}?`, t, `${n} // 10`, "Look at the left digit.", [`${n} has the digit ${t} in the tens place.`, `So there are ${t} tens.`]);
      case 1: return o ? num(`How many ones are in ${n}?`, o, `${n} % 10`, "Look at the right digit.", [`The digit in the ones place of ${n} is ${o}.`, `So there are ${o} ones.`]) : null;
      case 2: return num(`${t} ${t === 1 ? "ten" : "tens"} and ${o} ${o === 1 ? "one" : "ones"} make ___.`, n, `${t} * 10 + ${o}`, "A ten is worth 10. Count the tens first.", [`${t} tens = ${t * 10}.`, `${t * 10} + ${o} = ${n}.`]);
      case 3: return o ? num(`${n} = ${t * 10} + ___`, o, `${n} - ${t * 10}`, "Split the number into tens and ones.", [`${n} is ${t * 10} and some ones.`, `${n} − ${t * 10} = ${o}.`]) : null;
      case 4: return o ? num(`${n} = ___ + ${o}`, t * 10, `${n} - ${o}`, "Take away the ones to find the tens part.", [`${n} − ${o} = ${t * 10}.`, `So ${n} = ${t * 10} + ${o}.`]) : null;
      case 5: return choice(r, `Which number is "${words(n)}"?`, n, [Number(`${o}${t}`) === n ? n + 1 : Number(`${o}${t}`), n + 10, n - 1 > 10 ? n - 1 : n + 2], "Say the tens word first.", [`The tens word tells you the tens digit: ${t}.`, `"${words(n)}" is ${n}.`]);
      default: return choice(r, `What is the value of the digit ${t} in ${n}?`, t * 10, [t, t * 100, n], "Think about which place the digit is in.", [`The digit ${t} is in the tens place.`, `${t} tens = ${t * 10}.`], { check: `${t} * 10`, value: String(t * 10) });
    }
  },
  3: (r) => {
    const n = r.int(12, 89);
    const [t, o] = [Math.floor(n / 10), n % 10];
    switch (r.int(0, 6)) {
      case 0: return num(`What is 10 more than ${n}?`, n + 10, `${n} + 10`, "Adding 10 changes the tens digit.", [`10 more means one more ten.`, `${n} + 10 = ${n + 10}.`]);
      case 1: return num(`What is 10 less than ${n}?`, n - 10, `${n} - 10`, "Taking away 10 changes the tens digit.", [`10 less means one ten fewer.`, `${n} − 10 = ${n - 10}.`]);
      case 2: return num(`What is 1 more than ${n}?`, n + 1, `${n} + 1`, "Count on one.", [`${n} + 1 = ${n + 1}.`]);
      case 3: return num(`What is 1 less than ${n}?`, n - 1, `${n} - 1`, "Count back one.", [`${n} − 1 = ${n - 1}.`]);
      case 4: { const a = r.int(1, 9), b = r.int(1, 9); return a === b ? null : num(`Make the biggest 2-digit number with the digits ${a} and ${b}. What is it?`, Math.max(a, b) * 10 + Math.min(a, b), `${Math.max(a, b)} * 10 + ${Math.min(a, b)}`, "The biggest digit goes in the tens place.", [`Put the bigger digit, ${Math.max(a, b)}, in the tens place.`, `The number is ${Math.max(a, b) * 10 + Math.min(a, b)}.`]); }
      case 5: { const a = r.int(1, 9), b = r.int(1, 9); return a === b ? null : num(`Make the smallest 2-digit number with the digits ${a} and ${b}. What is it?`, Math.min(a, b) * 10 + Math.max(a, b), `${Math.min(a, b)} * 10 + ${Math.max(a, b)}`, "The smaller digit goes in the tens place.", [`Put the smaller digit, ${Math.min(a, b)}, in the tens place.`, `The number is ${Math.min(a, b) * 10 + Math.max(a, b)}.`]); }
      default: return o ? num(`I am a number. I have ${t} tens and ${o} ones. What number am I?`, n, `${t} * 10 + ${o}`, "Tens are worth 10 each.", [`${t} tens = ${t * 10}.`, `${t * 10} + ${o} = ${n}.`]) : null;
    }
  },
};

// ---- t02 Compare, order and count in steps
const t02 = {
  2: (r) => {
    const step = r.pick([2, 5, 10]);
    const start = step === 10 ? r.int(1, 40) : step * r.int(0, 6);
    const seq = [0, 1, 2].map((k) => start + k * step);
    switch (r.int(0, 4)) {
      case 0: return num(`Count in ${step}s: ${seq.join(", ")}, ___`, seq[2] + step, `${seq[2]} + ${step}`, `Each number is ${step} more than the one before.`, [`${seq[2]} + ${step} = ${seq[2] + step}.`]);
      case 1: { const a = r.int(10, 90), b = r.int(10, 90); return a === b ? null : choice(r, `Which sign makes this true? ${a} ___ ${b}`, sgn(a, b), [">", "<", "="], "Compare the tens first.", [`Compare ${a} and ${b}.`, `${a} ${sgn(a, b)} ${b}.`]); }
      case 2: { const a = r.int(10, 95), b = r.int(10, 95), c = r.int(10, 95); return new Set([a, b, c]).size < 3 ? null : num(`Which is the biggest number: ${a}, ${b} or ${c}?`, Math.max(a, b, c), `max(${a}, ${b}, ${c})`, "Look at the tens first.", [`Compare the tens, then the ones.`, `The biggest is ${Math.max(a, b, c)}.`]); }
      case 3: { const a = r.int(10, 95), b = r.int(10, 95), c = r.int(10, 95); return new Set([a, b, c]).size < 3 ? null : num(`Which is the smallest number: ${a}, ${b} or ${c}?`, Math.min(a, b, c), `min(${a}, ${b}, ${c})`, "Look at the tens first.", [`Compare the tens, then the ones.`, `The smallest is ${Math.min(a, b, c)}.`]); }
      default: { const t = r.int(1, 9), o = r.int(0, 9), m = r.int(10, 99); const n = t * 10 + o; return n === m ? null : choice(r, `Which sign makes this true? ${t} tens and ${o} ones ___ ${m}`, sgn(n, m), [">", "<", "="], "First write the tens and ones as one number.", [`${t} tens and ${o} ones = ${n}.`, `${n} ${sgn(n, m)} ${m}.`]); }
    }
  },
  3: (r) => {
    const step = r.pick([2, 3, 5, 10]);
    const start = step * r.int(2, 8);
    switch (r.int(0, 4)) {
      case 0: { const seq = [0, 1, 2].map((k) => start - k * step); return seq[2] < 0 ? null : num(`Count back in ${step}s: ${seq.join(", ")}, ___`, seq[2] - step, `${seq[2]} - ${step}`, `Each number is ${step} less than the one before.`, [`${seq[2]} − ${step} = ${seq[2] - step}.`]); }
      case 1: { const seq = [0, 1, 2, 3, 4].map((k) => start + k * step); const hole = r.int(1, 3); const shown = seq.map((x, i) => (i === hole ? "___" : x)).join(", "); return num(`Find the missing number: ${shown}`, seq[hole], `${seq[hole - 1]} + ${step}`, `Find the jump between neighbours: it is ${step}.`, [`The numbers go up in ${step}s.`, `${seq[hole - 1]} + ${step} = ${seq[hole]}.`]); }
      case 2: { const a = r.int(10, 90); return num(`Which number is between ${a} and ${a + 2}?`, a + 1, `${a} + 1`, "Count on one from the smaller number.", [`${a}, ${a + 1}, ${a + 2}.`, `${a + 1} is in the middle.`]); }
      case 3: { const a = r.int(10, 95), b = r.int(10, 95), c = r.int(10, 95); return new Set([a, b, c]).size < 3 ? null : num(`Put ${a}, ${b} and ${c} in order, smallest first. Which number is in the middle?`, [a, b, c].sort((x, y) => x - y)[1], `sorted([${a}, ${b}, ${c}])[1]`, "Find the smallest and the biggest. The other one is in the middle.", [`In order: ${[a, b, c].sort((x, y) => x - y).join(", ")}.`, `The middle number is ${[a, b, c].sort((x, y) => x - y)[1]}.`]); }
      default: { const k = r.int(3, 9); return num(`How many 2s make ${k * 2}? Count in 2s.`, k, `${k * 2} // 2`, "Count in 2s and keep track on your fingers.", [`Count in 2s up to ${k * 2}.`, `You say ${k} numbers.`]); }
    }
  },
};

// ---- t03 Number facts
const t03 = {
  2: (r) => {
    switch (r.int(0, 5)) {
      case 0: { const a = r.int(1, 9); return num(`${a} + ___ = 10`, 10 - a, `10 - ${a}`, "Which number joins with it to make 10?", [`10 − ${a} = ${10 - a}.`]); }
      case 1: { const a = r.int(11, 19); return num(`${a} + ___ = 20`, 20 - a, `20 - ${a}`, "Count up to 20.", [`20 − ${a} = ${20 - a}.`]); }
      case 2: { const a = r.int(1, 9) * 10; return num(`${a} + ___ = 100`, 100 - a, `100 - ${a}`, "Use a number bond to 10 with tens.", [`${a / 10} tens + ${10 - a / 10} tens = 10 tens = 100.`, `So ___ = ${100 - a}.`]); }
      case 3: { const a = r.int(1, 9); return num(`10 − ${a} = ___`, 10 - a, `10 - ${a}`, "Think of the number bond to 10.", [`${a} + ${10 - a} = 10.`, `So 10 − ${a} = ${10 - a}.`]); }
      case 4: { const a = r.int(2, 9); return num(`Double ${a} is ___.`, a * 2, `${a} * 2`, "Doubling means adding the number to itself.", [`${a} + ${a} = ${a * 2}.`]); }
      default: { const a = r.int(2, 9), b = r.int(2, 9); return num(`${a} + ${b} = ${a + b}, so ${b} + ${a} = ___`, a + b, `${b} + ${a}`, "You can add in any order.", [`The order does not change the total.`, `${b} + ${a} = ${a + b}.`]); }
    }
  },
  3: (r) => {
    switch (r.int(0, 5)) {
      case 0: { const a = r.int(1, 9), b = r.int(1, 9); return num(`${a} + ${b} = ${a + b}, so ${a * 10} + ${b * 10} = ___`, (a + b) * 10, `${a * 10} + ${b * 10}`, "Think of tens instead of ones.", [`${a} tens + ${b} tens = ${a + b} tens.`, `${a + b} tens = ${(a + b) * 10}.`]); }
      case 1: { const a = r.int(2, 9), b = r.int(2, 9); return num(`${a + b} − ${a} = ___`, b, `${a + b} - ${a}`, `Use the fact ${a} + ${b} = ${a + b}.`, [`${a} + ${b} = ${a + b}, so ${a + b} − ${a} = ${b}.`]); }
      case 2: { const a = r.int(11, 19); return num(`___ − ${a} = ${20 - a}`, 20, `${20 - a} + ${a}`, "Add the two numbers you can see.", [`${a} + ${20 - a} = 20.`, `So the missing number is 20.`]); }
      case 3: { const a = r.int(6, 9), b = r.int(6, 9); return num(`${a} + ${b} = ___`, a + b, `${a} + ${b}`, `Make 10 first: take some from ${b} to join ${a} up to 10.`, [`${a} + ${10 - a} = 10.`, `${b} − ${10 - a} = ${b - 10 + a}.`, `10 + ${b - 10 + a} = ${a + b}.`]); }
      case 4: { const a = r.int(1, 9) * 10, b = r.int(1, 9) * 10; return a + b > 100 ? null : num(`${a} + ${b} = ___`, a + b, `${a} + ${b}`, "Add the tens.", [`${a / 10} tens + ${b / 10} tens = ${(a + b) / 10} tens.`, `${(a + b) / 10} tens = ${a + b}.`]); }
      default: { const a = r.int(2, 9), b = r.int(2, 9), c = a + b; return num(`The fact family of ${a}, ${b} and ${c}: ${a} + ${b} = ${c}, ${b} + ${a} = ${c}, ${c} − ${a} = ___`, b, `${c} - ${a}`, "Take one part away from the whole.", [`${c} − ${a} = ${b}.`]); }
    }
  },
};

// ---- t04 Add and subtract 2-digit numbers
const t04 = {
  2: (r) => {
    switch (r.int(0, 5)) {
      case 0: { const n = r.int(11, 80), o = r.int(1, 9 - (n % 10)); return o < 1 ? null : num(`${n} + ${o} = ___`, n + o, `${n} + ${o}`, "Add the ones. The tens do not change.", [`${n % 10} + ${o} = ${(n % 10) + o}.`, `${n} + ${o} = ${n + o}.`]); }
      case 1: { const n = r.int(11, 60), t = r.int(1, 3) * 10; return num(`${n} + ${t} = ___`, n + t, `${n} + ${t}`, "Add the tens. The ones stay the same.", [`${t / 10} more tens.`, `${n} + ${t} = ${n + t}.`]); }
      case 2: { const n = r.int(30, 99), t = r.int(1, 3) * 10; return n - t < 1 ? null : num(`${n} − ${t} = ___`, n - t, `${n} - ${t}`, "Take away tens. The ones stay the same.", [`${t / 10} fewer tens.`, `${n} − ${t} = ${n - t}.`]); }
      case 3: { const n = r.int(21, 99), o = r.int(1, n % 10 || 1); return n % 10 === 0 || o > n % 10 ? null : num(`${n} − ${o} = ___`, n - o, `${n} - ${o}`, "Take away the ones. The tens do not change.", [`${n % 10} − ${o} = ${(n % 10) - o}.`, `${n} − ${o} = ${n - o}.`]); }
      case 4: { const a = r.int(11, 45), b = r.int(11, 44); return (a % 10) + (b % 10) > 9 ? null : num(`${a} + ${b} = ___`, a + b, `${a} + ${b}`, "Add the tens, then add the ones.", [`Tens: ${a - (a % 10)} + ${b - (b % 10)} = ${a - (a % 10) + b - (b % 10)}.`, `Ones: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}.`, `${a - (a % 10) + b - (b % 10)} + ${(a % 10) + (b % 10)} = ${a + b}.`]); }
      default: { const a = r.int(1, 9), b = r.int(1, 9), c = r.int(1, 9); return num(`${a} + ${b} + ${c} = ___`, a + b + c, `${a} + ${b} + ${c}`, "Look for two numbers that make 10, or add in order.", [`${a} + ${b} = ${a + b}.`, `${a + b} + ${c} = ${a + b + c}.`]); }
    }
  },
  3: (r) => {
    switch (r.int(0, 5)) {
      case 0: { const a = r.int(12, 59), b = r.int(12, 39); return (a % 10) + (b % 10) < 10 || a + b > 99 ? null : num(`${a} + ${b} = ___`, a + b, `${a} + ${b}`, "The ones make more than 10, so you need to exchange.", [`Tens: ${a - (a % 10)} + ${b - (b % 10)} = ${a - (a % 10) + b - (b % 10)}.`, `Ones: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}.`, `${a - (a % 10) + b - (b % 10)} + ${(a % 10) + (b % 10)} = ${a + b}.`]); }
      case 1: { const a = r.int(41, 99), b = r.int(12, 38); return a - b < 1 || (a % 10) >= (b % 10) ? null : num(`${a} − ${b} = ___`, a - b, `${a} - ${b}`, "There are not enough ones, so exchange a ten.", [`Take away the tens first: ${a} − ${b - (b % 10)} = ${a - (b - (b % 10))}.`, `Then take away the ones: ${a - (b - (b % 10))} − ${b % 10} = ${a - b}.`]); }
      case 2: { const a = r.int(21, 60), b = r.int(21, 39); return a + b > 99 ? null : num(`${a} + ${b} = ___`, a + b, `${a} + ${b}`, "Add the tens, then the ones.", [`${a} + ${b - (b % 10)} = ${a + b - (b % 10)}.`, `${a + b - (b % 10)} + ${b % 10} = ${a + b}.`]); }
      case 3: { const a = r.int(50, 99), b = r.int(11, 49); return a - b < 1 ? null : num(`${a} − ${b} = ___`, a - b, `${a} - ${b}`, "Count back in tens, then in ones.", [`${a} − ${b - (b % 10)} = ${a - (b - (b % 10))}.`, `${a - (b - (b % 10))} − ${b % 10} = ${a - b}.`]); }
      case 4: { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9), d = r.int(2, 9); return num(`${a} + ${b} + ${c} + ${d} = ___`, a + b + c + d, `${a} + ${b} + ${c} + ${d}`, "Add two numbers at a time.", [`${a} + ${b} = ${a + b}.`, `${a + b} + ${c} = ${a + b + c}.`, `${a + b + c} + ${d} = ${a + b + c + d}.`]); }
      default: { const a = r.int(10, 60), b = r.int(10, 39); return num(`${a} + ___ = ${a + b}`, b, `${a + b} - ${a}`, "Use the opposite: take away.", [`${a + b} − ${a} = ${b}.`, `Check: ${a} + ${b} = ${a + b}.`]); }
    }
  },
};

// ---- t05 Story problems and missing numbers
const story = (r, lvl) => {
  const [n1, n2] = r.shuffle(NAMES);
  const th = r.pick(THINGS);
  switch (r.int(0, lvl === 2 ? 4 : 6)) {
    case 0: { const a = r.int(10, 40), b = r.int(3, 20); return num(`${n1} has ${a} ${th}. ${n2} gives ${n1} ${b} more. How many ${th} does ${n1} have now?`, a + b, `${a} + ${b}`, "Does the number get bigger or smaller?", [`More ${th} means add.`, `${a} + ${b} = ${a + b}.`]); }
    case 1: { const a = r.int(20, 60), b = r.int(3, 19); return num(`${n1} has ${a} ${th}. ${n1} gives ${b} to ${n2}. How many are left?`, a - b, `${a} - ${b}`, "Giving some away makes the number smaller.", [`Give away means take away.`, `${a} − ${b} = ${a - b}.`]); }
    case 2: { const a = r.int(10, 40), b = r.int(10, 40); return num(`${n1} has ${a} ${th} and ${n2} has ${b} ${th}. How many are there altogether?`, a + b, `${a} + ${b}`, "Altogether means put them together.", [`${a} + ${b} = ${a + b}.`]); }
    case 3: { const a = r.int(20, 60), b = r.int(5, 19); return num(`${n1} has ${a} ${th}. ${n2} has ${b} ${th}. How many more does ${n1} have?`, a - b, `${a} - ${b}`, "Find the difference between the two numbers.", [`How many more means subtract.`, `${a} − ${b} = ${a - b}.`]); }
    case 4: { const a = r.int(3, 30), b = r.int(a + 3, a + 30); return num(`Find the missing number: ___ + ${a} = ${b}`, b - a, `${b} - ${a}`, "Use the opposite: take away.", [`${b} − ${a} = ${b - a}.`, `Check: ${b - a} + ${a} = ${b}.`]); }
    case 5: { const a = r.int(20, 50), b = r.int(3, 15), c = r.int(2, 12); return num(`${n1} has ${a} ${th}. ${n1} gets ${b} more and then gives away ${c}. How many does ${n1} have now?`, a + b - c, `${a} + ${b} - ${c}`, "Do it in two steps.", [`${a} + ${b} = ${a + b}.`, `${a + b} − ${c} = ${a + b - c}.`]); }
    default: { const a = r.int(20, 60), b = r.int(5, 18), c = r.int(5, 18); return num(`${n1} had some ${th}. ${n1} gave ${b} away and now has ${a}. How many did ${n1} have to start with?`, a + b, `${a} + ${b}`, "Go back to the start by doing the opposite.", [`Gave away means take away, so go back with add.`, `${a} + ${b} = ${a + b}.`]); }
  }
};
const t05 = { 2: (r) => story(r, 2), 3: (r) => story(r, 3) };

// ---- t06 The 2, 5 and 10 times tables
const t06 = {
  2: (r) => {
    const t = r.pick([2, 5, 10]), k = r.int(1, 10);
    switch (r.int(0, 5)) {
      case 0: return num(`${t} × ${k} = ___`, t * k, `${t} * ${k}`, `Count in ${t}s ${k} times.`, [`${k} jumps of ${t}.`, `${t} × ${k} = ${t * k}.`]);
      case 1: return num(`${k} × ${t} = ___`, t * k, `${k} * ${t}`, "You can swap the numbers.", [`${k} × ${t} = ${t} × ${k}.`, `The answer is ${t * k}.`]);
      case 2: return num(`There are ${k} bags with ${t} sweets in each bag. How many sweets in all?`, t * k, `${k} * ${t}`, "Equal groups means times.", [`${k} groups of ${t}.`, `${k} × ${t} = ${t * k}.`]);
      case 3: { const rows = r.int(2, 6), cols = r.pick([2, 5]); return num(`An array has ${rows} rows with ${cols} dots in each row. How many dots?`, rows * cols, `${rows} * ${cols}`, "Count the dots in one row, then count the rows.", [`${rows} × ${cols} = ${rows * cols}.`]); }
      case 4: { const n = r.int(1, 49); return word(`Is ${n} an odd number or an even number? Write odd or even.`, [n % 2 ? "odd" : "even"], "Even numbers end in 0, 2, 4, 6 or 8.", [`The last digit of ${n} is ${n % 10}.`, `${n} is ${n % 2 ? "odd" : "even"}.`]); }
      default: return num(`Count in ${t}s: ${t}, ${t * 2}, ${t * 3}, ___`, t * 4, `${t} * 4`, `Each number is ${t} more.`, [`${t * 3} + ${t} = ${t * 4}.`]);
    }
  },
  3: (r) => {
    const t = r.pick([2, 5, 10]), k = r.int(2, 10);
    switch (r.int(0, 5)) {
      case 0: return num(`${t} × ___ = ${t * k}`, k, `${t * k} // ${t}`, `How many ${t}s make ${t * k}?`, [`Count in ${t}s until you reach ${t * k}.`, `It takes ${k} jumps.`]);
      case 1: return num(`___ × ${t} = ${t * k}`, k, `${t * k} // ${t}`, "Think of the times table backwards.", [`${t * k} ÷ ${t} = ${k}.`]);
      case 2: return num(`${t} × ${k} = ${k} × ___`, t, `${t}`, "Swapping the numbers gives the same answer.", [`${t} × ${k} = ${k} × ${t}.`]);
      case 3: { const n = r.int(1, 10); return num(`What is double ${n * t}?`, n * t * 2, `${n * t} * 2`, "Doubling means × 2.", [`${n * t} × 2 = ${n * t * 2}.`]); }
      case 4: { const [n1] = r.shuffle(NAMES); return num(`${n1} buys ${k} pens. Each pen costs ฿${t}. How many baht does ${n1} pay?`, t * k, `${k} * ${t}`, "Equal groups: pens times price.", [`${k} × ${t} = ${t * k}.`, `So ${n1} pays ฿${t * k}.`]); }
      default: return num(`${t} × ${k} + ${t} = ___`, t * (k + 1), `${t} * ${k} + ${t}`, `One more group of ${t}.`, [`${t} × ${k} = ${t * k}.`, `${t * k} + ${t} = ${t * (k + 1)}.`]);
    }
  },
};

// ---- t07 Sharing and grouping
const t07 = {
  2: (r) => {
    const d = r.pick([2, 5, 10]), k = r.int(1, 10);
    const [n1] = r.shuffle(NAMES);
    switch (r.int(0, 4)) {
      case 0: return num(`${d * k} ÷ ${d} = ___`, k, `${d * k} // ${d}`, `Think: ${d} times what makes ${d * k}?`, [`${d} × ${k} = ${d * k}.`, `So ${d * k} ÷ ${d} = ${k}.`]);
      case 1: return num(`${n1} shares ${d * k} grapes equally between ${d} plates. How many grapes on each plate?`, k, `${d * k} // ${d}`, "Sharing equally means divide.", [`${d * k} ÷ ${d} = ${k}.`]);
      case 2: return num(`${n1} puts ${d * k} eggs into boxes of ${d}. How many boxes does ${n1} fill?`, k, `${d * k} // ${d}`, "How many groups of the same size?", [`${d * k} ÷ ${d} = ${k}.`]);
      case 3: return num(`How many ${d}s are there in ${d * k}?`, k, `${d * k} // ${d}`, `Count in ${d}s up to ${d * k}.`, [`${d * k} ÷ ${d} = ${k}.`]);
      default: return num(`Use a times fact: ${d} × ${k} = ${d * k}. So ${d * k} ÷ ${k} = ___`, d, `${d * k} // ${k}`, "Division undoes multiplication.", [`${d} × ${k} = ${d * k}.`, `So ${d * k} ÷ ${k} = ${d}.`]);
    }
  },
  3: (r) => {
    const d = r.pick([2, 5, 10]), k = r.int(2, 10);
    switch (r.int(0, 4)) {
      case 0: return num(`${d * k} ÷ ___ = ${k}`, d, `${d * k} // ${k}`, "Which number goes in the box?", [`${k} × ${d} = ${d * k}.`, `So the missing number is ${d}.`]);
      case 1: return num(`___ ÷ ${d} = ${k}`, d * k, `${d} * ${k}`, "Use multiplication to go backwards.", [`${k} × ${d} = ${d * k}.`]);
      case 2: return num(`Half of ${2 * k} is ___.`, k, `${2 * k} // 2`, "Half means share between 2.", [`${2 * k} ÷ 2 = ${k}.`]);
      case 3: { const [n1] = r.shuffle(NAMES); return num(`${n1} has ${d * k} stickers and gives the same number to each of ${d} friends. How many does each friend get?`, k, `${d * k} // ${d}`, "Share equally.", [`${d * k} ÷ ${d} = ${k}.`]); }
      default: return choice(r, `Which is the same as ${d * k} ÷ ${d}?`, `${k}`, [`${d * k * d}`, `${d * k + d}`, `${d * k - d}`].map(String), "Division is the opposite of multiplication.", [`${d * k} ÷ ${d} = ${k}.`]);
    }
  },
};

// ---- t08 Halves, thirds, quarters
const fr = (a, b) => `[[${a}/${b}]]`;
const t08 = {
  2: (r) => {
    switch (r.int(0, 4)) {
      case 0: { const n = r.int(1, 10) * 2; return num(`What is ${fr(1, 2)} of ${n}?`, n / 2, `Fraction(1,2) * ${n}`, "Half means share into 2 equal parts.", [`${n} ÷ 2 = ${n / 2}.`]); }
      case 1: { const n = r.int(1, 8) * 4; return num(`What is ${fr(1, 4)} of ${n}?`, n / 4, `Fraction(1,4) * ${n}`, "A quarter means share into 4 equal parts.", [`${n} ÷ 4 = ${n / 4}.`]); }
      case 2: { const n = r.int(1, 8) * 3; return num(`What is ${fr(1, 3)} of ${n}?`, n / 3, `Fraction(1,3) * ${n}`, "A third means share into 3 equal parts.", [`${n} ÷ 3 = ${n / 3}.`]); }
      case 3: return num(`How many quarters make one whole?`, 4, `1 / Fraction(1,4)`, "Think of a pizza cut into equal pieces.", [`A whole is 4 quarters.`]);
      default: return num(`How many halves make one whole?`, 2, `1 / Fraction(1,2)`, "Think of an apple cut in two.", [`A whole is 2 halves.`]);
    }
  },
  3: (r) => {
    switch (r.int(0, 5)) {
      case 0: { const n = r.int(1, 6) * 4; return num(`What is ${fr(3, 4)} of ${n}?`, (n * 3) / 4, `Fraction(3,4) * ${n}`, "Find one quarter first, then take 3 of them.", [`${fr(1, 4)} of ${n} = ${n / 4}.`, `3 × ${n / 4} = ${(n * 3) / 4}.`]); }
      case 1: { const n = r.int(1, 6) * 4; return num(`What is ${fr(2, 4)} of ${n}?`, n / 2, `Fraction(2,4) * ${n}`, `${fr(2, 4)} is the same as a half.`, [`${fr(2, 4)} = ${fr(1, 2)}.`, `Half of ${n} is ${n / 2}.`]); }
      case 2: { const [n1] = r.shuffle(NAMES), n = r.int(1, 5) * 4; return num(`${n1} has ${n} cherries and eats ${fr(1, 4)} of them. How many does ${n1} eat?`, n / 4, `Fraction(1,4) * ${n}`, "A quarter is one of 4 equal parts.", [`${n} ÷ 4 = ${n / 4}.`]); }
      case 3: { const n = r.int(2, 8) * 2; return num(`${n / 2} is ${fr(1, 2)} of what number?`, n, `${n / 2} * 2`, "If a half is this much, the whole is double.", [`${n / 2} × 2 = ${n}.`]); }
      case 4: return choice(r, `Which fraction is the same as ${fr(2, 4)}?`, fr(1, 2), [fr(1, 4), fr(1, 3), fr(3, 4)], "Two quarters join to make a half.", [`2 quarters = 1 half.`]);
      default: { const k = r.int(2, 5); return num(`Count in halves: ${fr(1, 2)}, 1, 1 ${fr(1, 2)}, 2, ___`, "2 1/2", `Fraction(5,2)`, "Add one half each time.", [`2 + ${fr(1, 2)} = 2 ${fr(1, 2)}.`]); }
    }
  },
};

// ---- t09 Measuring
const UNITS = [
  ["the length of a pencil", "cm", ["kg", "ml", "°C"]], ["the height of a door", "m", ["g", "l", "°C"]], ["how heavy an apple is", "g", ["cm", "l", "m"]],
  ["how heavy a bag of rice is", "kg", ["ml", "cm", "°C"]], ["how much water is in a cup", "ml", ["kg", "m", "cm"]], ["how much water is in a bathtub", "l", ["g", "cm", "°C"]],
  ["how hot the weather is", "°C", ["kg", "m", "l"]], ["the length of a football pitch", "m", ["cm", "g", "ml"]], ["how heavy a feather is", "g", ["m", "l", "°C"]],
  ["how much medicine is in a spoon", "ml", ["kg", "cm", "m"]], ["how tall a child is", "cm", ["g", "l", "°C"]], ["how heavy a baby elephant is", "kg", ["ml", "cm", "°C"]],
  ["the length of your finger", "cm", ["kg", "l", "°C"]], ["how much juice is in a big bottle", "l", ["g", "cm", "m"]], ["the temperature of an ice cream", "°C", ["kg", "m", "ml"]],
  ["how far it is to the school gate", "m", ["g", "ml", "°C"]], ["how heavy a coin is", "g", ["m", "l", "cm"]], ["how heavy a watermelon is", "kg", ["ml", "cm", "°C"]],
];
const t09 = {
  2: (r) => {
    switch (r.int(0, 4)) {
      case 0: case 1: { const [what, ans, wrongs] = r.pick(UNITS); return choice(r, `Which unit is best to measure ${what}?`, ans, wrongs, "Think about how big or small it is.", [`The best unit here is ${ans}.`]); }
      case 2: { const a = r.int(0, 5), b = a + r.int(2, 9); return num(`A crayon starts at ${a} on a ruler and ends at ${b}. How long is it in cm?`, b - a, `${b} - ${a}`, "Subtract the start from the end.", [`${b} − ${a} = ${b - a}.`], { unit: "cm" }); }
      case 3: { const a = r.int(2, 15), b = r.int(2, 15); return a === b ? null : choice(r, `Which sign makes this true? ${a} cm ___ ${b} cm`, sgn(a, b), [">", "<", "="], "Compare the numbers.", [`${a} ${sgn(a, b)} ${b}.`]); }
      default: { const t = r.int(10, 35); return num(`A thermometer shows ${t}°C. It gets 3 degrees warmer. What does it show now?`, t + 3, `${t} + 3`, "Warmer means the number goes up.", [`${t} + 3 = ${t + 3}.`], { unit: "°C" }); }
    }
  },
  3: (r) => {
    switch (r.int(0, 4)) {
      case 0: { const a = r.int(5, 30), b = r.int(5, 30); return num(`A rope is ${a} cm long. Another rope is ${b} cm long. How long are they together?`, a + b, `${a} + ${b}`, "Together means add.", [`${a} + ${b} = ${a + b}.`], { unit: "cm" }); }
      case 1: { const a = r.int(10, 40), b = r.int(1, a - 1); return num(`A jug holds ${a} l. ${b} l is poured out. How much is left?`, a - b, `${a} - ${b}`, "Pouring out means take away.", [`${a} − ${b} = ${a - b}.`], { unit: "l" }); }
      case 2: { const a = r.pick([2, 5, 10]), b = r.int(2, 9); return num(`A bag of rice weighs ${a} kg. How many kg do ${b} bags weigh?`, a * b, `${a} * ${b}`, "Equal groups: multiply.", [`${b} × ${a} = ${a * b}.`], { unit: "kg" }); }
      case 3: { const a = r.int(20, 40), b = r.int(1, 8); return num(`It is ${a}°C. Then it gets ${b} degrees cooler. How hot is it now?`, a - b, `${a} - ${b}`, "Cooler means the number goes down.", [`${a} − ${b} = ${a - b}.`], { unit: "°C" }); }
      default: { const a = r.int(1, 30), b = r.int(1, 30); const x = Math.max(a, b), y = Math.min(a, b); return a === b ? null : num(`One pencil is ${a} cm and one is ${b} cm. How much longer is the longer pencil?`, x - y, `${x} - ${y}`, "Find the difference.", [`${x} − ${y} = ${x - y}.`], { unit: "cm" }); }
    }
  },
};

// ---- t10 Telling the time (clock pictures are drawn as SVG)
function clock(h, m) {
  const hands = [];
  const ang = (deg) => ((deg - 90) * Math.PI) / 180;
  const hx = 60 + 26 * Math.cos(ang(((h % 12) + m / 60) * 30)), hy = 60 + 26 * Math.sin(ang(((h % 12) + m / 60) * 30));
  const mx = 60 + 40 * Math.cos(ang(m * 6)), my = 60 + 40 * Math.sin(ang(m * 6));
  for (let i = 1; i <= 12; i++) hands.push(`<text x="${(60 + 47 * Math.cos(ang(i * 30))).toFixed(1)}" y="${(64 + 47 * Math.sin(ang(i * 30))).toFixed(1)}" font-size="11" text-anchor="middle" fill="#222">${i}</text>`);
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#fff" stroke="#333" stroke-width="3"/>${hands.join("")}<line x1="60" y1="60" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#d33" stroke-width="4" stroke-linecap="round"/><line x1="60" y1="60" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#222" stroke-width="2.5" stroke-linecap="round"/><circle cx="60" cy="60" r="3" fill="#222"/></svg>`;
}
const say = (h, m) => {
  const hh = ((h - 1) % 12) + 1, nx = (hh % 12) + 1;
  if (m === 0) return `${hh} o'clock`;
  if (m === 30) return `half past ${hh}`;
  if (m === 15) return `quarter past ${hh}`;
  if (m === 45) return `quarter to ${nx}`;
  return m < 30 ? `${m} minutes past ${hh}` : `${60 - m} minutes to ${nx}`;
};
const clockQ = (r, mins) => {
  const h = r.int(1, 12), m = r.pick(mins), c = say(h, m);
  const wrongs = [say(h === 12 ? 1 : h + 1, m), say(h, mins.length > 1 ? r.pick(mins.filter((x) => x !== m)) : m), say(h === 1 ? 12 : h - 1, m)];
  return choice(r, `Look at the clock. The short red hand is the hour hand. What time does it show?`, c, wrongs, "Look at the short hand for the hour. Then look at the long hand.", [`The hour hand is near ${((h - 1) % 12) + 1}.`, `The minute hand shows ${m} minutes.`, `The time is ${c}.`], { figure: clock(h, m), figureAlt: `A clock showing ${c}.` });
};
const t10 = {
  2: (r) => {
    switch (r.int(0, 3)) {
      case 0: case 1: return clockQ(r, [0, 30]);
      case 2: { const k = r.int(1, 11); return num(`The long hand points to ${k}. How many minutes past the hour is it?`, k * 5, `${k} * 5`, "Count in 5s round the clock.", [`${k} × 5 = ${k * 5}.`]); }
      default: { const h = r.int(1, 11); return choice(r, `What time is one hour after ${h} o'clock?`, `${(h % 12) + 1} o'clock`, [`${(h + 1) % 12 + 1} o'clock`, `half past ${h}`, `${h === 1 ? 12 : h - 1} o'clock`], "One hour later: the hour number goes up by 1.", [`${h} + 1 = ${h + 1}.`]); }
    }
  },
  3: (r) => {
    switch (r.int(0, 4)) {
      case 0: case 1: return clockQ(r, [15, 45, 5, 10, 20, 25, 35, 40, 50, 55]);
      case 2: { const k = r.int(2, 5); return num(`${k} hours is how many minutes? (1 hour = 60 minutes)`, k * 60, `${k} * 60`, "Count in 60s.", [`${k} × 60 = ${k * 60}.`]); }
      case 3: { const k = r.int(2, 4); return num(`${k} days is how many hours? (1 day = 24 hours)`, k * 24, `${k} * 24`, "Count in 24s.", [`${k} × 24 = ${k * 24}.`]); }
      default: { const [h, mm] = [r.int(1, 10), r.pick([30, 15])]; return choice(r, `School starts at ${say(h, mm)}. Which clock time is that?`, `${h}:${String(mm).padStart(2, "0")}`, [`${h}:${String(mm === 30 ? 15 : 30).padStart(2, "0")}`, `${h + 1}:${String(mm).padStart(2, "0")}`, `${h}:00`], "Quarter past is 15 minutes. Half past is 30 minutes.", [`${say(h, mm)} is ${h}:${String(mm).padStart(2, "0")}.`]); }
    }
  },
};

// ---- t11 Money
const COINS = [1, 2, 5, 10];
const t11 = {
  2: (r) => {
    switch (r.int(0, 5)) {
      case 0: { const a = r.int(1, 4), b = r.int(1, 3); return num(`${a} coins of ฿${5} and ${b} coins of ฿${1}. How many baht is that?`, a * 5 + b, `${a} * 5 + ${b}`, "Count the fives first.", [`${a} × 5 = ${a * 5}.`, `${a * 5} + ${b} = ${a * 5 + b}.`]); }
      case 1: { const a = r.int(1, 5), b = r.int(1, 3); return num(`${a} coins of ฿10 and ${b} coins of ฿2. How many baht is that?`, a * 10 + b * 2, `${a} * 10 + ${b} * 2`, "Count the tens first.", [`${a} × 10 = ${a * 10}.`, `${b} × 2 = ${b * 2}.`, `${a * 10} + ${b * 2} = ${a * 10 + b * 2}.`]); }
      case 2: { const a = r.pick([20, 50]), b = r.pick([5, 10]), c = r.int(1, 4); return num(`${a} + ${b} + ${c} = ___ (in baht)`, a + b + c, `${a} + ${b} + ${c}`, "Add the big amount first.", [`฿${a} + ฿${b} = ฿${a + b}.`, `฿${a + b} + ฿${c} = ฿${a + b + c}.`]); }
      case 3: { const p = r.int(2, 18), pay = r.pick([20, 50]); return p >= pay ? null : num(`A toy costs ฿${p}. Mali pays with ฿${pay}. How much change?`, pay - p, `${pay} - ${p}`, "Change is what is left.", [`฿${pay} − ฿${p} = ฿${pay - p}.`]); }
      case 4: { const s = r.int(1, 9) * 10; return num(`How many satang make ฿${s / 10 + 0}? (100 satang = ฿1)`, (s / 10) * 100, `${s / 10} * 100`, "Each baht is 100 satang.", [`${s / 10} × 100 = ${(s / 10) * 100}.`]); }
      default: { const a = r.pick([20, 50, 100]), b = r.pick([10, 20]); return num(`${a} + ${b} = ___ (in baht)`, a + b, `${a} + ${b}`, "Add the tens.", [`฿${a} + ฿${b} = ฿${a + b}.`]); }
    }
  },
  3: (r) => {
    switch (r.int(0, 4)) {
      case 0: { const p1 = r.int(5, 30), p2 = r.int(5, 30); return num(`A drink costs ฿${p1} and a snack costs ฿${p2}. How many baht for both?`, p1 + p2, `${p1} + ${p2}`, "Both means add.", [`฿${p1} + ฿${p2} = ฿${p1 + p2}.`]); }
      case 1: { const p = r.int(21, 49), pay = 50; return num(`A book costs ฿${p}. Ton pays ฿${pay}. How much change?`, pay - p, `${pay} - ${p}`, "Take away the price.", [`฿${pay} − ฿${p} = ฿${pay - p}.`]); }
      case 2: { const p = r.int(41, 95); return num(`A kite costs ฿${p}. You pay with ฿100. How much change?`, 100 - p, `100 - ${p}`, "Count up from the price to ฿100.", [`฿100 − ฿${p} = ฿${100 - p}.`]); }
      case 3: { const k = r.int(2, 6), p = r.pick([2, 5, 10]); return num(`${k} erasers cost ฿${p} each. How many baht for all of them?`, k * p, `${k} * ${p}`, "Equal groups: times.", [`${k} × ${p} = ${k * p}.`]); }
      default: { const have = r.int(10, 40), need = r.int(have + 5, have + 30); return num(`Fah has ฿${have} and wants a toy for ฿${need}. How many more baht does she need?`, need - have, `${need} - ${have}`, "Find the difference.", [`${need} − ${have} = ${need - have}.`]); }
    }
  },
};

// ---- t12 2D and 3D shapes
const S2 = [["triangle", 3, 3], ["square", 4, 4], ["rectangle", 4, 4], ["pentagon", 5, 5], ["hexagon", 6, 6], ["octagon", 8, 8]];
const S3 = [["cube", 6, 12, 8], ["cuboid", 6, 12, 8], ["square-based pyramid", 5, 8, 5], ["triangular prism", 5, 9, 6]];
const OBJ = [["a ball", "sphere"], ["a dice", "cube"], ["a tin of beans", "cylinder"], ["a party hat", "cone"], ["a tissue box", "cuboid"], ["a globe", "sphere"], ["an ice cream cone", "cone"], ["a can of drink", "cylinder"], ["a shoe box", "cuboid"], ["a sugar cube", "cube"]];
const t12 = {
  2: (r) => {
    switch (r.int(0, 3)) {
      case 0: { const [s, a] = r.pick(S2); return num(`How many sides does a ${s} have?`, a, `${a}`, "Count the straight lines around the shape.", [`A ${s} has ${a} sides.`]); }
      case 1: { const [s, , c] = r.pick(S2); return num(`How many corners (vertices) does a ${s} have?`, c, `${c}`, "A corner is where two sides meet.", [`A ${s} has ${c} corners.`]); }
      case 2: { const [o, s] = r.pick(OBJ); return choice(r, `Which 3D shape is ${o}?`, s, ["sphere", "cube", "cone", "cylinder", "cuboid"].filter((x) => x !== s), "Think about its flat and curved parts.", [`${o} is a ${s}.`]); }
      default: { const [s] = r.pick([["square", 4], ["rectangle", 2]]); return num(`How many lines of symmetry does a ${s === "square" ? "square" : "rectangle (not a square)"} have?`, s === "square" ? 4 : 2, s === "square" ? "4" : "2", "A line of symmetry folds the shape into two matching halves.", [s === "square" ? "A square folds in half 4 ways." : "A rectangle folds in half 2 ways."]); }
    }
  },
  3: (r) => {
    switch (r.int(0, 3)) {
      case 0: { const [s, f] = r.pick(S3); return num(`How many faces does a ${s} have?`, f, `${f}`, "A face is a flat surface.", [`A ${s} has ${f} faces.`]); }
      case 1: { const [s, , e] = r.pick(S3); return num(`How many edges does a ${s} have?`, e, `${e}`, "An edge is where two faces meet.", [`A ${s} has ${e} edges.`]); }
      case 2: { const [s, , , v] = r.pick(S3); return num(`How many vertices (corners) does a ${s} have?`, v, `${v}`, "A vertex is where edges meet.", [`A ${s} has ${v} vertices.`]); }
      default: return r.pick([
        () => choice(r, "Which 2D shape is a face of a cube?", "square", ["triangle", "circle", "hexagon"], "Look at one side of a dice.", ["Each face of a cube is a square."]),
        () => choice(r, "Which 3D shape has no flat face and no corner?", "sphere", ["cube", "cone", "cuboid"], "Think of a ball.", ["A sphere is round all over."]),
        () => choice(r, "Which 2D shape is the flat face of a cylinder?", "circle", ["square", "triangle", "rectangle"], "Look at the top of a tin.", ["The flat faces of a cylinder are circles."]),
        () => choice(r, "How many triangle faces does a square-based pyramid have?", "4", ["5", "2", "1"], "The base is a square. The sides are triangles.", ["4 triangle faces and 1 square base."]),
      ])();
    }
  },
};

// ---- t13 Position, turns and patterns
const DIR = ["up", "right", "down", "left"];
const t13 = {
  2: (r) => {
    switch (r.int(0, 3)) {
      case 0: { const items = r.shuffle(["dog", "cat", "rabbit", "duck", "fish", "bird", "frog"]).slice(0, 4), k = r.int(0, 3); return choice(r, `Four animals stand in a line from left to right: ${items.join(", ")}. Which animal is ${["first", "second", "third", "fourth"][k]} from the left?`, items[k], items.filter((_, i) => i !== k), "Count from the left.", [`${items.join(", ")}.`, `The ${["first", "second", "third", "fourth"][k]} animal is the ${items[k]}.`]); }
      case 1: { const a = r.pick(["red", "blue", "green", "yellow"]), b = r.pick(["circle", "star", "square"]); return choice(r, `What comes next? ${a} ${b}, ${b === "star" ? "heart" : "star"}, ${a} ${b}, ${b === "star" ? "heart" : "star"}, ___`, `${a} ${b}`, [`${b === "star" ? "heart" : "star"}`, `${a} ${b} ${b}`, "nothing"], "Find the part that repeats.", [`The pattern repeats every 2.`, `Next is ${a} ${b}.`]); }
      case 2: { const d = r.pick(DIR), t = r.pick([1, 2, 3]), cw = r.pick([true, false]); const idx = (DIR.indexOf(d) + (cw ? t : -t) + 8) % 4; return choice(r, `An arrow points ${d}. It makes a ${["", "quarter", "half", "three-quarter"][t]} turn ${cw ? "clockwise" : "anticlockwise"}. Where does it point now?`, DIR[idx], DIR.filter((x) => x !== DIR[idx]), "Clockwise goes the way the clock hands go.", [`Turn the arrow ${t} quarter${t > 1 ? "s" : ""} ${cw ? "clockwise" : "anticlockwise"}.`, `It points ${DIR[idx]}.`]); }
      default: return num(`How many quarter turns make a full turn?`, 4, "4", "Think of turning all the way round.", ["4 quarter turns make a full turn."]);
    }
  },
  3: (r) => {
    switch (r.int(0, 3)) {
      case 0: { const s = r.int(1, 6), step = r.pick([2, 3, 5]); const seq = [0, 1, 2, 3].map((k) => s + k * step); return num(`What comes next? ${seq.join(", ")}, ___`, seq[3] + step, `${seq[3]} + ${step}`, "Find the jump between numbers.", [`The jump is ${step}.`, `${seq[3]} + ${step} = ${seq[3] + step}.`]); }
      case 1: { const a = r.pick(["▲", "●", "■"]), b = r.pick(["★", "♥", "◆"]), c = r.pick(["1", "2", "3"]); return choice(r, `What comes next? ${a} ${b} ${c} ${a} ${b} ${c} ${a} ___`, b, [a, c, `${a}${b}`], "Find the part that repeats. It has 3 things.", [`The repeating part is ${a} ${b} ${c}.`, `After ${a} comes ${b}.`]); }
      case 2: { const items = r.shuffle(["dog", "cat", "rabbit", "duck", "fish", "bird", "frog"]).slice(0, 5), k = r.int(1, 3); return choice(r, `Five animals sit in a row: ${items.join(", ")}. Which animal is between the ${items[k - 1]} and the ${items[k + 1]}?`, items[k], items.filter((_, i) => i !== k), "Find the two animals and look in the middle.", [`${items.join(", ")}.`, `Between ${items[k - 1]} and ${items[k + 1]} is the ${items[k]}.`]); }
      default: { const d = r.pick(DIR), cw = r.pick([true, false]); const idx = (DIR.indexOf(d) + (cw ? 2 : -2) + 8) % 4; return choice(r, `An arrow points ${d}. It makes two quarter turns ${cw ? "clockwise" : "anticlockwise"}. Which way does it point?`, DIR[idx], DIR.filter((x) => x !== DIR[idx]), "Two quarter turns make a half turn.", [`Two quarter turns = a half turn.`, `It points ${DIR[idx]}.`]); }
    }
  },
};

// ---- t14 Tally charts and pictograms
function tallySvg(rows) {
  const w = 260, rowH = 30;
  const body = rows.map(([label, n], i) => {
    const y = 8 + i * rowH;
    const lines = [];
    let x = 78;
    for (let g = 0; g < Math.floor(n / 5); g++) {
      for (let k = 0; k < 4; k++) lines.push(`<line x1="${x + k * 7}" y1="${y}" x2="${x + k * 7}" y2="${y + 20}" stroke="#222" stroke-width="2"/>`);
      lines.push(`<line x1="${x - 4}" y1="${y + 16}" x2="${x + 28}" y2="${y + 4}" stroke="#d33" stroke-width="2"/>`);
      x += 38;
    }
    for (let k = 0; k < n % 5; k++) lines.push(`<line x1="${x + k * 7}" y1="${y}" x2="${x + k * 7}" y2="${y + 20}" stroke="#222" stroke-width="2"/>`);
    return `<text x="4" y="${y + 15}" font-size="13" fill="#222">${label}</text>${lines.join("")}`;
  });
  return `<svg viewBox="0 0 ${w} ${rows.length * rowH + 8}" xmlns="http://www.w3.org/2000/svg"><rect width="${w}" height="${rows.length * rowH + 8}" fill="#fff"/>${body.join("")}</svg>`;
}
const CATS = [["cat", "dog", "fish", "rabbit"], ["red", "blue", "green", "yellow"], ["pizza", "rice", "noodles", "fruit"], ["football", "swimming", "running", "dancing"]];
const t14 = {
  2: (r) => {
    const cats = r.pick(CATS), vals = cats.map(() => r.int(2, 9));
    const who = `In ${r.pick(NAMES)}'s class (group ${r.int(1, 99)}), children voted. `;
    const rows = cats.map((c, i) => [c, vals[i]]);
    const fig = tallySvg(rows);
    const k = r.int(0, 3);
    switch (r.int(0, 3)) {
      case 0: return num(`${who}Look at the tally chart. How many children chose ${cats[k]}?`, vals[k], `${vals[k]}`, "Count each bundle of 5 as 5. Then add the other lines.", [`Bundles of 5 and the single lines add up to ${vals[k]}.`], { figure: fig, figureAlt: `A tally chart: ${rows.map((x) => `${x[0]} ${x[1]}`).join(", ")}.` });
      case 1: { const j = (k + 1) % 4; return num(`${who}Look at the tally chart. How many children chose ${cats[k]} and ${cats[j]} altogether?`, vals[k] + vals[j], `${vals[k]} + ${vals[j]}`, "Find each total, then add.", [`${vals[k]} + ${vals[j]} = ${vals[k] + vals[j]}.`], { figure: fig, figureAlt: `A tally chart: ${rows.map((x) => `${x[0]} ${x[1]}`).join(", ")}.` }); }
      case 2: return num(`${who}Look at the tally chart. How many children are there in all?`, vals.reduce((a, b) => a + b, 0), vals.join(" + "), "Add up every row.", [`${vals.join(" + ")} = ${vals.reduce((a, b) => a + b, 0)}.`], { figure: fig, figureAlt: `A tally chart: ${rows.map((x) => `${x[0]} ${x[1]}`).join(", ")}.` });
      default: { const per = r.pick([1, 2]); const pv = vals.map((v) => v); const tbl = { header: [cats.length ? "Choice" : "", `Votes (each ⭐ = ${per})`], rows: cats.map((c, i) => [c, "⭐".repeat(Math.ceil(pv[i] / 1))]) }; return null; }
    }
  },
  3: (r) => {
    const cats = r.pick(CATS), per = r.pick([2, 2, 5]), stars = cats.map(() => r.int(1, 6));
    const tbl = { header: ["Choice", `Votes (each ⭐ means ${per} children)`], rows: cats.map((c, i) => [c, "⭐".repeat(stars[i])]) };
    const k = r.int(0, 3), j = (k + 2) % 4;
    const who = `In ${r.pick(NAMES)}'s class (group ${r.int(1, 99)}), children voted. `;
    const same = (q) => ({ ...q, table: tbl });
    switch (r.int(0, 3)) {
      case 0: return same(num(`${who}Look at the pictogram. How many children chose ${cats[k]}?`, stars[k] * per, `${stars[k]} * ${per}`, `Each ⭐ means ${per}. Count the stars, then count in ${per}s.`, [`${stars[k]} stars × ${per} = ${stars[k] * per}.`]));
      case 1: return stars[k] === stars[j] ? null : same(num(`${who}Look at the pictogram. How many more children chose ${stars[k] > stars[j] ? cats[k] : cats[j]} than ${stars[k] > stars[j] ? cats[j] : cats[k]}?`, Math.abs(stars[k] - stars[j]) * per, `abs(${stars[k]} - ${stars[j]}) * ${per}`, "Find the difference in stars, then multiply.", [`${Math.abs(stars[k] - stars[j])} more stars × ${per} = ${Math.abs(stars[k] - stars[j]) * per}.`]));
      case 2: return same(num(`${who}Look at the pictogram. How many children voted in all?`, stars.reduce((a, b) => a + b, 0) * per, `(${stars.join(" + ")}) * ${per}`, "Count all the stars first.", [`${stars.join(" + ")} = ${stars.reduce((a, b) => a + b, 0)} stars.`, `${stars.reduce((a, b) => a + b, 0)} × ${per} = ${stars.reduce((a, b) => a + b, 0) * per}.`]));
      default: return same(num(`${who}Look at the pictogram. ${cats[k][0].toUpperCase() + cats[k].slice(1)} and ${cats[j]} together: how many children?`, (stars[k] + stars[j]) * per, `(${stars[k]} + ${stars[j]}) * ${per}`, "Add the stars of both rows.", [`${stars[k]} + ${stars[j]} = ${stars[k] + stars[j]} stars.`, `${stars[k] + stars[j]} × ${per} = ${(stars[k] + stars[j]) * per}.`]));
    }
  },
};

writeRounds("g1-math", { t01, t02, t03, t04, t05, t06, t07, t08, t09, t10, t11, t12, t13, t14 }, 20);
