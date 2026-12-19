// Round 2 (core) and Round 3 (challenge) practice for g2-math, 20 questions each, answers computed.
//   node scripts/gen-rounds/g2-math.mjs   then   npm run verify:school -- g2-math
import { NAMES, choice, num, word, words, writeRounds } from "./lib.mjs";

/** Cycle through templates so a round uses every template; a template may return null to be skipped. */
const cyc = (cases) => {
  let k = 0;
  return (r) => {
    for (let i = 0; i < cases.length; i++) {
      const q = cases[k++ % cases.length](r);
      if (q) return q;
    }
    return null;
  };
};
const digits = (n) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
const plural = (n, s) => `${n} ${s}${n === 1 ? "" : "s"}`;
const w3 = (n) => {
  if (n === 1000) return "one thousand";
  const h = Math.floor(n / 100), rest = n % 100;
  return (h ? `${words(h)} hundred` : "") + (rest ? (h ? " and " : "") + words(rest) : "");
};
const wAns = (n) => {
  const s = w3(n);
  return [...new Set([s, s.replace(/ and /g, " "), s.replace(/-/g, " "), s.replace(/ and /g, " ").replace(/-/g, " ")])];
};
const nm = (r) => r.pick(NAMES);
const two = (r) => {
  const a = nm(r);
  let b = nm(r);
  while (b === a) b = nm(r);
  return [a, b];
};
const sgn = (a, b) => (a < b ? "<" : a > b ? ">" : "=");
const fx = (n, d) => `[[${n}/${d}]]`;

// number line svg with an arrow
const nlSvg = (lo, hi, minor, every, mark) => {
  const x = (v) => (20 + ((v - lo) / (hi - lo)) * 280).toFixed(1);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 80"><line x1="20" y1="45" x2="300" y2="45" stroke="#333" stroke-width="2"/>`;
  for (let v = lo; v <= hi; v += minor) {
    const big = (v - lo) % every === 0;
    s += `<line x1="${x(v)}" y1="${big ? 38 : 41}" x2="${x(v)}" y2="50" stroke="#333"/>`;
    if (big) s += `<text x="${x(v)}" y="66" font-size="11" text-anchor="middle" fill="#333">${v}</text>`;
  }
  return s + `<polygon points="${(+x(mark) - 6).toFixed(1)},8 ${(+x(mark) + 6).toFixed(1)},8 ${x(mark)},26" fill="#f2994a"/></svg>`;
};

