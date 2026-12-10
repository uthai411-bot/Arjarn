// Island 122 "Turing Trail" (G12, island 9 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: Finite state machines and simple patterns; a first look at Turing machines
// Strands: MTH, ALG, AI. Theme: meadow. Full brief: docs/botopia-islands.json ("122").
//   1. Tutorial (py2, faded-copy): A turnstile FSM as {(state, input): next}. Feed an input list, print each state, ACCEPT if it ends 'locked'; the worked loop misses the final check.
//   2. Practice (py2, fill-gap): Fill the transitions of a machine that accepts binary strings ending in '01'; test 8 strings.
//   3. Twist (py2, test-cases): States 'cruise', 'turning', 'done', inputs from sign() and at_flag(); a table-driven loop walks Nano on 2 maps.
//   4. Debug (py2, fix-bug): A pattern matcher for 'a then any b's then c' forgets to reject leftover input and starts in the wrong state.
//   5. Boss (NEW_KIND:predict, predict-output): Trace mode, text view with a py2 simulator reference: a 'binary add 1' machine on '1011'. Predict the final tape; Nano moves as the head. The AI card tells the halting story.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

// ---------------------------------------------------------------- 1. turnstile

const TURNSTILE =
  'table = {\n    ("locked", "coin"): "unlocked",\n    ("locked", "push"): "locked",\n    ("unlocked", "coin"): "unlocked",\n    ("unlocked", "push"): "locked",\n}\nstate = "locked"\nfor x in inputs:\n    state = table[(state, x)]\n    print(state)\n    forward()';

// ---------------------------------------------------------------- 2. ends in 01

const ENDS01 = (zero0: string, zero1: string, end0: string, end1: string) =>
  `table = {\n    ("start", "0"): "zero",\n    ("start", "1"): "start",\n    ("zero", "0"): ${zero0},\n    ("zero", "1"): ${zero1},\n    ("end01", "0"): ${end0},\n    ("end01", "1"): ${end1},\n}\n\ndef accepts(word):\n    state = "start"\n    for ch in word:\n        state = table[(state, ch)]\n    return state == "end01"\n\nfor w in words:\n    if accepts(w):\n        print(w, "ACCEPT")\n        forward()\n    else:\n        print(w, "REJECT")`;

// ---------------------------------------------------------------- 3. robot FSM

const DRIVER =
  'state = "cruise"\nturns = 0\nwhile state != "done":\n    if at_flag():\n        seen = "flag"\n    else:\n        seen = sign()\n    action, state = rules[(state, seen)]\n    if action == "forward":\n        forward()\n    elif action == "left":\n        left()\n        turns += 1\n    elif action == "right":\n        right()\n        turns += 1\nprint("done after", turns, "turns")';
const RULES = (body: string) => `rules = {\n${body}}\n${DRIVER}`;

// ---------------------------------------------------------------- 4. pattern a b* c

const MATCHER = (start: string, early: boolean) =>
  `table = {\n    ("start", "a"): "middle",\n    ("middle", "b"): "middle",\n    ("middle", "c"): "end",\n}\n\ndef matches(word):\n    state = "${start}"\n    for ch in word:\n        if (state, ch) not in table:\n            return False\n        state = table[(state, ch)]${early ? '\n        if state == "end":\n            return True' : ""}\n    return state == "end"\n\nfor w in words:\n    if matches(w):\n        print(w)\n    forward()`;

