// Job B: deeper lessons for g2-math (easier and harder worked examples, a common-mistakes tip, a small table, a "Go further" block).
//   node scripts/gen-rounds/g2-math-deepen.mjs   then   npm run verify:school -- g2-math
import { deepen } from "./lib.mjs";

const ex = (title, steps) => ({ type: "example", title, steps });
const tip = (text) => ({ type: "tip", text });
const text = (t) => ({ type: "text", text: t });
const table = (header, rows, caption) => ({ type: "table", table: { header, rows, ...(caption ? { caption } : {}) } });

deepen("g2-math", {
  t01: [
    ex("Easier: split 214", ["Look at each digit.", "The 2 is in the hundreds place: 2 hundreds.", "The 1 is in the tens place: 1 ten.", "The 4 is in the ones place: 4 ones.", "214 = 2 hundreds + 1 ten + 4 ones."]),
    ex("Harder: 3 hundreds, 14 tens and 2 ones", ["14 tens is more than 9 tens, so change them first.", "14 tens = 140.", "3 hundreds = 300.", "300 + 140 + 2 = 442."]),
    tip("Common mistake: writing four hundred and six as 46. The 0 holds the tens place, so write 406. Say your number back to check it."),
    text("Go further: any number that ends in 0 is a number of tens. 350 is 35 tens, because 3 hundreds are 30 tens and 5 tens more makes 35 tens."),
  ],
  t02: [
    ex("Easier: 10 more than 560", ["10 more is one more ten.", "The tens digit goes up by 1: 6 becomes 7.", "560 + 10 = 570."]),
    ex("Harder: 10 more than 690", ["9 tens + 1 ten = 10 tens.", "10 tens make a new hundred.", "6 hundreds + 1 hundred = 7 hundreds, and 0 tens.", "690 + 10 = 700."]),
    tip("Common mistake: comparing the ones digits first. 89 and 112: the number 89 has no hundreds, so 112 is greater. Always start with the hundreds."),
    table(["Count in", "First five numbers"], [["4s", "4, 8, 12, 16, 20"], ["8s", "8, 16, 24, 32, 40"], ["50s", "50, 100, 150, 200, 250"], ["100s", "100, 200, 300, 400, 500"]], "Counting patterns"),
    text("Go further: count in 8s past 100. 88, 96, 104, 112. The hundreds digit changes when you pass 100. Check one step: 96 + 8 = 104."),
  ],
  t03: [
    ex("Easier: 340 + 20", ["340 has 4 tens.", "20 is 2 tens.", "4 tens + 2 tens = 6 tens.", "340 + 20 = 360."]),
    ex("Harder: 685 − 9", ["Take away 10 first: 685 − 10 = 675.", "That took away 1 too many.", "Add 1 back: 675 + 1 = 676.", "685 − 9 = 676."]),
    tip("Common mistake: forgetting to cross the ten. In 258 + 7, 8 + 7 = 15, so the tens digit goes up. The answer is 265, not 255."),
    table(["Fact you know", "Use it for"], [["6 + 7 = 13", "60 + 70 = 130"], ["13 − 6 = 7", "130 − 60 = 70"], ["4 + 5 = 9", "400 + 500 = 900"]], "One fact gives three"),
    text("Go further: find 100 − 64 by counting on. 64 + 6 = 70. 70 + 30 = 100. Add the jumps: 6 + 30 = 36. So 100 − 64 = 36."),
  ],
  t04: [
    ex("Easier: 213 + 142", ["Ones: 3 + 2 = 5.", "Tens: 1 + 4 = 5.", "Hundreds: 2 + 1 = 3.", "213 + 142 = 355. Nothing to carry."]),
    ex("Harder: 479 + 358", ["Ones: 9 + 8 = 17. Write 7 and carry 1 ten.", "Tens: 7 + 5 + 1 = 13. Write 3 and carry 1 hundred.", "Hundreds: 4 + 3 + 1 = 8.", "479 + 358 = 837."]),
    tip("Common mistake: forgetting the carried digit. In 259 + 134, the ones make 13. Carry 1 ten. Then 5 + 3 + 1 = 9 tens, so the answer is 393, not 383."),
    ex("Go further: add three numbers, 124 + 235 + 141", ["Ones: 4 + 5 + 1 = 10. Write 0 and carry 1 ten.", "Tens: 2 + 3 + 4 + 1 = 10. Write 0 and carry 1 hundred.", "Hundreds: 1 + 2 + 1 + 1 = 5.", "124 + 235 + 141 = 500."]),
  ],
  t05: [
    ex("Easier: 468 − 143", ["Ones: 8 − 3 = 5.", "Tens: 6 − 4 = 2.", "Hundreds: 4 − 1 = 3.", "468 − 143 = 325. No exchange is needed."]),
    ex("Harder: 702 − 358", ["The ones: 2 is smaller than 8. There are 0 tens, so exchange 1 hundred for 10 tens first.", "Now there are 6 hundreds, 10 tens and 2 ones.", "Exchange 1 ten for 10 ones: 6 hundreds, 9 tens and 12 ones.", "Ones: 12 − 8 = 4. Tens: 9 − 5 = 4. Hundreds: 6 − 3 = 3.", "702 − 358 = 344."]),
    tip("Common mistake: forgetting to make the digit smaller after an exchange. When you take 1 ten away to exchange it, the tens digit is 1 less. Cross it out and write the new digit."),
    table(["Subtraction", "Check by adding"], [["600 − 250 = 350", "350 + 250 = 600"], ["425 − 118 = 307", "307 + 118 = 425"]], "If you add back and get the start number, you are right"),
    text("Go further: how much more is 513 than 287? Count on from 287. 287 + 13 = 300. 300 + 213 = 513. Add the jumps: 13 + 213 = 226."),
  ],
  t06: [
    ex("Easier: 3 × 4", ["Count in 3s: 3, 6, 9, 12.", "You said four numbers, so there are 4 threes.", "3 × 4 = 12."]),
    ex("Harder: 8 × 7", ["Use the 4 times table first: 4 × 7 = 28.", "8 is double 4, so double the answer.", "28 + 28 = 56.", "8 × 7 = 56."]),
    tip("Common mistake: adding when you should multiply. 3 × 8 does not mean 3 + 8. It means 3 groups of 8, which is 24."),
    table(["4 times fact", "Double it for the 8 times fact"], [["4 × 3 = 12", "8 × 3 = 24"], ["4 × 6 = 24", "8 × 6 = 48"], ["4 × 9 = 36", "8 × 9 = 72"]], "8s are double the 4s"),
    text("Go further: 12, 24, 36 and 48 are in both the 3 and the 4 times tables. Check 24: 3 × 8 = 24 and 4 × 6 = 24."),
  ],
  t07: [
    ex("Easier: 12 × 3", ["Split 12 into 10 and 2.", "10 × 3 = 30.", "2 × 3 = 6.", "30 + 6 = 36."]),
    ex("Harder: 47 × 6", ["Split 47 into 40 and 7.", "40 × 6 = 240.", "7 × 6 = 42.", "240 + 42 = 282."]),
    tip("Check a division by multiplying. 96 ÷ 4 = 24, because 24 × 4 = 96. If you multiply back and get the start number, you are right."),
    table(["Number", "Split into", "Divide each part by 4"], [["52", "40 + 12", "10 + 3 = 13"], ["68", "40 + 28", "10 + 7 = 17"]], "Split to divide"),
    ex("Go further: 4 shirts, 3 shorts and 2 hats", ["Match each shirt with each pair of shorts: 4 × 3 = 12.", "Match each of those 12 with each hat: 12 × 2 = 24.", "There are 24 different outfits."]),
  ],
  t08: [
    ex("Easier: [[1/10]] of 40", ["Share 40 into 10 equal parts.", "40 ÷ 10 = 4.", "[[1/10]] of 40 is 4."]),
    ex("Harder: [[7/10]] of 60", ["First find [[1/10]] of 60: 60 ÷ 10 = 6.", "[[7/10]] is 7 of those parts.", "7 × 6 = 42.", "[[7/10]] of 60 is 42."]),
    tip("Common mistake: stopping after you find one tenth. [[1/10]] of 50 is 5, but [[3/10]] of 50 is 3 × 5 = 15."),
    table(["Fraction", "Working", "Answer"], [["[[1/10]] of 50", "50 ÷ 10", "5"], ["[[3/10]] of 50", "3 × 5", "15"], ["[[10/10]] of 50", "10 × 5", "50 (the whole)"]], "Tenths of 50"),
    text("Go further: if [[1/10]] of a number is 6, the whole number is 10 × 6 = 60. Work backwards by multiplying."),
  ],
  t09: [
    ex("Easier: [[1/2]] = [[2/4]]", ["Cut each half into 2 equal parts.", "1 half becomes 2 quarters.", "[[1/2]] = [[2/4]]."]),
    ex("Harder: put [[5/8]], [[1/8]] and [[3/8]] in order", ["The pieces are all eighths, so compare the top numbers.", "1 is less than 3, and 3 is less than 5.", "Smallest first: [[1/8]], [[3/8]], [[5/8]]."]),
    tip("Common mistake: thinking a bigger bottom number means a bigger fraction. [[1/8]] is smaller than [[1/4]], because eight parts are smaller than four parts."),
    table(["Fraction", "Same as"], [["[[1/2]]", "[[2/4]], [[3/6]], [[4/8]], [[5/10]]"], ["[[1/5]]", "[[2/10]]"], ["[[3/4]]", "[[6/8]]"], ["[[2/5]]", "[[4/10]]"]], "Some equal fractions"),
    ex("Go further: [[2/3]] + [[1/6]]", ["The bottom numbers are different, so change [[2/3]] first.", "Multiply the top and the bottom by 2: [[2/3]] = [[4/6]].", "Now the bottom numbers match: [[4/6]] + [[1/6]].", "4 + 1 = 5, so the answer is [[5/6]]."]),
  ],
  t10: [
    ex("Easier: 3 m in cm", ["1 m is 100 cm.", "3 × 100 = 300.", "3 m = 300 cm."]),
    ex("Harder: a rectangle 25 cm by 12 cm", ["It has 2 long sides and 2 short sides.", "25 + 12 + 25 + 12 = 74.", "The perimeter is 74 cm."]),
    tip("Common mistake: mixing units. For 1 m 20 cm + 50 cm, change to cm first: 120 + 50 = 170 cm. Do not add 1 + 20 + 50."),
    table(["Unit", "Good for", "Example"], [["mm", "tiny things", "the thickness of a coin"], ["cm", "small things", "the length of a pencil"], ["m", "big things", "the height of a door"]], "Choose a unit"),
    text("Go further: a rectangle has a perimeter of 30 cm and one long side of 9 cm. Half the perimeter is 30 ÷ 2 = 15. One short side is 15 − 9 = 6 cm."),
  ],
  t11: [
    ex("Easier: 2 kg in g", ["1 kg is 1,000 g.", "2 × 1,000 = 2,000.", "2 kg = 2,000 g."]),
    ex("Harder: 3 l 250 ml − 1 l 500 ml", ["Change both to ml.", "3 l 250 ml = 3,250 ml. 1 l 500 ml = 1,500 ml.", "3,250 − 1,500 = 1,750 ml.", "1,750 ml = 1 l 750 ml."]),
    tip("Common mistake: writing 125 satang as ฿125. 100 satang make ฿1, so 125 satang is ฿1 and 25 satang."),
    ex("Find change by counting on: ฿100 and a ฿63 bill", ["From 63 to 65 is 2.", "From 65 to 70 is 5.", "From 70 to 100 is 30.", "2 + 5 + 30 = 37. The change is ฿37."]),
    text("Go further: 1 l of water has a mass of about 1 kg. So 500 ml of water is about 500 g."),
  ],
  t12: [
    ex("Easier: minutes in 2 hours", ["1 hour is 60 minutes.", "60 + 60 = 120.", "2 hours = 120 minutes."]),
    ex("Harder: 8:50 a.m. to 9:25 a.m.", ["8:50 to 9:00 is 10 minutes.", "9:00 to 9:25 is 25 minutes.", "10 + 25 = 35.", "It takes 35 minutes."]),
    tip("Common mistake: adding 12 to 12:30 p.m. Noon time stays 12:30 on the 24-hour clock. Only hours from 1 p.m. to 11 p.m. get 12 added."),
    table(["12-hour time", "24-hour time"], [["6:00 a.m.", "06:00"], ["3:30 p.m.", "15:30"], ["9:45 p.m.", "21:45"]], "Matching times"),
    text("Go further: a leap year has 366 days, because February has 29 days. A leap year comes every 4 years, like 2024."),
  ],
  t13: [
    ex("Easier: is it a right angle?", ["Fold a piece of paper to make a square corner.", "Put the paper corner into the angle.", "If the lines match the paper edges, it is a right angle.", "If the angle is smaller or bigger, it is not."]),
    ex("Harder: describe a rectangle", ["It has 4 straight sides.", "Opposite sides are the same length and are parallel.", "It has 4 right angles.", "The sides are not all equal, unless it is a square."]),
    tip("Common mistake: thinking longer lines make a bigger angle. An angle is an amount of turn. The length of the lines does not change it."),
    table(["Turn", "Right angles"], [["quarter turn", "1"], ["half turn", "2"], ["three-quarter turn", "3"], ["full turn", "4"]], "Turns and right angles"),
    text("Go further: at 6 o'clock the clock hands make a straight line. That is a half turn, or 2 right angles."),
  ],
  t14: [
    ex("Easier: read one bar", ["Look at the scale. It goes up in 2s.", "The bar reaches the line marked 6.", "6 children chose it."]),
    ex("Harder: a bar between two lines", ["The scale goes up in 10s.", "The bar ends halfway between 20 and 30.", "Halfway is 25.", "25 children chose it."]),
    tip("Common mistake: counting the lines instead of reading the scale. Read the number next to the line where the bar ends."),
    table(["Key", "Stars", "Votes"], [["⭐ = 2 votes", "3 ⭐", "6"], ["⭐ = 5 votes", "4 ⭐", "20"], ["⭐ = 10 votes", "5 ⭐", "50"]], "Read the key first"),
    text("Go further: some pictograms use half a star. If ⭐ = 10 votes, half a star is 5 votes. So 2 and a half stars show 25 votes."),
  ],
});
