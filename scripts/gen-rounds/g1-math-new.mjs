// New G1 maths topics t15-t21 (curriculum gap closing): lessons, practice, check, story, map.
//   node scripts/gen-rounds/g1-math-new.mjs        then        node scripts/gen-rounds/g1-math-new-rounds.mjs
import { rng, n, ch3, ch4, word, num, choice, tenAndOnes, tenFrame, pairsFig, iterFig, barsFig, blocksFig, blocksAlt, cellsFig, cornersOf, svg, poly } from "./g1-math-new-lib.mjs";
import { addUnit, addMap } from "./lib.mjs";

const r = rng(2026);
const T = (text) => ({ type: "text", text });
const E = (title, steps) => ({ type: "example", title, steps });
const TIP = (text) => ({ type: "tip", text });
const TH = (text) => ({ type: "think", text });
const TERMS = (...p) => ({ type: "terms", terms: p.map(([term, meaning]) => ({ term, meaning })) });
const TAB = (header, rows, caption) => ({ type: "table", table: { header, rows, ...(caption ? { caption } : {}) } });
const FIG = (svgText, alt) => ({ type: "figure", svg: svgText, alt });
const L = (who, text, mood) => ({ who, text, ...(mood ? { mood } : {}) });
const fig = (svgText, alt) => ({ figure: svgText, figureAlt: alt });

// ============================================================ t15 Counting to 120 and teen numbers
const t15 = {
  title: "Counting to 120 and teen numbers",
  goals: ["Count on and back to 120 from any number", "Read and write numbers to 120", "See the numbers 11 to 19 as 1 ten and some ones", "Find 10 more and 10 less in your head"],
  standard: "NC Y1 Maths: count to and across 100, forwards and backwards, from any number; CCSS 1.NBT.1 count to 120, 1.NBT.2 teen numbers as a ten and some ones, 1.NBT.5 mentally find 10 more or 10 less",
  lesson: [
    T("You can count past 100. After 99 comes 100. Then the numbers keep going: 101, 102, 103, and on to 120. Look for the pattern. 101 is 100 and 1 more. 110 is 100 and 10 more. 120 is 100 and 20 more."),
    TAB(["100", "101", "102", "103", "104", "105", "106", "107", "108", "109"], [["110", "111", "112", "113", "114", "115", "116", "117", "118", "119"]], "Each step right is 1 more. The second row starts at 110, which is 10 more than 100. After 119 comes 120."),
    E("Count on from 97", ["Say the numbers: 97, 98, 99.", "Next is 100. It is one hundred.", "Then 101, 102.", "97, 98, 99, 100, 101, 102. Go further: keep going to 120 the same way."]),
    TERMS(["teen number", "Any number from 11 to 19."], ["ten", "A group of 10 ones."], ["ones", "The single things left over after the tens."], ["10 more", "Add one more ten. 10 more than 20 is 30."], ["10 less", "Take away one ten. 10 less than 20 is 10."]),
    T("The numbers 11 to 19 are teen numbers. Each one is 1 ten and some ones. 13 is 1 ten and 3 ones. So 13 = 10 + 3. The 1 in the tens place means one ten."),
    FIG(tenAndOnes(3), "One bar of 10 blue squares and 3 orange squares. This shows 13: 1 ten and 3 ones."),
    E("Write 16 as a ten and ones", ["Start with 1 ten. That is 10.", "Count the ones left: 6.", "16 = 10 + 6.", "16 is 1 ten and 6 ones."]),
    T("Finding 10 more or 10 less is easy. Only the tens digit changes. The ones digit stays the same. 10 more means the tens go up by 1. 10 less means the tens go down by 1."),
    E("Easier: 10 more than 35", ["35 is 3 tens and 5 ones.", "10 more is 1 more ten: 4 tens.", "The ones stay 5.", "10 more than 35 is 45."]),
    E("Harder: cross 100", ["10 more than 96: 9 tens and 1 more ten is 10 tens, which is 100.", "Keep the 6 ones: 106.", "10 less than 104: 104 is 100 and 4.", "Take one ten from the 100: 94. So 10 less than 104 is 94."]),
    TIP("Common mistake: writing 10 and 2 as 102. 10 + 2 = 12. In 12 the 1 means one ten and the 2 means two ones. Check by counting on: 10, 11, 12."),
    TH("What is 10 more than 110? What is 10 less than 110? How did you find them?"),
  ],
  practice: [
    n("Count on: 98, 99, 100, ___", "100+1", "What number comes after 100?", ["99, 100 and then one more.", "The next number is 101."]),
    n("What number comes after 109?", "109+1", "Count on one more.", ["After 109 comes 110.", "The answer is 110."]),
    n("14 is 1 ten and ___ ones.", "14-10", "Take the ten away from 14.", ["14 = 10 + 4.", "So 14 is 1 ten and 4 ones."]),
    n("10 + 7 = ___", "10+7", "10 and 7 ones make a teen number.", ["10 + 7 = 17.", "The answer is 17."]),
    n("What is 10 more than 63?", "63+10", "Add 1 to the tens digit.", ["63 is 6 tens and 3 ones.", "7 tens and 3 ones is 73."]),
    n("What is 10 less than 58?", "58-10", "Take 1 from the tens digit.", ["58 is 5 tens and 8 ones.", "4 tens and 8 ones is 48."]),
    ch4(r, "Which number is 1 ten and 8 ones?", "18", ["81", "108", "80"], "Write the ten first, then the ones.", ["1 ten is 10. 8 ones is 8.", "10 + 8 = 18."]),
    word("What do we call the numbers 11 to 19?", ["teen numbers", "teen number", "teens", "teen"], "They all end in -teen (except 11 and 12).", ["Numbers from 11 to 19 are teen numbers.", "The answer is teen numbers."]),
  ],
  check: [
    n("Count on: 116, 117, ___, 119", "117+1", "Say the numbers in order.", ["After 117 comes 118.", "The answer is 118."]),
    n("What is 10 less than 115?", "115-10", "Take one ten away.", ["115 is 100 and 15.", "10 less is 105."]),
  ],
  quest: "Help Beep Count the Marbles to 120",
  story: {
    hook: [L("Beep", "Beep! I counted 99 marbles. Then I got stuck!"), L("Krit", "What comes after 99?", "curious"), L("Fah", "Let's count the whole jar. It has 120!", "excited")],
    ending: [L("Fah", "100, 101, 102 ... all the way to 120!", "excited"), L("Beep", "Beep! The jar is counted!", "hype"), L("teacher", "You counted on from where Beep stopped. Smart strategy!", "excited")],
  },
  facts: ["The words eleven and twelve come from very old English words that mean 'one left' and 'two left' after counting ten.", "A century is 100 years, so after 100 years we can keep counting: 101, 102, and on."],
};

