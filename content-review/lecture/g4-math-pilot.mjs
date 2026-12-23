// Teacher-led class ("lecture") for five Grade 4 maths topics: the pilot of the new class format.
// node content-review/lecture/g4-math-pilot.mjs   → writes the `lecture` field into public/school/g4-math.json
// Rules (verify-school): teacher only; 3-6 parts, each marked with the goals it teaches; every part but the recap has a
// picture/board and a check-in; every goal is taught; 8+ check-ins. Spoken lines say "times", "per cent" in words.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const P = (part, ...goals) => ({ part, ...(goals.length ? { goals } : {}) });
const T = (text, mood = "calm", show) => ({ who: "teacher", text, mood, ...(show ? { show } : {}) });
const A = (ask, options, answer, yes, no, show) => ({ who: "teacher", ask, options, answer, yes, no, mood: "curious", ...(show ? { show } : {}) });
const big = (text, label) => ({ type: "big", text, ...(label ? { label } : {}) });
const tbl = (header, rows, caption) => ({ type: "table", table: { header, rows, ...(caption ? { caption } : {}) } });

const L = {};

// ---------------------------------------------------------------- t01 Numbers to a million
L.t01 = [
  P("Part 1 · Reading and writing big numbers", 1),
  T("Welcome. Today you will handle numbers as big as one million.", "excited", big("1,000,000")),
  T("We will do four things: read big numbers, find what each digit is worth, compare them, and round them."),
  T("A million is a thousand thousands. Count in hundred thousands and you reach a million in ten jumps.", "calm", { type: "line", from: 0, to: 1000000, step: 100000, label: "Ten jumps of 100,000" }),
  T("Every place is worth ten times the place on its right. Here is 473,052 in a place value chart.", "calm", tbl(["Hundred thousands", "Ten thousands", "Thousands", "Hundreds", "Tens", "Ones"], [["4", "7", "3", "0", "5", "2"]])),
  T("The commas split the digits into groups of three, counting from the right. That makes a big number easy to read."),
  T("To read 473,052, read the group before the comma, say thousand, then read the last group."),
  T("Four hundred and seventy-three thousand, and fifty-two. The zero in the hundreds place is a placeholder. It keeps the other digits where they belong.", "calm", big("473,052")),
  T("Now writing. Three hundred and four thousand has 304 in the thousands group, and nothing else. So it is 304,000. Not 3,004.", "calm", big("304,000")),
  A("Which number is six hundred and five thousand and thirty-eight?", ["605,038", "65,038", "650,038"], 0, "Yes. 605 thousand, then 038. The zero holds the hundreds place.", "Say it in groups. Six hundred and five thousand is 605,000. Then add thirty-eight.", big("605 thousand and 38")),
  A("How do you read 820,406?", ["Eight hundred and twenty thousand, four hundred and six", "Eight hundred and two thousand, and forty-six", "Eighty-two thousand, four hundred and six"], 0, "Yes. 820 thousand, then 406.", "Split at the comma. The first group is 820. The last group is 406."),

  P("Part 2 · What each digit is worth", 2),
  T("The value of a digit is the digit times its place. Let me show you with 473,052.", "calm", tbl(["Digit", "Place", "Value"], [["4", "hundred thousands", "400,000"], ["7", "ten thousands", "70,000"], ["3", "thousands", "3,000"], ["0", "hundreds", "0"], ["5", "tens", "50"], ["2", "ones", "2"]])),
  T("So the 7 is not worth 7. It is worth 70,000, because it sits in the ten thousands place."),
  T("We can also take the number apart. Add the values and you get the number back.", "calm", big("400,000 + 70,000 + 3,000 + 50 + 2")),
  A("In 862,140, what is the 6 worth?", ["6,000", "60,000", "600,000"], 1, "Yes. The 6 is in the ten thousands place, so it is worth 60,000.", "Count the places from the right: ones, tens, hundreds, thousands, ten thousands. Where is the 6?"),
  T("The same digit can be worth different amounts. Look at 353,535. It has three 5s.", "calm", tbl(["Digit", "Place", "Value"], [["5", "ten thousands", "50,000"], ["5", "hundreds", "500"], ["5", "ones", "5"]])),
  A("In 353,535, what is the 5 in the hundreds place worth?", ["5", "500", "5,000"], 1, "Yes. The last group is 535, so the hundreds digit is the 5 at the front of that group.", "Look at the last group, 535. The first digit of that group is in the hundreds place."),
  A("What number is 300,000 + 40,000 + 600 + 7?", ["340,607", "346,007", "34,607"], 0, "Yes. There are no thousands and no tens, so those places hold zeros.", "Write each value in its place. Which places have nothing? They need a zero."),

  P("Part 3 · Comparing and ordering", 3),
  T("To compare two numbers, first count their digits. More digits means a bigger number.", "calm", tbl(["Number", "Digits"], [["98,765", "5"], ["102,300", "6"]], "102,300 is bigger")),
  T("If both numbers have the same number of digits, compare from the left, one place at a time. Stop at the first place where they differ.", "calm", tbl(["", "Hundred thousands", "Ten thousands", "Thousands"], [["385,210", "3", "8", "5"], ["389,005", "3", "8", "9"]])),
  T("The first two places match. In the thousands place, 5 is less than 9. So 385,210 is less than 389,005.", "calm", big("385,210 < 389,005")),
  A("Which is bigger, 740,299 or 740,310?", ["740,299", "740,310", "They are the same"], 1, "Yes. They match until the hundreds place, where 3 is more than 2.", "Compare from the left. Where do the two numbers first differ?"),
  T("To put numbers in order, sort them by digit count first. Then compare the ones that tie.", "calm", tbl(["Smallest", "", "", "Biggest"], [["45,908", "45,980", "405,098", "450,089"]], "Two 5-digit numbers, then two 6-digit numbers")),
  A("Which is the biggest: 99,999, 100,000 or 98,000?", ["99,999", "100,000", "98,000"], 1, "Yes. 100,000 has six digits, and the others have five.", "Count the digits in each number before you compare."),

  P("Part 4 · Rounding", 4),
  T("Rounding gives us a simple number that is close to the real one. Here we round 346,782 to the nearest 1,000.", "calm", { type: "line", from: 340000, to: 350000, step: 1000, hops: [346782, 347000], label: "346,782 is nearer 347,000" }),
  T("The rule: look at only one digit, the digit right after the place you are rounding to. Five or more, round up. Four or less, round down."),
  T("For the nearest 1,000, the thousands digit is 6, and the digit after it is 7. Seven is five or more, so we round up to 347,000."),
  T("Here is the same number rounded to every place.", "calm", tbl(["Round to the nearest", "Look at", "Answer"], [["10", "ones digit 2, down", "346,780"], ["100", "tens digit 8, up", "346,800"], ["1,000", "hundreds digit 7, up", "347,000"], ["10,000", "thousands digit 6, up", "350,000"], ["100,000", "ten thousands digit 4, down", "300,000"]])),
  T("Always look at the original number. Never round in steps.", "suspense"),
  T("2,449 to the nearest 1,000 is 2,000, because the next digit is 4. Round 2,449 to 2,450, then 2,500, then 3,000, and you get it wrong.", "suspense"),
  A("Round 583,640 to the nearest 10,000.", ["590,000", "580,000", "600,000"], 1, "Yes. The ten thousands digit is 8, and the next digit is 3, so we round down.", "Find the ten thousands digit, then look only at the digit right after it."),
  A("Round 249,500 to the nearest 100,000.", ["200,000", "300,000", "250,000"], 0, "Yes. The hundred thousands digit is 2, and the next digit is 4. Only that digit matters.", "Look only at the digit right after the hundred thousands place. Ignore the rest."),

  P("Recap"),
  T("Let us put it together. Big numbers are read in groups of three, and each place is worth ten times the place to its right.", "calm", tbl(["Skill", "Remember"], [["Read and write", "Groups of three, zeros hold places"], ["Digit value", "Digit times its place"], ["Compare", "Count digits, then go left to right"], ["Round", "Look at one digit: 5 or more up"]])),
  T("Watch for three mistakes. Writing 304,000 as 3,004. Leaving out a zero. And rounding down when the next digit is 5 or more."),
  T("You are ready for the practice. Take your time, and read your answers back in groups.", "hype"),
];

