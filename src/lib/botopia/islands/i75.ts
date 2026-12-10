// Island 75 "Feature Fields" (G7, island 10 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: Classification: features, labels, if-rules, training vs test examples, bias
// Strands: AI, DAT, PRG, IMP. Theme: farm. Full brief: docs/botopia-islands.json ("75").
// Levels (built from the 5 briefs):
//   1. Tutorial (sort, faded-copy): Sort lab: rules on weight, colour and shape put produce into baskets; the first rule is given, the child adds two more.
//   2. Practice (py2, fill-gap): Input variables weight and colour describe one fruit per map. Complete the if/elif rule so it prints the right label on 3 maps.
//   3. Twist (py2, test-cases): Two 'training' maps are visible while writing; three hidden 'test' maps (one fruit each) check it afterwards. A failed test map is revealed with its features.
//   4. Debug (py2, fix-bug): The rule uses weight > 100 where 100 g counts as 'large', so the boundary map fails. Fix the comparison.
//   5. Boss (train, mini-project): Train lab: many examples of one crop and few of another, so new points are mislabelled. Add or relabel until every test crop is right; the AI card asks why this matters for apps that judge people.
import type { LevelDef } from "../levels.ts";
import { grid, trails } from "./trail.ts";

const DRIVE = "while not at_flag():\n    forward()";
const DRIVE_TURN = "while not at_flag():\n    if not path_ahead():\n        right()\n    forward()";

/** Practice: the fruit rule with one condition still to write */
const FRUIT = (gap: string) =>
  `if weight > 1000:\n    print("watermelon")\nelif colour == "red":\n    print("apple")\nelif ${gap}:\n    print("banana")\nelse:\n    print("lime")\n\n${DRIVE}`;

/** Twist: Nano walks up to the crossing, then turns towards the pen named by label */
const TO_PEN =
  'while path_ahead():\n    forward()\nif label == "duck":\n    left()\nelse:\n    right()\nwhile not at_flag():\n    forward()';
const EGG = (rule: string) => `${rule}\n\n${TO_PEN}`;
const DUCK_IF = (cond: string) => `if ${cond}:\n    label = "duck"\nelse:\n    label = "hen"`;

/** Twist maps: a T crossing with the duck pen to the west (left) and the hen pen to the east (right) */
const pen = (stem: number, west: number, east: number, flag: "duck" | "hen", vars: { weight: number; colour: string }) => {
  const w = flag === "duck" ? "F" + ".".repeat(west - 1) : ".".repeat(west);
  const e = flag === "hen" ? ".".repeat(east - 1) + "F" : ".".repeat(east);
  const pad = "#".repeat(west);
  const rows = [`#${w}.${e}#`, ...Array.from({ length: stem - 1 }, () => `#${pad}.${"#".repeat(east)}#`), `#${pad}S${"#".repeat(east)}#`];
  return grid(["#".repeat(west + east + 3), ...rows, "#".repeat(west + east + 3)], "N", { vars });
};

/** Debug: the potato grader with its size rule */
const GRADER = (big: string) =>
  `if ${big}:\n    print("large")\nelif weight >= 50:\n    print("medium")\nelse:\n    print("small")\n\n${DRIVE_TURN}`;