export const ISLAND_122: LevelDef[] = [
  {
    kind: "code",
    title: "The Turnstile Gate",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Tags: ["dict", "tuple", "logic", "print"],
    mission:
      "Welcome to Turing Trail! The meadow fair has a turnstile: a coin unlocks it, a push walks you through and locks it again. The worked program stores that rule as a transition table and feeds it the list inputs, printing each new state while Nano steps through the queue. It's missing the very last step: print ACCEPT if the turnstile ends 'locked', or REJECT if it doesn't.",
    learn:
      "A finite state machine is a set of states plus a transition table: table[(state, input)] gives the next state. Feed it the inputs one by one, then look at the state it ends in to decide ACCEPT or REJECT.",
    ...trails(
      { moves: "E4", vars: { inputs: ["coin", "push", "coin", "push"] }, out: ["unlocked", "locked", "unlocked", "locked", "ACCEPT"] },
      { moves: "S6", vars: { inputs: ["coin", "coin", "push", "coin", "push", "coin"] }, out: ["unlocked", "unlocked", "locked", "unlocked", "locked", "unlocked", "REJECT"] },
      { moves: "E3", vars: { inputs: ["push", "coin", "push"] }, out: ["locked", "unlocked", "locked", "ACCEPT"] },
    ),
    palette: ["F", "rep", "if", "ifelse"],
    par: 15,
    starter: TURNSTILE,
    solution: `${TURNSTILE}\nif state == "locked":\n    print("ACCEPT")\nelse:\n    print("REJECT")`,
    mustFail: [TURNSTILE, `${TURNSTILE}\nprint("ACCEPT")`],
    hints: [
      "Run it first: every state is printed already. What should happen once the for loop has finished?",
      "After the loop, the variable state holds the state the machine ended in. Compare it with \"locked\".",
      "Below the loop (not indented):  if state == \"locked\":  print(\"ACCEPT\")  else:  print(\"REJECT\")",
    ],
    ai: {
      title: "Ghosts with states",
      body:
        "State machines are one of the oldest tools in game AI. In Pac-Man (1980) each ghost switches between modes such as chase, scatter and frightened, and a simple table of rules decides when it changes mode. Many game characters still work this way today.",
      question: "Why do game designers like state machines for characters?",
      options: [
        "They make characters truly intelligent",
        "Every behaviour and every change between behaviours is written down, so it is easy to test and tune",
        "They need no rules at all",
      ],
      answer: 1,
      why: "A state machine is predictable: you can list every state and every transition, check them one by one, and change a single rule to tune the game.",
    },
  },
  {
    kind: "code",
    title: "Ends in 01",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["dict", "tuple", "string", "param"],
    mission:
      "Design a machine! It should ACCEPT a binary string only when it ends in 01. The states are start (nothing useful seen), zero (the last digit was 0) and end01 (the last two digits were 0 then 1). Four arrows are still \"?\": fill them in. Nano takes one step for each accepted string, so a correct machine lands exactly on the flag.",
    learn:
      "To design an FSM, give each state a meaning (what it remembers about the input so far), then for every state and every input ask: what does the machine remember now? That answer is the next state.",
    ...trails(
      { moves: "E4", vars: { words: ["101", "0101", "011", "001", "010", "1001", "0", "110"] }, out: ["101 ACCEPT", "0101 ACCEPT", "011 REJECT", "001 ACCEPT", "010 REJECT", "1001 ACCEPT", "0 REJECT", "110 REJECT"] },
      { moves: "S5", vars: { words: ["01", "100", "0001", "0110", "11101", "10", "1101", "01001"] }, out: ["01 ACCEPT", "100 REJECT", "0001 ACCEPT", "0110 REJECT", "11101 ACCEPT", "10 REJECT", "1101 ACCEPT", "01001 ACCEPT"] },
    ),
    palette: ["F", "rep", "if", "ifelse", "fn"],
    par: 19,
    starter: ENDS01('"?"', '"?"', '"?"', '"?"'),
    solution: ENDS01('"zero"', '"end01"', '"zero"', '"start"'),
    mustFail: [
      ENDS01('"start"', '"end01"', '"zero"', '"start"'),
      ENDS01('"zero"', '"end01"', '"start"', '"start"'),
      ENDS01('"zero"', '"end01"', '"zero"', '"end01"'),
    ],
    hints: [
      "Take each \"?\" in turn and ask what the machine has just seen. In state zero the last digit was a 0; now another digit arrives.",
      "From zero: a 0 means the last digit is still 0 (stay in zero); a 1 completes 01 (go to end01). Test with 001: start, zero, zero, end01.",
      "From end01: a 0 goes to \"zero\" (it might be the start of a new 01), and a 1 goes back to \"start\" (…11 ends in no 0 at all).",
    ],
    ai: {
      title: "Machines with a tiny memory",
      body:
        "A finite state machine only remembers which state it is in. That is enough for rules like 'ends in 01', but it is provably NOT enough for some jobs: no FSM can check that brackets like (( )( )) are balanced to any depth, because it would need to count without limit.",
      question: "What is the only thing an FSM remembers about the input it has read?",
      options: ["Every character so far", "Which state it is in now", "The length of the input"],
      answer: 1,
      why: "That is what makes it 'finite': a fixed number of states and nothing else. Design means choosing states that remember just enough.",
    },
  },
  {
    kind: "code",
    title: "Signpost Brain",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["dict", "tuple", "logic", "print"],
    mission:
      "Now Nano itself is the state machine! The driver loop reads an input (\"flag\" at the flag, otherwise sign(): \"left\", \"right\" or \"\") and looks up rules[(state, input)] to get an action and the next state. Fill in the rules for the states cruise, turning and done. Watch out: after turning on a sign Nano is still standing on it, so it needs the turning state to remember it has already turned. Straight on past each sign there is only a short dead end, then water!",
    learn:
      "A robot controller can be a table: rules[(state, input)] = (action, next state). Extra states give the robot memory: 'turning' remembers 'I have already turned on this sign', so the same input can lead to a different action.",
    ...trails(
      { moves: "E3 S3 E2 N2 E2", corners: "signs", stubs: true, out: ["done after 4 turns"] },
      { moves: "S2 E4 S2 W2", corners: "signs", stubs: true, out: ["done after 3 turns"] },
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    conds: ["atFlag"],
    par: 25,
    starter: RULES('    ("cruise", ""): ("forward", "cruise"),\n'),
    solution: RULES(
      '    ("cruise", ""): ("forward", "cruise"),\n    ("cruise", "left"): ("left", "turning"),\n    ("cruise", "right"): ("right", "turning"),\n    ("turning", "left"): ("forward", "cruise"),\n    ("turning", "right"): ("forward", "cruise"),\n    ("cruise", "flag"): ("stop", "done"),\n',
    ),
    mustFail: [
      // no memory: turning on a sign keeps Nano in cruise, so it sees the same sign and spins forever
      RULES(
        '    ("cruise", ""): ("forward", "cruise"),\n    ("cruise", "left"): ("left", "cruise"),\n    ("cruise", "right"): ("right", "cruise"),\n    ("cruise", "flag"): ("stop", "done"),\n',
      ),
      // ignoring the signs: Nano drives straight on into the dead end
      RULES(
        '    ("cruise", ""): ("forward", "cruise"),\n    ("cruise", "left"): ("forward", "cruise"),\n    ("cruise", "right"): ("forward", "cruise"),\n    ("cruise", "flag"): ("stop", "done"),\n',
      ),
    ],
    hints: [
      "Run the starter: it stops with a KeyError at the first sign, because rules has no entry for (\"cruise\", \"left\"). Every (state, input) pair Nano can meet needs a rule.",
      "In cruise, a sign means: turn that way and go to \"turning\". In turning, the input is still that sign: now step forward and go back to \"cruise\". At the flag: (\"stop\", \"done\").",
      "Add  (\"cruise\", \"left\"): (\"left\", \"turning\"),  the same for right,  (\"turning\", \"left\"): (\"forward\", \"cruise\"),  the same for right, and  (\"cruise\", \"flag\"): (\"stop\", \"done\").",
    ],
    ai: {
      title: "Safe robots are predictable robots",
      body:
        "Many real robots choose their behaviour with state machines. Several self-driving cars in the 2007 DARPA Urban Challenge used them to switch between modes like following a lane, waiting at a junction and parking. Engineers like them because every state and every change can be listed and tested.",
      question: "Why can a missing rule in a robot's table be dangerous?",
      options: [
        "It makes the robot slower",
        "In a situation nobody planned for, the robot crashes or does something unexpected",
        "It uses more battery",
      ],
      answer: 1,
      why: "Your starter crashed at the first sign. A real robot meeting an unplanned (state, input) pair could stop dead or act wrongly, so engineers check that every pair has a safe rule.",
    },
  },
  {
    kind: "code",
    title: "The Pattern Gate",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["dict", "tuple", "string", "logic"],
    mission:
      "The meadow gate only opens for passwords made of an a, then any number of b's (even none), then a c: like ac, abc or abbbc. matches(w) should say yes to those and no to everything else, and the program prints the passwords that match while Nano passes one gate per word. But the gate is broken: it turns away some good passwords and lets in some bad ones. Run it, compare what it prints with the rule, and fix matches(w). There are two bugs.",
    learn:
      "A pattern matcher is an FSM: start in the start state, follow the table for every character, and reject if a move is missing. Only decide once the whole word has been read: reaching the end state is not enough if letters are still left.",
    ...trails(
      { moves: "E6", vars: { words: ["abc", "bc", "abcb", "ac", "abbbc", "abca"] }, out: ["abc", "ac", "abbbc"] },
      { moves: "S5", vars: { words: ["c", "abbc", "acc", "bbc", "abbcb"] }, out: ["abbc"] },
      { moves: "E5", vars: { words: ["ab", "abbbbc", "acab", "ac", "b"] }, out: ["abbbbc", "ac"] },
    ),
    palette: ["F", "rep", "if", "ifelse", "fn"],
    par: 16,
    starter: MATCHER("middle", true),
    solution: MATCHER("start", false),
    mustFail: [MATCHER("middle", true), MATCHER("start", true), MATCHER("middle", false)],
    hints: [
      "Trace two words by hand: bc (it must NOT match, there is no a) and abcb (it must NOT match, a b is left over). Which lines let them through?",
      "Bug 1 is where state gets its first value: the pattern must begin with an a. Bug 2 is the if inside the loop that returns True before the word is finished.",
      "Line 8: state = \"start\". Then delete the two lines  if state == \"end\":  return True  inside the loop; the last line return state == \"end\" decides.",
    ],
    ai: {
      title: "Why bugs can't all be found by a program",
      body:
        "Could we write one perfect tool that finds every bug in every program? In 1953 Henry Rice proved, building on Turing's work, that for any non-trivial question about what a program does (for example 'can it ever crash?'), no tool can answer it correctly for every possible program. So tools help, but careful tests (like bc and abcb here) are still needed.",
      question: "What does Rice's result mean for automatic bug finders, including AI ones?",
      options: [
        "They are useless",
        "They can be very helpful, but no single tool can be right about every program",
        "They will soon find every bug in every program",
      ],
      answer: 1,
      why: "Bug-finding tools and AI code checkers catch many problems, but the theory guarantees some cases they must get wrong or leave unanswered. Testing edge cases stays a programmer's job.",
    },
  },
  {
    kind: "predict",
    title: "The Add-One Machine",
    tag: "Boss",
    mission:
      "Boss! This is a Turing machine: a head that reads and writes one cell of a tape and moves left or right, following a rule table. Nano is the head, starting on the first digit of the tape 1011 with a blank _ after it. Trace the machine until it halts and predict the final tape (without blanks).",
    learn:
      "A Turing machine is an FSM with a tape it can read, write and move along. This one goes right to the end, then walks back turning 1s into 0s (the carry) until a 0 or a blank becomes 1: binary 1011 + 1.",
    view: "text",
    lang: "pseudocode",
    program:
      'TAPE ← 1 0 1 1 _        HEAD ← 0        STATE ← "right"\nRULES  (state, read) → (write, move, next state)\n    ("right", 0) → (0, R, "right")\n    ("right", 1) → (1, R, "right")\n    ("right", _) → (_, L, "carry")\n    ("carry", 1) → (0, L, "carry")\n    ("carry", 0) → (1, L, "halt")\n    ("carry", _) → (1, L, "halt")\nREPEAT UNTIL STATE = "halt"\n    write, move, next ← RULES[(STATE, TAPE[HEAD])]\n    TAPE[HEAD] ← write\n    IF move = R THEN HEAD ← HEAD + 1 ELSE HEAD ← HEAD - 1\n    STATE ← next\nOUTPUT TAPE without the blanks',
    // the simulator: Nano is the head (it faces east for R and turns round for L)
    reference:
      'rules = {\n    ("right", "0"): ("0", 1, "right"),\n    ("right", "1"): ("1", 1, "right"),\n    ("right", "_"): ("_", -1, "carry"),\n    ("carry", "1"): ("0", -1, "carry"),\n    ("carry", "0"): ("1", -1, "halt"),\n    ("carry", "_"): ("1", -1, "halt"),\n}\ntape = ["1", "0", "1", "1", "_"]\nhead = 0\nstate = "right"\nway = 1\nwhile state != "halt":\n    write, move, state = rules[(state, tape[head])]\n    tape[head] = write\n    if move != way:\n        left()\n        left()\n        way = move\n    forward()\n    head += move\nprint("".join(tape).replace("_", ""))',
    ask: "output",
    heights: [".......", "1111111", "......."],
    objects: [".......", "E.....F", "......."],
    hints: [
      "First the head walks right in state \"right\", leaving every digit alone, until it reads the blank _. Then it steps left and the state becomes \"carry\".",
      "In carry, each 1 becomes 0 and the head moves left; the first 0 it meets becomes 1 and the machine halts. That is exactly how you add 1 in binary.",
      "1011 is eleven, so the answer is twelve in binary: the last two 1s become 0s and the 0 before them becomes 1.",
    ],
    ai: {
      title: "The machine that can't exist",
      body:
        "In 1936 Alan Turing imagined this simple machine and argued that it can carry out any calculation that can be done by following fixed rules, which includes everything today's computers do. Then he proved a limit: no program can look at EVERY program and input and always say correctly whether it will halt or run forever. This is the halting problem, and it applies to AI too.",
      question: "What did Turing prove about the halting problem?",
      options: [
        "Computers will solve it once they are fast enough",
        "Only AI can solve it",
        "No program, however clever, can decide it correctly for every program and input",
        "It is easy for short programs, so it is solved",
      ],
      answer: 2,
      why: "The proof is about logic, not speed: any claimed halting-checker can be fed a program built to do the opposite of its prediction. So some questions about programs can never be answered by any computer or AI.",
    },
  },
];