// ---- t01 Hundreds, tens and ones
const PLACE = ["hundreds", "tens", "ones"];
const t01 = {
  2: cyc([
    (r) => {
      const n = r.int(101, 999), [h, t, o] = digits(n);
      if (new Set([h, t, o]).size < 3 || !t || !o) return null;
      const pos = r.int(0, 2), d = [h, t, o][pos], val = d * [100, 10, 1][pos];
      return choice(r, `What is the ${d} worth in ${n}?`, val, [d, d * 10, d * 100].filter((x) => x !== val), "Which column is the digit in?", [`The ${d} is in the ${PLACE[pos]} place.`, `So the ${d} is worth ${val}.`], { check: `${val}`, value: `${val}` });
    },
    (r) => {
      const n = r.int(101, 999), [h, t, o] = digits(n);
      return num(`${plural(h, "hundred")}, ${plural(t, "ten")} and ${plural(o, "one")} make ___.`, n, `${h} * 100 + ${t} * 10 + ${o}`, "A hundred is worth 100 and a ten is worth 10.", [`${h} hundreds = ${h * 100}. ${t} tens = ${t * 10}.`, `${h * 100} + ${t * 10} + ${o} = ${n}.`]);
    },
    (r) => {
      const n = r.int(101, 999), [h, t, o] = digits(n);
      if (!t || !o) return null;
      const parts = r.shuffle([`${h * 100}`, `${t * 10}`, `${o}`]);
      return num(`${parts.join(" + ")} = ___`, n, `${h * 100} + ${t * 10} + ${o}`, "Put the biggest part in the hundreds place.", [`${h * 100} is hundreds, ${t * 10} is tens, ${o} is ones.`, `${h * 100} + ${t * 10} + ${o} = ${n}.`]);
    },
    (r) => {
      const n = r.int(101, 999);
      return num(`Which digit is in the tens place of ${n}?`, digits(n)[1], `${n} // 10 % 10`, "The tens place is the middle digit.", [`Read ${n} from the left: hundreds, tens, ones.`, `The middle digit is ${digits(n)[1]}.`]);
    },
    (r) => {
      const n = r.int(111, 999), [h, t, o] = digits(n);
      if (t === o || !t || !o) return null;
      return choice(r, `Which number is ${w3(n)}?`, n, [h * 100 + o * 10 + t, h * 1000 + t * 10 + o, h * 100 + t], "Say the hundreds first, then the tens and ones.", [`${w3(n)} has ${h} hundreds, ${t} tens and ${o} ones.`, `The number is ${n}.`]);
    },
    (r) => {
      const n = r.int(101, 999);
      return word(`Write ${n} in words.`, wAns(n), "Say the hundreds first. Then the tens and ones.", [`${n} has ${digits(n)[0]} hundreds.`, n % 100 ? `Then say the rest: ${words(n % 100)}.` : `There are no tens or ones.`, `${n} is ${w3(n)}.`]);
    },
    (r) => {
      const n = r.int(101, 999);
      return num(`Write in numerals: ${w3(n)}.`, n, `${n}`, "Write the hundreds digit first.", [`The hundreds word gives the first digit.`, `${w3(n)} is ${n}.`]);
    },
    (r) => {
      const n = r.int(101, 999), [h, t, o] = digits(n);
      if (!t || !o) return null;
      const k = r.int(0, 2), parts = [`${h * 100}`, `${t * 10}`, `${o}`];
      const miss = parts[k];
      const sh = parts.map((p, i) => (i === k ? "___" : p)).join(" + ");
      return num(`${n} = ${sh}`, miss, `${n} - ${parts.filter((_, i) => i !== k).join(" - ")}`, "Split the number into hundreds, tens and ones.", [`${n} = ${h * 100} + ${t * 10} + ${o}.`, `The missing part is ${miss}.`]);
    },
    (r) => {
      const h = r.int(1, 9), o = r.int(1, 9);
      return num(`What number has ${plural(h, "hundred")}, 0 tens and ${plural(o, "one")}?`, h * 100 + o, `${h * 100} + ${o}`, "Zero tens means no tens at all.", [`${h} hundreds = ${h * 100}.`, `No tens, then ${o} ones.`, `The number is ${h * 100 + o}.`]);
    },
    (r) => {
      const d = r.int(1, 9), others = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== d));
      const [x, y] = others;
      return choice(r, `In which number is the ${d} worth ${d * 100}?`, d * 100 + x * 10 + y, [x * 100 + d * 10 + y, x * 100 + y * 10 + d, d * 10 + y], `Which number has the ${d} in the hundreds place?`, [`The ${d} must be in the hundreds place.`, `${d * 100 + x * 10 + y} has the ${d} there.`]);
    },
    (r) => {
      const n = r.int(101, 999), [h, t, o] = digits(n);
      if (new Set([h, t, o]).size < 3 || !t || !o) return null;
      return choice(r, `Which shows ${n} split into hundreds, tens and ones?`, `${h} hundreds + ${t} tens + ${o} ones`, [`${t} hundreds + ${h} tens + ${o} ones`, `${h} hundreds + ${o} tens + ${t} ones`, `${o} hundreds + ${t} tens + ${h} ones`], "Read the digits from the left.", [`${n}: the digits are ${h}, ${t} and ${o}.`, `That is ${h} hundreds, ${t} tens and ${o} ones.`]);
    },
    (r) => {
      const h = r.int(2, 9), t = r.int(1, 9), n = h * 100 + t * 10;
      return num(`${n} = ${h - 1} hundreds and ___ tens`, 10 + t, `(${n} - ${(h - 1) * 100}) // 10`, "Break one hundred into 10 tens.", [`${h - 1} hundreds = ${(h - 1) * 100}.`, `${n} − ${(h - 1) * 100} = ${n - (h - 1) * 100}.`, `${n - (h - 1) * 100} is ${10 + t} tens.`]);
    },
  ]),
  3: cyc([
    (r) => {
      const h = r.int(2, 8), t = r.int(10, 19), o = r.int(1, 9), n = h * 100 + t * 10 + o;
      return num(`${nm(r)} has ${plural(h, "hundred")}, ${t} tens and ${plural(o, "one")}. What is the number?`, n, `${h * 100} + ${t * 10} + ${o}`, "Count the tens as 10 each.", [`${h} hundreds = ${h * 100}.`, `${t} tens = ${t * 10}.`, `${h * 100} + ${t * 10} + ${o} = ${n}.`]);
    },
    (r) => {
      const [a, b, c] = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
      const s = [a, b, c].sort((x, y) => y - x);
      return num(`Make the biggest number with the digits ${a}, ${b} and ${c}. What is it?`, s[0] * 100 + s[1] * 10 + s[2], `${s[0]} * 100 + ${s[1]} * 10 + ${s[2]}`, "Put the biggest digit in the hundreds place.", [`Order the digits, biggest first: ${s.join(", ")}.`, `The number is ${s[0] * 100 + s[1] * 10 + s[2]}.`]);
    },
    (r) => {
      const [a, b, c] = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
      const s = [a, b, c].sort((x, y) => x - y);
      return num(`Make the smallest number with the digits ${a}, ${b} and ${c}. What is it?`, s[0] * 100 + s[1] * 10 + s[2], `${s[0]} * 100 + ${s[1]} * 10 + ${s[2]}`, "Put the smallest digit in the hundreds place.", [`Order the digits, smallest first: ${s.join(", ")}.`, `The number is ${s[0] * 100 + s[1] * 10 + s[2]}.`]);
    },
    (r) => {
      const n = r.int(11, 99) * 10;
      return num(`${n} = ___ tens`, n / 10, `${n} // 10`, "How many tens fit into all the hundreds and tens?", [`${n} has ${n / 100 | 0} hundreds and ${(n / 10) % 10} tens.`, `Each hundred is 10 tens.`, `${n} = ${n / 10} tens.`]);
    },
    (r) => {
      const h = r.int(1, 9), o = r.int(1, 9), n = h * 100 + o;
      return num(`${nm(r)} wrote "${w3(n)}" as ${h * 100 + o * 10}. What should it be?`, n, `${n}`, "Is there a tens part in this number?", [`${w3(n)} has no tens.`, `So the ones digit ${o} goes in the ones place, with a 0 in the tens place.`, `It should be ${n}.`]);
    },
    (r) => {
      const n = r.int(101, 999), [h, t, o] = digits(n);
      if (!t || !o || h === t) return null;
      return num(`In ${n}, add the worth of the ${h} and the worth of the ${t}.`, h * 100 + t * 10, `${h * 100} + ${t * 10}`, "Find what each digit is worth first.", [`The ${h} is worth ${h * 100}.`, `The ${t} is worth ${t * 10}.`, `${h * 100} + ${t * 10} = ${h * 100 + t * 10}.`]);
    },
    (r) => {
      const h = r.int(1, 7), k = r.int(1, 2);
      return num(`I have ${plural(h, "hundred")}. My tens digit is ${k} more than my hundreds digit. My ones digit is 0. What number am I?`, h * 100 + (h + k) * 10, `${h * 100} + ${(h + k) * 10}`, "Find the tens digit first.", [`The tens digit is ${h} + ${k} = ${h + k}.`, `${h} hundreds, ${h + k} tens and 0 ones.`, `I am ${h * 100 + (h + k) * 10}.`]);
    },
    (r) => {
      const n = r.int(210, 989), [h, t, o] = digits(n);
      if (!t || !o) return null;
      return choice(r, `Which is NOT another way to write ${n}?`, `${h} hundreds + ${t + 1} tens + ${o} ones`, [`${h - 1} hundreds + ${t + 10} tens + ${o} ones`, `${h} hundreds + ${t - 1} tens + ${o + 10} ones`, `${h * 100} + ${t * 10} + ${o}`], "Work out the value of each choice.", [`Each way must still make ${n}.`, `${h} hundreds + ${t + 1} tens + ${o} ones is ${n + 10}, not ${n}.`]);
    },
    (r) => {
      const h = r.int(2, 9), t = r.int(2, 9), o = r.int(2, 9), it = r.pick(["beads", "buttons", "shells", "stamps"]);
      return num(`A shop has ${h} boxes of 100 ${it}, ${t} bags of 10 ${it} and ${o} loose ones. How many ${it} is that?`, h * 100 + t * 10 + o, `${h * 100} + ${t * 10} + ${o}`, "A box is 100, a bag is 10.", [`${h} boxes = ${h * 100}.`, `${t} bags = ${t * 10}.`, `${h * 100} + ${t * 10} + ${o} = ${h * 100 + t * 10 + o}.`], { unit: it });
    },
    (r) => {
      const h = r.int(3, 9), t = r.int(1, 9), o = r.int(1, 9), n = h * 100 + t * 10 + o, a = h - r.int(1, 2);
      return num(`${n} = ${a} hundreds + ___ tens + ${o} ones`, (n - a * 100 - o) / 10, `(${n} - ${a * 100} - ${o}) // 10`, "How much is left for the tens?", [`${a} hundreds = ${a * 100}.`, `${n} − ${a * 100} − ${o} = ${n - a * 100 - o}.`, `${n - a * 100 - o} is ${(n - a * 100 - o) / 10} tens.`]);
    },
    (r) => {
      const h = r.int(1, 9), z = r.int(0, 1), t = z ? 0 : r.int(1, 9), o = z ? r.int(1, 9) : 0, n = h * 100 + t * 10 + o;
      return word(`Write ${n} in words.`, wAns(n), "Is there a tens part? Is there a ones part?", [`${n} has ${h} hundreds.`, t || o ? `Then ${words(t * 10 + o)}.` : "No tens and no ones.", `${n} is ${w3(n)}.`]);
    },
    (r) => {
      const n = r.int(120, 899), [h, t, o] = digits(n);
      if (new Set([h, t, o]).size < 3 || !t || !o || h > Math.max(t, o)) return null;
      return choice(r, `In ${n}, which digit is worth the most?`, h, [t, o], "Look at the place of each digit, not the size of the digit.", [`The ${h} is in the hundreds place: ${h * 100}.`, `The ${t} is worth only ${t * 10} and the ${o} only ${o}.`, `The digit worth the most is ${h}.`], { check: `${h * 100}`, value: `${h * 100}` });
    },
  ]),
};

