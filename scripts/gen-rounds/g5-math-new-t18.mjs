// t18: a fraction is a division; fractions to decimals and back
import { num, word, choice, mc, ch4, nm, two, tbl, sep, dec, nz, R, S, TXT } from "./g5-math-new-lib.mjs";

const shareFig = (() => {
  let b = "";
  for (let k = 0; k < 3; k++) {
    for (let c = 0; c < 4; c++) b += `<rect x="${12 + c * 30}" y="${10 + k * 36}" width="30" height="28" fill="${["#fde8d0", "#d9f2e3", "#e9ddf7", "#ffe9a8"][c]}" stroke="#333" stroke-width="1.5"/>`;
  }
  b += TXT(190, 36, "3 pizzas, each cut", 'text-anchor="start"') + TXT(190, 52, "into 4 slices.", 'text-anchor="start"') + TXT(190, 80, "Each child gets", 'text-anchor="start"') + TXT(190, 96, "one colour:", 'text-anchor="start"') + TXT(190, 112, "3 slices = 3/4", 'text-anchor="start" font-weight="bold"');
  return S(300, 124, b);
})();

export const topic = {
  title: "Fractions as division",
  goals: [
    "Understand that a fraction is a division: a/b means a ÷ b",
    "Write the answer to a division as a fraction or a mixed number, including remainders",
    "Change fractions to decimals by dividing, and change simple decimals back to fractions",
    "Solve sharing problems whose answers are fractions",
  ],
  standard: "CCSS 5.NF.3 (interpret a fraction as division of the numerator by the denominator, and solve word problems with the quotient as a fraction or mixed number); NC Y6 Maths: associate a fraction with division and calculate decimal fraction equivalents, for example 0.375 for [[3/8]]",
  lesson: [
    { type: "text", text: "A fraction bar is a division sign in disguise. The fraction [[3/4]] means 3 ÷ 4. Imagine 3 pizzas shared equally among 4 children. Cut every pizza into 4 slices. That makes 12 slices, and 12 slices shared among 4 children gives 3 slices each. Each slice is [[1/4]] of a pizza, so every child gets [[3/4]] of a pizza. And 3 ÷ 4 = [[3/4]]." },
    { type: "figure", svg: shareFig, alt: "Three pizzas drawn as rows of four coloured slices. Each child gets one colour, which is 3 slices out of 4 in a pizza." },
    { type: "text", text: "This works for any two whole numbers. The top number (numerator) is the amount being shared, and the bottom number (denominator) is the number of equal groups. So 2 ÷ 5 = [[2/5]], 1 ÷ 8 = [[1/8]] and 7 ÷ 3 = [[7/3]]. When the top number is bigger, the answer is bigger than 1. We can write it as a mixed number: 7 ÷ 3 = 2 remainder 1, so 7 ÷ 3 = [[2 1/3]]." },
    { type: "example", title: "Write 5 ÷ 2 and 17 ÷ 5 as mixed numbers and decimals", steps: ["5 ÷ 2: 2 goes into 5 twice with 1 left over. The leftover 1 is shared among 2, which is [[1/2]]. So 5 ÷ 2 = [[2 1/2]] = 2.5.", "17 ÷ 5: 5 goes into 17 three times (15) with 2 left over. The leftover 2 is shared among 5, which is [[2/5]]. So 17 ÷ 5 = [[3 2/5]].", "As a decimal, [[2/5]] = 0.4, so 17 ÷ 5 = 3.4.", "The remainder becomes the numerator and the divisor stays as the denominator."] },
    { type: "terms", terms: [{ term: "numerator", meaning: "The top number of a fraction. In a ÷ b it is the amount being divided, a." }, { term: "denominator", meaning: "The bottom number of a fraction. It is the number of equal parts, b." }, { term: "mixed number", meaning: "A whole number and a fraction together, such as [[2 1/2]]." }, { term: "remainder", meaning: "What is left over after a division into equal groups." }] },
    { type: "text", text: "To change a fraction to a decimal, do the division the fraction stands for. [[3/8]] means 3 ÷ 8. Write 3 as 3.000 and divide step by step. 30 ÷ 8 = 3 remainder 6, so the first decimal digit is 3. 60 ÷ 8 = 7 remainder 4, so the next digit is 7. 40 ÷ 8 = 5 exactly, so the last digit is 5. That gives [[3/8]] = 0.375." },
    { type: "example", title: "Change [[7/20]] to a decimal in two ways", steps: ["Way 1, divide: 7 ÷ 20. Write 7 as 7.00. 70 ÷ 20 = 3 remainder 10, then 100 ÷ 20 = 5. So 0.35.", "Way 2, scale: multiply top and bottom by 5 to make the denominator 100. [[7/20]] = [[35/100]] = 0.35.", "Both ways agree: [[7/20]] = 0.35.", "Check: 0.35 × 20 = 7."] },
    { type: "table", table: { header: ["Fraction", "Decimal", "Fraction", "Decimal"], rows: [["[[1/2]]", "0.5", "[[1/8]]", "0.125"], ["[[1/4]]", "0.25", "[[3/8]]", "0.375"], ["[[3/4]]", "0.75", "[[5/8]]", "0.625"], ["[[1/5]]", "0.2", "[[7/8]]", "0.875"]], caption: "Facts worth knowing by heart. They come from dividing the top by the bottom." } },
    { type: "example", title: "Write 0.375 as a fraction, and solve a sharing problem", steps: ["0.375 is 375 thousandths: [[375/1000]].", "Divide the top and bottom by 125: [[3/8]]. So 0.375 = [[3/8]].", "Problem: 9 litres of juice are shared equally among 4 jugs. 9 ÷ 4 = [[9/4]] = [[2 1/4]] litres.", "As a decimal, [[1/4]] = 0.25, so each jug holds 2.25 litres."] },
    { type: "tip", text: "Common mistakes. (1) Turning the division the wrong way: [[3/4]] is 3 ÷ 4 = 0.75, not 4 ÷ 3. (2) Writing the remainder as a decimal part: 17 ÷ 5 = 3 remainder 2 is [[3 2/5]] = 3.4, not 3.2. (3) Thinking a bigger denominator means a bigger fraction: [[1/8]] is smaller than [[1/4]] because the whole is cut into more pieces. (4) Forgetting to simplify, for example [[375/1000]] should become [[3/8]]." },
    { type: "text", text: "Go further: not every fraction gives a decimal that stops. [[1/3]] = 1 ÷ 3 = 0.3333... The 3s go on forever, because every time you divide you get remainder 1 again. These are called recurring decimals. Fractions whose denominators are made only of the factors 2 and 5 (like 2, 4, 5, 8, 20, 25) always give decimals that stop." },
    { type: "think", text: "If 3 pizzas are shared by 4 children, each gets [[3/4]]. If 4 pizzas are shared by 3 children, does each child get more or less than one whole pizza? How does the fraction tell you?" },
  ],
  practice: [
    num("3 pizzas are shared equally among 4 children. What fraction of a pizza does each child get?", "3/4", "Fraction(3,4)", "A fraction is a division: amount ÷ number of children.", ["3 ÷ 4 = [[3/4]].", "Each child gets [[3/4]] of a pizza."]),
    mc("Which fraction is equal to 2 ÷ 5?", ["[[2/5]]", "[[5/2]]", "[[1/5]]", "[[2/7]]"], 0, "The first number goes on top.", ["a ÷ b = a over b.", "2 ÷ 5 = [[2/5]]."]),
    num("7 ÷ 2 = ___ (as a decimal)", 3.5, "7 / 2", "2 goes into 7 three times with 1 left over, which is half.", ["7 ÷ 2 = 3 remainder 1.", "The remainder 1 shared among 2 is [[1/2]] = 0.5.", "7 ÷ 2 = 3.5."]),
    num("Write [[1/4]] as a decimal: ___", 0.25, "1 / 4", "Divide 1 by 4.", ["1 ÷ 4 = 0.25."]),
    num("Write [[3/5]] as a decimal: ___", 0.6, "3 / 5", "Divide 3 by 5, or make the denominator 10.", ["[[3/5]] = [[6/10]].", "[[6/10]] = 0.6."]),
    num("Write [[3/8]] as a decimal: ___", 0.375, "3 / 8", "Divide 3.000 by 8 step by step.", ["30 ÷ 8 = 3 r 6, 60 ÷ 8 = 7 r 4, 40 ÷ 8 = 5.", "[[3/8]] = 0.375."]),
    num("Write [[7/20]] as a decimal: ___", 0.35, "7 / 20", "Make the denominator 100.", ["[[7/20]] = [[35/100]].", "[[35/100]] = 0.35."]),
    num("17 ÷ 5 = 3 and ___ fifths", 2, "17 - 3 * 5", "The remainder becomes the numerator.", ["5 × 3 = 15 and 17 − 15 = 2.", "17 ÷ 5 = [[3 2/5]], so the missing number is 2."]),
    num("9 litres of juice are shared equally among 4 jugs. How many litres does each jug hold?", 2.25, "9 / 4", "Divide 9 by 4. The remainder is a quarter.", ["9 ÷ 4 = 2 remainder 1, and [[1/4]] = 0.25.", "Each jug holds 2.25 litres."], { unit: "litres" }),
    num("Write 0.375 as a fraction in its simplest form: ___", "3/8", "Fraction(375, 1000)", "0.375 is 375 thousandths. Divide top and bottom by 125.", ["0.375 = [[375/1000]].", "Divide both by 125: [[3/8]]."]),
    num("A 4 m ribbon is cut equally for 5 friends. How long is each piece, in metres (as a decimal)?", 0.8, "4 / 5", "4 ÷ 5 as a fraction is [[4/5]].", ["4 ÷ 5 = [[4/5]].", "[[4/5]] = 0.8.", "Each piece is 0.8 m."], { unit: "m" }),
    mc("Which is larger, [[3/8]] or 0.4?", ["[[3/8]]", "0.4", "They are equal", "You cannot tell"], 1, "Change [[3/8]] to a decimal.", ["[[3/8]] = 0.375.", "0.4 is greater than 0.375.", "So 0.4 is larger."]),
    num("Eight friends share a bill of ฿30 equally. How much does each friend pay, in baht?", 3.75, "30 / 8", "Divide 30 by 8.", ["30 ÷ 8 = 3 remainder 6.", "[[6/8]] = [[3/4]] = 0.75.", "Each friend pays ฿3.75."], { unit: "baht" }),
    num("Ton says 3 ÷ 4 = [[4/3]]. What is the correct value of 3 ÷ 4 as a decimal?", 0.75, "3 / 4", "The number being divided goes on top.", ["3 ÷ 4 = [[3/4]], not [[4/3]].", "[[3/4]] = 0.75."]),
  ],
  check: [
    num("Write [[5/8]] as a decimal: ___", 0.625, "5 / 8", "Divide 5.000 by 8.", ["50 ÷ 8 = 6 r 2, 20 ÷ 8 = 2 r 4, 40 ÷ 8 = 5.", "[[5/8]] = 0.625."]),
    num("2 cakes are shared equally among 5 children. What fraction of a cake does each child get?", "2/5", "Fraction(2,5)", "Amount ÷ number of children.", ["2 ÷ 5 = [[2/5]].", "Each child gets [[2/5]] of a cake."]),
  ],
  quest: "The Fair-Share Pizza Party",
  story: {
    hook: [
      { who: "Krit", text: "We have 3 pizzas and 4 hungry friends. Nobody wants a crumb less.", mood: "curious" },
      { who: "Bit", text: "Divide 3 by 4. Error! The answer is smaller than 1!", mood: "sad" },
      { who: "Fah", text: "There must be a number between 0 and 1 that answers 3 ÷ 4.", mood: "suspense" },
    ],
    ending: [
      { who: "Fah", text: "A fraction is a division. 3 ÷ 4 = 3/4 of a pizza each.", mood: "excited" },
      { who: "Krit", text: "And 3/4 = 0.75, so everyone gets the same big share.", mood: "excited" },
      { who: "Bit", text: "My division unit now accepts fractions. Please pass the pizza.", mood: "calm" },
      { who: "teacher", text: "You cut the pizzas into equal slices and counted fairly. That is how fractions work!", mood: "excited" },
    ],
  },
  facts: ["Ancient Egyptians wrote most fractions as a sum of unit fractions such as 1/2 + 1/4, and did not use fractions like 3/4 in the way we do.", "The fraction bar was first used in its modern form by Arab mathematicians, and it came to Europe about 800 years ago."],
};