// ---------------------------------------------------------------- t05 Long multiplication
L.t05 = [
  P("Part 1 · One digit at a time", 1),
  T("Today you will multiply big numbers with a written method. We start with a one-digit number.", "excited", big("1,346 × 4")),
  T("Start with the ones and work left. Six times four is 24. Write the 4 and carry the 2."),
  T("Next, 4 tens times 4 is 16. Add the carried 2 and you get 18. Write 8, carry 1."),
  T("Then 3 hundreds times 4 is 12, plus 1 is 13. Write 3, carry 1. Last, 1 times 4 is 4, plus 1 is 5.", "calm", tbl(["Place", "Multiply", "Add carry", "Write", "Carry"], [["Ones", "6 × 4 = 24", "24", "4", "2"], ["Tens", "4 × 4 = 16", "16 + 2 = 18", "8", "1"], ["Hundreds", "3 × 4 = 12", "12 + 1 = 13", "3", "1"], ["Thousands", "1 × 4 = 4", "4 + 1 = 5", "5", "0"]])),
  T("So 1,346 times 4 is 5,384. Multiply first, then add the carry. The order matters.", "calm", big("1,346 × 4 = 5,384")),
  A("What is 2,436 times 7?", ["17,052", "14,812", "17,152"], 0, "Yes. 6 times 7 is 42, and you carry all the way across.", "Work from the right. At each place, multiply first, then add the carry from before."),

  P("Part 2 · Times 10, 100 and 1,000", 3),
  T("Multiplying by 10, 100 or 1,000 is quick. Every digit moves left, and zeros fill the gaps.", "calm", tbl(["Calculation", "Answer"], [["47 × 10", "470"], ["47 × 100", "4,700"], ["47 × 1,000", "47,000"]])),
  A("What is 38 times 1,000?", ["3,800", "38,000", "380,000"], 1, "Yes. Three places left, so three zeros.", "Times 1,000 moves every digit three places to the left."),
  T("Known facts help with bigger numbers. We know 6 times 8 is 48. So 60 times 80 is 4,800, and 600 times 8 is 4,800.", "calm", tbl(["Fact", "Answer"], [["6 × 8", "48"], ["60 × 80", "4,800"], ["600 × 8", "4,800"]])),
  T("The trick: multiply the digits that are not zeros, then count the zeros in both numbers and put them all at the end."),
  A("What is 30 times 400?", ["1,200", "12,000", "120,000"], 1, "Yes. 3 times 4 is 12, then three zeros.", "Start with 3 times 4. Then count the zeros in 30 and 400 together."),

  P("Part 3 · Long multiplication", 2),
  T("Now two digits. To multiply 213 by 24, we split 24 into 20 and 4.", "calm", big("213 × 24")),
  T("Row one is 213 times 4, which is 852. Row two is 213 times 20. That is 213 times 2, then a zero on the end: 4,260.", "calm", tbl(["Row", "Working", "Answer"], [["1", "213 × 4", "852"], ["2", "213 × 20", "4,260"], ["Total", "852 + 4,260", "5,112"]])),
  T("Why does row two end in zero? Because the 2 in 24 means two tens. Every digit in that row is ten times bigger."),
  A("What is 152 times 30?", ["456", "4,560", "1,530"], 1, "Yes. 152 times 3 is 456, then ten times that.", "30 is 3 tens. Multiply by 3, then move everything one place left."),
  T("Let us try something harder. 1,324 times 26. Row one is 1,324 times 6. Row two is 1,324 times 20.", "calm", tbl(["Row", "Working", "Answer"], [["1", "1,324 × 6", "7,944"], ["2", "1,324 × 20", "26,480"], ["Total", "7,944 + 26,480", "34,424"]])),
  A("In that sum, what is 1,324 times 20?", ["26,480", "2,648", "7,944"], 0, "Yes. 1,324 times 2 is 2,648, then add the zero.", "Multiply by 2 first, then put a zero on the end."),
  T("One more, with a bigger number. 3,208 times 47. Row one is times 7. Row two is times 40.", "calm", tbl(["Row", "Working", "Answer"], [["1", "3,208 × 7", "22,456"], ["2", "3,208 × 40", "128,320"], ["Total", "22,456 + 128,320", "150,776"]])),
  A("Someone forgets the zero in row two. They add 22,456 and 12,832. What do they get?", ["35,288, which is wrong", "150,776, which is right", "128,320, which is wrong"], 0, "Yes. 35,288 is far too small. The zero in row two is not optional.", "Without the zero, row two is 3,208 times 4, which is 12,832. Add that to row one."),

  P("Part 4 · Estimate to check", 4),
  T("Before you trust an answer, estimate. Round each number to something easy. 213 times 24 is about 200 times 25.", "calm", big("200 × 25 = 5,000")),
  T("Our real answer was 5,112. That is close to 5,000, so it makes sense."),
  T("Estimating catches mistakes. Take 4,075 times 63. That is about 4,000 times 60, which is 240,000. The real answer is 256,725. Close.", "calm", tbl(["Method", "Result"], [["Estimate", "4,000 × 60 = 240,000"], ["Real answer", "256,725"]])),
  A("Estimate 489 times 31.", ["1,500", "15,000", "150,000"], 1, "Yes. 500 times 30 is 15,000.", "Round 489 to 500 and 31 to 30. Then multiply."),
  A("A child says 4,075 times 63 is 36,675. Is it sensible?", ["Yes, it is close to 240,000", "No, it is far from 240,000"], 1, "Yes. 36,675 is much too small. They forgot the zero in row two.", "Compare 36,675 with our estimate of 240,000. Are they close?"),

  P("Recap"),
  T("Here is the whole method in one place.", "calm", tbl(["Step", "What to do"], [["One digit", "Multiply, then add the carry"], ["× 10, 100, 1,000", "Move digits left, add zeros"], ["Two digits", "Two rows: ones, then tens with a zero"], ["Check", "Estimate with easy numbers"]])),
  T("The common mistakes are a missing zero in row two, forgetting to add the carry, and lining the digits up badly. An estimate catches most of them."),
  T("You are ready for the practice. Always estimate first.", "hype"),
];

