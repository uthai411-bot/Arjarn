// Island 41 "Router Roads" (G3, island 5 of 8: Little Bots 3: Tricks, Sensors and Signals).
// Topic: Messages travel as packets through router crossroads: pick a working, short route
// Strands: NET, ALG, PRG. Theme: maze. Full brief: docs/botopia-islands.json ("41").
// Levels (Little Bots: picture blocks, at most 12 blocks):
//   1. Tutorial (blocks, faded-copy): A packet-bot starts at a computer and must reach the server flag through 2 router crossroads. The starter has the route minus its last 2 blocks.
//   2. Practice (blocks, write-program): Three possible roads to the server; the par star needs the one with the fewest tiles.
//   3. Twist (blocks, write-program): The same network with a wall on the shortest road. Reroute by the next shortest path, so the internet still works.
//   4. Debug (blocks, fix-bug): The packet program turns into a dead end at a router. Fix the one wrong turn.
//   5. Boss (blocks, write-program): Deliver 3 message gears to the server; the repeated 'router hop' [F F R] becomes a My Move (par star).
// Map notes: '.' road, '#' water, 'H' a wall at the end of a dead-end road, 'G' a message gear.
// Crossroads (routers) have short dead-end roads, so a wrong turn bumps a wall instead of reaching the flag.
import type { LevelDef } from "../levels.ts";
import { grid } from "./trail.ts";

// Practice and Twist share one network: an up road (short), a middle road (medium) and a down road (long).
const THREE_ROADS = [
  "#..F..", //
  "#.###.",
  "#.###.",
  "S.....",
  "#.###.",
  "#.....",
];
// Twist: the same network with a wall on the up road.
const ROAD_CLOSED = THREE_ROADS.map((r, z) => (z === 1 ? "#H###." : r));

