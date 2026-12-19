// Round 4 (exam style) for g1-math. Rounds 2 and 3 stay as they are.
//   node scripts/gen-rounds/g1-math-r4.mjs   then   npm run -s verify:school -- g1-math
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, NAMES, rng, choice, num, word, words, applyRounds } from "./lib.mjs";

const course = JSON.parse(readFileSync(join(ROOT, "public", "school", "g1-math.json"), "utf8"));
const key = (s) => String(s).trim().toLowerCase();
const used = new Set();
for (const u of course.units)
  for (const t of u.topics) {
    for (const q of [...t.practice, ...t.check]) used.add(key(q.stem));
    for (const l of (t.levels ?? []).slice(0, 2)) for (const q of l.practice) used.add(key(q.stem));
  }

/** Run each maker until it gives a question whose stem is new. */
function fill(r, makers) {
  const out = [];
  for (const mk of makers) {
    for (let i = 0; i < 600; i++) {
      const q = mk(r);
      if (!q) continue;
      const k = key(q.stem);
      if (used.has(k)) continue;
      used.add(k);
      out.push(q);
      break;
    }
  }
  return out;
}

// choice with exactly 4 options (needs 3 different wrong ones)
const ch = (r, stem, correct, wrongs, hint, sol, extra) => {
  const u = [...new Set(wrongs.map(String))].filter((w) => w !== String(correct));
  return u.length < 3 ? null : choice(r, stem, correct, u, hint, sol, extra);
};
const sgn = (a, b) => (a < b ? "<" : a > b ? ">" : "=");
const fr = (a, b) => `[[${a}/${b}]]`;
const THINGS = ["marbles", "stickers", "apples", "shells", "pencils", "balloons", "coins", "cards", "stones", "flowers"];
const tn = (n) => `${n} ${n === 1 ? "ten" : "tens"}`;
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const names = (r, n = 3) => r.shuffle(NAMES).slice(0, n);
const tbl = (header, rows, caption) => ({ header, rows: rows.map((x) => x.map(String)), ...(caption ? { caption } : {}) });

// ---- clock and tally pictures (same drawing style as rounds 2 and 3)
function clock(h, m) {
  const ang = (deg) => ((deg - 90) * Math.PI) / 180;
  const hx = 60 + 26 * Math.cos(ang(((h % 12) + m / 60) * 30)), hy = 60 + 26 * Math.sin(ang(((h % 12) + m / 60) * 30));
  const mx = 60 + 40 * Math.cos(ang(m * 6)), my = 60 + 40 * Math.sin(ang(m * 6));
  const nums = [];
  for (let i = 1; i <= 12; i++) nums.push(`<text x="${(60 + 47 * Math.cos(ang(i * 30))).toFixed(1)}" y="${(64 + 47 * Math.sin(ang(i * 30))).toFixed(1)}" font-size="11" text-anchor="middle" fill="#222">${i}</text>`);
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="#fff" stroke="#333" stroke-width="3"/>${nums.join("")}<line x1="60" y1="60" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#d33" stroke-width="4" stroke-linecap="round"/><line x1="60" y1="60" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#222" stroke-width="2.5" stroke-linecap="round"/><circle cx="60" cy="60" r="3" fill="#222"/></svg>`;
}
const hh12 = (h) => ((((h - 1) % 12) + 12) % 12) + 1;
const say = (h, m) => {
  const hh = hh12(h), nx = (hh % 12) + 1;
  if (m === 0) return `${hh} o'clock`;
  if (m === 30) return `half past ${hh}`;
  if (m === 15) return `quarter past ${hh}`;
  if (m === 45) return `quarter to ${nx}`;
  return m < 30 ? `${m} minutes past ${hh}` : `${60 - m} minutes to ${nx}`;
};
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

// ---- 2D / 3D facts
const S2 = [["triangle", 3], ["square", 4], ["pentagon", 5], ["hexagon", 6], ["octagon", 8]];
const S3 = [["cube", 6, 12, 8], ["cuboid", 6, 12, 8], ["square-based pyramid", 5, 8, 5], ["triangular prism", 5, 9, 6]];

// ---- review questions from earlier topics (a quarter of each round)
const rv = {
  t01: (r) => {
    const t = r.int(2, 9), o = r.int(1, 9), n = t * 10 + o;
    return r.pick([
      () => num(`Write the number made of ${t} tens and ${o} ones.`, n, `${t} * 10 + ${o}`, "A ten is worth 10.", [`${t} tens = ${t * 10}.`, `${t * 10} + ${o} = ${n}.`]),
      () => num(`In ${n}, what is the value of the digit ${t}?`, t * 10, `${t} * 10`, "Which place is the digit in?", [`The ${t} is in the tens place.`, `Its value is ${t * 10}.`]),
    ])();
  },
  t02: (r) =>
    r.pick([
      () => { const a = r.int(20, 70), d = r.int(3, 7); return num(`How many whole numbers are between ${a} and ${a + d + 1}?`, d, `${a + d + 1} - ${a} - 1`, "Do not count the two end numbers.", [`The numbers are ${a + 1} up to ${a + d}.`, `There are ${d} of them.`]); },
      () => { const s = r.pick([2, 5, 10]), a = r.int(1, 30), k = r.int(3, 6); return num(`Count on in ${s}s from ${a}. What is number ${k} you say? (${a} is number 1.)`, a + (k - 1) * s, `${a} + ${k - 1} * ${s}`, `You make ${k - 1} jumps of ${s}.`, [`${k - 1} jumps of ${s} = ${(k - 1) * s}.`, `${a} + ${(k - 1) * s} = ${a + (k - 1) * s}.`]); },
    ])(),
  t03: (r) =>
    r.pick([
      () => { const a = r.int(1, 8), b = r.int(1, Math.min(9, 10 - a)); return num(`Use the fact ${a} + ${b} = ${a + b} to work out ${a * 10} + ${b * 10}.`, (a + b) * 10, `${a * 10} + ${b * 10}`, "Think of tens.", [`${tn(a)} + ${tn(b)} = ${tn(a + b)}.`, `${tn(a + b)} = ${(a + b) * 10}.`]); },
      () => { const [n1] = names(r), a = r.int(11, 19); return num(`${n1} has ${a} stickers. ${n1} wants 20. How many more are needed?`, 20 - a, `20 - ${a}`, "Count on to 20.", [`20 − ${a} = ${20 - a}.`]); },
    ])(),
  t04: (r) =>
    r.pick([
      () => { const oa = r.int(5, 9), ob = r.int(10 - oa, 9), ta = r.int(1, 4), tb = r.int(1, 4), a = ta * 10 + oa, b = tb * 10 + ob; return num(`Work out ${a} + ${b}.`, a + b, `${a} + ${b}`, "Add the tens, then the ones. The ones may make a new ten.", [`Tens: ${ta * 10} + ${tb * 10} = ${(ta + tb) * 10}.`, `Ones: ${oa} + ${ob} = ${oa + ob}.`, `${(ta + tb) * 10} + ${oa + ob} = ${a + b}.`]); },
      () => { const oa = r.int(0, 4), ta = r.int(4, 9), ob = r.int(oa + 1, 9), tb = r.int(1, ta - 1), a = ta * 10 + oa, b = tb * 10 + ob; return num(`Work out ${a} − ${b}.`, a - b, `${a} - ${b}`, "Take away the tens first.", [`${a} − ${tb * 10} = ${a - tb * 10}.`, `${a - tb * 10} − ${ob} = ${a - b}.`]); },
    ])(),
  t05: (r) => {
    const [n1, n2] = names(r), th = r.pick(THINGS), a = r.int(30, 60), b = r.int(5, 19), c = r.int(3, 12);
    return num(`${n1} had ${a} ${th}. ${n1} gave ${b} to ${n2}, then found ${c} more. How many ${th} now?`, a - b + c, `${a} - ${b} + ${c}`, "Do it in two steps.", [`${a} − ${b} = ${a - b}.`, `${a - b} + ${c} = ${a - b + c}.`]);
  },
  t06: (r) => {
    const t = r.pick([2, 5, 10]), k = r.int(3, 9), th = r.pick(THINGS);
    return num(`${k} boxes hold ${t} ${th} each. How many ${th} are in the boxes?`, t * k, `${t} * ${k}`, "Equal groups.", [`${k} groups of ${t}.`, `${k} × ${t} = ${t * k}.`]);
  },
  t07: (r) => {
    const d = r.pick([2, 5, 10]), k = r.int(3, 9), [n1] = names(r), th = r.pick(THINGS);
    return num(`${n1} puts ${d * k} ${th} into ${d} equal rows. How many are in each row?`, k, `${d * k} // ${d}`, "Share equally.", [`${d * k} ÷ ${d} = ${k}.`]);
  },
  t08: (r) => {
    const n = 4 * r.int(2, 10);
    return num(`Find ${fr(1, 4)} of ${n}.`, n / 4, `Fraction(1,4) * ${n}`, "Share into 4 equal parts.", [`${n} ÷ 4 = ${n / 4}.`]);
  },
  t09: (r) => {
    const a = r.int(40, 90), b = r.int(10, 35);
    return num(`A rope is ${a} cm long. ${b} cm is cut off. How long is the rope now?`, a - b, `${a} - ${b}`, "Cutting off means take away.", [`${a} − ${b} = ${a - b}.`], { unit: "cm" });
  },
  t10: (r) => {
    const h = r.int(1, 12), d = r.int(2, 5);
    return num(`A lesson starts at ${h} o'clock and lasts ${d} hours. At what hour does it end? (Write the hour number.)`, hh12(h + d), `(${h} + ${d} - 1) % 12 + 1`, "Count on round the clock.", [`${h} + ${d} = ${h + d}.`, h + d > 12 ? `After 12 the clock starts again at 1, so ${h + d} − 12 = ${h + d - 12}.` : `The lesson ends at ${h + d} o'clock.`]);
  },
  t11: (r) => {
    const [n1] = names(r), pay = r.pick([20, 50]), p = r.int(pay === 20 ? 6 : 21, pay === 20 ? 18 : 47);
    return num(`${n1} buys a toy for ฿${p} and pays with a ฿${pay} note. How many baht is the change?`, pay - p, `${pay} - ${p}`, "Change is what is left.", [`฿${pay} − ฿${p} = ฿${pay - p}.`]);
  },
  t12: (r) => {
    const [[s1, a], [s2, b]] = r.shuffle(S2).slice(0, 2);
    return num(`How many sides do a ${s1} and a ${s2} have altogether?`, a + b, `${a} + ${b}`, "Count the sides of each shape.", [`A ${s1} has ${a} sides.`, `A ${s2} has ${b} sides.`, `${a} + ${b} = ${a + b}.`]);
  },
  t13: (r) => {
    const k = r.int(2, 6);
    return num(`${k} half turns are the same as how many quarter turns?`, 2 * k, `${k} * 2`, "One half turn is 2 quarter turns.", [`Each half turn is 2 quarter turns.`, `${k} × 2 = ${2 * k}.`]);
  },
};
const review = (...ids) => ids.map((id) => (r) => rv[id](r));
const DIRS = ["up", "right", "down", "left"];

const R4 = {};