// ---------------------------------------------------------------- t07 Equivalent fractions and mixed numbers
L.t07 = [
  P("Part 1 · Equivalent fractions", 1),
  T("Today we meet fractions that look different but mean the same amount. We call them equivalent fractions.", "excited"),
  T("Imagine a pizza cut into 2 equal slices, and you eat 1. That is one half.", "calm", { type: "emoji", text: "🍕", label: "One half is 1 of 2 slices" }),
  T("Now cut the same pizza into 4 slices, and eat 2. You ate the same amount. Half a pizza is two quarters. It is also four eighths.", "calm", big("[[1/2]] = [[2/4]] = [[4/8]]")),
  T("The pieces get smaller, but there are more of them. So the amount stays the same."),
  T("The rule: multiply the top and the bottom by the same number. Or divide both by the same number.", "calm", tbl(["Start", "Multiply top and bottom by", "Equivalent fraction"], [["[[1/2]]", "2", "[[2/4]]"], ["[[1/2]]", "4", "[[4/8]]"], ["[[2/3]]", "4", "[[8/12]]"]])),
  T("Never add the same number to the top and the bottom. Half is not the same as two thirds."),
  A("Write [[2/3]] in twelfths.", ["[[6/12]]", "[[8/12]]", "[[5/12]]"], 1, "Yes. 3 times 4 is 12, so 2 times 4 is 8.", "What do you multiply 3 by to get 12? Do the same to the top."),
  T("A fraction is in its simplest form when only 1 divides both the top and the bottom.", "calm"),
  T("To simplify, divide both by the biggest number that fits. For 12 over 18, that number is 6.", "calm", big("[[12/18]] = [[2/3]]")),
  A("What is the simplest form of [[12/18]]?", ["[[6/9]]", "[[2/3]]", "[[4/6]]"], 1, "Yes. The other two are equivalent, but they can still be simplified.", "Divide both numbers by 6. Check that nothing else divides both."),
  T("Tenths and hundredths come up a lot. We can write many fractions with a denominator of 10 or 100.", "calm", tbl(["Fraction", "Tenths or hundredths"], [["[[3/5]]", "[[6/10]] = [[60/100]]"], ["[[1/4]]", "[[25/100]]"], ["[[7/10]]", "[[70/100]]"]])),
  A("Write [[3/10]] in hundredths.", ["[[3/100]]", "[[30/100]]", "[[300/100]]"], 1, "Yes. 10 times 10 is 100, so 3 times 10 is 30.", "How many times bigger is 100 than 10? Do the same to the top."),

  P("Part 2 · Improper fractions and mixed numbers", 2),
  T("An improper fraction has a top bigger than the bottom. Seven quarters is more than a whole.", "calm", big("[[7/4]]")),
  T("Four quarters make one whole. That leaves three quarters.", "calm"),
  T("So seven quarters is one and three quarters. That is a mixed number: a whole number and a fraction together.", "calm", big("[[7/4]] = 1 [[3/4]]")),
  T("The quick way: divide the top by the bottom. Seven divided by four is one, remainder three.", "calm"),
  T("The whole number is 1, and the remainder goes on top. Here are two more.", "calm", tbl(["Improper", "Divide", "Mixed number"], [["[[7/4]]", "7 ÷ 4 = 1 r 3", "1 [[3/4]]"], ["[[13/6]]", "13 ÷ 6 = 2 r 1", "2 [[1/6]]"]])),
  A("Write [[11/4]] as a mixed number.", ["2 [[1/4]]", "2 [[3/4]]", "3 [[1/4]]"], 1, "Yes. 11 divided by 4 is 2, remainder 3.", "Divide 11 by 4. The answer is the whole number, and the remainder goes on top."),
  T("Going back is just as easy. Take 3 and two fifths.", "calm"),
  T("Multiply the whole number by the bottom, then add the top. Three times 5 is 15, plus 2 is 17.", "calm", big("3 [[2/5]] = [[17/5]]")),
  A("Write 3 [[2/5]] as an improper fraction.", ["[[17/5]]", "[[32/5]]", "[[6/5]]"], 0, "Yes. 3 times 5 is 15, then add 2.", "Multiply the whole number by the bottom, then add the top. Keep the same bottom."),

  P("Part 3 · Comparing and ordering fractions", 3),
  T("To compare fractions, give them the same denominator. Let us compare three quarters and five eighths. Eight is a multiple of four.", "calm", big("[[3/4]] ? [[5/8]]")),
  T("Three quarters is six eighths. And six eighths is more than five eighths. So three quarters is bigger.", "calm", tbl(["Fraction", "In eighths"], [["[[3/4]]", "[[6/8]]"], ["[[5/8]]", "[[5/8]]"]], "[[6/8]] > [[5/8]]")),
  A("Which is bigger, [[2/3]] or [[5/6]]?", ["[[2/3]]", "[[5/6]]", "They are equal"], 1, "Yes. [[2/3]] is [[4/6]], and [[5/6]] is bigger.", "Change [[2/3]] into sixths, then compare the tops."),
  T("To order several fractions, find one denominator that works for all of them. For one half, three quarters and five eighths, use eighths.", "calm", tbl(["Fraction", "In eighths"], [["[[1/2]]", "[[4/8]]"], ["[[5/8]]", "[[5/8]]"], ["[[3/4]]", "[[6/8]]"]], "Smallest to biggest: [[1/2]], [[5/8]], [[3/4]]")),
  A("Which list goes from smallest to biggest?", ["[[1/2]], [[3/4]], [[5/8]]", "[[1/2]], [[5/8]], [[3/4]]", "[[3/4]], [[5/8]], [[1/2]]"], 1, "Yes. In eighths that is 4, 5, 6.", "Write every fraction in eighths first. Then order the tops."),
  T("Mixed numbers are easy to compare. Look at the whole numbers first. If they match, compare the fractions."),
  A("Which is greater, 1 [[3/4]] or 1 [[5/8]]?", ["1 [[3/4]]", "1 [[5/8]]", "They are equal"], 0, "Yes. Both have 1 whole. [[3/4]] is [[6/8]], which beats [[5/8]].", "The wholes match. Now compare [[3/4]] and [[5/8]] in eighths."),

  P("Recap"),
  T("Three ideas to keep.", "calm", tbl(["Idea", "How"], [["Equivalent", "Multiply or divide top and bottom by the same number"], ["Mixed number", "Divide top by bottom: whole number and remainder"], ["Compare", "Same denominator, then compare the tops"]])),
  T("Common mistakes: writing 7 over 4 as 1 and 7 over 4, stopping before simplest form, and comparing only the denominators."),
  T("Off you go to the practice.", "hype"),
];

