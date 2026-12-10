// Island 66 "Webpage Weir" (G6, island 10 of 11: Big Bots 3: Functions, Bytes and First Python).
// Topic: How a web page loads: a request travels to the server and many response packets come back
// Strands: NET, SEC, ALG, SYS. Theme: maze. Full brief: docs/botopia-islands.json ("66").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 66.
//   1. Tutorial (typed-blocks, faded-copy): The request packet travels cables from a laptop to the web-server flag with hop(n) calls and a turn; the starter misses the last call.
//   2. Practice (typed-blocks, test-cases): A page is split into 3 packets on 3 cable routes at once (swarm). One while + if/else program must deliver them all.
//   3. Twist (NEW_KIND:predict, predict-output): End-tile mode, typed view: the read-only response program on the return network. Tap where the response arrives; the AI card explains DNS.
//   4. Debug (typed-blocks, fix-bug): 'while path_ahead(): forward()' never ends on a ring cable (the friendly step-limit clue fires). Change it to 'while not at_flag()' with the right check.
//   5. Boss (typed-blocks, mini-project): Page Load: deliver the request around a broken link (a rock to mine) with hop(n) plus decisions on 3 test networks.
import type { LevelDef } from "../levels.ts";

// Practice: one maze with three separate cable routes. The swarm maps share every hedge; only the
// packet (Nano) and its server (flag) move. Every corner on every route is a right turn.
const SWARM_HEIGHTS = [
  ".............",
  ".11111111111.",
  ".11111111111.",
  ".11111111111.",
  ".11111111111.",
  ".11111111111.",
  ".11111111111.",
  ".11111111111.",
  ".11111111111.",
  ".11111111111.",
  ".............",
];

const BOSS_HEIGHTS = [
  ".........",
  ".1111111.",
  ".1111111.",
  ".1111111.",
  ".1111111.",
  ".1111111.",
  ".1111111.",
  ".1111111.",
  ".........",
];

