// t15: Decimals as fractions (tenths and hundredths), adding them, splitting fractions into sums
import { num, word, choice, mc, ch4, nm, two, fx, tbl, once, dec, hundredSvg, decLineSvg } from "./g4-math-new-lib.mjs";

export const topic = {
  title: "Decimals as fractions",
  goals: [
    "Write a decimal with tenths and hundredths as a fraction, and a fraction with denominator 10 or 100 as a decimal",
    "Add fractions with denominators 10 and 100 by changing tenths into hundredths",
    "Split a fraction into a sum of fractions with the same denominator",
    "Place tenths and hundredths on a number line",
  ],
  standard: "NC Y5 Maths: read and write decimal numbers as fractions (e.g. 0.71 = 71/100); CCSS 4.NF.3 (decompose a fraction into a sum of fractions with the same denominator), 4.NF.5 and 4.NF.6 (fractions with denominators 10 and 100, decimal notation)",
  lesson: [
    { type: "text", text: "A decimal is a fraction in disguise. The digits after the decimal point tell you how many tenths, hundredths and so on. 0.7 means 7 tenths, which is [[7/10]]. 0.71 means 71 hundredths, which is [[71/100]]. Once you see the link, you can move between the two forms and add them easily." },
    { type: "figure", svg: hundredSvg(71), alt: "A hundred square with 71 of the 100 small squares shaded orange: 7 full rows of ten and 1 extra square." },
    { type: "text", text: "This square is cut into 100 equal parts, and 71 are shaded. That is [[71/100]] of the square. It is also 7 full rows (7 tenths) and 1 extra small square (1 hundredth), so 0.71 = 0.7 + 0.01. Each row is [[1/10]] = 0.1 of the whole, and each small square is [[1/100]] = 0.01." },
    {
      type: "table",
      table: tbl(["Fraction", "Decimal", "In words"], [["[[1/10]]", "0.1", "one tenth"], ["[[3/10]]", "0.3", "three tenths"], ["[[1/100]]", "0.01", "one hundredth"], ["[[37/100]]", "0.37", "thirty-seven hundredths"], ["[[9/100]]", "0.09", "nine hundredths"]], "Matching fractions and decimals"),
    },
    {
      type: "terms",
      terms: [
        { term: "tenth", meaning: "One of 10 equal parts of a whole. It is written [[1/10]] or 0.1." },
        { term: "hundredth", meaning: "One of 100 equal parts of a whole. It is written [[1/100]] or 0.01." },
        { term: "decompose", meaning: "To break a number or fraction into smaller parts that add up to it." },
        { term: "equivalent fractions", meaning: "Fractions that have the same value, such as [[3/10]] and [[30/100]]." },
      ],
    },
    { type: "example", title: "Write 0.71 as a fraction and [[9/100]] as a decimal", steps: ["0.71 has two decimal places, so the denominator is 100.", "The digits after the point are 71, so 0.71 = [[71/100]].", "[[9/100]] is nine hundredths. The tenths place is empty, so we write a zero there.", "[[9/100]] = 0.09, not 0.9."] },
    { type: "example", title: "Why is 0.7 equal to 0.70?", steps: ["0.7 is 7 tenths, which is [[7/10]].", "Cut each tenth into 10 equal pieces: [[7/10]] = [[70/100]].", "[[70/100]] is 0.70.", "So 0.7 = 0.70. Adding a zero at the end of a decimal does not change its value."] },
    { type: "example", title: "Work out [[3/10]] + [[4/100]]", steps: ["The denominators are different, so make them the same.", "[[3/10]] = [[30/100]], because 10 × 10 = 100 and 3 × 10 = 30.", "[[30/100]] + [[4/100]] = [[34/100]].", "As a decimal that is 0.34. Check: 3 tenths and 4 hundredths is 0.3 + 0.04 = 0.34."] },
    { type: "example", title: "Work out [[6/10]] + [[47/100]]", steps: ["Change tenths into hundredths: [[6/10]] = [[60/100]].", "[[60/100]] + [[47/100]] = [[107/100]].", "107 hundredths is more than a whole: [[107/100]] = 1 [[7/100]].", "As a decimal, 1.07."] },
    { type: "text", text: "You can also split a fraction into a sum. Fractions with the same denominator add up their numerators, so you can decompose in many ways: [[5/8]] = [[1/8]] + [[4/8]] = [[2/8]] + [[3/8]] = [[1/8]] + [[1/8]] + [[3/8]]. A mixed number splits into a whole and a fraction: 2 [[3/8]] = 1 + 1 + [[3/8]] = [[8/8]] + [[8/8]] + [[3/8]]." },
    { type: "example", title: "Split 1 [[1/4]] in two different ways", steps: ["1 whole is [[4/4]], so 1 [[1/4]] = [[4/4]] + [[1/4]].", "Another way: 1 [[1/4]] = [[5/4]] = [[2/4]] + [[3/4]].", "Both ways give the same total, [[5/4]]."] },
    { type: "tip", text: "Common mistakes. (1) Writing [[9/100]] as 0.9. The 9 hundredths needs a zero in the tenths place: 0.09. (2) Adding [[3/10]] + [[4/100]] as [[7/110]]. Never add the denominators. (3) Thinking 0.4 is smaller than 0.35 because it has fewer digits. 0.40 is 40 hundredths and 0.35 is 35 hundredths, so 0.4 is bigger." },
    { type: "text", text: "Go further: sometimes a decimal can be written as a simpler fraction. 0.5 = [[5/10]] = [[1/2]], 0.25 = [[25/100]] = [[1/4]] and 0.75 = [[75/100]] = [[3/4]]. These three are worth knowing by heart." },
    { type: "think", text: "Explain to your teacher why 0.3 and 0.30 are the same amount, but 0.3 and 0.03 are not." },
  ],
  practice: [
    num("0.3 = ___ tenths", 3, "3", "Say it aloud: zero point three.", ["The digit 3 is in the tenths place.", "0.3 is 3 tenths."]),
    num("0.71 = ___ hundredths", 71, "71", "Two decimal places means hundredths.", ["0.71 is 71 hundredths.", "0.71 = [[71/100]]. The top number is 71."]),
    mc("Which decimal is the same as [[9/100]]?", ["0.9", "0.09", "0.009", "9.0"], 1, "Hundredths go in the second place after the point.", ["Nine hundredths is 0.09.", "The tenths place is empty, so it has a zero.", "[[9/100]] = 0.09."]),
    num("[[56/100]] as a decimal is ___", 0.56, "56 / 100", "Put 56 in the tenths and hundredths places.", ["56 hundredths is 5 tenths and 6 hundredths.", "[[56/100]] = 0.56."]),
    num("[[7/10]] = ___ hundredths", 70, "7 * 10", "Multiply the top and the bottom by 10.", ["10 × 10 = 100, so multiply the top number by 10 too.", "7 × 10 = 70.", "[[7/10]] = [[70/100]]."]),
    num("[[2/10]] + [[5/100]] = ___ hundredths", 25, "20 + 5", "Change [[2/10]] into hundredths first.", ["[[2/10]] = [[20/100]].", "[[20/100]] + [[5/100]] = [[25/100]].", "The top number is 25."]),
    num("0.4 + 0.07 = ___", 0.47, "0.4 + 0.07", "4 tenths and 7 hundredths.", ["0.4 + 0.07 = 0.47.", "As fractions: [[40/100]] + [[7/100]] = [[47/100]]."]),
    mc("Which is the same as 0.50?", ["[[1/5]]", "[[1/2]]", "[[5/100]]", "[[1/50]]"], 1, "0.50 = 50 hundredths = 5 tenths.", ["0.50 = [[50/100]] = [[5/10]].", "[[5/10]] is half.", "0.50 = [[1/2]]."]),
    num("[[3/10]] + [[24/100]] = ___ (as a decimal)", 0.54, "0.3 + 0.24", "[[3/10]] = [[30/100]].", ["[[30/100]] + [[24/100]] = [[54/100]].", "[[54/100]] = 0.54."]),
    num("[[8/10]] + [[35/100]] = ___ (as a decimal)", 1.15, "0.8 + 0.35", "Add them, then write the total as a decimal.", ["[[8/10]] = [[80/100]].", "[[80/100]] + [[35/100]] = [[115/100]].", "[[115/100]] = 1.15."]),
    mc("Which is a correct way to split [[7/8]]?", ["[[3/8]] + [[4/8]]", "[[3/8]] + [[4/16]]", "[[3/4]] + [[4/4]]", "[[3/8]] + [[5/8]]"], 0, "The denominators stay the same. The numerators add up to 7.", ["The pieces must be eighths, and 3 + 4 = 7.", "[[3/8]] + [[4/8]] = [[7/8]]."]),
    num("[[5/6]] = [[1/6]] + [[2/6]] + ___/6. What is the missing top number?", 2, "5 - 1 - 2", "The tops must add to 5.", ["1 + 2 = 3.", "5 − 3 = 2.", "The missing top number is 2."]),
    mc("Which is the same as 3 [[2/5]]?", ["1 + 1 + 1 + [[2/5]]", "3 + 2 + 5", "[[3/5]] + [[2/5]]", "[[2/5]] + [[2/5]] + [[2/5]]"], 0, "A mixed number is a whole number plus a fraction.", ["3 [[2/5]] is 3 wholes and [[2/5]].", "3 wholes = 1 + 1 + 1.", "So 3 [[2/5]] = 1 + 1 + 1 + [[2/5]]."]),
    word("Ton wrote 6 hundredths as 0.6. Type the correct decimal.", ["0.06", ".06"], "6 hundredths needs a zero in the tenths place.", ["Tenths place: 0. Hundredths place: 6.", "The correct decimal is 0.06."]),
  ],
  check: [
    num("[[4/10]] + [[9/100]] = ___ (as a decimal)", 0.49, "0.4 + 0.09", "Change [[4/10]] into hundredths.", ["[[4/10]] = [[40/100]].", "[[40/100]] + [[9/100]] = [[49/100]].", "As a decimal, 0.49."]),
    mc("Which fraction is the same as 0.07?", ["[[7/10]]", "[[7/100]]", "[[70/100]]", "[[1/7]]"], 1, "How many decimal places does 0.07 have?", ["0.07 has two decimal places, so the denominator is 100.", "The digits after the point are 07, which is 7.", "0.07 = [[7/100]]."]),
  ],
  quest: "The Star Map Dials",
  story: {
    hook: [
      { who: "Hoot", text: "The Star Map has two dials. One says 3 tenths. One says 4 hundredths.", mood: "curious" },
      { who: "Ton", text: "The lock wants the total on a hundred-square.", mood: "suspense" },
      { who: "Mali", text: "But tenths and hundredths are different sizes!", mood: "curious" },
      { who: "Hoot", text: "How many small squares do I colour in?", mood: "curious" },
    ],
    ending: [
      { who: "Mali", text: "One tenth is a whole row of 10 squares.", mood: "calm" },
      { who: "Ton", text: "So 3 tenths is 30 squares. Add 4 more: 34!", mood: "excited" },
      { who: "narrator", text: "The dials click. 0.34 glows on the map.", mood: "hype" },
      { who: "teacher", text: "You changed tenths into hundredths before adding. That is the key idea!", mood: "excited" },
    ],
  },
  facts: ["Swimmers are timed to the hundredth of a second, because 0.01 s can decide who wins a medal.", "The word 'per cent' means 'for each hundred', so 1% is the same as the fraction [[1/100]] or 0.01."],
};