// ---- t02 Compare, order and count in steps
const t02 = {
  2: cyc([
    (r) => { const n = r.int(100, 989); return num(`What is 10 more than ${n}?`, n + 10, `${n} + 10`, "Only the tens digit changes (sometimes the hundreds too).", [`10 more is one more ten.`, `${n} + 10 = ${n + 10}.`]); },
    (r) => { const n = r.int(200, 999); return num(`What is 100 less than ${n}?`, n - 100, `${n} - 100`, "Only the hundreds digit changes.", [`100 less is one hundred fewer.`, `${n} − 100 = ${n - 100}.`]); },
    (r) => { const n = r.int(100, 899); return num(`What is 100 more than ${n}?`, n + 100, `${n} + 100`, "The hundreds digit goes up by one.", [`100 more is one more hundred.`, `${n} + 100 = ${n + 100}.`]); },
    (r) => { const n = r.int(110, 999); return num(`What is 10 less than ${n}?`, n - 10, `${n} - 10`, "Take away one ten.", [`10 less is one ten fewer.`, `${n} − 10 = ${n - 10}.`]); },
    (r) => { const s = r.int(1, 15) * 4, st = 4; return num(`Count in 4s: ${s}, ${s + 4}, ${s + 8}, ___`, s + 12, `${s + 8} + 4`, "Add 4 each time.", [`Each number is 4 more.`, `${s + 8} + 4 = ${s + 12}.`]); },
    (r) => { const s = r.int(1, 12) * 8; return num(`Count in 8s: ${s}, ${s + 8}, ${s + 16}, ___`, s + 24, `${s + 16} + 8`, "Add 8 each time.", [`Each number is 8 more.`, `${s + 16} + 8 = ${s + 24}.`]); },
    (r) => { const st = r.pick([50, 100]), s = st * r.int(1, 5); return num(`Count in ${st}s: ${s}, ${s + st}, ${s + 2 * st}, ___`, s + 3 * st, `${s + 2 * st} + ${st}`, `Add ${st} each time.`, [`Each number is ${st} more.`, `${s + 2 * st} + ${st} = ${s + 3 * st}.`]); },
    (r) => { const st = r.pick([4, 8, 50, 100]), s = st * r.int(2, 6); return num(`Count back in ${st}s: ${s + 3 * st}, ${s + 2 * st}, ${s + st}, ___`, s, `${s + st} - ${st}`, `Take away ${st} each time.`, [`Each number is ${st} less.`, `${s + st} − ${st} = ${s}.`]); },
    (r) => { const a = r.int(100, 999), b = r.int(0, 1) ? Math.floor(a / 100) * 100 + r.int(0, 99) : r.int(100, 999); return a === b ? null : choice(r, `Which sign makes this true? ${a} ___ ${b}`, sgn(a, b), [">", "<", "="], "Compare the hundreds first.", [`Compare ${a} and ${b}.`, `${a} ${sgn(a, b)} ${b}.`]); },
    (r) => { const a = r.int(100, 999), b = r.int(100, 999), c = r.int(100, 999); return new Set([a, b, c]).size < 3 ? null : num(`Which is the greatest: ${a}, ${b} or ${c}?`, Math.max(a, b, c), `max(${a}, ${b}, ${c})`, "Look at the hundreds first.", [`Compare the hundreds, then the tens.`, `The greatest is ${Math.max(a, b, c)}.`]); },
    (r) => {
      const h = r.int(1, 8) * 100, v = [h + r.int(1, 9) * 10 + r.int(0, 9), h + r.int(1, 9) * 10 + r.int(0, 9), h + r.int(1, 9) * 10 + r.int(0, 9)];
      if (new Set(v).size < 3) return null;
      const asc = [...v].sort((x, y) => x - y), desc = [...asc].reverse(), mid = [asc[1], asc[0], asc[2]], odd = [asc[0], asc[2], asc[1]];
      return choice(r, `Which list is in order, smallest first?`, asc.join(", "), [desc.join(", "), mid.join(", "), odd.join(", ")], "Compare the tens when the hundreds are the same.", [`Put the smallest number first and the greatest last.`, `The order is ${asc.join(", ")}.`]);
    },
    (r) => {
      const lo = r.int(1, 8) * 100, k = r.pick([1, 2, 3, 4, 6, 7, 8, 9]), m = lo + k * 10;
      return num(`Look at the number line. What number does the arrow point to?`, m, `${m}`, "Count the small steps from the number on the left.", [`Each small step is 10.`, `The arrow is ${k} steps after ${lo}.`, `The arrow points to ${m}.`], { figure: nlSvg(lo, lo + 100, 10, 50, m), figureAlt: `A number line from ${lo} to ${lo + 100} with a mark every 10. Only ${lo}, ${lo + 50} and ${lo + 100} have numbers. An arrow points to one mark.` });
    },
    (r) => { const a = r.int(100, 999), b = r.int(100, 999); return a === b ? null : word(`Is ${a} greater or less than ${b}? Type one word.`, a > b ? ["greater", "greater than", "more", "bigger"] : ["less", "less than", "smaller", "fewer"], "Compare the hundreds first.", [`Compare ${a} with ${b}.`, `${a} is ${a > b ? "greater" : "less"} than ${b}.`]); },
  ]),
  3: cyc([
    (r) => { const n = r.int(100, 900); return num(`Start at ${n}. Add 100, then take away 10. Where do you stop?`, n + 90, `${n} + 100 - 10`, "Do one step at a time.", [`${n} + 100 = ${n + 100}.`, `${n + 100} − 10 = ${n + 90}.`]); },
    (r) => { const s = r.int(10, 20) * 8 - 16; return num(`Count in 8s: ${s}, ${s + 8}, ${s + 16}, ___`, s + 24, `${s + 16} + 8`, "Watch out when the hundreds digit changes.", [`Each number is 8 more.`, `${s + 16} + 8 = ${s + 24}.`]); },
    (r) => { const s = r.int(30, 60) * 4; return num(`Count back in 4s: ${s}, ${s - 4}, ${s - 8}, ___`, s - 12, `${s - 8} - 4`, "Take away 4 each time.", [`Each number is 4 less.`, `${s - 8} − 4 = ${s - 12}.`]); },
    (r) => {
      const st = r.pick([50, 100]), s = st * r.int(1, 4), seq = [s, s + st, s + 2 * st, s + 3 * st], bad = r.int(1, 3), wrongN = seq[bad] + r.pick([-10, 10, 20]);
      const shown = seq.map((v, i) => (i === bad ? wrongN : v));
      return choice(r, `${nm(r)} counts in ${st}s: ${shown.join(", ")}. Which number is wrong?`, wrongN, shown.filter((_, i) => i !== bad), `Each number should be ${st} more than the one before.`, [`Check each step: it must be +${st}.`, `${wrongN} should be ${seq[bad]}.`]);
    },
    (r) => {
      const a = r.int(2, 8) * 100 + r.int(0, 4) * 10, b = a + r.int(3, 9) * 10, x = a + r.int(5, b - a - 5);
      return choice(r, `Which number is between ${a} and ${b}?`, x, [a - 3, b + 3, b + 14], `The number is bigger than ${a} and smaller than ${b}.`, [`It must be greater than ${a}.`, `It must be less than ${b}.`, `${x} fits.`]);
    },
    (r) => {
      const h = r.int(1, 5), t = r.int(1, 8), o = r.int(1, 8), n = h * 100 + t * 10 + o, m = n + (r.int(0, 1) ? 7 : -7) + r.int(-2, 2);
      return choice(r, `Which sign goes in the gap? ${h * 100} + ${t * 10} + ${o} ___ ${m}`, sgn(n, m), [">", "<", "="], "Work out the left side first.", [`${h * 100} + ${t * 10} + ${o} = ${n}.`, `Compare ${n} and ${m}: ${n} ${sgn(n, m)} ${m}.`]);
    },
    (r) => { const a = r.int(300, 880), g = r.int(3, 9); return num(`How many whole numbers are between ${a} and ${a + g}?`, g - 1, `${g - 1}`, "Do not count the two end numbers.", [`The numbers after ${a} up to ${a + g - 1} are between.`, `That makes ${g - 1} numbers.`]); },
    (r) => {
      const lo = r.int(1, 8) * 100, k = r.pick([1, 2, 3, 4, 6, 7, 8, 9]), m = lo + k * 10;
      return num(`Look at the number line. What is 10 more than the number the arrow points to?`, m + 10, `${m} + 10`, "Read the arrow first.", [`The arrow points to ${m}.`, `${m} + 10 = ${m + 10}.`], { figure: nlSvg(lo, lo + 100, 10, 50, m), figureAlt: `A number line from ${lo} to ${lo + 100} with a mark every 10. Only ${lo}, ${lo + 50} and ${lo + 100} have numbers. An arrow points to one mark.` });
    },
    (r) => { const n = r.int(7, 12); return num(`Each spider has 8 legs. How many legs do ${n} spiders have? Count in 8s.`, n * 8, `${n} * 8`, "Count in 8s, one spider at a time.", [`Count in 8s ${n} times.`, `${n} × 8 = ${n * 8}.`]); },
    (r) => { const s = r.int(2, 8) * 50, k = r.int(4, 6); return num(`${nm(r)} counts in 50s. The first number is ${s}. What is the ${k}th number?`, s + (k - 1) * 50, `${s} + ${(k - 1) * 50}`, "Count on in 50s from the first number.", [`The first number is ${s}.`, `${k - 1} more steps of 50 is ${(k - 1) * 50}.`, `${s} + ${(k - 1) * 50} = ${s + (k - 1) * 50}.`]); },
    (r) => {
      const v = r.shuffle([r.int(100, 400), r.int(401, 600), r.int(601, 800), r.int(801, 999)]), asc = [...v].sort((x, y) => x - y), desc = [...asc].reverse();
      return choice(r, `Which list is in order, greatest first?`, desc.join(", "), [asc.join(", "), [desc[1], desc[0], desc[2], desc[3]].join(", "), [desc[0], desc[1], desc[3], desc[2]].join(", ")], "Start with the number that has the most hundreds.", [`Put the greatest first.`, `The order is ${desc.join(", ")}.`]);
    },
    (r) => { const a = r.int(300, 900), b = a + (r.int(0, 1) ? -1 : 1) * r.int(5, 50); return word(`Complete with a word: ${a} is ___ than ${b}. Use greater or less.`, a > b ? ["greater", "bigger", "more"] : ["less", "smaller", "fewer"], "Compare the hundreds, then the tens.", [`Compare ${a} with ${b}.`, `${a} is ${a > b ? "greater" : "less"} than ${b}.`]); },
    (r) => { const n = r.int(120, 880); return num(`I am 100 more than ${n}. I am also 10 less than ${n + 110}. What number am I?`, n + 100, `${n} + 100`, "Use the first clue to find the number.", [`${n} + 100 = ${n + 100}.`, `Check: ${n + 110} − 10 = ${n + 100}.`, `I am ${n + 100}.`]); },
  ]),
};

