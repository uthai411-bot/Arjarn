// Island 57 "Packet Pier" (G5, island 8 of 10: Big Bots 2: Counting, Data, Logic and Bits).
// Topic: Messages travel in small packets with addresses, and routers pass them along
// Strands: NET, ALG, SYS. Theme: harbor. Full brief: docs/botopia-islands.json ("57").
//   1. Tutorial (blocks, faded-copy): First Packet: Nano is a packet on cable tiles (lineOnly) from a house to the server flag; the starter is until + if/else with one branch empty.
//   2. Practice (blocks, test-cases): The same router program must deliver on 3 cable networks with different bends.
//   3. Twist (blocks, test-cases): The same router program meets a network where one cable is cut (a wall) and a detour exists; adjust the check order so it still delivers on all maps.
//   4. Debug (blocks, fix-bug): The router checks path_right before path_ahead, so packets take a long detour and miss the server on map 2. Reorder the checks.
//   5. Boss (blocks, mini-project): A jam (rock) blocks one cable and must be mined; one program must win 3 test networks.
//
// Build notes:
// - Levels 1-3 are cable networks: Nano may only walk on cable tiles (lineOnly), drawn with cables() below.
// - Level 4 (Debug) and level 5 (Boss) are piers over the harbor water, drawn with grid(). The Boss can't
//   be lineOnly: a mined rock leaves a plain tile, not a cable tile, so Nano could never step onto it.
// - Debug, map 2: the starter follows the right-hand side (right first). On a ring of cables that
//   keeps the ring on its right, so it goes round and round and never reaches the server (a routing loop).
//   Checking "path ahead" first sends the packet down the straight cable to the server.
import type { LevelDef, MapSpec } from "../levels.ts";
import { grid } from "./trail.ts";

/**
 * A cable network on dry land (use with lineOnly): '.' cable tile, '#' plain ground, 'S' Nano (facing
 * `dir`), 'F' the server flag, 'P' player start, 'H' building, 'T' tree, 'f' flowers. A ring of water
 * goes round the edge.
 */
function cables(rows: string[], dir: "N" | "E" | "S" | "W"): MapSpec {
  const w = Math.max(...rows.map((r) => r.length));
  const sea = ".".repeat(w + 2);
  const heights = [sea];
  const objects = [sea];
  for (const r of rows.map((r) => r.padEnd(w, "#"))) {
    heights.push("." + "1".repeat(w) + ".");
    objects.push("." + [...r].map((c) => (c === "." ? "l" : c === "#" ? "." : c === "S" ? dir : c)).join("") + ".");
  }
  heights.push(sea);
  objects.push(sea);
  return { heights, objects };
}

/** The router from Practice: straight on if it can, else turn towards the cable. */
const ROUTER =
  "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()";

const AI_PACKETS = {
  title: "Messages come in packets",
  body:
    "When you send a photo, the computer cuts it into many small packets. Each packet carries the address it must go to and a number, so the computer at the other end can put the photo back together in the right order.",
  question: "Why does each packet carry a number?",
  options: [
    "So the packet can count the routers",
    "So the pieces can be put back in the right order",
    "So the photo looks brighter",
  ],
  answer: 1,
  why: "Packets can arrive in a mixed-up order. The numbers tell the receiving computer how to put the message back together.",
};

const tutorial = cables(
  [
    "##########",
    "###.....##",
    "#T#.###.##",
    "###F###.#f",
    "#H#####.##",
    "#S......##",
    "####P#####",
  ],
  "E",
);

const practiceA = cables(
  [
    "###########",
    "#S..#######",
    "#H#.####f##",
    "###....####",
    "######.##T#",
    "#P####...F#",
    "###########",
  ],
  "E",
);
const practiceB = cables(
  [
    "##########",
    "##F...####",
    "#####.##T#",
    "#####...##",
    "#######.##",
    "#P#####S##",
    "#######H##",
  ],
  "N",
);
const practiceC = cables(
  [
    "##########",
    "##.....SH#",
    "##.#######",
    "##.###f###",
    "##.....###",
    "######.###",
    "#P####F###",
  ],
  "W",
);

const twistA = cables(
  [
    "##############",
    "####......####",
    "####.####.##T#",
    "#S.....H.....F",
    "#H############",
    "###P##########",
  ],
  "E",
);
const twistB = cables(
  [
    "#########",
    "###HS####",
    "####.####",
    "##...####",
    "##.#.##T#",
    "##.#H####",
    "##...####",
    "####.####",
    "#P##F####",
  ],
  "S",
);
const twistC = cables(
  [
    "##########",
    "##....F###",
    "##.#######",
    "##.....#f#",
    "######.###",
    "######.#P#",
    "######S###",
    "######H###",
  ],
  "N",
);

