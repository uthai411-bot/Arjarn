// Island 27 "Basket Barn" (G1, island 7 of 8: Little Bots 1: Steps in Order).
// Topic: Sort things by one attribute (colour, shape, size) with a picture rule
// Strands: DAT, AI, MTH. Theme: farm. Full brief: docs/botopia-islands.json ("27").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 27.
//   1. Tutorial (sort, faded-copy): Sort lab in picture mode: features are 0/1 icons (isRed, isRound, isBig), rules shown as icons, 6 items. The ghost builds 'red to the left basket'; the child repeats it with a new fruit set.
//   2. Practice (sort, write-program): Round vs long vegetables: pick the shape icon to make one rule that sorts 6 items.
//   3. Twist (sort, write-program): The same fruits must now be sorted by size and the old colour rule fails. Swap the attribute. The voiced AI card asks which basket has more.
//   4. Debug (sort, fix-bug): The given rule sends green apples into the red basket because its colour icon is wrong. Tap the rule and fix it.
//   5. Boss (sort, mini-project): Harvest day: about 8 items into 3 baskets (red fruit, green fruit, everything else) with 2 rules in the right order.
import type { AiCard, LevelDef } from "../levels.ts";

const card = (title: string, body: string, question: string, options: string[], answer: number, why: string): AiCard => ({
  title,
  body,
  question,
  options,
  answer,
  why,
});

// Picture features (0 = no, 1 = yes). Every rule is "has it" (> 0) or "doesn't have it" (< 1).
const RED = { id: "red", label: "🔴 red", unit: "", step: 1, min: 0, max: 1 };
const GREEN = { id: "green", label: "🟢 green", unit: "", step: 1, min: 0, max: 1 };
const ROUND = { id: "round", label: "⚪ round", unit: "", step: 1, min: 0, max: 1 };
const BIG = { id: "big", label: "🐘 big", unit: "", step: 1, min: 0, max: 1 };
const ANIMAL = { id: "animal", label: "🐾 animal", unit: "", step: 1, min: 0, max: 1 };