const tenthsHundredths = (r) => {
  const n = r.int(11, 99);
  return n;
};
const dtxt = (n, p = 2) => dec(n, p);

export const r2 = [
  (r) => { const n = r.int(1, 9); return num(`${dec(n, 1)} = ___ tenths`, n, `${n}`, "Look at the digit in the tenths place.", [`${dec(n, 1)} is ${n} tenths.`]); },
  (r) => { const n = r.int(11, 99); if (n % 10 === 0) return null; return num(`${dec(n, 2)} = ___ hundredths`, n, `${n}`, "Two decimal places means hundredths.", [`${dec(n, 2)} is ${n} hundredths.`, `${dec(n, 2)} = [[${n}/100]], so the top number is ${n}.`]); },
  (r) => { const n = r.int(11, 99); return num(`Write [[${n}/100]] as a decimal.`, dec(n, 2), `${n} / 100`, "Hundredths: two places after the point.", [`${n} hundredths is ${dec(n, 2, true)}.`, `[[${n}/100]] = ${dec(n, 2)}.`]); },
  (r) => { const n = r.int(1, 9); return num(`Write [[${n}/100]] as a decimal.`, dec(n, 2), `${n} / 100`, "The tenths place needs a zero.", [`${n} hundredths: tenths place 0, hundredths place ${n}.`, `[[${n}/100]] = ${dec(n, 2)}.`]); },
  (r) => { const n = r.int(1, 9); return num(`[[${n}/10]] = ___ hundredths`, n * 10, `${n} * 10`, "Multiply the top and the bottom by 10.", [`10 × 10 = 100, so multiply the top by 10 too.`, `${n} × 10 = ${n * 10}.`]); },
  (r) => { const a = r.int(1, 8), b = r.int(1, 9); return num(`${dec(a, 1)} + ${dec(b, 2)} = ___`, dec(a * 10 + b, 2), `${a / 10} + ${b / 100}`, "Tenths and hundredths go in different places.", [`${a} tenths and ${b} hundredths make ${dec(a * 10 + b, 2, true)}.`]); },
  (r) => { const a = r.int(1, 8), b = r.int(11, 49); const t = a * 10 + b; return num(`[[${a}/10]] + [[${b}/100]] = ___ hundredths`, t, `${a * 10} + ${b}`, `Change [[${a}/10]] into hundredths first.`, [`[[${a}/10]] = [[${a * 10}/100]].`, `[[${a * 10}/100]] + [[${b}/100]] = [[${t}/100]].`]); },
  (r) => { const t = r.int(11, 99); if (t % 10 === 0) return null; return choice(r, `Which fraction is the same as ${dec(t, 2)}?`, `[[${t}/100]]`, [`[[${t}/10]]`, `[[${t}/1000]]`, `[[1/${t}]]`], "Count the decimal places.", [`${dec(t, 2)} has two decimal places.`, `So the fraction is [[${t}/100]].`]); },
  (r) => { const w = r.int(1, 6), t = r.int(11, 99); return num(`Write ${w} + [[${t}/100]] as a decimal.`, dec(w * 100 + t, 2), `${w} + ${t} / 100`, "The whole number goes before the decimal point.", [`${w} wholes and ${t} hundredths is ${dec(w * 100 + t, 2, true)}.`]); },
  (r) => { const a = r.int(2, 9), b = r.int(21, 89); const t = a * 10 + b; return num(`[[${a}/10]] + [[${b}/100]] = ___ (as a decimal)`, dec(t, 2), `${a / 10} + ${b / 100}`, `[[${a}/10]] = [[${a * 10}/100]].`, [`[[${a * 10}/100]] + [[${b}/100]] = [[${t}/100]].`, `As a decimal, ${dec(t, 2)}.`]); },
  (r) => { const d = r.pick([5, 6, 7, 8, 9, 10, 12]); const n = r.int(3, d - 1); const a = r.int(1, n - 1); return num(`[[${n}/${d}]] = [[${a}/${d}]] + ___/${d}. What is the missing top number?`, n - a, `${n} - ${a}`, "The top numbers must add to the whole top number.", [`${n} − ${a} = ${n - a}.`, `[[${n}/${d}]] = [[${a}/${d}]] + [[${n - a}/${d}]].`]); },
  (r) => { const w = r.int(2, 5), d = r.pick([3, 4, 5, 6, 8]), n = r.int(1, d - 1); return choice(r, `Which is the same as ${w} [[${n}/${d}]]?`, `${Array(w).fill(1).join(" + ")} + [[${n}/${d}]]`, [`${w} + ${n} + ${d}`, `[[${w + n}/${d}]]`, `${w} × [[${n}/${d}]] + 1`], "A mixed number is a whole number plus a fraction.", [`${w} [[${n}/${d}]] is ${w} wholes plus [[${n}/${d}]].`]); },
  (r) => { const n = r.int(1, 9); return word(`Write ${n} hundredths as a decimal.`, [dec(n, 2), dec(n, 2).replace(/^0/, "")], "Put a zero in the tenths place.", [`${n} hundredths = ${dec(n, 2)}.`]); },
];