// ---- t01 Tens and ones
R4.t01 = [
  (r) => { const [n1] = names(r), t = r.int(2, 9), o = r.int(1, 9); return num(`${n1} has ${t} bundles of ten sticks and ${o} loose sticks. How many sticks is that?`, t * 10 + o, `${t} * 10 + ${o}`, "Each bundle is worth 10.", [`${t} bundles = ${t * 10} sticks.`, `${t * 10} + ${o} = ${t * 10 + o}.`]); },
  (r) => { const t = r.int(2, 6), o = r.int(11, 18); return num(`What number is ${t} tens and ${o} ones?`, t * 10 + o, `${t} * 10 + ${o}`, "10 ones can be swapped for 1 ten.", [`${o} ones = 1 ten and ${o - 10} ones.`, `So it is ${t + 1} tens and ${o - 10} ones.`, `${(t + 1) * 10} + ${o - 10} = ${t * 10 + o}.`]); },
  (r) => { const a = r.int(1, 9), b = r.int(1, 9); return a === b ? null : num(`The digits of ${a * 10 + b} are swapped to make a new number. What is the new number?`, b * 10 + a, `${b} * 10 + ${a}`, "The old tens digit moves to the ones place.", [`${a * 10 + b} has ${tn(a)} and ${b} ones.`, `Swapped: ${tn(b)} and ${a} ones.`, `The new number is ${b * 10 + a}.`]); },
  (r) => { const [n1] = names(r), t = r.int(2, 9), o = r.int(2, 9); return t === o ? null : word(`${n1} wrote: ${t * 10 + o} = ${t * 10} + ${o * 10}. Which number in the sum is wrong? Write it.`, [String(o * 10)], "Split the number into tens and ones. Check each part.", [`${t * 10 + o} has ${t} tens = ${t * 10}.`, `It has ${o} ones = ${o}, not ${o * 10}.`, `The wrong number is ${o * 10}.`]); },
  (r) => { const a = r.int(2, 9), b = r.int(1, 9); return a === b ? null : ch(r, `Why is ${a * 10 + b} not the same as ${b * 10 + a}?`, `The digit ${a} is in the tens place in ${a * 10 + b} but in the ones place in ${b * 10 + a}.`, [`The two numbers use different digits.`, `Both numbers have ${tn(a)} and ${b} ones.`, `${a * 10 + b} has two digits but ${b * 10 + a} has only one.`], "Think about which place each digit is in.", [`${a * 10 + b} is ${tn(a)} and ${b} ones.`, `${b * 10 + a} is ${tn(b)} and ${a} ones.`, `The digits are the same, but the places are different.`]); },
  (r) => { const t = r.int(3, 9), o = r.int(1, 9), n = t * 10 + o; return ch(r, `Which is another way to split ${n}?`, `${(t - 1) * 10} + ${o + 10}`, [`${t * 10} + ${o + 10}`, `${(t - 1) * 10} + ${o}`, `${(t + 1) * 10} + ${o}`], "Add up each choice and compare with the number.", [`Take 1 ten from the tens and make it 10 more ones.`, `${(t - 1) * 10} + ${o + 10} = ${n}.`]); },
  (r) => { const n = r.int(21, 88); return num(`Start at ${n}. Add 10, then take away 1. Which number do you reach?`, n + 9, `${n} + 10 - 1`, "Do the two steps one at a time.", [`${n} + 10 = ${n + 10}.`, `${n + 10} − 1 = ${n + 9}.`]); },
  (r) => { const t = r.int(2, 6), o = r.int(11, 18), n = t * 10 + o; return ch(r, `Which number is made of ${t} tens and ${o} ones?`, n, [Number(`${t}${o}`), n - 10, n + 10], "10 ones make 1 ten.", [`${o} ones = 1 ten and ${o - 10} ones.`, `${t} tens + 1 ten = ${t + 1} tens.`, `${t + 1} tens and ${o - 10} ones = ${n}.`]); },
  (r) => { const [n1] = names(r), n = r.int(21, 98); return num(`${n1} packs ${n} straws into bundles of ten. How many full bundles can ${n1} make?`, Math.floor(n / 10), `${n} // 10`, "How many tens are in the number?", [`${n} = ${Math.floor(n / 10) * 10} + ${n % 10}.`, `There are ${Math.floor(n / 10)} full bundles.`]); },
  (r) => { const [n1] = names(r), n = r.int(21, 98); return n % 10 === 0 ? null : num(`${n1} packs ${n} straws into bundles of ten. How many straws are left loose?`, n % 10, `${n} % 10`, "The loose ones are the ones digit.", [`${n} = ${Math.floor(n / 10) * 10} + ${n % 10}.`, `${n % 10} straws are left loose.`]); },
  (r) => { const [a, b] = names(r, 2), t1 = r.int(2, 9), o1 = r.int(0, 9), t2 = r.int(2, 9), o2 = r.int(0, 9); const n1 = t1 * 10 + o1, n2 = t2 * 10 + o2; return n1 === n2 ? null : word(`Look at the place-value table. Who has the bigger number? Write the name.`, [n1 > n2 ? a : b, (n1 > n2 ? a : b).toLowerCase()], "Compare the tens first.", [`${a}: ${t1} tens and ${o1} ones = ${n1}.`, `${b}: ${t2} tens and ${o2} ones = ${n2}.`, `${n1 > n2 ? n1 : n2} is bigger, so the answer is ${n1 > n2 ? a : b}.`], { table: tbl(["Name", "Tens", "Ones"], [[a, t1, o1], [b, t2, o2]]) }); },
  (r) => { const a = r.int(2, 9), b = r.int(1, 8); return a - b < 2 ? null : num(`Use the digits ${a} and ${b} to make the biggest and the smallest 2-digit numbers. How much bigger is the biggest?`, 9 * (a - b), `(${a} * 10 + ${b}) - (${b} * 10 + ${a})`, "Biggest: the bigger digit goes in the tens place.", [`Biggest: ${a * 10 + b}. Smallest: ${b * 10 + a}.`, `${a * 10 + b} − ${b * 10 + a} = ${9 * (a - b)}.`]); },
  (r) => { const t = r.int(1, 6), k = r.int(1, 3); return num(`I am a 2-digit number. My tens digit is ${t}. My ones digit is ${k} more than my tens digit. What number am I?`, t * 10 + t + k, `${t} * 10 + ${t} + ${k}`, "First find the ones digit.", [`The ones digit is ${t} + ${k} = ${t + k}.`, `The number is ${t * 10 + t + k}.`]); },
  (r) => { const d = r.int(2, 9), others = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== d)).slice(0, 3); return ch(r, `Which number has a ${d} that is worth ${d * 10}?`, `${d}${others[0]}`, others.map((x) => `${x}${d}`), "A digit is worth 10 times itself in the tens place.", [`The ${d} must be in the tens place.`, `${d}${others[0]} has ${d} tens, which is ${d * 10}.`]); },
  (r) => { const n = r.int(21, 98); if (n % 10 === 0) return null; const w = words(n); return word(`Write ${n} in words.`, [w, w.replace("-", " ")], "Say the tens word, then the ones word.", [`${Math.floor(n / 10)} tens is ${words(Math.floor(n / 10) * 10)}.`, `${n % 10} ones is ${words(n % 10)}.`, `${n} is ${w}.`]); },
  (r) => { const t = r.int(2, 9); return num(`How many ones are the same as ${t} tens?`, t * 10, `${t} * 10`, "1 ten is 10 ones.", [`${t} tens = ${t} × 10.`, `${t} × 10 = ${t * 10}.`]); },
  (r) => { const t = r.int(2, 9), o = r.int(1, 9); return num(`${t * 10 + o} = ___ tens and ${o} ones. What goes in the blank?`, t, `${t * 10 + o} // 10`, "Take the ones away first.", [`${t * 10 + o} − ${o} = ${t * 10}.`, `${t * 10} is ${t} tens.`]); },
];

// ---- t02 Compare, order and count in steps
const four = (r, lo = 10, hi = 95) => { const s = new Set(); while (s.size < 4) s.add(r.int(lo, hi)); return [...s]; };
R4.t02 = [
  (r) => { const x = four(r); return num(`Which is the smallest number: ${x.join(", ")}?`, Math.min(...x), `min(${x.join(", ")})`, "Compare the tens first.", [`Tens digits first, then ones if needed.`, `The smallest is ${Math.min(...x)}.`]); },
  (r) => { const x = four(r), s = [...x].sort((a, b) => b - a); return num(`Put ${x.join(", ")} in order, biggest first. Which number is third?`, s[2], `sorted([${x.join(", ")}], reverse=True)[2]`, "Write the whole list in order first.", [`Biggest first: ${s.join(", ")}.`, `The third number is ${s[2]}.`]); },
  (r) => { const x = four(r, 11, 95).sort((a, b) => b - a), [a, b, c, d] = x; return ch(r, `Which statement is true?`, `${a} > ${b}`, [`${a} < ${b}`, `${c} < ${d}`, `${d} = ${a}`], "Test each statement. Look at the tens first.", [`${a} has more than ${b}, so ${a} > ${b}.`, `The other statements say something false.`]); },
  (r) => { const s = r.pick([2, 3, 5, 10]), a = s * r.int(1, 5), seq = [0, 1, 2, 3, 4, 5].map((k) => a + k * s), h = r.int(2, 4); return num(`Fill the gap in the pattern: ${seq.map((x, i) => (i === h ? "___" : x)).join(", ")}`, seq[h], `${seq[h - 1]} + ${s}`, "Find how much each number goes up by.", [`The jump is ${s}.`, `${seq[h - 1]} + ${s} = ${seq[h]}.`]); },
  (r) => { const [n1] = names(r), s = r.pick([2, 5, 10]), a = r.int(1, 25), k = r.int(4, 6); return num(`${n1} counts in ${s}s from ${a}. What is number ${k} that ${n1} says? (${a} is number 1.)`, a + (k - 1) * s, `${a} + ${k - 1} * ${s}`, `There are ${k - 1} jumps.`, [`${k - 1} jumps of ${s} = ${(k - 1) * s}.`, `${a} + ${(k - 1) * s} = ${a + (k - 1) * s}.`]); },
  (r) => { const [n1] = names(r), s = r.pick([2, 5, 10]), a = s * r.int(1, 4), seq = [0, 1, 2, 3, 4].map((k) => a + k * s), h = r.int(1, 4); return word(`${n1} counts in ${s}s: ${seq.map((x, i) => (i === h ? x + 1 : x)).join(", ")}. Which number is wrong? Write it.`, [String(seq[h] + 1)], "Check the jump between each pair of numbers.", [`The numbers should go up by ${s} each time.`, `${seq[h - 1]} + ${s} = ${seq[h]}, not ${seq[h] + 1}.`, `The wrong number is ${seq[h] + 1}.`]); },
  (r) => { const t1 = r.int(5, 9), t2 = r.int(2, t1 - 1), o1 = r.int(0, 3), o2 = r.int(5, 9), a = t1 * 10 + o1, b = t2 * 10 + o2; return ch(r, `Why is ${a} bigger than ${b}?`, `${t1} tens is more than ${t2} tens.`, [`${o2} ones is more than ${o1} ones, so ${b} is bigger.`, `${a} is written first.`, `${a} has more digits than ${b}.`], "Which digits do you compare first?", [`Compare the tens first: ${t1} tens and ${t2} tens.`, `${t1} tens is more, so ${a} is bigger.`]); },
  (r) => { const a = r.int(5, 40), j = r.int(3, 5); return num(`Count on ${j} jumps of 10 from ${a}. Where do you land?`, a + 10 * j, `${a} + ${10 * j}`, "Each jump adds 1 to the tens digit.", [`${j} jumps of 10 = ${10 * j}.`, `${a} + ${10 * j} = ${a + 10 * j}.`]); },
  (r) => { const nm = names(r, 4), sc = four(r, 20, 95), order = nm.map((n, i) => [n, sc[i]]).sort((x, y) => y[1] - x[1]); return word(`Look at the table. Who has the second-highest score? Write the name.`, [order[1][0], order[1][0].toLowerCase()], "Find the highest score first, then the next one.", [`From highest: ${order.map((x) => `${x[0]} ${x[1]}`).join(", ")}.`, `The second-highest is ${order[1][0]}.`], { table: tbl(["Name", "Score"], nm.map((n, i) => [n, sc[i]])) }); },
  (r) => { const x = four(r, 10, 95).sort((a, b) => a - b), ones = [...x].sort((a, b) => (a % 10) - (b % 10) || a - b), sw = [...x]; [sw[1], sw[2]] = [sw[2], sw[1]]; return ch(r, `Which list is in order, smallest first?`, x.join(", "), [[...x].reverse().join(", "), ones.join(", "), sw.join(", ")], "Check each pair of neighbours. Compare the tens first.", [`Smallest first means each number is bigger than the one before.`, `The right list is ${x.join(", ")}.`]); },
  (r) => { const s = r.pick([2, 5, 10]), mult = [s, s * 2, s * 3, s * 4, s * 5, s * 6], bad = s === 10 ? [r.int(1, 9) * 10 + r.int(1, 9)] : s === 5 ? [r.pick([12, 24, 33, 41, 18])] : [r.pick([15, 21, 33, 27, 9])]; const wrongs = r.shuffle(mult).slice(0, 3); return ch(r, `Which number is NOT said when you count in ${s}s from 0?`, bad[0], wrongs, `Count in ${s}s and see which number is skipped.`, [`Counting in ${s}s: ${mult.join(", ")}...`, `${bad[0]} is not in the list.`]); },
  (r) => { const s = r.pick([2, 5, 10]), h = r.int(4, 8); return num(`A snail climbs ${s} cm every hour. How far has it climbed after ${h} hours?`, s * h, `${s} * ${h}`, `Count in ${s}s ${h} times.`, [`${h} jumps of ${s}.`, `${s} × ${h} = ${s * h}.`], { unit: "cm" }); },
  ...review("t01", "t01", "t01", "t01"),
];

