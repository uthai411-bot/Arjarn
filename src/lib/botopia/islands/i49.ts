// Island 49 "Lantern Lane" (G4, island 8 of 10: Big Bots 1: Words, Loops and Decisions).
// Topic: Review at night: until, if/else, loops and binary in the lantern city
// Strands: PRG, DBG, ALG, IMP, SEC. Theme: city. Full brief: docs/botopia-islands.json ("49").
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: read-only 'until at_flag: if/else path_ahead: forward else left' on a street with 4 corners. Fill 'if' or 'else' for each of 6 steps, then run.
//   2. Practice (blocks, parsons): A shuffled starter holds until, if/else, forward, left, right. Reorder it so Nano follows the lantern path (lineOnly).
//   3. Twist (blocks, refactor-to-par): A working 20-block fixed route must become a general until + if/else program that fits a 6-block backpack (parRequired) and also wins a second street.
//   4. Debug (blocks, fix-bug): The program checks path_left but turns right, so Nano walks into a wall. One fix.
//   5. Boss (blocks, mini-project): Lantern Delivery: 3 lantern gears on a winding night path with 2 rocks; one program for 2 test maps (par star).
//
// Adaptations (the verifier is the judge):
//   - Tutorial: trace tables need printed rows, so the program is shown as read-only pseudocode (text view)
//     and a py2 reference prints "if" / "else" once per loop round. A street that only turns left with
//     4 corners would spiral into itself, so the street has 2 left corners: 8 rounds, the child fills 6.
//   - Practice: a "shuffled" block program keeps its loop and if / else frames; the three move blocks sit
//     in the wrong branches, and the child drags each one to the sensor it belongs to. It checks the
//     path on the RIGHT, so it is not the same program the child builds (with path_left) in the Twist.
import type { LevelDef, MapSpec } from "../levels.ts";
import { trail, type TrailSpec } from "./trail.ts";

/** Lantern city streets: a trail() road where every water cell next to the road (also diagonally)
 *  becomes a building, so the street is lined with houses and Nano bumps a WALL, not water. */
function city(t: TrailSpec): MapSpec {
  const m = trail(t);
  const h = m.heights.map((r) => r.split(""));
  const o = m.objects.map((r) => r.split(""));
  const road = (x: number, z: number) => h[z]?.[x] === "1" && o[z][x] !== "P";
  for (let z = 0; z < h.length; z++)
    for (let x = 0; x < h[z].length; x++) {
      if (h[z][x] !== ".") continue;
      let near = false;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (road(x + dx, z + dz)) near = true;
      if (near) {
        h[z][x] = "1";
        o[z][x] = "H";
      }
    }
  return { heights: h.map((r) => r.join("")), objects: o.map((r) => r.join("")) };
}

/** A lantern path at night: the trail's road becomes glowing path tiles ('l') on an open square of
 *  land, with a few houses dotted around. Use with lineOnly, so Nano may only walk on the lanterns. */
function lanterns(t: TrailSpec): MapSpec {
  const m = trail(t);
  const h = m.heights.map((r) => r.split(""));
  const o = m.objects.map((r) => r.split(""));
  const last = h.length - 2; // trail() keeps the player's little island on the last row
  for (let z = 0; z < h.length; z++)
    for (let x = 0; x < h[z].length; x++) {
      const inside = z > 0 && z < last && x > 0 && x < h[z].length - 1;
      if (h[z][x] === "1" && o[z][x] === "." && z < last) o[z][x] = "l";
      else if (h[z][x] === "." && inside) {
        h[z][x] = "1";
        o[z][x] = (x * 7 + z * 3) % 5 === 0 ? "H" : ".";
      }
    }
  return { heights: h.map((r) => r.join("")), objects: o.map((r) => r.join("")) };
}

const tutorialMap = city({ moves: "E2 N2 W2" });
const practiceMain = lanterns({ moves: "E2 N2 E3 N2 E1" });
const practiceTest = lanterns({ moves: "N3 E2 N1 E3" });
const twistMain = city({ moves: "E4 N3 E3 S2 E4" });
const twistTest = city({ moves: "N3 E2 S2 E3 N4" });
const debugMain = city({ moves: "E3 N2 W4 S1" });
const debugTest = city({ moves: "N2 W3 S3 E1" });
const bossMain = city({ moves: "E3 N3 E4 S2 E2", marks: { 2: "G", 5: "R", 7: "G", 9: "R", 13: "G" } });
const bossTest = city({ moves: "N2 E4 N3 W2 N2", marks: { 1: "G", 4: "R", 8: "G", 11: "R", 12: "G" } });