export const r3 = [
  (r) => { const t = r.int(2, 9); return choice(r, `Which is NOT the same as 0.${t}0?`, `0.0${t}`, [`0.${t}`, `[[${t}/10]]`, `[[${t * 10}/100]]`], "Change each form into hundredths.", [`0.${t}0 = 0.${t} = [[${t}/10]] = [[${t * 10}/100]].`, `0.0${t} is only ${t} hundredths, so it is different.`]); },
  (r) => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9); const t = a * 100 + b * 10 + c; return num(`${a} + [[${b}/10]] + [[${c}/100]] = ___ (as a decimal)`, dec(t, 2), `${a} + ${b / 10} + ${c / 100}`, "Each part has its own place.", [`${a} ones, ${b} tenths, ${c} hundredths.`, `The decimal is ${dec(t, 2)}.`]); },
  (r) => { const a = r.int(3, 9), b = r.int(51, 99); const t = a * 10 + b; return num(`[[${a}/10]] + [[${b}/100]] = ___ (as a decimal)`, dec(t, 2), `${a / 10} + ${b / 100}`, "The total is more than 1 whole.", [`[[${a}/10]] = [[${a * 10}/100]].`, `[[${a * 10}/100]] + [[${b}/100]] = [[${t}/100]] = ${dec(t, 2)}.`]); },
  (r) => { const a = r.int(11, 49), t = r.int(1, 4); return num(`[[${a}/100]] + [[${t}/10]] = ___ (as a decimal)`, dec(a + t * 10, 2), `${a / 100} + ${t / 10}`, "Change the tenths into hundredths first.", [`[[${t}/10]] = [[${t * 10}/100]].`, `${a} + ${t * 10} = ${a + t * 10} hundredths.`, `As a decimal, ${dec(a + t * 10, 2)}.`]); },
  (r) => { const [x, y] = two(r); const a = r.int(3, 7), b = r.int(11, 39); return num(`${x} walks [[${a}/10]] of a kilometre to the shop and then [[${b}/100]] of a kilometre to the park. How many kilometres is that? Give a decimal.`, dec(a * 10 + b, 2), `${a / 10} + ${b / 100}`, "Change the tenths into hundredths before adding.", [`[[${a}/10]] = [[${a * 10}/100]].`, `${a * 10} + ${b} = ${a * 10 + b} hundredths.`, `${x} walks ${dec(a * 10 + b, 2)} km.`], { unit: "km" }); },
  (r) => { const d = r.pick([6, 8, 10, 12]); const n = r.int(5, d - 1); return choice(r, `Which is a correct way to split [[${n}/${d}]]?`, `[[${n - 2}/${d}]] + [[2/${d}]]`, [`[[${n - 2}/${d}]] + [[2/${d * 2}]]`, `[[${n - 1}/${d}]] + [[2/${d}]]`, `[[${n - 3}/${d}]] + [[2/${d}]]`], "Keep the denominator. The tops must add up to the top number.", [`${n - 2} + 2 = ${n}.`, `So [[${n}/${d}]] = [[${n - 2}/${d}]] + [[2/${d}]].`]); },
  (r) => { const t = r.int(1, 6), h = r.int(1, 9); const wrong = `[[${t + h}/110]]`; return choice(r, `Mali adds [[${t}/10]] + [[${h}/100]] and gets ${wrong}. What did she do wrong?`, "She added the denominators", ["She forgot to add the numerators", "She changed hundredths into tenths", "Nothing; she is correct"], "Only the numerators are added when the parts are the same size.", [`The denominators show the size of the parts. They are not added.`, `Change [[${t}/10]] into [[${t * 10}/100]], then add: [[${t * 10 + h}/100]].`]); },
  (r) => { const t = r.int(25, 90); return num(`Find the missing number: ___/100 + [[${t}/100]] = 1`, 100 - t, `100 - ${t}`, "1 whole is [[100/100]].", [`1 = [[100/100]].`, `100 − ${t} = ${100 - t}.`, `The missing top number is ${100 - t}.`]); },
  (r) => { const t = r.int(1, 9); return num(`What must be added to 0.${t} to make 1?`, dec(10 - t, 1), `1 - ${t / 10}`, "1 whole is 10 tenths.", [`1 = 10 tenths.`, `10 − ${t} = ${10 - t} tenths.`, `The answer is ${dec(10 - t, 1)}.`]); },
  (r) => { const n = r.int(11, 99); if (n % 10 === 0) return null; const lo = n; return word(`Ton says ${dec(n, 2)} = [[${n}/10]]. Type the correct denominator.`, ["100"], "Two decimal places means ...", [`${dec(n, 2)} has two decimal places.`, `So the denominator is 100.`]); },
  (r) => { const w = r.int(1, 4), n = r.pick([11, 23, 37, 48, 56, 63, 79, 85]); return num(`Write ${w}[[${n}/100]] as a decimal. (A mixed number: ${w} wholes and ${n} hundredths.)`, dec(w * 100 + n, 2), `${w} + ${n} / 100`, "The whole number goes before the point.", [`${w} wholes and ${n} hundredths.`, `${dec(w * 100 + n, 2)}.`]); },
];