// ---------------------------------------------------------------- t10 Percentages
L.t10 = [
  P("Part 1 · What per cent means", 1),
  T("Today: percentages. They appear on sales signs, on phones, and in test scores.", "excited"),
  T("Per cent means out of one hundred. If 37 squares out of 100 are shaded, then 37 per cent are shaded.", "calm", big("37 out of 100 = 37%")),
  T("The whole thing is 100 per cent. Half is 50 per cent. Nothing is 0 per cent.", "calm", tbl(["Amount", "Per cent"], [["The whole", "100%"], ["Half", "50%"], ["Nothing", "0%"]])),
  T("The parts of a whole always add up to 100 per cent."),
  T("If 35 per cent of a class walk to school, the other 65 per cent do not."),
  A("62 out of 100 children like football. What per cent is that?", ["62%", "38%", "6.2%"], 0, "Yes. Out of 100, the number itself is the per cent.", "Per cent means out of 100. The number out of 100 is the per cent."),
  A("35 per cent of a class walk to school. What per cent do not?", ["35%", "65%", "100%"], 1, "Yes. 100 minus 35 is 65.", "The whole is 100 per cent. Take away the 35."),

  P("Part 2 · Percentages, fractions and decimals", 2),
  T("A percentage is a fraction with 100 on the bottom. So 37 per cent is 37 over 100, and also 0.37.", "calm", big("37% = [[37/100]] = 0.37")),
  T("Here is a table to remember. A single digit like 9 per cent is nine hundredths, which is 0.09.", "calm", tbl(["Per cent", "Fraction", "Decimal"], [["37%", "[[37/100]]", "0.37"], ["9%", "[[9/100]]", "0.09"], ["15%", "[[15/100]] = [[3/20]]", "0.15"], ["40%", "[[40/100]] = [[2/5]]", "0.4"]])),
  A("Write 8 per cent as a decimal.", ["0.8", "0.08", "8.0"], 1, "Yes. 8 per cent is 8 hundredths.", "8 per cent is 8 out of 100. Say it as hundredths."),
  A("Write 0.6 as a percentage.", ["6%", "60%", "0.6%"], 1, "Yes. 0.6 is 60 hundredths.", "0.6 is the same as 0.60, which is 60 hundredths."),
  T("To turn a fraction into a per cent, make the bottom 100.", "calm"),
  T("For 7 over 20, multiply top and bottom by 5. That gives 35 over 100, so 35 per cent.", "calm", big("[[7/20]] = [[35/100]] = 35%")),
  A("Write [[7/10]] as a percentage.", ["7%", "70%", "17%"], 1, "Yes. 7 over 10 is 70 over 100.", "Multiply top and bottom by 10 to get a bottom of 100."),

  P("Part 3 · Percentages worth knowing", 3),
  T("Some fractions come up so often that it is worth knowing them by heart.", "calm", tbl(["Fraction", "Per cent"], [["[[1/2]]", "50%"], ["[[1/4]]", "25%"], ["[[3/4]]", "75%"], ["[[1/5]]", "20%"], ["[[2/5]]", "40%"], ["[[4/5]]", "80%"], ["[[1/10]]", "10%"]])),
  T("They all come from one idea. A fifth is 20 per cent, because 5 times 20 is 100."),
  T("So two fifths is 40 per cent, and four fifths is 80 per cent."),
  A("What is [[4/5]] as a percentage?", ["45%", "80%", "40%"], 1, "Yes. One fifth is 20 per cent, and four fifths is 4 times that.", "One fifth is 20 per cent. How many fifths do you have?"),
  A("What fraction is 25 per cent?", ["[[1/4]]", "[[1/5]]", "[[2/5]]"], 0, "Yes. 25 over 100 simplifies to one quarter.", "Write 25 over 100, then divide both by 25."),

  P("Part 4 · Finding a percentage of an amount", 4),
  T("Here is a plan. Find 10 per cent by dividing by 10. Then build the others from it.", "calm", big("10% = ÷ 10")),
  T("Take 80. Ten per cent is 8. Twenty per cent is two lots of 8, which is 16. Five per cent is half of 8, which is 4."),
  T("Fifty per cent is half of 80, which is 40. Twenty-five per cent is a quarter, which is 20.", "calm", tbl(["Per cent of 80", "How", "Answer"], [["10%", "80 ÷ 10", "8"], ["20%", "2 × 8", "16"], ["5%", "half of 8", "4"], ["25%", "80 ÷ 4", "20"], ["50%", "80 ÷ 2", "40"]])),
  A("What is 10 per cent of 340?", ["3.4", "34", "340"], 1, "Yes. Ten per cent is one tenth, so divide by 10.", "10 per cent is one tenth. Do not divide by 100."),
  A("What is 25 per cent of 120?", ["12", "30", "48"], 1, "Yes. 25 per cent is a quarter, and 120 divided by 4 is 30.", "25 per cent is one quarter. Divide by 4."),
  T("Now a real example. A shirt costs 300 baht, with 20 per cent off.", "calm"),
  T("Ten per cent is 30, so 20 per cent is 60 baht off.", "calm", tbl(["Step", "Working"], [["10%", "300 ÷ 10 = 30 baht"], ["20%", "2 × 30 = 60 baht off"], ["You pay", "300 − 60 = 240 baht"]])),
  A("The shirt has 20 per cent off. What do you pay?", ["60 baht", "240 baht", "280 baht"], 1, "Yes. 300 take away 60 is 240.", "First find the discount. Then take it away from the price."),

  P("Recap"),
  T("Remember these four things.", "calm", tbl(["Idea", "Remember"], [["Per cent", "Out of 100"], ["Fraction and decimal", "37% = 37/100 = 0.37"], ["Key fractions", "1/2 50, 1/4 25, 1/5 20, 2/5 40, 4/5 80"], ["Of an amount", "Find 10% by dividing by 10"]])),
  T("Common mistakes: dividing by 100 to find 10 per cent, and forgetting to take the discount away from the price."),
  T("Time for the practice. You can do this.", "hype"),
];

