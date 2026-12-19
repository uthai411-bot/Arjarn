// Round 2 (core) and Round 3 (challenge) practice for g2-math, 20 questions each, answers computed.
//   node scripts/gen-rounds/g2-math.mjs   then   npm run verify:school -- g2-math
import { NAMES, choice as choice0, num, word, words, writeRounds } from "./lib.mjs";

/** A choice question needs 3 or 4 options; return null (skip the template) when wrong options collapse. */
const choice = (...args) => {
  const q = choice0(...args);
  return q.options.length >= 3 ? q : null;
};

/** Cycle through templates so a round uses every template; a template may return null to be skipped. */
const cyc = (cases) => {
  let k = 0;
  return (r) => {
    for (let i = 0; i < cases.length; i++) {
      const c = cases[k++ % cases.length];
      for (let t = 0; t < 30; t++) {
        const q = c(r);
        if (q) return q;
      }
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
const tg = (r, w) => `${w} ${r.int(1, 99)}.`;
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
      const okN = d * 100 + x * 10 + y, bad = [x * 100 + d * 10 + y, x * 100 + y * 10 + d, d * 10 + y];
      return choice(r, `In which of ${[okN, ...bad].sort((p, q) => p - q).join(", ")} is the ${d} worth ${d * 100}?`, okN, bad, `Which number has the ${d} in the hundreds place?`, [`The ${d} must be in the hundreds place.`, `${d * 100 + x * 10 + y} has the ${d} there.`]);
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
      return choice(r, `In ${n}, which digit is worth the most?`, h, [t, o], "Look at the place of each digit, not the size of the digit.", [`The ${h} is in the hundreds place: ${h * 100}.`, `The ${t} is worth only ${t * 10} and the ${o} only ${o}.`, `The digit worth the most is ${h}.`]);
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
      return choice(r, `Put ${v.join(", ")} in order, smallest first. Which list is right?`, asc.join(", "), [desc.join(", "), mid.join(", "), odd.join(", ")], "Compare the tens when the hundreds are the same.", [`Put the smallest number first and the greatest last.`, `The order is ${asc.join(", ")}.`]);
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
      return choice(r, `Put ${v.join(", ")} in order, greatest first. Which list is right?`, desc.join(", "), [asc.join(", "), [desc[1], desc[0], desc[2], desc[3]].join(", "), [desc[0], desc[1], desc[3], desc[2]].join(", ")], "Start with the number that has the most hundreds.", [`Put the greatest first.`, `The order is ${desc.join(", ")}.`]);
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
    (r) => { const a = r.int(3, 9), b = r.int(11 - a > 2 ? 11 - a : 2, 9), s = a + b, k = 10; return s < 11 ? null : num(`${a} + ${b} = ${s}, so ${a * k} + ${b * k} = ___`, s * k, `${s * k}`, "Use the fact you know. Think of tens or hundreds.", [`${a} tens (or hundreds) plus ${b} is ${s}.`, `${a * k} + ${b * k} = ${s * k}.`]); },
    (r) => { const a = r.int(3, 9), s = r.int(a + 2, 18), k = 10; return s - a > 9 || s < 11 ? null : num(`${s} − ${a} = ${s - a}, so ${s * k} − ${a * k} = ___`, (s - a) * k, `${(s - a) * k}`, "Use the fact you know.", [`${s} − ${a} = ${s - a}.`, `${s * k} − ${a * k} = ${(s - a) * k}.`]); },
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
    (r) => { const a = r.int(6, 9), s = r.int(a + 3, 17), k = 10; return s - a > 9 || s - a < 3 ? null : num(`${s * k} − ${a * k} = ___`, (s - a) * k, `${(s - a) * k}`, `Use ${s} − ${a}.`, [`${s} − ${a} = ${s - a}.`, `${s * k} − ${a * k} = ${(s - a) * k}.`]); },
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
      return choice(r, `${tg(r, "Set")} Which sum needs an exchange in the ones AND in the tens?`, `${c[0]} + ${c[1]}`, [`${x[0]} + ${x[1]}`, `${y[0]} + ${y[1]}`, `${z[0]} + ${z[1]}`], "Add the ones and the tens in each sum.", [`${c[0]} + ${c[1]}: ones and tens both pass 9.`, `The other sums do not exchange in both places.`]);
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
      return choice(r, `${tg(r, "Set")} Which subtraction needs you to exchange 1 hundred for 10 tens?`, `${c[0]} − ${c[1]}`, [`${x[0]} − ${x[1]}`, `${y[0]} − ${y[1]}`, `${z[0]} − ${z[1]}`], "Look at the tens digits.", [`${c[0]} − ${c[1]}: the tens digit on top is too small.`, `So we exchange 1 hundred.`]);
    },
    (r) => { const p = pairSub(r, r.int(0, 1), r.int(0, 1), 300, 990); return p && num(`${p[0]} − ___ = ${p[0] - p[1]}`, p[1], `${p[1]}`, "How far is it from the answer up to the whole?", [`${p[0]} − ${p[0] - p[1]} = ${p[1]}.`, `Check: ${p[0]} − ${p[1]} = ${p[0] - p[1]}.`]); },
    (r) => { const a = r.int(300, 900), b = r.int(100, 280), c = r.int(30, 99); return num(`A shop has ${a} pens. It sells ${b} on Monday and ${c} on Tuesday. How many pens are left?`, a - b - c, `${a} - ${b} - ${c}`, "Take away both numbers.", [`${a} − ${b} = ${a - b}.`, `${a - b} − ${c} = ${a - b - c}.`], { unit: "pens" }); },
  ]),
};

// ---- t06 The 3, 4 and 8 times tables
const TB = [3, 4, 8];
const t06 = {
  2: cyc([
    (r) => { const a = r.pick(TB), b = r.int(2, 12); return num(`${a} × ${b} = ___`, a * b, `${a} * ${b}`, `Count in ${a}s.`, [`Count in ${a}s ${b} times.`, `${a} × ${b} = ${a * b}.`]); },
    (r) => { const a = r.pick(TB), b = r.int(2, 12); return num(`${b} × ${a} = ___`, a * b, `${b} * ${a}`, `Swap the numbers: ${a} × ${b} is the same.`, [`${b} × ${a} = ${a} × ${b}.`, `${a} × ${b} = ${a * b}.`]); },
    (r) => { const a = r.pick(TB), b = r.int(2, 12); return num(`${a * b} ÷ ${a} = ___`, b, `${a * b} // ${a}`, `Think: ${a} times what makes ${a * b}?`, [`${a} × ${b} = ${a * b}.`, `So ${a * b} ÷ ${a} = ${b}.`]); },
    (r) => { const a = r.pick(TB), b = r.int(2, 12); return num(`${a} × ___ = ${a * b}`, b, `${a * b} // ${a}`, `Count in ${a}s until you reach ${a * b}.`, [`${a} × ${b} = ${a * b}.`, `The missing number is ${b}.`]); },
    (r) => { const a = r.pick(TB), k = r.int(2, 10), n = a * k; const w = [n + 1, n - 1, n + 2, n - 2, n + a - 1].filter((x) => x > 0 && x % a !== 0); const wl = [...new Set(w)].slice(0, 3);
      return choice(r, `Which of ${[n, ...wl].sort((p, q) => p - q).join(", ")} is in the ${a} times table?`, n, w, `Count in ${a}s.`, [`Count in ${a}s: ${[1, 2, 3].map((i) => a * i).join(", ")}, and so on.`, `${n} = ${a} × ${k}, so ${n} is in the ${a} times table.`]); },
    (r) => { const b = r.int(3, 12); return num(`4 × ${b} = ${4 * b}, so 8 × ${b} = ___`, 8 * b, `8 * ${b}`, "8 is double 4.", [`Double ${4 * b}.`, `${4 * b} + ${4 * b} = ${8 * b}.`]); },
    (r) => { const a = r.pick(TB), b = r.int(3, 12), things = { 3: ["Each tricycle has 3 wheels", "wheels", "tricycles"], 4: ["Each table has 4 legs", "legs", "tables"], 8: ["Each octopus has 8 arms", "arms", "octopuses"] }[a]; return num(`${things[0]}. How many ${things[1]} on ${b} ${things[2]}?`, a * b, `${a} * ${b}`, `Multiply by ${a}.`, [`${b} × ${a} = ${a * b}.`, `There are ${a * b} ${things[1]}.`], { unit: things[1] }); },
    (r) => { const a = r.pick(TB), b = r.int(3, 10), [p] = two(r); return num(`${a * b} sweets are shared equally among ${a} children. How many does each child get?`, b, `${a * b} // ${a}`, "Share equally. Use a times fact.", [`${a} × ${b} = ${a * b}.`, `So each child gets ${b}.`], { unit: "sweets" }); },
    () => word("Doubling the 4 times table gives the ___ times table. Type the number.", ["8", "eight"], "Double 4.", ["4 + 4 = 8.", "Every fact in the 4s doubles to a fact in the 8s.", "The answer is the 8 times table."]),
    (r) => { const b = r.int(3, 12); return num(`${8 * b} is 8 × ${b}. What is 4 × ${b}?`, 4 * b, `4 * ${b}`, "4 is half of 8.", [`Half of ${8 * b} is ${4 * b}.`, `4 × ${b} = ${4 * b}.`]); },
    (r) => { const a = r.pick(TB), b = r.int(2, 12); return num(`How many ${a}s make ${a * b}?`, b, `${a * b} // ${a}`, `Count in ${a}s.`, [`${a} × ${b} = ${a * b}.`, `So ${b} groups of ${a} make ${a * b}.`]); },
  ]),
  3: cyc([
    (r) => { const a = r.pick(TB), x = r.int(3, 9), y = r.int(2, 9); return num(`(${a} × ${x}) + (${a} × ${y}) = ___`, a * (x + y), `${a} * ${x} + ${a} * ${y}`, `Work out each bracket, then add.`, [`${a} × ${x} = ${a * x}.`, `${a} × ${y} = ${a * y}.`, `${a * x} + ${a * y} = ${a * (x + y)}.`]); },
    (r) => { const x = r.int(2, 6), y = r.int(2, 6), a = r.pick([3, 4, 8]), b = r.pick([3, 4, 8].filter((v) => v !== a)); return num(`${nm(r)} buys ${x} packs of ${a} cards and ${y} packs of ${b} cards. How many cards?`, a * x + b * y, `${a} * ${x} + ${b} * ${y}`, "Work out each kind of pack first.", [`${x} × ${a} = ${a * x}.`, `${y} × ${b} = ${b * y}.`, `${a * x} + ${b * y} = ${a * x + b * y}.`], { unit: "cards" }); },
    (r) => { const k = r.int(5, 12); return num(`How many 8s are in ${8 * k}?`, k, `${8 * k} // 8`, "Think of the 8 times table.", [`8 × ${k} = ${8 * k}.`, `So there are ${k} eights in ${8 * k}.`]); },
    (r) => { const lo = r.pick([20, 30, 40, 50]), l = [...Array(100).keys()].filter((n) => n > lo && n < lo + 14 && n % 12 === 0); return l.length === 1 ? num(`Which number between ${lo} and ${lo + 14} is in both the 3 and 4 times tables?`, l[0], `${l[0]}`, "Count in 3s and in 4s. Find the one that matches.", [`Numbers in both tables are 12, 24, 36, 48, 60.`, `${l[0]} is between ${lo} and ${lo + 14}.`]) : null; },
    (r) => {
      const mk = () => { const a = r.pick(TB), b = r.int(3, 12); return [a, b, a * b]; };
      const f = [mk(), mk(), mk(), mk()], bad = r.int(0, 3);
      if (new Set(f.map((x) => `${x[0]}x${x[1]}`)).size < 4) return null;
      const txt = f.map((x, i) => (i === bad ? `${x[0]} × ${x[1]} = ${x[2] + r.pick([-4, -2, 2, 4])}` : `${x[0]} × ${x[1]} = ${x[2]}`));
      return choice(r, `${tg(r, "Set")} Which fact is wrong?`, txt[bad], txt.filter((_, i) => i !== bad), "Work each one out.", [`Check each fact with the times table.`, `${f[bad][0]} × ${f[bad][1]} = ${f[bad][2]}, so ${txt[bad]} is wrong.`]);
    },
    (r) => { const b = r.int(5, 9), [n] = two(r); return num(`${n} says 8 × ${b} = ${8 * b - 6}. What is the right answer?`, 8 * b, `8 * ${b}`, "Double 4 × the number.", [`4 × ${b} = ${4 * b}.`, `Double it: ${4 * b} + ${4 * b} = ${8 * b}.`]); },
    (r) => { const a = r.pick(TB), b = r.int(3, 9), c = r.int(2, 9); return num(`${nm(r)} has ${b} bags with ${a} marbles in each, plus ${c} loose marbles. How many marbles?`, a * b + c, `${a} * ${b} + ${c}`, "Multiply first, then add the loose ones.", [`${b} × ${a} = ${a * b}.`, `${a * b} + ${c} = ${a * b + c}.`], { unit: "marbles" }); },
    (r) => { const c = r.int(5, 12); return num(`A farmer counts ${4 * c} cow legs. Each cow has 4 legs. How many cows?`, c, `${4 * c} // 4`, "Share the legs into groups of 4.", [`${4 * c} ÷ 4 = ${c}.`, `There are ${c} cows.`], { unit: "cows" }); },
    (r) => { const b = r.int(3, 9); return num(`What is double the answer to 4 × ${b}?`, 8 * b, `2 * 4 * ${b}`, "First find 4 × the number.", [`4 × ${b} = ${4 * b}.`, `Double ${4 * b} is ${8 * b}.`]); },
    (r) => { const a = r.pick(TB), b = r.int(6, 12), c = r.int(2, 5); return num(`${a} × ${b} = ${a * b}. So ${a} × ${b + c} = ___`, a * (b + c), `${a} * ${b + c}`, `Add ${c} more groups of ${a}.`, [`${c} more groups is ${c * a} more.`, `${a * b} + ${c * a} = ${a * (b + c)}.`]); },
    (r) => { const b = r.int(6, 12), c = r.int(2, 5), a = r.pick([4, 8]); return num(`${a * b} ÷ ${a} = ${b}. So ${a * (b - c)} ÷ ${a} = ___`, b - c, `${b - c}`, `${c} fewer groups.`, [`${a * (b - c)} is ${c} groups of ${a} less than ${a * b}.`, `${b} − ${c} = ${b - c}.`]); },
  ]),
};