export const ISLAND_27: LevelDef[] = [
  // 1. Tutorial. Adapted: the sort lab has no ghost player, so the "ghost" example is shown in the
  // mission and hints ("red goes to the left basket"), and the starter is faded: the Else basket is
  // already set, and the child only adds the one rule. New rules start on the first feature (round),
  // so the child must tap the picture to pick red, which is the copying step.
  {
    little: true,
    kind: "sort",
    title: "Red to the Left",
    tag: "Tutorial",
    theme: "farm",
    mission: "Nano's rule: red fruit goes in the left basket. Now you make the same rule for these fruits!",
    learn: "A sorting rule looks at one thing, like red.",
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
      ".T..f.T.",
      ".P....C.",
      "..E...C.",
      ".f..T...",
      "........",
    ],
    features: [ROUND, RED, BIG],
    baskets: [
      { id: "left", label: "Left basket", emoji: "👈" },
      { id: "right", label: "Right basket", emoji: "👉" },
    ],
    items: [
      { name: "apple", emoji: "🍎", f: { round: 1, red: 1, big: 1 }, truth: "left" },
      { name: "strawberry", emoji: "🍓", f: { round: 0, red: 1, big: 0 }, truth: "left" },
      { name: "cherries", emoji: "🍒", f: { round: 1, red: 1, big: 0 }, truth: "left" },
      { name: "banana", emoji: "🍌", f: { round: 0, red: 0, big: 1 }, truth: "right" },
      { name: "blueberries", emoji: "🫐", f: { round: 1, red: 0, big: 0 }, truth: "right" },
      { name: "pear", emoji: "🍐", f: { round: 0, red: 0, big: 1 }, truth: "right" },
    ],
    target: 1,
    maxRules: 1,
    starter: { rules: [], otherwise: "right" },
    solution: { rules: [{ feat: "red", op: ">", val: 0, basket: "left" }], otherwise: "right" },
    hints: [
      "Look at the fruits. Which ones are red?",
      "Tap + Rule. Then tap the picture until you see 🔴.",
      "If 🔴 ✅ go to 👈. Else go to 👉.",
    ],
    ai: card(
      "Machines follow rules",
      "A sorting machine does just what its rule says. You make the rule, and the machine follows it.",
      "Who made the sorting rule?",
      ["🧒 You did", "🍎 The apple"],
      0,
      "You made the rule. The machine only follows it, step by step.",
    ),
  },

  // 2. Practice: sort by shape. New rules start on green, so the child has to find the shape picture.
  {
    little: true,
    kind: "sort",
    title: "Round or Long?",
    tag: "Practice",
    theme: "farm",
    mission: "Pack the farm food! Round ones go in one box. Long ones go in the other box. Make one rule.",
    learn: "We can sort by shape, not just by colour.",
    heights: [
      "..........",
      ".11111111.",
      ".11111111.",
      ".11111111.",
      ".11111111.",
      ".11111111.",
      "..........",
    ],
    objects: [
      "..........",
      ".CCC.CCC..",
      "..........",
      ".CCC.CCCT.",
      "..........",
      ".P.E...ff.",
      "..........",
    ],
    features: [GREEN, BIG, ROUND],
    baskets: [
      { id: "round", label: "Round box", emoji: "⭕" },
      { id: "long", label: "Long box", emoji: "📏" },
    ],
    items: [
      { name: "tomato", emoji: "🍅", f: { green: 0, big: 0, round: 1 }, truth: "round" },
      { name: "onion", emoji: "🧅", f: { green: 0, big: 0, round: 1 }, truth: "round" },
      { name: "melon", emoji: "🍈", f: { green: 1, big: 1, round: 1 }, truth: "round" },
      { name: "carrot", emoji: "🥕", f: { green: 0, big: 0, round: 0 }, truth: "long" },
      { name: "cucumber", emoji: "🥒", f: { green: 1, big: 0, round: 0 }, truth: "long" },
      { name: "corn", emoji: "🌽", f: { green: 0, big: 1, round: 0 }, truth: "long" },
    ],
    target: 1,
    maxRules: 1,
    starter: { rules: [], otherwise: "long" },
    solution: { rules: [{ feat: "round", op: ">", val: 0, basket: "round" }], otherwise: "long" },
    hints: [
      "Is a carrot round or long? Is a tomato round or long?",
      "Colour will not help here. Look for the shape picture.",
      "Tap + Rule. Pick ⚪. If ⚪ ✅ go to ⭕. Else go to 📏.",
    ],
    ai: card(
      "Farm sorting machines",
      "Big farms have sorting machines. A camera looks at each fruit or veggie, and a rule says which box it goes in.",
      "What does the machine use to look?",
      ["📷 A camera", "👃 A nose"],
      0,
      "A camera takes a picture of each one. Then the rule picks the box.",
    ),
  },

  // 3. Twist: the fruits from level 1 (plus a pineapple) are sorted by size, and the old colour rule fails.
  {
    little: true,
    kind: "sort",
    title: "Big Job, Small Job",
    tag: "Twist",
    theme: "farm",
    mission: "Same fruits, new job! Big fruit goes in the big basket. The old red rule is wrong now. Change it!",
    learn: "A new job can need a new thing to look at.",
    heights: [
      ".........",
      "...111...",
      "..11111..",
      ".1111111.",
      ".1112111.",
      ".1111111.",
      "..11111..",
      "...111...",
      ".........",
    ],
    objects: [
      ".........",
      "...T.T...",
      "..T...T..",
      ".T..P..T.",
      "....E....",
      ".T.....T.",
      "..T.f.T..",
      "...f.f...",
      ".........",
    ],
    features: [RED, ROUND, BIG],
    baskets: [
      { id: "big", label: "Big basket", emoji: "🐘" },
      { id: "small", label: "Small basket", emoji: "🐭" },
    ],
    items: [
      { name: "apple", emoji: "🍎", f: { red: 1, round: 1, big: 1 }, truth: "big" },
      { name: "strawberry", emoji: "🍓", f: { red: 1, round: 0, big: 0 }, truth: "small" },
      { name: "cherries", emoji: "🍒", f: { red: 1, round: 1, big: 0 }, truth: "small" },
      { name: "banana", emoji: "🍌", f: { red: 0, round: 0, big: 1 }, truth: "big" },
      { name: "blueberries", emoji: "🫐", f: { red: 0, round: 1, big: 0 }, truth: "small" },
      { name: "pear", emoji: "🍐", f: { red: 0, round: 0, big: 1 }, truth: "big" },
      { name: "pineapple", emoji: "🍍", f: { red: 0, round: 0, big: 1 }, truth: "big" },
    ],
    target: 1,
    maxRules: 1,
    starter: { rules: [{ feat: "red", op: ">", val: 0, basket: "big" }], otherwise: "small" },
    solution: { rules: [{ feat: "big", op: ">", val: 0, basket: "big" }], otherwise: "small" },
    hints: [
      "Tap Sort! Is the strawberry big? Where did it go?",
      "Red is not the same as big. Tap the 🔴 picture.",
      "Tap until you see 🐘. If 🐘 ✅ go to the 🐘 basket.",
    ],
    ai: card(
      "Machines can count",
      "A sorting machine can count what it sorts. Counting tells the farmer what she has.",
      "Which basket has more?",
      ["🐘 Big", "🐭 Small", "🤝 Same"],
      0,
      "The big basket has 4 fruits. The small basket has 3. 4 is more than 3!",
    ),
  },

  // 4. Debug: the rule looks at green instead of red, so green apples land in the red basket.
  {
    little: true,
    kind: "sort",
    title: "Wrong Colour Rule",
    tag: "Debug",
    theme: "farm",
    mission: "Oh no! Green apples land in the red basket. One picture in the rule is wrong. Can you fix it?",
    learn: "One wrong picture in a rule sends things to the wrong basket.",
    heights: [
      "........",
      ".111111.",
      ".122221.",
      ".122221.",
      ".111111.",
      ".111111.",
      "........",
    ],
    objects: [
      "........",
      ".T....T.",
      "..HHHH..",
      "..H..H..",
      ".P....C.",
      "...E..C.",
      "........",
    ],
    features: [RED, GREEN, ROUND],
    baskets: [
      { id: "redb", label: "Red basket", emoji: "🟥" },
      { id: "greenb", label: "Green basket", emoji: "🟩" },
    ],
    items: [
      { name: "red apple", emoji: "🍎", f: { red: 1, green: 0, round: 1 }, truth: "redb" },
      { name: "green apple", emoji: "🍏", f: { red: 0, green: 1, round: 1 }, truth: "greenb" },
      { name: "cherries", emoji: "🍒", f: { red: 1, green: 0, round: 1 }, truth: "redb" },
      { name: "pear", emoji: "🍐", f: { red: 0, green: 1, round: 0 }, truth: "greenb" },
      { name: "strawberry", emoji: "🍓", f: { red: 1, green: 0, round: 0 }, truth: "redb" },
      { name: "cucumber", emoji: "🥒", f: { red: 0, green: 1, round: 0 }, truth: "greenb" },
      { name: "tomato", emoji: "🍅", f: { red: 1, green: 0, round: 1 }, truth: "redb" },
      { name: "broccoli", emoji: "🥦", f: { red: 0, green: 1, round: 0 }, truth: "greenb" },
    ],
    target: 1,
    maxRules: 1,
    starter: { rules: [{ feat: "green", op: ">", val: 0, basket: "redb" }], otherwise: "greenb" },
    solution: { rules: [{ feat: "red", op: ">", val: 0, basket: "redb" }], otherwise: "greenb" },
    hints: [
      "Tap Sort! Where do the green apples go?",
      "The rule sends to 🟥. Which colour picture does it look at?",
      "Tap 🟢 until it shows 🔴. If 🔴 ✅ go to 🟥.",
    ],
    ai: card(
      "People fix rules",
      "A sorting machine does not know when its rule is wrong. It just sorts wrong again and again.",
      "The machine sorts wrong. Who can fix it?",
      ["🧒 A person", "🧺 The basket"],
      0,
      "People check the work and fix the rule. Then the machine sorts right.",
    ),
  },

  // 5. Boss: 3 baskets, 2 rules, and the order matters. Red and green fruit never overlap, so on its own
  // the order would not matter. Adapted: a ladybug (red), a frog (green) and a hen hopped into the
  // harvest, so a colour rule on top would put the ladybug or frog with the fruit: the "animal" rule must
  // go first, and Else becomes the green fruit basket. The everything-else items are all animals so the
  // boss needs only "has it" rules (the 🚫 "doesn't have it" switch is never taught on this island).
  {
    little: true,
    kind: "sort",
    title: "Harvest Day",
    tag: "Boss",
    theme: "farm",
    mission: "Harvest day! Red fruit, green fruit, and the rest. Some animals hopped in too! Use 2 rules.",
    learn: "Nano reads the top rule first, so put the right rule on top.",
    heights: [
      "............",
      ".1111111111.",
      ".1111111111.",
      ".1111221111.",
      ".1111221111.",
      ".1111111111.",
      ".1111111111.",
      ".1111111111.",
      "............",
    ],
    objects: [
      "............",
      ".T.CCC.CCC..",
      "...CCC.CCC..",
      ".P..........",
      "......HH..T.",
      "..E.........",
      ".ff.CCC.CCC.",
      ".T..CCC.CCC.",
      "............",
    ],
    features: [RED, GREEN, ANIMAL],
    baskets: [
      { id: "redf", label: "Red fruit", emoji: "🟥" },
      { id: "greenf", label: "Green fruit", emoji: "🟩" },
      { id: "other", label: "Everything else", emoji: "🧺" },
    ],
    items: [
      { name: "apple", emoji: "🍎", f: { red: 1, green: 0, animal: 0 }, truth: "redf" },
      { name: "strawberry", emoji: "🍓", f: { red: 1, green: 0, animal: 0 }, truth: "redf" },
      { name: "cherries", emoji: "🍒", f: { red: 1, green: 0, animal: 0 }, truth: "redf" },
      { name: "green apple", emoji: "🍏", f: { red: 0, green: 1, animal: 0 }, truth: "greenf" },
      { name: "pear", emoji: "🍐", f: { red: 0, green: 1, animal: 0 }, truth: "greenf" },
      { name: "ladybug", emoji: "🐞", f: { red: 1, green: 0, animal: 1 }, truth: "other" },
      { name: "frog", emoji: "🐸", f: { red: 0, green: 1, animal: 1 }, truth: "other" },
      { name: "hen", emoji: "🐔", f: { red: 0, green: 0, animal: 1 }, truth: "other" },
    ],
    target: 1,
    maxRules: 2,
    starter: { rules: [], otherwise: "other" },
    solution: {
      rules: [
        { feat: "animal", op: ">", val: 0, basket: "other" },
        { feat: "red", op: ">", val: 0, basket: "redf" },
      ],
      otherwise: "greenf",
    },
    hints: [
      "The ladybug is red. Is it a red fruit? Watch out!",
      "Animals go to 🧺. Nano reads the top rule first.",
      "1: If 🐾 ✅ go to 🧺. 2: If 🔴 ✅ go to 🟥. Else 🟩.",
    ],
    ai: card(
      "Learning from examples",
      "We gave Nano rules. Some machines learn from examples instead. They see lots of apples and find the rule.",
      "What helps a machine learn what an apple is?",
      ["🍎 Many apples", "😴 Sleeping"],
      0,
      "Machines that learn look at lots of examples. More good examples help them learn better.",
    ),
  },
];
