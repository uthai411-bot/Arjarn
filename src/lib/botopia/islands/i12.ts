// Island 12 "Neural Peak" (World 2, Grade 8): a neuron is a function (weights + bias), and learning
// is a loop that changes the bias after every mistake (the perceptron rule), all in plain Python.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

// training data for the learning levels: xs = signal numbers, ys = 1 if Nano should turn there
const DATA = {
  t6: { xs: [2, 8, 3, 9, 5, 7], ys: [0, 1, 0, 1, 0, 1] },
  t4: { xs: [1, 6, 2, 5, 3, 4], ys: [0, 1, 0, 1, 0, 1] },
  t8: { xs: [3, 9, 7, 8, 5, 2], ys: [0, 1, 0, 1, 0, 0] },
  t5: { xs: [1, 7, 4, 6, 2, 5], ys: [0, 1, 0, 1, 0, 1] },
  t7: { xs: [6, 8, 2, 7, 5, 9], ys: [0, 1, 0, 1, 0, 1] },
  t3: { xs: [1, 4, 2, 3], ys: [0, 1, 0, 1] },
};

const LEARN = "b = 0\nfor epoch in range(10):\n    for i in range(len(xs)):\n        guess = 0\n        if xs[i] + b > 0:\n            guess = 1\n        b = b + ys[i] - guess";