// ---- t07 Multiplying and dividing bigger numbers
const t07 = {
  2: cyc([
    (r) => { const m = r.int(2, 4), t = r.int(1, 9), o = r.int(1, Math.floor(9 / m)), n = t * 10 + o; return t * m > 9 ? null : num(`${n} × ${m} = ___`, n * m, `${n} * ${m}`, "Multiply the ones, then the tens.", [`${o} × ${m} = ${o * m}.`, `${t * 10} × ${m} = ${t * 10 * m}.`, `${t * 10 * m} + ${o * m} = ${n * m}.`]); },
    (r) => { const m = r.int(3, 9), n = r.int(12, 99); return (n % 10) * m < 10 || n * m > 999 ? null : num(`${n} × ${m} = ___`, n * m, `${n} * ${m}`, "Split the number into tens and ones.", [`${n - (n % 10)} × ${m} = ${(n - (n % 10)) * m}.`, `${n % 10} × ${m} = ${(n % 10) * m}.`, `${(n - (n % 10)) * m} + ${(n % 10) * m} = ${n * m}.`]); },
    (r) => { const m = r.int(2, 9), t = r.int(2, 9); return num(`${m} × ${t * 10} = ___`, m * t * 10, `${m} * ${t * 10}`, `Think of ${t} tens.`, [`${m} × ${t} = ${m * t}.`, `So ${m} × ${t * 10} = ${m * t} tens = ${m * t * 10}.`]); },
    (r) => { const m = r.int(2, 9), t = r.int(2, 9); return choice(r, `Which is the same as ${m} × ${t * 10}?`, `${m * t} tens`, [`${m * t} ones`, `${m + t} tens`, `${m * t} hundreds`], "Think of the tens as a unit.", [`${t * 10} is ${t} tens.`, `${m} × ${t} tens = ${m * t} tens.`]); },
    (r) => { const a = r.pick([2, 3, 4, 5]), q = r.int(11, Math.floor(99 / a)); return num(`${a * q} ÷ ${a} = ___`, q, `${a * q} // ${a}`, "Split the number into tens and ones.", [`Split ${a * q} into ${a * 10 * Math.floor(q / 10)} and ${a * (q % 10)}.`, `${a * 10 * Math.floor(q / 10)} ÷ ${a} = ${10 * Math.floor(q / 10)} and ${a * (q % 10)} ÷ ${a} = ${q % 10}.`, `${a * q} ÷ ${a} = ${q}.`]); },
    (r) => { const [p, q] = two(r), x = r.int(6, 30), m = r.int(2, 6); return num(`${p} has ${x} stickers. ${q} has ${m} times as many. How many stickers does ${q} have?`, x * m, `${x} * ${m}`, `Times as many means multiply by ${m}.`, [`${x} × ${m} = ${x * m}.`, `${q} has ${x * m} stickers.`], { unit: "stickers" }); },
    (r) => { const a = r.int(2, 6), b = r.int(2, 6), it = r.pick([["drinks", "snacks", "A café has"], ["T-shirts", "shorts", "A shop has"]]); return num(`${it[2]} ${a} ${it[0]} and ${b} ${it[1]}. How many ways to choose one of each?`, a * b, `${a} * ${b}`, "Match each one with every other one.", [`Each of the ${a} ${it[0]} can go with ${b} ${it[1]}.`, `${a} × ${b} = ${a * b}.`], { unit: "ways" }); },
    (r) => { const n = r.int(12, 48), m = r.int(3, 9); return n * m > 999 ? null : num(`Each box holds ${n} pencils. How many pencils in ${m} boxes?`, n * m, `${n} * ${m}`, "Multiply the number in each box by the boxes.", [`${n} × ${m} = ${n * m}.`, `${m} boxes hold ${n * m} pencils.`], { unit: "pencils" }); },
    (r) => { const a = r.pick([2, 3, 4, 5]), q = r.int(11, Math.floor(99 / a)); return num(`${a * q} pencils are shared equally among ${a} children. How many does each child get?`, q, `${a * q} // ${a}`, "Share equally.", [`${a * q} ÷ ${a} = ${q}.`, `Each child gets ${q}.`], { unit: "pencils" }); },
    (r) => { const m = r.int(3, 9), n = r.int(12, 60); return n * m > 999 ? null : num(`${m} × ___ = ${m * n}`, n, `${n}`, "Use division.", [`${m * n} ÷ ${m} = ${n}.`, `The missing number is ${n}.`]); },
    (r) => { const a = r.pick([3, 4]), x = r.int(1, a === 3 ? 3 : 2), y = r.int(1, 3), q = x * 10 + y, n = a * q; return choice(r, `Which split makes ${n} ÷ ${a} easy?`, `${a * x * 10} + ${a * y}`, [`${n - 1} + 1`, `${n + 1} − 1`], `Split it into parts you can divide by ${a}.`, [`${a * x * 10} ÷ ${a} = ${x * 10}.`, `${a * y} ÷ ${a} = ${y}.`, `So ${n} ÷ ${a} = ${q}.`]); },
    (r) => { const p = r.int(4, 9), m = r.int(2, 5), [n] = two(r); return num(`A pencil costs ฿${p}. A ruler costs ${m} times as much. How much is the ruler?`, p * m, `${p} * ${m}`, "Multiply the pencil's price.", [`${p} × ${m} = ${p * m}.`, `The ruler costs ฿${p * m}.`], { unit: "baht" }); },
  ]),
  3: cyc([
    (r) => { const m = r.int(5, 9), n = r.int(40, 99); return n * m > 999 || (n % 10) * m < 10 ? null : num(`${n} × ${m} = ___`, n * m, `${n} * ${m}`, "Split into tens and ones. You may make a new hundred.", [`${n - (n % 10)} × ${m} = ${(n - (n % 10)) * m}.`, `${n % 10} × ${m} = ${(n % 10) * m}.`, `${(n - (n % 10)) * m} + ${(n % 10) * m} = ${n * m}.`]); },
    (r) => { const a = r.pick([3, 4, 5]), q = r.int(13, Math.floor(99 / a)), n = a * q; return num(`${n} ÷ ${a} = ___`, q, `${n} // ${a}`, "Split it into parts you can divide.", [`${n} = ${a * 10 * Math.floor(q / 10)} + ${a * (q % 10)}.`, `${a * 10 * Math.floor(q / 10)} ÷ ${a} = ${10 * Math.floor(q / 10)} and ${a * (q % 10)} ÷ ${a} = ${q % 10}.`, `${n} ÷ ${a} = ${q}.`]); },
    (r) => { const [p, q] = two(r), x = r.int(12, 40), m = r.int(3, 6); return num(`${p} has ${x} cards. ${q} has ${m} times as many. How many cards do they have altogether?`, x + x * m, `${x} + ${x} * ${m}`, `Find how many ${q} has, then add.`, [`${q} has ${x} × ${m} = ${x * m}.`, `${x} + ${x * m} = ${x + x * m}.`], { unit: "cards" }); },
    (r) => { const a = r.int(2, 4), b = r.int(2, 5), c = r.int(2, 4); return num(`A girl has ${a} tops, ${b} skirts and ${c} hats. How many different outfits (1 top, 1 skirt, 1 hat)?`, a * b * c, `${a} * ${b} * ${c}`, "Match tops and skirts first. Then match the hats.", [`${a} × ${b} = ${a * b}.`, `${a * b} × ${c} = ${a * b * c}.`], { unit: "outfits" }); },
    (r) => { const n = r.int(21, 49), m = r.int(3, 6); if ((n % 10) * m < 10) return null; const P = n * m; return choice(r, `Which answer is right for ${n} × ${m}?`, P, [P - 10 * Math.floor(((n % 10) * m) / 10), P + 100, P - 100].map(Math.abs), "Multiply the ones first. Did you carry?", [`${n % 10} × ${m} = ${(n % 10) * m}, so carry the tens.`, `${n} × ${m} = ${P}.`], { check: `${n} * ${m}`, value: `${P}` }); },
    (r) => { const a = r.pick([3, 4, 6, 8]), q = r.int(12, 24); return a * q > 99 ? null : num(`${a * q} cookies are packed into bags of ${a}. How many bags?`, q, `${a * q} // ${a}`, "Share into groups of the same size.", [`${a * q} ÷ ${a} = ${q}.`, `They fill ${q} bags.`], { unit: "bags" }); },
    (r) => { const a = r.int(12, 35), m = r.int(2, 4), x = r.int(5, 30); return num(`A box has ${a} apples. ${nm(r)} buys ${m} boxes and ${x} more loose apples. How many apples?`, a * m + x, `${a} * ${m} + ${x}`, "Multiply first.", [`${a} × ${m} = ${a * m}.`, `${a * m} + ${x} = ${a * m + x}.`], { unit: "apples" }); },
    (r) => { const p = r.int(4, 9), m = r.int(4, 9); return num(`A pen costs ฿${p}. A book costs ${m} times as much. How much for 1 pen and 1 book?`, p + p * m, `${p} + ${p} * ${m}`, "Find the price of the book first.", [`Book: ${p} × ${m} = ${p * m}.`, `${p} + ${p * m} = ${p + p * m}.`], { unit: "baht" }); },
    (r) => { const a = r.pick([3, 4]), x = r.int(1, a === 3 ? 3 : 2), y = r.int(1, 3), n = a * (x * 10 + y); return choice(r, `Which is the same as ${n} ÷ ${a}?`, `${a * x * 10} ÷ ${a} + ${a * y} ÷ ${a}`, [`${a * x * 10} ÷ ${a} + ${a * y}`, `${a * x * 10} + ${a * y} ÷ ${a}`], "Split the number, then divide each part.", [`${n} = ${a * x * 10} + ${a * y}.`, `Divide each part by ${a}, then add.`]); },
    (r) => { const t = r.int(2, 9), m = r.int(3, 9), [n] = two(r); return num(`${n} says ${m} × ${t * 10} = ${m * t}. What is the right answer?`, m * t * 10, `${m} * ${t * 10}`, `${t * 10} is ${t} tens.`, [`${m} × ${t} = ${m * t}.`, `${m * t} tens is ${m * t * 10}.`]); },
    (r) => { const a = r.pick([2, 3, 4, 5]), q = r.int(11, Math.floor(99 / a)); return num(`${a} bags hold ${a * q} nuts in all. Each bag holds the same number. How many nuts in one bag?`, q, `${a * q} // ${a}`, "Divide by the number of bags.", [`${a * q} ÷ ${a} = ${q}.`, `One bag holds ${q} nuts.`], { unit: "nuts" }); },
  ]),
};

