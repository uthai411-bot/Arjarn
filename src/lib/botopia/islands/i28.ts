// Island 28 "Sunny Fair" (G1, island 8 of 8: Little Bots 1: Steps in Order).
// Topic: Festival: forward, turn, jump, mine and debugging together
// Strands: PRG, DBG, DES, NET. Theme: meadow. Full brief: docs/botopia-islands.json ("28").
//   1. Tutorial (NEW_KIND:predict, predict-output): Tap mode: a 6-block fair-ride program with 3 ghost trails. Tap the trail Nano will really take, then watch.
//   2. Practice (blocks, parsons): Seven shuffled blocks (F, F, R, J, M, F, L) for a fair route; Step helps to check.
//   3. Twist (blocks, write-program): A gear hunt with rocks, a ledge and a stream that needs an avatar bridge. Any order of collecting the 3 gears is fine.
//   4. Debug (blocks, fix-bug): An 8-block parade route uses M where a J is needed. Find it with Step and fix it.
//   5. Boss (blocks, mini-project): Grand finale: an 8-10 block route using F, L, R, J and M to reach the stage with 3 gears. Afterwards an open 'make Nano dance' stage where any program passes (open checker).
// Notes:
// - Tutorial: a Little Bots predict level asks for the end tile with 3 picture choices. The three
//   choices are the ends of the three "ghost trails": the real ride (2,4), the ride if Nano turned
//   left instead of right (2,0), and the flag (4,2), where Nano would go if the turn were forgotten.
// - Practice: the "parsons" blocks are a shuffled starter that the child drags into order.
// - Twist: the 3 gears sit on a little ring, so going round either way (gears 0-1-2 or 2-1-0) wins,
//   and both ways take 12 blocks, so both earn the par star. The player builds the bridge first.
// - Debug and Boss use new map shapes (Debug goes up the map, Boss starts with a Jump and climbs to a
//   high stage), so they do not repeat the Tutorial ride with a few extra blocks.
// - Boss: a level ends the moment Nano reaches the flag with every gear, and the open checker needs a
//   loop / If / My Move feature, which Grade 1 has not met yet. So the "dance" part is adapted: the
//   mission invites the child to play again after winning and add a spin dance (any program that
//   brings the gears to the stage wins; extra spin blocks only cost the par star on that replay).
import type { LevelDef } from "../levels.ts";

const F = "forward()";
const L = "left()";
const R = "right()";
const J = "jump()";
const M = "mine()";
const prog = (...steps: string[]) => steps.join("\n");