// ---- t03 Number facts
R4.t03 = [
  (r) => { const a = r.int(1, 8), b = r.int(1, 9 - a), c = a + b; return num(`Use the fact ${a} + ${b} = ${c} to find ${c * 10} − ${a * 10}.`, b * 10, `${c * 10} - ${a * 10}`, "Think in tens: tens take away tens.", [`${tn(c)} − ${tn(a)} = ${tn(b)}.`, `${tn(b)} = ${b * 10}.`]); },
  (r) => { const a = r.int(6, 9), b = r.int(6, 9); return num(`${a} + ${b} = ${a + b}. So ${a + b} − ${b} = ___`, a, `${a + b} - ${b}`, "Use the opposite of adding.", [`Taking ${b} away undoes adding ${b}.`, `${a + b} − ${b} = ${a}.`]); },
  (r) => { const b = r.int(11, 19); return num(`A box holds 20 pencils. It has ${b} pencils in it. How many more pencils fit?`, 20 - b, `20 - ${b}`, "Count on from the number to 20.", [`${b} + ${20 - b} = 20.`, `So ${20 - b} more fit.`]); },
  (r) => { const a = r.int(4, 8), b = r.int(4, 8), c = a + b, [x] = r.shuffle([`${a} + ${c} = ${b}`]); return ch(r, `Which fact does NOT belong to the fact family of ${a}, ${b} and ${c}?`, x, [`${a} + ${b} = ${c}`, `${c} − ${a} = ${b}`, `${c} − ${b} = ${a}`], "Every fact in a family uses the three numbers, and the biggest is the total.", [`${c} is the total, so it must be the answer to adding, or the start of taking away.`, `${a} + ${c} = ${b} is not true.`]); },
  (r) => { const a = r.int(4, 8), b = r.int(5, 9), c = a + b; return word(`Look at the fact family: ${a} + ${b} = ${c}, ${b} + ${a} = ${c}, ${c} − ${a} = ${b + 1}, ${c} − ${b} = ${a}. Which answer is wrong? Write it.`, [String(b + 1)], "Check each take-away fact with an adding fact.", [`${c} − ${a} should be ${b}, because ${a} + ${b} = ${c}.`, `The wrong answer is ${b + 1}.`]); },
  (r) => { const a = r.int(2, 9), b = r.int(2, 9); return num(`${a} + ${b} + ${10 - a} = ___`, b + 10, `${a} + ${b} + ${10 - a}`, "Find the two numbers that make 10.", [`${a} + ${10 - a} = 10.`, `10 + ${b} = ${b + 10}.`]); },
  (r) => { const a = r.int(1, 6), b = r.int(1, 7 - a), c = r.int(1, 9 - a - b); return num(`${a * 10} + ${b * 10} + ${c * 10} = ___`, (a + b + c) * 10, `${a * 10} + ${b * 10} + ${c * 10}`, "Think of tens.", [`${a} + ${b} + ${c} = ${a + b + c}, so ${a + b + c} tens.`, `${a + b + c} tens = ${(a + b + c) * 10}.`]); },
  (r) => { const a = r.int(2, 8), b = 10 - a; return ch(r, `Why does ${a} + ${b} = 10 help us find ${a * 10} + ${b * 10}?`, `${a} tens + ${b} tens = 10 tens, which is 100.`, [`Because ${a * 10} + ${b * 10} is the same as ${a} + ${b}.`, `Because 10 + 10 = 100.`, `Because you add a zero to the 10 and the answer is 10.`], "Think of tens as the things you are counting.", [`${a * 10} is ${a} tens and ${b * 10} is ${b} tens.`, `${a} tens + ${b} tens = 10 tens.`, `10 tens = 100.`]); },
  (r) => { const x = r.shuffle([3, 5, 6, 7, 8, 9, 11, 12, 13, 14]).slice(0, 3); return num(`Look at the table. Every row adds up to 20. What is the missing number?`, 20 - x[2], `20 - ${x[2]}`, "Use the total to find the missing part.", [`The total is 20.`, `20 − ${x[2]} = ${20 - x[2]}.`], { table: tbl(["First", "Second", "Total"], [[x[0], 20 - x[0], 20], [x[1], 20 - x[1], 20], [x[2], "?", 20]]) }); },
  (r) => { const a = r.int(6, 9), b = r.int(5, 9); return ch(r, `Which take-away fact checks that ${a} + ${b} = ${a + b}?`, `${a + b} − ${b} = ${a}`, [`${a + b} + ${b} = ${a + 2 * b}`, `${b} − ${a} = ${a + b}`, `${a} − ${b} = ${a + b}`], "Taking away one part from the total gives the other part.", [`The total is ${a + b}.`, `Take away ${b}: ${a + b} − ${b} = ${a}.`, `We get ${a} back, so the sum is right.`]); },
  (r) => { const a = r.int(5, 9); return num(`${a} + ${a + 1} = ___. (Double ${a}, then add 1.)`, 2 * a + 1, `${a} + ${a + 1}`, "A double is a number added to itself.", [`Double ${a} = ${2 * a}.`, `${2 * a} + 1 = ${2 * a + 1}.`]); },
  (r) => { const [n1] = names(r), a = r.int(3, 9), b = r.int(3, 9); return num(`${n1} has 20 sweets. ${n1} eats ${a} and gives ${b} away. How many are left?`, 20 - a - b, `20 - ${a} - ${b}`, "Take away in two steps.", [`20 − ${a} = ${20 - a}.`, `${20 - a} − ${b} = ${20 - a - b}.`]); },
  (r) => { const a = r.pick([8, 9]), b = r.int(4, 9); return num(`Work out ${a} + ${b} by making 10 first.`, a + b, `${a} + ${b}`, `How much of ${b} do you need to reach 10?`, [`${a} + ${10 - a} = 10.`, `${b} − ${10 - a} = ${b - 10 + a}.`, `10 + ${b - 10 + a} = ${a + b}.`]); },
  ...review("t01", "t01", "t02", "t02"),
];

// ---- t04 Add and subtract 2-digit numbers
R4.t04 = [
  (r) => { const oa = r.int(5, 9), ob = r.int(10 - oa, 9), ta = r.int(1, 4), tb = r.int(1, 4), a = ta * 10 + oa, b = tb * 10 + ob; return num(`${a} + ${b} = ___`, a + b, `${a} + ${b}`, "The ones make more than 10. Exchange them for a ten.", [`Tens: ${ta * 10} + ${tb * 10} = ${(ta + tb) * 10}.`, `Ones: ${oa} + ${ob} = ${oa + ob}.`, `${(ta + tb) * 10} + ${oa + ob} = ${a + b}.`]); },
  (r) => { const oa = r.int(0, 4), ta = r.int(5, 9), ob = r.int(oa + 1, 9), tb = r.int(1, ta - 1), a = ta * 10 + oa, b = tb * 10 + ob; return num(`${a} − ${b} = ___`, a - b, `${a} - ${b}`, "There are not enough ones. Exchange a ten.", [`Take away the tens: ${a} − ${tb * 10} = ${a - tb * 10}.`, `Take away the ones: ${a - tb * 10} − ${ob} = ${a - b}.`]); },
  (r) => { const n = r.int(11, 40), t = r.int(2, 4), o = r.int(2, 9); return num(`Start with ${n}. Add ${t * 10}, then take away ${o}. What do you get?`, n + t * 10 - o, `${n} + ${t * 10} - ${o}`, "Two steps: add first, then take away.", [`${n} + ${t * 10} = ${n + t * 10}.`, `${n + t * 10} − ${o} = ${n + t * 10 - o}.`]); },
  (r) => { const a = r.int(2, 8), c = r.int(2, 9); return num(`${a} + ${c} + ${10 - a} = ___`, c + 10, `${a} + ${c} + ${10 - a}`, "Spot two numbers that make 10.", [`${a} + ${10 - a} = 10.`, `10 + ${c} = ${c + 10}.`]); },
  (r) => { const [n1, n2] = names(r, 2), oa = r.int(5, 9), ob = r.int(10 - oa, 9), ta = r.int(2, 4), tb = r.int(1, 3), a = ta * 10 + oa, b = tb * 10 + ob, S = a + b, flip = r.next() < 0.5; const who = flip ? [n1, n2] : [n2, n1]; return word(`${who[0]} says ${a} + ${b} = ${S - 10}. ${who[1]} says ${a} + ${b} = ${S}. Who is right? Write the name.`, [who[1], who[1].toLowerCase()], "Work out the sum yourself.", [`Tens: ${ta * 10} + ${tb * 10} = ${(ta + tb) * 10}.`, `Ones: ${oa} + ${ob} = ${oa + ob}.`, `${(ta + tb) * 10} + ${oa + ob} = ${S}, so ${who[1]} is right.`]); },
  (r) => { const oa = r.int(5, 9), ob = r.int(10 - oa, 9), ta = r.int(1, 4), tb = r.int(1, 4), a = ta * 10 + oa, b = tb * 10 + ob, T = (ta + tb) * 10, s = oa + ob, u = s - 10, d = Math.max(oa, ob) - Math.min(oa, ob); return ch(r, `Which working is right for ${a} + ${b}?`, `Tens: ${ta * 10} + ${tb * 10} = ${T}. Ones: ${oa} + ${ob} = ${s}. ${T} + ${s} = ${T + s}.`, [`Tens: ${ta * 10} + ${tb * 10} = ${T}. Ones: ${oa} + ${ob} = ${s}. ${T} + ${u} = ${T + u}.`, `Tens: ${ta} + ${tb} = ${ta + tb}. Ones: ${oa} + ${ob} = ${s}. The answer is ${ta + tb}${s}.`, `Tens: ${ta * 10} + ${tb * 10} = ${T}. Ones: ${Math.max(oa, ob)} − ${Math.min(oa, ob)} = ${d}. ${T} + ${d} = ${T + d}.`], "Check each step. Do the ones make a new ten?", [`The tens make ${T}.`, `The ones make ${s}, which is 1 ten and ${u} ones.`, `${T} + ${s} = ${T + s}.`]); },
  (r) => { const [n1] = names(r), th = r.pick(["books", "stickers", "cards"]), x = [r.int(12, 33), r.int(12, 33), r.int(12, 33)]; const d = r.shuffle(["Monday", "Tuesday", "Wednesday"]); return num(`${n1} read some ${th}. Look at the table. How many ${th} in all?`, x[0] + x[1] + x[2], `${x.join(" + ")}`, "Add two numbers, then add the third.", [`${x[0]} + ${x[1]} = ${x[0] + x[1]}.`, `${x[0] + x[1]} + ${x[2]} = ${x[0] + x[1] + x[2]}.`], { table: tbl(["Day", cap(th)], [["Monday", x[0]], ["Tuesday", x[1]], ["Wednesday", x[2]]]) }); },
  (r) => { const a = r.int(60, 99), b = r.int(11, 28), c = r.int(11, 28); return num(`${a} − ${b} − ${c} = ___`, a - b - c, `${a} - ${b} - ${c}`, "Take away one number at a time.", [`${a} − ${b} = ${a - b}.`, `${a - b} − ${c} = ${a - b - c}.`]); },
  (r) => { const th = r.pick(["pens", "erasers", "rulers", "books"]), a = r.int(70, 99), b = r.int(11, 30), c = r.int(11, 30); return num(`A shop has ${a} ${th}. It sells ${b} on Monday and ${c} on Tuesday. How many ${th} are left?`, a - b - c, `${a} - ${b} - ${c}`, "Sold means take away, two times.", [`${a} − ${b} = ${a - b}.`, `${a - b} − ${c} = ${a - b - c}.`]); },
  (r) => { const oa = r.int(5, 9), ob = r.int(10 - oa, 9), ta = r.int(1, 4), tb = r.int(1, 4), a = ta * 10 + oa, b = tb * 10 + ob; return num(`___ − ${b} = ${a}`, a + b, `${a} + ${b}`, "Use the opposite of taking away.", [`To undo − ${b}, add ${b}.`, `${a} + ${b} = ${a + b}.`]); },
  (r) => { const oa = r.int(5, 9), ob = r.int(10 - oa, 9), ta = r.int(2, 5), tb = r.int(1, 3), a = ta * 10 + oa, b = tb * 10 + ob, S = a + b; return ch(r, `Which sum has the answer ${S}?`, `${a} + ${b}`, [`${a + 10} + ${b}`, `${a} + ${b + 1}`, `${a - 1} + ${b}`], "Work out each sum. Watch the ones.", [`${a} + ${b}: tens ${ta * 10 + tb * 10}, ones ${oa + ob}.`, `${ta * 10 + tb * 10} + ${oa + ob} = ${S}.`]); },
  (r) => { const [n1] = names(r), oa = r.int(5, 9), ob = r.int(10 - oa, 9), ta = r.int(1, 4), tb = r.int(1, 4), a = ta * 10 + oa, b = tb * 10 + ob; return ch(r, `${n1} says ${a} + ${b} = ${a + b - 10}. What did ${n1} do wrong?`, `${n1} did not add the extra ten made by the ones.`, [`${n1} took ${b} away instead of adding.`, `${n1} added the tens and forgot the ones.`, `${n1} added the ones twice.`], "Add the two numbers yourself and compare.", [`${a} + ${b} = ${a + b}.`, `The ones make ${oa + ob}, which is 1 ten and ${oa + ob - 10} ones.`, `${n1} left that ten out, so the answer is 10 too small.`]); },
  ...review("t01", "t02", "t03", "t03"),
];