// ---- t08 Tenths and fractions of amounts
const stripSvg = (k) => {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 50">`;
  for (let i = 0; i < 10; i++) s += `<rect x="${10 + i * 28}" y="10" width="28" height="30" fill="${i < k ? "#f2994a" : "#fff"}" stroke="#333"/>`;
  return s + "</svg>";
};
const DEN = { 2: "halves", 3: "thirds", 4: "quarters", 5: "fifths", 6: "sixths", 8: "eighths", 10: "tenths" };
const fr = (n, d) => `${n}/${d}`;
const UN = { 2: "half", 3: "third", 4: "quarter", 5: "fifth", 6: "sixth", 8: "eighth", 10: "tenth" };
const t08 = {
  2: cyc([
    (r) => { const k = r.int(1, 9); return k === 5 ? null : choice(r, `${tg(r, "Strip")} How much of it is coloured?`, fx(k, 10), [fx(10 - k, 10), fx(k, 10 - k), fx(k + 1, 10)], "Count the coloured parts, then count all the parts.", [`The strip has 10 equal parts. ${k} are coloured.`, `So ${fx(k, 10)} is coloured.`], { figure: stripSvg(k), figureAlt: `A strip cut into 10 equal parts. ${k} parts are coloured and ${10 - k} are white.` }); },
    (r) => { const a = r.int(1, 6); return num(`Count on in tenths: ${fx(a, 10)}, ${fx(a + 1, 10)}, ${fx(a + 2, 10)}, ___`, fr(a + 3, 10), `Fraction(${a + 2},10) + Fraction(1,10)`, "Add one tenth each time.", [`Each step adds ${fx(1, 10)}.`, `${fx(a + 2, 10)} + ${fx(1, 10)} = ${fx(a + 3, 10)}.`]); },
    (r) => { const a = r.int(4, 9); return num(`Count back in tenths: ${fx(a, 10)}, ${fx(a - 1, 10)}, ${fx(a - 2, 10)}, ___`, fr(a - 3, 10), `Fraction(${a - 2},10) - Fraction(1,10)`, "Take away one tenth each time.", [`Each step takes away ${fx(1, 10)}.`, `${fx(a - 2, 10)} − ${fx(1, 10)} = ${fx(a - 3, 10)}.`]); },
    (r) => { const N = r.int(2, 10) * 10; return num(`${fx(1, 10)} of ${N} = ___`, N / 10, `${N} // 10`, "Share into 10 equal parts.", [`${N} ÷ 10 = ${N / 10}.`, `${fx(1, 10)} of ${N} is ${N / 10}.`]); },
    (r) => { const N = r.int(2, 10) * 10, k = r.int(2, 9); return num(`${fx(k, 10)} of ${N} = ___`, (k * N) / 10, `${N} // 10 * ${k}`, `First find ${fx(1, 10)} of ${N}.`, [`${fx(1, 10)} of ${N} is ${N / 10}.`, `${fx(k, 10)} is ${k} of those parts.`, `${k} × ${N / 10} = ${(k * N) / 10}.`]); },
    (r) => { const d = r.pick([2, 3, 4, 5]), N = d * r.int(2, 9), k = d === 2 ? 1 : r.int(1, d - 1); return num(`${fx(k, d)} of ${N} = ___`, (k * N) / d, `${N} // ${d} * ${k}`, `First find ${fx(1, d)} of ${N}.`, [`${fx(1, d)} of ${N}: ${N} ÷ ${d} = ${N / d}.`, `${fx(k, d)} is ${k} of those parts.`, `${k} × ${N / d} = ${(k * N) / d}.`]); },
    (r) => { const d = r.int(3, 10), k = r.int(2, d - 1), a = r.int(2, 9), b = r.int(2, 9); return choice(r, `${tg(r, "Set")} Which of these is a unit fraction?`, fx(1, a + 1 > 9 ? 8 : a + 1), [fx(k, d), fx(k + 1, d + 1), fx(2, a + 2)], "A unit fraction has 1 on top.", [`A unit fraction has a 1 as its numerator.`, `${fx(1, a + 1 > 9 ? 8 : a + 1)} is the one with 1 on top.`]); },
    (r) => { const d = r.int(4, 10), k = r.int(2, d - 1), e = r.int(2, 9), f = r.int(2, 9); return choice(r, `${tg(r, "Set")} Which fraction is NOT a unit fraction?`, fx(k, d), [fx(1, e), fx(1, f + 1), fx(1, d)], "A unit fraction has 1 on top.", [`${fx(1, e)} and ${fx(1, d)} have 1 on top.`, `${fx(k, d)} has ${k} on top, so it is not a unit fraction.`]); },
    (r) => { const N = r.int(3, 9) * 10, [p, q] = two(r); return num(`${p} has ${N} stickers. ${p} gives ${fx(1, 10)} of them to ${q}. How many does ${q} get?`, N / 10, `${N} // 10`, "Find one tenth of the stickers.", [`${N} ÷ 10 = ${N / 10}.`, `${q} gets ${N / 10} stickers.`], { unit: "stickers" }); },
    (r) => { const d = r.pick([3, 5, 10, 8]), n = r.int(1, d - 1); return word(`In ${fx(n, d)}, what is the bottom number called?`, ["denominator", "the denominator"], "It says how many equal parts make the whole.", ["The bottom number tells us the number of equal parts.", "It is called the denominator."]); },
    (r) => { const d = r.pick([3, 5, 10, 8]), n = r.int(1, d - 1); return word(`In ${fx(n, d)}, what is the top number called?`, ["numerator", "the numerator"], "It counts the parts we take.", ["The top number counts the parts we take.", "It is called the numerator."]); },
    (r) => { const k = r.int(2, 9); return num(`A bar is cut into 10 equal parts. ${k} parts are red. What fraction is red?`, fr(k, 10), `Fraction(${k},10)`, "Count the red parts. The whole has 10 parts.", [`${k} parts out of 10 are red.`, `The fraction is ${fx(k, 10)}.`]); },
  ]),
  3: cyc([
    (r) => { const N = r.int(3, 10) * 10, a = r.int(1, 4), b = r.int(1, 4); return num(`What is ${fx(a, 10)} of ${N} plus ${fx(b, 10)} of ${N}?`, ((a + b) * N) / 10, `${N} // 10 * ${a} + ${N} // 10 * ${b}`, `Find ${fx(1, 10)} of ${N} first.`, [`${fx(1, 10)} of ${N} is ${N / 10}.`, `${a} × ${N / 10} = ${(a * N) / 10} and ${b} × ${N / 10} = ${(b * N) / 10}.`, `${(a * N) / 10} + ${(b * N) / 10} = ${((a + b) * N) / 10}.`]); },
    (r) => { const v = r.int(2, 9); return num(`${fx(1, 10)} of a number is ${v}. What is the number?`, v * 10, `${v} * 10`, "The whole is 10 of those parts.", [`10 tenths make the whole.`, `10 × ${v} = ${v * 10}.`]); },
    (r) => { const d = r.pick([2, 3, 4, 5]), v = r.int(3, 9); return num(`${fx(1, d)} of a number is ${v}. What is the number?`, v * d, `${v} * ${d}`, `The whole is ${d} of those parts.`, [`${d} parts of ${v} make the whole.`, `${d} × ${v} = ${v * d}.`]); },
    (r) => { const k = r.int(2, 4), N = r.int(3, 9) * 10, [n] = two(r); return choice(r, `${n} says ${fx(k, 10)} of ${N} is ${k}. What is the right answer?`, (k * N) / 10, [k, N / 10, k * N], `Find ${fx(1, 10)} of ${N} first.`, [`${fx(1, 10)} of ${N} is ${N / 10}.`, `${fx(k, 10)} is ${k} of those parts: ${k} × ${N / 10} = ${(k * N) / 10}.`], { check: `${N} // 10 * ${k}`, value: `${(k * N) / 10}` }); },
    (r) => { const w = r.int(2, 5); return num(`How many tenths make ${w} wholes?`, w * 10, `${w} * 10`, "1 whole is 10 tenths.", [`1 whole = 10 tenths.`, `${w} wholes = ${w} × 10 = ${w * 10} tenths.`]); },
    (r) => { const N = r.int(4, 10) * 10, a = r.int(2, 4), b = r.int(1, 3); return num(`A bag has ${N} sweets. ${fx(a, 10)} are red and ${fx(b, 10)} are green. How many sweets are neither?`, N - ((a + b) * N) / 10, `${N} - ${(a + b) * N / 10}`, "Find the red and the green first.", [`Red: ${(a * N) / 10}. Green: ${(b * N) / 10}.`, `${(a * N) / 10} + ${(b * N) / 10} = ${((a + b) * N) / 10}.`, `${N} − ${((a + b) * N) / 10} = ${N - ((a + b) * N) / 10}.`], { unit: "sweets" }); },
    () => num(`Count on: ${fx(7, 10)}, ${fx(8, 10)}, ${fx(9, 10)}, ___`, "10/10", "Fraction(9,10) + Fraction(1,10)", "Add one tenth each time.", [`${fx(9, 10)} + ${fx(1, 10)} = ${fx(10, 10)}.`, `${fx(10, 10)} is 1 whole.`]),
    (r) => { const [p] = two(r), N = r.int(4, 10) * 10, k = r.int(2, 4); return num(`${p} reads ${fx(k, 10)} of a ${N}-page book. How many pages are left to read?`, N - (k * N) / 10, `${N} - ${k * N / 10}`, "Find the pages read first.", [`${fx(k, 10)} of ${N} is ${(k * N) / 10}.`, `${N} − ${(k * N) / 10} = ${N - (k * N) / 10}.`], { unit: "pages" }); },
    (r) => {
      const pairs = [[2, 3], [2, 4], [3, 4], [2, 5], [3, 6]], [a, b] = r.pick(pairs), l = a * b, N = l * r.int(1, Math.floor(60 / l)) || l;
      const more = a < b ? a : b, less = a < b ? b : a;
      return choice(r, `Which is more: ${fx(1, a)} of ${N} or ${fx(1, b)} of ${N}?`, `${fx(1, more)} of ${N}`, [`${fx(1, less)} of ${N}`, "They are the same"], "Find each amount.", [`${fx(1, a)} of ${N} is ${N / a}. ${fx(1, b)} of ${N} is ${N / b}.`, `${fx(1, more)} of ${N} is more.`]);
    },
    (r) => { const d = r.pick([3, 4, 5]), N = d * r.int(3, 10), k = r.int(2, d - 1); return num(`${fx(k, d)} of ${N} = ___`, (k * N) / d, `${N} // ${d} * ${k}`, `Find ${fx(1, d)} first.`, [`${fx(1, d)} of ${N} is ${N / d}.`, `${k} × ${N / d} = ${(k * N) / d}.`]); },
    (r) => { const N = r.int(4, 9) * 10, k = r.int(1, 3); return num(`A toy costs ฿${N}. A sale takes ${fx(k, 10)} off. How much does the toy cost now?`, N - (k * N) / 10, `${N} - ${k * N / 10}`, "Find the amount taken off first.", [`${fx(k, 10)} of ${N} is ${(k * N) / 10}.`, `${N} − ${(k * N) / 10} = ${N - (k * N) / 10}.`], { unit: "baht" }); },
    (r) => { const d = r.pick([3, 5, 10]), n = r.int(2, d - 1); return word(`Is ${fx(n, d)} a unit fraction? Type yes or no.`, ["no", "No"], "A unit fraction has 1 on top.", [`${fx(n, d)} has ${n} on top, not 1.`, "So it is not a unit fraction."]); },
  ]),
};