const debugA = grid(
  [
    "##########",
    "#S.....###",
    "###.##.###",
    "###.##.###",
    "######...F",
  ],
  "E",
);
const debugB = grid(
  [
    "##.....##",
    "##.###.##",
    "##S###.##",
    "##.....##",
    "######.##",
    "######.##",
    "######F##",
  ],
  "N",
);

const bossA = grid(
  [
    "S..R...####",
    "######.####",
    "######R####",
    "######....F",
  ],
  "E",
);
const bossB = grid(
  [
    "##S#####",
    "##.#####",
    "##R#####",
    "##....##",
    "#####.##",
    "#####R##",
    "##F...##",
  ],
  "S",
);
const bossC = grid(
  [
    "#F.....###",
    "######.###",
    "######.###",
    "######.###",
    "######.RRS",
  ],
  "W",
);

export const ISLAND_57: LevelDef[] = [
  {
    kind: "code",
    title: "First Packet",
    tag: "Tutorial",
    theme: "harbor",
    lineOnly: true,
    mission:
      "Nano is a tiny packet! The computer in the house (the client) is asking the server for a web page, so Nano must ride the cable to the server flag. The else part of the program is empty. Fill it in so Nano turns at every corner.",
    learn: "A packet follows the cable: go straight while you can, and turn when the cable bends.",
    ...tutorial,
    palette: ["F", "L", "R", "until", "ifelse"],
    conds: ["pathAhead"],
    par: 4,
    starter: "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        pass",
    solution: "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        left()",
    mustFail: ["while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        right()"],
    hints: [
      "Press Run and watch the first corner. Nano stops and does nothing, because the else part is empty.",
      "Look at the map: every corner on this cable bends the same way. Which way is it?",
      "Put Turn left inside else. Then: if path ahead, move forward, else turn left.",
    ],
    ai: AI_PACKETS,
  },
  {
    kind: "code",
    title: "Three Networks",
    tag: "Practice",
    theme: "harbor",
    lineOnly: true,
    mission:
      "A router is a machine that passes packets along. Write ONE router program that delivers Nano on all 3 cable networks. Some cables bend left and some bend right!",
    learn: "One good rule can work on many networks: go straight, else turn to where the cable goes.",
    ...practiceA,
    tests: [practiceB, practiceC],
    palette: ["F", "L", "R", "until", "ifelse"],
    conds: ["pathAhead", "pathLeft", "pathRight"],
    par: 6,
    solution: ROUTER,
    mustFail: [
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        left()",
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        right()",
    ],
    hints: [
      "The program from First Packet only turns left. Try it on all 3 maps and see where it gets stuck.",
      "When there is no path ahead, Nano must ask a second question: is the cable on the left?",
      "Repeat until at the flag: if path ahead, move forward; else, if path on the left, turn left, else turn right.",
    ],
    ai: {
      title: "Addresses on the internet",
      body:
        "Every device on the internet has an IP address, a number like 192.168.1.5. It works like the address on a letter. Routers read the address on each packet and pass it one step closer to where it is going.",
      question: "What is an IP address most like?",
      options: ["A secret password", "The name of a game", "The address on a letter"],
      answer: 2,
      why: "An IP address tells the network where a packet should go, just like an address tells the post office where a letter should go.",
    },
  },
  {
    kind: "code",
    title: "Cut Cable",
    tag: "Twist",
    theme: "harbor",
    night: true,
    lineOnly: true,
    mission:
      "A storm knocked a wall onto two cables! The straight cable now ends at the wall, but there is a detour around it. Your router from Three Networks gets stuck. Change the order of its checks so Nano looks for a way round first, and still reaches the server on all 3 maps.",
    learn: "The order of your checks matters. Checking the side first lets the packet find a way around a broken cable.",
    ...twistA,
    tests: [twistB, twistC],
    palette: ["F", "L", "R", "until", "ifelse"],
    conds: ["pathAhead", "pathLeft", "pathRight"],
    par: 7,
    solution:
      "while not at_flag():\n    if path_left():\n        left()\n        forward()\n    else:\n        if path_ahead():\n            forward()\n        else:\n            right()",
    mustFail: [
      ROUTER,
      "while not at_flag():\n    if path_left():\n        left()\n    else:\n        if path_ahead():\n            forward()\n        else:\n            right()",
    ],
    hints: [
      "Run the old router and watch. Nano goes straight to the wall, turns back, and goes straight again. Going straight first is the problem here.",
      "Try the hand-on-the-wall trick: always check the LEFT side first, then ahead, then turn right. After turning left, move forward at once, or Nano just spins.",
      "Repeat until at the flag: if path on the left, (turn left, move forward); else, if path ahead, move forward, else turn right.",
    ],
    ai: {
      title: "Routers find another way",
      body:
        "The internet was built with many links between routers, so there is often more than one road. If a cable breaks, routers notice and send packets another way. That's why a website usually still works when one cable is cut.",
      question: "One cable on the internet breaks. What usually happens?",
      options: [
        "Routers send the packets another way",
        "The whole internet stops",
        "The packets wait until the cable is fixed",
      ],
      answer: 0,
      why: "Packets can take a different road through other routers, so a single broken cable rarely stops a message.",
    },
  },
  {
    kind: "code",
    title: "Round and Round",
    tag: "Debug",
    theme: "harbor",
    mission:
      "This router checks the RIGHT side before it looks ahead. On map 1 it still gets there after a little detour. On map 2 the packet goes round and round the ring and never reaches the server! Find the bug and fix the order of the checks.",
    learn: "The order of the checks decides the route. On a ring, turning before going straight can send packets in circles forever.",
    ...debugA,
    tests: [debugB],
    palette: ["F", "L", "R", "until", "ifelse"],
    conds: ["pathAhead", "pathLeft", "pathRight"],
    par: 7,
    starter:
      "while not at_flag():\n    if path_right():\n        right()\n        forward()\n    else:\n        if path_ahead():\n            forward()\n        else:\n            left()",
    solution:
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_right():\n            right()\n            forward()\n        else:\n            left()",
    hints: [
      "Run it on map 2 and watch the corners of the ring. At the corner next to the server's cable, which way does Nano go?",
      "At that corner there is a path ahead AND a path on the right. The program asks about the right side first, so it always turns.",
      "Swap the two checks: first if path ahead, move forward; else, if path on the right, (turn right, move forward); else turn left.",
    ],
    ai: {
      title: "Stopping lost packets",
      body:
        "Sometimes routers make a mistake and pass a packet round in a circle. To stop it going forever, each packet carries a number called its time to live. Every router makes the number one smaller, and when it reaches zero the packet is thrown away.",
      question: "Why does a packet carry a time to live number?",
      options: [
        "So it knows what time it is",
        "So it can travel faster",
        "So a lost packet can't go round in circles forever",
      ],
      answer: 2,
      why: "Each router lowers the number by one. A packet stuck in a loop reaches zero and is dropped instead of clogging the network.",
    },
  },
  {
    kind: "code",
    title: "Rush Hour",
    tag: "Boss",
    theme: "harbor",
    mission:
      "Rush hour at Packet Pier! Jams (rocks) block the cables on the piers. Lots of clients are asking the server for pages at once. Write ONE router program that mines every jam, follows every bend and delivers Nano to the server on all 3 networks.",
    learn: "A good router checks for trouble first (a jam), then goes straight, then turns to where the cable goes.",
    ...bossA,
    tests: [bossB, bossC],
    palette: ["F", "L", "R", "M", "until", "ifelse"],
    conds: ["rockAhead", "pathAhead", "pathLeft", "pathRight"],
    par: 8,
    solution:
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    else:\n        if path_ahead():\n            forward()\n        else:\n            if path_left():\n                left()\n            else:\n                right()",
    mustFail: [
      ROUTER,
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    else:\n        if path_ahead():\n            forward()\n        else:\n            left()",
    ],
    hints: [
      "Start with your router from Three Networks. What happens when Nano meets a jam?",
      "A jam is not a path, so add one more question at the very top: is there a rock ahead? If yes, mine it.",
      "Repeat until at the flag: if rock ahead, mine; else, if path ahead, move forward; else, if path on the left, turn left, else turn right.",
    ],
    ai: {
      title: "Client, server, internet, web",
      body:
        "Your tablet is a client: it asks for a web page. A server is a computer that answers by sending the page back in packets. The internet is the huge network of cables and routers. The web is all the websites and their pages, which are sent over the internet. Email and online games use the internet too.",
      question: "Which sentence is true?",
      options: [
        "The internet and the web are exactly the same thing",
        "The web is one of many things that use the internet",
        "A server is the tablet you hold",
      ],
      answer: 1,
      why: "The internet is the network that carries packets. The web, email, video calls and games all travel on it.",
    },
  },
];
