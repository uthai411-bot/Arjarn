// Island 42 "Teach-a-Bot Orchard" (G3, island 6 of 8: Little Bots 3: Tricks, Sensors and Signals).
// Topic: Learning from examples: a machine that learns can make mistakes, and more examples help
// Strands: AI, DAT, IMP. Theme: farm. Full brief: docs/botopia-islands.json ("42").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 42.
//   1. Tutorial (train, faded-copy): Train lab in picture mode (fruit icons on size and colour axes). Three examples are placed; the child places the fourth and a new fruit is guessed by its nearest neighbour.
//   2. Practice (train, write-program): Add labelled examples until all 5 test fruits are guessed correctly.
//   3. Twist (train, write-program): A new fruit type (kiwi) arrives and Nano guesses wrong; add a few kiwi examples until it guesses right.
//   4. Debug (train, fix-bug): Only one example per group, so guesses near the middle go wrong. Add examples near the border until the test fruits pass.
//   5. Boss (sort, mini-project): Sort the same fruits with picture rules in the sort lab (revisits Basket Barn). The voiced AI card asks: which way was easier, rules or examples?
//
// Every train level hides a simple rule (written above it) that made its test fruits, so a child who
// looks at Nano's wrong guesses (❓) can find where a new example is needed. Nano uses k = 1: it copies
// the label of the single closest example. All points sit on whole numbers (the picture chart snaps).
import type { LevelDef } from "../levels.ts";