export const ISLAND_12: LevelDef[] = [
  {
    kind: "code",
    title: "One Neuron",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Tags: ["param"],
    mission:
      "Nano's new brain is a NEURON: a function that multiplies the signal by a weight and adds a bias. If the answer is above 0, Nano turns right. Big signals (6 to 9) are corners; small ones (1 to 5) are not. Change the numbers on line 2 so the neuron only fires at 6 and above.",
    learn: "A neuron works out  weight * input + bias  and 'fires' when the result is above 0. Changing the weight and bias changes what it does.",
    ...trails(
      { moves: "E4 S3 W3 N1", marks: { 2: "3", 4: "7", 5: "5", 7: "9", 8: "2", 10: "6" } },
      { moves: "E3 S4 W2 N2", marks: { 1: "4", 3: "8", 5: "5", 6: "1", 7: "6", 8: "3", 9: "7" } },
      { moves: "S2 W3 N3 E1", marks: { 1: "2", 2: "9", 3: "5", 5: "6", 6: "4", 8: "8" } },
    ),
    palette: ["F", "R", "while", "if", "fn"],
    par: 6,
    starter: "def neuron(x):\n    return 2 * x - 3\n\nwhile not at_flag():\n    forward()\n    if neuron(number()) > 0:\n        right()",
    solution: "def neuron(x):\n    return 2 * x - 11\n\nwhile not at_flag():\n    forward()\n    if neuron(number()) > 0:\n        right()",
    mustFail: ["def neuron(x):\n    return 2 * x - 9\n\nwhile not at_flag():\n    forward()\n    if neuron(number()) > 0:\n        right()"],
    hints: [
      "Work it out for x = 5 and x = 6. With 2 * x - 3, both give more than 0, so Nano turns too early.",
      "You need 2 * 5 + bias to be 0 or less, but 2 * 6 + bias to be more than 0. Try different biases.",
      "Use  return 2 * x - 11 : for 5 it gives -1 (no turn), for 6 it gives 1 (turn).",
    ],
    ai: {
      title: "The artificial neuron",
      body:
        "Your brain has about 86 billion neurons. An artificial neuron is a tiny maths version: inputs times weights, plus a bias. Connect millions of them in layers and you get a neural network, the kind of AI behind face unlock and chatbots.",
      question: "What does a neuron's bias do?",
      options: ["It moves the point where the neuron starts to fire", "It makes the neuron unfair", "It counts the inputs"],
      answer: 0,
      why: "The bias is added to every answer, so it shifts the line between 'fire' and 'don't fire'. (In AI 'bias' is also a word for unfairness, which is a different idea!)",
    },
  },
  {
    kind: "code",
    title: "Two Inputs",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["param"],
    mission:
      "Now the neuron gets TWO inputs: the signal number and on_crystal() (True counts as 1, False as 0). Nano must turn right at a crystal, OR at a signal of 7 or more. Write neuron(x, c) with a weight for each input and a bias.",
    learn: "Each input has its own weight. A big weight means 'this input matters a lot': here a crystal must be enough on its own.",
    ...trails(
      { moves: "E3 S3 W2 N1", marks: { 1: "6", 2: "3", 3: "k", 4: "5", 6: "8", 7: "6", 8: "k" } },
      { moves: "E4 S3 W2 N1", marks: { 2: "6", 4: "9", 5: "4", 7: "k", 8: "2", 9: "7" } },
      { moves: "S3 W3 N2", marks: { 1: "6", 3: "k", 4: "1", 5: "5", 6: "8", 7: "6" } },
    ),
    palette: ["F", "R", "while", "if", "fn"],
    par: 6,
    solution:
      "def neuron(x, c):\n    return 2 * x + 20 * c - 13\n\nwhile not at_flag():\n    forward()\n    if neuron(number(), on_crystal()) > 0:\n        right()",
    mustFail: ["def neuron(x, c):\n    return 2 * x - 13\n\nwhile not at_flag():\n    forward()\n    if neuron(number(), on_crystal()) > 0:\n        right()"],
    hints: [
      "Start from your One Neuron: 2 * x plus a bias that fires at 7 but not at 6.",
      "A crystal tile has number() = 0. Give c a weight so big that 20 * 1 beats the bias on its own.",
      "def neuron(x, c): return 2 * x + 20 * c - 13. Then use  if neuron(number(), on_crystal()) > 0: right()",
    ],
    ai: {
      title: "Weights decide what matters",
      body:
        "A neural network that spots cats might give a big weight to 'pointy ears' and a small weight to 'colour'. Nobody types these weights in: the network learns them from examples. You'll do that next!",
      question: "In 2 * x + 20 * c - 13, which input matters most?",
      options: ["c, because its weight 20 is the biggest", "x, because it comes first", "They matter the same"],
      answer: 0,
      why: "The bigger the weight, the more that input changes the answer. One crystal adds 20, more than any signal number can.",
    },
  },
  {
    kind: "code",
    title: "Learn the Bias",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["list", "var"],
    mission:
      "Each map comes with training data: xs are signals and ys say if Nano should turn there (1) or not (0). Every map is different, so you can't type one bias. Make Nano LEARN it: after each guess, change b by (right answer - guess). One missing line!",
    learn: "This is the perceptron learning rule: guess, compare with the right answer, and nudge the bias. Repeat until there are no mistakes.",
    ...trails(
      { moves: "E3 S3 W2 N1", marks: { 1: "2", 2: "5", 3: "7", 4: "3", 5: "4", 6: "9", 7: "5", 8: "6" }, vars: DATA.t6 },
      { moves: "E4 S3 W2 N1", marks: { 1: "3", 2: "1", 4: "4", 5: "2", 7: "6", 8: "3", 9: "5" }, vars: DATA.t4 },
      { moves: "S3 W3 N2", marks: { 1: "7", 2: "5", 3: "8", 4: "6", 5: "3", 6: "9", 7: "7" }, vars: DATA.t8 },
    ),
    palette: ["F", "R", "rep", "while", "if"],
    par: 11,
    starter:
      "b = 0\nfor epoch in range(10):\n    for i in range(len(xs)):\n        guess = 0\n        if xs[i] + b > 0:\n            guess = 1\n        # learn here: change b by (the right answer - the guess)\n\nwhile not at_flag():\n    forward()\n    if number() + b > 0:\n        right()",
    solution: `${LEARN}\n\nwhile not at_flag():\n    forward()\n    if number() + b > 0:\n        right()`,
    mustFail: ["b = -5\nwhile not at_flag():\n    forward()\n    if number() + b > 0:\n        right()"],
    hints: [
      "The right answer is ys[i]. If the guess was right, ys[i] - guess is 0, so b doesn't change. If it was wrong, b moves.",
      "Put the new line where the comment is, at the same indent as the if (inside the inner for loop).",
      "Replace the comment with:  b = b + ys[i] - guess",
    ],
    ai: {
      title: "Learning from mistakes",
      body:
        "In 1958 Frank Rosenblatt built the Perceptron, a machine that learned with this exact rule. Today's neural networks learn in a similar way: make a guess, measure the error, and nudge millions of weights a tiny bit. Again and again.",
      question: "When does the learning rule change b?",
      options: ["Only when the guess is wrong", "After every guess, right or wrong", "Never, b is fixed"],
      answer: 0,
      why: "If the guess equals the right answer, ys[i] - guess is 0 and b stays the same. Only mistakes change it.",
    },
  },
  {
    kind: "code",
    title: "Backwards Learning",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["list", "var"],
    mission:
      "Someone wrote a learning program, but Nano learns the WRONG lesson and gets lost. There are two bugs: one in the learning rule, and one in how many times Nano practises (each pass through the data is called an epoch).",
    learn: "Learning needs the right direction (fix the error, don't grow it) and enough practice: one pass through the data is often not enough.",
    ...trails(
      { moves: "E2 S4 W3 N2", marks: { 1: "2", 2: "6", 3: "4", 5: "1", 6: "5", 7: "3", 9: "8", 10: "4" }, vars: DATA.t5 },
      { moves: "E4 S3 W3 N1", marks: { 2: "6", 3: "5", 4: "7", 5: "4", 7: "9", 8: "6", 9: "2", 10: "8" }, vars: DATA.t7 },
      { moves: "S2 W4 N3 E2", marks: { 1: "1", 2: "3", 3: "2", 5: "1", 6: "4", 7: "2", 9: "5", 10: "2" }, vars: DATA.t3 },
    ),
    palette: ["F", "R", "rep", "while", "if"],
    par: 11,
    starter:
      "b = 0\nfor epoch in range(1):\n    for i in range(len(xs)):\n        guess = 0\n        if xs[i] + b > 0:\n            guess = 1\n        b = b - ys[i] + guess\n\nwhile not at_flag():\n    forward()\n    if number() + b > 0:\n        right()",
    solution: `${LEARN}\n\nwhile not at_flag():\n    forward()\n    if number() + b > 0:\n        right()`,
    mustFail: [
      "b = 0\nfor epoch in range(1):\n    for i in range(len(xs)):\n        guess = 0\n        if xs[i] + b > 0:\n            guess = 1\n        b = b + ys[i] - guess\n\nwhile not at_flag():\n    forward()\n    if number() + b > 0:\n        right()",
    ],
    hints: [
      "Add print(b) after the learning loop and run it. Is b going the right way? Nano should NOT turn at small signals.",
      "Compare line 7 with the rule from Learn the Bias. Then think: is one epoch enough practice?",
      "Change line 7 to  b = b + ys[i] - guess  and change range(1) to range(10).",
    ],
    ai: {
      title: "Training takes practice",
      body:
        "Big AI models go through their training data many times. Each pass is an epoch. Too few epochs and the AI hasn't learned enough. Too many, and it can start memorising the examples instead of learning the pattern!",
      question: "What is an epoch?",
      options: ["One full pass through all the training data", "One single example", "A kind of robot"],
      answer: 0,
      why: "In one epoch the learner sees every training example once. Learning usually needs several epochs.",
    },
  },
  {
    kind: "code",
    title: "Neural Peak",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["list", "var", "logic"],
    mission:
      "Final boss! At each junction on the mountain, a signal number tells the way: a big signal means turn right, a small one means turn left. Each map has its own training data (xs, ys). Make Nano learn the bias, then climb, mining any rocks. The wrong turn leads to a cliff!",
    learn: "You built a tiny AI: it learns a rule from data, then uses it to make new decisions. That's machine learning!",
    ...trails(
      {
        moves: "E3 N3 E3 S3 E2",
        marks: { 1: "R", 3: "2", 6: "7", 8: "R", 9: "5", 12: "4" },
        branches: [{ at: 3, moves: "S2" }, { at: 6, moves: "W2" }, { at: 9, moves: "N2" }, { at: 12, moves: "W1" }],
        vars: DATA.t5,
      },
      {
        moves: "E2 S3 E3 N2 E2",
        marks: { 2: "8", 4: "R", 5: "6", 8: "3", 10: "9", 11: "R" },
        branches: [{ at: 2, moves: "N2" }, { at: 5, moves: "W2" }, { at: 8, moves: "S2" }, { at: 10, moves: "W1" }],
        vars: DATA.t7,
      },
      {
        moves: "S2 W3 S2 E4",
        marks: { 2: "4", 4: "R", 5: "2", 7: "1", 9: "R" },
        branches: [{ at: 2, moves: "E2" }, { at: 5, moves: "N2" }, { at: 7, moves: "W1" }],
        vars: DATA.t3,
      },
    ),
    palette: ["F", "L", "R", "M", "rep", "while", "ifelse"],
    conds: ["rockAhead", "atFlag"],
    par: 16,
    solution: `${LEARN}\n\nwhile not at_flag():\n    if rock_ahead():\n        mine()\n    forward()\n    if number() > 0:\n        if number() + b > 0:\n            right()\n        else:\n            left()`,
    mustFail: [
      "b = -4\nwhile not at_flag():\n    if rock_ahead():\n        mine()\n    forward()\n    if number() > 0:\n        if number() + b > 0:\n            right()\n        else:\n            left()",
    ],
    hints: [
      "Start with the learning loop from Learn the Bias. It works out b from xs and ys.",
      "Then drive: mine a rock if there is one, step forward, and only decide at tiles with a number: right if number() + b > 0, else left.",
      "After the learning loop: while not at_flag(): if rock_ahead(): mine()  forward()  if number() > 0: (if number() + b > 0: right() else: left()).",
    ],
    ai: {
      title: "You built machine learning",
      body:
        "Your program learned a rule from examples, then used it on a road it had never seen. That is what all machine learning does, from spam filters to chatbots. Real ones learn millions of weights instead of one bias. Remember: an AI is only as good as its data, and people must check what it learned.",
      question: "If the training data had wrong ys labels, what would happen?",
      options: ["Nano would learn the wrong bias and make wrong turns", "Nano would fix the labels by itself", "Nothing, labels don't matter"],
      answer: 0,
      why: "A learner copies the pattern in its data. Wrong labels teach a wrong rule, which is why checking training data is so important.",
    },
  },
];
