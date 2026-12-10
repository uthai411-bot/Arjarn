// Island 84 "Decision Tree Grove" (G8, island 10 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: Decision trees as nested ifs, and accuracy as correct out of total
// Strands: AI, ALG, DAT, IMP. Theme: forest. Full brief: docs/botopia-islands.json ("84").
// Levels:
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a 'will it rain?' tree as nested if/else on cloudy and windy. Predict the labels for 3 example days. The learn card shows a worked 'which question splits best' count.
//   2. Practice (py2, write-program): classify(legs, wings) returns 'bird', 'insect' or 'mammal'; run it on a list of tuples and print the labels and accuracy.
//   3. Twist (chat, test-cases): Chat lab: a ranger chatbot meets tricky sentences ('I am not happy'). The target is below 100% on purpose; the AI card asks why rules miss meaning.
//   4. Debug (py2, fix-bug): A tree has two branches swapped, so accuracy over 8 examples prints 5/8. Trace which fail and fix it to 8/8.
//   5. Boss (py2, mini-project): For each feature, count how many examples a one-question tree gets right with a majority label; print the best feature and its accuracy.
// Notes: map data is JSON, so the "list of tuples" in level 2 arrives as a list of small lists
// ([name, legs, wings, label]); Python unpacks them exactly like tuples. In the py2 levels Nano also
// walks one step per correct answer, so the road checks the count as well as the printed lines.
import type { LevelDef } from "../levels.ts";
import { trail, trails } from "./trail.ts";

const RAIN_TREE =
  'def weather(cloudy, windy):\n    if cloudy:\n        if windy:\n            return "storm"\n        else:\n            return "rain"\n    else:\n        return "dry"\n\nprint(weather(True, False))\nprint(weather(False, True))\nprint(weather(True, True))';

const ANIMALS_HEAD = "\n\ncorrect = 0\nfor name, legs, wings, truth in animals:\n    label = classify(legs, wings)\n    print(name, label)\n";
const ANIMALS_TAIL = '\nprint(correct, "out of", len(animals))\nright()\nwhile not at_flag():\n    forward()';
const COUNT_RIGHT = "    if label == truth:\n        correct += 1\n        forward()";

const TRAIL_TREE = (closedWhenWindy: boolean) =>
  `def trail_sign(rain, wind):\n    if rain > 5:\n        if wind > 3:\n            return "${closedWhenWindy ? "closed" : "muddy"}"\n        else:\n            return "${closedWhenWindy ? "muddy" : "closed"}"\n    else:\n        if wind > 3:\n            return "windy"\n        else:\n            return "open"`;
const TRAIL_LOOP =
  '\n\ncorrect = 0\nfor rain, wind, truth in days:\n    guess = trail_sign(rain, wind)\n    print(rain, wind, guess)\n    if guess == truth:\n        correct += 1\nprint(f"{correct}/{len(days)}")\nfor i in range(correct):\n    forward()\nleft()\nwhile not at_flag():\n    forward()';

const BEST_TAIL = 'print("best:", best, f"{best_score}/{len(examples)}")\nfor i in range(best_score):\n    forward()\nright()\nwhile not at_flag():\n    forward()';
const ex = (feats: string[], vals: number[], label: string) => {
  const e: Record<string, boolean | string> = {};
  feats.forEach((f, i) => (e[f] = vals[i] === 1));
  e.label = label;
  return e;
};
const NIGHTS1 = ["moon", "rain", "quiet"];
const NIGHTS2 = ["wind", "moon", "warm"];
const NIGHTS3 = ["cold", "rain", "moon", "quiet"];