const names = ["Mali", "Ton", "Fah", "Krit", "Nok", "Pim", "Ben", "Mia"];
const fr = (n, d) => `[[${n}/${d}]]`;
const exactDen = [2, 4, 5, 8, 10, 20, 25];
const stuff = [["pizzas", "pizza"], ["cakes", "cake"], ["pies", "pie"], ["sandwiches", "sandwich"], ["chocolate bars", "chocolate bar"]];
const dd = (n, d) => R((n * 1000) / d / 1000);

export const r2 = [
  (r) => { const d = r.int(3, 9), n = r.int(1, d - 1), [s, one] = r.pick(stuff), k = r.pick(names); return num(`${n} ${n > 1 ? s : one} ${n > 1 ? "are" : "is"} shared equally among ${d} children. What fraction of a ${one} does each child get?`, `${n}/${d}`, `Fraction(${n},${d})`, "Amount ÷ number of children.", [`${n} ÷ ${d} = ${fr(n, d)}.`]); },
  (r) => { const d = r.int(3, 9), n = r.int(2, 8); if (n === d) return null; return choice(r, `Which fraction is equal to ${n} ÷ ${d}?`, fr(n, d), [fr(d, n), fr(1, d), fr(n, n + d)], "The first number goes on top.", [`a ÷ b = a over b.`, `${n} ÷ ${d} = ${fr(n, d)}.`]); },
  (r) => { const d = r.pick(exactDen), n = r.int(1, d - 1); if (d % 2 === 0 && n % 2 === 0 && d === 2) return null; return num(`Write ${fr(n, d)} as a decimal: ___`, dd(n, d), `${n} / ${d}`, `Divide ${n} by ${d}, or make the denominator 10 or 100.`, [`${fr(n, d)} = ${n} ÷ ${d} = ${dd(n, d)}.`]); },
  (r) => { const d = r.pick([2, 4, 5, 8]), w = r.int(2, 9), n = w * d + r.int(1, d - 1); return num(`${n} ÷ ${d} = ___ (as a decimal)`, dd(n, d), `${n} / ${d}`, `${d} goes into ${n} ${w} times with a remainder.`, [`${n} ÷ ${d} = ${w} remainder ${n - w * d}.`, `${n} ÷ ${d} = ${dd(n, d)}.`]); },
  (r) => { const d = r.int(3, 9), w = r.int(2, 9), rem = r.int(1, d - 1), n = w * d + rem; return num(`${n} ÷ ${d} = ${w} and ___ over ${d}`, rem, `${n} - ${w} * ${d}`, "The remainder becomes the numerator.", [`${d} × ${w} = ${w * d}, and ${n} − ${w * d} = ${rem}.`, `${n} ÷ ${d} = [[${w} ${rem}/${d}]].`]); },
  (r) => { const d = r.pick([2, 4, 5, 8]), n = d * r.int(2, 9) + r.int(1, d - 1); const k = r.pick(names); return num(`${n} litres of juice are shared equally among ${d} jugs. How many litres are in each jug?`, dd(n, d), `${n} / ${d}`, "Divide the litres by the number of jugs.", [`${n} ÷ ${d} = ${dd(n, d)}.`, `Each jug holds ${dd(n, d)} litres.`], { unit: "litres" }); },
  (r) => { const d = r.pick([2, 4, 5]), t = d * r.int(3, 20) + r.int(1, d - 1), k = r.pick(names); return num(`${d} friends share a bill of ฿${t} equally. How much does each friend pay, in baht?`, dd(t, d), `${t} / ${d}`, "Divide the bill by the number of friends.", [`${t} ÷ ${d} = ${dd(t, d)}.`], { unit: "baht" }); },
  (r) => { const p = r.pick([[1, 2, "0.5"], [3, 10, "0.3"], [7, 10, "0.7"], [1, 4, "0.25"], [3, 4, "0.75"], [1, 5, "0.2"], [4, 5, "0.8"], [9, 100, "0.09"], [37, 100, "0.37"], [1, 8, "0.125"]]); const dv = p[2]; return num(`Write ${dv} as a fraction: ___ (any correct form)`, `${p[0]}/${p[1]}`, `Fraction(${p[0]}, ${p[1]})`, "Think of the place value of the last digit.", [`${dv} = ${fr(p[0], p[1])}.`]); },
];