// ---- t09 Equivalent fractions, comparing and adding
const EQ = [[1, 2, [2, 3, 4, 5]], [1, 3, [2]], [1, 4, [2]], [1, 5, [2]], [2, 3, [2]], [3, 4, [2]], [2, 5, [2]], [3, 5, [2]]];
const eqPick = (r, minN = 1) => { const c = r.pick(EQ.filter((x) => x[0] >= minN)), m = r.pick(c[2]); return [c[0], c[1], m]; };
const t09 = {
  2: cyc([
    (r) => { const [n, d, m] = eqPick(r); return num(`How many ${DEN[d * m]} are the same as ${fx(n, d)}?`, n * m, `Fraction(${n},${d}) * ${d * m}`, "Cut each part into smaller equal parts.", [`Each ${UN[d]} is cut into ${m} equal parts.`, `${fx(n, d)} = ${fx(n * m, d * m)}.`, `So it is ${n * m} ${DEN[d * m]}.`]); },
    (r) => { const [n, d, m] = eqPick(r); return choice(r, `Which fraction is equal to ${fx(n, d)}?`, fx(n * m, d * m), [fx(n + m, d + m), fx(n, d * m), fx(n * m + 1, d * m)], "Multiply the top and the bottom by the same number.", [`${n} × ${m} = ${n * m}. ${d} × ${m} = ${d * m}.`, `${fx(n, d)} = ${fx(n * m, d * m)}.`], { check: `Fraction(${n},${d})`, value: fr(n, d) }); },
    (r) => { const d = r.pick([5, 8, 10, 6]), a = r.int(1, d - 1), b = r.int(1, d - 1); return a === b ? null : choice(r, `Which is bigger, ${fx(a, d)} or ${fx(b, d)}?`, fx(Math.max(a, b), d), [fx(Math.min(a, b), d), "They are equal"], "The pieces are the same size. Count them.", [`The pieces are all ${DEN[d]}.`, `${Math.max(a, b)} ${DEN[d]} is more than ${Math.min(a, b)} ${DEN[d]}.`]); },
    (r) => { const a = r.int(2, 6), b = r.int(a + 1, 10); return choice(r, `Which is smaller, ${fx(1, a)} or ${fx(1, b)}?`, fx(1, b), [fx(1, a), "They are equal"], "Think about sharing a cake between more people.", [`More parts means each part is smaller.`, `${fx(1, b)} is smaller than ${fx(1, a)}.`]); },
    (r) => { const d = r.pick([5, 6, 8, 10]), a = r.int(1, d - 2), b = r.int(1, d - a - 1); return num(`${fx(a, d)} + ${fx(b, d)} = ___`, fr(a + b, d), `Fraction(${a},${d}) + Fraction(${b},${d})`, "Add the numerators. The denominator stays.", [`${a} + ${b} = ${a + b}.`, `${fx(a, d)} + ${fx(b, d)} = ${fx(a + b, d)}.`]); },
    (r) => { const d = r.pick([5, 6, 8, 10]), a = r.int(3, d - 1), b = r.int(1, a - 1); return num(`${fx(a, d)} − ${fx(b, d)} = ___`, fr(a - b, d), `Fraction(${a},${d}) - Fraction(${b},${d})`, "Subtract the numerators. The denominator stays.", [`${a} − ${b} = ${a - b}.`, `${fx(a, d)} − ${fx(b, d)} = ${fx(a - b, d)}.`]); },
    (r) => { const d = r.pick([6, 8, 10]), v = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x < d)).slice(0, 3), s = [...v].sort((x, y) => x - y); return choice(r, `Put ${v.map((x) => fx(x, d)).join(", ")} in order, smallest first. Which list is right?`, s.map((x) => fx(x, d)).join(", "), [[...s].reverse().map((x) => fx(x, d)).join(", "), [s[1], s[0], s[2]].map((x) => fx(x, d)).join(", "), [s[0], s[2], s[1]].map((x) => fx(x, d)).join(", ")], "The pieces are the same size. Compare the top numbers.", [`Compare the numerators: ${s.join(", ")}.`, `The order is ${s.map((x) => fx(x, d)).join(", ")}.`]); },
    (r) => { const d = r.pick([6, 8, 10]), a = r.int(1, d - 3), b = r.int(1, d - a - 1), [p, q] = two(r); return num(`${p} eats ${fx(a, d)} of a pie. ${q} eats ${fx(b, d)}. How much is eaten?`, fr(a + b, d), `Fraction(${a},${d}) + Fraction(${b},${d})`, "Add the two fractions.", [`${a} + ${b} = ${a + b}.`, `${fx(a, d)} + ${fx(b, d)} = ${fx(a + b, d)}.`]); },
    (r) => { const d = r.pick([6, 8, 10]), a = r.int(2, d - 1); return num(`${fx(a, d)} + ___ = 1 whole`, fr(d - a, d), `Fraction(${d - a},${d})`, `A whole is ${fx(d, d)}.`, [`1 whole = ${fx(d, d)}.`, `${d} − ${a} = ${d - a}.`, `The missing fraction is ${fx(d - a, d)}.`]); },
    (r) => { const [n, d, m] = eqPick(r); return n === 1 && d === 2 ? word(`What simple fraction is ${fx(m, 2 * m)} equal to?`, ["1/2", "half", "one half", "a half", "one-half"], "Cut the parts into bigger equal parts.", [`${m} is half of ${2 * m}.`, `${fx(m, 2 * m)} = ${fx(1, 2)}.`]) : null; },
    (r) => { const d = r.pick([6, 8, 10]), a = r.int(2, d - 1), [p] = two(r); return num(`${p} has ${fx(a, d)} of a ribbon left. ${p} uses ${fx(1, d)}. How much is left?`, fr(a - 1, d), `Fraction(${a},${d}) - Fraction(1,${d})`, "Take away one piece.", [`${a} − 1 = ${a - 1}.`, `${fx(a, d)} − ${fx(1, d)} = ${fx(a - 1, d)}.`]); },
  ]),
  3: cyc([
    (r) => { const d = r.pick([8, 10]), a = r.int(1, 3), b = r.int(1, 3), c = r.int(1, 3); return a + b + c > d - 1 ? null : num(`${fx(a, d)} + ${fx(b, d)} + ${fx(c, d)} = ___`, fr(a + b + c, d), `Fraction(${a},${d}) + Fraction(${b},${d}) + Fraction(${c},${d})`, "Add all three numerators.", [`${a} + ${b} + ${c} = ${a + b + c}.`, `${fx(a, d)} + ${fx(b, d)} + ${fx(c, d)} = ${fx(a + b + c, d)}.`]); },
    (r) => { const d = r.pick([8, 10]), a = r.int(6, d - 1), b = r.int(1, 2), c = r.int(1, 2); return num(`${fx(a, d)} − ${fx(b, d)} − ${fx(c, d)} = ___`, fr(a - b - c, d), `Fraction(${a},${d}) - Fraction(${b},${d}) - Fraction(${c},${d})`, "Take away one fraction at a time.", [`${a} − ${b} = ${a - b}.`, `${a - b} − ${c} = ${a - b - c}.`, `The answer is ${fx(a - b - c, d)}.`]); },
    (r) => { const d = r.pick([5, 8, 10]), a = r.int(1, d - 3), b = r.int(1, d - a - 1), [n] = two(r); return choice(r, `${n} says ${fx(a, d)} + ${fx(b, d)} = ${fx(a + b, 2 * d)}. What is the right answer?`, fx(a + b, d), [fx(a + b, 2 * d), fx(a * b, d), fx(a + b, d + 1)], "When we add fractions with the same bottom number, the bottom number stays.", [`The pieces stay the same size.`, `${a} + ${b} = ${a + b}, so the answer is ${fx(a + b, d)}.`]); },
    (r) => { const [n, d, m] = eqPick(r, 2); return num(`How many ${DEN[d * m]} are the same as ${fx(n, d)}?`, n * m, `Fraction(${n},${d}) * ${d * m}`, "Multiply the top and the bottom by the same number.", [`${n} × ${m} = ${n * m}.`, `${fx(n, d)} = ${fx(n * m, d * m)}.`]); },
    (r) => { const [n, d, m] = eqPick(r); return choice(r, `${tg(r, "Set")} Which pair of fractions is equal?`, `${fx(n, d)} and ${fx(n * m, d * m)}`, [`${fx(n, d)} and ${fx(n + m, d + m)}`, `${fx(n, d)} and ${fx(n, d * m)}`, `${fx(n, d)} and ${fx(n * m + 1, d * m)}`], "Multiply the top and the bottom by the same number.", [`${fx(n, d)} × ${m} on top and bottom gives ${fx(n * m, d * m)}.`, `So ${fx(n, d)} and ${fx(n * m, d * m)} are equal.`]); },
    (r) => { const d = r.pick([8, 10]), a = r.int(1, 3), b = r.int(1, 3), [p, q] = two(r); return num(`A pizza has ${d} equal slices. ${p} eats ${fx(a, d)} and ${q} eats ${fx(b, d)}. What fraction is left?`, fr(d - a - b, d), `Fraction(${d - a - b},${d})`, "A whole pizza is all the slices.", [`${a} + ${b} = ${a + b} slices eaten.`, `${d} − ${a + b} = ${d - a - b} slices left.`, `${fx(d - a - b, d)} is left.`]); },
    (r) => { const d = r.pick([6, 8, 10]), h = d / 2, a = r.int(1, h - 1), b = h - a, w1 = r.int(1, h - 1) + 1, wrongs = [[a, b + 1], [a + 1, b + 2], [a, b + 3]].filter((x) => x[0] + x[1] !== h); return wrongs.length < 2 ? null : choice(r, `${tg(r, "Set")} Which sum is equal to ${fx(1, 2)}?`, `${fx(a, d)} + ${fx(b, d)}`, wrongs.map((x) => `${fx(x[0], d)} + ${fx(x[1], d)}`), `Half of ${d} ${DEN[d]} is ${h} ${DEN[d]}.`, [`${fx(1, 2)} = ${fx(h, d)}.`, `${a} + ${b} = ${h}, so ${fx(a, d)} + ${fx(b, d)} = ${fx(h, d)}.`]); },
    (r) => { const a = r.int(2, 4), b = r.int(5, 8), c = r.int(9, 10), v = [a, b, c]; return choice(r, `Which is the greatest: ${fx(1, v[0])}, ${fx(1, v[1])} or ${fx(1, v[2])}?`, fx(1, a), [fx(1, b), fx(1, c)], "The bigger the bottom number, the smaller each piece.", [`${fx(1, a)}, ${fx(1, b)} and ${fx(1, c)} are unit fractions.`, `The smallest bottom number means the biggest piece: ${fx(1, a)}.`]); },
    (r) => { const L = [[6, 8, 3, 4], [4, 10, 2, 5], [6, 10, 3, 5], [2, 6, 1, 3], [4, 6, 2, 3], [4, 8, 1, 2], [3, 6, 1, 2]]; const [a, d, n, e] = r.pick(L); const w = { "3/4": ["3/4", "three quarters", "three-quarters"], "2/5": ["2/5", "two fifths"], "3/5": ["3/5", "three fifths"], "1/3": ["1/3", "one third", "a third"], "2/3": ["2/3", "two thirds"], "1/2": ["1/2", "half", "one half", "a half"] }[`${n}/${e}`]; return word(`What is ${fx(a, d)} as a simple fraction?`, w, "Divide the top and the bottom by the same number.", [`${a} ÷ ${a / n} = ${n} and ${d} ÷ ${a / n} = ${e}.`, `${fx(a, d)} = ${fx(n, e)}.`]); },
    (r) => { const d = r.pick([6, 8, 10]), a = r.int(2, d - 2), b = r.int(1, a - 1), c = r.int(1, d - a), [p] = two(r); return num(`${p} has ${fx(a, d)} of a cake. ${p} eats ${fx(b, d)}, then gets ${fx(c, d)} more. How much cake now?`, fr(a - b + c, d), `Fraction(${a},${d}) - Fraction(${b},${d}) + Fraction(${c},${d})`, "Do it one step at a time.", [`${a} − ${b} = ${a - b}.`, `${a - b} + ${c} = ${a - b + c}.`, `${p} has ${fx(a - b + c, d)} of the cake.`]); },
  ]),
};

// ---- t10 Length and perimeter
const ITEMS_LEN = [["the length of a classroom", "m"], ["the length of a pencil", "cm"], ["the thickness of a coin", "mm"], ["the height of a door", "m"], ["the width of a book", "cm"], ["the length of a grain of rice", "mm"], ["the length of a football pitch", "m"], ["the width of your hand", "cm"]];
const UNAME = { mm: ["mm", "millimetre", "millimetres", "millimeter", "millimeters"], cm: ["cm", "centimetre", "centimetres", "centimeter", "centimeters"], m: ["m", "metre", "metres", "meter", "meters"] };
const t10 = {
  2: cyc([
    (r) => { const k = r.int(2, 9); return num(`${k} cm = ___ mm`, k * 10, `${k} * 10`, "1 cm is 10 mm.", [`1 cm = 10 mm.`, `${k} × 10 = ${k * 10}.`], { unit: "mm" }); },
    (r) => { const k = r.int(2, 9); return num(`${k} m = ___ cm`, k * 100, `${k} * 100`, "1 m is 100 cm.", [`1 m = 100 cm.`, `${k} × 100 = ${k * 100}.`], { unit: "cm" }); },
    (r) => { const k = r.int(2, 9) * 10; return num(`${k} mm = ___ cm`, k / 10, `${k} // 10`, "10 mm make 1 cm.", [`10 mm = 1 cm.`, `${k} ÷ 10 = ${k / 10}.`], { unit: "cm" }); },
    (r) => { const k = r.int(2, 9); return num(`${k * 100} cm = ___ m`, k, `${k}`, "100 cm make 1 m.", [`100 cm = 1 m.`, `${k * 100} ÷ 100 = ${k}.`], { unit: "m" }); },
    (r) => { const m = r.int(1, 5), c = r.int(2, 95); return num(`${m} m ${c} cm = ___ cm`, m * 100 + c, `${m} * 100 + ${c}`, "Change the metres to cm first.", [`${m} m = ${m * 100} cm.`, `${m * 100} + ${c} = ${m * 100 + c}.`], { unit: "cm" }); },
    (r) => { const m = r.int(1, 6), c = r.int(2, 95); return num(`${m * 100 + c} cm = ${m} m and ___ cm`, c, `${c}`, "Take away the whole metres.", [`${m} m = ${m * 100} cm.`, `${m * 100 + c} − ${m * 100} = ${c}.`], { unit: "cm" }); },
    (r) => { const [it, u] = r.pick(ITEMS_LEN), o = ["mm", "cm", "m"]; return choice(r, `Which unit is best for ${it}?`, u, o.filter((x) => x !== u), "Think about how big it is.", [`Use mm for tiny things, cm for small things and m for big things.`, `The best unit is ${u}.`]); },
    (r) => { const [it, u] = r.pick(ITEMS_LEN); return word(`Would you measure ${it} in mm, cm or m? Type the unit.`, UNAME[u], "Think about how big it is.", [`Use mm for tiny things, cm for small things and m for big things.`, `The best unit is ${u}.`]); },
    (r) => { const a = r.int(2, 4), b = r.int(110, 390), c = r.int(1, 3) * 100 + r.int(2, 9) * 10, vals = [a * 100, b, c]; if (new Set(vals).size < 3 || Math.max(...vals) !== vals.filter((v) => v === Math.max(...vals))[0] || vals.filter((v) => v === Math.max(...vals)).length > 1) return null; const txt = [`${a} m`, `${b} cm`, `${Math.floor(c / 100)} m ${c % 100} cm`]; const big = vals.indexOf(Math.max(...vals)); return choice(r, `Which is the longest: ${txt.join(", ")}?`, txt[big], txt.filter((_, i) => i !== big), "Change them all to cm.", [`${txt[0]} = ${vals[0]} cm. ${txt[1]} = ${vals[1]} cm. ${txt[2]} = ${vals[2]} cm.`, `The longest is ${txt[big]}.`]); },
    (r) => { const s = r.int(3, 15); return num(`A square has sides of ${s} cm. What is its perimeter?`, 4 * s, `4 * ${s}`, "Add the four sides.", [`All 4 sides are ${s} cm.`, `${s} × 4 = ${4 * s}.`], { unit: "cm" }); },
    (r) => { const l = r.int(6, 20), w = r.int(2, l - 1); return num(`A rectangle is ${l} cm long and ${w} cm wide. What is its perimeter?`, 2 * (l + w), `2 * (${l} + ${w})`, "A rectangle has 2 long sides and 2 short sides.", [`${l} + ${w} + ${l} + ${w} = ${2 * (l + w)}.`], { unit: "cm" }); },
    (r) => { const a = r.int(5, 15), b = r.int(5, 15), c = r.int(5, 15); return num(`A triangle has sides of ${a} cm, ${b} cm and ${c} cm. Find its perimeter.`, a + b + c, `${a} + ${b} + ${c}`, "Add all the sides.", [`${a} + ${b} = ${a + b}.`, `${a + b} + ${c} = ${a + b + c}.`], { unit: "cm" }); },
    (r) => { const a = r.int(60, 180), b = r.int(15, a - 10), [p] = two(r); return num(`${p} cuts ${b} cm off a ${a} cm string. How long is the string now?`, a - b, `${a} - ${b}`, "Cutting off means take away.", [`${a} − ${b} = ${a - b}.`], { unit: "cm" }); },
  ]),
  3: cyc([
    (r) => { const L = r.int(6, 20), W = r.int(3, L - 1); return num(`A rectangle has a perimeter of ${2 * (L + W)} cm. It is ${L} cm long. How wide is it?`, W, `${W}`, "Half of the perimeter is one length plus one width.", [`${2 * (L + W)} ÷ 2 = ${L + W}.`, `${L + W} − ${L} = ${W}.`], { unit: "cm" }); },
    (r) => { const s = r.int(4, 25); return num(`A square has a perimeter of ${4 * s} cm. How long is each side?`, s, `${s}`, "A square has 4 equal sides.", [`${4 * s} ÷ 4 = ${s}.`], { unit: "cm" }); },
    (r) => { const a = r.int(6, 14), b = r.int(6, 14), c = r.int(6, 14); return num(`A triangle has a perimeter of ${a + b + c} cm. Two sides are ${a} cm and ${b} cm. How long is the third side?`, c, `${c}`, "Take the two known sides from the perimeter.", [`${a} + ${b} = ${a + b}.`, `${a + b + c} − ${a + b} = ${c}.`], { unit: "cm" }); },
    (r) => { const m1 = r.int(1, 4), c1 = r.int(20, 90), m2 = r.int(1, 4), c2 = r.int(20, 90); return num(`${m1} m ${c1} cm + ${m2} m ${c2} cm = ___ cm`, (m1 + m2) * 100 + c1 + c2, `${m1} * 100 + ${c1} + ${m2} * 100 + ${c2}`, "Change each length to cm first.", [`${m1} m ${c1} cm = ${m1 * 100 + c1} cm.`, `${m2} m ${c2} cm = ${m2 * 100 + c2} cm.`, `${m1 * 100 + c1} + ${m2 * 100 + c2} = ${(m1 + m2) * 100 + c1 + c2}.`], { unit: "cm" }); },
    (r) => { const m = r.int(3, 9), c = r.int(31, 95), [p] = two(r); return num(`A ribbon is ${m} m long. ${p} cuts off ${c} cm. How many cm are left?`, m * 100 - c, `${m} * 100 - ${c}`, "Change metres to cm first.", [`${m} m = ${m * 100} cm.`, `${m * 100} − ${c} = ${m * 100 - c}.`], { unit: "cm" }); },
    (r) => { const n = r.int(5, 8), s = r.int(3, 12); return num(`A shape has ${n} sides. Every side is ${s} cm long. What is its perimeter?`, n * s, `${n} * ${s}`, "Count the sides, then multiply.", [`${n} equal sides of ${s} cm.`, `${n} × ${s} = ${n * s}.`], { unit: "cm" }); },
    (r) => { const l = r.int(1, 3) * 100, w = r.int(2, 9) * 10; return num(`A rectangle is ${l / 100} m long and ${w} cm wide. What is its perimeter in cm?`, 2 * (l + w), `2 * (${l} + ${w})`, "Use the same unit for both sides.", [`${l / 100} m = ${l} cm.`, `${l} + ${w} + ${l} + ${w} = ${2 * (l + w)}.`], { unit: "cm" }); },
    (r) => { const s = r.int(5, 20), [p] = two(r); return num(`${p} walks round a square garden twice. Each side is ${s} m. How far does ${p} walk?`, 8 * s, `8 * ${s}`, "Find the perimeter first.", [`Perimeter: 4 × ${s} = ${4 * s} m.`, `Twice: ${4 * s} × 2 = ${8 * s}.`], { unit: "m" }); },
    (r) => { const m = r.int(1, 3), c = r.int(20, 90), n = r.int(m * 100 + 5, m * 100 + c - 5); return num(`How much longer is ${m} m ${c} cm than ${n} cm?`, m * 100 + c - n, `${m} * 100 + ${c} - ${n}`, "Change to cm, then subtract.", [`${m} m ${c} cm = ${m * 100 + c} cm.`, `${m * 100 + c} − ${n} = ${m * 100 + c - n}.`], { unit: "cm" }); },
    () => word("What do we call the distance all the way round a shape?", ["perimeter", "the perimeter"], "It is a measure of the edge of the shape.", ["The distance round the edge of a shape is its perimeter."]),
    (r) => { const a = r.int(2, 6) * 100 + r.int(2, 9) * 10, b = a + r.pick([-30, 30, 50]), c = a + r.pick([-60, 20, 70]); const txt = [`${Math.floor(a / 100)} m ${a % 100} cm`, `${b} cm`, `${c} cm`]; const vals = [a, b, c]; if (new Set(vals).size < 3) return null; const sm = vals.indexOf(Math.min(...vals)); return choice(r, `Which is the shortest: ${txt.join(", ")}?`, txt[sm], txt.filter((_, i) => i !== sm), "Change them all to cm.", [`${txt[0]} = ${a} cm.`, `The shortest is ${txt[sm]}.`]); },
  ]),
};