// ---- t05 Story problems and missing numbers
const NN = (r) => names(r, 2);
R4.t05 = [
  (r) => { const [n1, n2] = NN(r), th = r.pick(THINGS), a = r.int(25, 55), b = r.int(12, 38); return num(`${n1} has ${a} ${th}. ${n2} has ${b} ${th}. How many ${th} do they have together?`, a + b, `${a} + ${b}`, "Together means add.", [`${a} + ${b} = ${a + b}.`]); },
  (r) => { const [n1, n2] = NN(r), th = r.pick(THINGS), a = r.int(45, 90), b = r.int(14, 37); return num(`${n1} had ${a} ${th}. ${n1} lost ${b} of them. How many ${th} are left?`, a - b, `${a} - ${b}`, "Lost means take away.", [`${a} − ${b} = ${a - b}.`]); },
  (r) => { const [n1] = NN(r), th = r.pick(THINGS), a = r.int(30, 55), b = r.int(12, 25), c = r.int(5, 17); return num(`${n1} has ${a} ${th}. ${n1} gets ${b} more, then gives ${c} to a friend. How many does ${n1} have now?`, a + b - c, `${a} + ${b} - ${c}`, "Do the two steps in the order of the story.", [`${a} + ${b} = ${a + b}.`, `${a + b} − ${c} = ${a + b - c}.`]); },
  (r) => { const a = r.int(60, 90), b = r.int(12, 25), c = r.int(10, 24); return num(`A bus has ${a} people. ${b} get off at the first stop and ${c} get off at the second stop. How many people are on the bus now?`, a - b - c, `${a} - ${b} - ${c}`, "People get off two times.", [`${a} − ${b} = ${a - b}.`, `${a - b} − ${c} = ${a - b - c}.`]); },
  (r) => { const [n1] = NN(r), th = r.pick(THINGS), b = r.int(12, 29), c = r.int(b + 11, b + 40); return num(`${n1} had some ${th}. ${n1} found ${b} more and now has ${c}. How many did ${n1} have at the start?`, c - b, `${c} - ${b}`, "Go back to the start with the opposite.", [`Found ${b} more means ${b} was added.`, `${c} − ${b} = ${c - b}.`]); },
  (r) => { const [n1, n2] = NN(r), th = r.pick(THINGS), a = r.int(20, 45), b = r.int(a + 12, a + 40); return num(`${n1} has ${a} ${th}. ${n2} has ${b} ${th}. How many more must ${n1} get to have as many as ${n2}?`, b - a, `${b} - ${a}`, "Find the gap between the two amounts.", [`${b} − ${a} = ${b - a}.`, `${n1} needs ${b - a} more.`]); },
  (r) => { const [n1] = NN(r), a = r.int(40, 70), b = r.int(12, 28); return word(`${n1} had ${a} stickers and gave away ${b}. ${n1} wrote ${a} + ${b}. Which sign was wrong? Write plus or minus.`, ["plus", "+", "add"], "Giving away makes the number smaller.", [`Giving away means take away.`, `The sum should be ${a} − ${b} = ${a - b}.`, `The wrong sign is plus.`]); },
  (r) => { const [n1, n2] = NN(r), th = r.pick(THINGS), b = r.int(14, 38), a = r.int(b + 10, b + 40); return ch(r, `${n1} has ${a} ${th}. ${n2} has ${b} ${th}. Which sum finds how many more ${n1} has?`, `${a} − ${b}`, [`${a} + ${b}`, `${b} − ${a}`, `${b} + ${b}`], "How many more means find the gap.", [`The gap between ${a} and ${b} is found by taking away.`, `${a} − ${b} = ${a - b}.`]); },
  (r) => { const th = r.pick(["pens", "stickers", "cards"]), a = r.int(40, 60), x = r.int(10, 25), y = r.int(10, 25), z = r.int(5, 15); return num(`A box starts with ${a} ${th}. Look at the table. How many ${th} are in the box at the end?`, a + x - y + z, `${a} + ${x} - ${y} + ${z}`, "Go down the table one row at a time.", [`${a} + ${x} = ${a + x}.`, `${a + x} − ${y} = ${a + x - y}.`, `${a + x - y} + ${z} = ${a + x - y + z}.`], { table: tbl(["Time", "What happened"], [["Morning", `${x} added`], ["Noon", `${y} taken out`], ["Evening", `${z} added`]]) }); },
  (r) => { const th = r.pick(THINGS), a = r.int(60, 85), b = r.int(10, 20), c = r.int(10, 20), d = r.int(5, 18); return num(`A shop has ${a} ${th}. It sells ${b} in the morning and ${c} in the afternoon. Then ${d} new ones arrive. How many ${th} does the shop have now?`, a - b - c + d, `${a} - ${b} - ${c} + ${d}`, "Three steps. Sells means take away, arrive means add.", [`${a} − ${b} = ${a - b}.`, `${a - b} − ${c} = ${a - b - c}.`, `${a - b - c} + ${d} = ${a - b - c + d}.`]); },
  (r) => { const [n1, n2] = NN(r), a = r.int(25, 40), b = r.int(a + 8, a + 25); return ch(r, `${n1} has ${a} stickers. ${n2} has ${b}. Why do we subtract to find how many more ${n2} has?`, `Because we are finding the gap between the two numbers.`, [`Because we are putting the two groups together.`, `Because the answer must be bigger than both numbers.`, `Because ${n1} has fewer stickers, so we always take away.`], "What does 'how many more' ask for?", [`How many more asks for the gap.`, `The gap is found by taking away: ${b} − ${a} = ${b - a}.`]); },
  (r) => { const [n1] = NN(r), a = r.int(50, 90), b = r.int(14, 38); return num(`${n1} says ${a} − ${b} = ${a - b}. To check, ${n1} adds ${a - b} + ${b}. What number should ${n1} get?`, a, `${a - b} + ${b}`, "Adding undoes taking away.", [`${a - b} + ${b} = ${a}.`, `It matches the start number ${a}, so the answer is right.`]); },
  ...review("t02", "t03", "t04", "t04"),
];

// ---- t06 The 2, 5 and 10 times tables
const T6 = (r) => r.pick([2, 5, 10]);
R4.t06 = [
  (r) => { const t = T6(r), k = r.int(3, 10); return num(`Work out ${k} × ${t}.`, t * k, `${k} * ${t}`, `Count in ${t}s.`, [`${k} groups of ${t}.`, `${k} × ${t} = ${t * k}.`]); },
  (r) => { const t = T6(r), k = r.int(3, 10); return num(`Find the missing number: ___ × ${t} = ${t * k}`, k, `${t * k} // ${t}`, `How many ${t}s make ${t * k}?`, [`Count in ${t}s up to ${t * k}.`, `It takes ${k} jumps, so the number is ${k}.`]); },
  (r) => { const [n1] = names(r), t = T6(r), k = r.int(3, 9); return num(`A pack has ${t} pens. ${n1} buys ${k} packs. How many pens is that?`, t * k, `${t} * ${k}`, "Equal groups.", [`${k} packs of ${t}.`, `${k} × ${t} = ${t * k}.`]); },
  (r) => { const rows = r.int(3, 9), c = r.pick([5, 10]); return num(`A hall has ${rows} rows. Each row has ${c} seats. How many seats are there?`, rows * c, `${rows} * ${c}`, "Rows of equal size make an array.", [`${rows} rows of ${c} seats.`, `${rows} × ${c} = ${rows * c}.`]); },
  (r) => { const [n1] = names(r), t = T6(r), k = r.int(3, 8), a = r.int(2, 9); return num(`${n1} has ${k} bags with ${t} marbles in each bag, and ${a} more marbles. How many marbles in all?`, t * k + a, `${t} * ${k} + ${a}`, "Find the bags first. Then add the extra ones.", [`${k} × ${t} = ${t * k}.`, `${t * k} + ${a} = ${t * k + a}.`]); },
  (r) => { const [n1] = names(r), t = T6(r), k = r.int(3, 9); return num(`${n1} has ${k} coins of ฿${t}. How many baht is that?`, t * k, `${t} * ${k}`, "Each coin is worth the same.", [`${k} × ${t} = ${t * k}.`, `So ${n1} has ฿${t * k}.`]); },
  (r) => { const [n1] = names(r), s = r.pick([2, 5]), a = s * r.int(1, 3), seq = [0, 1, 2, 3, 4, 5].map((k) => a + k * s), h = r.int(1, 5), bad = seq[h] + (s === 5 ? 2 : 1); return word(`${n1} counts in ${s}s: ${seq.map((x, i) => (i === h ? bad : x)).join(", ")}. Which number is wrong? Write it.`, [String(bad)], `Each number in the ${s} times table goes up by ${s}.`, [`${seq[h - 1]} + ${s} = ${seq[h]}.`, `${bad} should be ${seq[h]}.`, `The wrong number is ${bad}.`]); },
  (r) => { const a = r.int(3, 9); return ch(r, `Why is ${a} × 10 the same as 10 × ${a}?`, `Because we can swap the two numbers in a times sum.`, [`Because both answers are even.`, `Because ${a} is a small number.`, `Because 10 × ${a} has more tens.`], "Think about the rule for swapping numbers in ×.", [`${a} groups of 10 and 10 groups of ${a} make the same total.`, `We can swap the numbers in ×.`]); },
  (r) => { const t = r.pick([2, 5, 10]), k = r.int(3, 6); return t === k ? null : ch(r, `Which is the same as ${Array(k).fill(t).join(" + ")}?`, `${k} × ${t}`, [`${k + 1} × ${t}`, `${t} × ${t}`, `${k} + ${t}`], "Count how many numbers are being added.", [`${t} is added ${k} times.`, `That is ${k} groups of ${t}, so ${k} × ${t}.`]); },
  (r) => { const m = r.int(2, 9) * 10, ev = r.shuffle([12, 14, 16, 18, 22, 24, 26, 28, 32, 34]).slice(0, 2), od = r.pick([15, 25, 35, 45, 55, 65]); return ch(r, `Which number is in the 2, 5 and 10 times tables?`, m, [...ev.slice(0, 1), od, ev[1]], "It must end in a digit that works for all three tables.", [`The 10 times table numbers all end in 0.`, `Numbers ending in 0 are in the 2s and the 5s too.`, `${m} is in all three tables.`]); },
  (r) => { const [n1] = names(r), d = r.shuffle(["Monday", "Tuesday", "Wednesday"]), p = [r.int(2, 5), r.int(2, 5), r.int(2, 5)]; return num(`Look at the table. Each pack has 10 pencils. How many pencils did ${n1} buy in all?`, (p[0] + p[1] + p[2]) * 10, `(${p.join(" + ")}) * 10`, "Count all the packs first.", [`${p.join(" + ")} = ${p[0] + p[1] + p[2]} packs.`, `${p[0] + p[1] + p[2]} × 10 = ${(p[0] + p[1] + p[2]) * 10}.`], { table: tbl(["Day", "Packs bought"], [["Monday", p[0]], ["Tuesday", p[1]], ["Wednesday", p[2]]]) }); },
  (r) => { const [n1] = names(r), t = T6(r), k = r.int(3, 6), a = r.int(60, 100); return num(`${n1} has ฿${a}. ${n1} buys ${k} pens at ฿${t} each. How many baht are left?`, a - t * k, `${a} - ${t} * ${k}`, "Find the cost of all the pens first.", [`${k} × ${t} = ${t * k}.`, `${a} − ${t * k} = ${a - t * k}.`]); },
  (r) => { const t = r.pick([2, 5, 10]), j = r.int(2, 4), k = r.int(2, 4); return num(`${t} × ${j} + ${t} × ${k} = ___`, t * (j + k), `${t} * ${j} + ${t} * ${k}`, "Work out each product, then add.", [`${t} × ${j} = ${t * j}.`, `${t} × ${k} = ${t * k}.`, `${t * j} + ${t * k} = ${t * (j + k)}.`]); },
  ...review("t02", "t03", "t04", "t05"),
];