// ---- t03 Adding and taking away in your head
const rndN = (r, lo = 110, hi = 989) => r.int(lo, hi);
const t03 = {
  2: cyc([
    (r) => { const o = r.int(0, 5), n = r.int(10, 98) * 10 + o, d = r.int(1, 9 - o); return num(`${n} + ${d} = ___`, n + d, `${n} + ${d}`, "Add the ones.", [`${o} + ${d} = ${o + d} ones.`, `${n} + ${d} = ${n + d}.`]); },
    (r) => { const t = r.int(0, 5), n = r.int(1, 9) * 100 + t * 10 + r.int(0, 9), k = r.int(1, 9 - t); return num(`${n} + ${k * 10} = ___`, n + k * 10, `${n} + ${k * 10}`, "Add the tens. The ones stay the same.", [`${k * 10} is ${k} tens.`, `${n} + ${k * 10} = ${n + k * 10}.`]); },
    (r) => { const h = r.int(1, 5), n = h * 100 + r.int(0, 99), k = r.int(1, 9 - h); return num(`${n} + ${k * 100} = ___`, n + k * 100, `${n} + ${k * 100}`, "Add the hundreds. The rest stays the same.", [`${k * 100} is ${k} hundreds.`, `${n} + ${k * 100} = ${n + k * 100}.`]); },
    (r) => { const o = r.int(6, 9), n = r.int(10, 98) * 10 + o, d = r.int(1, o); return num(`${n} − ${d} = ___`, n - d, `${n} - ${d}`, "Take away from the ones.", [`${o} − ${d} = ${o - d} ones.`, `${n} − ${d} = ${n - d}.`]); },
    (r) => { const t = r.int(4, 9), n = r.int(1, 9) * 100 + t * 10 + r.int(0, 9), k = r.int(1, t); return num(`${n} − ${k * 10} = ___`, n - k * 10, `${n} - ${k * 10}`, "Take away the tens. The ones stay the same.", [`${k * 10} is ${k} tens.`, `${n} − ${k * 10} = ${n - k * 10}.`]); },
    (r) => { const h = r.int(4, 9), n = h * 100 + r.int(0, 99), k = r.int(1, h - 1); return num(`${n} − ${k * 100} = ___`, n - k * 100, `${n} - ${k * 100}`, "Take away the hundreds.", [`${k * 100} is ${k} hundreds.`, `${n} − ${k * 100} = ${n - k * 100}.`]); },
    (r) => { const o = r.int(3, 8), n = r.int(10, 98) * 10 + o, d = r.int(10 - o, 9); return num(`${n} + ${d} = ___`, n + d, `${n} + ${d}`, `Make the next ten first.`, [`${n} + ${10 - o} = ${n + 10 - o}.`, `${d} − ${10 - o} = ${d - 10 + o} left to add.`, `${n + 10 - o} + ${d - 10 + o} = ${n + d}.`]); },
    (r) => { const o = r.int(1, 5), n = r.int(11, 98) * 10 + o, d = r.int(o + 1, 9); return num(`${n} − ${d} = ___`, n - d, `${n} - ${d}`, "Take away to the ten first.", [`${n} − ${o} = ${n - o}.`, `${d} − ${o} = ${d - o} left to take away.`, `${n - o} − ${d - o} = ${n - d}.`]); },
    (r) => { const a = r.int(3, 9), b = r.int(11 - a > 2 ? 11 - a : 2, 9), s = a + b, k = r.pick([10, 100]); return s < 11 ? null : num(`${a} + ${b} = ${s}, so ${a * k} + ${b * k} = ___`, s * k, `${s * k}`, "Use the fact you know. Think of tens or hundreds.", [`${a} tens (or hundreds) plus ${b} is ${s}.`, `${a * k} + ${b * k} = ${s * k}.`]); },
    (r) => { const a = r.int(3, 9), s = r.int(a + 2, 18), k = r.pick([10, 100]); return s - a > 9 || s < 11 ? null : num(`${s} − ${a} = ${s - a}, so ${s * k} − ${a * k} = ___`, (s - a) * k, `${(s - a) * k}`, "Use the fact you know.", [`${s} − ${a} = ${s - a}.`, `${s * k} − ${a * k} = ${(s - a) * k}.`]); },
    (r) => {
      const a = r.int(110, 480), b = r.int(110, 480), ra = Math.round(a / 100) * 100, rb = Math.round(b / 100) * 100;
      if (Math.abs((a % 100) - 50) < 15 || Math.abs((b % 100) - 50) < 15 || a % 100 < 10 || b % 100 < 10) return null;
      const est = ra + rb;
      return choice(r, `Which is the best estimate for ${a} + ${b}?`, est, [est + 100, est - 100, est + 200], "Round each number to the nearest hundred first.", [`${a} is close to ${ra}. ${b} is close to ${rb}.`, `${ra} + ${rb} = ${est}.`]);
    },
    (r) => { const n = rndN(r, 150, 700), d = r.int(2, 4) * 10; return num(`${nm(r)} has ${n} marbles. A friend gives ${d} more. How many marbles now?`, n + d, `${n} + ${d}`, "Adding means more.", [`${n} + ${d} = ${n + d}.`, `There are ${n + d} marbles.`], { unit: "marbles" }); },
  ]),
  3: cyc([
    (r) => { const n = rndN(r, 200, 700); return num(`Start at ${n}. Add 200, then take away 30. Where do you stop?`, n + 170, `${n} + 200 - 30`, "Do one step at a time.", [`${n} + 200 = ${n + 200}.`, `${n + 200} − 30 = ${n + 170}.`]); },
    (r) => { const x = r.int(4, 9), y = r.int(11 - x, 9), n = r.int(1, 7) * 100 + x * 10 + r.int(0, 9); return num(`${x} + ${y} = ${x + y}, so ${n} + ${y * 10} = ___`, n + y * 10, `${n} + ${y * 10}`, "Add the tens. You may make a new hundred.", [`${x} tens + ${y} tens = ${x + y} tens.`, `${n} + ${y * 10} = ${n + y * 10}.`]); },
    (r) => { const x = r.int(1, 7), y = r.int(x + 1, 9), n = r.int(3, 9) * 100 + x * 10 + r.int(0, 9); return num(`${n} − ${y * 10} = ___`, n - y * 10, `${n} - ${y * 10}`, "Take away the tens. You may need to break a hundred.", [`${x} tens is less than ${y} tens, so use one hundred.`, `${n} − ${y * 10} = ${n - y * 10}.`]); },
    (r) => {
      const a = r.int(111, 489), b = r.int(111, 489), ra = Math.round(a / 100) * 100, rb = Math.round(b / 100) * 100;
      if (Math.abs((a % 100) - 50) < 15 || Math.abs((b % 100) - 50) < 15 || a % 100 < 10 || b % 100 < 10) return null;
      return choice(r, `Which calculation gives the best estimate for ${a} + ${b}?`, `${ra} + ${rb}`, [`${ra + 100} + ${rb}`, `${ra} + ${rb + 100}`, `${ra - 100} + ${rb}`], "Round each number to the nearest hundred.", [`${a} rounds to ${ra}.`, `${b} rounds to ${rb}.`, `So the estimate is ${ra} + ${rb}.`]);
    },
    (r) => { const a = r.int(321, 689), b = r.int(121, 399), ra = Math.round(a / 100) * 100, rb = Math.round(b / 100) * 100; return Math.abs((a % 100) - 50) < 15 || Math.abs((b % 100) - 50) < 15 || a % 100 < 10 || b % 100 < 10 ? null : num(`Round each number to the nearest 100, then add to estimate: ${a} + ${b}.`, ra + rb, `${ra} + ${rb}`, "Is each number nearer to the hundred below or above?", [`${a} rounds to ${ra}. ${b} rounds to ${rb}.`, `${ra} + ${rb} = ${ra + rb}.`]); },
    (r) => { const a = r.int(21, 49), b = r.int(21, 49), [n] = two(r); return choice(r, `${n} says ${a} + ${b} = ${a + b}, so ${a * 10} + ${b * 10} = ${(a + b) * 10 - 100}. What is the right answer?`, (a + b) * 10, [(a + b) * 10 - 100, (a + b) * 100, (a + b) * 10 + 100], `Check the fact, then use it with tens.`, [`${a} + ${b} = ${a + b}.`, `So ${a * 10} + ${b * 10} = ${(a + b) * 10}.`], { check: `${(a + b) * 10}`, value: `${(a + b) * 10}` }); },
    (r) => { const n = rndN(r, 300, 800), x = r.int(2, 5) * 100, y = r.int(2, 6) * 10; return num(`A baker has ${n} buns. She sells ${x}, then ${y} more. How many are left?`, n - x - y, `${n} - ${x} - ${y}`, "Take away in two steps.", [`${n} − ${x} = ${n - x}.`, `${n - x} − ${y} = ${n - x - y}.`], { unit: "buns" }); },
    (r) => { const a = r.int(11, 29) * 10 + r.int(0, 9), k = r.int(2, 6) * 100, s = r.int(2, 5) * 10; return num(`${a} + ___ = ${a + k + s}`, k + s, `${k + s}`, "Find the gap between the two numbers.", [`${a + k + s} − ${a} = ${k + s}.`, `So ${a} + ${k + s} = ${a + k + s}.`]); },
    (r) => { const a = r.int(3, 6) * 100 + r.int(1, 9) * 10 + r.int(1, 9), k = r.int(1, 2) * 100, s = r.int(1, 8) * 10; return num(`___ − ${k + s} = ${a}`, a + k + s, `${a + k + s}`, "Use the opposite: add.", [`Opposite of − ${k + s} is + ${k + s}.`, `${a} + ${k + s} = ${a + k + s}.`]); },
    (r) => { const a = r.int(6, 9), s = r.int(a + 3, 17), k = r.pick([10, 100]); return s - a > 9 || s - a < 3 ? null : num(`${s * k} − ${a * k} = ___`, (s - a) * k, `${(s - a) * k}`, `Use ${s} − ${a}.`, [`${s} − ${a} = ${s - a}.`, `${s * k} − ${a * k} = ${(s - a) * k}.`]); },
    (r) => { const n = r.int(4, 8) * 100 + r.int(1, 9) * 10 + r.int(1, 9), k = r.int(1, 3) * 100, [p, q] = two(r); return num(`${p} has ฿${n}. ${q} has ฿${k} less. How much does ${q} have?`, n - k, `${n} - ${k}`, "Less means take away.", [`${n} − ${k} = ${n - k}.`, `${q} has ฿${n - k}.`], { unit: "baht" }); },
  ]),
};