// ---- t11 Mass, capacity and money
const t11 = {
  2: cyc([
    (r) => { const k = r.int(2, 9); return num(`${k} kg = ___ g`, k * 1000, `${k} * 1000`, "1 kg is 1,000 g.", [`1 kg = 1,000 g.`, `${k} × 1,000 = ${k * 1000}.`], { unit: "g" }); },
    (r) => { const k = r.int(2, 9); return num(`${k * 1000} ml = ___ l`, k, `${k}`, "1,000 ml make 1 l.", [`1,000 ml = 1 l.`, `${k * 1000} ÷ 1,000 = ${k}.`], { unit: "l" }); },
    (r) => { const k = r.int(1, 4), g = r.int(1, 9) * 50; return num(`${k} kg ${g} g = ___ g`, k * 1000 + g, `${k} * 1000 + ${g}`, "Change the kg to g first.", [`${k} kg = ${k * 1000} g.`, `${k * 1000} + ${g} = ${k * 1000 + g}.`], { unit: "g" }); },
    (r) => { const k = r.int(1, 4), g = r.int(1, 9) * 100; return num(`${k} l ${g} ml = ___ ml`, k * 1000 + g, `${k} * 1000 + ${g}`, "Change the litres to ml first.", [`${k} l = ${k * 1000} ml.`, `${k * 1000} + ${g} = ${k * 1000 + g}.`], { unit: "ml" }); },
    (r) => { const a = r.int(2, 9) * 50, b = r.int(2, 9) * 50, [p] = two(r); return num(`${p} has a bag of ${a} g of rice and a bag of ${b} g of beans. What is the total mass?`, a + b, `${a} + ${b}`, "Add the two masses.", [`${a} + ${b} = ${a + b}.`], { unit: "g" }); },
    (r) => { const a = r.int(3, 9) * 100, b = r.int(1, 2) * 100 + r.int(0, 1) * 50, [p] = two(r); return num(`A jug holds ${a} ml. A cup holds ${b} ml. How much more does the jug hold?`, a - b, `${a} - ${b}`, "Find the difference.", [`${a} − ${b} = ${a - b}.`], { unit: "ml" }); },
    (r) => { const [it, u] = r.pick([["a spoonful of sugar", "g"], ["a sack of rice", "kg"], ["a cup of juice", "ml"], ["a bucket of water", "l"]]); return choice(r, `Which unit is best for ${it}?`, u, ["g", "kg", "ml", "l"].filter((x) => x !== u).slice(0, 3), "Think about how heavy or how big it is.", [`Use g for light things and kg for heavy things.`, `Use ml for small amounts of liquid and l for big amounts.`, `The best unit is ${u}.`]); },
    (r) => { const k = r.int(1, 3), g = r.pick([900, 1100, 1200, 1500, 1800, 2200].filter((x) => x !== k * 1000)); return choice(r, `Which is heavier: ${k} kg or ${g} g?`, g > k * 1000 ? `${g} g` : `${k} kg`, [g > k * 1000 ? `${k} kg` : `${g} g`, "They are the same"], "Change kg to g.", [`${k} kg = ${k * 1000} g.`, `Compare ${k * 1000} g and ${g} g.`, `${g > k * 1000 ? g + " g" : k + " kg"} is heavier.`]); },
    (r) => { const k = r.int(2, 9); return num(`฿${k} = ___ satang`, k * 100, `${k} * 100`, "100 satang make ฿1.", [`฿1 = 100 satang.`, `${k} × 100 = ${k * 100}.`], { unit: "satang" }); },
    (r) => { const a = r.int(2, 9) * 5 + 25, b = r.int(2, 9) * 5; return num(`A sweet costs ${a} satang. A gum costs ${b} satang. How much for both?`, a + b, `${a} + ${b}`, "Add the satang.", [`${a} + ${b} = ${a + b}.`], { unit: "satang" }); },
    (r) => { const c = r.int(12, 78), pay = r.pick([100, 100, 50]), [p] = two(r); return num(`${p} buys a rubber for ฿${c} and pays ฿${pay}. How much change does ${p} get?`, pay - c, `${pay} - ${c}`, "Count up from the price to the money you paid.", [`${pay} − ${c} = ${pay - c}.`], { unit: "baht" }); },
    (r) => { const a = r.int(1, 6), s = r.pick([25, 50, 75]), b = r.int(1, 6), t = r.pick([25, 50, 75]); return num(`${a} baht ${s} satang + ${b} baht ${t} satang = ___ satang`, a * 100 + s + b * 100 + t, `${a * 100 + s} + ${b * 100 + t}`, "Change each amount to satang.", [`${a} baht ${s} satang = ${a * 100 + s} satang.`, `${b} baht ${t} satang = ${b * 100 + t} satang.`, `${a * 100 + s} + ${b * 100 + t} = ${a * 100 + s + b * 100 + t}.`], { unit: "satang" }); },
    (r) => { const u = r.pick([["How much a bottle can hold is called its capacity. Which unit is bigger: ml or l? Type it.", ["l", "litre", "litres", "liter"], "A litre is 1,000 ml.", ["1 l = 1,000 ml.", "So the litre is bigger."]], ["Which unit is smaller: g or kg? Type it.", ["g", "gram", "grams"], "1 kg is 1,000 g.", ["1 kg = 1,000 g.", "So the gram is smaller."]]]); return word(u[0], u[1], u[2], u[3]); },
  ]),
  3: cyc([
    (r) => { const k = r.int(1, 2), g = r.int(2, 9) * 50, s = r.int(1, 4) * 50; return k * 1000 + g - s < 0 ? null : num(`${k} kg ${g} g − ${s} g = ___ g`, k * 1000 + g - s, `${k} * 1000 + ${g} - ${s}`, "Change to grams first.", [`${k} kg ${g} g = ${k * 1000 + g} g.`, `${k * 1000 + g} − ${s} = ${k * 1000 + g - s}.`], { unit: "g" }); },
    (r) => { const c = r.pick([150, 200, 250]), k = r.int(2, 4), [p] = two(r); return num(`A bottle holds 1 l. ${p} pours ${k} cups of ${c} ml from it. How many ml are left?`, 1000 - k * c, `1000 - ${k} * ${c}`, "Work out the total poured first.", [`${k} × ${c} = ${k * c}.`, `1,000 − ${k * c} = ${1000 - k * c}.`], { unit: "ml" }); },
    (r) => { const k = r.int(3, 9), g = r.pick([250, 500]); return num(`${k} bags each have a mass of ${g} g. What is the total mass in kg?`, (k * g) / 1000, `${k} * ${g} / 1000`, "Find the total in grams, then change to kg.", [`${k} × ${g} = ${k * g} g.`, `${k * g} ÷ 1,000 = ${(k * g) / 1000} kg.`], { unit: "kg" }); },
    (r) => { const a = r.int(12, 45), b = r.int(12, 45), pay = r.pick([100, 200]), [p] = two(r); return a + b >= pay ? null : num(`${p} buys a book for ฿${a} and a pen for ฿${b}. ${p} pays ฿${pay}. How much change?`, pay - a - b, `${pay} - ${a} - ${b}`, "Add the prices first.", [`${a} + ${b} = ${a + b}.`, `${pay} − ${a + b} = ${pay - a - b}.`], { unit: "baht" }); },
    (r) => { const a = r.int(5, 9), s = r.pick([25, 50, 75]), b = r.int(1, 4), t = r.pick([5, 10, 20].map((x) => x * 1).filter((x) => x < s)); return t === undefined ? null : num(`${a} baht ${s} satang − ${b} baht ${t} satang = ___ satang`, a * 100 + s - b * 100 - t, `${a * 100 + s} - ${b * 100 + t}`, "Change each amount to satang.", [`${a * 100 + s} satang − ${b * 100 + t} satang.`, `${a * 100 + s} − ${b * 100 + t} = ${a * 100 + s - b * 100 - t}.`], { unit: "satang" }); },
    (r) => { const l = r.int(2, 4), m = r.int(100, 400), v = l * 1000 + m, w = v + r.pick([-50, 50, 100]); const same = v === w; return same ? null : choice(r, `Which is more: ${l} l ${m} ml or ${w} ml?`, v > w ? `${l} l ${m} ml` : `${w} ml`, [v > w ? `${w} ml` : `${l} l ${m} ml`, "They are the same"], "Change both to ml.", [`${l} l ${m} ml = ${v} ml.`, `Compare ${v} ml and ${w} ml.`, `${v > w ? v : w} ml is more.`]); },
    (r) => { const g = r.int(2, 9) * 100 + 50, [p] = two(r); return num(`A bag of rice has a mass of 2 kg. ${p} uses ${g} g. How many g are left?`, 2000 - g, `2000 - ${g}`, "Change 2 kg to g.", [`2 kg = 2,000 g.`, `2,000 − ${g} = ${2000 - g}.`], { unit: "g" }); },
    (r) => { const c = r.pick([100, 200, 250, 500]), l = r.int(1, 3), n = (l * 1000) / c; return Number.isInteger(n) && n <= 20 ? num(`How many cups of ${c} ml can you fill from ${l} l of water?`, n, `${l * 1000} // ${c}`, `Change the litres to ml, then divide.`, [`${l} l = ${l * 1000} ml.`, `${l * 1000} ÷ ${c} = ${n}.`], { unit: "cups" }) : null; },
    (r) => { const n = r.int(3, 9), c = r.int(5, 9), [p] = two(r); return num(`${p} buys ${n} pencils at ฿${c} each and pays ฿100. How much change?`, 100 - n * c, `100 - ${n} * ${c}`, "Find the cost of all the pencils first.", [`${n} × ${c} = ${n * c}.`, `100 − ${n * c} = ${100 - n * c}.`], { unit: "baht" }); },
    (r) => { const a = r.int(2, 9) * 100 + 50, b = r.int(1, 8) * 100, c = r.int(1, 5) * 100; return num(`A fish has a mass of ${a} g, a melon ${b} g and a cabbage ${c} g. What is the total mass in g?`, a + b + c, `${a} + ${b} + ${c}`, "Add all three.", [`${a} + ${b} = ${a + b}.`, `${a + b} + ${c} = ${a + b + c}.`], { unit: "g" }); },
    (r) => { const k = r.int(2, 5); return num(`${k} l 500 ml − 1 l 200 ml = ___ ml`, (k - 1) * 1000 + 300, `${k * 1000 + 500 - 1200}`, "Change to ml first.", [`${k} l 500 ml = ${k * 1000 + 500} ml.`, `1 l 200 ml = 1,200 ml.`, `${k * 1000 + 500} − 1,200 = ${k * 1000 - 700}.`], { unit: "ml" }); },
  ]),
};