export const ISLAND_42: LevelDef[] = [
  // Hidden rule: size decides. A big fruit (size 5 or more) is a melon, a small one is a cherry.
  // Nano knows only one melon, far up in the green corner, so the big but pale melon at (6,4)
  // is closer to a cherry. The child places the fourth example: a melon next to it.
  {
    little: true,
    kind: "train",
    title: "Cherry or Melon?",
    tag: "Tutorial",
    theme: "farm",
    mission: "Nano knows 2 cherries and 1 melon. Add 1 more melon. Then tap Test and watch Nano guess!",
    learn: "Nano learns from examples. It copies the example that is closest.",
    axes: { x: "📏 big", y: "🟢 green" },
    classes: [
      { id: "cherry", label: "🍒 cherry", color: "#e5383b" },
      { id: "melon", label: "🍈 melon", color: "#43c463" },
    ],
    k: 1,
    start: [
      { x: 1, y: 1, c: "cherry" },
      { x: 2, y: 3, c: "cherry" },
      { x: 9, y: 8, c: "melon" },
    ],
    test: [
      { x: 2, y: 1, c: "cherry" },
      { x: 3, y: 3, c: "cherry" },
      { x: 8, y: 9, c: "melon" },
      { x: 6, y: 4, c: "melon" },
    ],
    target: 1,
    maxAdd: 2,
    solution: { add: [{ x: 7, y: 4, c: "melon" }] },
    heights: [
      "........",
      ".111111.",
      ".111111.",
      ".111111.",
      ".111111.",
      "........",
    ],
    objects: [
      "........",
      ".T.T.T..",
      "......f.",
      ".P..C...",
      ".T.T.TL.",
      "........",
    ],
    hints: [
      "Tap Test first. Look for the fruit with a ❓.",
      "The ❓ fruit is a big melon, but it is not very green.",
      "Pick 🍈 melon. Tap right next to where the ❓ fruit was.",
    ],
    ai: {
      title: "A teachable machine",
      body: "Some machines are not given rules. They learn from examples! Nano looks for the example that is most like the new fruit.",
      question: "How does Nano learn about fruit?",
      options: ["📚 From examples", "🔮 By magic"],
      answer: 0,
      why: "Nano looks at the examples you give it. The closest example tells Nano what to guess.",
    },
  },

  // Hidden rule: size decides. Size 1-3 is grapes, 4-6 is an apple, 7-10 is a pineapple.
  // Colour can trick Nano: a yellow apple (5,8) looks like a pineapple, and a pale pineapple
  // (8,3) looks like an apple. One new example next to each fixes it.
  {
    little: true,
    kind: "train",
    title: "Fruit Stand Mix-up",
    tag: "Practice",
    theme: "farm",
    mission: "Nano mixes up grapes, apples and pineapples. Add fruits until all 5 test fruits are right!",
    learn: "When Nano makes a mistake, a new example near it helps.",
    axes: { x: "📏 big", y: "🟡 yellow" },
    classes: [
      { id: "grapes", label: "🍇 grapes", color: "#8e44ad" },
      { id: "apple", label: "🍎 apple", color: "#e5383b" },
      { id: "pineapple", label: "🍍 pineapple", color: "#f4b400" },
    ],
    k: 1,
    start: [
      { x: 1, y: 2, c: "grapes" },
      { x: 5, y: 1, c: "apple" },
      { x: 9, y: 9, c: "pineapple" },
    ],
    test: [
      { x: 2, y: 1, c: "grapes" },
      { x: 4, y: 2, c: "apple" },
      { x: 5, y: 8, c: "apple" },
      { x: 8, y: 3, c: "pineapple" },
      { x: 8, y: 8, c: "pineapple" },
    ],
    target: 1,
    maxAdd: 3,
    solution: {
      add: [
        { x: 5, y: 7, c: "apple" },
        { x: 8, y: 4, c: "pineapple" },
      ],
    },
    heights: [
      "...........",
      ".111111111.",
      ".111122111.",
      ".111122111.",
      ".111111111.",
      "...........",
    ],
    objects: [
      "...........",
      ".T.T.T.T.T.",
      "..P........",
      "......f..H.",
      ".C.C.C..LH.",
      "...........",
    ],
    hints: [
      "Tap Test. Which fruits get a ❓?",
      "Size tells the fruit. A yellow colour can trick Nano!",
      "Add a 🍎 in the middle, up high. Add a 🍍 on the right, low down.",
    ],
    ai: {
      title: "Machines make mistakes",
      body: "A learning machine makes guesses, and some guesses are wrong. That is normal! We can teach it more with good examples.",
      question: "Nano made a wrong guess. What can we do?",
      options: ["📚 Add examples", "😠 Shout", "🗑️ Throw away"],
      answer: 0,
      why: "Mistakes are normal for a learning machine. Good new examples help it guess better next time.",
    },
  },

  // Hidden rule: big fruit (size 7+) is a melon; small fruit that is not green is a cherry; small or
  // middle fruit that is green is a kiwi. Nano has no kiwi examples at all, so it can only answer
  // cherry or melon. A couple of kiwi examples in the middle of the chart fix every kiwi.
  {
    little: true,
    kind: "train",
    title: "Kiwi Surprise",
    tag: "Twist",
    theme: "farm",
    mission: "A new fruit! Nano has never seen a kiwi, so it guesses wrong. Teach Nano with a few kiwis!",
    learn: "A new kind of thing needs its own examples.",
    axes: { x: "📏 big", y: "🟢 green" },
    classes: [
      { id: "cherry", label: "🍒 cherry", color: "#e5383b" },
      { id: "melon", label: "🍈 melon", color: "#43c463" },
      { id: "kiwi", label: "🥝 kiwi", color: "#8d6e3f" },
    ],
    k: 1,
    start: [
      { x: 1, y: 1, c: "cherry" },
      { x: 2, y: 2, c: "cherry" },
      { x: 1, y: 3, c: "cherry" },
      { x: 9, y: 9, c: "melon" },
      { x: 8, y: 8, c: "melon" },
      { x: 9, y: 7, c: "melon" },
    ],
    test: [
      { x: 2, y: 1, c: "cherry" },
      { x: 8, y: 9, c: "melon" },
      { x: 2, y: 6, c: "kiwi" },
      { x: 4, y: 8, c: "kiwi" },
      { x: 5, y: 5, c: "kiwi" },
    ],
    target: 1,
    maxAdd: 3,
    solution: {
      add: [
        { x: 3, y: 6, c: "kiwi" },
        { x: 5, y: 7, c: "kiwi" },
      ],
    },
    heights: [
      "..........",
      ".1111.....",
      ".1111.....",
      ".11111111.",
      ".11112211.",
      ".11111111.",
      "..........",
    ],
    objects: [
      "..........",
      ".TT.......",
      ".P........",
      "....T.T.f.",
      ".C...L..T.",
      ".C..f...T.",
      "..........",
    ],
    hints: [
      "Tap Test. Which fruits does Nano get wrong?",
      "Kiwis are not big, but they are green. Nano has no kiwis yet!",
      "Pick 🥝 kiwi. Put a kiwi right next to each ❓ fruit.",
    ],
    ai: {
      title: "Only what it has seen",
      body: "A learning machine only knows the groups in its examples. If it never saw a kiwi, it can't say kiwi. People must teach it new things.",
      question: "Nano never saw a kiwi. What will it say?",
      options: ["❌ Wrong fruit", "🥝 Kiwi"],
      answer: 0,
      why: "Nano can only pick a fruit it has examples of. So it calls the kiwi a cherry or a melon.",
    },
  },

  // Hidden rule: only colour matters. Red 5 or more is a red apple, less is a green apple; size
  // does not matter. With one example of each in opposite corners, the border runs on a slant,
  // so a big red apple (7,6) and a small green apple (3,4) near the middle are guessed wrong.
  // The fix: one more example of each, near the border.
  {
    little: true,
    kind: "train",
    title: "Too Few Apples",
    tag: "Debug",
    theme: "farm",
    mission: "Nano saw only 1 red apple and 1 green apple. Its guesses in the middle go wrong. Add more apples!",
    learn: "One example is not enough. Add examples near the line between groups.",
    axes: { x: "📏 big", y: "🔴 red" },
    classes: [
      { id: "red", label: "🍎 red apple", color: "#e5383b" },
      { id: "green", label: "🍏 green apple", color: "#43c463" },
    ],
    k: 1,
    start: [
      { x: 2, y: 9, c: "red" },
      { x: 8, y: 1, c: "green" },
    ],
    test: [
      { x: 1, y: 8, c: "red" },
      { x: 4, y: 7, c: "red" },
      { x: 7, y: 6, c: "red" },
      { x: 9, y: 2, c: "green" },
      { x: 6, y: 3, c: "green" },
      { x: 3, y: 4, c: "green" },
    ],
    target: 1,
    maxAdd: 2,
    solution: {
      add: [
        { x: 7, y: 7, c: "red" },
        { x: 3, y: 3, c: "green" },
      ],
    },
    heights: [
      "...........",
      ".1111.1111.",
      ".1111.1111.",
      ".111111111.",
      ".1111.1111.",
      "...........",
    ],
    objects: [
      "...........",
      ".T.T..T.T..",
      ".P......f..",
      "....C.C..L.",
      ".HH...T.T..",
      "...........",
    ],
    hints: [
      "Tap Test. The ❓ apples are near the middle.",
      "Big or small does not matter here. Only red matters!",
      "Put a 🍎 by the ❓ red apple. Put a 🍏 by the ❓ green apple.",
    ],
    ai: {
      title: "More examples help",
      body: "With one example of each, a learning machine has to guess a lot. Real AI learns from thousands of examples!",
      question: "Which Nano will guess better?",
      options: ["🍎 One apple", "🧺 Many apples"],
      answer: 1,
      why: "Many good examples show Nano where red apples stop and green apples start.",
    },
  },

  // Rules instead of examples (revisits Basket Barn): the orchard fruits, sorted by picture rules.
  // The watermelon is big, green AND red, so the "big" rule must come first. Two rule orders win:
  // big → melon, green → kiwi, else cherry; or big → melon, red → cherry, else kiwi.
  {
    little: true,
    kind: "sort",
    title: "Rules or Examples?",
    tag: "Boss",
    theme: "farm",
    mission: "Harvest day! Make 2 picture rules to put cherries, kiwis and melons in the right baskets.",
    learn: "We can sort with rules we write, or teach a machine with examples.",
    features: [
      { id: "big", label: "📏 big", unit: "", step: 1, min: 0, max: 1 },
      { id: "green", label: "🟢 green", unit: "", step: 1, min: 0, max: 1 },
      { id: "red", label: "🔴 red", unit: "", step: 1, min: 0, max: 1 },
    ],
    baskets: [
      { id: "cherry", label: "Cherries", emoji: "🍒" },
      { id: "kiwi", label: "Kiwis", emoji: "🥝" },
      { id: "melon", label: "Melons", emoji: "🍈" },
    ],
    items: [
      { name: "cherry", emoji: "🍒", f: { big: 0, green: 0, red: 1 }, truth: "cherry" },
      { name: "kiwi", emoji: "🥝", f: { big: 0, green: 1, red: 0 }, truth: "kiwi" },
      { name: "melon", emoji: "🍈", f: { big: 1, green: 1, red: 0 }, truth: "melon" },
      { name: "cherry", emoji: "🍒", f: { big: 0, green: 0, red: 1 }, truth: "cherry" },
      { name: "watermelon", emoji: "🍉", f: { big: 1, green: 1, red: 1 }, truth: "melon" },
      { name: "kiwi", emoji: "🥝", f: { big: 0, green: 1, red: 0 }, truth: "kiwi" },
      { name: "yellow melon", emoji: "🍈", f: { big: 1, green: 0, red: 0 }, truth: "melon" },
      { name: "cherry", emoji: "🍒", f: { big: 0, green: 0, red: 1 }, truth: "cherry" },
      { name: "melon", emoji: "🍈", f: { big: 1, green: 1, red: 0 }, truth: "melon" },
      { name: "kiwi", emoji: "🥝", f: { big: 0, green: 1, red: 0 }, truth: "kiwi" },
    ],
    target: 1,
    maxRules: 2,
    starter: { rules: [], otherwise: "cherry" },
    solution: {
      rules: [
        { feat: "big", op: ">", val: 0, basket: "melon" },
        { feat: "green", op: ">", val: 0, basket: "kiwi" },
      ],
      otherwise: "cherry",
    },
    heights: [
      "............",
      ".1111111111.",
      ".1111111111.",
      ".1112222111.",
      ".1112222111.",
      ".1111111111.",
      ".1111111111.",
      ".1111111111.",
      "............",
    ],
    objects: [
      "............",
      ".T.T.T.T.T..",
      "............",
      "....HHHH....",
      "..P.HHHH..f.",
      "............",
      ".CCC....CCC.",
      ".T..f..L..T.",
      "............",
    ],
    hints: [
      "Look at each fruit. Which pictures does it have?",
      "The watermelon is big, green and red! Which rule goes first?",
      "Rule 1: big → melons. Rule 2: green → kiwis. Else: cherries.",
    ],
    ai: {
      title: "Rules or examples?",
      body: "Today you did both! In the orchard you taught Nano with examples. Here you wrote rules. Computer scientists use both ways.",
      question: "Which way was easier for you: rules or examples?",
      options: ["📏 Rules", "📚 Examples", "🤝 Both"],
      answer: -1,
      why: "There is no wrong answer. Rules and examples are two ways to make a machine smart.",
      whyEach: [
        "Rules are clear: you know just what Nano will do. But you must think of every fruit.",
        "Examples are easy to give. But Nano can still guess wrong, so we always test it.",
        "Good thinking! Many real machines use rules and examples together.",
      ],
    },
  },
];