export const r3 = [
  (r) => { const d = r.pick([8, 20, 25, 40]), n = r.int(1, d - 1); return num(`Write ${fr(n, d)} as a decimal: ___`, dd(n, d), `${n} / ${d}`, `Divide ${n} by ${d}.`, [`${fr(n, d)} = ${n} ÷ ${d} = ${dd(n, d)}.`]); },
  (r) => { const p = r.pick([[1, 8, "0.125"], [3, 8, "0.375"], [7, 20, "0.35"], [3, 25, "0.12"], [9, 20, "0.45"], [3, 20, "0.15"], [17, 20, "0.85"], [11, 25, "0.44"], [5, 8, "0.625"], [7, 8, "0.875"]]); return num(`Write ${p[2]} as a fraction in its simplest form: ___`, `${p[0]}/${p[1]}`, `Fraction(${p[0]}, ${p[1]})`, "Write it over 100 or 1000, then simplify.", [`${p[2]} as a fraction, simplified, is ${fr(p[0], p[1])}.`]); },
  (r) => { const d = r.pick([4, 5, 8]), n = d * r.int(3, 12) + r.int(1, d - 1), who = r.pick(names); return num(`${who} cuts a ${n} m rope into ${d} equal pieces. How long is each piece, in metres?`, dd(n, d), `${n} / ${d}`, "Divide the length by the number of pieces.", [`${n} ÷ ${d} = ${dd(n, d)}.`], { unit: "m" }); },
  (r) => { const d = r.pick([4, 8, 5]), n = r.int(1, d - 1), x = r.pick([0.1, 0.3, 0.4, 0.6, 0.7]); const f = dd(n, d); if (Math.abs(f - x) < 1e-9) return null; const bigger = f > x ? fr(n, d) : String(x); return choice(r, `Which is larger, ${fr(n, d)} or ${x}?`, bigger, [f > x ? String(x) : fr(n, d), "They are equal", "You cannot tell"], "Change the fraction to a decimal.", [`${fr(n, d)} = ${f}.`, `Compare ${f} and ${x}.`, `${bigger} is larger.`]); },
  (r) => { const p = r.pick([[1, 4, 0.25, 0.5], [1, 8, 0.125, 0.25], [3, 4, 0.75, 0.1], [3, 5, 0.6, 0.15], [1, 2, 0.5, 0.35], [3, 8, 0.375, 0.25]]); return num(`Work out ${fr(p[0], p[1])} + ${p[3]}. Give the answer as a decimal.`, R(p[2] + p[3]), `${p[0]} / ${p[1]} + ${p[3]}`, "Change the fraction to a decimal first.", [`${fr(p[0], p[1])} = ${p[2]}.`, `${p[2]} + ${p[3]} = ${R(p[2] + p[3])}.`]); },
  (r) => { const d = r.int(4, 9), w = r.int(2, 9), rem = r.int(1, d - 1), n = w * d + rem; return num(`${n} ÷ ${d} is written as a mixed number. What is the numerator of its fraction part?`, rem, `${n} - ${w} * ${d}`, `Find how many ${d}s fit into ${n}, then the remainder.`, [`${w} × ${d} = ${w * d}.`, `${n} − ${w * d} = ${rem}.`, `${n} ÷ ${d} = [[${w} ${rem}/${d}]], so the numerator is ${rem}.`]); },
  (r) => { const who = r.pick(names), d = r.pick([4, 5]), total = d * r.int(3, 15) * 5 + r.int(1, d - 1) * 5; return num(`${who} buys ${d} notebooks for ฿${total} in total. All the notebooks cost the same. How much does one notebook cost, in baht?`, dd(total, d), `${total} / ${d}`, "Divide the total cost by the number of notebooks.", [`${total} ÷ ${d} = ${dd(total, d)}.`], { unit: "baht" }); },
  (r) => { const d = r.pick([4, 5, 8]), n = r.int(1, d - 1), m = d * r.int(2, 9); return num(`Find ${fr(n, d)} of ${m}.`, (n * m) / d, `${n} * ${m} / ${d}`, `Divide ${m} by ${d}, then multiply by ${n}.`, [`${m} ÷ ${d} = ${m / d}.`, `${m / d} × ${n} = ${(n * m) / d}.`]); },
  (r) => { const [x] = two(r), d = r.pick([4, 5, 8]), n = r.int(1, d - 1); const wrong = d === 4 ? `${n}.${d}` : `${n}.${d}`; return num(`${x} says ${n} ÷ ${d} = ${n}.${d}. What is the correct value, as a decimal?`, dd(n, d), `${n} / ${d}`, "Check: is the answer bigger or smaller than 1?", [`${n} ÷ ${d} = ${fr(n, d)}, which is less than 1.`, `${fr(n, d)} = ${dd(n, d)}.`]); },
  (r) => { const d = r.pick([8, 20, 25]), n = r.int(3, d - 1); const k = r.pick([2, 3]); return num(`Work out ${k} × ${fr(n, d)} as a decimal.`, R((k * n) / d), `${k} * ${n} / ${d}`, "Change the fraction to a decimal, then multiply.", [`${fr(n, d)} = ${dd(n, d)}.`, `${k} × ${dd(n, d)} = ${R((k * n) / d)}.`]); },
];