// ---- t12 Telling the time
const ROM = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const clockSvg = (h, m, roman) => {
  const P = (a, L) => [(70 + L * Math.sin((a * Math.PI) / 180)).toFixed(1), (70 - L * Math.cos((a * Math.PI) / 180)).toFixed(1)];
  let d = "";
  for (let i = 0; i < 60; i++) { const a = i * 6, [x1, y1] = P(a, i % 5 ? 58 : 55), [x2, y2] = P(a, 62); d += `M${x1} ${y1}L${x2} ${y2}`; }
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140"><circle cx="70" cy="70" r="64" fill="#fff" stroke="#333" stroke-width="2"/><path d="${d}" stroke="#333" stroke-width="1" fill="none"/>`;
  for (let i = 1; i <= 12; i++) { const [x, y] = P(i * 30, 44); s += `<text x="${x}" y="${(+y + 4).toFixed(1)}" font-size="${roman ? 9 : 12}" text-anchor="middle" fill="#333">${roman ? ROM[i] : i}</text>`; }
  const [hx, hy] = P(((h % 12) + m / 60) * 30, 30), [mx, my] = P(m * 6, 48);
  return s + `<line x1="70" y1="70" x2="${hx}" y2="${hy}" stroke="#333" stroke-width="4" stroke-linecap="round"/><line x1="70" y1="70" x2="${mx}" y2="${my}" stroke="#f2994a" stroke-width="2.5" stroke-linecap="round"/><circle cx="70" cy="70" r="3" fill="#333"/></svg>`;
};
const tm = (h, m) => `${h}:${String(m).padStart(2, "0")}`;
const hh = (h) => ((h - 1 + 12) % 12) + 1;
const clockQ = (r, minutes, roman, stemPrefix) => {
  const h = r.int(1, 12), m = r.pick(minutes), c = tm(h, m);
  const sw = m % 5 === 0 ? tm(hh(m / 5 || 12), (h * 5) % 60) : tm(hh(h + 1), m);
  const wr = [tm(hh(h + 1), m), tm(hh(h - 1), m), sw];
  return choice(r, `${stemPrefix}${r.int(1, 99)}. What time does it show?`, c, wr, "Read the short hand for the hour. Count minutes with the long hand.", [`The short hand has just passed ${h}, so the hour is ${h}.`, `The long hand shows ${m} minutes past the hour.`, `The time is ${c}.`], { figure: clockSvg(h, m, roman), figureAlt: `A clock face with ${roman ? "Roman numerals" : "numbers"} 1 to 12. Read the time from the two hands.` });
};
const MONTHS30 = ["April", "June", "September", "November"], MONTHS31 = ["January", "March", "May", "July", "August", "October", "December"];
const t12 = {
  2: cyc([
    (r) => clockQ(r, [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], false, "Clock "),
    (r) => clockQ(r, [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], true, "Roman clock "),
    (r) => { const k = r.int(2, 6); return num(`How many minutes are in ${k} hours?`, k * 60, `${k} * 60`, "1 hour is 60 minutes.", [`1 hour = 60 minutes.`, `${k} × 60 = ${k * 60}.`], { unit: "minutes" }); },
    (r) => { const k = r.int(2, 5); return num(`How many seconds are in ${k} minutes?`, k * 60, `${k} * 60`, "1 minute is 60 seconds.", [`1 minute = 60 seconds.`, `${k} × 60 = ${k * 60}.`], { unit: "seconds" }); },
    (r) => { const mo = r.pick([...MONTHS30, ...MONTHS31]); return num(`How many days are in ${mo}?`, MONTHS30.includes(mo) ? 30 : 31, `${MONTHS30.includes(mo) ? 30 : 31}`, "April, June, September and November have 30 days.", [MONTHS30.includes(mo) ? `${mo} is one of the 30-day months.` : `${mo} is not a 30-day month and not February.`, `${mo} has ${MONTHS30.includes(mo) ? 30 : 31} days.`], { unit: "days" }); },
    (r) => { const n = r.int(2, 12); return word(`Which Roman numeral stands for ${n}?`, [ROM[n], ROM[n].toLowerCase()], "I is 1, V is 5 and X is 10.", [`Build ${n} from I, V and X.`, `${n} is ${ROM[n]}.`]); },
    (r) => { const n = r.int(2, 12); return num(`What number is the Roman numeral ${ROM[n]}?`, n, `${n}`, "I is 1, V is 5 and X is 10.", [`${ROM[n]} is made from I, V and X.`, `${ROM[n]} is ${n}.`]); },
    (r) => { const h = r.int(1, 11), m = r.pick([5, 10, 15, 20, 30, 45]); return choice(r, `What is ${tm(h, m)} p.m. on the 24-hour clock?`, tm(h + 12, m), [tm(h, m).padStart(5, "0"), tm(h + 10, m), tm(h + 2, m)].filter((x) => x !== tm(h + 12, m)), "After noon, add 12 to the hour.", [`It is p.m., so add 12.`, `${h} + 12 = ${h + 12}.`, `The time is ${tm(h + 12, m)}.`]); },
    (r) => { const h = r.int(14, 23), m = r.pick([10, 15, 25, 40, 50]); return choice(r, `Which time is the same as ${h}:${String(m).padStart(2, "0")}?`, `${h - 12}:${String(m).padStart(2, "0")} p.m.`, [`${h - 12}:${String(m).padStart(2, "0")} a.m.`, `${h - 13}:${String(m).padStart(2, "0")} p.m.`, `${h - 11}:${String(m).padStart(2, "0")} p.m.`], "Take away 12 from the hour.", [`${h} is more than 12, so it is p.m.`, `${h} − 12 = ${h - 12}.`]); },
    (r) => { const act = r.pick([["Breakfast is at 7:15 in the morning.", "a.m."], ["School ends at 3:30 in the afternoon.", "p.m."], ["Dinner is at 6:45 in the evening.", "p.m."], ["You wake up at 6:30 in the morning.", "a.m."]]); return word(`${act[0]} Is that a.m. or p.m.? Type it.`, act[1] === "a.m." ? ["a.m.", "am", "a.m", "AM"] : ["p.m.", "pm", "p.m", "PM"], "a.m. is before noon. p.m. is after noon.", [act[1] === "a.m." ? "Morning is before noon, so it is a.m." : "Afternoon and evening are after noon, so it is p.m.", `So it is ${act[1]}.`]); },
    (r) => { const h = r.int(1, 10), m = r.pick([0, 5, 10, 15, 20, 30, 40, 45, 50]), add = r.int(10, 40), end = m + add; if (end <= 60 || end >= 120) return null; const e = end - 60, [n] = two(r); return num(`A film starts at ${tm(h, m)} p.m. and ends at ${tm(h + 1, e)} p.m. How many minutes long is it?`, add, `${60 - m} + ${e}`, "Count on to the next hour first.", [`${tm(h, m)} to ${h + 1}:00 is ${60 - m} minutes.`, `${h + 1}:00 to ${tm(h + 1, e)} is ${e} minutes.`, `${60 - m} + ${e} = ${add}.`], { unit: "minutes" }); },
    (r) => { const k = r.int(2, 4); return num(`How many days are in ${k} weeks?`, 7 * k, `7 * ${k}`, "1 week is 7 days.", [`1 week = 7 days.`, `${k} × 7 = ${7 * k}.`], { unit: "days" }); },
  ]),
  3: cyc([
    (r) => clockQ(r, [3, 7, 12, 18, 23, 28, 33, 37, 42, 47, 52, 58], false, "Clock "),
    (r) => clockQ(r, [5, 10, 20, 25, 35, 40, 50, 55], true, "Roman clock "),
    (r) => { const h = r.int(6, 9), m = r.pick([10, 20, 30, 40, 50]), e = r.int(1, 2), em = r.pick([5, 15, 25, 35]); const mins = e * 60 + em - m; return mins <= 60 || mins > 200 ? null : num(`A lesson starts at ${tm(h, m)} a.m. and ends at ${tm(h + e, em)} a.m. How many minutes is that?`, mins, `${(h + e) * 60 + em - h * 60 - m}`, "Count on to the next hour, then add the hours and minutes.", [`${tm(h, m)} to ${h + 1}:00 is ${60 - m} minutes.`, `${h + 1}:00 to ${tm(h + e, em)} is ${(e - 1) * 60 + em} minutes.`, `${60 - m} + ${(e - 1) * 60 + em} = ${mins}.`], { unit: "minutes" }); },
    (r) => { const h = r.int(1, 9), m = r.pick([10, 15, 20, 30, 40, 50]), d = r.pick([25, 35, 45, 50]), t = m + d, eh = h + Math.floor(t / 60), em = t % 60; return t < 60 ? null : choice(r, `A lesson starts at ${tm(h, m)} a.m. and lasts ${d} minutes. When does it end?`, `${tm(eh, em)} a.m.`, [`${tm(eh, em === 0 ? 5 : (em + 10) % 60)} a.m.`, `${tm(h, t - 60 + 10)} a.m.`, `${tm(eh + 1, em)} a.m.`], "Count on to the next hour, then the rest.", [`${tm(h, m)} to ${h + 1}:00 is ${60 - m} minutes.`, `${d} − ${60 - m} = ${d - 60 + m} minutes more.`, `It ends at ${tm(eh, em)} a.m.`]); },
    (r) => { const t24 = (a, b) => `${String(a).padStart(2, "0")}:${String(b).padStart(2, "0")}`;
      const sh = r.int(8, 15), sm = r.pick([10, 20, 25, 40, 50]), eh = sh + r.int(1, 2), em = r.pick([5, 15, 30]); const mins = (eh * 60 + em) - (sh * 60 + sm); return mins <= 0 || mins > 180 ? null : num(`A train leaves at ${t24(sh, sm)} and arrives at ${t24(eh, em)}. How many minutes is the trip?`, mins, `${eh * 60 + em - sh * 60 - sm}`, "Count on to the next hour first.", [`${t24(sh, sm)} to ${t24(sh + 1, 0)} is ${60 - sm} minutes.`, `${t24(sh + 1, 0)} to ${t24(eh, em)} is ${mins - (60 - sm)} minutes.`, `${60 - sm} + ${mins - (60 - sm)} = ${mins}.`], { unit: "minutes" }); },
    (r) => { const h = r.int(1, 3), m = r.pick([10, 15, 20, 25, 40, 45]); return num(`${plural(h, "hour")} ${m} minutes = ___ minutes`, h * 60 + m, `${h} * 60 + ${m}`, "Change the hours to minutes first.", [`${h} hour = ${h * 60} minutes.`, `${h * 60} + ${m} = ${h * 60 + m}.`], { unit: "minutes" }); },
    (r) => { const mm = r.pick([["June", "July", 61], ["April", "May", 61], ["July", "August", 62], ["September", "October", 61], ["November", "December", 61]]); return num(`How many days are in ${mm[0]} and ${mm[1]} together?`, mm[2], `${mm[2]}`, "Remember which months have 30 days.", [`${mm[0]} has ${MONTHS30.includes(mm[0]) ? 30 : 31} days.`, `${mm[1]} has ${MONTHS30.includes(mm[1]) ? 30 : 31} days.`, `${MONTHS30.includes(mm[0]) ? 30 : 31} + ${MONTHS30.includes(mm[1]) ? 30 : 31} = ${mm[2]}.`], { unit: "days" }); },
    (r) => { const h = r.int(1, 2), m = r.int(5, 55); return m % 5 ? null : num(`${h * 60 + m} minutes = ${h} hour and ___ minutes`, m, `${m}`, "Take away the full hours.", [`${h} hour = ${h * 60} minutes.`, `${h * 60 + m} − ${h * 60} = ${m}.`], { unit: "minutes" }); },
    (r) => { const h = r.int(2, 11), m = r.pick([5, 10, 20, 25]); return choice(r, `What time is ${m} minutes to ${h + 1}?`, tm(h, 60 - m), [tm(h + 1, m), tm(h, m), tm(h + 1, 60 - m)], "Count back from the hour.", [`${m} minutes before ${h + 1}:00.`, `${h + 1}:00 − ${m} minutes = ${tm(h, 60 - m)}.`]); },
    () => num("How many days are in a leap year?", 366, "366", "A normal year has 365 days.", ["A leap year has 1 extra day.", "365 + 1 = 366."], { unit: "days" }),
    (r) => { const k = r.int(2, 4), n = r.int(2, 5); return num(`There are ${k * 7 + n} days until the holiday. How many weeks and days is that? Type the number of weeks.`, k, `${k * 7 + n} // 7`, "1 week is 7 days.", [`${k} weeks = ${k * 7} days.`, `${k * 7 + n} = ${k * 7} + ${n}.`, `That is ${k} weeks and ${n} days.`], { unit: "weeks" }); },
  ]),
};

