// Job B for g3-math: deeper lesson blocks (extra worked examples, common mistakes, terms/tables, "Go further").
//   node scripts/gen-rounds/g3-math-deepen.mjs   (re-running adds nothing twice)
import { deepen } from "./lib.mjs";

const ex = (title, ...steps) => ({ type: "example", title, steps });
const tip = (text) => ({ type: "tip", text });
const text = (t) => ({ type: "text", text: t });
const terms = (...p) => ({ type: "terms", terms: p.map(([term, meaning]) => ({ term, meaning })) });
const table = (header, rows, caption) => ({ type: "table", table: { header, rows, ...(caption ? { caption } : {}) } });

deepen("g3-math", {
  t01: [
    ex("Easier: write 2,000 + 300 + 40 + 5 as one number", "2 thousands, 3 hundreds, 4 tens and 5 ones.", "Put each digit in its own place: 2, 3, 4, 5.", "2,000 + 300 + 40 + 5 = 2,345."),
    ex("Harder: find 10 less than 4,000", "4,000 is 400 tens. Take away 1 ten and 399 tens are left.", "399 tens is 3,990.", "10 less than 4,000 is 3,990. The 9s fill the hundreds and tens places."),
    ex("How many hundreds are in 3,400?", "Each thousand is 10 hundreds, so 3 thousands is 30 hundreds.", "Add the 4 hundreds that are already there: 30 + 4 = 34.", "There are 34 hundreds in 3,400."),
    table(["Count in", "First six numbers"], [["6s", "6, 12, 18, 24, 30, 36"], ["7s", "7, 14, 21, 28, 35, 42"], ["9s", "9, 18, 27, 36, 45, 54"], ["25s", "25, 50, 75, 100, 125, 150"], ["1,000s", "1,000, 2,000, 3,000, 4,000, 5,000, 6,000"]], "Use these patterns to keep your counting steady."),
    tip("Common mistakes. (1) Writing 'four thousand and fifty' as 450 or 4,50. Say it place by place: 4 thousands, 0 hundreds, 5 tens, 0 ones = 4,050. (2) Forgetting that a 9 turns over: 10 more than 3,995 is 4,005, not 3,1005. Check: say the number out loud and see whether the digits still match the words."),
    text("Go further: what comes after 9,999? Add 1 and ten thousands become a new place. 10,000 is ten thousand, written with a 1 and four 0s. The new place on the left is the ten-thousands place. So 12,345 is 1 ten thousand, 2 thousands, 3 hundreds, 4 tens and 5 ones. Can you write 25,000 in words?"),
  ],
  t02: [
    ex("Easier: which is bigger, 5,208 or 5,280?", "Both have 5 thousands and 2 hundreds.", "Compare the tens: 0 tens and 8 tens. 8 is more than 0.", "5,280 is bigger, so 5,280 > 5,208."),
    ex("Harder: round 7,950 to the nearest 10, 100 and 1,000", "It is already a multiple of 10, so to the nearest 10 it stays 7,950.", "Nearest 100: look at the tens digit, 5. It is 5 or more, so round up to 8,000.", "Nearest 1,000: look at the hundreds digit, 9. Round up to 8,000.", "7,950 ≈ 7,950, 8,000 and 8,000."),
    ex("Estimate 4,876 + 2,134 by rounding to the nearest 100", "4,876 rounds to 4,900 (the tens digit 7 rounds up).", "2,134 rounds to 2,100 (the tens digit 3 rounds down).", "4,900 + 2,100 = 7,000. The exact answer, 7,010, is close, so it is sensible."),
    terms(["nearest", "Closest. Rounding to the nearest 100 means finding the closest multiple of 100."], ["≈", "Means 'is about equal to'. 4,876 ≈ 4,900."], ["halfway", "Exactly in the middle of two round numbers. 350 is halfway between 300 and 400. We round halfway numbers up."]),
    tip("Common mistakes. (1) Looking at the wrong digit. To round to the nearest 100 look at the TENS digit, not the ones digit. To round to the nearest 1,000 look at the hundreds digit. (2) Comparing numbers with different amounts of digits by their first digit only: 987 is smaller than 1,002, because 1,002 has a thousands digit. Check by writing both numbers in a place value table."),
    text("Go further: every rounded number covers a band of numbers. To the nearest 100, 300 stands for everything from 250 to 349. To the nearest 1,000, 3,000 stands for 2,500 up to 3,499. The band is 100 or 1,000 wide, and the rounded number sits in the middle."),
  ],
  t03: [
    ex("Easier: which is colder, −2 °C or −6 °C?", "Picture a thermometer. Numbers further below zero are lower.", "−6 is 6 below zero. −2 is only 2 below zero.", "−6 °C is colder."),
    ex("Harder: write 99 in Roman numerals", "Split 99 into 90 and 9.", "90 is XC (100 take away 10). 9 is IX (10 take away 1).", "Put them together: 99 = XCIX."),
    ex("At 2 °C the temperature falls by 7 degrees", "Fall 2 degrees to reach 0 °C. 5 more degrees are left to fall.", "5 degrees below zero is −5.", "The temperature is −5 °C."),
    table(["Number", "Tens in Roman numerals", "Number", "Ones in Roman numerals"], [["10", "X", "1", "I"], ["20", "XX", "2", "II"], ["30", "XXX", "3", "III"], ["40", "XL", "4", "IV"], ["50", "L", "5", "V"], ["60", "LX", "6", "VI"], ["70", "LXX", "7", "VII"], ["80", "LXXX", "8", "VIII"], ["90", "XC", "9", "IX"], ["100", "C", "", ""]], "Write the tens first, then the ones."),
    terms(["negative number", "A number less than zero, written with a minus sign, such as −5."], ["numeral", "A symbol or letter used to write a number."], ["below zero", "Colder than 0 °C, or lower than the zero mark on a number line."]),
    tip("Common mistakes. (1) Thinking −8 is bigger than −3 because 8 is bigger than 3. On a number line −8 is further left, so −8 < −3. (2) Writing 49 as IL. Split it into 40 and 9 instead: XL + IX = XLIX. Check by adding the parts: 40 + 9 = 49."),
    text("Go further: the Romans also used D for 500 and M for 1,000. So 2,000 is MM. Negative numbers appear in real life too: in a building, floor −1 is one floor below the ground floor."),
  ],
  t04: [
    ex("Easier: 1,300 + 2,400", "No exchange is needed: ones 0 + 0 = 0 and tens 0 + 0 = 0.", "Hundreds: 3 + 4 = 7. Thousands: 1 + 2 = 3.", "1,300 + 2,400 = 3,700."),
    ex("Harder: 9,075 − 4,386", "Ones: 5 is less than 6. Exchange 1 ten for 10 ones: 15 − 6 = 9.", "Tens: only 6 tens are left, which is less than 8, and there are 0 hundreds. Exchange 1 thousand for 10 hundreds, then 1 hundred for 10 tens: 16 − 8 = 8.", "Hundreds: 9 − 3 = 6. Thousands: 8 − 4 = 4.", "9,075 − 4,386 = 4,689. Check: 4,689 + 4,386 = 9,075."),
    ex("Ton has ฿5,000. He buys a bike for ฿2,350 and a lamp for ฿1,275. How much is left?", "Add the two prices: 2,350 + 1,275 = 3,625.", "Subtract from his money: 5,000 − 3,625 = 1,375.", "Ton has ฿1,375 left."),
    tip("Common mistakes. (1) Taking the smaller digit from the bigger one in every column, like 5 − 8 = 3, instead of exchanging. If the top digit is smaller, exchange first. (2) Forgetting the carried digit. (3) Not checking. Always check subtraction with addition (add the answer to the number you took away) and addition with subtraction."),
    text("Go further: use a rounding trick for numbers that are just under a round number. 3,998 + 2,467: add 4,000 instead, then take 2 away. 4,000 + 2,467 = 6,467, and 6,467 − 2 = 6,465. Which other sums could you do this way?"),
  ],
  t05: [
    ex("Easier: find 6 × 7 using the 5 times table", "5 × 7 = 35.", "6 × 7 is one more group of 7.", "35 + 7 = 42, so 6 × 7 = 42."),
    ex("Harder: find 12 × 12", "Split 12 into 10 + 2.", "12 × 10 = 120 and 12 × 2 = 24.", "120 + 24 = 144, so 12 × 12 = 144."),
    ex("Is 7 a factor of 56?", "A factor divides a number with nothing left over.", "7 × 8 = 56, so 56 ÷ 7 = 8 exactly.", "Yes, 7 is a factor of 56. So is 8."),
    terms(["multiple", "A number in a times table. 24 is a multiple of 6 because 6 × 4 = 24."], ["square number", "A number made by multiplying a number by itself: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144."], ["divisible", "Can be divided exactly, with no remainder. 56 is divisible by 7."]),
    tip("Common mistakes. (1) 7 × 8 = 54 or 63. Remember the pattern 5, 6, 7, 8: 56 = 7 × 8. (2) Mixing up factor and multiple. Factors are small and go INTO a number (3 is a factor of 12). Multiples are the numbers you get by multiplying (24 is a multiple of 12). Check a fact by working it out a second way, such as 7 × 8 = (7 × 4) × 2 = 28 × 2 = 56."),
    text("Go further: a square number can be drawn as a square of dots. 7 × 7 = 49 is a 7 by 7 square. Square numbers have an odd number of factors, because one factor pair is the same number twice: the factors of 36 are 1, 2, 3, 4, 6, 9, 12, 18 and 36."),
  ],
  t06: [
    ex("Easier: 30 × 4", "3 × 4 = 12.", "30 is 10 times bigger than 3, so the answer is 10 times bigger.", "30 × 4 = 120."),
    ex("Harder: short multiplication 638 × 7", "Ones: 8 × 7 = 56. Write 6 and carry 5.", "Tens: 3 × 7 = 21, plus the carried 5 = 26. Write 6 and carry 2.", "Hundreds: 6 × 7 = 42, plus the carried 2 = 44.", "638 × 7 = 4,466. Estimate: 600 × 7 = 4,200, so the answer is sensible."),
    ex("A shop packs 6 boxes with 125 pens in each box and also has 40 loose pens. How many pens is that in all?", "Multiply for the boxes: 125 × 6 = 750.", "Add the loose pens: 750 + 40 = 790.", "The shop has 790 pens."),
    terms(["partition", "Split a number into parts, such as 46 = 40 + 6, to multiply each part."], ["times as many", "Means multiply. 5 times as many as 12 is 5 × 12."], ["estimate", "A quick, close answer found by rounding first."]),
    tip("Common mistakes. (1) Adding the carry before multiplying. Multiply first, then add the carried digit. (2) Forgetting a zero when the number has a 0 in it: 409 × 7: 0 × 7 = 0 but the carried 6 still goes in the tens place, giving 2,863. Check by estimating: 400 × 7 = 2,800."),
    text("Go further: you can multiply in any order, so 4 × 17 × 5 is easier as 17 × (4 × 5) = 17 × 20 = 340. Look for two numbers that make 10, 20 or 100 first."),
  ],
  t07: [
    ex("Easier: 240 ÷ 6", "24 ÷ 6 = 4.", "240 is 10 times bigger than 24, so the answer is 10 times bigger.", "240 ÷ 6 = 40."),
    ex("Harder: short division 852 ÷ 6", "8 hundreds ÷ 6 = 1 remainder 2. Write 1 and carry 2 to make 25 tens.", "25 tens ÷ 6 = 4 remainder 1. Write 4 and carry 1 to make 12 ones.", "12 ones ÷ 6 = 2.", "852 ÷ 6 = 142. Check: 142 × 6 = 852."),
    ex("A rope is 95 cm. It is cut into pieces of 8 cm. How many full pieces, and how much is left?", "95 ÷ 8: 8 × 11 = 88, and 8 × 12 = 96 is too big.", "There are 11 full pieces. 95 − 88 = 7.", "11 pieces, with 7 cm left over."),
    terms(["divisible", "Can be divided with no remainder. 84 is divisible by 4."], ["share", "Divide into equal groups to find how many are in each group."], ["group", "Divide to find how many equal groups can be made."]),
    tip("Common mistakes. (1) Dividing the wrong way round: 6 ÷ 24 is not 24 ÷ 6. The biggest number goes first. (2) Ignoring the remainder or making it bigger than the divisor. The remainder must always be smaller than the number you divide by. (3) Giving the wrong answer to a story: 30 children in cars of 4 need 8 cars, not 7."),
    text("Go further: some numbers divide exactly by 3 if their digits add up to a multiple of 3. For 84: 8 + 4 = 12, and 12 is a multiple of 3, so 84 ÷ 3 has no remainder. Try it on 135 and 247. What do you find?"),
  ],
  t08: [
    ex("Easier: find the missing numerator in 1/2 = ?/8", "Look at the denominators: 2 becomes 8 when multiplied by 4.", "Multiply the numerator by 4 too: 1 × 4 = 4.", "[[1/2]] = [[4/8]]."),
    ex("Harder: find [[5/6]] of ฿144", "Divide by the denominator: 144 ÷ 6 = 24. That is one sixth.", "Multiply by the numerator: 24 × 5 = 120.", "[[5/6]] of ฿144 is ฿120."),
    ex("Mali ate [[2/8]] of a cake and Ton ate [[3/8]]. What fraction is left?", "Add what was eaten: [[2/8]] + [[3/8]] = [[5/8]].", "The whole cake is [[8/8]].", "[[8/8]] − [[5/8]] = [[3/8]] of the cake is left."),
    terms(["simplest form", "A fraction with the smallest possible numerator and denominator. [[2/4]] in simplest form is [[1/2]]."], ["whole", "All of something. A whole is [[8/8]] or [[4/4]] or any fraction where the top equals the bottom."], ["fraction of an amount", "Share the amount into equal parts, then take some of the parts."]),
    tip("Common mistakes. (1) Changing only the denominator, or adding the same number to the top and bottom: [[1/2]] ≠ [[3/4]]. Multiply or divide BOTH by the same number. (2) Adding denominators: [[1/5]] + [[2/5]] = [[3/5]], not [[3/10]]. (3) Forgetting the last step in 'fraction left' questions. Check by adding the part you found and the part left: they must make the whole amount."),
    text("Go further: to simplify a fraction, divide the top and bottom by a number that goes into both. [[18/24]]: both can be divided by 6, giving [[3/4]]. When you cannot divide any more, the fraction is in its simplest form."),
  ],
  t09: [
    ex("Easier: write [[3/10]] as a decimal", "1 tenth is 0.1.", "3 tenths is 0.3.", "[[3/10]] = 0.3."),
    ex("Harder: what is 0.7 + 0.5?", "7 tenths + 5 tenths = 12 tenths.", "10 tenths make 1 whole, so 12 tenths is 1 whole and 2 tenths.", "0.7 + 0.5 = 1.2."),
    ex("Which is bigger, 0.45 or 0.5?", "Write 0.5 as 0.50 so both have 2 decimal places.", "Compare 45 hundredths and 50 hundredths.", "50 is more than 45, so 0.5 > 0.45."),
    terms(["equivalent decimals", "Decimals with the same value, such as 0.5 and 0.50."], ["decimal place", "The place after the decimal point: tenths, then hundredths."], ["whole number", "A number with no decimal part, such as 4."]),
    tip("Common mistakes. (1) Thinking 0.35 is bigger than 0.4 because 35 is bigger than 4. Compare the tenths first: 3 tenths < 4 tenths. (2) Writing 5 hundredths as 0.5. 5 tenths is 0.5 but 5 hundredths is 0.05. Check by saying the number aloud: 0.05 is 'five hundredths', 0.5 is 'five tenths'."),
    text("Go further: money works like decimals. ฿2.50 is 2 baht and 50 satang, and 50 satang is [[1/2]] of a baht, just as 0.50 = 0.5 = [[1/2]]. What fraction of a baht is 25 satang? What is it as a decimal?"),
  ],
  t10: [
    ex("Easier: how many centimetres are in 4 m?", "1 m = 100 cm.", "To go to a smaller unit, multiply: 4 × 100 = 400.", "4 m = 400 cm."),
    ex("Harder: a film starts at 19:45 and lasts 1 hour 50 minutes. When does it end?", "Add 1 hour: 20:45.", "Add 50 minutes: 20:45 + 15 minutes = 21:00, then 35 more minutes = 21:35.", "The film ends at 21:35, which is 9:35 pm."),
    ex("Nok has ฿20.50. She buys a pencil for ฿7.75. How much is left?", "Work in baht and satang: ฿20.50 − ฿7.75.", "Count up from 7.75 to 8.00 = 0.25, then to 20.00 = 12.00, then to 20.50 = 0.50.", "0.25 + 12.00 + 0.50 = ฿12.75 left."),
    terms(["convert", "Change a measurement from one unit into another, such as km into m."], ["24-hour clock", "A clock that counts the hours from 00:00 to 23:59. It does not need am or pm."], ["satang", "The small coin of Thailand. 100 satang = 1 baht."]),
    tip("Common mistakes. (1) Multiplying when you should divide. Changing to a SMALLER unit gives a BIGGER number (3 km = 3,000 m). Changing to a bigger unit gives a smaller number (2,000 m = 2 km). (2) Writing 2 hours 30 minutes as 2.30 hours. (3) Mixing up pm times: 4 pm is 16:00, not 14:00. Check with a sensible size: a metre is longer than a centimetre, so there are more centimetres."),
    text("Go further: a leap year has 366 days instead of 365. Months have 28 to 31 days. A week has 7 days, so 52 weeks is 364 days, which is 1 day short of a year. That is why the same date moves one weekday later each year."),
  ],
  t11: [
    ex("Easier: perimeter of a square with sides 6 cm", "A square has 4 equal sides.", "6 + 6 + 6 + 6 = 24, or 4 × 6 = 24.", "The perimeter is 24 cm."),
    ex("Harder: a rectangle has a perimeter of 30 cm and is 9 cm long. How wide is it, and what is its area in squares?", "Half the perimeter is 15 cm, which is length + width.", "Width = 15 − 9 = 6 cm.", "Area: 9 squares in each row and 6 rows, 9 × 6 = 54 squares of 1 cm². The area is 54 cm²."),
    ex("Which rectangle needs less fence: 10 m by 2 m, or 6 m by 5 m?", "Perimeter of the first: 10 + 2 + 10 + 2 = 24 m.", "Perimeter of the second: 6 + 5 + 6 + 5 = 22 m.", "The 6 m by 5 m garden needs less fence, 22 m."),
    table(["Rectangle of 12 tiles", "Perimeter"], [["1 by 12", "26"], ["2 by 6", "16"], ["3 by 4", "14"]], "The same area can have different perimeters. The squarer shape has the shortest perimeter."),
    tip("Common mistakes. (1) Adding only two sides. A rectangle has FOUR sides: l + w + l + w. (2) Mixing up perimeter and area: perimeter is a length in cm or m; area counts squares, in cm². (3) Missing a side of an L shape. Mark each side with a dot as you add it. Check an L shape by seeing whether its perimeter matches the box that fits around it."),
    text("Go further: the perimeter of an L shape is the same as the perimeter of the rectangle that fits around it, as long as the missing piece is a corner. The sides that go across add up to the width of the big rectangle, and the sides that go up and down add up to its height, so the total is 2 × (width + height)."),
  ],
  t12: [
    ex("Easier: what kind of angle is a quarter turn?", "A quarter of a full turn is the corner of a square.", "That is a right angle.", "A quarter turn is a right angle."),
    ex("Harder: name the shape with 4 equal sides and no right angles", "4 equal sides means it is a square or a rhombus.", "A square has 4 right angles, but this shape has none.", "The shape is a rhombus."),
    ex("How many lines of symmetry does an equilateral triangle have?", "Draw a line from each corner to the middle of the opposite side.", "There are 3 corners, so 3 lines. Each one folds the triangle into two matching halves.", "An equilateral triangle has 3 lines of symmetry."),
    terms(["right angle", "A quarter turn, like the corner of a square. It is the angle we compare other angles with."], ["straight angle", "Half a turn. The two lines make one straight line."], ["quadrilateral", "A shape with 4 straight sides."], ["vertex", "A corner of a shape. The plural is vertices."]),
    tip("Common mistakes. (1) Saying a rectangle has 4 lines of symmetry. A rectangle has only 2 (the two lines through the middle of opposite sides), because the diagonals do not fold it onto itself. (2) Judging an angle by how long its lines are. Angle size is the amount of turn, not the length of the lines. (3) Thinking a square is not a rectangle: a square has 4 right angles and opposite sides equal, so it is a special rectangle."),
    text("Go further: a regular shape has all sides equal and all angles equal. A regular triangle is equilateral and a regular quadrilateral is a square. A regular shape with n sides has n lines of symmetry. How many lines of symmetry does a regular hexagon (6 sides) have?"),
  ],
  t13: [
    ex("Easier: plot the point (2, 0)", "Start at the origin (0, 0).", "Go 2 squares across. Go 0 squares up.", "The point sits on the x-axis, 2 squares from the origin."),
    ex("Harder: translate the triangle with corners (1, 1), (3, 1) and (2, 3) by 4 right and 2 up", "Add 4 to every first number and 2 to every second number.", "(1, 1) → (5, 3). (3, 1) → (7, 3). (2, 3) → (6, 5).", "The new corners are (5, 3), (7, 3) and (6, 5)."),
    ex("A robot goes from (2, 5) to (6, 2). Describe the move", "First number: 2 → 6 is 4 to the right.", "Second number: 5 → 2 is 3 down.", "The move is 4 right and 3 down."),
    tip("Common mistakes. (1) Swapping the numbers: (3, 5) is not (5, 3). Say 'along the corridor, then up the stairs'. (2) Counting the starting square as 1. Count the jumps between lines, not the lines. (3) Changing the wrong number in a translation. Moving left or right changes the first number; moving up or down changes the second number. Check by plotting both the start and the finish."),
    text("Go further: all points on the x-axis have a second number of 0, like (4, 0). All points on the y-axis have a first number of 0, like (0, 4). The origin is (0, 0). A translation moves every point of a shape in the same way, so the shape keeps its size and its direction."),
  ],
  t14: [
    ex("Easier: read a bar", "Look at the scale. Each line is worth 5.", "The bar reaches the 4th line, so 4 × 5 = 20.", "The bar shows 20."),
    ex("Harder: use a table of votes: cats 18, dogs 26, fish 9, birds 12", "Total: 18 + 26 + 9 + 12 = 65.", "How many more chose dogs than fish: 26 − 9 = 17.", "A scale that goes up in 5s from 0 to 30 fits all four bars."),
    ex("A time graph shows a plant's height: Day 1 3 cm, Day 2 5 cm, Day 3 5 cm, Day 4 9 cm", "Day 2 to Day 3: the height did not change, so that part of the line is flat.", "Day 3 to Day 4: the plant grew 9 − 5 = 4 cm. That is the steepest part.", "The plant grew fastest between Day 3 and Day 4."),
    terms(["title", "Tells you what the chart is about."], ["label", "A word or number on an axis that says what it shows."], ["difference", "How much bigger one number is than another: subtract."], ["total", "All the numbers added together."]),
    tip("Common mistakes. (1) Reading each line as 1 when the scale counts in 5s or 10s. Always check the scale first. (2) A bar that ends between two lines: find the middle of the step. Halfway between 20 and 30 is 25. (3) Mixing up the total and the difference. Total means add, difference means subtract. Check your reading by looking at the chart again after you answer."),
    text("Go further: choose a bar chart when you compare groups, such as favourite fruits. Choose a time graph when you want to see how something changes, such as temperature during a day. A steep line means a fast change, and a flat line means no change."),
  ],
});