export const r4 = [
  (r) => { const n = r.int(11, 99); if (n % 10 === 0) return null; return num(`Write [[${n}/100]] as a decimal.`, dec(n, 2), `${n} / 100`, "Two decimal places.", [`[[${n}/100]] = ${dec(n, 2)}.`]); },
  (r) => { const a = r.int(2, 9), b = r.int(11, 89); return num(`Work out [[${a}/10]] + [[${b}/100]]. Give the answer as a decimal.`, dec(a * 10 + b, 2), `${a / 10} + ${b / 100}`, "Common denominator 100.", [`[[${a}/10]] = [[${a * 10}/100]].`, `${a * 10} + ${b} = ${a * 10 + b}.`, `The answer is ${dec(a * 10 + b, 2)}.`]); },
  (r) => { const n = r.int(11, 99); if (n % 10 === 0) return null; return ch4(r, `Which decimal is the same as [[${n}/100]]?`, dec(n, 2), [dec(n, 1), dec(n, 3), dec(n, 4)], "Two places after the point.", [`[[${n}/100]] = ${dec(n, 2)}.`]); },
  (r) => { const a = r.int(2, 8), b = r.int(1, 9); return num(`Fah says [[${a}/10]] + [[${b}/100]] = [[${a * 10 + b}/110]]. The bottom number 110 is wrong. What should the bottom number be?`, 100, "100", "Tenths must be changed into hundredths, so the pieces are all the same size.", [`The denominators are not added.`, `[[${a}/10]] = [[${a * 10}/100]], so the sum is [[${a * 10 + b}/100]].`, "The bottom number should be 100."]); },
  (r) => { const a = r.int(1, 5), b = r.int(4, 9), c = r.int(3, 9); const t = a * 100 + b * 10 + c; return num(`${a} + [[${b}/10]] + [[${c}/100]] = ___ (as a decimal)`, dec(t, 2), `${a} + ${b / 10} + ${c / 100}`, "Ones, tenths, hundredths.", [`${a} ones, ${b} tenths, ${c} hundredths.`, `= ${dec(t, 2)}.`]); },
  (r) => { const a = r.int(5, 9), b = r.int(51, 95); const t = a * 10 + b; return num(`[[${a}/10]] + [[${b}/100]] = ___ (as a decimal)`, dec(t, 2), `${a / 10} + ${b / 100}`, "The answer will be above 1.", [`[[${a * 10}/100]] + [[${b}/100]] = [[${t}/100]].`, `${dec(t, 2)}.`]); },
  (r) => { const w = r.int(2, 6); const n = r.int(2, 5), d = r.pick([5, 6, 8, 10]); const k = r.int(1, n - 1); return num(`${w} [[${n}/${d}]] = ${w} + [[${k}/${d}]] + ___/${d}. What is the missing top number?`, n - k, `${n} - ${k}`, "The tops of the fractions must add to the top of the mixed number's fraction.", [`${k} + ? = ${n}.`, `${n} − ${k} = ${n - k}.`]); },
  (r) => { const n = r.int(11, 99); if (n % 10 === 0) return null; return ch4(r, `Which fraction is the same as ${dec(100 + n, 2)}?`, `[[${100 + n}/100]]`, [`[[${n}/100]]`, `[[${100 + n}/10]]`, `[[${1000 + n}/100]]`], "1 whole is [[100/100]].", [`${dec(100 + n, 2)} is 1 whole and ${n} hundredths.`, `1 whole = [[100/100]], so the fraction is [[${100 + n}/100]].`]); },
  (r) => { const [x, y] = two(r); const a = r.int(2, 6), b = r.int(15, 45); return num(`${x} poured [[${a}/10]] of a litre of juice and ${y} poured [[${b}/100]] of a litre. How many litres of juice is that altogether? Give a decimal.`, dec(a * 10 + b, 2), `${a / 10} + ${b / 100}`, "Hundredths for both.", [`[[${a}/10]] = [[${a * 10}/100]].`, `${a * 10} + ${b} = ${a * 10 + b}.`, `${dec(a * 10 + b, 2)} litres.`], { unit: "litres" }); },
  (r) => { const x = r.int(2, 9), z = r.int(1, 9); if (x === z) return null; const A = x * 10 + z, B = z * 10 + x; return num(`Which is bigger, ${dec(A, 2, true)} or ${dec(B, 2, true)}? Type the bigger number.`, dec(Math.max(A, B), 2), `max(${A}, ${B}) / 100`, "Compare the tenths first.", [`${dec(A, 2, true)} is ${A} hundredths and ${dec(B, 2, true)} is ${B} hundredths.`, `The bigger number is ${dec(Math.max(A, B), 2, true)}.`]); },
  (r) => { const t = r.int(30, 95); return num(`Work out 1 − [[${t}/100]]. Give the answer as ___ hundredths.`, 100 - t, `100 - ${t}`, "1 whole is [[100/100]].", [`1 = [[100/100]].`, `100 − ${t} = ${100 - t}.`]); },
  (r) => { const t = r.int(1, 9); return num(`Work out 0.${t} + 0.0${t}.`, dec(t * 10 + t, 2), `${t / 10} + ${t / 100}`, "Tenths and hundredths.", [`0.${t} is ${t} tenths, which is ${t * 10} hundredths.`, `${t * 10} + ${t} = ${t * 11} hundredths.`, `The answer is ${dec(t * 11, 2)}.`]); },
  (r) => { const a = r.int(2, 9); return ch4(r, `Which of these is equal to 0.${a}0?`, `[[${a}/10]]`, [`[[${a}/100]]`, `[[${a}0/10]]`, `[[${a}/1000]]`], "Add the zero as hundredths.", [`0.${a}0 = [[${a * 10}/100]] = [[${a}/10]].`]); },
];