/** The 20-block fixed route of the Twist level (it only fits the first street). */
const FIXED_ROUTE = [
  ...Array(4).fill("forward()"),
  "left()",
  ...Array(3).fill("forward()"),
  "right()",
  ...Array(3).fill("forward()"),
  "right()",
  ...Array(2).fill("forward()"),
  "left()",
  ...Array(4).fill("forward()"),
].join("\n");

const FOLLOW =
  "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()";

export const ISLAND_49: LevelDef[] = [
  {
    kind: "predict",
    title: "If or Else?",
    tag: "Tutorial",
    theme: "city",
    night: true,
    mission:
      "Night falls on Lantern Lane and Nano lights the lamps. Read Nano's program. In each round of the loop, does the IF part run or the ELSE part? Fill in the table, then watch Nano check your answers.",
    learn: "In every round of the loop, an if / else runs exactly ONE part: the if part when the sensor says yes, the else part when it says no.",
    ...tutorialMap,
    view: "text",
    lang: "pseudocode",
    program: "REPEAT UNTIL at the flag\n    IF path ahead\n        Move forward\n    ELSE\n        Turn left",
    reference:
      'while not at_flag():\n    if path_ahead():\n        print("if")\n        forward()\n    else:\n        print("else")\n        left()',
    ask: "table",
    table: { cols: ["if or else?"], fill: [1, 2, 3, 4, 5, 6] },
    hints: [
      "Put your finger on Nano. Each row is one round: is the square in front of Nano free?",
      "Free square ahead: write if (Nano moves). A house in front: write else (Nano turns left).",
      "Nano walks 2 squares, then meets a corner. So the rows go: if, if, else, then the same again.",
    ],
    ai: {
      title: "What is cyberbullying?",
      body:
        "Cyberbullying is when someone is mean to a person online again and again: mean messages, nasty comments, or leaving someone out on purpose. It is never the fault of the person it happens to.",
      question: "Someone keeps sending you mean messages in a game chat. Whose fault is it?",
      options: ["Mine, I must have done something", "Never mine: the bully chose to be mean", "Nobody's, it's just a game"],
      answer: 1,
      why: "Being bullied is never your fault. The person sending mean messages chose to do it, and it is a real problem even in a game.",
    },
  },
  {
    kind: "code",
    title: "Lantern Shuffle",
    tag: "Practice",
    theme: "city",
    night: true,
    lineOnly: true,
    mission:
      "The wind blew Nano's program around! All the right blocks are here, but the three move blocks sit in the wrong places. Drag each one to the right spot so Nano follows the lanterns to the flag on both maps.",
    learn: "Each branch of an if / else must do the move that matches its sensor: path ahead means move forward, path on the right means turn right.",
    ...practiceMain,
    tests: [practiceTest],
    palette: ["F", "L", "R", "until", "ifelse"],
    conds: ["pathAhead", "pathLeft", "pathRight"],
    par: 6,
    starter:
      "while not at_flag():\n    if path_ahead():\n        right()\n    else:\n        if path_right():\n            left()\n        else:\n            forward()",
    solution:
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_right():\n            right()\n        else:\n            left()",
    hints: [
      "Read each sensor, then ask: what should Nano do when this is true?",
      "If there is a path ahead, Nano should walk, not turn. Swap the blocks so each one fits its question.",
      "If path ahead: Move forward. Else: if path on the right: Turn right, else: Turn left.",
    ],
    ai: {
      title: "The Block button",
      body:
        "Most games and apps have a Block button. When you block someone, they can't send you messages any more. It is quick, and you don't have to say anything to them first.",
      question: "A player keeps sending you mean words. What is a good quick step?",
      options: ["Send mean words back", "Block the player", "Give them your password"],
      answer: 1,
      why: "Blocking stops the messages right away. Replying with mean words often makes it worse, and a password is always secret.",
    },
  },
  {
    kind: "code",
    title: "Backpack Street",
    tag: "Twist",
    theme: "city",
    mission:
      "This 20-block program walks Lantern Lane perfectly, but it is far too big for Nano's backpack, and it gets lost on the second street. Rebuild it with a loop and sensors so it fits in 6 blocks and works on BOTH streets.",
    learn: "A fixed route only fits one street. A loop with sensors is shorter AND works on streets it has never seen.",
    ...twistMain,
    tests: [twistTest],
    palette: ["F", "L", "R", "until", "if", "ifelse"],
    conds: ["pathAhead", "pathLeft", "pathRight"],
    par: 6,
    parRequired: true,
    starter: FIXED_ROUTE,
    solution: FOLLOW,
    mustFail: [
      FIXED_ROUTE,
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        left()",
      "while not at_flag():\n    if path_ahead():\n        forward()\n    if path_left():\n        left()\n    if path_right():\n        right()",
    ],
    hints: [
      "Don't count squares. At every square Nano can ask: can I go straight? If not, which way does the street turn?",
      "Start with Repeat until at the flag. Inside, use If / else: if path ahead, Move forward. In the else part, choose left or right.",
      "Repeat until at the flag: If path ahead: Move forward, else: (If path on the left: Turn left, else: Turn right). That is 6 blocks.",
    ],
    ai: {
      title: "The Report button",
      body:
        "A Report button sends mean messages to the app's safety team. Many apps also use AI to spot nasty words quickly. But AI can miss a hidden insult or flag a friendly joke, so people check reports too.",
      question: "Why do apps still have people check reports, not only AI?",
      options: ["AI never makes mistakes", "AI can make mistakes, so people check its work", "People type faster than computers"],
      answer: 1,
      why: "AI finds patterns in words, but it can misunderstand. People and AI together catch more bullying and make fewer mistakes.",
    },
  },
  {
    kind: "code",
    title: "Wrong Way Lamp",
    tag: "Debug",
    theme: "city",
    mission:
      "Nano should walk the lane and turn at every corner, but at the first corner it crashes into a house! The program asks the right question but does the wrong thing. Find the one wrong block and fix it.",
    learn: "The move inside an if must match the sensor it checks: if you ask about the LEFT, turn LEFT.",
    ...debugMain,
    tests: [debugTest],
    palette: ["F", "L", "R", "until", "if", "ifelse"],
    conds: ["pathAhead", "pathLeft", "pathRight"],
    par: 4,
    starter: "while not at_flag():\n    if path_left():\n        right()\n    forward()",
    solution: "while not at_flag():\n    if path_left():\n        left()\n    forward()",
    hints: [
      "Press Run and watch the first corner closely. Which way does the street go? Which way does Nano turn?",
      "The If asks about a path on the LEFT. Look at the turn block inside it.",
      "Change Turn right inside the If to Turn left.",
    ],
    ai: {
      title: "Tell a trusted adult",
      body:
        "If someone bullies you online, don't reply. Take a screenshot to keep the proof, then tell a trusted adult, like a parent or teacher. Fixing a problem together is easier, just like fixing a bug with a friend.",
      question: "You blocked a bully. What is the best next step?",
      options: ["Keep it a secret", "Show the screenshot to a trusted adult", "Make a new account to get them back"],
      answer: 1,
      why: "A trusted adult can help you report it and stay safe. Getting back at someone usually makes things worse.",
    },
  },
  {
    kind: "code",
    title: "Lantern Delivery",
    tag: "Boss",
    theme: "city",
    night: true,
    mission:
      "Big night! Nano must deliver 3 lantern gears along a winding lane, but 2 rocks block the way. Write ONE program that mines the rocks, collects every gear and reaches the flag on both maps.",
    learn: "Big programs are small ideas put together: a loop that runs until the flag, an if for rocks, and an if / else to choose the way.",
    ...bossMain,
    tests: [bossTest],
    palette: ["F", "L", "R", "M", "until", "if", "ifelse"],
    conds: ["pathAhead", "pathLeft", "pathRight", "rockAhead"],
    par: 8,
    solution:
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
    mustFail: [
      // Mine at every step: Mine with no rock ahead stops the run
      "while not at_flag():\n    mine()\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
      FOLLOW,
    ],
    hints: [
      "Start from your street-following program. What new thing can stop Nano on this lane?",
      "Before Nano checks the path, add an If: if rock ahead, Mine. A mined rock leaves the path free.",
      "Repeat until at the flag: If rock ahead: Mine. Then If path ahead: Move forward, else: (If path on the left: Turn left, else: Turn right).",
    ],
    ai: {
      title: "Privacy settings",
      body:
        "Privacy settings choose who can see your posts and who can message you. Set them to friends only, and keep your home address, school and passwords to yourself. Your info stays yours.",
      question: "Which of these should you keep private online?",
      options: ["Your favourite colour", "Your home address and password", "The name of your favourite game"],
      answer: 1,
      why: "Your address tells strangers where you live, and a password opens your account. Keep both private and use privacy settings.",
    },
  },
];