export const ISLAND_41: LevelDef[] = [
  {
    little: true,
    kind: "code",
    title: "Packet Post",
    tag: "Tutorial",
    theme: "maze",
    mission: "Nano is a packet with a message! Roll through 2 crossroads to the server flag. Add the last 2 blocks.",
    learn: "A route is the steps a message takes from one computer to another.",
    // Nano rolls straight over crossroads 1, turns at crossroads 2, then 2 steps down to the server.
    ...grid(
      [
        "##H#H##", //
        "##.#.##",
        "S.....H",
        "##.#.##",
        "##H#F##",
      ],
      "E",
    ),
    palette: ["F", "L", "R"],
    par: 7,
    starter: "forward()\nforward()\nforward()\nforward()\nright()",
    solution: "forward()\nforward()\nforward()\nforward()\nright()\nforward()\nforward()",
    hints: [
      "Tap Run and see where Nano stops.",
      "Nano stops at crossroads 2. The flag is 2 tiles down that road.",
      "Add 2 Forward blocks at the end.",
    ],
    ai: {
      title: "Messages travel in packets",
      body: "When you send a photo, the computer cuts it into small packets. Each packet travels on its own. At the end they join up again.",
      question: "How does a big photo travel on the internet?",
      options: ["📦 Small packets", "🐘 One lump"],
      answer: 0,
      why: "The photo is cut into small packets. They travel the roads and join up again at the end.",
    },
  },
  {
    little: true,
    kind: "code",
    title: "Three Roads",
    tag: "Practice",
    theme: "maze",
    mission: "Three roads go to the server: up, middle and down. Take the one with the fewest tiles for the star!",
    learn: "The shortest route has the fewest tiles. The message gets there fastest.",
    ...grid(THREE_ROADS, "E"),
    palette: ["F", "L", "R"],
    par: 8,
    solution: "forward()\nleft()\nforward()\nforward()\nforward()\nright()\nforward()\nforward()",
    hints: [
      "Count the tiles on each road. Which road is shortest?",
      "Up road: 6 tiles. Middle: 10. Down: 14. Which is the fewest?",
      "Forward, Left, Forward 3 times, Right, Forward 2 times.",
    ],
    ai: {
      title: "Routers pick the roads",
      body: "A router is a box that sends packets the right way, like a helper at a crossroads. Your home Wi-Fi box is a router!",
      question: "What does a router do?",
      options: ["🧭 Picks roads", "🍪 Bakes cookies"],
      answer: 0,
      why: "A router looks where each packet is going and sends it down a good road.",
    },
  },
  {
    little: true,
    kind: "code",
    title: "Road Closed",
    tag: "Twist",
    theme: "maze",
    mission: "Oh no, a wall blocks the up road! Find the next shortest road, so the message still gets there.",
    learn: "If one road is blocked, a packet can take another road.",
    ...grid(ROAD_CLOSED, "E"),
    palette: ["F", "L", "R"],
    par: 12,
    solution:
      "forward()\nforward()\nforward()\nforward()\nforward()\nleft()\nforward()\nforward()\nforward()\nleft()\nforward()\nforward()",
    hints: [
      "The up road is closed. Is the middle or the down road shorter?",
      "Take the middle road to the end, then go up to the server.",
      "Forward 5 times, Left, Forward 3 times, Left, Forward 2 times.",
    ],
    ai: {
      title: "The internet finds a way",
      body: "The internet has many roads. If one breaks, routers send the packets another way. So your video keeps playing!",
      question: "A road breaks. What do the packets do?",
      options: ["🔀 Other road", "🛑 Stop forever"],
      answer: 0,
      why: "Routers find another road. Lots of roads keep the internet working.",
    },
  },
  {
    little: true,
    kind: "code",
    title: "Dead End",
    tag: "Debug",
    theme: "maze",
    mission: "The packet turns the wrong way at a crossroads and hits a dead end. Fix the one wrong turn!",
    learn: "Left and right depend on where Nano faces. One wrong turn leads to a dead end.",
    // Nano rolls down, turns left at crossroads 1 and right at crossroads 2. The starter turns right
    // at crossroads 1 and bumps the wall at the end of that dead-end road.
    ...grid(
      [
        "##S##H", //
        "##.##.",
        "H.....",
        "##.##.",
        "##H##F",
      ],
      "S",
    ),
    palette: ["F", "L", "R"],
    par: 9,
    starter: "forward()\nforward()\nright()\nforward()\nforward()\nforward()\nright()\nforward()\nforward()",
    solution: "forward()\nforward()\nleft()\nforward()\nforward()\nforward()\nright()\nforward()\nforward()",
    hints: [
      "Tap Step. Watch Nano at the first crossroads.",
      "Nano turns into the dead-end road. The first turn is wrong.",
      "Swap the first Right block for a Left block.",
    ],
    ai: {
      title: "Wi-Fi is radio",
      body: "Wi-Fi sends packets through the air as radio waves. Your tablet talks to the router with no wires. Ask a grown-up before you join a new Wi-Fi.",
      question: "You see a new free Wi-Fi. What should you do?",
      options: ["🙋 Ask first", "👍 Just join"],
      answer: 0,
      why: "Some Wi-Fi is not safe. Ask a grown-up to check it first.",
    },
  },
  {
    little: true,
    kind: "code",
    title: "Router Hop",
    tag: "Boss",
    theme: "maze",
    mission: "Carry 3 message gears to the server! Find the router hop that repeats and make it a My Move.",
    learn: "A My Move gives a name to steps you use again and again.",
    // The server sits next door, but its road is walled off. The route is hop, hop, 2 steps over the
    // middle crossroads, hop, hop (each hop = forward, forward, right).
    ...grid(
      [
        "#FHS..H", //
        "#G###G#",
        "H..G..#",
        "###.#H#",
        "###H###",
      ],
      "E",
    ),
    palette: ["F", "L", "R", "fn"],
    par: 9,
    solution:
      "def my_move():\n    forward()\n    forward()\n    right()\n\nmy_move()\nmy_move()\nforward()\nforward()\nmy_move()\nmy_move()",
    hints: [
      "Find the 3 steps that come again and again at each corner.",
      "My Move is Forward, Forward, Right. Use it at each corner.",
      "My Move 2 times, Forward 2 times, then My Move 2 times.",
    ],
    ai: {
      title: "Every tablet has an address",
      body: "Each packet carries an address, like a house number. Routers read it, hop by hop, until the packet reaches your tablet.",
      question: "How does a packet know where to go?",
      options: ["🏠 An address", "🎲 Good luck"],
      answer: 0,
      why: "A packet carries the address it is going to. Each router reads it and passes the packet on.",
    },
  },
];