export const ISLAND_84: LevelDef[] = [
  {
    kind: "predict",
    title: "Will It Rain?",
    tag: "Tutorial",
    theme: "forest",
    mission:
      "Welcome to Decision Tree Grove! The rangers use a tiny decision tree to guess the weather. It asks 'Is it cloudy?' first, and only on cloudy days asks 'Is it windy?'. Read it and predict the three lines it prints.",
    learn:
      "A decision tree is nested ifs: each if asks one question and each branch leads to the next question or a label. To choose the first question, count: on 10 past days, 'cloudy?' sorted 8 right but 'windy?' only 6, so cloudy goes first.",
    view: "py2",
    program: RAIN_TREE,
    ask: "output",
    question: "What will the three print( ) lines show? Write one label per line.",
    ...trail({ moves: "E3 S2 E2" }),
    hints: [
      "Take one day at a time. Start at the top question, if cloudy, and follow only the branch that matches.",
      "Day 2 is weather(False, True): it is not cloudy, so the tree jumps straight to the else at the bottom. The windy question is never asked!",
      "Day 1 is cloudy but not windy, day 2 is not cloudy, and day 3 is cloudy and windy. Read the label at the end of each path.",
    ],
    ai: {
      title: "A tree shows its reasons",
      body:
        "A decision tree is easy to check: you can follow the questions from the top and see exactly why it gave an answer. Big AI chatbots work very differently. They can't show a clear path like this, so their answers need checking in other ways.",
      question: "The tree says 'storm' for a day. How can you find out why?",
      options: ["Follow the questions from the top down to the label", "You can't: the reason is hidden", "Run it again until it says something else"],
      answer: 0,
      why: "Every answer of a decision tree comes from one path of questions. Following that path tells you exactly which answers led to 'storm'.",
    },
  },
  {
    kind: "code",
    title: "Legs and Wings",
    tag: "Practice",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["logic", "param", "list"],
    mission:
      "Grove scientists log every animal as [name, legs, wings, label]. Write classify(legs, wings) as a tree of nested if/else that returns 'insect' (6 legs), 'bird' (wings) or 'mammal'. Careful: some insects have wings too, so pick the first question wisely! Then count the right guesses: step forward for each one.",
    learn:
      "Accuracy = correct ÷ total. Count the examples where the tree's label matches the real label, then print it as 'correct out of total'. A good tree can still miss strange cases, like a bat.",
    ...trails(
      {
        moves: "E5 S2",
        branches: [{ at: 5, moves: "E2" }],
        vars: {
          animals: [
            ["bee", 6, 4, "insect"],
            ["sparrow", 2, 2, "bird"],
            ["dog", 4, 0, "mammal"],
            ["ant", 6, 0, "insect"],
            ["bat", 2, 2, "mammal"],
            ["owl", 2, 2, "bird"],
          ],
        },
        out: ["bee insect", "sparrow bird", "dog mammal", "ant insect", "bat bird", "owl bird", "5 out of 6"],
      },
      {
        moves: "S7 W2",
        branches: [{ at: 7, moves: "S2" }],
        vars: {
          animals: [
            ["fly", 6, 2, "insect"],
            ["cat", 4, 0, "mammal"],
            ["eagle", 2, 2, "bird"],
            ["beetle", 6, 4, "insect"],
            ["penguin", 2, 2, "bird"],
            ["cow", 4, 0, "mammal"],
            ["human", 2, 0, "mammal"],
          ],
        },
        out: ["fly insect", "cat mammal", "eagle bird", "beetle insect", "penguin bird", "cow mammal", "human mammal", "7 out of 7"],
      },
      {
        moves: "N4 E3",
        branches: [{ at: 4, moves: "N2" }],
        vars: {
          animals: [
            ["butterfly", 6, 4, "insect"],
            ["horse", 4, 0, "mammal"],
            ["fruit bat", 2, 2, "mammal"],
            ["duck", 2, 2, "bird"],
            ["ladybird", 6, 4, "insect"],
          ],
        },
        out: ["butterfly insect", "horse mammal", "fruit bat bird", "duck bird", "ladybird insect", "4 out of 5"],
      },
    ),
    palette: ["F", "R", "rep", "while", "if", "fn"],
    par: 19,
    starter:
      'def classify(legs, wings):\n    return "mammal"  # build the tree: ask about legs and wings' +
      ANIMALS_HEAD +
      "    # if label is the real label: add 1 to correct and step forward()\n" +
      ANIMALS_TAIL,
    solution:
      'def classify(legs, wings):\n    if legs == 6:\n        return "insect"\n    else:\n        if wings > 0:\n            return "bird"\n        else:\n            return "mammal"' +
      ANIMALS_HEAD +
      COUNT_RIGHT +
      ANIMALS_TAIL,
    mustFail: [
      // questions in the wrong order: a bee has wings, so it is called a bird
      'def classify(legs, wings):\n    if wings > 0:\n        return "bird"\n    if legs == 6:\n        return "insect"\n    return "mammal"' +
        ANIMALS_HEAD +
        COUNT_RIGHT +
        ANIMALS_TAIL,
      // only one question: every insect becomes a bird or a mammal
      'def classify(legs, wings):\n    if wings > 0:\n        return "bird"\n    return "mammal"' + ANIMALS_HEAD + COUNT_RIGHT + ANIMALS_TAIL,
    ],
    hints: [
      "The order of the questions matters. A bee has 6 legs AND wings. Which question must come first so it ends up as an insect?",
      "Ask  if legs == 6:  first and return \"insect\". In its else branch, ask  if wings > 0:  and return \"bird\", or else \"mammal\".",
      "In the loop add:  if label == truth:  and inside it  correct += 1  and  forward()",
    ],
    ai: {
      title: "Accuracy is not perfection",
      body:
        "Your tree scored 5 out of 6: it called the bat a bird. AI systems are measured the same way, by accuracy on examples. Even a very accurate AI is sometimes wrong, and it gives a wrong answer in the same confident way as a right one.",
      question: "A chatbot is right 95% of the time. You ask it 40 questions. About how many answers could be wrong?",
      options: ["None", "About 2", "About 20"],
      answer: 1,
      why: "95% right means 5% wrong, and 5% of 40 is 2. That's why it is smart to double-check anything important.",
    },
  },
  {
    kind: "chat",
    title: "The Ranger Bot",
    tag: "Twist",
    theme: "forest",
    mission:
      "The grove's ranger bot answers visitors. Give each intent keywords so it spots happy visitors, complaints and lost hikers. Some test sentences are tricky on purpose, so 80% is enough to win. Can you see which ones no keyword can fix?",
    learn:
      "A keyword bot matches words, not meaning. 'I am not happy' contains 'happy', so the bot thinks the visitor is pleased. Rules work for plain sentences but miss negation and sarcasm.",
    heights: [
      "............",
      ".1111111111.",
      ".1111111111.",
      ".1112211111.",
      ".1112211111.",
      ".1111111111.",
      ".1111111111.",
      "..11....112.",
      "............",
    ],
    objects: [
      "............",
      ".TT..T...TT.",
      ".T.......f..",
      "...HH..P....",
      "...HH.......",
      ".f...E....T.",
      ".T.......TT.",
      "..TT....T.L.",
      "............",
    ],
    intents: [
      { id: "happy", label: "Happy visitor", reply: "Glad you like it! Try the Owl Trail next." },
      { id: "complain", label: "Complaint", reply: "Sorry about that! A ranger will fix it." },
      { id: "lost", label: "Lost hiker", reply: "Stay where you are. A ranger is coming to find you." },
      { id: "unknown", label: "I don't understand", reply: "Sorry, can you say that another way?" },
    ],
    train: [
      { text: "I am so happy here!", intent: "happy" },
      { text: "This forest is great.", intent: "happy" },
      { text: "I love the tall trees.", intent: "happy" },
      { text: "The path is bad and muddy.", intent: "complain" },
      { text: "I am sad, the bins are full.", intent: "complain" },
      { text: "Help, I am lost!", intent: "lost" },
      { text: "I can't find my way back.", intent: "lost" },
      { text: "Where is the exit?", intent: "lost" },
    ],
    test: [
      { text: "We are happy campers!", intent: "happy" },
      { text: "The waterfall is great!", intent: "happy" },
      { text: "I love this place.", intent: "happy" },
      { text: "The toilets are bad.", intent: "complain" },
      { text: "I feel sad about the litter.", intent: "complain" },
      { text: "I think we are lost near the lake.", intent: "lost" },
      { text: "We can't find the exit.", intent: "lost" },
      { text: "I am not happy.", intent: "complain" },
      { text: "The trail is not bad at all!", intent: "happy" },
      { text: "Is the cafe open on Sunday?", intent: "unknown" },
    ],
    start: { happy: ["happy"], complain: [], lost: ["lost"] },
    target: 0.8,
    maxWords: 8,
    solution: { happy: ["happy", "great", "love"], complain: ["bad", "sad"], lost: ["lost", "find", "exit"] },
    hints: [
      "Read the training messages. Which words show up when people are pleased, cross or lost?",
      "Happy visitor needs words like happy, great and love. Now find two words for Complaint and two more for Lost hiker in the training lines.",
      "Lost hiker: lost, find, exit. Now press Test: 'I am not happy' and 'not bad at all' still go wrong, and that is the lesson.",
    ],
    ai: {
      title: "Words are not meaning",
      body:
        "Your bot sees the word 'happy' and replies happily, even to 'I am not happy'. It matches words without understanding them. Modern AI chatbots handle sentences like this much better, but they can still misunderstand you or make things up, and they sound sure either way.",
      question: "Why does the ranger bot reply 'Glad you like it!' to 'I am not happy'?",
      options: [
        "It only matches words, so it misses that 'not' flips the meaning",
        "It is being rude on purpose",
        "The visitor typed the sentence wrongly",
      ],
      answer: 0,
      why: "The keyword 'happy' is in the sentence, so the rule fires. The rule can't see that 'not' changes the meaning. Spotting mistakes like this is how you learn not to trust a bot blindly.",
    },
  },
  {
    kind: "code",
    title: "Swapped Signs",
    tag: "Debug",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["logic", "param", "list", "string"],
    mission:
      "trail_sign(rain, wind) picks the sign for each trail: closed, muddy, windy or open. Rangers checked 8 real days and the tree only gets 5/8, so Nano stops too early. Run it, compare each guess with the days list, find the two swapped labels and fix it to 8/8.",
    learn:
      "Debug a tree with its mistakes: list the examples it gets wrong and look for what they share. Here every wrong day has rain above 5, so the bug is in that branch.",
    ...trails(
      {
        moves: "E8 N2",
        branches: [{ at: 8, moves: "E2" }],
        vars: {
          days: [
            [8, 5, "closed"],
            [2, 1, "open"],
            [7, 1, "muddy"],
            [3, 6, "windy"],
            [1, 2, "open"],
            [9, 7, "closed"],
            [4, 5, "windy"],
            [0, 0, "open"],
          ],
        },
        out: ["8 5 closed", "2 1 open", "7 1 muddy", "3 6 windy", "1 2 open", "9 7 closed", "4 5 windy", "0 0 open", "8/8"],
      },
      {
        moves: "S6 E3",
        branches: [{ at: 6, moves: "S2" }],
        vars: {
          days: [
            [6, 2, "muddy"],
            [2, 8, "windy"],
            [10, 4, "closed"],
            [5, 5, "windy"],
            [3, 3, "open"],
            [7, 9, "closed"],
          ],
        },
        out: ["6 2 muddy", "2 8 windy", "10 4 closed", "5 5 windy", "3 3 open", "7 9 closed", "6/6"],
      },
      {
        moves: "W7 S2",
        branches: [{ at: 7, moves: "W2" }],
        vars: {
          days: [
            [9, 2, "muddy"],
            [1, 1, "open"],
            [6, 6, "closed"],
            [2, 4, "windy"],
            [8, 3, "muddy"],
            [0, 9, "windy"],
            [4, 0, "open"],
          ],
        },
        out: ["9 2 muddy", "1 1 open", "6 6 closed", "2 4 windy", "8 3 muddy", "0 9 windy", "4 0 open", "7/7"],
      },
    ),
    palette: ["F", "L", "rep", "while", "ifelse", "fn"],
    par: 23,
    starter: TRAIL_TREE(false) + TRAIL_LOOP,
    solution: TRAIL_TREE(true) + TRAIL_LOOP,
    mustFail: [
      // swapping the wrong pair: the dry branch was already right
      'def trail_sign(rain, wind):\n    if rain > 5:\n        if wind > 3:\n            return "muddy"\n        else:\n            return "closed"\n    else:\n        if wind > 3:\n            return "open"\n        else:\n            return "windy"' +
        TRAIL_LOOP,
      // "rainy means closed": deleting the wind question instead of fixing it
      'def trail_sign(rain, wind):\n    if rain > 5:\n        return "closed"\n    else:\n        if wind > 3:\n            return "windy"\n        else:\n            return "open"' +
        TRAIL_LOOP,
    ],
    hints: [
      "Press Run and read the printed lines. Each one is rain, wind and the guess. Which days in the list get a different label?",
      "The wrong days are 8 5, 7 1 and 9 7: all have rain above 5. Look only at the branch under  if rain > 5.",
      "Heavy rain AND strong wind should close the trail; heavy rain alone makes it muddy. Swap \"muddy\" and \"closed\" on lines 4 and 6.",
    ],
    ai: {
      title: "Confident and wrong",
      body:
        "The buggy tree never warned you. It printed 'muddy' for a stormy day as calmly as every right answer. AI writing tools can do the same: they sometimes invent facts, names or numbers that sound true. People call this 'hallucinating'.",
      question: "An AI tells you the big oak in your town is 900 years old. What is the best next step?",
      options: ["Share it right away", "Check a trusted source, like the park's website or a ranger", "Believe it because it sounds very sure"],
      answer: 1,
      why: "Sounding sure is not proof. Checking a trusted source is like comparing the tree's guesses with the real labelled days.",
    },
  },
  {
    kind: "code",
    title: "The Best First Question",
    tag: "Boss",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["dict", "list", "logic", "ml"],
    mission:
      "Owl watchers logged nights in examples: each is a dictionary like {\"moon\": True, \"rain\": False, \"quiet\": True, \"label\": \"owl\"}. For each feature, build a one-question tree: split the nights by True and False and give each side its most common label. Print each score, then the best feature with its score. Nano walks one step for each night the best question gets right.",
    learn:
      "A one-question tree gets right the majority label on each side of the split, so score = (biggest label count where the answer is True) + (biggest label count where it is False). The feature with the highest score is the best first question.",
    ...trails(
      {
        moves: "E9 S2",
        branches: [{ at: 9, moves: "E2" }],
        vars: {
          features: NIGHTS1,
          examples: [
            ex(NIGHTS1, [0, 0, 1], "owl"),
            ex(NIGHTS1, [1, 0, 1], "owl"),
            ex(NIGHTS1, [0, 1, 0], "none"),
            ex(NIGHTS1, [1, 1, 0], "none"),
            ex(NIGHTS1, [0, 0, 1], "owl"),
            ex(NIGHTS1, [1, 0, 0], "owl"),
            ex(NIGHTS1, [0, 1, 0], "none"),
            ex(NIGHTS1, [1, 1, 0], "none"),
            ex(NIGHTS1, [0, 0, 1], "owl"),
            ex(NIGHTS1, [1, 1, 0], "owl"),
          ],
        },
        out: ["moon 6/10", "rain 9/10", "quiet 8/10", "best: rain 9/10"],
      },
      {
        moves: "S7 W2",
        branches: [{ at: 7, moves: "S2" }],
        vars: {
          features: NIGHTS2,
          examples: [
            ex(NIGHTS2, [1, 1, 1], "owl"),
            ex(NIGHTS2, [0, 0, 1], "owl"),
            ex(NIGHTS2, [1, 0, 0], "none"),
            ex(NIGHTS2, [0, 1, 1], "owl"),
            ex(NIGHTS2, [1, 1, 0], "none"),
            ex(NIGHTS2, [0, 0, 0], "none"),
            ex(NIGHTS2, [0, 1, 0], "owl"),
            ex(NIGHTS2, [1, 0, 1], "owl"),
          ],
        },
        out: ["wind 5/8", "moon 5/8", "warm 7/8", "best: warm 7/8"],
      },
      {
        moves: "N9 E2",
        branches: [{ at: 9, moves: "N2" }],
        vars: {
          features: NIGHTS3,
          examples: [
            ex(NIGHTS3, [1, 0, 1, 1], "owl"),
            ex(NIGHTS3, [0, 0, 0, 1], "owl"),
            ex(NIGHTS3, [1, 1, 0, 0], "none"),
            ex(NIGHTS3, [0, 1, 1, 1], "owl"),
            ex(NIGHTS3, [0, 0, 1, 0], "none"),
            ex(NIGHTS3, [1, 0, 0, 1], "owl"),
            ex(NIGHTS3, [0, 1, 0, 0], "none"),
            ex(NIGHTS3, [1, 1, 1, 0], "none"),
            ex(NIGHTS3, [0, 0, 1, 1], "owl"),
          ],
        },
        out: ["cold 5/9", "rain 7/9", "moon 5/9", "quiet 9/9", "best: quiet 9/9"],
      },
    ),
    palette: ["F", "R", "rep", "while", "if", "fn"],
    par: 21,
    starter:
      'best = ""\nbest_score = -1\nfor f in features:\n    score = 0\n    # for each answer (True, then False): count the labels of the examples\n    # with that answer, and add the biggest count to score\n    print(f"{f} {score}/{len(examples)}")\n    # keep the feature with the highest score in best and best_score\n' +
      BEST_TAIL,
    solution:
      'best = ""\nbest_score = -1\nfor f in features:\n    score = 0\n    for value in [True, False]:\n        counts = {}\n        for e in examples:\n            if e[f] == value:\n                counts[e["label"]] = counts.get(e["label"], 0) + 1\n        if counts:\n            score += max(counts.values())\n    print(f"{f} {score}/{len(examples)}")\n    if score > best_score:\n        best = f\n        best_score = score\n' +
      BEST_TAIL,
    mustFail: [
      // assuming "True means owl" instead of using each side's majority label
      'best = ""\nbest_score = -1\nfor f in features:\n    score = 0\n    for e in examples:\n        if e[f] == (e["label"] == "owl"):\n            score += 1\n    print(f"{f} {score}/{len(examples)}")\n    if score > best_score:\n        best = f\n        best_score = score\n' +
        BEST_TAIL,
      // only scoring the True side of the split
      'best = ""\nbest_score = -1\nfor f in features:\n    score = 0\n    counts = {}\n    for e in examples:\n        if e[f]:\n            counts[e["label"]] = counts.get(e["label"], 0) + 1\n    if counts:\n        score += max(counts.values())\n    print(f"{f} {score}/{len(examples)}")\n    if score > best_score:\n        best = f\n        best_score = score\n' +
        BEST_TAIL,
    ],
    hints: [
      "Work one feature at a time. Rain splits the nights into rainy and dry ones. On rainy nights, which label is most common? On dry nights?",
      "For each value in [True, False], make counts = {} and, for each example e with e[f] == value, add 1 to counts[e[\"label\"]] (use counts.get(label, 0) + 1). Add max(counts.values()) to score.",
      "After printing the score:  if score > best_score:  then set  best = f  and  best_score = score. The tail of the starter already walks best_score steps.",
    ],
    ai: {
      title: "Tested on new examples",
      body:
        "Your best question scored 9/10 on the nights it was built from. Scientists know that a score on the same examples is often too hopeful, so they also test AI on new examples it has never seen. A model that does well on its old examples but badly on new ones is called overfitted.",
      question: "Your tree scores 9/10 on these nights. What will it score on next month's nights?",
      options: ["Exactly 9/10, always", "We can't be sure until we test it on new nights", "0/10, because they are new"],
      answer: 1,
      why: "Accuracy on old examples is only a guess about new ones. Testing on fresh data is how you find out if you can trust a model, or any AI answer.",
    },
  },
];