// ============================================================ t16 Make ten and add three numbers
const t16 = {
  title: "Make ten and add three numbers",
  goals: ["Know the pairs that make 10", "Add by making ten first, like 8 + 5 = 8 + 2 + 3", "Take away through ten, like 15 − 7", "Add three 1-digit numbers by finding a pair that makes 10"],
  standard: "CCSS 1.OA.6 add and subtract within 20 by making a ten; 1.OA.2 add three whole numbers; NC Y2 Maths: add three one-digit numbers",
  lesson: [
    T("Ten is a friendly number. Two numbers that make 10 are partners. 6 and 4 are partners. 7 and 3 are partners. Learn them well. They help with bigger sums."),
    TAB(["Number", "1", "2", "3", "4", "5", "6", "7", "8", "9"], [["Partner", "9", "8", "7", "6", "5", "4", "3", "2", "1"]], "Each number and its partner add up to 10."),
    FIG(tenFrame(8, 2), "A ten frame with 8 blue counters and 2 orange counters. It is full: 8 + 2 = 10."),
    T("Make ten first. Fill the ten frame, then add what is left. To add 8 + 5, take 2 from the 5 to fill the frame. Then you have 10 and 3 more."),
    E("Easy: 9 + 3", ["9 needs 1 more to make 10.", "Split 3 into 1 and 2.", "9 + 1 = 10.", "10 + 2 = 12. So 9 + 3 = 12."]),
    E("Harder: 8 + 5", ["8 needs 2 to make 10.", "Split 5 into 2 and 3.", "8 + 2 = 10.", "10 + 3 = 13. So 8 + 5 = 13."]),
    E("Take away through ten: 15 − 7", ["Take away 5 first to reach 10: 15 − 5 = 10.", "7 is 5 and 2. You still need to take away 2.", "10 − 2 = 8.", "So 15 − 7 = 8."]),
    E("Three numbers: 3 + 8 + 7", ["Look for two numbers that make 10.", "3 and 7 are partners: 3 + 7 = 10.", "Now add the last number: 10 + 8 = 18.", "So 3 + 8 + 7 = 18. Adding in any order gives the same answer."]),
    TIP("Common mistake: adding too much. For 8 + 5, you use 2 of the 5 to reach 10. Only 3 are left, not 5. Check: 2 + 3 = 5."),
    TERMS(["partner", "A number that adds to another to make 10."], ["make ten", "Fill up to 10 first, then add the rest."], ["split", "Break a number into two smaller numbers."], ["ten frame", "A box of 10 spaces in 2 rows of 5."]),
    TH("How could you add 9 + 6 quickly? Hint: 9 is very close to 10."),
  ],
  practice: [
    n("Make ten: 2 + ___ = 10", "10-2", "What do you add to 2 to reach 10?", ["2 and 8 are partners.", "2 + 8 = 10. The answer is 8."]),
    n("___ + 7 = 10", "10-7", "Think of the partner of 7.", ["7 and 3 are partners.", "3 + 7 = 10. The answer is 3."]),
    n("9 + 4 = ___", "9+4", "Make ten with 9 first. Take 1 from the 4.", ["9 + 1 = 10.", "4 is 1 and 3. 10 + 3 = 13."]),
    n("8 + 5 = ___", "8+5", "How many does 8 need to make 10?", ["8 + 2 = 10. Split 5 into 2 and 3.", "10 + 3 = 13."], fig(tenFrame(8, 2), "A ten frame with 8 blue counters and 2 orange counters.")),
    ch4(r, "How can you split 5 to help with 7 + 5?", "3 and 2", ["4 and 1", "5 and 0", "1 and 4"], "7 needs how many to make 10?", ["7 needs 3 to make 10.", "Split 5 into 3 and 2. Then 7 + 3 + 2 = 12."]),
    n("16 − 8 = ___", "16-8", "Take away 6 to reach 10 first.", ["16 − 6 = 10.", "8 is 6 and 2. 10 − 2 = 8."]),
    n("4 + 6 + 5 = ___", "4+6+5", "Find the pair that makes 10.", ["4 + 6 = 10.", "10 + 5 = 15."]),
    word("To add 9 + 4, first make a ___.", ["ten", "10"], "9 is close to a special number.", ["9 needs 1 more to reach 10.", "We make a ten."]),
  ],
  check: [
    n("7 + 6 = ___", "7+6", "Make ten with 7 first.", ["7 + 3 = 10. 6 is 3 and 3.", "10 + 3 = 13."]),
    n("4 + 7 + 6 = ___", "4+7+6", "Which two numbers are partners?", ["4 + 6 = 10.", "10 + 7 = 17."]),
  ],
  quest: "Beep's Ten-Frame Cookie Tray",
  story: {
    hook: [L("narrator", "A cookie tray holds exactly 10 cookies."), L("Fah", "There are 8 cookies on the tray.", "curious"), L("Krit", "And 5 more are cooling. How many in all?", "curious")],
    ending: [L("Fah", "Fill the tray first: 8 + 2 = 10.", "excited"), L("Krit", "Then 3 cookies are left. 10 + 3!", "hype"), L("teacher", "You made a ten first. That makes big sums easy!", "excited")],
  },
  facts: ["Most people have 10 fingers, which is probably why we count in tens.", "Without using 0, there are exactly 5 ways to make 10 from two whole numbers: 1 + 9, 2 + 8, 3 + 7, 4 + 6 and 5 + 5."],
};