const mixed = [
  (r) => { const p = r.pick([10, 20, 25, 50, 75]), a = r.int(2, 9) * 40; return num(`Find ${p}% of ${a}.`, (p * a) / 100, `${p} * ${a} / 100`, "Use a fraction or 10% first.", [`${p}% of ${a} = ${(p * a) / 100}.`]); },
  (r) => { const n = r.int(2, 9) * 2, m = r.int(2, 5) * 2; const g = (a, b) => (b ? g(b, a % b) : a); const gg = g(n * 3, m * 3); if ((m * 3) / gg === 1) return null; return num(`Simplify ${fr(n * 3, m * 3)} to its simplest form.`, `${(n * 3) / gg}/${(m * 3) / gg}`, `Fraction(${n * 3}, ${m * 3})`, "Divide top and bottom by their highest common factor.", [`The highest common factor of ${n * 3} and ${m * 3} is ${gg}.`, `${fr(n * 3, m * 3)} = ${fr((n * 3) / gg, (m * 3) / gg)}.`]); },
  (r) => { const a = r.int(2, 6), b = r.int(2, 6); const t = r.int(3, 9) * (a + b); return num(`Share ฿${t} in the ratio ${a} : ${b}. How much is the smaller share, in baht?`, (t / (a + b)) * Math.min(a, b), `${t} // ${a + b} * ${Math.min(a, b)}`, "Find the value of one part.", [`${a} + ${b} = ${a + b} parts, and ${t} ÷ ${a + b} = ${t / (a + b)}.`, `${Math.min(a, b)} × ${t / (a + b)} = ${(t / (a + b)) * Math.min(a, b)}.`], { unit: "baht" }); },
];