export const ISLAND_75: LevelDef[] = [
  // ---------------------------------------------------------------- 1. Tutorial: features and labels
  {
    kind: "sort",
    title: "Market Day Baskets",
    tag: "Tutorial",
    theme: "farm",
    mission:
      "Market day! Twelve fruits came in from the fields and each one needs the right basket. Every fruit is described by three features: weight, redness and roundness. Rule 1 is already written for you. Add two more rules so every fruit lands in the right basket.",
    learn:
      "Features are the facts we measure about an example (weight, redness, roundness). The label is the answer we want (the basket). A classifier is a set of rules that turns features into a label.",
    features: [
      { id: "weight", label: "Weight", unit: "g", step: 100, min: 0, max: 5000 },
      { id: "red", label: "Redness", unit: "/10", step: 1, min: 0, max: 10 },
      { id: "round", label: "Roundness", unit: "/10", step: 1, min: 0, max: 10 },
    ],
    baskets: [
      { id: "melon", label: "Watermelon", emoji: "🍉" },
      { id: "banana", label: "Banana", emoji: "🍌" },
      { id: "tomato", label: "Tomato", emoji: "🍅" },
      { id: "apple", label: "Green apple", emoji: "🍏" },
    ],
    items: [
      { name: "Fruit 1", emoji: "🍉", f: { weight: 3000, red: 2, round: 9 }, truth: "melon" },
      { name: "Fruit 2", emoji: "🍌", f: { weight: 120, red: 0, round: 2 }, truth: "banana" },
      { name: "Fruit 3", emoji: "🍅", f: { weight: 100, red: 9, round: 8 }, truth: "tomato" },
      { name: "Fruit 4", emoji: "🍏", f: { weight: 150, red: 1, round: 8 }, truth: "apple" },
      { name: "Fruit 5", emoji: "🍌", f: { weight: 180, red: 1, round: 1 }, truth: "banana" },
      { name: "Fruit 6", emoji: "🍉", f: { weight: 4200, red: 1, round: 8 }, truth: "melon" },
      { name: "Fruit 7", emoji: "🍅", f: { weight: 140, red: 8, round: 9 }, truth: "tomato" },
      { name: "Fruit 8", emoji: "🍏", f: { weight: 170, red: 3, round: 9 }, truth: "apple" },
      { name: "Fruit 9", emoji: "🍌", f: { weight: 150, red: 0, round: 3 }, truth: "banana" },
      { name: "Fruit 10", emoji: "🍅", f: { weight: 80, red: 10, round: 7 }, truth: "tomato" },
      { name: "Fruit 11", emoji: "🍏", f: { weight: 130, red: 2, round: 7 }, truth: "apple" },
      { name: "Fruit 12", emoji: "🍉", f: { weight: 2500, red: 2, round: 9 }, truth: "melon" },
    ],
    target: 1,
    maxRules: 3,
    starter: {
      rules: [{ feat: "weight", op: ">", val: 1000, basket: "melon" }],
      otherwise: "apple",
    },
    solution: {
      rules: [
        { feat: "weight", op: ">", val: 1000, basket: "melon" },
        { feat: "round", op: "<", val: 5, basket: "banana" },
        { feat: "red", op: ">", val: 5, basket: "tomato" },
      ],
      otherwise: "apple",
    },
    heights: [
      "..............",
      ".111111111111.",
      ".111111111111.",
      ".111122111111.",
      ".111122111111.",
      ".111111111111.",
      ".111111111123.",
      ".111111111111.",
      "..............",
    ],
    objects: [
      "..............",
      ".T..CCC..CCC..",
      "....CCC..CCC..",
      "..P.HH....f...",
      "....HH..E.....",
      ".f.........T..",
      "..CCCC.....L..",
      ".T.CCCC.....T.",
      "..............",
    ],
    hints: [
      "Rule 1 already sends the heavy fruit to the Watermelon basket. Which feature makes a banana different from every other fruit?",
      "Sort the table by Roundness: bananas are long, not round. Then sort by Redness to find the tomatoes.",
      "Add: If Roundness < 5 → Banana. Then: If Redness > 5 → Tomato. Keep Otherwise → Green apple.",
    ],
    ai: {
      title: "Features in, label out",
      body:
        "Every classifier, from a spam filter to a crop-disease app, works the same way: it measures features of an example and outputs a label. A spam filter's features might be words and links in an email; its labels are 'spam' and 'not spam'. Choosing good features is half the work.",
      question: "In this lab, which of these is a LABEL rather than a feature?",
      options: ["Weight 150 g", "Banana", "Roundness 8/10"],
      answer: 1,
      why: "Weight and roundness are measurements (features). 'Banana' is the answer the rules give back, so it is the label.",
    },
  },

  // ---------------------------------------------------------------- 2. Practice: if-rule classifier in Python
  {
    kind: "code",
    title: "Fill the Fruit Rule",
    tag: "Practice",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["ml", "logic", "var"],
    mission:
      "Now the rules are Python! Each field gives Nano one fruit as two variables: weight (in grams) and colour (a word like \"red\"). The if/elif rule is almost finished, but one condition is still \"???\". Fill the gap so the right label is printed on all 3 fields, then Nano walks to the flag.",
    learn:
      "An if/elif chain is a classifier: Python checks each condition from the top and the first True one decides the label. Text features are compared with ==, and the words must match exactly.",
    ...trails(
      { moves: "E4", vars: { weight: 120, colour: "yellow" }, out: ["banana"] },
      { moves: "E3", vars: { weight: 70, colour: "green" }, out: ["lime"] },
      { moves: "E5", vars: { weight: 3200, colour: "green" }, out: ["watermelon"] },
    ),
    palette: ["F", "while"],
    conds: ["atFlag"],
    par: 10,
    starter: FRUIT('colour == "???"'),
    solution: FRUIT('colour == "yellow"'),
    mustFail: [FRUIT("weight < 200"), FRUIT('colour == "Yellow"')],
    hints: [
      "Run it and look at field 1: weight is 120 and colour is \"yellow\", but Nano prints lime. Which branch should have caught it?",
      "The banana branch never fires, because no fruit has the colour \"???\". Weight won't work here: limes are light too.",
      "Change the gap to  elif colour == \"yellow\":  with a small y, exactly like the word in the variable.",
    ],
    ai: {
      title: "Why rule order matters",
      body:
        "Hand-written rule systems were the first kind of AI, called expert systems. In the 1970s MYCIN used about 600 if-then rules to suggest treatments for blood infections. Rules are easy to read, but someone has to write and order every single one.",
      question: "A watermelon is green. Why does this program still print watermelon and not lime?",
      options: [
        "Python checks weight > 1000 first, and the first True condition wins",
        "Python checks every branch and prints the last one that fits",
        "Green fruit is always a watermelon",
      ],
      answer: 0,
      why: "In an if/elif chain only the first True branch runs. weight > 1000 is checked before the else, so the heavy green fruit is a watermelon.",
    },
  },

  // ---------------------------------------------------------------- 3. Twist: training vs test examples
  // Closest buildable level: the engine has no hidden maps, so fields 1-2 are the training eggs named in
  // the mission and fields 3-5 are the test eggs. The program runs on all five, and a failed test field
  // is shown with its weight and colour, as the brief asks.
  {
    kind: "code",
    title: "Hen or Duck?",
    tag: "Twist",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["ml", "logic", "var"],
    mission:
      "Nano carries each egg to its pen: the duck pen is to the left of the crossing, the hen pen to the right. Fields 1 and 2 are your training eggs: a duck egg (80 g, white) and a hen egg (55 g, brown). Write a rule that sets label to \"duck\" or \"hen\". Fields 3 to 5 are test eggs your rule has never seen, so make it general!",
    learn:
      "A rule is built from training examples and checked on test examples it has never seen. A rule that memorises the training examples, or uses a feature that only happens to fit them, fails the test. A cut-off in the middle of the gap is safest.",
    ...pen(2, 3, 2, "duck", { weight: 80, colour: "white" }),
    tests: [
      pen(3, 2, 3, "hen", { weight: 55, colour: "brown" }),
      pen(2, 2, 4, "hen", { weight: 50, colour: "white" }),
      pen(4, 4, 2, "duck", { weight: 75, colour: "blue" }),
      pen(3, 3, 3, "hen", { weight: 62, colour: "brown" }),
    ],
    palette: ["F", "L", "R", "while", "ifelse"],
    conds: ["pathAhead", "atFlag"],
    par: 12,
    starter: EGG('# write your rule here: set label to "duck" or "hen"\nlabel = "hen"'),
    solution: EGG(DUCK_IF("weight > 68")),
    mustFail: [
      EGG(DUCK_IF('colour == "white"')),
      EGG(DUCK_IF("weight == 80")),
      EGG(DUCK_IF("weight > 55")),
    ],
    hints: [
      "Two features describe each egg. On the farm, a hen can lay white or brown eggs, so is colour really what makes a duck egg?",
      "Use weight. The duck egg weighed 80 g and the hen egg 55 g. A cut-off right next to 55 or 80 is risky: choose one in the middle of that gap.",
      "Replace label = \"hen\" with  if weight > 68:  label = \"duck\"  else:  label = \"hen\"",
    ],
    ai: {
      title: "Training data and test data",
      body:
        "AI builders split their examples into two groups. The model learns from the training set, then it is scored on a test set it has never seen. A model that scores 100% on training but badly on the test has memorised instead of learned: this is called overfitting.",
      question: "Why are the test eggs kept separate from the training eggs?",
      options: [
        "To check that the rule works on new examples, not just the ones it was built from",
        "Because test eggs are bigger",
        "So the program runs faster",
      ],
      answer: 0,
      why: "A score on examples the rule has already seen says little. Only new examples show whether it will work on the next egg from the farm.",
    },
  },

  // ---------------------------------------------------------------- 4. Debug: the boundary in a rule
  {
    kind: "code",
    title: "The 100 Gram Potato",
    tag: "Debug",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["ml", "logic"],
    mission:
      "The potato grader has a bug! The farm's rule card says: 100 g or more is large, 50 g or more is medium, anything lighter is small. Fields 2 and 3 work, but the potato on field 1 weighs exactly 100 g and gets the wrong label. Find the comparison that is off by one and fix it.",
    learn:
      "Bugs love boundaries. 'or more' means >=, while > leaves the boundary value out. Always test the exact cut-off value as well as values on each side of it.",
    ...trails(
      { moves: "E3 S2", vars: { weight: 100 }, out: ["large"] },
      { moves: "E2 S3 W1", vars: { weight: 70 }, out: ["medium"] },
      { moves: "E4 S1", vars: { weight: 30 }, out: ["small"] },
    ),
    palette: ["F", "R", "while", "if"],
    conds: ["pathAhead", "atFlag"],
    par: 10,
    starter: GRADER("weight > 100"),
    solution: GRADER("weight >= 100"),
    mustFail: [
      GRADER("weight > 100"),
      `if weight >= 50:\n    print("medium")\nelif weight >= 100:\n    print("large")\nelse:\n    print("small")\n\n${DRIVE_TURN}`,
    ],
    hints: [
      "Field 1 prints medium, but the rule card says a 100 g potato is large. Look at the first condition.",
      "Is 100 > 100 True or False? Now compare it with how the medium rule is written on the next line.",
      "Change  if weight > 100:  to  if weight >= 100:  so exactly 100 g counts as large.",
    ],
    ai: {
      title: "Edge cases in real AI",
      body:
        "Real classifiers also make most of their mistakes near the border between two labels. That is why testers pick examples right at the cut-off. A medical app that says 'high risk from 140' must treat a reading of exactly 140 the way the doctors decided.",
      question: "A rule says 'children under 12 ride free'. Which test age catches a > versus >= mix-up best?",
      options: ["5", "12", "40"],
      answer: 1,
      why: "12 is the boundary. Ages far from it give the same answer whichever comparison is used, so only 12 shows whether the rule is right.",
    },
  },

  // ---------------------------------------------------------------- 5. Boss: fixing data bias
  // Hidden rule: corn seedlings have wide leaves (leaf width above 5); rice seedlings are narrow.
  // Nano starts with 11 rice examples (one of them really a corn plant) and only 1 corn example,
  // so with k = 3 the rice examples outvote corn almost everywhere.
  {
    kind: "train",
    title: "The Lopsided Seed Bank",
    tag: "Boss",
    theme: "farm",
    mission:
      "Nano must sort young plants into corn and rice before planting day. But its examples are lopsided: 11 rice plants and only 1 corn plant, and one 'rice' plant was labelled by mistake. Now Nano calls almost everything rice! Fix the wrong label and add corn examples until every test plant is right.",
    learn:
      "When one group has far more examples than another, the AI learns to guess the big group. Balanced, correctly labelled data makes fair predictions for every group.",
    axes: { x: "Leaf width", y: "Stem thickness" },
    classes: [
      { id: "rice", label: "Rice", color: "#c5e1a5" },
      { id: "corn", label: "Corn", color: "#fbc02d" },
    ],
    k: 3,
    start: [
      { x: 1, y: 2, c: "rice" },
      { x: 2, y: 4, c: "rice" },
      { x: 1, y: 6, c: "rice" },
      { x: 3, y: 3, c: "rice" },
      { x: 2, y: 8, c: "rice" },
      { x: 4, y: 5, c: "rice" },
      { x: 3, y: 7, c: "rice" },
      { x: 4, y: 2, c: "rice" },
      { x: 1, y: 9, c: "rice" },
      { x: 3, y: 1, c: "rice" },
      { x: 6, y: 6, c: "rice" },
      { x: 9, y: 8, c: "corn" },
    ],
    test: [
      { x: 2, y: 3, c: "rice" },
      { x: 3, y: 6, c: "rice" },
      { x: 1, y: 1, c: "rice" },
      { x: 4, y: 8, c: "rice" },
      { x: 6, y: 3, c: "corn" },
      { x: 7, y: 7, c: "corn" },
      { x: 8, y: 5, c: "corn" },
      { x: 6, y: 9, c: "corn" },
    ],
    target: 1,
    maxAdd: 4,
    canRelabel: true,
    solution: {
      relabel: [{ i: 10, c: "corn" }],
      add: [
        { x: 7, y: 3, c: "corn" },
        { x: 6, y: 4, c: "corn" },
        { x: 8, y: 6, c: "corn" },
        { x: 7, y: 9, c: "corn" },
      ],
    },
    heights: [
      "...............",
      ".1111111111111.",
      ".1111111111111.",
      ".1112221111111.",
      ".1112221111111.",
      ".1111111111111.",
      ".1111111111111.",
      ".1111111111123.",
      ".1111111111111.",
      "...............",
    ],
    objects: [
      "...............",
      ".CCCC.T..CCCC..",
      ".CCCC....CCCC..",
      "....HHH.....f..",
      ".P..HHH...E....",
      "...........T...",
      ".CCCCC.CCCCC...",
      ".CCCCC.CCCCC.L.",
      ".T.........f...",
      "...............",
    ],
    hints: [
      "Press Test Nano. Which plants does it get wrong? Count how many rice examples and corn examples Nano has.",
      "One plant with wide leaves (leaf width 6) is labelled rice, but every wide-leaved plant is corn. Fix it, then add corn examples where the wide-leaved test plants are.",
      "Relabel the plant at leaf width 6, stem 6 to Corn. Add Corn at (7, 3), (6, 4), (8, 6) and (7, 9). The first number is leaf width.",
    ],
    ai: {
      title: "When data judges people",
      body:
        "In 2018 the Gender Shades study tested face-analysis apps from big companies. They were almost perfect for light-skinned men but made far more mistakes for darker-skinned women. A big reason: faces like theirs were rare in the data used to build and test such apps. Apps that help choose job applicants or check loans can be unfair in the same way.",
      question: "Why is lopsided training data worse in an app that judges people than in a corn sorter?",
      options: [
        "Its mistakes fall mostly on one group of people, who may lose a job, a loan or their freedom",
        "People are harder to photograph than plants",
        "It isn't worse: a mistake is a mistake",
      ],
      answer: 0,
      why: "A biased corn sorter wastes some seeds. A biased people app treats a whole group unfairly again and again, which is why builders must check that every group is well represented and test each group separately.",
    },
  },
];