// ---- t07 Sharing and grouping
R4.t07 = [
  (r) => { const d = T6(r), k = r.int(3, 10); return num(`Work out ${d * k} ÷ ${d}.`, k, `${d * k} // ${d}`, `Which times fact helps? ${d} × ? = ${d * k}.`, [`${d} × ${k} = ${d * k}.`, `So ${d * k} ÷ ${d} = ${k}.`]); },
  (r) => { const [n1] = names(r), d = r.pick([2, 5, 10]), k = r.int(3, 9), th = r.pick(THINGS); return num(`${n1} shares ${d * k} ${th} equally between ${d} children. How many does each child get?`, k, `${d * k} // ${d}`, "Sharing equally means divide.", [`${d * k} ÷ ${d} = ${k}.`]); },
  (r) => { const [n1] = names(r), d = r.pick([2, 5, 10]), k = r.int(3, 9); return num(`${n1} has ${d * k} eggs. Each box holds ${d} eggs. How many boxes can ${n1} fill?`, k, `${d * k} // ${d}`, "How many groups of the same size?", [`${d * k} ÷ ${d} = ${k}.`]); },
  (r) => { const d = T6(r), k = r.int(3, 10); return num(`Find the missing number: ___ ÷ ${d} = ${k}`, d * k, `${d} * ${k}`, "Use times to go backwards.", [`${k} × ${d} = ${d * k}.`, `So the missing number is ${d * k}.`]); },
  (r) => { const [n1, n2] = names(r, 2), d = r.pick([2, 5]), k = r.int(3, 8), N = 10 + d * k; return num(`${n1} has ${N} stickers. ${n1} gives 10 to ${n2}. The rest are shared equally between ${d} friends. How many does each friend get?`, k, `(${N} - 10) // ${d}`, "Take away the 10 first.", [`${N} − 10 = ${d * k}.`, `${d * k} ÷ ${d} = ${k}.`]); },
  (r) => { const [n1] = names(r), d = r.pick([2, 5, 10]), k = r.int(3, 9); return word(`${n1} says ${d * k} ÷ ${d} = ${d * k * d}. Which sign did ${n1} use by mistake? Write plus, minus or times.`, ["times", "multiply", "×", "x", "multiplied"], "Check what ×, + and − would give.", [`${d * k} × ${d} = ${d * k * d}.`, `${n1} multiplied instead of dividing.`, `The right answer is ${d * k} ÷ ${d} = ${k}.`]); },
  (r) => { const [n1] = names(r), d = r.pick([2, 5, 10]), k = r.int(3, 9); return ch(r, `${n1} shares ${d * k} sweets between ${d} friends. Which number sentence is right?`, `${d * k} ÷ ${d}`, [`${d} ÷ ${d * k}`, `${d * k} × ${d}`, `${d * k} − ${d}`], "Sharing equally means divide. Which number is shared?", [`${d * k} sweets are shared by ${d} friends.`, `That is ${d * k} ÷ ${d}.`]); },
  (r) => { const d = r.pick([2, 5, 10]), k = r.int(3, 9); return ch(r, `Mali says ${d * k} ÷ ${d} is the same as ${d} ÷ ${d * k}. Why is she wrong?`, `The order matters in ÷. ${d} things cannot be shared into ${d * k} equal groups to give ${k} each.`, [`Because ÷ always gives a bigger answer than ×.`, `Because ${d * k} ÷ ${d} is a take-away sum.`, `Because ${d} is smaller than ${k}.`], "Try to work out both sums.", [`${d * k} ÷ ${d} = ${k}.`, `${d} ÷ ${d * k} is not ${k}.`, `You cannot swap the numbers in ÷.`]); },
  (r) => { const d = r.pick([2, 5, 10]), k = r.int(3, 9); return ch(r, `Which number sentence is true?`, `${d * k} ÷ ${d} = ${k}`, [`${d} ÷ ${d * k} = ${k}`, `${d * k} ÷ ${d} = ${d * k - d}`, `${k} ÷ ${d * k} = ${d}`], "Check each one with a times fact.", [`${d} × ${k} = ${d * k}.`, `So ${d * k} ÷ ${d} = ${k}.`]); },
  (r) => { const [a, b] = r.shuffle([10, 15, 20, 25, 30, 35]).slice(0, 2), c = r.pick([10, 15, 20]), f = r.shuffle(["Mango", "Banana", "Apple"]); return num(`Look at the table. The fruit goes into boxes of 5. How many boxes are needed for the mangoes and the bananas?`, (a + b) / 5, `(${a} + ${b}) // 5`, "Add the two fruits first, or divide each one.", [`${a} ÷ 5 = ${a / 5}.`, `${b} ÷ 5 = ${b / 5}.`, `${a / 5} + ${b / 5} = ${(a + b) / 5}.`], { table: tbl(["Fruit", "Number"], [["Mango", a], ["Banana", b], ["Apple", c]]) }); },
  (r) => { const d = T6(r), k = r.int(3, 9), a = r.int(3, 12); return num(`${d * k} ÷ ${d} + ${a} = ___`, k + a, `${d * k} // ${d} + ${a}`, "Divide first, then add.", [`${d * k} ÷ ${d} = ${k}.`, `${k} + ${a} = ${k + a}.`]); },
  (r) => { const d = r.pick([2, 5, 10]), k = r.int(3, 9); return d === k ? null : num(`Because ${d} × ${k} = ${d * k}, we know ${d * k} ÷ ${k} = ___`, d, `${d * k} // ${k}`, "A times fact makes two divide facts.", [`${d} × ${k} = ${d * k}.`, `So ${d * k} ÷ ${k} = ${d}.`]); },
  ...review("t04", "t05", "t06", "t06"),
];

// ---- t08 Halves, thirds and quarters
R4.t08 = [
  (r) => { const n = r.int(2, 12) * 2; return num(`Find ${fr(1, 2)} of ${n}.`, n / 2, `Fraction(1,2) * ${n}`, "Share into 2 equal parts.", [`${n} ÷ 2 = ${n / 2}.`]); },
  (r) => { const n = r.int(2, 10) * 4; return num(`Find ${fr(1, 4)} of ${n}.`, n / 4, `Fraction(1,4) * ${n}`, "Share into 4 equal parts.", [`${n} ÷ 4 = ${n / 4}.`]); },
  (r) => { const n = r.int(2, 10) * 3; return num(`Find ${fr(1, 3)} of ${n}.`, n / 3, `Fraction(1,3) * ${n}`, "Share into 3 equal parts.", [`${n} ÷ 3 = ${n / 3}.`]); },
  (r) => { const n = r.int(2, 8) * 4; return num(`Find ${fr(3, 4)} of ${n}.`, (n * 3) / 4, `Fraction(3,4) * ${n}`, "Find one quarter first.", [`${fr(1, 4)} of ${n} = ${n / 4}.`, `3 × ${n / 4} = ${(n * 3) / 4}.`]); },
  (r) => { const [n1] = names(r), [a, b] = r.pick([[1, 2], [1, 4], [1, 3], [3, 4]]), k = r.int(2, 4), s = b * k, what = r.pick(["pizza slices", "grapes", "cherries"]); return num(`There are ${s} ${what}. ${n1} eats ${fr(a, b)} of them. How many ${what} does ${n1} eat?`, (s * a) / b, `Fraction(${a},${b}) * ${s}`, a === 1 ? `Share into ${b} equal groups.` : `Find ${fr(1, b)} first.`, [`${s} ÷ ${b} = ${s / b}.`, a === 1 ? `${n1} eats ${s / b}.` : `${a} × ${s / b} = ${(s * a) / b}.`]); },
  (r) => { const [n1, n2] = names(r, 2), n = r.int(2, 6) * 4; return num(`${n1} has ${n} sweets. ${n1} gives ${fr(1, 2)} of them to ${n2} and eats ${fr(1, 4)} of them. How many sweets are left?`, n / 4, `${n} - ${n} // 2 - ${n} // 4`, "Find the half and the quarter. Take both away.", [`${fr(1, 2)} of ${n} = ${n / 2}.`, `${fr(1, 4)} of ${n} = ${n / 4}.`, `${n} − ${n / 2} − ${n / 4} = ${n / 4}.`]); },
  (r) => { const [n1] = names(r); return word(`${n1} cuts a cake into 3 pieces, but one piece is big and two are small. They are not thirds, because the parts are not ___ parts. Write the missing word.`, ["equal", "equally", "the same size", "same"], "A fraction needs parts that are fair.", [`Fractions need parts that are all the same size.`, `The missing word is equal.`]); },
  (r) => ch(r, `Why is ${fr(1, 4)} smaller than ${fr(1, 2)}?`, `Sharing a whole into 4 parts makes smaller parts than sharing it into 2.`, [`Because 4 is smaller than 2.`, `Because a quarter has more parts to take.`, `Because ${fr(1, 4)} is a bigger number than ${fr(1, 2)}.`], "Think about cutting one cake in 2 and in 4.", [`The more parts you share a whole into, the smaller each part is.`, `4 parts are smaller than 2 parts of the same whole.`]),
  (r) => ch(r, `Two quarters of a pizza are the same as:`, `one half`, [`one third`, `one quarter`, `three quarters`], "Put 2 quarters together.", [`1 quarter + 1 quarter = 2 quarters.`, `2 quarters make 1 half.`]),
  (r) => { const f = r.pick(["pizza", "cake", "pie"]); return ch(r, `Mali, Ton and Fah each get a share of the same ${f}. Mali gets ${fr(1, 2)}, Ton gets ${fr(1, 3)} and Fah gets ${fr(1, 4)}. Who gets the biggest share?`, `Mali`, [`Ton`, `Fah`, `They all get the same`], "The fewer equal parts, the bigger each part is.", [`${fr(1, 2)} is one of 2 parts, which are the biggest.`, `Mali gets the biggest share.`]); },
  (r) => { const p = r.int(3, 6), q = r.int(2, 5); return num(`Look at the table. Mali buys ${fr(1, 2)} of the apples and ${fr(1, 4)} of the oranges. How many fruits does she buy?`, p + q, `${2 * p} // 2 + ${4 * q} // 4`, "Find each part first. Then add.", [`${fr(1, 2)} of ${2 * p} = ${p}.`, `${fr(1, 4)} of ${4 * q} = ${q}.`, `${p} + ${q} = ${p + q}.`], { table: tbl(["Fruit", "Number"], [["Apples", 2 * p], ["Oranges", 4 * q], ["Mangoes", 3 * r.int(2, 6)]]) }); },
  (r) => { const w = r.int(2, 5); return r.next() < 0.5 ? num(`How many quarters are in ${w} wholes?`, 4 * w, `${w} * 4`, "1 whole is 4 quarters.", [`${w} × 4 = ${4 * w}.`]) : num(`How many halves are in ${w} wholes?`, 2 * w, `${w} * 2`, "1 whole is 2 halves.", [`${w} × 2 = ${2 * w}.`]); },
  (r) => { const d = r.pick([2, 3, 4]), p = r.int(2, 6); return num(`${fr(1, d)} of a number is ${p}. What is the number?`, d * p, `${d} * ${p}`, "The whole is made of the equal parts.", [`There are ${d} equal parts, and each is ${p}.`, `${d} × ${p} = ${d * p}.`]); },
  (r) => { const [n1] = names(r), k = r.int(2, 8), n = 4 * k; return num(`A ribbon is ${n} cm long. ${n1} cuts off ${fr(3, 4)} of it. How long is the piece that is left?`, k, `${n} - ${n} * 3 // 4`, "What fraction is left after taking 3 quarters?", [`${fr(1, 4)} of ${n} = ${k}.`, `Left: ${fr(1, 4)} of the ribbon = ${k} cm.`], { unit: "cm" }); },
  ...review("t04", "t05", "t06", "t07"),
];

// ---- t09 Measuring
const UNITQ = [
  ["the width of a hand", "cm", ["kg", "l", "°C"]], ["the amount of water in a fish tank", "l", ["g", "cm", "m"]], ["the mass of a bag of sugar", "kg", ["ml", "cm", "°C"]],
  ["the length of a classroom", "m", ["g", "l", "°C"]], ["the mass of a paper clip", "g", ["m", "ml", "°C"]], ["the amount of water in a spoon", "ml", ["kg", "m", "cm"]],
  ["the temperature of hot soup", "°C", ["kg", "m", "ml"]], ["the height of a tree", "m", ["g", "l", "°C"]], ["the mass of a bicycle", "kg", ["ml", "cm", "°C"]], ["the length of a worm", "cm", ["kg", "l", "°C"]],
];
const WRONGU = [
  ["My pencil is 15 kg long.", "kg", ["kg", "kilograms", "kilogram"]], ["A cup holds 200 m of water.", "m", ["m", "metres", "metre"]], ["Today it is 30 cm outside.", "cm", ["cm", "centimetres", "centimetre"]],
  ["My brother is 2 l tall.", "l", ["l", "litres", "litre"]], ["A mango weighs 150 cm.", "cm", ["cm", "centimetres", "centimetre"]], ["The playground is 40 g long.", "g", ["g", "grams", "gram"]],
];
const TOOLQ = [
  ["how long a table is", ["ruler", "a ruler", "tape measure", "a tape measure", "metre stick", "a metre stick"]],
  ["how heavy a bag of rice is", ["scales", "weighing scales", "weighing scale", "a scale", "scale", "a weighing scale", "a set of scales"]],
  ["how hot the water is", ["thermometer", "a thermometer"]],
  ["how much milk is in a bottle", ["measuring jug", "jug", "a jug", "a measuring jug", "measuring cup", "a measuring cup"]],
];
const dayTable = (r) => { const days = ["Mon", "Tue", "Wed", "Thu"], tmp = new Set(); while (tmp.size < 4) tmp.add(r.int(22, 38)); const t = [...tmp]; return { days, t, table: tbl(["Day", "°C"], days.map((d, i) => [d, t[i]])) }; };
R4.t09 = [
  (r) => { const [n1] = names(r), a = r.int(20, 60), b = r.int(8, 30); return num(`A plant is ${a} cm tall. It grows ${b} cm more. How tall is ${n1}'s plant now?`, a + b, `${a} + ${b}`, "Growing more means add.", [`${a} + ${b} = ${a + b}.`], { unit: "cm" }); },
  (r) => { const a = r.int(60, 100), b = r.int(10, 45); return num(`A jug has ${a} ml of juice. ${b} ml is poured out. How much juice is left?`, a - b, `${a} - ${b}`, "Poured out means take away.", [`${a} − ${b} = ${a - b}.`], { unit: "ml" }); },
  (r) => { const t = r.pick([2, 5, 10]), k = r.int(3, 9); return num(`${k} bags of rice each weigh ${t} kg. How many kg do they weigh altogether?`, t * k, `${t} * ${k}`, "Equal groups.", [`${k} × ${t} = ${t * k}.`], { unit: "kg" }); },
  (r) => { const a = r.int(20, 28), b = r.int(a + 4, a + 12); return num(`At 8 o'clock it is ${a} °C. At noon it is ${b} °C. By how many degrees has it got warmer?`, b - a, `${b} - ${a}`, "Find the difference.", [`${b} − ${a} = ${b - a}.`], { unit: "°C" }); },
  (r) => { const [what, ans, wr] = r.pick(UNITQ); return ch(r, `Choose the best unit for ${what}.`, ans, wr, "Think about how big or small it is.", [`The best unit here is ${ans}.`]); },
  (r) => { const [what, ans, wr] = r.pick(UNITQ); return ch(r, `Which unit would you choose for ${what}?`, ans, wr, "Think about how big or small it is.", [`The best unit here is ${ans}.`]); },
  (r) => { const [n1] = names(r), [s, bad, alt] = r.pick(WRONGU); return word(`${n1} says: "${s}" Which unit is wrong? Write it.`, alt, "Does the unit fit what is being measured?", [`The unit ${bad} does not match what is measured.`, `The wrong unit is ${bad}.`]); },
  (r) => { const [what, ans] = r.pick(TOOLQ); return word(`Which tool would you use to measure ${what}? Write its name.`, ans, "Match the tool to what you measure.", [`To measure ${what}, use a ${ans[0]}.`]); },
  (r) => { const { days, t, table } = dayTable(r), hot = t.indexOf(Math.max(...t)); return word(`Look at the table. Which day was the hottest? Write the day.`, [days[hot], days[hot].toLowerCase(), { Mon: "monday", Tue: "tuesday", Wed: "wednesday", Thu: "thursday" }[days[hot]]], "Find the biggest temperature.", [`The biggest number is ${t[hot]} °C.`, `That is ${days[hot]}.`], { table }); },
  (r) => { const { t, table } = dayTable(r); return num(`Look at the table. How many degrees warmer is the hottest day than the coolest day?`, Math.max(...t) - Math.min(...t), `${Math.max(...t)} - ${Math.min(...t)}`, "Find the biggest and the smallest first.", [`Hottest: ${Math.max(...t)} °C. Coolest: ${Math.min(...t)} °C.`, `${Math.max(...t)} − ${Math.min(...t)} = ${Math.max(...t) - Math.min(...t)}.`], { table, unit: "°C" }); },
  (r) => { const x = r.shuffle([20, 25, 30, 40, 45, 50, 60, 65, 70, 80, 85, 90, 95]).slice(0, 3); return ch(r, `Which is the longest length?`, `1 m`, x.map((v) => `${v} cm`), "1 m is the same as 100 cm.", [`1 m = 100 cm.`, `Every other length is less than 100 cm.`, `So 1 m is the longest.`]); },
  (r) => { const v = r.int(4, 18) * 5; return ch(r, `Which of these is true about lengths?`, `1 m > ${v} cm`, [`1 m < ${v} cm`, `1 m = ${v} cm`, `1 m < 100 cm`], "1 m is the same as 100 cm.", [`1 m = 100 cm.`, `100 is more than ${v}, so 1 m > ${v} cm.`]); },
  (r) => { const base = r.int(5, 15) * 2; return num(`A thermometer scale goes up in 2s. The red line is at ${base} °C and then rises 3 marks. What does it show now?`, base + 6, `${base} + 3 * 2`, "Each mark is worth 2.", [`3 marks × 2 = 6.`, `${base} + 6 = ${base + 6}.`], { unit: "°C" }); },
  (r) => { const x = r.shuffle([12, 18, 25, 30, 36, 41, 47, 52, 60, 75]).slice(0, 3).sort((a, b) => a - b); return num(`Put ${x[1]} g, ${x[2]} g and ${x[0]} g in order, lightest first. What is the middle mass?`, x[1], `${x[1]}`, "Find the lightest and the heaviest first.", [`Lightest first: ${x[0]} g, ${x[1]} g, ${x[2]} g.`, `The middle one is ${x[1]} g.`], { unit: "g" }); },
  (r) => { const d = r.pick([2, 5, 10]), k = r.int(3, 9), n1 = names(r)[0]; return num(`${n1} cuts a ${d * k} cm ribbon into ${d} equal pieces. How long is each piece?`, k, `${d * k} // ${d}`, "Equal pieces means divide.", [`${d * k} ÷ ${d} = ${k}.`], { unit: "cm" }); },
  ...review("t04", "t05", "t06", "t07"),
];