// ---- t13 Angles, lines and shapes
const angleSvg = (th) => {
  const vx = 70, vy = 105, x2 = (vx + 80 * Math.cos((th * Math.PI) / 180)).toFixed(1), y2 = (vy - 80 * Math.sin((th * Math.PI) / 180)).toFixed(1);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120"><polyline points="160,${vy} ${vx},${vy} ${x2},${y2}" fill="none" stroke="#333" stroke-width="2.5"/>`;
  if (th === 90) s += `<rect x="${vx}" y="${vy - 12}" width="12" height="12" fill="none" stroke="#f2994a" stroke-width="2"/>`;
  return s + "</svg>";
};
const linesSvg = (kind, tilt) => {
  const body = kind === "parallel"
    ? `<line x1="45" y1="38" x2="135" y2="38" stroke="#333" stroke-width="3"/><line x1="45" y1="82" x2="135" y2="82" stroke="#333" stroke-width="3"/>`
    : `<line x1="90" y1="12" x2="90" y2="108" stroke="#333" stroke-width="3"/><line x1="40" y1="60" x2="140" y2="60" stroke="#333" stroke-width="3"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120"><g transform="rotate(${tilt} 90 60)">${body}</g></svg>`;
};
const threeLinesSvg = (cols) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120"><g transform="rotate(12 90 60)"><line x1="25" y1="35" x2="155" y2="35" stroke="${cols[0]}" stroke-width="4"/><line x1="25" y1="85" x2="155" y2="85" stroke="${cols[1]}" stroke-width="4"/><line x1="60" y1="8" x2="105" y2="112" stroke="${cols[2]}" stroke-width="4"/></g></svg>`;
const ANG = ["smaller than a right angle", "a right angle", "bigger than a right angle"];
const SOLID = { cube: [6, 12, 8], cuboid: [6, 12, 8], "square-based pyramid": [5, 8, 5] };
const PROP = ["faces", "edges", "vertices"];
const t13 = {
  2: cyc([
    (r) => { const th = r.pick([30, 45, 60, 75, 90, 90, 110, 125, 140, 155]); const c = th < 90 ? 0 : th === 90 ? 1 : 2; return choice(r, `${tg(r, "Angle")} How big is it?`, ANG[c], ANG.filter((_, i) => i !== c), "Compare it with the corner of a book.", [`A right angle is a square corner.`, `This angle is ${ANG[c]}.`], { figure: angleSvg(th), figureAlt: `Two lines meeting at a point to make an angle that is ${ANG[c]}.` }); },
    (r) => { const t = r.pick([["a half turn", 2], ["a three-quarter turn", 3]]); return num(`How many right angles make ${t[0]}?`, t[1], `${t[1]}`, "A quarter turn is one right angle.", [`One right angle is a quarter turn.`, `${t[0]} is ${t[1]} quarter turns.`, `So it is ${t[1]} right angles.`]); },
    (r) => { const k = r.pick(["parallel", "perpendicular"]), tilt = r.pick([0, 15, 30, 60, 100, 160]); return choice(r, `${tg(r, "Lines")} What are these two lines called?`, k, ["parallel", "perpendicular", "vertical"].filter((x) => x !== k), "Do they meet? At what angle?", [k === "parallel" ? "The lines stay the same distance apart and never meet." : "The lines meet at a right angle.", `They are ${k}.`], { figure: linesSvg(k, tilt), figureAlt: k === "parallel" ? "Two straight lines that stay the same distance apart." : "Two straight lines that cross at a square corner." }); },
    (r) => { const q = r.pick([["A line that goes straight up and down is ___ (horizontal or vertical). Type it.", ["vertical"], "Think of a flag pole.", ["A line straight up and down is vertical."]], ["A flat line, like where the sea meets the sky, is ___ (horizontal or vertical). Type it.", ["horizontal"], "Think of the sea.", ["A flat line like the horizon is horizontal."]]]); return word(q[0], q[1], q[2], q[3]); },
    (r) => { const q = r.pick([["Which shape has 4 equal sides and 4 right angles?", "square", ["rectangle", "triangle"], "All 4 sides must be the same length.", ["A square has 4 equal sides and 4 right angles.", "A rectangle's sides are not all equal."]], ["Which shape has 3 straight sides?", "triangle", ["square", "circle"], "Count the sides.", ["A triangle has 3 sides.", "A square has 4 sides and a circle has none."]], ["Which shape has 4 right angles but sides that are not all equal?", "rectangle", ["square", "triangle"], "The long sides and short sides are different.", ["A rectangle has 4 right angles.", "Its long sides are longer than its short sides."]]]); return choice(r, q[0], q[1], q[2], q[3], q[4]); },
    (r) => { const s = r.pick(Object.keys(SOLID)), p = r.int(0, 2); return num(`How many ${PROP[p]} does a ${s} have?`, SOLID[s][p], `${SOLID[s][p]}`, "Picture the shape, or count on a model.", [`A ${s} has ${SOLID[s][0]} faces, ${SOLID[s][1]} edges and ${SOLID[s][2]} vertices.`, `So it has ${SOLID[s][p]} ${PROP[p]}.`]); },
    (r) => { const o = r.pick(["a sheet of paper", "a window", "a door", "a table top", "a book"]); return choice(r, `What angle does the corner of ${o} make?`, "a right angle", ["smaller than a right angle", "bigger than a right angle"], "Think of a square corner.", [`The corner of ${o} is square.`, "So it is a right angle."]); },
    (r) => { const h = r.pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]), c = [3, 9].includes(h) ? 1 : [1, 2, 10, 11].includes(h) ? 0 : 2; return choice(r, `The hands of a clock show ${h} o'clock. What angle do they make?`, ANG[c].replace("smaller", "less").replace("bigger", "more"), ANG.filter((_, i) => i !== c).map((x) => x.replace("smaller", "less").replace("bigger", "more")), "Picture the clock face. A right angle is a square corner.", [h === 3 || h === 9 ? "At 3 o'clock and 9 o'clock the hands make a right angle." : h < 3 || h > 9 ? `At ${h} o'clock the hands are close together, so the angle is less than a right angle.` : `At ${h} o'clock the hands are far apart, so the angle is more than a right angle.`, `The angle is ${ANG[c].replace("smaller", "less").replace("bigger", "more")}.`]); },
    (r) => { const s = r.pick([["square", 4], ["rectangle", 4]]); return num(`How many right angles does a ${s[0]} have?`, s[1], `${s[1]}`, "Count the corners.", [`Every corner of a ${s[0]} is a right angle.`, `A ${s[0]} has ${s[1]} corners, so ${s[1]} right angles.`]); },
    (r) => word("What word describes two lines that never meet and stay the same distance apart?", ["parallel"], "Think of the rails of a train track.", ["Lines that never meet and stay the same distance apart are parallel."]),
    (r) => { const s = r.pick(["cube", "cuboid"]); return choice(r, `Which describes a ${s}?`, "6 flat faces and 8 vertices", ["5 flat faces and 5 vertices", "4 flat faces and 6 vertices"], "Think about the faces you can count.", [`A ${s} has 6 faces, 12 edges and 8 vertices.`, "So 6 flat faces and 8 vertices is right."]); },
  ].filter(Boolean)),
  3: cyc([
    (r) => { const c = r.shuffle(["red", "blue", "green"]); return choice(r, `${tg(r, "Lines")} Which two lines are parallel?`, `the ${c[0]} and ${c[1]} lines`, [`the ${c[0]} and ${c[2]} lines`, `the ${c[1]} and ${c[2]} lines`], "Parallel lines never meet. One line crosses the other two.", [`The ${c[0]} and ${c[1]} lines stay the same distance apart.`, `The ${c[2]} line crosses both of them.`], { figure: threeLinesSvg(c.map((x) => ({ red: "#d33", blue: "#25a", green: "#2a2" }[x]))), figureAlt: `Three lines: a ${c[0]} line and a ${c[1]} line that are parallel, and a ${c[2]} line that crosses both.` }); },
    (r) => { const k = r.int(1, 3), m = k * 15; return num(`The minute hand moves for ${m} minutes. How many right angles does it turn?`, k, `${m} // 15`, "A quarter turn of the clock is 15 minutes.", [`15 minutes is a quarter turn, or 1 right angle.`, `${m} ÷ 15 = ${k}.`], { unit: "right angles" }); },
    (r) => { const th = r.pick([60, 75, 105, 120]); const c = th < 90 ? 0 : 2; return choice(r, `${tg(r, "Angle")} Is it smaller or bigger than a right angle?`, ANG[c], ANG.filter((_, i) => i !== c), "Compare it with a square corner.", [`A right angle is a square corner.`, `This angle is ${ANG[c]}.`], { figure: angleSvg(th), figureAlt: `Two lines meeting at a point to make an angle that is ${ANG[c]}.` }); },
    (r) => { const s = r.pick(["rectangle", "cube", "square"]); const q = { rectangle: ["Which is true for every rectangle?", "It has 4 right angles", ["All 4 sides are equal", "It has no parallel sides"], ["A rectangle has 4 right angles.", "Only a square has 4 equal sides."]], cube: ["Which is true for a cube?", "All 6 faces are squares", ["It has 4 faces", "It has 6 vertices"], ["A cube has 6 square faces, 12 edges and 8 vertices.", "So all 6 faces are squares."]], square: ["Which is true for every square?", "All 4 sides are equal and it has 4 right angles", ["It has 3 sides", "It has no right angles"], ["A square has 4 equal sides and 4 right angles.", "That matches the first choice."]] }[s]; return choice(r, q[0], q[1], q[2], "Think about each shape's sides and angles.", q[3]); },
    (r) => { const a = r.int(1, 3), b = r.int(1, 3); return num(`A robot turns ${plural(a, "right angle")} and then ${b} more. How many right angles is that in all?`, a + b, `${a} + ${b}`, "Add the turns.", [`${a} + ${b} = ${a + b}.`, `The robot turned ${a + b} right angles.`], { unit: "right angles" }); },
    (r) => { const f = r.pick([["east", "west"], ["west", "east"], ["south", "north"]]); return choice(r, `You face ${f[0]}. You make a half turn. Which way do you face now?`, f[1], ["north", "south", "east", "west"].filter((x) => x !== f[1]), "A half turn means you turn to face the opposite way.", [`A half turn is 2 right angles.`, `Opposite of ${f[0]} is ${f[1]}.`]); },
    (r) => { const a = r.pick([[["cube", 0], ["cuboid", 0], "faces"], [["cube", 2], ["square-based pyramid", 2], "vertices"], [["cube", 1], ["square-based pyramid", 1], "edges"]]); const p = SOLID[a[0][0]][a[0][1]], q = SOLID[a[1][0]][a[1][1]]; return num(`How many ${a[2]} do a ${a[0][0]} and a ${a[1][0]} have in all?`, p + q, `${p} + ${q}`, "Find each one, then add.", [`A ${a[0][0]} has ${p}. A ${a[1][0]} has ${q}.`, `${p} + ${q} = ${p + q}.`]); },
    (r) => r.pick([() => word("What is the name of a 3D shape with 6 square faces?", ["cube", "a cube"], "A dice has this shape.", ["A 3D shape with 6 square faces is a cube."]), () => word("What 2D shape is each face of a cube?", ["square", "a square"], "Look at one face of a dice.", ["Each face of a cube is a square."])])(),
    (r) => { const a = r.int(2, 5), b = r.int(1, 3); return num(`A square has 4 right angles. How many right angles are there on ${plural(a, "square")} and ${plural(b, "rectangle")}?`, 4 * (a + b), `4 * (${a} + ${b})`, "Every square and every rectangle has 4 right angles.", [`${a} + ${b} = ${a + b} shapes.`, `${a + b} × 4 = ${4 * (a + b)}.`], { unit: "right angles" }); },
    (r) => choice(r, "Which shape has no parallel sides?", "triangle", ["square", "rectangle"], "Look for sides that stay the same distance apart.", ["A square and a rectangle have parallel sides.", "No two sides of a triangle are parallel."]),
    (r) => { const k = r.pick([3, 6, 9]); return num(`The minute hand starts at the 12 and moves to the ${k}. How many right angles has it turned?`, k / 3, `${k} // 3`, "From 12 to 3 is a quarter turn.", [`12 to 3 is 1 right angle.`, `12 to ${k} is ${k / 3} right angles.`]); },
    (r) => word("What word describes two lines that meet at a right angle?", ["perpendicular"], "The corner of a book is a good example.", ["Lines that meet at a right angle are perpendicular."]),
  ]),
};