export const ISLAND_28: LevelDef[] = [
  {
    kind: "predict",
    little: true,
    title: "Ride Guess",
    tag: "Tutorial",
    theme: "meadow",
    mission: "Here is a fair ride with 6 blocks. Which glowing tile will Nano stop on? Tap it, then watch the ride!",
    learn: "Read every block in order before you run. Then you know where Nano goes.",
    view: "blocks",
    program: prog(F, M, F, R, J, F),
    ask: "end_tile",
    choices: ["2,0", "4,2", "2,4"],
    heights: ["..2..", "..2..", "11111", "..2..", "1.2.."],
    objects: [".....", ".....", "E.R.F", ".....", "P...."],
    hints: [
      "Put your finger on Nano. Move it for each block, one by one.",
      "Mine breaks the rock. Then Nano turns Right, not Left.",
      "After the Right turn, Nano jumps up and rolls one more tile.",
    ],
    ai: {
      title: "Far, far away",
      body: "The internet joins computers all over the world. A message can go from your home to Grandma far away, very fast.",
      question: "What joins computers that are far apart?",
      options: ["🌐 The internet", "🧸 A teddy"],
      answer: 0,
      why: "The internet links computers in homes, schools and towns everywhere.",
    },
  },
  {
    kind: "code",
    little: true,
    title: "Mixed-Up Ride",
    tag: "Practice",
    theme: "farm",
    mission: "The seven ride blocks got mixed up! Drag them into order. Tap Step to check each block.",
    learn: "Each block needs its own place. Step lets you check them one by one.",
    heights: [".....", ".11..", "..2..", "..22.", "11..."],
    objects: [".....", ".E...", ".....", "..RF.", "Pf..."],
    palette: ["F", "L", "R", "J", "M"],
    par: 7,
    starter: prog(J, F, L, M, F, R, F),
    solution: prog(F, R, J, M, F, L, F),
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\nright()\njump()\nmine()\njump()\nleft()\njump()",
    ],
    hints: [
      "What must Nano do first? Look at the tile in front of it.",
      "Roll, turn Right, then Jump up. Mine the rock next.",
      "Forward, Right, Jump, Mine, Forward, Left, Forward.",
    ],
    ai: {
      title: "Postcard address",
      body: "A postcard needs Grandma's address. A message on the internet needs an address too, so it finds the right computer.",
      question: "What does a postcard need to reach Grandma?",
      options: ["🏠 Her address", "🎨 A sticker"],
      answer: 0,
      why: "The address tells where to go. Every computer on the internet has an address too.",
    },
  },
  {
    kind: "code",
    little: true,
    title: "Gear Hunt Loop",
    tag: "Twist",
    theme: "meadow",
    mission: "Build the bridge first! Then grab the 3 gears in any order you like and climb up to the flag.",
    learn: "A puzzle can have more than one right answer.",
    heights: [".....", ".11..", ".11..", ".1...", ".....", ".222.", "....."],
    objects: [".....", ".GG..", ".NG..", ".R...", ".B...", ".FPQ.", "....."],
    palette: ["F", "L", "R", "J", "M"],
    buildHeight: 1,
    par: 12,
    solution: prog(F, R, F, R, F, R, F, L, M, F, F, J),
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\nright()\njump()\nright()\njump()\nright()\njump()\nleft()\nmine()\njump()\njump()\njump()",
    ],
    hints: [
      "Tap the ore, then tap the glowing water to make the bridge.",
      "The gears make a little ring. Go round it, back to the start.",
      "Round the ring, then face the rock: Mine, Forward, Forward, Jump.",
    ],
    ai: {
      title: "Many roads",
      body: "A message can take different roads through many computers. Like your gears, the order can change. It still gets there!",
      question: "A road is broken. Can the message still get to Grandma?",
      options: ["👍 Yes", "👎 No"],
      answer: 0,
      why: "Yes! The internet finds another road, just like you found another way round.",
    },
  },
  {
    kind: "code",
    little: true,
    title: "Parade Bump",
    tag: "Debug",
    theme: "city",
    mission: "The parade stops at the step! One block is wrong. Tap Step to find it, then fix it.",
    learn: "Mine breaks a rock. Jump goes up a step. Pick the right one!",
    heights: ["11....", "......", "..122.", "..1...", ".11...", "......"],
    objects: ["Pf....", "......", "..R.F.", "......", ".E....", "......"],
    palette: ["F", "L", "R", "J", "M"],
    par: 8,
    starter: prog(F, L, F, M, F, R, M, F),
    solution: prog(F, L, F, M, F, R, J, F),
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\nleft()\njump()\nmine()\njump()\nright()\njump()\njump()",
    ],
    hints: [
      "Tap Step. Where does Nano stop?",
      "There is no rock at the step. Nano needs to go up.",
      "Swap the second Mine for a Jump.",
    ],
    ai: {
      title: "Little pieces",
      body: "A big message is cut into small pieces. Each piece travels on its own. Grandma's computer puts them back in order.",
      question: "One piece got lost. What does the computer do?",
      options: ["🔁 Ask again", "🗑️ Give up"],
      answer: 0,
      why: "The computer sees a piece is missing and asks for it again. Then it fixes the message, like you fix a bug!",
    },
  },
  {
    kind: "code",
    little: true,
    title: "Grand Fair Finale",
    tag: "Boss",
    theme: "meadow",
    mission: "Bring 3 gears up to the fair stage! You need all your blocks. Win, then play again with a spin dance!",
    learn: "All your blocks work together in one big program.",
    heights: [".1....", ".2....", ".222..", "...2..", "...3..", "...3..", "11...."],
    objects: [".S....", ".G....", "..RG..", "......", "...G..", "...F..", "Pf...."],
    palette: ["F", "L", "R", "J", "M"],
    par: 10,
    solution: prog(J, F, L, M, F, F, R, F, J, F),
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\njump()\nleft()\nmine()\njump()\njump()\nright()\njump()\njump()\njump()",
    ],
    hints: [
      "Point at each tile. Is it a step up? Is there a rock?",
      "Jump up first. At the rock, turn Left and Mine it.",
      "Jump, Forward, Left, Mine, Forward 2, Right, Forward, Jump, Forward.",
    ],
    ai: {
      title: "Cables under the sea",
      body: "Long cables under the sea carry the internet from country to country. Wi-Fi carries it the last bit to your tablet.",
      question: "How do messages cross the big sea?",
      options: ["🐟 Fish", "🔌 Sea cables", "🐦 Birds"],
      answer: 1,
      why: "Long cables lie on the sea floor. Messages zoom through them to the other side of the world!",
    },
  },
];