// ---------------------------------------------------------------- t11 Perimeter and area
const GRID = (cols, rows) => tbl(Array.from({ length: cols }, (_, i) => String(i + 1)), Array.from({ length: rows }, () => Array(cols).fill("▢")));
L.t11 = [
  P("Part 1 · Perimeter", 1),
  T("Today: perimeter and area. They sound alike, but they measure two different things.", "excited"),
  T("Perimeter is the distance all the way around a shape. Imagine walking around the edge. Here is a rectangle that is 5 centimetres long and 3 centimetres wide.", "calm", big("5 cm × 3 cm")),
  T("It has two sides of 5 and two sides of 3. Add all four sides. 5 plus 3 plus 5 plus 3 is 16 centimetres.", "calm", big("5 + 3 + 5 + 3 = 16 cm")),
  T("Perimeter is a length, so we use centimetres or metres. A shortcut for a rectangle: add the length and width, then double it."),
  A("A rectangle is 12 metres long and 7 metres wide. What is its perimeter?", ["84 m", "38 m", "19 m"], 1, "Yes. 12 plus 7 is 19, and double that is 38.", "Add the length and width. Then double it. Do not multiply."),
  T("Now an L-shape. Take a rectangle 10 centimetres by 6, and cut a corner away."),
  T("The perimeter stays the same as the full rectangle, because the missing sides add up to the same length.", "calm", tbl(["Shape", "Perimeter"], [["Full rectangle 10 cm by 6 cm", "2 × (10 + 6) = 32 cm"], ["L-shape from it", "also 32 cm"]])),
  A("An L-shape is made by cutting a corner from a 10 cm by 6 cm rectangle. What is its perimeter?", ["60 cm", "32 cm", "26 cm"], 1, "Yes. It is the same as the full rectangle.", "A corner cut does not change the distance around. Find the perimeter of the full rectangle."),
  T("Sometimes the units are mixed. Take a rectangle 2 metres by 50 centimetres. Change both to centimetres first. 2 metres is 200 centimetres.", "calm", big("2(200 + 50) = 500 cm")),
  A("What is that perimeter in metres?", ["2.5 m", "5 m", "52 m"], 1, "Yes. 500 centimetres is 5 metres.", "100 centimetres make 1 metre. How many hundreds are in 500?"),

  P("Part 2 · Area", 2),
  T("Area is the amount of flat space inside a shape. We measure it in squares. Here is the same 5 by 3 rectangle, covered in squares.", "calm", GRID(5, 3)),
  T("There are 3 rows of 5 squares. That is 15 squares. So the area is length times width, 15 square centimetres.", "calm", big("5 × 3 = 15 cm²")),
  T("Perimeter has units like centimetres. Area has square units, like square centimetres. Writing cm² means squares of one centimetre."),
  A("What is the area of a rectangle 9 metres by 4 metres?", ["26 m²", "36 m²", "36 m"], 1, "Yes. Area is 9 times 4, in square metres.", "Multiply the length and width. The unit must be squares."),
  T("For an L-shape, take the full rectangle and subtract the missing corner. Here is 8 by 6, with a corner of 3 by 2 cut away.", "calm", tbl(["Part", "Area"], [["Full rectangle 8 × 6", "48 cm²"], ["Missing corner 3 × 2", "6 cm²"], ["L-shape", "48 − 6 = 42 cm²"]])),
  A("A 8 by 6 rectangle has a 3 by 2 corner cut away. What is the area?", ["48 cm²", "42 cm²", "54 cm²"], 1, "Yes. 48 minus 6 is 42.", "Find the full rectangle first. Then take away the missing corner."),

  P("Part 3 · Estimating an irregular area", 3),
  T("A leaf has no straight sides. To estimate its area, draw it on squared paper and count squares."),
  T("Count every whole square. Count each square that is half or more covered as one. Ignore squares that are less than half covered.", "calm", tbl(["Square", "What to do"], [["Whole", "Count 1"], ["Half or more", "Count 1"], ["Less than half", "Count 0"]])),
  T("Say a leaf covers 12 whole squares, and 5 squares that are more than half covered. Then the estimate is 12 plus 5, which is 17 square centimetres.", "calm", big("12 + 5 = 17 cm²")),
  A("Do we count a square that is less than half covered?", ["Yes, count 1", "No, ignore it", "Count it as half"], 1, "Yes. Squares under half are ignored, and the ones over half make up for them.", "The rule is half or more counts as one. What about less than half?"),
  A("A shape covers 20 whole squares, 6 squares more than half covered, and 3 squares less than half. What is the estimate?", ["29 cm²", "26 cm²", "20 cm²"], 1, "Yes. 20 plus 6 is 26.", "Count the whole squares and the more-than-half squares. Ignore the rest."),

  P("Part 4 · Same perimeter, different area", 4),
  T("Here is a surprise. Two shapes can have the same perimeter and different areas. Take rectangles with a perimeter of 24 centimetres. Length plus width must be 12.", "calm", tbl(["Length", "Width", "Perimeter", "Area"], [["1", "11", "24", "11"], ["3", "9", "24", "27"], ["5", "7", "24", "35"], ["6", "6", "24", "36"]])),
  T("The closer the rectangle is to a square, the bigger its area. The square, 6 by 6, wins with 36 square centimetres."),
  A("Which rectangle with a perimeter of 20 cm has the biggest area?", ["9 cm by 1 cm", "7 cm by 3 cm", "5 cm by 5 cm"], 2, "Yes. 5 by 5 has area 25. The others are 9 and 21.", "All three have length plus width of 10. Work out each area."),
  A("A 6 by 2 rectangle and a 5 by 3 rectangle have the same perimeter. Which has the bigger area?", ["6 by 2", "5 by 3", "They are equal"], 1, "Yes. 5 times 3 is 15, and 6 times 2 is 12.", "Find the area of each. Multiply length by width."),

  P("Recap"),
  T("Perimeter and area at a glance.", "calm", tbl(["", "Perimeter", "Area"], [["Measures", "Distance around", "Space inside"], ["Rectangle", "2 × (length + width)", "length × width"], ["Unit", "cm or m", "cm² or m²"]])),
  T("Common mistakes: adding when you should multiply, counting only two sides for the perimeter, forgetting hidden sides in an L-shape, and writing cm when the answer is an area."),
  T("Now try the practice. Always check your units.", "hype"),
];

const file = join(ROOT, "public", "school", "g4-math.json");
const course = JSON.parse(readFileSync(file, "utf8"));
for (const u of course.units)
  for (const t of u.topics) if (L[t.id]) t.lecture = L[t.id];
writeFileSync(file, JSON.stringify(course, null, 2).replace(/\n/g, "\r\n"));
console.log("lecture written for", Object.keys(L).join(", "));