// ---- t14 Bar charts, pictograms and tables
const SETS = [["Favourite fruit", ["mango", "banana", "apple", "papaya"]], ["Favourite pet", ["dog", "cat", "fish", "bird"]], ["Favourite sport", ["football", "tennis", "swimming", "running"]], ["Favourite drink", ["milk", "juice", "water", "tea"]], ["Favourite colour", ["red", "blue", "green", "yellow"]], ["Favourite animal", ["monkey", "tiger", "turtle", "panda"]]];
const barSvg = (title, cats, vals, step) => {
  const max = Math.ceil(Math.max(...vals) / step) * step, y = (v) => (150 - (v / max) * 115).toFixed(1);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 310 175"><text x="170" y="14" font-size="13" text-anchor="middle" fill="#333">${title}</text>`;
  for (let v = 0; v <= max; v += step) s += `<line x1="40" y1="${y(v)}" x2="300" y2="${y(v)}" stroke="#ccc"/><text x="34" y="${(+y(v) + 4).toFixed(1)}" font-size="11" text-anchor="end" fill="#333">${v}</text>`;
  cats.forEach((c, i) => { const x = 52 + i * 62; s += `<rect x="${x}" y="${y(vals[i])}" width="36" height="${(150 - +y(vals[i])).toFixed(1)}" fill="${["#f2994a", "#56a0d3", "#6fcf97", "#bb6bd9"][i]}"/><text x="${x + 18}" y="166" font-size="11" text-anchor="middle" fill="#333">${c}</text>`; });
  return s + "</svg>";
};
const chart = (r, step, half = false) => {
  const [title, cats] = r.pick(SETS), n = r.int(3, 6);
  const vals = cats.map(() => (half ? r.int(1, n * 2) * (step / 2) : r.int(1, n) * step));
  const cls = `Class 2${r.pick("ABCDEFGH")}`;
  return { title, cats, vals, step, cls, fig: barSvg(title, cats, vals, step), alt: `A bar chart called ${title}. ${cats.map((c, i) => `${c} ${vals[i]}`).join(", ")}. The scale goes up in ${step}s.` };
};
const withChart = (c, q) => ({ ...q, figure: c.fig, figureAlt: c.alt });
const pictoTable = (cats, stars, per) => ({ header: ["Choice", `Votes (each ⭐ means ${per} children)`], rows: cats.map((c, i) => [c, "⭐".repeat(stars[i])]) });
const t14 = {
  2: cyc([
    (r) => { const c = chart(r, r.pick([2, 5, 10])), k = r.int(0, 3); return withChart(c, num(`${c.cls} voted. Look at the bar chart. How many children chose ${c.cats[k]}?`, c.vals[k], `${c.vals[k]}`, "Find the top of the bar. Read across to the scale.", [`The ${c.cats[k]} bar reaches ${c.vals[k]}.`, `${c.vals[k]} children chose ${c.cats[k]}.`], { unit: "children" })); },
    (r) => { const c = chart(r, r.pick([2, 5])), m = Math.max(...c.vals); return c.vals.filter((v) => v === m).length > 1 ? null : withChart(c, word(`${c.cls} voted. Look at the bar chart. Which choice is the most popular?`, [c.cats[c.vals.indexOf(m)]], "The tallest bar is the most popular.", [`The tallest bar is ${c.cats[c.vals.indexOf(m)]}.`, `It reaches ${m}.`])); },
    (r) => { const c = chart(r, r.pick([2, 5, 10])), m = Math.min(...c.vals); return c.vals.filter((v) => v === m).length > 1 ? null : withChart(c, word(`${c.cls} voted. Look at the bar chart. Which choice is the least popular?`, [c.cats[c.vals.indexOf(m)]], "The shortest bar is the least popular.", [`The shortest bar is ${c.cats[c.vals.indexOf(m)]}.`, `It reaches ${m}.`])); },
    (r) => { const c = chart(r, r.pick([2, 5, 10])), [i, j] = r.shuffle([0, 1, 2, 3]).slice(0, 2); if (c.vals[i] === c.vals[j]) return null; const [hi, lo] = c.vals[i] > c.vals[j] ? [i, j] : [j, i]; return withChart(c, num(`${c.cls} voted. Look at the bar chart. How many more children chose ${c.cats[hi]} than ${c.cats[lo]}?`, c.vals[hi] - c.vals[lo], `${c.vals[hi]} - ${c.vals[lo]}`, "Read both bars, then subtract.", [`${c.cats[hi]}: ${c.vals[hi]}. ${c.cats[lo]}: ${c.vals[lo]}.`, `${c.vals[hi]} − ${c.vals[lo]} = ${c.vals[hi] - c.vals[lo]}.`], { unit: "children" })); },
    (r) => { const c = chart(r, r.pick([2, 5, 10])), [i, j] = r.shuffle([0, 1, 2, 3]).slice(0, 2); return withChart(c, num(`${c.cls} voted. Look at the bar chart. How many children chose ${c.cats[i]} or ${c.cats[j]}?`, c.vals[i] + c.vals[j], `${c.vals[i]} + ${c.vals[j]}`, "Read both bars, then add.", [`${c.cats[i]}: ${c.vals[i]}. ${c.cats[j]}: ${c.vals[j]}.`, `${c.vals[i]} + ${c.vals[j]} = ${c.vals[i] + c.vals[j]}.`], { unit: "children" })); },
    (r) => { const c = chart(r, r.pick([2, 5, 10])), t = c.vals.reduce((a, b) => a + b, 0); return withChart(c, num(`${c.cls} voted. Look at the bar chart. How many children voted in all?`, t, `${c.vals.join(" + ")}`, "Add all four bars.", [`${c.vals.join(" + ")} = ${t}.`], { unit: "children" })); },
    (r) => { const [title, cats] = r.pick(SETS), per = r.pick([2, 5, 10]), stars = cats.map(() => r.int(1, 6)), k = r.int(0, 3); return num(`${r.pick(["Group", "Team", "Club"])} ${r.int(1, 99)} voted. Look at the pictogram. How many children chose ${cats[k]}?`, stars[k] * per, `${stars[k]} * ${per}`, `Each ⭐ means ${per}. Count the stars, then count in ${per}s.`, [`${stars[k]} stars × ${per} = ${stars[k] * per}.`], { unit: "children", table: pictoTable(cats, stars, per) }); },
    (r) => { const per = r.pick([2, 5, 10]), n = r.int(2, 9); return num(`In a pictogram, each ⭐ means ${per} votes. How many votes do ${n} ⭐ show?`, per * n, `${per} * ${n}`, `Count in ${per}s, ${n} times.`, [`${n} × ${per} = ${per * n}.`], { unit: "votes" }); },
    (r) => { const cl = ["2A", "2B", "2C", "2D"], v = cl.map(() => r.int(12, 45)), k = r.int(0, 3), what = r.pick(["books", "stickers", "stamps"]); return num(`The table shows ${what} collected by each class. How many ${what} did class ${cl[k]} collect?`, v[k], `${v[k]}`, "Find the row for the class.", [`The row for ${cl[k]} says ${v[k]}.`], { unit: what, table: { header: ["Class", what[0].toUpperCase() + what.slice(1)], rows: cl.map((c, i) => [c, String(v[i])]) } }); },
    (r) => { const cl = ["2A", "2B", "2C", "2D"], v = cl.map(() => r.int(12, 45)), [i, j] = r.shuffle([0, 1, 2, 3]).slice(0, 2); if (v[i] === v[j]) return null; const [hi, lo] = v[i] > v[j] ? [i, j] : [j, i], what = r.pick(["cans", "bottles", "pencils"]); return num(`The table shows ${what} collected by each class. How many more did class ${cl[hi]} collect than class ${cl[lo]}?`, v[hi] - v[lo], `${v[hi]} - ${v[lo]}`, "Find both rows, then subtract.", [`${cl[hi]}: ${v[hi]}. ${cl[lo]}: ${v[lo]}.`, `${v[hi]} − ${v[lo]} = ${v[hi] - v[lo]}.`], { unit: what, table: { header: ["Class", what[0].toUpperCase() + what.slice(1)], rows: cl.map((c, k) => [c, String(v[k])]) } }); },
  ]),
  3: cyc([
    (r) => { const c = chart(r, r.pick([2, 5, 10])), m = Math.max(...c.vals), n = Math.min(...c.vals); return m === n ? null : withChart(c, num(`${c.cls} voted. Look at the bar chart. How many more children chose the most popular choice than the least popular?`, m - n, `${m} - ${n}`, "Find the tallest and the shortest bars.", [`Tallest: ${m}. Shortest: ${n}.`, `${m} − ${n} = ${m - n}.`], { unit: "children" })); },
    (r) => { const c = chart(r, 10, true), k = r.int(0, 3); return withChart(c, num(`${c.cls} voted. The scale goes up in 10s. How many children chose ${c.cats[k]}?`, c.vals[k], `${c.vals[k]}`, "If a bar is halfway between two lines, find the number in the middle.", [`The ${c.cats[k]} bar ends ${c.vals[k] % 10 ? "halfway between two lines" : "on a line"}.`, `It shows ${c.vals[k]}.`], { unit: "children" })); },
    (r) => { const c = chart(r, r.pick([2, 5, 10])), k = r.int(0, 3), n = r.int(3, 12); return withChart(c, num(`${c.cls} voted. Look at the bar chart. ${n} more children choose ${c.cats[k]}. How many children choose ${c.cats[k]} then?`, c.vals[k] + n, `${c.vals[k]} + ${n}`, "Read the bar first.", [`The ${c.cats[k]} bar shows ${c.vals[k]}.`, `${c.vals[k]} + ${n} = ${c.vals[k] + n}.`], { unit: "children" })); },
    (r) => { const [title, cats] = r.pick(SETS), per = r.pick([2, 5, 10]), stars = cats.map(() => r.int(1, 6)), [i, j] = r.shuffle([0, 1, 2, 3]).slice(0, 2); if (stars[i] === stars[j]) return null; const [hi, lo] = stars[i] > stars[j] ? [i, j] : [j, i]; return num(`${r.pick(["Group", "Team", "Club"])} ${r.int(1, 99)} voted. Look at the pictogram. How many more children chose ${cats[hi]} than ${cats[lo]}?`, (stars[hi] - stars[lo]) * per, `(${stars[hi]} - ${stars[lo]}) * ${per}`, "Count the extra stars, then use the key.", [`${stars[hi]} − ${stars[lo]} = ${stars[hi] - stars[lo]} more stars.`, `${stars[hi] - stars[lo]} × ${per} = ${(stars[hi] - stars[lo]) * per}.`], { unit: "children", table: pictoTable(cats, stars, per) }); },
    (r) => { const [title, cats] = r.pick(SETS), per = r.pick([2, 5, 10]), stars = cats.map(() => r.int(1, 6)); const t = stars.reduce((a, b) => a + b, 0); return num(`${r.pick(["Group", "Team", "Club"])} ${r.int(1, 99)} voted. Look at the pictogram. How many children voted in all?`, t * per, `(${stars.join(" + ")}) * ${per}`, "Count all the stars first.", [`${stars.join(" + ")} = ${t} stars.`, `${t} × ${per} = ${t * per}.`], { unit: "children", table: pictoTable(cats, stars, per) }); },
    (r) => { const cl = ["2A", "2B", "2C"], b = cl.map(() => r.int(8, 20)), g = cl.map(() => r.int(8, 20)), k = r.int(0, 2); return num(`The table shows how many boys and girls are in each class. How many children are in class ${cl[k]}?`, b[k] + g[k], `${b[k]} + ${g[k]}`, "Add the boys and the girls in that row.", [`${cl[k]} has ${b[k]} boys and ${g[k]} girls.`, `${b[k]} + ${g[k]} = ${b[k] + g[k]}.`], { unit: "children", table: { header: ["Class", "Boys", "Girls"], rows: cl.map((c, i) => [c, String(b[i]), String(g[i])]) } }); },
    (r) => { const cl = ["2A", "2B", "2C"], b = cl.map(() => r.int(8, 20)), g = cl.map(() => r.int(8, 20)), k = r.int(0, 2); return b[k] === g[k] ? null : num(`The table shows how many boys and girls are in each class. In class ${cl[k]}, how many more ${b[k] > g[k] ? "boys" : "girls"} than ${b[k] > g[k] ? "girls" : "boys"} are there?`, Math.abs(b[k] - g[k]), `abs(${b[k]} - ${g[k]})`, "Find the difference between the two numbers.", [`${cl[k]} has ${b[k]} boys and ${g[k]} girls.`, `The difference is ${Math.abs(b[k] - g[k])}.`], { table: { header: ["Class", "Boys", "Girls"], rows: cl.map((c, i) => [c, String(b[i]), String(g[i])]) } }); },
    (r) => { const cl = ["2A", "2B", "2C"], w1 = cl.map(() => r.int(10, 40)), w2 = cl.map(() => r.int(10, 40)), tot = w1.map((x, i) => x + w2[i]), m = Math.max(...tot); return tot.filter((x) => x === m).length > 1 ? null : word(`The table shows books read in week 1 and week 2. Which class read the most books in all?`, [cl[tot.indexOf(m)], `class ${cl[tot.indexOf(m)]}`], "Add the two weeks for each class.", [`Totals: ${cl.map((c, i) => `${c} ${tot[i]}`).join(", ")}.`, `Class ${cl[tot.indexOf(m)]} read the most.`], { table: { header: ["Class", "Week 1", "Week 2"], rows: cl.map((c, i) => [c, String(w1[i]), String(w2[i])]) } }); },
    (r) => { const c = chart(r, r.pick([2, 5, 10])), v = c.vals.map((x, i) => [x, i]), pairs = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) pairs.push([i, j, c.vals[i] + c.vals[j]]); const cnt = (s) => pairs.filter((p) => p[2] === s).length; const good = pairs.filter((p) => cnt(p[2]) === 1); if (!good.length) return null; const g = r.pick(good), others = r.shuffle(pairs.filter((p) => p[2] !== g[2])).slice(0, 3); const txt = (p) => `${c.cats[p[0]]} and ${c.cats[p[1]]}`; return withChart(c, choice(r, `${c.cls} voted. Which two choices together got ${g[2]} votes?`, txt(g), others.map(txt), "Try adding pairs of bars.", [`${c.cats[g[0]]} is ${c.vals[g[0]]} and ${c.cats[g[1]]} is ${c.vals[g[1]]}.`, `${c.vals[g[0]]} + ${c.vals[g[1]]} = ${g[2]}.`])); },
    (r) => { const c = chart(r, r.pick([2, 5, 10])), k = r.int(0, 3), s = r.int(2, 4); return withChart(c, num(`${c.cls} voted. Look at the bar chart. Each child who chose ${c.cats[k]} gets ${s} stickers. How many stickers is that?`, c.vals[k] * s, `${c.vals[k]} * ${s}`, "Read the bar first, then multiply.", [`${c.cats[k]}: ${c.vals[k]} children.`, `${c.vals[k]} × ${s} = ${c.vals[k] * s}.`], { unit: "stickers" })); },
    (r) => { const a = r.int(1, 4) * 10, who = r.pick(["Mia", "Ton", "Fah", "Krit"]); return num(`${who} reads a bar chart with a scale that goes up in 10s. A bar ends halfway between ${a} and ${a + 10}. How many does it show?`, a + 5, `${a + 5}`, "Halfway between two numbers is the middle.", [`Halfway between ${a} and ${a + 10} is ${a + 5}.`, `The bar shows ${a + 5}.`]); },
    (r) => { const c = chart(r, r.pick([2, 5, 10])), [i, j] = r.shuffle([0, 1, 2, 3]).slice(0, 2); if (c.vals[i] === c.vals[j]) return null; const [hi, lo] = c.vals[i] > c.vals[j] ? [i, j] : [j, i]; return withChart(c, num(`${c.cls} voted. Look at the bar chart. How many fewer children chose ${c.cats[lo]} than ${c.cats[hi]}?`, c.vals[hi] - c.vals[lo], `${c.vals[hi]} - ${c.vals[lo]}`, "Read both bars, then find the difference.", [`${c.cats[hi]}: ${c.vals[hi]}. ${c.cats[lo]}: ${c.vals[lo]}.`, `${c.vals[hi]} − ${c.vals[lo]} = ${c.vals[hi] - c.vals[lo]}.`], { unit: "children" })); },
  ]),
};

writeRounds("g2-math", { t01, t02, t03, t04, t05, t06, t07, t08, t09, t10, t11, t12, t13, t14 }, 20);