// ============================================================ t17 The equals sign and the unknown
const balanceFig = svg(
  190,
  80,
  `<polygon points="95,46 82,72 108,72" fill="#888"/><line x1="25" y1="40" x2="165" y2="40" stroke="#444" stroke-width="4"/><rect x="25" y="14" width="56" height="22" rx="4" fill="#8ecae6" stroke="#333"/><text x="53" y="30" font-size="13" text-anchor="middle" fill="#222">5 + 2</text><rect x="109" y="14" width="56" height="22" rx="4" fill="#f7c59f" stroke="#333"/><text x="137" y="30" font-size="13" text-anchor="middle" fill="#222">7</text>`,
);
const t17 = {
  title: "The equals sign and the missing number",
  goals: ["Know that = means 'is the same as'", "Say if an equation is true or false", "Find the missing number in any place", "Solve add-to, take-from and compare story problems"],
  standard: "CCSS 1.OA.7 the meaning of the equal sign; 1.OA.8 find the unknown in an equation; 1.OA.1 word problems with the unknown in any position; NC Y2 Maths: missing number problems",
  lesson: [
    T("The equals sign = means 'is the same as'. Think of a balance. Both sides must weigh the same. If the two sides are the same, the equation is true. If not, it is false."),
    FIG(balanceFig, "A balance with 5 + 2 on the left and 7 on the right. Both sides are equal."),
    E("True or false? 6 + 2 = 8", ["Work out the left side: 6 + 2 = 8.", "The right side is 8.", "8 and 8 are the same.", "The equation is true."]),
    E("True or false? 9 = 3 + 5", ["Left side: 9.", "Right side: 3 + 5 = 8.", "9 and 8 are not the same.", "The equation is false."]),
    E("True or false? 7 + 3 = 4 + 6", ["Left side: 7 + 3 = 10.", "Right side: 4 + 6 = 10.", "Both sides are 10.", "The equation is true. A sum can be on both sides."]),
    T("An equation can have a missing number. The missing number can be in any place. 8 + ___ = 12. ___ + 5 = 11. 14 − ___ = 6. ___ − 3 = 9. Use a fact family to find it."),
    E("Find the missing numbers", ["8 + ___ = 12. Take 8 from 12: 12 − 8 = 4.", "___ + 5 = 11. Take 5 from 11: 11 − 5 = 6.", "14 − ___ = 6. 14 − 6 = 8, so the missing number is 8.", "___ − 3 = 9. Put the 3 back: 9 + 3 = 12."]),
    T("Story problems hide an equation. Mali has some stickers. She gets 5 more. Now she has 12. We do not know the start. ___ + 5 = 12. So 12 − 5 = 7. She had 7."),
    E("Compare: how many more?", ["Ton has 9 marbles. Fah has 6.", "How many more has Ton?", "6 + ___ = 9.", "9 − 6 = 3. Ton has 3 more."]),
    TIP("Common mistake: thinking = means 'the answer comes next'. 7 = 3 + 4 is true too. Always work out both sides, then compare them."),
    TERMS(["equation", "A number sentence with an equals sign."], ["equals ( = )", "Is the same as."], ["true", "Both sides have the same value."], ["false", "The two sides are not the same."], ["missing number", "The number we must find."]),
    TH("Can you make a true equation with 12 on the left and a sum on the right?"),
  ],
  practice: [
    word("True or false? 4 + 3 = 7", ["true"], "Work out the left side.", ["4 + 3 = 7.", "7 = 7, so it is true."]),
    word("True or false? 8 = 5 + 2", ["false"], "Work out 5 + 2.", ["5 + 2 = 7.", "8 is not 7, so it is false."]),
    n("___ + 4 = 9", "9-4", "What goes with 4 to make 9?", ["9 − 4 = 5.", "The missing number is 5."]),
    n("12 − ___ = 5", "12-5", "Take 5 from 12 to find the part.", ["12 − 5 = 7.", "The missing number is 7."]),
    n("11 = ___ + 6", "11-6", "The missing number is on the right.", ["11 − 6 = 5.", "5 + 6 = 11."]),
    ch4(r, "Which number makes 7 + 2 = ___ + 4 true?", "5", ["9", "3", "2"], "Work out the left side. Then find what goes with 4.", ["7 + 2 = 9.", "5 + 4 = 9, so the number is 5."]),
    n("Mali has some stickers. Ton gives her 4 more. Now she has 11. How many did she have at first?", "11-4", "Write ___ + 4 = 11.", ["___ + 4 = 11.", "11 − 4 = 7. She had 7."]),
    n("Fah has 14 pens. Krit has 9 pens. How many more pens has Fah?", "14-9", "How many must Krit add to have 14?", ["9 + ___ = 14.", "14 − 9 = 5. Fah has 5 more."]),
  ],
  check: [
    n("___ − 4 = 8", "8+4", "What number, minus 4, leaves 8?", ["Put the 4 back: 8 + 4 = 12.", "12 − 4 = 8. The missing number is 12."]),
    ch4(r, "Which equation is true?", "6 + 4 = 5 + 5", ["6 + 4 = 5 + 6", "9 = 4 + 4", "3 + 3 = 7"], "Work out both sides of each one.", ["6 + 4 = 10 and 5 + 5 = 10.", "Both sides are the same, so it is true."]),
  ],
  quest: "Fix Beep's Wobbly Balance",
  story: {
    hook: [L("narrator", "Beep's balance scale wobbles."), L("Beep", "Left side: 6 + 4. Right side: 3 + ___.", "curious"), L("Fah", "What number makes it balance?", "curious")],
    ending: [L("Krit", "6 + 4 is 10. So 3 + 7 is 10!", "excited"), L("Beep", "Beep! It balances!", "hype"), L("teacher", "You worked out both sides first. Good checking!", "excited")],
  },
  facts: ["The equals sign was first used by Robert Recorde in 1557. He said no two things can be more equal than two straight lines of the same length."],
};

