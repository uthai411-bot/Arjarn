// Job B: deeper lessons for g4-math (easier and harder worked examples, a common-mistakes tip, a table or terms, a "Go further" block).
//   node scripts/gen-rounds/g4-math-deepen.mjs   then   npm run verify:school -- g4-math
import { deepen } from "./lib.mjs";

const ex = (title, steps) => ({ type: "example", title, steps });
const tip = (text) => ({ type: "tip", text });
const text = (t) => ({ type: "text", text: t });
const table = (header, rows, caption) => ({ type: "table", table: { header, rows, ...(caption ? { caption } : {}) } });

deepen("g4-math", {
  t01: [
    ex("Easier: read and write 80,015", ["Say it in groups: eighty thousand and fifteen.", "The digits are 8 ten thousands, 0 thousands, 0 hundreds, 1 ten and 5 ones.", "The zeros hold the empty places, so the number is 80,015."]),
    ex("Harder: round 649,500 to the nearest 100,000 and to the nearest 1,000", ["Nearest 100,000: look at the ten thousands digit, which is 4. It is less than 5, so round down to 600,000.", "Nearest 1,000: look at the hundreds digit, which is 5. It is 5 or more, so round up to 650,000.", "The same number rounds to 600,000 or 650,000, depending on the place you choose."]),
    table(["Round to the nearest", "Look at this digit", "46,780 becomes"], [["10", "the ones digit (0)", "46,780"], ["100", "the tens digit (8)", "46,800"], ["1,000", "the hundreds digit (7)", "47,000"], ["10,000", "the thousands digit (6)", "50,000"]], "Rounding 46,780"),
    tip("Common mistakes: writing three hundred and four thousand as 3,004 (it is 304,000), leaving out a zero that holds a place (605,038 is not 65,038), and rounding down when the next digit is 5 or more. Read your number back aloud in groups to check it."),
    text("Go further: every number from 245,000 to 254,999 rounds to 250,000 when you round to the nearest 10,000. That is 10,000 different whole numbers, so a rounded number can stand for many real ones."),
  ],
  t02: [
    ex("Easier: it is −2 °C and falls 3 degrees", ["Falling means going down the number line.", "Count down 3 steps from −2: −3, −4, −5.", "The temperature is −5 °C."]),
    ex("Harder: start at −6 °C, rise 9 degrees, then fall 5 degrees", ["Rise 9 from −6: it takes 6 to reach 0, then 3 more, so the temperature is 3 °C.", "Fall 5 from 3: it takes 3 to reach 0, then 2 more below zero.", "The final temperature is −2 °C."]),
    table(["Number", "Roman numeral", "How it is made"], [["4", "IV", "5 − 1"], ["9", "IX", "10 − 1"], ["40", "XL", "50 − 10"], ["90", "XC", "100 − 10"], ["400", "CD", "500 − 100"], ["900", "CM", "1000 − 100"]], "Numbers made by taking away"),
    tip("Common mistakes: thinking −8 is bigger than −3 (it is colder, so it is smaller), writing 4 as IIII or 5 as VX (use IV and V), and repeating V, L or D (they are never written twice). Also remember that I, X and C may be written at most 3 times in a row."),
    text("Go further: to read a long year, split it into thousands, hundreds, tens and ones. MCMLXXXIV = M (1000) + CM (900) + LXXX (80) + IV (4) = 1984."),
  ],
  t03: [
    ex("Easier: 24,500 + 3,200 in your head", ["Add the thousands first: 24,500 + 3,000 = 27,500.", "Then add the hundreds: 27,500 + 200 = 27,700."]),
    ex("Harder: 400,000 − 138,264", ["Taking away from a number full of zeros means many exchanges. Use a shortcut.", "Work out 399,999 − 138,264 instead: no exchanges are needed, and the answer is 261,735.", "399,999 is 1 less than 400,000, so add 1 back: 261,736.", "Check with the inverse: 261,736 + 138,264 = 400,000."]),
    tip("Common mistakes: writing the numbers so the columns do not line up, forgetting to carry, and subtracting the smaller digit from the bigger one in every column whichever way round (52 − 38 is 14, not 26). Always check a subtraction by adding the answer back."),
    text("Go further: the same shortcut works for 1,000,000. 1,000,000 − 456,789: do 999,999 − 456,789 = 543,210, then add 1 to get 543,211."),
  ],
  t04: [
    ex("Easier: find the factors of 12", ["Try the pairs in order: 1 × 12, 2 × 6, 3 × 4.", "4 × 3 is the same pair again, so stop.", "The factors of 12 are 1, 2, 3, 4, 6 and 12."]),
    ex("Harder: find the smallest common multiple of 6 and 8", ["Multiples of 6: 6, 12, 18, 24, 30.", "Multiples of 8: 8, 16, 24, 32.", "The first number in both lists is 24.", "The smallest common multiple of 6 and 8 is 24."]),
    table(["n", "n² (squared)", "n³ (cubed)"], [["1", "1", "1"], ["2", "4", "8"], ["3", "9", "27"], ["4", "16", "64"], ["5", "25", "125"], ["6", "36", "216"], ["7", "49", "343"], ["8", "64", "512"], ["9", "81", "729"], ["10", "100", "1000"]], "Squares and cubes to 10"),
    tip("Common mistakes: calling 1 a prime number (it has only one factor), thinking every odd number is prime (9, 15 and 21 are not), and mixing factors with multiples. Factors of 12 are small or equal to 12; multiples of 12 are big or equal to 12. Only 2 is an even prime."),
    text("Go further: a composite number can be built from primes only. 60 = 6 × 10 = (2 × 3) × (2 × 5), so 60 = 2 × 2 × 3 × 5. Splitting a number like this is called a factor tree."),
  ],
  t05: [
    ex("Easier: 213 × 4", ["Split 213 into 200 + 10 + 3.", "200 × 4 = 800, 10 × 4 = 40 and 3 × 4 = 12.", "800 + 40 + 12 = 852."]),
    ex("Harder: 4,075 × 63", ["Multiply by the ones: 4,075 × 3 = 12,225.", "Multiply by the tens: 4,075 × 60 = 244,500 (4,075 × 6 = 24,450, then × 10).", "Add the rows: 12,225 + 244,500 = 256,725.", "Estimate to check: 4,000 × 60 = 240,000, which is close to 256,725."]),
    table(["Number", "× 10", "× 100", "× 1,000"], [["35", "350", "3,500", "35,000"], ["408", "4,080", "40,800", "408,000"], ["72", "720", "7,200", "72,000"]], "Multiplying by 10, 100 and 1,000"),
    tip("Common mistakes: forgetting the 0 at the start of the tens row, forgetting to add the carried digit, and lining digits up wrongly. An estimate catches most of them: if 4,075 × 63 gave about 25,000, you would know a zero was missing."),
    text("Go further: doubling and halving can make a hard sum easy. 35 × 18 = 70 × 9 = 630, because doubling one number and halving the other keeps the product the same. And 25 × 36: 25 × 4 = 100, so 25 × 36 = 100 × 9 = 900."),
  ],
  t06: [
    ex("Easier: 84 ÷ 4", ["8 ÷ 4 = 2, with nothing left over.", "4 ÷ 4 = 1.", "84 ÷ 4 = 21."]),
    ex("Harder: 6,543 ÷ 8", ["6 ÷ 8 = 0 remainder 6, so carry 6 to the next digit.", "65 ÷ 8 = 8 remainder 1.", "14 ÷ 8 = 1 remainder 6.", "63 ÷ 8 = 7 remainder 7.", "6,543 ÷ 8 = 817 remainder 7.", "Check: 817 × 8 = 6,536 and 6,536 + 7 = 6,543."]),
    table(["The question asks", "Example with 50 and 6", "What to do with the remainder"], [["How many full groups?", "How many full boxes of 6 pencils from 50 pencils?", "Ignore it: 8 full boxes"], ["How many are needed?", "How many boxes are needed to hold 50 pencils?", "Round up: 9 boxes"], ["Share equally", "Share 50 sweets among 6 children. How many each?", "Each gets 8 and 2 are left over"]], "What does the remainder mean?"),
    tip("Common mistakes: a remainder that is as big as the divisor (it means you can divide once more), forgetting the 0 in the answer when a digit is too small, and giving the wrong kind of answer in a word problem. Always multiply back to check: answer × divisor + remainder."),
    text("Go further: estimate first. 6,543 ÷ 8 is close to 6,400 ÷ 8 = 800, so 817 is sensible. A remainder can also be written as a fraction: 7 ÷ 2 = 3 remainder 1, which is 3 and a half."),
  ],
  t07: [
    ex("Easier: are [[1/2]] and [[3/6]] equal?", ["Multiply the top and bottom of [[1/2]] by 3.", "1 × 3 = 3 and 2 × 3 = 6, so [[1/2]] = [[3/6]].", "Yes, they are equal."]),
    ex("Harder: order [[2/3]], [[3/4]] and [[7/12]], smallest first", ["12 is a multiple of 3 and 4, so change all three to twelfths.", "[[2/3]] = [[8/12]] and [[3/4]] = [[9/12]]. [[7/12]] stays the same.", "7, 8, 9 in order: [[7/12]], [[8/12]], [[9/12]].", "The order is [[7/12]], [[2/3]], [[3/4]]."]),
    table(["Fraction", "Tenths or hundredths", "Percentage"], [["[[1/2]]", "[[5/10]] = [[50/100]]", "50%"], ["[[1/4]]", "[[25/100]]", "25%"], ["[[1/5]]", "[[2/10]] = [[20/100]]", "20%"], ["[[3/4]]", "[[75/100]]", "75%"]], "Useful equivalents"),
    tip("Common mistakes: writing [[7/4]] as 1 [[7/4]] (an improper fraction has no whole number in front; [[7/4]] = 1 [[3/4]]), stopping before a fraction is in its simplest form ([[6/12]] is still [[3/6]] and then [[1/2]]), and comparing fractions only by their denominators."),
    text("Go further: on a number line, 2 [[1/2]] sits halfway between 2 and 3, and [[11/4]] = 2 [[3/4]] sits three quarters of the way from 2 to 3. Fractions bigger than 1 live between the whole numbers."),
  ],
  t08: [
    ex("Easier: [[3/8]] + [[2/8]]", ["The denominators are the same, so add the numerators only.", "3 + 2 = 5.", "[[3/8]] + [[2/8]] = [[5/8]]."]),
    ex("Harder: [[3/4]] + [[5/8]] + [[1/2]]", ["Change every fraction to eighths: [[3/4]] = [[6/8]], [[1/2]] = [[4/8]].", "[[6/8]] + [[5/8]] + [[4/8]] = [[15/8]].", "[[15/8]] = 1 [[7/8]]."]),
    ex("Take a fraction from 1: 1 − [[3/8]]", ["Write 1 as eighths: 1 = [[8/8]].", "[[8/8]] − [[3/8]] = [[5/8]]."]),
    tip("Common mistakes: adding the denominators as well, forgetting to change both fractions to the same denominator, and leaving an improper fraction when the question asks for a mixed number. Check at the end: can the answer be simplified?"),
    text("Go further: to find [[3/4]] × 8, multiply the top by 8 to get [[24/4]], then simplify: 24 ÷ 4 = 6. So 8 lots of three quarters make 6."),
  ],
  t09: [
    ex("Easier: write 0.3 + 0.07 as one decimal", ["0.3 is 3 tenths and 0.07 is 7 hundredths.", "Put 3 in the tenths place and 7 in the hundredths place.", "0.3 + 0.07 = 0.37."]),
    ex("Harder: order 0.4, 0.399, 0.41 and 0.04, smallest first", ["Give each number three decimal places: 0.400, 0.399, 0.410 and 0.040.", "Compare as if they were whole numbers: 40, 399, 400, 410.", "0.04 is the smallest, then 0.399, then 0.4, then 0.41."]),
    table(["Unit", "Equals"], [["1 km", "1,000 m"], ["1 m", "100 cm"], ["1 cm", "10 mm"], ["1 kg", "1,000 g"], ["1 litre", "1,000 ml"]], "Units to remember"),
    tip("Common mistakes: thinking that more digits means a bigger decimal (0.399 is less than 0.4), forgetting a zero placeholder (7 ÷ 100 = 0.07, not 0.7), and moving the digits the wrong way when multiplying or dividing by 10, 100 or 1,000. Multiplying makes a number bigger; dividing makes it smaller."),
    text("Go further: there are always more decimals between two decimals. Between 0.3 and 0.4 you can find 0.31, 0.35 and 0.399, and you could keep going for ever."),
  ],
  t10: [
    ex("Easier: write 9% as a fraction and as a decimal", ["9% means 9 out of 100.", "As a fraction: [[9/100]].", "As a decimal: 9 ÷ 100 = 0.09."]),
    ex("Harder: a game costs ฿360 and there is 15% off. What is the sale price?", ["Find 10% of 360: 360 ÷ 10 = 36.", "5% is half of 10%: 36 ÷ 2 = 18.", "15% = 36 + 18 = 54, so the discount is ฿54.", "360 − 54 = 306. The sale price is ฿306."]),
    table(["Percentage", "Same as", "How to find it"], [["50%", "[[1/2]]", "divide by 2"], ["25%", "[[1/4]]", "divide by 4"], ["20%", "[[1/5]]", "divide by 5"], ["10%", "[[1/10]]", "divide by 10"], ["75%", "[[3/4]]", "find [[1/4]], then multiply by 3"], ["1%", "[[1/100]]", "divide by 100"]], "Quick ways to find a percentage"),
    tip("Common mistakes: finding 10% by dividing by 100 (10% is one tenth, so divide by 10), forgetting to subtract the discount to get the sale price, and comparing percentages of different amounts: 50% of 10 is 5, but 25% of 100 is 25."),
    text("Go further: you can work backwards. If 10% of an amount is ฿7, then the whole amount (100%) is 10 × ฿7 = ฿70."),
  ],
  t11: [
    ex("Easier: a rectangle is 7 cm by 4 cm", ["Perimeter: 7 + 4 + 7 + 4 = 22 cm.", "Area: 7 × 4 = 28 cm²."]),
    ex("Harder: a garden is 12 m long and its area is 84 m². Find its perimeter", ["Area = length × width, so 12 × ? = 84.", "84 ÷ 12 = 7, so the width is 7 m.", "Perimeter: 12 + 7 + 12 + 7 = 38 m."]),
    table(["Shape", "Perimeter", "Area", "Units"], [["Rectangle", "2 × (length + width)", "length × width", "cm, m / cm², m²"], ["Square", "4 × side", "side × side", "cm, m / cm², m²"]], "Rectangle and square"),
    tip("Common mistakes: adding the sides when you should multiply (or the other way round), counting only two sides of a rectangle for the perimeter, forgetting the missing sides of an L-shape, and writing cm when the answer is an area (it must be cm²)."),
    text("Go further: 1 m² is a square 1 m by 1 m. Since 1 m = 100 cm, that square is 100 cm by 100 cm, so 1 m² = 100 × 100 = 10,000 cm²."),
  ],
  t12: [
    ex("Easier: two angles on a straight line, one is 100°", ["Angles on a straight line add up to 180°.", "180 − 100 = 80.", "The other angle is 80°."]),
    ex("Harder: four angles round a point are 85°, 120°, 95° and one more", ["Angles round a point add up to 360°.", "85 + 120 + 95 = 300.", "360 − 300 = 60. The missing angle is 60°."]),
    table(["Name", "Size"], [["Acute angle", "less than 90°"], ["Right angle", "exactly 90°"], ["Obtuse angle", "between 90° and 180°"], ["Straight angle", "exactly 180°"], ["Reflex angle", "between 180° and 360°"], ["Full turn", "360°"]], "Kinds of angle"),
    tip("Common mistakes: reading the wrong scale on the protractor (estimate first: is the angle acute or obtuse?), thinking a longer arm makes a bigger angle (the size is the amount of turn), and using 180° when the angles are round a point (that needs 360°)."),
    text("Go further: to find a reflex angle, measure the smaller angle and take it from 360°. If the small angle is 110°, the reflex angle is 360 − 110 = 250°. On a clock, each hour is 360 ÷ 12 = 30°, so at 3 o'clock the hands make 90°."),
  ],
  t13: [
    ex("Easier: translate (2, 3) by 4 squares right", ["Moving right adds to the x-coordinate.", "2 + 4 = 6, and the y-coordinate stays 3.", "The new point is (6, 3)."]),
    ex("Harder: reflect the triangle (1, 1), (3, 1), (2, 4) in the vertical mirror line through 5", ["Each corner is as far from the mirror on one side as its image is on the other: image x = 2 × 5 − x.", "(1, 1): 10 − 1 = 9, so (9, 1). (3, 1): 10 − 3 = 7, so (7, 1). (2, 4): 10 − 2 = 8, so (8, 4).", "The heights do not change. The image is (9, 1), (7, 1), (8, 4)."]),
    table(["Move", "What happens to the coordinates"], [["Right", "x goes up"], ["Left", "x goes down"], ["Up", "y goes up"], ["Down", "y goes down"], ["Reflect in a vertical mirror line", "y stays the same; x changes"]], "Moves on a grid"),
    tip("Common mistakes: writing the coordinates the wrong way round (x always comes first), counting from the edge of the grid instead of from the mirror line, and moving only some of the corners in a translation. Check that the image has the same size and shape."),
    text("Go further: the order of moves matters. Take (2, 2). Translate 3 right to (5, 2), then reflect in x = 4 to get (3, 2). Now reflect first in x = 4 to get (6, 2), then translate 3 right to get (9, 2). Different order, different answer."),
  ],
  t14: [
    ex("Easier: read one value from a line graph", ["Find the time on the horizontal axis, for example 3 pm.", "Go straight up to the point on the line.", "Go across to the vertical scale and read the number."]),
    ex("Harder: how long from 09:48 to 11:17?", ["Count on to the next hour: 09:48 to 10:00 is 12 minutes.", "10:00 to 11:00 is 60 minutes.", "11:00 to 11:17 is 17 minutes.", "12 + 60 + 17 = 89 minutes, which is 1 hour 29 minutes."]),
    table(["24-hour time", "12-hour time"], [["00:00", "midnight"], ["06:00", "6 am"], ["12:00", "noon"], ["13:00", "1 pm"], ["15:30", "3:30 pm"], ["18:45", "6:45 pm"]], "The 24-hour clock"),
    tip("Common mistakes: not checking the scale (each line may be 2, 5 or 10), taking one time from another as if minutes were tens (11:17 − 09:48 is not 2:−31; count on instead), and mixing up 24-hour times (14:30 is 2:30 pm, not 4:30 pm)."),
    text("Go further: a line graph lets you estimate between readings. If the temperature is 22 °C at 9 am and 32 °C at 12 noon, then at 10:30 (halfway in time) it is about halfway in value: 27 °C."),
  ],
});