// ---- t04 Column addition
const carries = (a, b) => {
  const c1 = (a % 10) + (b % 10) >= 10 ? 1 : 0;
  const c2 = (Math.floor(a / 10) % 10) + (Math.floor(b / 10) % 10) + c1 >= 10 ? 1 : 0;
  return [c1, c2];
};
const pairAdd = (r, w1, w2, lo = 100, hi = 900) => {
  for (let i = 0; i < 800; i++) {
    const a = r.int(lo, hi), b = r.int(lo, hi);
    if (a + b > 999 || a % 100 === 0 || b % 100 === 0) continue;
    const [c1, c2] = carries(a, b);
    if (c1 === w1 && c2 === w2) return [a, b];
  }
  return null;
};
const addStory = (r, a, b) => {
  const [p, q] = two(r);
  return r.pick([
    [`A shop sells ${a} red pens and ${b} blue pens. How many pens in all?`, "pens"],
    [`${p} has ${a} stamps. ${q} has ${b}. How many stamps together?`, "stamps"],
    [`A bus carries ${a} people in the morning and ${b} in the afternoon. How many people in all?`, "people"],
    [`A baker makes ${a} buns on Monday and ${b} on Tuesday. How many buns?`, "buns"],
    [`A farm has ${a} hens and ${b} ducks. How many birds are there?`, "birds"],
    [`${p} counts ${a} red beads and ${b} green beads. How many beads?`, "beads"],
  ]);
};
const t04 = {
  2: cyc([
    (r) => { const p = pairAdd(r, 0, 0); return p && num(`${p[0]} + ${p[1]} = ___`, p[0] + p[1], `${p[0]} + ${p[1]}`, "Start with the ones column.", [`Ones, tens and hundreds each add up with no exchange.`, `${p[0]} + ${p[1]} = ${p[0] + p[1]}.`]); },
    (r) => { const p = pairAdd(r, 1, 0); return p && num(`${p[0]} + ${p[1]} = ___`, p[0] + p[1], `${p[0]} + ${p[1]}`, "The ones make more than 9. Exchange 10 ones for 1 ten.", [`Ones: ${p[0] % 10} + ${p[1] % 10} = ${(p[0] % 10) + (p[1] % 10)}. Write ${((p[0] % 10) + (p[1] % 10)) % 10} and carry 1 ten.`, `Then add the tens and hundreds.`, `${p[0]} + ${p[1]} = ${p[0] + p[1]}.`]); },
    (r) => { const p = pairAdd(r, 0, 1); return p && num(`${p[0]} + ${p[1]} = ___`, p[0] + p[1], `${p[0]} + ${p[1]}`, "The tens make more than 9. Exchange 10 tens for 1 hundred.", [`Ones: ${p[0] % 10} + ${p[1] % 10} = ${(p[0] % 10) + (p[1] % 10)}.`, `Tens: ${Math.floor(p[0] / 10) % 10} + ${Math.floor(p[1] / 10) % 10} = ${(Math.floor(p[0] / 10) % 10) + (Math.floor(p[1] / 10) % 10)}. Carry 1 hundred.`, `${p[0]} + ${p[1]} = ${p[0] + p[1]}.`]); },
    (r) => { const p = pairAdd(r, 1, 1); return p && num(`${p[0]} + ${p[1]} = ___`, p[0] + p[1], `${p[0]} + ${p[1]}`, "Exchange in the ones column and in the tens column.", [`Ones: ${p[0] % 10} + ${p[1] % 10} = ${(p[0] % 10) + (p[1] % 10)}. Carry 1 ten.`, `Tens: ${Math.floor(p[0] / 10) % 10} + ${Math.floor(p[1] / 10) % 10} + 1 = ${(Math.floor(p[0] / 10) % 10) + (Math.floor(p[1] / 10) % 10) + 1}. Carry 1 hundred.`, `${p[0]} + ${p[1]} = ${p[0] + p[1]}.`]); },
    (r) => { const p = pairAdd(r, 1, 0, 110, 600); if (!p) return null; const [s, u] = addStory(r, p[0], p[1]); return num(s, p[0] + p[1], `${p[0]} + ${p[1]}`, "Add the two numbers.", [`${p[0]} + ${p[1]} = ${p[0] + p[1]}.`, `The answer is ${p[0] + p[1]} ${u}.`], { unit: u }); },
    (r) => {
      const p = pairAdd(r, r.int(0, 1), r.int(0, 1)); if (!p) return null;
      const S = p[0] + p[1];
      return choice(r, `What is ${p[0]} + ${p[1]}?`, S, [S - 10, S + 10, S - 100, S + 100], "Add the ones, then the tens, then the hundreds.", [`Add in columns.`, `${p[0]} + ${p[1]} = ${S}.`], { check: `${p[0]} + ${p[1]}`, value: `${S}` });
    },
    (r) => { const p = pairAdd(r, 1, r.int(0, 1)); return p && num(`In ${p[0]} + ${p[1]}, what digit do you write in the ones column of the answer?`, (p[0] + p[1]) % 10, `(${p[0]} + ${p[1]}) % 10`, "Add the ones. Keep only the ones of that answer.", [`${p[0] % 10} + ${p[1] % 10} = ${(p[0] % 10) + (p[1] % 10)}.`, `Write ${(p[0] + p[1]) % 10} and carry 1 ten.`]); },
    (r) => { const p = pairAdd(r, 1, 1); return p && num(`In ${p[0]} + ${p[1]}, what digit do you write in the tens column of the answer?`, Math.floor((p[0] + p[1]) / 10) % 10, `(${p[0]} + ${p[1]}) // 10 % 10`, "Remember the 1 ten you carried.", [`Tens: ${Math.floor(p[0] / 10) % 10} + ${Math.floor(p[1] / 10) % 10} + 1 carried.`, `Write ${Math.floor((p[0] + p[1]) / 10) % 10} in the tens column.`]); },
    () => word("Which column do you add first in a column sum?", ["ones", "the ones", "ones column", "the ones column", "ones place", "the ones place"], "Start on the right.", ["We always start on the right.", "The right column is the ones column."]),
    (r) => { const p = pairAdd(r, 0, 1, 200, 800); if (!p) return null; const [s, u] = addStory(r, p[0], p[1]); return num(s, p[0] + p[1], `${p[0]} + ${p[1]}`, "Add the two numbers. You may carry.", [`${p[0]} + ${p[1]} = ${p[0] + p[1]}.`, `The answer is ${p[0] + p[1]} ${u}.`], { unit: u }); },
    (r) => { const p = pairAdd(r, 1, 1, 100, 600); if (!p) return null; const [s, u] = addStory(r, p[0], p[1]); return num(s, p[0] + p[1], `${p[0]} + ${p[1]}`, "Carry when a column has 10 or more.", [`${p[0]} + ${p[1]} = ${p[0] + p[1]}.`, `The answer is ${p[0] + p[1]} ${u}.`], { unit: u }); },
  ]),
  3: cyc([
    (r) => { const p = pairAdd(r, 1, 1, 300, 650); return p && num(`${p[0]} + ${p[1]} = ___`, p[0] + p[1], `${p[0]} + ${p[1]}`, "Carry from the ones and from the tens.", [`Ones: ${p[0] % 10} + ${p[1] % 10}. Carry 1 ten.`, `Tens: add the tens and the carried ten. Carry 1 hundred.`, `${p[0]} + ${p[1]} = ${p[0] + p[1]}.`]); },
    (r) => {
      for (let i = 0; i < 200; i++) {
        const a = r.int(100, 450), b = r.int(100, 450), c = r.int(50, 400);
        if (a + b + c > 999) continue;
        return num(`A shop sold ${a} eggs on Monday, ${b} on Tuesday and ${c} on Wednesday. How many eggs in all?`, a + b + c, `${a} + ${b} + ${c}`, "Add two numbers, then add the third.", [`${a} + ${b} = ${a + b}.`, `${a + b} + ${c} = ${a + b + c}.`], { unit: "eggs" });
      }
      return null;
    },
    (r) => {
      const p = pairAdd(r, 1, r.int(0, 1), 200, 700); if (!p) return null;
      const S = p[0] + p[1], [n] = two(r);
      return choice(r, `${n} says ${p[0]} + ${p[1]} = ${S - 10}. What is the right answer?`, S, [S - 10, S + 10, S - 100, S + 100].filter((x) => x !== S - 10).slice(0, 2).concat([S - 10]), "Check the ones column. Did 10 ones move to the tens?", [`The ones make ${(p[0] % 10) + (p[1] % 10)}, so 1 ten moves over.`, `${n} forgot that ten.`, `${p[0]} + ${p[1]} = ${S}.`], { check: `${p[0]} + ${p[1]}`, value: `${S}` });
    },
    (r) => { const a = r.int(111, 399), k = r.int(21, 99); return num(`A class collects ${a} bottle tops in week 1. In week 2 it collects ${k} more than in week 1. How many in all?`, a + a + k, `${a} + ${a} + ${k}`, "Find week 2 first.", [`Week 2: ${a} + ${k} = ${a + k}.`, `All: ${a} + ${a + k} = ${a + a + k}.`], { unit: "bottle tops" }); },
    (r) => { const a = r.int(1, 6), d = r.int(1, 9), o = r.int(1, 9), b = r.int(100, 399), S = a * 100 + d * 10 + o + b; return S > 999 || S % 100 === 0 ? null : num(`The digit ? is missing: ${a}?${o} + ${b} = ${S}. What is the digit?`, d, `${d}`, "Take the other number away from the total.", [`${S} − ${b} = ${a * 100 + d * 10 + o}.`, `So the first number is ${a * 100 + d * 10 + o}.`, `The missing digit is ${d}.`]); },
    (r) => { const p = pairAdd(r, r.int(0, 1), r.int(0, 1), 150, 500); if (!p) return null; return num(`A bike costs ฿${p[0]} and a helmet costs ฿${p[1]}. How much for both?`, p[0] + p[1], `${p[0]} + ${p[1]}`, "Add the two prices.", [`${p[0]} + ${p[1]} = ${p[0] + p[1]}.`, `Both cost ฿${p[0] + p[1]}.`], { unit: "baht" }); },
    (r) => {
      const c = pairAdd(r, 1, 1, 100, 600), x = pairAdd(r, 0, 0, 100, 600), y = pairAdd(r, 1, 0, 100, 600), z = pairAdd(r, 0, 1, 100, 600);
      if (!c || !x || !y || !z) return null;
      return choice(r, `Which sum needs an exchange in the ones AND in the tens?`, `${c[0]} + ${c[1]}`, [`${x[0]} + ${x[1]}`, `${y[0]} + ${y[1]}`, `${z[0]} + ${z[1]}`], "Add the ones and the tens in each sum.", [`${c[0]} + ${c[1]}: ones and tens both pass 9.`, `The other sums do not exchange in both places.`]);
    },
    (r) => { const p = pairAdd(r, 1, 1, 250, 650); return p && num(`What digit goes in the hundreds column of the answer to ${p[0]} + ${p[1]}?`, Math.floor((p[0] + p[1]) / 100), `(${p[0]} + ${p[1]}) // 100`, "Add everything, then look at the first digit.", [`${p[0]} + ${p[1]} = ${p[0] + p[1]}.`, `The hundreds digit is ${Math.floor((p[0] + p[1]) / 100)}.`]); },
    (r) => { for (let i = 0; i < 200; i++) { const a = r.int(150, 450), b = r.int(150, 450), c = r.int(40, 200), d = r.int(20, 150); if (a + b + c + d > 999) continue; return num(`What is the total of ${a}, ${b}, ${c} and ${d}?`, a + b + c + d, `${a} + ${b} + ${c} + ${d}`, "Add two at a time.", [`${a} + ${b} = ${a + b}.`, `${c} + ${d} = ${c + d}.`, `${a + b} + ${c + d} = ${a + b + c + d}.`]); } return null; },
    (r) => { const p = pairAdd(r, 1, r.int(0, 1), 200, 600); if (!p) return null; const [x, y] = two(r); return num(`${x} has ฿${p[0]}. ${y} has ฿${p[1]}. How much money do they have together?`, p[0] + p[1], `${p[0]} + ${p[1]}`, "Add the two amounts.", [`${p[0]} + ${p[1]} = ${p[0] + p[1]}.`, `They have ฿${p[0] + p[1]}.`], { unit: "baht" }); },
  ]),
};