export const r4 = [
  (r) => { const d = r.pick([8, 20, 25, 40]), n = r.int(1, d - 1); return num(`Write ${fr(n, d)} as a decimal.`, dd(n, d), `${n} / ${d}`, `Divide ${n} by ${d}.`, [`${n} ÷ ${d} = ${dd(n, d)}.`]); },
  (r) => { const d = r.pick([4, 5, 8]), n = d * r.int(5, 20) + r.int(1, d - 1); return num(`A rope ${n} m long is cut into ${d} equal pieces. How long is each piece, in metres?`, dd(n, d), `${n} / ${d}`, "Divide.", [`${n} ÷ ${d} = ${dd(n, d)}.`], { unit: "m" }); },
  (r) => { const d = r.int(3, 9), n = r.int(1, d - 1); return ch4(r, `Which sum gives the fraction ${fr(n, d)}?`, `${n} ÷ ${d}`, [`${d} ÷ ${n}`, `${n} × ${d}`, `${n} − ${d}`], "The top number is divided by the bottom number.", [`${fr(n, d)} means ${n} ÷ ${d}.`]); },
  (r) => { const p = r.pick([[3, 8], [5, 8], [7, 20], [9, 25], [11, 40]]); const [x] = two(r); return num(`${x} says ${fr(p[0], p[1])} = ${p[0]}.${p[1]}. What is the correct decimal value?`, dd(p[0], p[1]), `${p[0]} / ${p[1]}`, "Divide the top by the bottom.", [`${fr(p[0], p[1])} = ${p[0]} ÷ ${p[1]} = ${dd(p[0], p[1])}.`]); },
  (r) => { const a = r.int(2, 9), d = r.pick([4, 5, 8]), n = r.int(1, d - 1); return num(`Write the mixed number ${a} ${fr(n, d)} as a decimal.`.replace(`${a} ${fr(n, d)}`, `[[${a} ${n}/${d}]]`), R(a + n / d), `${a} + ${n} / ${d}`, "The whole number stays; change the fraction part to a decimal.", [`${fr(n, d)} = ${dd(n, d)}.`, `${a} + ${dd(n, d)} = ${R(a + n / d)}.`]); },
  (r) => { const d = r.pick([4, 5, 8]), tot = d * r.int(4, 15) + r.int(1, d - 1); const k = r.pick(names); const rows = [["Rice (kg)", tot], ["Sugar (kg)", tot + d]]; return num(`${k} packs the rice in the table into ${d} equal bags. How many kilograms are in each bag?`, dd(tot, d), `${tot} / ${d}`, "Divide the mass of rice by the number of bags.", [`${tot} ÷ ${d} = ${dd(tot, d)}.`], { unit: "kg", table: { header: ["Item", "Mass"], rows: [["Rice", `${tot} kg`], ["Sugar", `${tot + d} kg`]] } }); },
  (r) => { const d = r.pick([5, 8, 20]), n = r.int(2, d - 1), m = r.int(2, 9); return num(`Work out ${m} ÷ ${d} + ${n} ÷ ${d}. Give the answer as a decimal.`, dd(m + n, d), `(${m} + ${n}) / ${d}`, "Both are divisions by the same number.", [`${m} ÷ ${d} + ${n} ÷ ${d} = (${m} + ${n}) ÷ ${d} = ${m + n} ÷ ${d}.`, `${m + n} ÷ ${d} = ${dd(m + n, d)}.`]); },
  (r) => { const p = r.pick([[1, 8, "0.125"], [3, 8, "0.375"], [7, 20, "0.35"], [3, 25, "0.12"], [9, 20, "0.45"], [5, 8, "0.625"]]); return num(`Write ${p[2]} as a fraction in its simplest form.`, `${p[0]}/${p[1]}`, `Fraction(${p[0]}, ${p[1]})`, "Write it as thousandths or hundredths, then simplify.", [`${p[2]} = ${fr(p[0], p[1])} in simplest form.`]); },
  (r) => { const d = r.pick([4, 5, 8]), n = d * r.int(2, 7) + r.int(1, d - 1); return ch4(r, `${n} ÷ ${d} is written as a mixed number. Which one is it?`, `[[${Math.floor(n / d)} ${n % d}/${d}]]`, [`[[${Math.floor(n / d)} ${d}/${n % d}]]`, `[[${Math.floor(n / d) + 1} ${n % d}/${d}]]`, `[[${n % d} ${Math.floor(n / d)}/${d}]]`], "Find the whole number and the remainder.", [`${n} ÷ ${d} = ${Math.floor(n / d)} remainder ${n % d}.`, `So the mixed number is [[${Math.floor(n / d)} ${n % d}/${d}]].`]); },
  mixed[0], mixed[1], mixed[2],
  (r) => { const a = r.int(11, 49), b = r.int(2, 9); const d = r.pick([4, 5, 8]); return num(`Work out (${a * d} ÷ ${d}) + ${b} ÷ ${d}. Give the answer as a decimal.`, R(a + b / d), `${a} + ${b} / ${d}`, "Work out each division first.", [`${a * d} ÷ ${d} = ${a}.`, `${b} ÷ ${d} = ${dd(b, d)}.`, `${a} + ${dd(b, d)} = ${R(a + b / d)}.`]); },
];