// A second worked example per topic (a word problem or a check), to reach the target length.
deepen("g4-math", {
  t01: [ex("A town has 308,640 people. How many people live there, to the nearest 1,000 and to the nearest 10,000?", ["The hundreds digit of 308,640 is 6, so round up to the nearest 1,000: 309,000.", "The thousands digit is 8, so round up to the nearest 10,000: 310,000.", "To the nearest 1,000 it is 309,000, and to the nearest 10,000 it is 310,000."])],
  t02: [ex("Write 2,019 and 1,949 in Roman numerals, and say which year is earlier", ["2,019 = 2000 + 10 + 9 = MM + X + IX = MMXIX.", "1,949 = 1000 + 900 + 40 + 9 = M + CM + XL + IX = MCMXLIX.", "1,949 is smaller than 2,019, so MCMXLIX is the earlier year."])],
  t03: [ex("A school has 325,400 bottle tops. It collects 48,750 more and uses 103,900 for art. How many are left?", ["Add first: 325,400 + 48,750 = 374,150.", "Take away: 374,150 − 103,900 = 270,250.", "Estimate: 325,000 + 49,000 − 104,000 = 270,000, so 270,250 is sensible."])],
  t04: [ex("Is 57 a prime number? Is 97 a prime number?", ["57: the digits add to 12, which is a multiple of 3, so 3 divides 57. 57 = 3 × 19, so it is not prime.", "97: it is odd, the digits add to 16 (not a multiple of 3), it does not end in 0 or 5, and 7 × 13 = 91 and 7 × 14 = 98, so 7 does not divide it.", "No number to test divides 97, so 97 is prime."])],
  t05: [ex("A farm packs 24 eggs in each box. It fills 365 boxes. How many eggs is that?", ["Multiply 365 × 24.", "365 × 4 = 1,460 and 365 × 20 = 7,300.", "1,460 + 7,300 = 8,760.", "Estimate: 400 × 20 = 8,000, so 8,760 is sensible. There are 8,760 eggs."])],
  t06: [ex("A rope 2,500 cm long is cut into pieces of 8 cm. How many full pieces, and how much is left over?", ["2,500 ÷ 8: 25 ÷ 8 = 3 remainder 1, then 10 ÷ 8 = 1 remainder 2, then 20 ÷ 8 = 2 remainder 4.", "The answer is 312 remainder 4.", "There are 312 full pieces and 4 cm left over. Check: 312 × 8 = 2,496 and 2,496 + 4 = 2,500."])],
  t07: [ex("Write [[14/21]] in its simplest form", ["The biggest number that goes into both 14 and 21 is 7.", "14 ÷ 7 = 2 and 21 ÷ 7 = 3, so [[14/21]] = [[2/3]].", "Check: multiply [[2/3]] by [[7/7]] to get back [[14/21]]."])],
  t08: [ex("Mali used [[3/5]] of a ribbon and Ton used [[3/10]]. How much was used, and how much is left?", ["Change fifths to tenths: [[3/5]] = [[6/10]].", "Used: [[6/10]] + [[3/10]] = [[9/10]].", "Left: 1 − [[9/10]] = [[10/10]] − [[9/10]] = [[1/10]]."])],
  t09: [ex("Three parcels weigh 1.25 kg, 0.8 kg and 450 g. What is the total mass in kg?", ["Change 450 g to kg: 450 ÷ 1000 = 0.45 kg.", "Add: 1.25 + 0.8 + 0.45 = 2.5.", "The total is 2.5 kg, which is 2,500 g."])],
  t10: [ex("In a test, Fah got 18 out of 20. Mali got 21 out of 25. Who did better?", ["Write each score out of 100.", "Fah: 18 out of 20 → multiply by 5 → 90 out of 100 = 90%.", "Mali: 21 out of 25 → multiply by 4 → 84 out of 100 = 84%.", "Fah did better."])],
  t11: [ex("A room is 6 m by 5 m. Tiles are 1 m² and cost ฿120 each. What does it cost to tile the room?", ["Area = 6 × 5 = 30 m².", "30 tiles are needed.", "30 × ฿120 = ฿3,600."])],
  t12: [ex("The angles on a straight line are 2 equal angles and one angle of 50°. Find the equal angles", ["Angles on a straight line add up to 180°.", "180 − 50 = 130.", "130 ÷ 2 = 65.", "Each equal angle is 65°."])],
  t13: [ex("The corner (4, 7) is translated 3 squares left and 5 squares down. Where does it go, and is the move possible on a grid starting at 0?", ["Left takes away from x: 4 − 3 = 1.", "Down takes away from y: 7 − 5 = 2.", "The new corner is (1, 2). Both numbers are 0 or more, so it stays on the grid."])],
  t14: [ex("A bus leaves at 14:35 and the journey takes 1 hour 50 minutes. When does it arrive?", ["Add 1 hour: 14:35 + 1 hour = 15:35.", "Add 50 minutes: 15:35 + 25 minutes = 16:00, then 25 more minutes = 16:25.", "The bus arrives at 16:25."])],
});