export const ISLAND_66: LevelDef[] = [
  {
    kind: "code",
    title: "Request Sent",
    tag: "Tutorial",
    theme: "maze",
    python: true,
    mission:
      "Your laptop wants a web page! A request packet must travel the cables to the web server (the flag). The code is almost finished, but it forgets the last hop. Finish it!",
    learn: "A function with an input, like hop(n), moves n squares: hop(5) and hop(3) run the same code with different numbers.",
    heights: [
      ".........",
      ".1111111.",
      ".1111111.",
      ".1111111.",
      ".1111111.",
      ".1111111.",
      ".........",
    ],
    objects: [
      ".........",
      ".HHHHHFH.",
      ".L..HH.H.",
      ".HH.HH.H.",
      ".E.....H.",
      ".PHHHHHH.",
      ".........",
    ],
    palette: ["F", "L", "R", "rep", "fn"],
    par: 5,
    starter: "def hop(n):\n    for i in range(n):\n        forward()\n\nhop(5)\nleft()",
    solution: "def hop(n):\n    for i in range(n):\n        forward()\n\nhop(5)\nleft()\nhop(3)",
    hints: [
      "Press Run and watch where the packet stops. What is still missing?",
      "After left(), count the cable squares from the packet up to the server.",
      "Add one more line at the very end: hop(3).",
    ],
    ai: {
      title: "The HTTPS padlock",
      body:
        "Your request passes many routers on its way to the server. With HTTPS (the padlock next to the web address), the request is locked with encryption. The routers can carry it, but they can't read it or secretly change it.",
      question: "What does the padlock next to a web address tell you?",
      options: [
        "The website is always honest and safe",
        "The connection is encrypted, so others on the way can't read it",
        "The website will load faster",
      ],
      answer: 1,
      why: "The padlock only protects the trip. A fake shop can have a padlock too, so still check who you are talking to.",
    },
  },
  {
    kind: "code",
    title: "Three Packets at Once",
    tag: "Practice",
    theme: "maze",
    python: true,
    swarm: true,
    mission:
      "A web page is too big for one packet, so it is split into 3. Each packet has its own cable route to its server. Write ONE program that delivers all 3 packets at the same time.",
    learn: "One while loop with if / else can handle many different routes: look first, then decide.",
    heights: SWARM_HEIGHTS,
    objects: [
      ".............",
      ".E.....H.HHH.",
      ".HHHHH.H.HHH.",
      ".P.L.HFH.HHH.",
      ".HHHHHHH.HHH.",
      ".HHH.....HHH.",
      ".HHHHHHHHHHH.",
      ".H...HHHHHHH.",
      ".H.HHHHHHHHH.",
      ".H...........",
      ".............",
    ],
    tests: [
      {
        heights: SWARM_HEIGHTS,
        objects: [
          ".............",
          ".......H.HHH.",
          ".HHHHH.H.HHH.",
          ".....H.HSHHH.",
          ".HHHHHHH.HHH.",
          ".HHHF....HHH.",
          ".HHHHHHHHHHH.",
          ".H...HHHHHHH.",
          ".H.HHHHHHHHH.",
          ".H...........",
          ".............",
        ],
      },
      {
        heights: SWARM_HEIGHTS,
        objects: [
          ".............",
          ".......H.HHH.",
          ".HHHHH.H.HHH.",
          ".....H.H.HHH.",
          ".HHHHHHH.HHH.",
          ".HHH.....HHH.",
          ".HHHHHHHHHHH.",
          ".H..FHHHHHHH.",
          ".H.HHHHHHHHH.",
          ".H........W..",
          ".............",
        ],
      },
    ],
    palette: ["F", "L", "R", "while", "ifelse"],
    conds: ["pathAhead", "pathLeft", "pathRight", "atFlag"],
    par: 4,
    solution: "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        right()",
    hints: [
      "You can't count squares: the 3 routes are all different. Let each packet look ahead instead.",
      "Repeat while not at_flag(). Inside: if the path ahead is open, move forward. If not, turn. Every corner turns the same way.",
      "while not at_flag(): if path_ahead(): forward(), else: right().",
    ],
    ai: {
      title: "Real updates, fake pop-ups",
      body:
        "Big downloads, like app updates, arrive as thousands of packets. Real updates come from your device's settings or its official app store. Tricksters make web pop-ups that shout: 'Your device is broken! Download this fix now!'",
      question: "A website pop-up says your phone has a virus and you must download its 'fix'. What do you do?",
      options: ["Download it quickly", "Close the pop-up and tell an adult", "Type in your password to check"],
      answer: 1,
      why: "Real updates come from settings or the official app store, never from scary pop-ups. Close it and tell an adult.",
    },
  },
  {
    kind: "predict",
    title: "The Page Comes Back",
    tag: "Twist",
    theme: "maze",
    mission:
      "The server (the flag) got your request! Now it sends the page back. The response packet follows this code on the return cables. Read it and tap the square where the response arrives.",
    learn: "Trace code one line at a time: hop(2) is 2 steps, and a while loop keeps going until its question becomes false.",
    question: "Where does the response packet stop?",
    view: "typed",
    program:
      "def hop(n):\n    for i in range(n):\n        forward()\n\nhop(2)\nright()\nhop(3)\nleft()\nwhile path_ahead():\n    forward()",
    ask: "end_tile",
    choices: ["4,7", "8,1", "8,4", "8,7"],
    heights: [
      "...........",
      ".111111111.",
      ".111111111.",
      ".111111111.",
      ".111111111.",
      ".111111111.",
      ".111111111.",
      ".111111111.",
      "...........",
    ],
    objects: [
      "...........",
      ".HHH.....H.",
      ".HHH.HHHHH.",
      ".HHH.HHHHH.",
      ".FE......H.",
      ".HHH.HHHHH.",
      ".HHH.HHHHH.",
      ".HHH.....H.",
      "...........",
    ],
    hints: [
      "Start at the packet and follow one line at a time. Point at each square as you count.",
      "hop(2), then turn right, then hop(3). Which way is right when the packet faces east?",
      "After left(), the while loop moves forward again and again until the cable ends at a hedge.",
    ],
    ai: {
      title: "The internet's phone book",
      body:
        "Computers find each other with numbers called IP addresses, like 192.0.2.10. People remember names like a school's website name. DNS works like a phone book: before your request leaves, your device asks a DNS server for the number that goes with the name.",
      question: "You type a website's name. What does DNS do first?",
      options: [
        "It finds the website's number (its IP address)",
        "It draws the web page on your screen",
        "It checks your spelling homework",
      ],
      answer: 0,
      why: "DNS turns the name into an IP address, so the request knows where to go. Then the server can send the page back.",
    },
  },
  // Adapted from the brief: on a ring the old loop "while path_ahead(): forward()" can only circle if
  // the packet also turns, and Nano stops the moment it reaches the flag, so a program that only swaps
  // the loop question would drive the very same circle. The starter therefore circles with a right-turn
  // check, and the fix has two parts: the loop asks "while not at_flag()" AND the check looks for the
  // exit on the left. Both mustFail programs below show that each half alone still loses.
  {
    kind: "code",
    title: "Round and Round",
    tag: "Debug",
    theme: "maze",
    python: true,
    mission:
      "Oh no, the request packet is stuck on a ring cable! The loop asks 'while path_ahead()', and on a ring there is always a path ahead, so it never stops. Fix the loop and help the packet take the exit to the server.",
    learn: "A loop needs a question that can become false: 'while not at_flag()' stops at the goal, but 'while path_ahead()' may never stop.",
    heights: [
      "...........",
      ".111111111.",
      ".111111111.",
      ".111111111.",
      ".111111111.",
      ".111111111.",
      ".111111111.",
      ".111111111.",
      "...........",
    ],
    objects: [
      "...........",
      ".HHHHF..HH.",
      ".HH.HHH.HH.",
      ".H...E...H.",
      ".HH.HHH.HH.",
      ".HH.HHH.HH.",
      ".H.......H.",
      ".HH.HHH.HH.",
      "...........",
    ],
    palette: ["F", "L", "R", "while", "if"],
    conds: ["pathAhead", "pathLeft", "pathRight", "atFlag"],
    par: 4,
    starter: "while path_ahead():\n    if path_right():\n        right()\n    forward()",
    solution: "while not at_flag():\n    if path_left():\n        left()\n    forward()",
    mustFail: [
      "while not at_flag():\n    if path_right():\n        right()\n    forward()",
      "while path_ahead():\n    if path_left():\n        left()\n    forward()",
    ],
    hints: [
      "Run it and watch the packet go round and round. On the ring, is there ever a square with no path ahead?",
      "Change the loop to while not at_flag(). Then look at the exit cable to the server: is it on the packet's left or its right?",
      "while not at_flag(): if path_left(): left(), and then forward() at the end of the loop.",
    ],
    ai: {
      title: "Bug fixes travel as updates",
      body:
        "Programmers find and fix bugs like this one all the time. Then they send the fix to everyone as an update. Some updates close security holes that attackers could use, so it is smart to install them soon.",
      question: "Your tablet says a security update is ready. What should you do?",
      options: [
        "Ignore it forever",
        "Install it soon (ask an adult if you are not sure)",
        "Turn off the Wi-Fi so the message goes away",
      ],
      answer: 1,
      why: "Updates fix bugs and close security holes. Installing them soon keeps your device and your data safer.",
    },
  },
  {
    kind: "code",
    title: "Page Load",
    tag: "Boss",
    theme: "maze",
    python: true,
    mission:
      "Boss time: load the page on 3 different networks with ONE program! Some cables are broken (rocks): fix them with mine(). Some cables are dead ends, so count your hops and choose the right turn at every corner.",
    learn: "Put decisions inside functions: hop(n) checks for a broken link before every step, and turn() picks the open side.",
    heights: BOSS_HEIGHTS,
    objects: [
      ".........",
      ".P.L.HHH.",
      ".HHHHHHH.",
      ".HHHHHHH.",
      ".HHH.HHH.",
      ".HHH..RF.",
      ".H.H.HHH.",
      ".E.R..HH.",
      ".........",
    ],
    tests: [
      {
        heights: BOSS_HEIGHTS,
        objects: [
          ".........",
          ".E.R..HH.",
          ".H.H.HHH.",
          ".HHH..RF.",
          ".HHH.HHH.",
          ".HHHHHHH.",
          ".HHHHHHH.",
          ".HHHHHHH.",
          ".........",
        ],
      },
      {
        heights: BOSS_HEIGHTS,
        objects: [
          ".........",
          ".ER...HH.",
          ".HHH.HHH.",
          ".FR..HHH.",
          ".HH.HHHH.",
          ".HHHHHHH.",
          ".HHHHHHH.",
          ".HHHHHHH.",
          ".........",
        ],
      },
    ],
    palette: ["F", "L", "R", "M", "rep", "while", "ifelse", "fn"],
    conds: ["pathAhead", "pathLeft", "pathRight", "rockAhead", "atFlag"],
    par: 12,
    // Dead-end stubs (straight on past each corner, and one side cable per network) make a plain
    // "follow any open cable" loop get lost, so counted hops with hop(n) are needed.
    mustFail: [
      // Mine at every step: Mine with no rock ahead stops the run
      "def hop(n):\n    for i in range(n):\n        mine()\n        forward()\n\ndef turn():\n    if path_left():\n        left()\n    else:\n        right()\n\nhop(3)\nturn()\nhop(2)\nturn()\nhop(3)",
      // the classic wall-follower: runs into a dead end past a corner and goes back and forth
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
      // fixed turns copied from one map: the corners turn differently on the other networks
      "def hop(n):\n    for i in range(n):\n        if rock_ahead():\n            mine()\n        forward()\n\nhop(3)\nleft()\nhop(2)\nright()\nhop(3)",
      // forgets the broken links: bumps into a rock
      "def hop(n):\n    for i in range(n):\n        forward()\n\ndef turn():\n    if path_left():\n        left()\n    else:\n        right()\n\nhop(3)\nturn()\nhop(2)\nturn()\nhop(3)",
    ],
    solution:
      "def hop(n):\n    for i in range(n):\n        if rock_ahead():\n            mine()\n        forward()\n\ndef turn():\n    if path_left():\n        left()\n    else:\n        right()\n\nhop(3)\nturn()\nhop(2)\nturn()\nhop(3)",
    hints: [
      "A packet that just follows any open cable gets lost in the dead ends. Count the hops from corner to corner: all 3 networks have the same lengths, only the turns and the rocks change.",
      "Inside hop(n), before each forward(), ask rock_ahead() and mine() if it is true. Make turn() pick left() if path_left(), else right().",
      "Main code: hop(3), turn(), hop(2), turn(), hop(3). In hop(n): for i in range(n): if rock_ahead(): mine(), then forward().",
    ],
    ai: {
      title: "Back it up!",
      body:
        "Cables break and computers fail. A backup is an extra copy of your work kept in another place, like a cloud drive or a USB stick. If one copy is lost, the other one saves the day.",
      question: "You finished a big school project on your laptop. What is the best way to keep it safe?",
      options: ["Keep it only on the laptop", "Save a backup copy in a second place too", "Write the file name on paper"],
      answer: 1,
      why: "If the laptop breaks or gets lost, a second copy somewhere else keeps your work safe.",
    },
  },
];