// ---- t10 Telling the time
const pad = (m) => String(m).padStart(2, "0");
const fmtT = (mins) => { const h = Math.floor(mins / 60), m = mins % 60; return `${hh12(h)}:${pad(m)}`; };
R4.t10 = [
  (r) => { const h = r.int(1, 12), m = r.pick([5, 10, 15, 20, 25]); return num(`Look at the clock. How many minutes past the hour is it?`, m, `${m}`, "Count in 5s from the 12 to where the long hand points.", [`The long hand points to ${m / 5}.`, `${m / 5} × 5 = ${m}.`, `It is ${m} minutes past.`], { figure: clock(h, m), figureAlt: `A clock showing ${say(h, m)}.` }); },
  (r) => { const h = r.int(1, 12), m = r.pick([5, 10, 20, 25, 35, 40, 50, 55]), t = `${h}:${pad(m)}`; return ch(r, `Read the clock. Which time is shown?`, t, [`${hh12(h + 1)}:${pad(m)}`, `${hh12(h - 1)}:${pad(m)}`, `${h}:${pad(60 - m)}`], "The short red hand is the hour hand. Count the minutes in 5s.", [`The hour hand is just past ${h}.`, `The minute hand shows ${m} minutes.`, `The time is ${t}.`], { figure: clock(h, m), figureAlt: `A clock showing ${say(h, m)}.` }); },
  (r) => { const h = r.int(1, 12), d = r.int(2, 4); return num(`A film starts at ${h} o'clock. It lasts ${d} hours. At what hour does it end? (Write the hour number.)`, hh12(h + d), `(${h} + ${d} - 1) % 12 + 1`, "Count on round the clock.", [`${h} + ${d} = ${h + d}.`, h + d > 12 ? `After 12 the clock starts at 1 again: ${h + d} − 12 = ${h + d - 12}.` : `The film ends at ${h + d} o'clock.`]); },
  (r) => { const s = r.int(7, 9), e = r.int(2, 4); return num(`School starts at ${s} o'clock in the morning and ends at ${e} o'clock in the afternoon. How many hours is that?`, e + 12 - s, `${e} + 12 - ${s}`, "Count on to 12 noon first.", [`From ${s} to 12 is ${12 - s} hours.`, `From 12 to ${e} is ${e} hours.`, `${12 - s} + ${e} = ${e + 12 - s}.`]); },
  (r) => { const [n1] = names(r), m = r.int(10, 35); return num(`${n1} ran for 1 hour and ${m} minutes. How many minutes is that?`, 60 + m, `60 + ${m}`, "1 hour is 60 minutes.", [`1 hour = 60 minutes.`, `60 + ${m} = ${60 + m}.`]); },
  (r) => { const [n1] = names(r), s = r.int(8, 11); return num(`${n1} sleeps ${s} hours each night. How many hours is ${n1} awake in one day? (1 day = 24 hours)`, 24 - s, `24 - ${s}`, "A day has 24 hours.", [`24 − ${s} = ${24 - s}.`]); },
  (r) => { const [n1] = names(r), h = r.int(2, 10), q = r.next() < 0.5; return q ? word(`${n1} says quarter past ${h} is ${h}:45. Write the right time like this: ${h}:00.`, [`${h}:15`], "Quarter past is 15 minutes after the hour.", [`A quarter of an hour is 15 minutes.`, `Quarter past ${h} is ${h}:15.`]) : word(`${n1} says quarter to ${h + 1} is ${h + 1}:45. Write the right time like this: ${h}:00.`, [`${h}:45`], "Quarter to is 15 minutes before the next hour.", [`Quarter to ${h + 1} is 15 minutes before ${h + 1} o'clock.`, `That is ${h}:45.`]); },
  (r) => { const h = r.int(1, 12), m = r.pick([15, 30, 45]), a = m === 30 ? [`half past ${h}`, `half past ${words(h)}`] : m === 15 ? [`quarter past ${h}`, `quarter past ${words(h)}`] : [`quarter to ${hh12(h + 1)}`, `quarter to ${words(hh12(h + 1))}`]; return word(`The clock shows ${h}:${pad(m)}. Write the time in words.`, a, "Use half past, quarter past or quarter to.", [`${m} minutes is ${m === 30 ? "half an hour" : m === 15 ? "a quarter of an hour" : "a quarter of an hour before the next hour"}.`, `The time is ${a[0]}.`]); },
  (r) => { const n = r.int(3, 12); return ch(r, `Why is quarter to ${n} before ${n} o'clock?`, `Quarter to is 15 minutes before the hour, so ${n} o'clock has not come yet.`, [`Quarter to ${n} is 15 minutes after ${n} o'clock.`, `Quarter to always comes first in the day.`, `The hour hand is on ${n} at quarter to ${n}.`], "Think about where the long hand is.", [`At quarter to ${n} the long hand is on 9.`, `It still has 15 minutes to go to ${n} o'clock.`]); },
  (r) => { const x = r.shuffle([15, 20, 25, 30, 35, 40, 45, 50, 55]).slice(0, 3); return ch(r, `Which is the longest time?`, `1 hour`, x.map((v) => `${v} minutes`), "1 hour is 60 minutes.", [`1 hour = 60 minutes.`, `All the others are less than 60 minutes.`]); },
  (r) => { const h0 = r.int(8, 10), ds = [r.pick([30, 45, 60]), r.pick([15, 30, 45]), r.pick([30, 45, 60])], acts = r.shuffle(["Reading", "Maths", "Art", "Music", "Sport"]).slice(0, 3); let t = h0 * 60; const rows = ds.map((d, i) => { const s = t; t += d; return [acts[i], fmtT(s), fmtT(t)]; }); const k = r.int(0, 2); return num(`Look at the timetable. How many minutes does ${acts[k]} last?`, ds[k], `${ds[k]}`, "Count on from the start time to the end time.", [`${acts[k]} starts at ${rows[k][1]} and ends at ${rows[k][2]}.`, `That is ${ds[k]} minutes.`], { table: tbl(["Lesson", "Starts", "Ends"], rows) }); },
  (r) => { const h = r.int(1, 12), m = r.pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]); return num(`How many minutes is it from ${m} minutes past ${h} to ${hh12(h + 1)} o'clock?`, 60 - m, `60 - ${m}`, "There are 60 minutes in an hour.", [`60 − ${m} = ${60 - m}.`]); },
  (r) => { const h = r.int(1, 11); return ch(r, `A bus leaves at half past ${h}. It arrives 1 hour later. When does it arrive?`, `half past ${h + 1}`, [`${h + 1} o'clock`, `quarter past ${h + 1}`, `half past ${h}`], "1 hour later: the hour goes up by 1.", [`Add 1 hour to half past ${h}.`, `The minutes stay the same.`, `It arrives at half past ${h + 1}.`]); },
  ...review("t05", "t06", "t08", "t09"),
];