// ============================================================ t18 Odd, even, counting in 3s and fast facts
const t18 = {
  title: "Odd, even, counting in 3s and fast facts",
  goals: ["Tell odd and even numbers apart by pairing and by the last digit", "Count forwards and back in 3s to 36", "Recall the 2, 5 and 10 times tables quickly, and the division facts", "Use doubles and halves to link facts"],
  standard: "NC Y2 Maths: count in steps of 2, 3 and 5; recall and use multiplication and division facts for the 2, 5 and 10 tables, including recognising odd and even numbers",
  lesson: [
    T("Even numbers make pairs with none left over. Odd numbers always have one left over. Look at the last digit. Even numbers end in 0, 2, 4, 6 or 8. Odd numbers end in 1, 3, 5, 7 or 9."),
    FIG(pairsFig(7), "Seven dots in three pairs. The seventh dot, in red, is left alone. So 7 is odd."),
    E("Odd or even?", ["38 ends in 8. It is even.", "57 ends in 7. It is odd.", "120 ends in 0. It is even.", "Only the last digit matters."]),
    T("Now count in 3s. Each jump is 3 more. You can count back too: 36, 33, 30. Counting in 3s is the start of the 3 times table."),
    TAB(["Jump", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"], [["Count in 3s", "3", "6", "9", "12", "15", "18", "21", "24", "27", "30", "33", "36"]], "The numbers in a row go up by 3 each time."),
    E("Count in 3s from 12", ["Start at 12.", "Add 3 each time: 15, 18, 21.", "Count back from 21: 18, 15, 12.", "Going back takes away 3 each jump."]),
    T("Learn the 2, 5 and 10 tables so well that the answers just pop up. Tricks help. For 2s, double the number. For 10s, put a 0 after the number. For 5s, find the 10s and take half."),
    E("Use the tricks", ["7 × 10: put a 0 after the 7. 70.", "6 × 5: 6 × 10 = 60, and half of 60 is 30.", "8 × 2: double 8 is 16.", "So 7 × 10 = 70, 6 × 5 = 30, 8 × 2 = 16."]),
    E("One fact gives four", ["5 × 7 = 35 and 7 × 5 = 35.", "35 ÷ 5 = 7: how many 5s in 35? 7.", "35 ÷ 7 = 5.", "Four facts from one."]),
    TIP("Common mistake: looking at the first digit. 32 is even because its last digit is 2. It does not matter that 3 is odd. Always look at the last digit."),
    TERMS(["odd", "A number that has one left over when you make pairs."], ["even", "A number that makes pairs with none left over."], ["double", "Add a number to itself. Double 4 is 8."], ["half", "Share into two equal parts. Half of 8 is 4."], ["multiple", "A number in a times table, like 15 in the 5s."]),
    TH("Is 15 odd or even? Is 15 in the 3s count? Is it in the 5s count?"),
  ],
  practice: [
    ch4(r, "Which number is even?", "14", ["15", "17", "19"], "Look at the last digit.", ["Even numbers end in 0, 2, 4, 6 or 8.", "14 ends in 4. It is even."]),
    word("Is 27 odd or even?", ["odd"], "Look at the last digit.", ["27 ends in 7.", "7 is odd, so 27 is odd."]),
    n("Count in 3s: 3, 6, 9, ___", "9+3", "Add 3 to the last number.", ["9 + 3 = 12.", "The next number is 12."]),
    n("Count in 3s: 3, 6, ___, 12, 15", "6+3", "What comes between 6 and 12?", ["6 + 3 = 9.", "The missing number is 9."]),
    n("8 × 5 = ___", "8*5", "Count in 5s eight times, or half of 8 × 10.", ["8 × 10 = 80. Half of 80 is 40.", "8 × 5 = 40."]),
    n("60 ÷ 10 = ___", "6", "How many tens are in 60?", ["6 tens make 60.", "60 ÷ 10 = 6."]),
    n("14 ÷ 2 = ___", "7", "Share 14 into 2 equal groups.", ["Half of 14 is 7.", "14 ÷ 2 = 7."]),
    ch4(r, "Which number is NOT in the 3s count?", "25", ["21", "24", "27"], "Count in 3s: 21, 24, 27, 30.", ["The 3s count goes 21, 24, 27, 30.", "25 is not in it."]),
  ],
  check: [
    n("Count in 3s: 21, 24, ___, 30", "24+3", "Add 3 to 24.", ["24 + 3 = 27.", "The missing number is 27."]),
    n("How many 5s are in 45?", "9", "How many 5s make 45?", ["9 × 5 = 45.", "So 45 ÷ 5 = 9."]),
  ],
  quest: "Hop Like Pip the Three-Jump Frog",
  story: {
    hook: [L("narrator", "Pip the frog jumps 3 lily pads at a time."), L("Fah", "Pip starts at 0. Where does Pip land?", "curious"), L("Krit", "Will Pip land on every number?", "curious")],
    ending: [L("Fah", "3, 6, 9, 12, 15, 18 ... Pip skips some numbers!", "excited"), L("Krit", "Counting in 3s shows which ones Pip lands on.", "excited"), L("teacher", "You counted in jumps of 3. Nice steady work!", "excited")],
  },
  facts: ["Zero is an even number. It makes pairs with nothing left over.", "Insects have 6 legs and spiders have 8. Both are even numbers, so their legs fit in pairs."],
};

// ============================================================ t19 Comparing lengths, units and estimating
const t19 = {
  title: "Comparing lengths, units and estimating",
  goals: ["Compare two lengths using a third thing", "Measure a length by laying units end to end with no gaps or overlaps", "Say how many units long something is", "Estimate a length and choose cm or m"],
  standard: "CCSS 1.MD.1 order and compare lengths indirectly; 1.MD.2 measure length with whole units laid end to end; NC Y2 Maths: estimate and measure length (m/cm)",
  lesson: [
    T("Sometimes you cannot put two things side by side. Use a third thing in the middle, like a rope. If rope A is longer than rope B, and rope B is longer than rope C, then A is longer than C."),
    FIG(barsFig([{ name: "A", len: 8 }, { name: "B", len: 6, color: "#f7a24f" }, { name: "C", len: 3, color: "#5fbf7f" }]), "Three bars. A is the longest, B is in the middle, C is the shortest."),
    E("Order three things", ["The pen is longer than the eraser.", "The eraser is longer than the clip.", "So the pen is longer than the clip too.", "Longest: pen. Shortest: clip."]),
    T("We can measure with units. A unit is a small thing we repeat, like a cube or a paper clip. Lay the units end to end. Leave no gaps. Do not let them overlap. Start at one end of the object."),
    FIG(iterFig(6), "A pencil lies above a row of 6 squares. The squares touch with no gaps, from one end of the pencil to the other."),
    E("How long is the pencil?", ["Start at the left end of the pencil.", "Count the squares along the pencil: 1, 2, 3, 4, 5, 6.", "The last square ends where the pencil ends.", "The pencil is 6 squares long."]),
    E("Small units, bigger number", ["A ribbon is 4 big cubes long.", "The same ribbon is 8 small cubes long.", "Small units fit more times.", "So the smaller the unit, the bigger the number."]),
    T("To estimate means to make a good guess. Think of something you know. A classroom door is about 2 metres tall. A new pencil is about 18 centimetres long. Use cm for short things and m for long things."),
    E("Pick a unit", ["The length of a crayon: use cm.", "The length of the playground: use m.", "The height of a door: use m.", "Short things use cm. Long things use m."]),
    TIP("Common mistake: leaving gaps or letting units overlap. Then the count is wrong. Also count the squares, not the lines between them. Start at the very end of the object."),
    TERMS(["longer, longest", "More long. The longest is the most long of all."], ["shorter, shortest", "Less long. The shortest is the least long of all."], ["unit", "A small amount we repeat to measure, like a cube."], ["estimate", "A good guess that is close to the real answer."]),
    TH("Why do you get a bigger number when you measure with smaller units?"),
  ],
  practice: [
    ch4(r, "Rope A is longer than rope B. Rope B is longer than rope C. Which rope is the longest?", "Rope A", ["Rope B", "Rope C", "They are all the same"], "A is longer than B, and B is longer than C.", ["A beats B. B beats C.", "A is the longest."]),
    word("Rope A is longer than rope B. Rope B is longer than rope C. Which rope is the shortest? Say A, B or C.", ["c", "rope c"], "Which rope is shorter than both of the others?", ["C is shorter than B. B is shorter than A.", "The shortest is C."]),
    n("How many squares long is the pencil?", "5", "Count the squares under the pencil.", ["Count 1, 2, 3, 4, 5.", "The pencil is 5 squares long."], fig(iterFig(5), "A pencil lies above a row of 5 touching squares.")),
    word("Amy measures a book with big cubes. Ben measures it with small cubes. Will Ben's number be bigger or smaller?", ["bigger", "larger", "more"], "Small cubes fit more times along the book.", ["Small units fit more times.", "Ben's number is bigger."]),
    ch4(r, "Which is the best unit to measure how long a classroom is?", "metres", ["centimetres", "grams", "litres"], "A classroom is long. Which unit is for long things?", ["Classrooms are many steps long.", "Metres are best."]),
    ch4(r, "Which is the best estimate for the length of a new pencil?", "18 cm", ["18 m", "1 cm", "180 m"], "Think of a pencil in your hand.", ["A pencil is about the length of your hand.", "18 cm is a good estimate."]),
    n("The table is 9 hand-spans long. The desk is 4 hand-spans long. How many more spans is the table?", "9-4", "Take away the shorter number.", ["9 − 4 = 5.", "The table is 5 spans longer."]),
    word("Kai measures with gaps between the cubes. Is this a fair way to measure? Say yes or no.", ["no", "not fair"], "Units must touch, end to end.", ["There must be no gaps.", "The answer is no."]),
  ],
  check: [
    ch4(r, "Pen A is longer than pen B. Pen C is longer than pen A. Which pen is the shortest?", "Pen B", ["Pen A", "Pen C", "You cannot tell"], "Put them in order from longest to shortest.", ["C is longer than A. A is longer than B.", "Order: C, A, B. The shortest is B."]),
    n("How many cubes long is the shoe?", "7", "Count the cubes along the shoe.", ["Count 1 to 7.", "The shoe is 7 cubes long."], fig(iterFig(7), "A shoe lies above a row of 7 touching cubes.")),
  ],
  quest: "Which Rope Is the Longest?",
  story: {
    hook: [L("narrator", "Three ropes lie in the garden."), L("Krit", "The red rope is longer than the blue rope.", "curious"), L("Fah", "The blue rope is longer than the green rope.", "curious"), L("Beep", "Beep! Do we need to measure red and green?", "curious")],
    ending: [L("Fah", "Red is longer than blue. Blue is longer than green.", "excited"), L("Krit", "So red is longer than green. No need to line them up!", "hype"), L("teacher", "You used the rope in the middle. Clever thinking!", "excited")],
  },
  facts: ["Long ago, people in Egypt measured with the cubit, the length from elbow to fingertip.", "A tall giraffe can be about 5 metres high. That is more than twice as tall as a door."],
};

// ============================================================ t20 Composing shapes
const rectFig = cellsFig([[0, 0], [1, 0]]);
const squareFromTriangles = svg(110, 90, `${poly([[10, 10], [90, 10], [90, 80], [10, 80]], "#cdb4db")}<line x1="10" y1="10" x2="90" y2="80" stroke="#333" stroke-width="2"/>`);
const hexFig = (() => {
  const c = [60, 52], R = 46;
  const pts = Array.from({ length: 6 }, (_, i) => [Math.round(c[0] + R * Math.cos((i * Math.PI) / 3)), Math.round(c[1] + R * Math.sin((i * Math.PI) / 3))]);
  const lines = pts.map((p) => `<line x1="${c[0]}" y1="${c[1]}" x2="${p[0]}" y2="${p[1]}" stroke="#333" stroke-width="2"/>`).join("");
  return svg(120, 104, poly(pts, "#a8dadc") + lines);
})();
const lShape = [[0, 0], [0, 1], [1, 1]];
const t20 = {
  title: "Joining shapes to make new shapes",
  goals: ["Join shapes to make a new shape", "Say which shapes make a bigger shape", "Count how many small shapes make a bigger one", "Count the sides and corners of a joined shape"],
  standard: "CCSS 1.G.2 compose two-dimensional shapes to make a composite shape; NC Y2 Maths: identify and describe 2-D shapes, their sides and corners",
  lesson: [
    T("Shapes can join to make new shapes. This is called composing a shape. You can do it with tiles, paper shapes or in your head. Put two squares side by side. They make a rectangle. The two squares touch along one side. That side goes inside the new shape."),
    FIG(rectFig, "Two squares joined side by side to make one rectangle."),
    T("Other joins work too. Two half-circles make a circle. Four squares of the same size make a bigger square. Two same triangles with a square corner and two equal short sides can join along the long side to make a square."),
    FIG(squareFromTriangles, "A square cut in two by a line from one corner to the opposite corner. The two parts are triangles."),
    FIG(hexFig, "A hexagon made of 6 triangles that meet in the middle."),
    E("How many sides after joining?", ["Each square has 4 sides.", "When you join two squares, the shared side is inside.", "You do not count inside sides.", "The new rectangle has 4 sides."]),
    E("Count the sides of an L-shape", ["An L-shape is made of 3 squares.", "Walk around the outside edge.", "Count each straight side you walk along.", "The L-shape has 6 sides and 6 corners."]),
    E("How many triangles?", ["2 same triangles make 1 square.", "We want 3 squares.", "3 groups of 2: 2 + 2 + 2 = 6.", "6 triangles make 3 squares."]),
    TIP("Common mistake: counting the side that two shapes share. After joining, that side is inside. Only count the outside edge."),
    TERMS(["compose", "Put shapes together to make a new shape."], ["side", "A straight edge of a shape."], ["corner", "A point where two sides meet."], ["hexagon", "A shape with 6 sides. 6 triangles with equal sides make one."], ["trapezium", "A four-sided shape that looks like half a hexagon. In the US it is called a trapezoid."]),
    T("Go further: 3 triangles with equal sides, put side by side, make a trapezium. 6 of them make a hexagon. A trapezium is half of a hexagon. So 2 trapeziums make 1 hexagon. Check: 3 + 3 = 6 triangles."),
    TH("Which shapes could you join to make a house shape? How many sides does it have?"),
  ],
  practice: [
    ch4(r, "Two squares of the same size touch side to side. What shape do they make?", "A rectangle", ["A circle", "A triangle", "A bigger square"], "Picture them in a row.", ["Two squares in a row make a long shape.", "It is a rectangle."]),
    word("Two half-circles make a ___.", ["circle"], "Put the flat sides together.", ["Two halves of a circle make a whole one.", "The answer is circle."]),
    n("How many squares make this shape?", "4", "Count each square once.", ["Count 1, 2, 3, 4.", "4 squares."], fig(cellsFig([[0, 0], [1, 0], [0, 1], [1, 1]]), "A big square made of 4 small squares in 2 rows of 2.")),
    n("How many sides does this shape have?", "6", "Walk around the outside edge and count.", ["Count each straight side on the outside.", "The shape has 6 sides."], fig(cellsFig(lShape), "An L-shape made of 3 squares.")),
    ch4(r, "Four small squares of the same size are joined as a block of 2 rows of 2. What shape is it?", "A square", ["A triangle", "A circle", "A hexagon"], "All the sides are the same length.", ["2 rows of 2 makes a big square.", "So it makes a big square."]),
    n("2 triangles make 1 square. How many triangles make 3 squares?", "2*3", "Count in 2s three times.", ["2, 4, 6.", "6 triangles."]),
    ch4(r, "Six triangles with equal sides meet in the middle. What shape do they make?", "A hexagon", ["A square", "A circle", "A rectangle"], "A hexagon has 6 sides.", ["6 triangles around a point.", "They make a hexagon."]),
    n("How many corners does this shape have?", "6", "A corner is where two sides meet.", ["Count the corners on the outside.", "The L-shape has 6 corners."], fig(cellsFig(lShape), "An L-shape made of 3 squares.")),
  ],
  check: [
    ch4(r, "Which two shapes can make a rectangle?", "Two squares", ["Two circles", "Two half-circles", "One triangle"], "Which shapes have straight sides that can join?", ["Two squares side by side make a rectangle.", "The answer is two squares."]),
    n("Count the sides of this shape.", "8", "Walk around the outside edge and count.", ["Count each straight side on the outside.", "The T-shape has 8 sides."], fig(cellsFig([[0, 0], [1, 0], [2, 0], [1, 1]]), "A T-shape made of 4 squares: three in a row and one below the middle.")),
  ],
  quest: "Build Beep a Shape Robot",
  story: {
    hook: [L("Beep", "Beep! I want a rectangle body."), L("Fah", "We only have two squares.", "curious"), L("Krit", "Can two squares make a rectangle?", "curious")],
    ending: [L("Krit", "Put them side by side. A rectangle body!", "excited"), L("Beep", "Beep! I am a shape robot!", "hype"), L("teacher", "You joined the shapes and checked the sides. Great job!", "excited")],
  },
  facts: ["A honeycomb cell is a hexagon. Bees fit the cells together with no gaps.", "A tangram is an old puzzle with 7 flat pieces. You can join them to make many shapes."],
};

// ============================================================ t21 Block diagrams
const petsCats = [{ name: "Dog", n: 3 }, { name: "Cat", n: 5 }, { name: "Fish", n: 2 }, { name: "Bird", n: 4 }];
const colCats = [{ name: "Red", n: 4 }, { name: "Blue", n: 2 }, { name: "Green", n: 3 }];
const t21 = {
  title: "Block diagrams",
  goals: ["Read a block diagram where 1 block is 1 thing", "Make a block diagram from a tally chart", "Answer questions about the most, the least, totals and how many more", "Give a block diagram a title and labels"],
  standard: "NC Y2 Maths: interpret and construct simple pictograms, tally charts, block diagrams and simple tables; CCSS 1.MD.4 organise, represent and interpret data",
  lesson: [
    T("A block diagram shows how many in each group. One block stands for one thing. The blocks are all the same size. They sit on top of each other with no gaps. A tall column means more."),
    FIG(blocksFig(petsCats, "Our pets"), blocksAlt(petsCats, "Our pets")),
    E("Read the block diagram", ["How many cats? Count the blocks above Cat: 5.", "Which has the most? The tallest column is Cat.", "Which has the least? The shortest column is Fish.", "How many pets in all? 3 + 5 + 2 + 4 = 14."]),
    E("How many more?", ["How many more cats than dogs?", "Cats have 5 blocks. Dogs have 3 blocks.", "Take away: 5 − 3 = 2.", "There are 2 more cats than dogs."]),
    T("You can make a block diagram from a tally chart. A tally mark | is one thing. Count the marks for each group. Then draw that many blocks. Give the diagram a title. Write a label under each column."),
    TAB(["Colour", "Tally"], [["Red", "||||"], ["Blue", "||"], ["Green", "|||"]], "A tally chart of favourite colours."),
    E("Make a block diagram", ["Count the tallies. Red 4, Blue 2, Green 3.", "Draw 4 blocks for Red, 2 for Blue and 3 for Green.", "Add the title: Favourite colours.", "Write each colour under its column. Total children: 4 + 2 + 3 = 9."]),
    FIG(blocksFig(colCats, "Favourite colours"), blocksAlt(colCats, "Favourite colours")),
    TIP("Common mistake: counting the name under the column as a block. Count blocks only. Also, for 'how many more' we take away: 5 − 3 = 2. We do not add."),
    TERMS(["block diagram", "A chart where each block stands for one thing."], ["category", "One group, like Cat or Dog."], ["title", "The name of the chart."], ["label", "A word that says what a column is."], ["total", "All the things added up."]),
    T("Go further: 'how many fewer' uses the same take-away as 'how many more'. Fish are 2 fewer than dogs? Fish have 2 and dogs have 3. So there is 1 fewer fish. Look carefully at which number is bigger."),
    TH("What question could you ask about a block diagram that has 6 blocks of apples and 2 blocks of pears?"),
  ],
  practice: [
    n("How many cats are in the diagram?", "5", "Count the blocks above Cat.", ["Count 1, 2, 3, 4, 5.", "There are 5 cats."], fig(blocksFig(petsCats, "Our pets"), blocksAlt(petsCats, "Our pets"))),
    word("Which pet has the most? Say the pet.", ["cat", "cats"], "Look for the tallest column.", ["Cat has 5 blocks. It is the tallest.", "The answer is cat."], fig(blocksFig(petsCats, "Our pets"), blocksAlt(petsCats, "Our pets"))),
    word("Which pet has the least? Say the pet.", ["fish", "fishes"], "Look for the shortest column.", ["Fish has 2 blocks. It is the shortest.", "The answer is fish."], fig(blocksFig(petsCats, "Our pets"), blocksAlt(petsCats, "Our pets"))),
    n("How many more cats than dogs?", "5-3", "Take away the smaller number.", ["Cats 5, dogs 3.", "5 − 3 = 2."], fig(blocksFig(petsCats, "Our pets"), blocksAlt(petsCats, "Our pets"))),
    n("How many pets are there in all?", "3+5+2+4", "Add all four columns.", ["3 + 5 + 2 + 4.", "3 + 5 = 8, 8 + 2 = 10, 10 + 4 = 14."], fig(blocksFig(petsCats, "Our pets"), blocksAlt(petsCats, "Our pets"))),
    n("Mia's tally chart has Red ||||, Blue || and Green |||. How many blocks do you draw for Green?", "3", "Count the tally marks for Green.", ["Green has |||, which is 3.", "Draw 3 blocks."]),
    ch4(r, "Which is a good title for a block diagram of favourite fruits?", "Our favourite fruits", ["Block", "Five", "Under the column"], "A title tells what the chart is about.", ["The title says what the data shows.", "Our favourite fruits is a good title."]),
    n("How many fewer fish than birds?", "4-2", "Birds are more. Take away the fish from the birds.", ["Birds 4, fish 2.", "4 − 2 = 2 fewer fish."], fig(blocksFig(petsCats, "Our pets"), blocksAlt(petsCats, "Our pets"))),
  ],
  check: [
    n("How many children chose Blue?", "2", "Count the blocks above Blue.", ["Blue has 2 blocks.", "2 children."], fig(blocksFig(colCats, "Favourite colours"), blocksAlt(colCats, "Favourite colours"))),
    n("How many more children chose Red than Green?", "4-3", "Take Green from Red.", ["Red 4, Green 3.", "4 − 3 = 1."], fig(blocksFig(colCats, "Favourite colours"), blocksAlt(colCats, "Favourite colours"))),
  ],
  quest: "Which Fruit Won Snack Day?",
  story: {
    hook: [L("narrator", "The class voted for snack-day fruit."), L("Krit", "The board has lots of tally marks. It is messy!", "curious"), L("Fah", "How can we see which fruit got the most?", "curious")],
    ending: [L("Fah", "Draw one block for each tally. Tall columns show more!", "excited"), L("Krit", "Now we can see the winner at a glance.", "hype"), L("teacher", "You turned messy marks into a clear picture. Well done!", "excited")],
  },
  facts: ["Tally marks are counted in groups of five: four lines and one line across them.", "The first known bar chart was drawn by William Playfair in 1786."],
};

// ============================================================ write
addUnit("g1-math", { title: "Counting and making ten", intro: "Count past 100 to 120. Learn teen numbers. Make ten to add and take away in a quick way.", topics: [t15, t16] });
addUnit("g1-math", { title: "Number sentences and patterns", intro: "Learn what the equals sign really means. Find missing numbers anywhere. Spot odd and even numbers, count in 3s and know your times tables fast.", topics: [t17, t18] });
addUnit("g1-math", { title: "Length, shapes and block diagrams", intro: "Compare lengths, measure with units and estimate. Join shapes to make new ones. Read and make block diagrams.", topics: [t19, t20, t21] });

addMap("g1-math", {
  units: { u6: { land: "mountain", icon: "🔢" }, u7: { land: "forest", icon: "⚖️" }, u8: { land: "sea", icon: "📐" } },
  topics: {
    t15: { icon: "🔢", label: "Count to 120", needs: ["t01"] },
    t16: { icon: "🧩", label: "Make ten", needs: ["t03"] },
    t17: { icon: "⚖️", label: "Equals and unknowns", needs: ["t05"] },
    t18: { icon: "👯", label: "Odd, even, fast facts", needs: ["t06"] },
    t19: { icon: "📏", label: "Compare lengths", needs: ["t09"] },
    t20: { icon: "🧱", label: "Join shapes", needs: ["t12"] },
    t21: { icon: "🟦", label: "Block diagrams", needs: ["t14"] },
  },
});