// ---- t05 Column subtraction and checking
const borrows = (a, b) => {
  const c1 = a % 10 < b % 10 ? 1 : 0;
  const c2 = Math.floor(a / 10) % 10 - c1 < Math.floor(b / 10) % 10 ? 1 : 0;
  return [c1, c2];
};
const pairSub = (r, w1, w2, lo = 110, hi = 990) => {
  for (let i = 0; i < 1000; i++) {
    const a = r.int(lo, hi), b = r.int(100, a - 20);
    if (b < 100 || a % 100 === 0 || b % 100 === 0) continue;
    const [c1, c2] = borrows(a, b);
    if (c1 === w1 && c2 === w2) return [a, b];
  }
  return null;
};
const subStory = (r, a, b) => {
  const [p, q] = two(r);
  return r.pick([
    [`A shop has ${a} eggs. It sells ${b}. How many eggs are left?`, "eggs"],
    [`${p} has ${a} stickers. ${p} gives ${b} to ${q}. How many are left?`, "stickers"],
    [`A bus holds ${a} people. ${b} people get off. How many stay on?`, "people"],
    [`A farm has ${a} chicks. ${b} of them are brown. How many are not brown?`, "chicks"],
    [`A book has ${a} pages. ${p} has read ${b}. How many pages are left?`, "pages"],
  ]);
};
const t05 = {
  2: cyc([
    (r) => { const p = pairSub(r, 0, 0); return p && num(`${p[0]} − ${p[1]} = ___`, p[0] - p[1], `${p[0]} - ${p[1]}`, "Start with the ones column.", [`No exchange is needed.`, `${p[0]} − ${p[1]} = ${p[0] - p[1]}.`]); },
    (r) => { const p = pairSub(r, 1, 0); return p && num(`${p[0]} − ${p[1]} = ___`, p[0] - p[1], `${p[0]} - ${p[1]}`, `${p[0] % 10} is smaller than ${p[1] % 10}. Exchange 1 ten for 10 ones.`, [`Exchange 1 ten for 10 ones. Ones: ${(p[0] % 10) + 10} − ${p[1] % 10} = ${(p[0] % 10) + 10 - (p[1] % 10)}.`, `Then take away the tens and the hundreds.`, `${p[0]} − ${p[1]} = ${p[0] - p[1]}.`]); },
    (r) => { const p = pairSub(r, 0, 1); return p && num(`${p[0]} − ${p[1]} = ___`, p[0] - p[1], `${p[0]} - ${p[1]}`, "Exchange 1 hundred for 10 tens.", [`The tens digit is too small, so exchange 1 hundred for 10 tens.`, `Then subtract each column.`, `${p[0]} − ${p[1]} = ${p[0] - p[1]}.`]); },
    (r) => { const p = pairSub(r, 1, 1); return p && num(`${p[0]} − ${p[1]} = ___`, p[0] - p[1], `${p[0]} - ${p[1]}`, "Exchange in the ones column and in the tens column.", [`Exchange 1 ten for 10 ones, then 1 hundred for 10 tens if needed.`, `Subtract each column.`, `${p[0]} − ${p[1]} = ${p[0] - p[1]}.`]); },
    (r) => { const p = pairSub(r, r.int(0, 1), 0, 300, 950); if (!p) return null; const [s, u] = subStory(r, p[0], p[1]); return num(s, p[0] - p[1], `${p[0]} - ${p[1]}`, "Take away the smaller number.", [`${p[0]} − ${p[1]} = ${p[0] - p[1]}.`, `The answer is ${p[0] - p[1]} ${u}.`], { unit: u }); },
    (r) => { const p = pairSub(r, r.int(0, 1), r.int(0, 1)); return p && num(`Check ${p[0]} − ${p[1]} = ${p[0] - p[1]} by adding: ${p[0] - p[1]} + ${p[1]} = ___`, p[0], `${p[0]}`, "Add the answer to the number you took away.", [`${p[0] - p[1]} + ${p[1]} = ${p[0]}.`, `It matches ${p[0]}, so the subtraction is right.`]); },
    (r) => { const p = pairSub(r, r.int(0, 1), r.int(0, 1)); if (!p) return null; const d = p[0] - p[1]; return choice(r, `Which sum checks ${p[0]} − ${p[1]} = ${d}?`, `${d} + ${p[1]}`, [`${p[0]} + ${p[1]}`, `${p[0]} + ${d}`, `${p[1]} − ${d}`], "Check by doing the opposite.", [`Add the answer back to the smaller number.`, `${d} + ${p[1]} = ${p[0]}, so it checks.`]); },
    (r) => { const p = pairSub(r, r.int(0, 1), r.int(0, 1)); return p && num(`___ − ${p[1]} = ${p[0] - p[1]}`, p[0], `${p[0]}`, "Use the opposite: add.", [`${p[0] - p[1]} + ${p[1]} = ${p[0]}.`, `The missing number is ${p[0]}.`]); },
    (r) => { const p = pairSub(r, r.int(0, 1), r.int(0, 1)); return p && num(`${p[0]} − ___ = ${p[0] - p[1]}`, p[1], `${p[1]}`, "Take the answer away from the whole.", [`${p[0]} − ${p[0] - p[1]} = ${p[1]}.`, `The missing number is ${p[1]}.`]); },
    () => word("What do we use to check a subtraction?", ["add", "adding", "addition", "plus", "the inverse", "inverse"], "Subtraction undoes adding.", ["Subtraction and addition are opposites.", "We check a subtraction by adding."]),
    (r) => { const p = pairSub(r, 1, r.int(0, 1)); if (!p) return null; const d = p[0] - p[1]; return choice(r, `What is ${p[0]} − ${p[1]}?`, d, [d + 10, d - 10, d + 100], "Subtract in columns. Exchange when you need to.", [`Subtract the ones, tens and hundreds.`, `${p[0]} − ${p[1]} = ${d}.`], { check: `${p[0]} - ${p[1]}`, value: `${d}` }); },
    (r) => { const p = pairSub(r, 1, 1, 400, 990); if (!p) return null; const [s, u] = subStory(r, p[0], p[1]); return num(s, p[0] - p[1], `${p[0]} - ${p[1]}`, "Exchange when a digit is too small.", [`${p[0]} − ${p[1]} = ${p[0] - p[1]}.`, `The answer is ${p[0] - p[1]} ${u}.`], { unit: u }); },
  ]),
  3: cyc([
    (r) => { const h = r.int(3, 9), o = r.int(1, 7), a = h * 100 + o, b = r.int(1, h - 2) * 100 + r.int(1, 9) * 10 + r.int(o + 1, 9); return num(`${a} − ${b} = ___`, a - b, `${a} - ${b}`, "The tens digit is 0. Exchange 1 hundred for 10 tens first.", [`Exchange 1 hundred for 10 tens, then 1 ten for 10 ones.`, `Subtract each column.`, `${a} − ${b} = ${a - b}.`]); },
    (r) => { const h = r.int(3, 9) * 100, b = r.int(111, h - 50); return b % 10 === 0 ? null : num(`${h} − ${b} = ___`, h - b, `${h} - ${b}`, "Count on from the smaller number, or exchange step by step.", [`Exchange so that every column can be taken away.`, `${h} − ${b} = ${h - b}.`]); },
    (r) => {
      const p = pairSub(r, 1, 1, 400, 990); if (!p) return null;
      const diff = (x, y) => Math.abs(x - y), [a, b] = p;
      const sw = diff(Math.floor(a / 100), Math.floor(b / 100)) * 100 + diff(Math.floor(a / 10) % 10, Math.floor(b / 10) % 10) * 10 + diff(a % 10, b % 10);
      const D = a - b; if (sw === D) return null;
      const [n] = two(r);
      return choice(r, `${n} takes the small digit from the big digit in each column and gets ${a} − ${b} = ${sw}. What is the right answer?`, D, [sw, D + 10, D - 10], "Check with an addition. Exchange when a digit is too small.", [`The top digit must stay on top, so we exchange.`, `${a} − ${b} = ${D}.`], { check: `${a} - ${b}`, value: `${D}` });
    },
    (r) => { const [p, q] = two(r), c = r.int(111, 489); return num(`${p} pays ฿500 for a toy that costs ฿${c}. How much change does ${p} get?`, 500 - c, `500 - ${c}`, "Subtract from 500, or count up.", [`500 − ${c} = ${500 - c}.`, `The change is ฿${500 - c}.`], { unit: "baht" }); },
    (r) => { const p = pairSub(r, 1, r.int(0, 1), 400, 900); if (!p) return null; const w = p[0] - p[1] + r.pick([10, -10, 100]), [n] = two(r); return num(`${n} says ${p[0]} − ${p[1]} = ${w}. Add ${w} + ${p[1]} to check. What do you get?`, w + p[1], `${w} + ${p[1]}`, "Add the answer to the number you took away.", [`${w} + ${p[1]} = ${w + p[1]}.`, `That is not ${p[0]}, so ${n} is wrong.`]); },
    (r) => { const a = r.int(500, 900), x = r.int(120, 300), y = r.int(30, 100); return num(`A library has ${a} books. ${x} are borrowed, then ${y} are returned. How many are on the shelves now?`, a - x + y, `${a} - ${x} + ${y}`, "Take away first, then add back.", [`${a} − ${x} = ${a - x}.`, `${a - x} + ${y} = ${a - x + y}.`], { unit: "books" }); },
    (r) => { const a = r.int(700, 990), x = r.int(120, 300), y = r.int(110, 250); return num(`${a} − ${x} − ${y} = ___`, a - x - y, `${a} - ${x} - ${y}`, "Take away one number at a time.", [`${a} − ${x} = ${a - x}.`, `${a - x} − ${y} = ${a - x - y}.`]); },
    (r) => { const [p, q] = two(r), a = r.int(521, 950), b = r.int(210, a - 100); return num(`${p} scored ${a} points. ${q} scored ${b}. How many more points did ${p} score?`, a - b, `${a} - ${b}`, "Find the difference.", [`${a} − ${b} = ${a - b}.`, `${p} scored ${a - b} more.`], { unit: "points" }); },
    (r) => {
      const c = pairSub(r, 0, 1, 300, 990), x = pairSub(r, 0, 0, 300, 990), y = pairSub(r, 1, 0, 300, 990), z = pairSub(r, 0, 0, 300, 990);
      if (!c || !x || !y || !z) return null;
      return choice(r, `Which subtraction needs you to exchange 1 hundred for 10 tens?`, `${c[0]} − ${c[1]}`, [`${x[0]} − ${x[1]}`, `${y[0]} − ${y[1]}`, `${z[0]} − ${z[1]}`], "Look at the tens digits.", [`${c[0]} − ${c[1]}: the tens digit on top is too small.`, `So we exchange 1 hundred.`]);
    },
    (r) => { const p = pairSub(r, r.int(0, 1), r.int(0, 1), 300, 990); return p && num(`${p[0]} − ___ = ${p[0] - p[1]}`, p[1], `${p[1]}`, "How far is it from the answer up to the whole?", [`${p[0]} − ${p[0] - p[1]} = ${p[1]}.`, `Check: ${p[0]} − ${p[1]} = ${p[0] - p[1]}.`]); },
    (r) => { const a = r.int(300, 900), b = r.int(100, 280), c = r.int(30, 99); return num(`A shop has ${a} pens. It sells ${b} on Monday and ${c} on Tuesday. How many pens are left?`, a - b - c, `${a} - ${b} - ${c}`, "Take away both numbers.", [`${a} − ${b} = ${a - b}.`, `${a - b} − ${c} = ${a - b - c}.`], { unit: "pens" }); },
  ]),
};

writeRounds("g2-math", { t01, t02, t03, t04, t05 }, 20);