// ---- t11 Money
R4.t11 = [
  (r) => { const [n1] = names(r), a = r.int(1, 5), b = r.int(1, 4); return num(`${n1} has ${a} coins of ฿10 and ${b} coins of ฿5. How many baht is that?`, a * 10 + b * 5, `${a} * 10 + ${b} * 5`, "Count the tens first.", [`${a} × 10 = ${a * 10}.`, `${b} × 5 = ${b * 5}.`, `${a * 10} + ${b * 5} = ${a * 10 + b * 5}.`]); },
  (r) => { const [n1] = names(r), p = r.int(41, 96), what = r.pick(["ball", "game", "bag", "kite"]); return num(`A ${what} costs ฿${p}. ${n1} pays with a ฿100 note. How many baht is the change?`, 100 - p, `100 - ${p}`, "Count on from the price to 100.", [`฿100 − ฿${p} = ฿${100 - p}.`]); },
  (r) => { const a = r.int(5, 20), b = r.int(5, 25), c = r.int(5, 30); return num(`A pen costs ฿${a}, a ruler ฿${b} and a book ฿${c}. How many baht do all three cost?`, a + b + c, `${a} + ${b} + ${c}`, "Add two prices, then the third.", [`${a} + ${b} = ${a + b}.`, `${a + b} + ${c} = ${a + b + c}.`]); },
  (r) => { const [n1] = names(r), need = r.int(40, 90), have = r.int(15, need - 10); return num(`A bag costs ฿${need}. ${n1} has ฿${have}. How many more baht does ${n1} need?`, need - have, `${need} - ${have}`, "Find the gap.", [`฿${need} − ฿${have} = ฿${need - have}.`]); },
  (r) => { const [n1] = names(r), b = r.int(1, 4), c = r.int(1, 5); return num(`${n1} has a ฿20 note, ${b} coins of ฿5 and ${c} coins of ฿2. How many baht is that?`, 20 + b * 5 + c * 2, `20 + ${b} * 5 + ${c} * 2`, "Start with the note.", [`${b} × 5 = ${b * 5}.`, `${c} × 2 = ${c * 2}.`, `20 + ${b * 5} + ${c * 2} = ${20 + b * 5 + c * 2}.`]); },
  (r) => { const k = r.int(2, 5); return num(`How many 50 satang coins make ฿${k}? (2 coins of 50 satang make ฿1)`, 2 * k, `${k} * 2`, "Each baht is 2 coins.", [`${k} × 2 = ${2 * k}.`]); },
  (r) => { const [a, b] = names(r, 2), x1 = r.int(1, 3), x2 = r.int(2, 5), y1 = r.int(2, 4), y2 = r.int(2, 4), tx = x1 * 10 + x2, ty = y1 * 5 + y2 * 2; return tx === ty ? null : word(`Look at the table. Who has more money? Write the name.`, [tx > ty ? a : b, (tx > ty ? a : b).toLowerCase()], "Work out how much each child has.", [`${a}: ${x1} × 10 + ${x2} × 1 = ${tx} baht.`, `${b}: ${y1} × 5 + ${y2} × 2 = ${ty} baht.`, `${tx > ty ? a : b} has more.`], { table: tbl(["Name", "Coins"], [[a, `${x1} coins of ฿10 and ${x2} coins of ฿1`], [b, `${y1} coins of ฿5 and ${y2} coins of ฿2`]]) }); },
  (r) => { const a = r.int(1, 2), b = r.int(1, 2), c = r.int(1, 2), T = a * 10 + b * 5 + c * 2, show = (x, y, z, e = 0) => [...Array(x).fill("฿10"), ...Array(y).fill("฿5"), ...Array(z).fill("฿2"), ...(e ? ["฿1"] : [])].join(" + "); return ch(r, `Which coins make ฿${T}?`, show(a, b, c), [show(a, b, c + 1), show(a, b + 1, c), show(a, b, c, 1)], "Add up the coins in each choice.", [`${a} × ฿10 + ${b} × ฿5 + ${c} × ฿2 = ฿${T}.`, `The other choices add up to a different amount.`]); },
  (r) => { const [n1, n2] = names(r, 2), [a, b, k] = r.pick([[2, 5, 3], [5, 10, 3], [2, 5, 4]]); return ch(r, `${n1} has ${k} coins of ฿${a}. ${n2} has one coin of ฿${b}. Who has more money?`, `${n1}, because ${k} × ${a} = ${k * a}, which is more than ${b}.`, [`${n2}, because a ฿${b} coin is worth more than a ฿${a} coin.`, `They have the same amount.`, `${n2}, because one coin is easier to count.`], "Work out the total of each child.", [`${n1}: ${k} × ${a} = ${k * a} baht.`, `${n2}: ${b} baht.`, `${k * a} is more than ${b}.`]); },
  (r) => { const [n1] = names(r), a = r.int(15, 40), b = r.int(20, 50); return num(`${n1} buys a ฿${a} pen and a ฿${b} book. ${n1} pays with ฿100. How many baht is the change?`, 100 - a - b, `100 - ${a} - ${b}`, "Find the total cost first.", [`${a} + ${b} = ${a + b}.`, `100 − ${a + b} = ${100 - a - b}.`]); },
  (r) => { const [n1] = names(r), p = r.shuffle([6, 8, 12, 15, 18, 20, 24, 25]).slice(0, 4), it = ["Apple", "Banana", "Mango", "Milk"]; return num(`Look at the price list. ${n1} buys a banana and an apple, and pays ฿50. How many baht is the change?`, 50 - p[0] - p[1], `50 - ${p[0]} - ${p[1]}`, "Find the cost of both first.", [`Apple ฿${p[0]} + banana ฿${p[1]} = ฿${p[0] + p[1]}.`, `50 − ${p[0] + p[1]} = ${50 - p[0] - p[1]}.`], { table: tbl(["Item", "Price (baht)"], it.map((x, i) => [x, p[i]])) }); },
  (r) => { const p = r.shuffle([6, 8, 12, 15, 18, 20, 24, 25]).slice(0, 4), it = ["Apple", "Banana", "Mango", "Milk"], hi = Math.max(p[0], p[2]) === p[0] ? [0, 2] : [2, 0]; return p[0] === p[2] ? null : num(`Look at the price list. How many more baht is the ${it[hi[0]].toLowerCase()} than the ${it[hi[1]].toLowerCase()}?`, p[hi[0]] - p[hi[1]], `${p[hi[0]]} - ${p[hi[1]]}`, "Subtract the smaller price.", [`${p[hi[0]]} − ${p[hi[1]]} = ${p[hi[0]] - p[hi[1]]}.`], { table: tbl(["Item", "Price (baht)"], it.map((x, i) => [x, p[i]])) }); },
  (r) => { const [n1] = names(r), k = r.pick([5, 10]), w = r.int(3, 8); return num(`${n1} saves ฿${k} every week for ${w} weeks. How many baht is that?`, k * w, `${k} * ${w}`, "Equal groups: baht times weeks.", [`${w} × ${k} = ${k * w}.`]); },
  (r) => { const [n1] = names(r), a = r.int(20, 40), b = r.int(10, 30), c = r.int(15, a + b - 5); return num(`${n1} has ฿${a}. ${n1} earns ฿${b} for helping, then buys a toy for ฿${c}. How many baht are left?`, a + b - c, `${a} + ${b} - ${c}`, "Add what is earned. Take away what is spent.", [`${a} + ${b} = ${a + b}.`, `${a + b} − ${c} = ${a + b - c}.`]); },
  ...review("t05", "t06", "t07", "t09"),
];

// ---- t12 2D and 3D shapes
const RID2 = [
  ["I am a flat shape with 4 equal sides and 4 corners. What am I?", ["square", "a square"]],
  ["I am a flat shape with 3 sides and 3 corners. What am I?", ["triangle", "a triangle"]],
  ["I am a flat shape with 6 sides. What am I?", ["hexagon", "a hexagon"]],
  ["I am a flat shape with 8 sides. What am I?", ["octagon", "an octagon"]],
  ["I am a flat shape with 5 sides and 5 corners. What am I?", ["pentagon", "a pentagon"]],
];
const RID3 = [
  ["I am a solid shape with 1 curved face and no edges. What am I?", ["sphere", "a sphere", "ball"]],
  ["I am a solid shape with 2 flat circle faces and 1 curved face. What am I?", ["cylinder", "a cylinder"]],
  ["I am a solid shape with 6 faces. All my faces are squares. What am I?", ["cube", "a cube"]],
  ["I am a solid shape with 5 faces: 4 triangles and 1 square. What am I?", ["square-based pyramid", "square based pyramid", "pyramid", "a pyramid", "a square-based pyramid", "square pyramid"]],
  ["I am a solid shape with 1 flat circle face, 1 curved face and a point at the top. What am I?", ["cone", "a cone"]],
];
const CLAIMS = [
  ["A cube has 8 faces.", ["6", "six"]], ["A hexagon has 5 sides.", ["6", "six"]], ["A pentagon has 6 corners.", ["5", "five"]],
  ["A rectangle that is not a square has 4 lines of symmetry.", ["2", "two"]], ["A triangular prism has 6 faces.", ["5", "five"]], ["A square-based pyramid has 4 faces.", ["5", "five"]],
];
const OBJ4 = [["a brick", "cuboid"], ["a can of soup", "cylinder"], ["a wizard's hat", "cone"], ["an orange", "sphere"], ["a gift box with square sides", "cube"], ["a drum", "cylinder"], ["a football", "sphere"]];
R4.t12 = [
  (r) => { const [[s1, a], [s2, b]] = r.shuffle(S2).slice(0, 2); return num(`A ${s1} and a ${s2} are drawn next to each other. How many corners do the two shapes have altogether?`, a + b, `${a} + ${b}`, "A shape has as many corners as sides.", [`A ${s1} has ${a} corners.`, `A ${s2} has ${b} corners.`, `${a} + ${b} = ${a + b}.`]); },
  (r) => { const [[s1, a], [s2, b]] = r.shuffle(S3).slice(0, 2); return s1 === s2 ? null : num(`How many faces do a ${s1} and a ${s2} have altogether?`, a + b, `${a} + ${b}`, "Count the faces of each solid.", [`A ${s1} has ${a} faces.`, `A ${s2} has ${b} faces.`, `${a} + ${b} = ${a + b}.`]); },
  (r) => { const [s, f, e] = r.pick(S3); return num(`How many more edges than faces does a ${s} have?`, e - f, `${e} - ${f}`, "Find the edges and the faces first.", [`A ${s} has ${e} edges and ${f} faces.`, `${e} − ${f} = ${e - f}.`]); },
  (r) => { const [s, a] = r.pick(S2), k = r.int(2, 5); return num(`${k} ${s}s are drawn. How many sides do they have altogether?`, k * a, `${k} * ${a}`, "One shape has the same number of sides each time.", [`1 ${s} has ${a} sides.`, `${k} × ${a} = ${k * a}.`]); },
  (r) => { const [q, a] = r.pick(RID2); return word(q, a, "Count the sides and corners.", [`The shape with these facts is a ${a[0]}.`]); },
  (r) => { const [q, a] = r.pick(RID3); return word(q, a, "Think about the faces, edges and corners of solid shapes.", [`The solid shape with these facts is a ${a[0]}.`]); },
  (r) => { const [n1] = names(r), [c, a] = r.pick(CLAIMS); return word(`${n1} says: "${c}" Write the right number.`, a, "Check the number in the shape table in your head.", [`${n1} is wrong.`, `The right number is ${a[0]}.`]); },
  (r) => ch(r, `Which flat shape is one of the end faces of a triangular prism?`, `triangle`, [`circle`, `pentagon`, `hexagon`], "Look at the two matching ends of the prism.", [`The two ends of a triangular prism are triangles.`]),
  (r) => ch(r, `Why does a ball roll but a cube does not?`, `A ball has a curved surface. A cube has flat faces and edges.`, [`A ball is always lighter than a cube.`, `A ball has more faces than a cube.`, `A ball has more edges than a cube.`], "Think about the surface of each shape.", [`A ball is curved all over, so it rolls.`, `A cube has flat faces and edges, so it sits still.`]),
  (r) => ch(r, `Which solid shape has the most edges?`, `cube`, [`square-based pyramid`, `triangular prism`, `cylinder`], "Use the table of solid shapes.", [`A cube has 12 edges.`, `A pyramid has 8, a prism has 9 and a cylinder has 2.`]),
  (r) => { const [[s1, f1, e1, v1], [s2, f2, e2, v2]] = r.shuffle(S3).slice(0, 2), col = r.int(0, 2), vals = [[f1, e1, v1], [f2, e2, v2]]; const ans = vals[0][col]; const row = vals[0].map((v, i) => (i === col ? "?" : v)); return s1 === s2 ? null : num(`Look at the table. What number does the ? stand for?`, ans, `${ans}`, "Use what you know about this solid shape.", [`The ? is for the ${["faces", "edges", "vertices"][col]} of a ${s1}.`, `A ${s1} has ${ans} ${["faces", "edges", "vertices"][col]}.`], { table: tbl(["Solid", "Faces", "Edges", "Vertices"], [[s1, ...row], [s2, f2, e2, v2]]) }); },
  () => num(`A square and a rectangle that is not a square are drawn. How many lines of symmetry do they have altogether?`, 6, `4 + 2`, "A square has more lines of symmetry than a rectangle.", [`A square has 4 lines of symmetry.`, `A rectangle has 2.`, `4 + 2 = 6.`]),
  (r) => { const [n1] = names(r), a = r.int(2, 6), b = r.int(2, 6); return num(`${n1} draws ${a} squares and ${b} triangles. How many sides are there altogether?`, 4 * a + 3 * b, `4 * ${a} + 3 * ${b}`, "Work out the sides of the squares and the triangles. Then add.", [`${a} squares: ${a} × 4 = ${4 * a} sides.`, `${b} triangles: ${b} × 3 = ${3 * b} sides.`, `${4 * a} + ${3 * b} = ${4 * a + 3 * b}.`]); },
  (r) => { const [o, ans] = r.pick(OBJ4); return ch(r, `Which solid shape is like ${o}?`, ans, ["sphere", "cube", "cone", "cylinder", "cuboid"].filter((x) => x !== ans), "Think about flat faces and curved faces.", [`${o} is shaped like a ${ans}.`]); },
  ...review("t06", "t07", "t10", "t11"),
];

// ---- t13 Position, turns and patterns
const ord = (k) => ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th"][k];
const QW = ["", "a quarter turn", "a half turn", "a three-quarter turn"];
const CYC = ["red", "blue", "green", "yellow", "pink"];
R4.t13 = [
  (r) => { const [n1] = names(r), k = r.int(3, 9); return num(`${n1} is ${ord(k)} from the left in a line. How many children are on ${n1}'s left?`, k - 1, `${k} - 1`, "The children before her are on her left.", [`${n1} is number ${k}.`, `${k - 1} children are before ${n1}.`]); },
  (r) => { const [n1] = names(r), a = r.int(3, 6), b = r.int(3, 6); return num(`${n1} is ${ord(a)} from the front and ${ord(b)} from the back of a line. How many children are in the line?`, a + b - 1, `${a} + ${b} - 1`, "Do not count the same child twice.", [`${a} + ${b} = ${a + b}.`, `${n1} was counted twice, so take away 1.`, `${a + b} − 1 = ${a + b - 1}.`]); },
  (r) => { const [n1, n2] = names(r, 2), a = r.int(2, 4), b = r.int(a + 3, 9); return num(`In a line, ${n1} is ${ord(a)} and ${n2} is ${ord(b)} from the left. How many children stand between them?`, b - a - 1, `${b} - ${a} - 1`, "Do not count the two children themselves.", [`From ${ord(a)} to ${ord(b)} is ${b - a} steps.`, `${b - a} − 1 = ${b - a - 1} children between.`]); },
  (r) => { const k = r.int(2, 5); return num(`How many quarter turns make ${k} full turns?`, 4 * k, `${k} * 4`, "1 full turn is 4 quarter turns.", [`${k} × 4 = ${4 * k}.`]); },
  (r) => { const s = r.int(0, 3), q = r.int(1, 3), h = r.int(1, 3), idx = (s + q - h + 8) % 4; return q === h ? null : ch(r, `An arrow points ${DIRS[s]}. It makes ${QW[q]} clockwise, then ${QW[h]} anticlockwise. Where does it point now?`, DIRS[idx], DIRS.filter((x) => x !== DIRS[idx]), "Do one turn at a time. Clockwise goes up, right, down, left.", [`First turn: ${q} quarter${q > 1 ? "s" : ""} clockwise from ${DIRS[s]}.`, `Second turn: ${h} quarter${h > 1 ? "s" : ""} anticlockwise.`, `The arrow points ${DIRS[idx]}.`]); },
  (r) => ch(r, `Which turn ends in the same place as a three-quarter turn clockwise?`, `a quarter turn anticlockwise`, [`a quarter turn clockwise`, `a half turn anticlockwise`, `a three-quarter turn anticlockwise`], "Try it with an arrow pointing up.", [`Three quarters clockwise round a full circle.`, `The quarter that is left is a quarter turn the other way.`, `So it ends where a quarter turn anticlockwise ends.`]),
  (r) => { const a = r.int(2, 9), j = r.pick([2, 3, 4, 5]), k = r.int(5, 7); return num(`A pattern starts at ${a} and goes up by ${j} each time. What is number ${k} in the pattern?`, a + (k - 1) * j, `${a} + ${k - 1} * ${j}`, `You make ${k - 1} jumps.`, [`${k - 1} jumps of ${j} = ${(k - 1) * j}.`, `${a} + ${(k - 1) * j} = ${a + (k - 1) * j}.`]); },
  (r) => { const c = r.shuffle(CYC).slice(0, 3), n = r.int(7, 14); return word(`A necklace repeats the colours ${c.join(", ")} in that order. What colour is bead number ${n}?`, [c[(n - 1) % 3]], "Find the part that repeats. Count along it.", [`The pattern repeats every 3 beads.`, `Bead ${n} is bead ${((n - 1) % 3) + 1} of the pattern.`, `That is ${c[(n - 1) % 3]}.`]); },
  (r) => { const cyc = r.pick([["circle", "square"], ["circle", "square", "square"], ["star", "heart"]]), n = cyc.length * r.int(3, 5); return num(`A pattern repeats ${cyc.join(", ")}. How many ${cyc[0]}s are in the first ${n} shapes?`, (n / cyc.length) * cyc.filter((x) => x === cyc[0]).length, `${n} // ${cyc.length} * ${cyc.filter((x) => x === cyc[0]).length}`, "How many times does the repeating part fit?", [`The repeating part has ${cyc.length} shapes.`, `${n} ÷ ${cyc.length} = ${n / cyc.length} repeats.`, `Each repeat has ${cyc.filter((x) => x === cyc[0]).length} ${cyc[0]}${cyc.filter((x) => x === cyc[0]).length > 1 ? "s" : ""}.`]); },
  (r) => { const [n1] = names(r), s = r.pick([2, 3, 5]), a = s * r.int(1, 3), seq = [0, 1, 2, 3, 4].map((k) => a + k * s), h = r.int(1, 4); return word(`${n1} says the pattern ${seq.map((x, i) => (i === h ? x + 1 : x)).join(", ")} goes up in ${s}s. Which number is wrong? Write it.`, [String(seq[h] + 1)], "Check the jump between each pair of numbers.", [`Every jump should be ${s}.`, `${seq[h - 1]} + ${s} = ${seq[h]}, not ${seq[h] + 1}.`, `The wrong number is ${seq[h] + 1}.`]); },
  (r) => ch(r, `Why does a half turn end facing the same way, clockwise or anticlockwise?`, `Both go halfway round, so you end up facing the opposite way.`, [`Because a half turn is the same as a quarter turn.`, `Because clockwise and anticlockwise are always the same.`, `Because a half turn does not move you at all.`], "Imagine turning on the spot.", [`A half turn is halfway round the circle.`, `Going halfway round either way ends facing the opposite way.`]),
  (r) => { const [n1] = names(r), a = r.int(4, 7), b = r.int(2, 5), c = r.int(1, a - 1); return num(`${n1} starts at the star. ${n1} moves ${a} steps right, then ${b} steps up, then ${c} steps left. How many steps right of the star is ${n1} now?`, a - c, `${a} - ${c}`, "Only the right and left moves change this answer.", [`Right ${a}, then left ${c}.`, `${a} − ${c} = ${a - c}.`]); },
  (r) => { const a = r.int(2, 5), d = r.int(2, 4), dots = [1, 2, 3].map((n) => a + (n - 1) * d); return num(`Look at the table. A pattern of dots grows. How many dots are in pattern 5?`, a + 4 * d, `${a} + 4 * ${d}`, "Find how many dots are added each time.", [`The dots go up by ${d} each time.`, `Pattern 4: ${a + 3 * d}. Pattern 5: ${a + 4 * d}.`], { table: tbl(["Pattern", "Dots"], [[1, dots[0]], [2, dots[1]], [3, dots[2]]]) }); },
  (r) => { const [x, y, z] = r.shuffle(["cat", "dog", "rabbit", "duck", "frog", "fish"]).slice(0, 3); return ch(r, `The ${x} is above the ${y}. The ${y} is above the ${z}. Which animal is the lowest?`, z, [x, y, `we cannot tell`], "Put the animals in order from the top.", [`From the top: ${x}, ${y}, ${z}.`, `The ${z} is the lowest.`]); },
  ...review("t06", "t07", "t10", "t12"),
];

// ---- t14 Tally charts and pictograms
const CATS = [["cat", "dog", "fish", "rabbit"], ["red", "blue", "green", "yellow"], ["pizza", "rice", "noodles", "fruit"], ["football", "swimming", "running", "dancing"]];
const tallyData = (r) => { const cats = r.pick(CATS), s = new Set(); while (s.size < 4) s.add(r.int(3, 14)); const vals = [...s]; return { cats, vals, fig: tallySvg(cats.map((c, i) => [c, vals[i]])), alt: `A tally chart: ${cats.map((c, i) => `${c} ${vals[i]}`).join(", ")}.` }; };
const picData = (r) => { const cats = r.pick(CATS), s = r.pick([2, 5, 10]), st = cats.map(() => r.int(1, 6)); return { cats, s, st, table: tbl(["Choice", `Votes (each ⭐ = ${s} children)`], cats.map((c, i) => [c, "⭐".repeat(st[i])])) }; };
const tallyText = (n) => [...Array(Math.floor(n / 5)).fill("||||/"), ...(n % 5 ? ["|".repeat(n % 5)] : [])].join(" ");
R4.t14 = [
  (r) => { const { cats, vals, fig, alt } = tallyData(r), k = r.int(0, 3); return num(`Read the tally chart. How many votes did ${cats[k]} get?`, vals[k], `${vals[k]}`, "Each bundle of 5 counts as 5. Then add the other lines.", [`The bundles and lines for ${cats[k]} make ${vals[k]}.`], { figure: fig, figureAlt: alt }); },
  (r) => { const { cats, vals, fig, alt } = tallyData(r), o = cats.map((c, i) => [c, vals[i]]).sort((a, b) => b[1] - a[1]); return num(`Read the tally chart. How many more votes did ${o[0][0]} get than ${o[2][0]}?`, o[0][1] - o[2][1], `${o[0][1]} - ${o[2][1]}`, "Find both totals, then take away.", [`${o[0][0]}: ${o[0][1]}. ${o[2][0]}: ${o[2][1]}.`, `${o[0][1]} − ${o[2][1]} = ${o[0][1] - o[2][1]}.`], { figure: fig, figureAlt: alt }); },
  (r) => { const { cats, vals, fig, alt } = tallyData(r), m = vals.indexOf(Math.max(...vals)); return word(`Read the tally chart. Which choice got the most votes? Write it.`, [cats[m]], "Find the longest row.", [`The totals are ${cats.map((c, i) => `${c} ${vals[i]}`).join(", ")}.`, `The most votes: ${cats[m]}.`], { figure: fig, figureAlt: alt }); },
  (r) => { const { cats, vals, fig, alt } = tallyData(r), m = vals.indexOf(Math.min(...vals)); return word(`Read the tally chart. Which choice got the fewest votes? Write it.`, [cats[m]], "Find the shortest row.", [`The totals are ${cats.map((c, i) => `${c} ${vals[i]}`).join(", ")}.`, `The fewest votes: ${cats[m]}.`], { figure: fig, figureAlt: alt }); },
  (r) => { const { vals, fig, alt } = tallyData(r), S = vals.reduce((a, b) => a + b, 0); return num(`Read the tally chart. How many votes were there altogether?`, S, vals.join(" + "), "Find each row total. Then add them all.", [`${vals.join(" + ")} = ${S}.`], { figure: fig, figureAlt: alt }); },
  (r) => { const { cats, s, st, table } = picData(r), k = r.int(0, 3); return num(`Look at the pictogram. How many children chose ${cats[k]}?`, st[k] * s, `${st[k]} * ${s}`, "Read the key first.", [`Each ⭐ is ${s} children.`, `${st[k]} × ${s} = ${st[k] * s}.`], { table }); },
  (r) => { const { cats, s, st, table } = picData(r), k = r.int(0, 1), j = r.int(2, 3); return num(`Look at the pictogram. How many children chose ${cats[k]} or ${cats[j]}?`, (st[k] + st[j]) * s, `(${st[k]} + ${st[j]}) * ${s}`, "Add the stars, then use the key.", [`${st[k]} + ${st[j]} = ${st[k] + st[j]} stars.`, `${st[k] + st[j]} × ${s} = ${(st[k] + st[j]) * s}.`], { table }); },
  (r) => { const { cats, s, st, table } = picData(r), o = cats.map((c, i) => [c, st[i]]).sort((a, b) => b[1] - a[1]); return o[0][1] === o[3][1] ? null : num(`Look at the pictogram. How many more children chose ${o[0][0]} than ${o[3][0]}?`, (o[0][1] - o[3][1]) * s, `(${o[0][1]} - ${o[3][1]}) * ${s}`, "Find the difference in stars. Then use the key.", [`${o[0][1]} − ${o[3][1]} = ${o[0][1] - o[3][1]} stars.`, `${o[0][1] - o[3][1]} × ${s} = ${(o[0][1] - o[3][1]) * s}.`], { table }); },
  (r) => { const n = r.int(6, 14); return ch(r, `Which number does the tally ${tallyText(n)} show?`, n, [n + 1, n - 1, n + 5], "Each ||||/ bundle is 5.", [`${Math.floor(n / 5)} bundle${Math.floor(n / 5) > 1 ? "s" : ""} of 5 = ${Math.floor(n / 5) * 5}.`, `Add ${n % 5} single line${n % 5 === 1 ? "" : "s"}.`, `The tally shows ${n}.`]); },
  (r) => ch(r, `Why should you read the key of a pictogram first?`, `It tells you how many each picture stands for.`, [`It tells you which picture is the biggest.`, `It tells you who drew the pictogram.`, `It tells you the total at the bottom.`], "What would you not know without it?", [`The key tells what each picture is worth.`, `Without it you cannot read the amounts.`]),
  (r) => { const [n1] = names(r), s = r.pick([2, 5, 10]), k = r.int(3, 6); return num(`${n1} looks at a pictogram. The key says each ⭐ stands for ${s} children. There are ${k} ⭐ in a row. ${n1} says ${k} children. How many children is it really?`, s * k, `${s} * ${k}`, "Use the key.", [`${k} ⭐ × ${s} = ${s * k}.`, `It is ${s * k} children, not ${k}.`]); },
  (r) => { const cats = r.pick(CATS), s = new Set(); while (s.size < 4) s.add(r.int(3, 20)); const v = [...s], o = cats.map((c, i) => [c, v[i]]).sort((a, b) => b[1] - a[1]); return num(`Look at the table. How many fewer children chose ${o[3][0]} than ${o[0][0]}?`, o[0][1] - o[3][1], `${o[0][1]} - ${o[3][1]}`, "Take the smaller number from the bigger.", [`${o[0][0]}: ${o[0][1]}. ${o[3][0]}: ${o[3][1]}.`, `${o[0][1]} − ${o[3][1]} = ${o[0][1] - o[3][1]}.`], { table: tbl(["Choice", "Children"], cats.map((c, i) => [c, v[i]])) }); },
  (r) => ch(r, `A pictogram has no key. What is the problem?`, `We cannot tell how many each picture stands for.`, [`We cannot count the pictures.`, `We cannot tell which row is first.`, `The pictures must all be wrong.`], "What does the key tell us?", [`The key says what one picture is worth.`, `Without it the amounts are not clear.`]),
  ...review("t05", "t06", "t09", "t11", "t12"),
];

// ---- build the bank, write the file
const banks = {};
let seed = 4040;
for (const [id, makers] of Object.entries(R4)) {
  const r = rng(seed++ * 7919);
  banks[id] = { 4: fill(r, makers) };
}
for (const [id, b] of Object.entries(banks)) {
  const n = b[4].length, typed = b[4].filter((q) => q.kind !== "choice").length;
  console.log(`${id}: ${n} questions, ${typed} typed (${Math.round((typed / n) * 100)}%)`);
}
applyRounds("g1-math", banks);
