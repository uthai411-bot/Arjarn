// Island 82 "Packet Plaza" (G8, island 8 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: Tuples: packets as (number, text) pairs that are split, reordered and reassembled
// Strands: NET, PRG, DAT. Theme: city. Full brief: docs/botopia-islands.json ("82").
// Level briefs:
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: p = (2, 'LLO'); seq, text = p; print(text, seq); and a loop over [(1,'HE'),(2,'LLO')]. Predict.
//   2. Practice (py2, write-program): Split msg into 4-character packets as (seq, text) tuples with range(0, len(msg), 4); print them, then size 5 on map 2.
//   3. Twist (py2, write-program): Packets arrive shuffled as tuples; sorted() and ''.join() rebuild the message, which is a route Nano then drives.
//   4. Debug (py2, fix-bug): The checker loops range(1, total) and misses the last number, and prints 'COMPLETE' inside the loop. Fix it to print 'RESEND n' for each gap or 'COMPLETE'.
//   5. Boss (py2, mini-project): Several messages' packets arrive mixed as (msg_id, seq, text). Rebuild each message in order, list resends, and print a delivery report.
// Adaptation: map data (vars) can only hold numbers, text and lists, not tuples. So in the Twist and the
// Boss the packets arrive "on the wire" as text like "3:RFF" or "A:2:YOU", and the program turns each one
// into a real tuple with split(':') and int() before sorting. That is also what real network code does.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

const DRIVE = "def drive(route):\n    for c in route:\n        if c == 'F':\n            forward()\n        elif c == 'L':\n            left()\n        else:\n            right()\n";
const PARSE = "packets = []\nfor p in arrived:\n    seq, text = p.split(':')\n    packets.append((int(seq), text))\n";
const BOSS_PARSE = "packets = []\nfor p in arrived:\n    mid, seq, text = p.split(':')\n    packets.append((mid, int(seq), text))\n";
const BOSS_DRIVE = "print('DELIVERED', done, 'OF', len(messages))\nfor i in range(done):\n    forward()\nright()\nwhile not at_flag():\n    forward()";

/** The Boss program. The options build the mustFail copies: no sort, the off-by-one range (last: "total"),
 *  or no completeness check (every message counted as delivered). */
const boss = (o: { sort?: boolean; last?: string; check?: boolean } = {}) =>
  BOSS_PARSE +
  (o.sort === false ? "" : "packets = sorted(packets)\n") +
  "done = 0\nfor mid, total in messages:\n    seqs = []\n    parts = []\n    for m, seq, text in packets:\n        if m == mid:\n            seqs.append(seq)\n            parts.append(text)\n" +
  (o.check === false
    ? "    print(mid, ''.join(parts))\n    done += 1\n"
    : `    if len(seqs) == total:\n        print(mid, ''.join(parts))\n        done += 1\n    else:\n        for n in range(1, ${o.last ?? "total + 1"}):\n            if n not in seqs:\n                print(mid, 'RESEND', n)\n`) +
  BOSS_DRIVE;

export const ISLAND_82: LevelDef[] = [
  {
    kind: "predict",
    title: "Packet Pairs",
    tag: "Tutorial",
    theme: "city",
    mission:
      "Welcome to Packet Plaza! Here every message travels in small pieces called packets. A packet is a TUPLE: a pair like (2, 'LLO') with a number and a piece of text. Read the program and type exactly what it prints.",
    learn:
      "A tuple groups values in round brackets: p = (2, 'LLO'). Unpacking gives each part a name: seq, text = p. A loop can unpack every pair: for seq, text in packets.",
    view: "py2",
    program:
      "p = (2, 'LLO')\nseq, text = p\nprint(text, seq)\nword = ''\nfor seq, text in [(1, 'HE'), (2, 'LLO')]:\n    print(seq, text)\n    word = word + text\nprint(word)",
    ask: "output",
    heights: ["1111111", "1111111", "1111111"],
    objects: ["H.H.H.H", "E.....F", "H.H.H.H"],
    hints: [
      "Line 2 unpacks the tuple: the first value goes into seq and the second into text. Then line 3 prints them in the order text, seq.",
      "The loop runs twice, once for each pair. Each time, seq and text get the two values of that pair, and the text is added to the end of word.",
      "Four lines are printed. The first is LLO 2, then one line for each pair (number first), and last the whole word made from the two pieces.",
    ],
    ai: {
      title: "Why the internet cuts messages up",
      body:
        "A photo or a video is far too big to send in one go. The internet cuts it into thousands of small packets, often around 1,500 bytes each. Many people's packets can then share the same cables, taking turns, like cars on a busy road.",
      question: "Why does the internet send a big file as many small packets?",
      options: [
        "Small packets are more fun to count",
        "So many users can share the network fairly, and a lost piece can be sent again on its own",
        "Because computers can only read 4 letters at a time",
      ],
      answer: 1,
      why: "Small packets take turns on the cables, so nobody blocks the road for long. And if one packet is lost, only that small piece needs to be sent again, not the whole file.",
    },
  },
  {
    kind: "code",
    title: "Packet Cutter",
    tag: "Practice",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["tuple", "string", "print"],
    mission:
      "The Plaza mail machine cuts each message msg into packets that are size letters long. Turn each piece into a tuple (seq, text), with seq counting 1, 2, 3..., and print it. Nano walks one block for each packet sent, then turns right and drives to the post office. Map 2 uses size 5!",
    learn:
      "range(0, len(msg), size) jumps from the start of one packet to the start of the next, and msg[i:i + size] slices one packet out (the last one may be shorter). (i // size + 1, text) packs its number and its text into one tuple.",
    ...trails(
      { moves: "E3 S2", stubs: true, vars: { msg: "LUNCHATNOON", size: 4 }, out: ["(1, 'LUNC')", "(2, 'HATN')", "(3, 'OON')"] },
      { moves: "S4 W2", stubs: true, vars: { msg: "MEETBYTHEFOUNTAIN", size: 5 }, out: ["(1, 'MEETB')", "(2, 'YTHEF')", "(3, 'OUNTA')", "(4, 'IN')"] },
      { moves: "N4 E3", stubs: true, vars: { msg: "PIZZAFRIDAY", size: 3 }, out: ["(1, 'PIZ')", "(2, 'ZAF')", "(3, 'RID')", "(4, 'AY')"] },
    ),
    palette: ["F", "R", "rep", "while"],
    par: 8,
    starter: "for i in range(0, len(msg), size):\n    text = msg[i:i + size]\n    print(text)",
    solution:
      "for i in range(0, len(msg), size):\n    text = msg[i:i + size]\n    packet = (i // size + 1, text)\n    print(packet)\n    forward()\nright()\nwhile not at_flag():\n    forward()",
    mustFail: [
      // packet size fixed at 4: wrong on the maps that use size 5 and 3
      "for i in range(0, len(msg), 4):\n    text = msg[i:i + 4]\n    packet = (i // 4 + 1, text)\n    print(packet)\n    forward()\nright()\nwhile not at_flag():\n    forward()",
      // counting full packets only: the short last packet is lost
      "for k in range(len(msg) // size):\n    text = msg[k * size:k * size + size]\n    packet = (k + 1, text)\n    print(packet)\n    forward()\nright()\nwhile not at_flag():\n    forward()",
      // prints the text without its packet number
      "for i in range(0, len(msg), size):\n    text = msg[i:i + size]\n    print(text)\n    forward()\nright()\nwhile not at_flag():\n    forward()",
    ],
    hints: [
      "The starter already cuts msg into pieces. Now each piece needs its number too, packed together with it in round brackets.",
      "i is 0, size, 2 * size... so what is i // size each time? Add 1 to get 1, 2, 3... Pack that number and text into a tuple called packet, print it, and add forward() inside the loop.",
      "After the loop: right(), then  while not at_flag():  with  forward()  inside it.",
    ],
    ai: {
      title: "What a packet carries",
      body:
        "Every internet packet has a header, like the outside of an envelope. It holds the address it is going to, the address it came from, and a sequence number that says where its piece fits in the whole message.",
      question: "Why does each packet need a sequence number?",
      options: [
        "So the receiver can put the pieces back in the right order",
        "To make the packet bigger",
        "So the packet can travel faster",
      ],
      answer: 0,
      why: "Packets can arrive in any order. The sequence number tells the receiving computer exactly where each piece belongs, just like the first number in your tuples.",
    },
  },
  {
    kind: "code",
    title: "Shuffled Mail",
    tag: "Twist",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["tuple", "list", "string", "algo"],
    mission:
      "Nano's route came over the network, but the packets arrived shuffled! The starter already turns each one into a tuple like (2, 'FFF'). Put them back in order with sorted( ), join the texts into one route with ''.join( ), print the route, then let drive(route) take Nano to the flag.",
    learn:
      "sorted( ) on a list of tuples sorts by the first value, then the second: exactly the sequence number here. for seq, text in sorted(packets) visits the pieces in order, and ''.join(parts) glues a list of texts together. The starter uses int(seq) because as text '10' sorts before '2'.",
    ...trails(
      { moves: "E2 S3 E2", vars: { arrived: ["2:FFF", "3:LFF", "1:FFR"] }, out: ["FFRFFFLFF"] },
      { moves: "S3 W2 N2 W1", vars: { arrived: ["3:RFF", "1:FFF", "4:LF", "2:RFF"] }, out: ["FFFRFFRFFLF"] },
      // 10 packets: sorting the raw text would put '10:F' before '1:FF', so the int() in the starter matters
      { moves: "S2 E4 S2 W2", vars: { arrived: ["6:F", "10:F", "2:L", "9:F", "1:FF", "4:FF", "8:R", "3:FF", "5:R", "7:F"] }, out: ["FFLFFFFRFFRFF"] },
    ),
    palette: ["F", "L", "R", "rep", "if", "fn"],
    par: 18,
    starter: DRIVE + "\n" + PARSE + "# put the packets in order, join their texts into route, print it, then drive(route)\n",
    solution: DRIVE + "\n" + PARSE + "parts = []\nfor seq, text in sorted(packets):\n    parts.append(text)\nroute = ''.join(parts)\nprint(route)\ndrive(route)",
    mustFail: [
      // joins the pieces in the order they arrived
      DRIVE + "\n" + PARSE + "parts = []\nfor seq, text in packets:\n    parts.append(text)\nroute = ''.join(parts)\nprint(route)\ndrive(route)",
      // sorts the raw text packets: works up to 9, but '10:F' comes before '2:L' on map 3
      DRIVE + "\n" + PARSE + "parts = []\nfor p in sorted(arrived):\n    seq, text = p.split(':')\n    parts.append(text)\nroute = ''.join(parts)\nprint(route)\ndrive(route)",
      // sorts the texts instead of the packets, so the numbers are thrown away
      DRIVE + "\n" + PARSE + "parts = []\nfor seq, text in packets:\n    parts.append(text)\nroute = ''.join(sorted(parts))\nprint(route)\ndrive(route)",
    ],
    hints: [
      "If you join the pieces in the order they arrived, the route is scrambled. Which value in each tuple tells you the right order?",
      "sorted(packets) puts the tuples in order of their first value, the seq. Loop over it with  for seq, text in sorted(packets):  and append each text to a list parts.",
      "parts = [], the loop that appends text, then  route = ''.join(parts),  print(route)  and  drive(route).",
    ],
    ai: {
      title: "Many roads, one message",
      body:
        "Packets from the same message do not always travel the same way. Routers send each one along whatever path looks best at that moment, so a later packet can overtake an earlier one. Your computer puts them back in order using their sequence numbers.",
      question: "Two packets of one message took different roads. What happens?",
      options: [
        "The message is lost",
        "They may arrive out of order, and the receiver sorts them by number",
        "The second packet waits at the start for the first one",
      ],
      answer: 1,
      why: "Taking different roads is normal on the internet. Arriving out of order is fine, because the sequence numbers let the receiver rebuild the message, just like sorted( ) did for Nano.",
    },
  },
  {
    kind: "code",
    title: "Missing Pieces",
    tag: "Debug",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["list", "logic", "print"],
    mission:
      "This checker looks at the packet numbers that arrived (got) and should print RESEND n for every missing number from 1 to total, or just COMPLETE when nothing is missing. It has two bugs: it never checks the last number, and it shouts COMPLETE far too often. Fix it!",
    learn:
      "range(1, total) stops BEFORE total, so to check 1 up to total you need range(1, total + 1). A line that should run once after a loop must not be indented inside the loop.",
    ...trails(
      { moves: "E4", vars: { got: [1, 2, 4, 5], total: 6 }, out: ["RESEND 3", "RESEND 6"] },
      { moves: "S3", vars: { got: [3, 1, 2, 5, 4], total: 5 }, out: ["COMPLETE"] },
      { moves: "W5", vars: { got: [2, 3, 5, 6], total: 7 }, out: ["RESEND 1", "RESEND 4", "RESEND 7"] },
    ),
    palette: ["F", "while"],
    par: 9,
    starter:
      "missing = 0\nfor n in range(1, total):\n    if n not in got:\n        print('RESEND', n)\n        missing += 1\n    if missing == 0:\n        print('COMPLETE')\nwhile not at_flag():\n    forward()",
    solution:
      "missing = 0\nfor n in range(1, total + 1):\n    if n not in got:\n        print('RESEND', n)\n        missing += 1\nif missing == 0:\n    print('COMPLETE')\nwhile not at_flag():\n    forward()",
    mustFail: [
      // only the range fixed: COMPLETE still printed on every round of the loop
      "missing = 0\nfor n in range(1, total + 1):\n    if n not in got:\n        print('RESEND', n)\n        missing += 1\n    if missing == 0:\n        print('COMPLETE')\nwhile not at_flag():\n    forward()",
      // only the indent fixed: the last packet is still never checked
      "missing = 0\nfor n in range(1, total):\n    if n not in got:\n        print('RESEND', n)\n        missing += 1\nif missing == 0:\n    print('COMPLETE')\nwhile not at_flag():\n    forward()",
    ],
    hints: [
      "Run it on map 1 and read what it prints. Packet 6 is missing, but the checker never asks about it. And COMPLETE appears before it has even finished checking.",
      "range(1, total) gives 1, 2 ... total - 1. Which number does it leave out? And the line if missing == 0: sits inside the loop, so it runs every round.",
      "Change line 2 to  for n in range(1, total + 1):  and move  if missing == 0:  (with its print) out of the loop, to the left edge.",
    ],
    ai: {
      title: "Please send that again",
      body:
        "On the web, TCP uses the sequence numbers to tell the sender which packets arrived. Any packet that is not confirmed is sent again. Live video calls and games often skip resending: a piece of a moment that has already passed is no use, so they just carry on.",
      question: "In a live video call one tiny packet is lost. What usually happens?",
      options: [
        "The call stops until the packet is found",
        "The whole call is sent again",
        "The app carries on, and you might see a tiny glitch",
      ],
      answer: 2,
      why: "For live sound and video, being on time matters more than being perfect, so the app skips the lost piece. Downloading a file is different: every packet must arrive, so the missing ones are resent.",
    },
  },
  {
    kind: "code",
    title: "Plaza Post Office",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["tuple", "list", "string", "algo"],
    mission:
      "Rush hour at the Plaza Post Office! Packets from several messages arrive mixed, like 'A:2:YOU' (message A, packet 2). messages lists each message and how many packets it has, like ['A', 3]. Rebuild every complete message, print RESEND lines for broken ones, then a DELIVERED report. Nano walks one block per delivered message, turns right and drives to the flag.",
    learn:
      "Sorting tuples compares the first values, then the second when they tie, so sorted() puts (mid, seq, text) packets in order of message AND packet number at once. Then one loop per message collects its pieces and checks for gaps.",
    ...trails(
      {
        moves: "E2 S3",
        stubs: true,
        vars: {
          messages: [["A", 3], ["B", 2], ["C", 2]],
          arrived: ["B:2:CAKE", "A:3:SOON", "C:1:BUS", "A:1:SEE", "B:1:BRING", "A:2:YOU"],
        },
        out: ["A SEEYOUSOON", "B BRINGCAKE", "C RESEND 2", "DELIVERED 2 OF 3"],
      },
      {
        moves: "S1 W3",
        stubs: true,
        vars: { messages: [["M", 2], ["N", 3]], arrived: ["M:2:NOON", "N:2:AND", "M:1:MEETAT"] },
        out: ["M MEETATNOON", "N RESEND 1", "N RESEND 3", "DELIVERED 1 OF 2"],
      },
      {
        moves: "N3 E2",
        stubs: true,
        vars: {
          messages: [["X", 2], ["Y", 3], ["Z", 1]],
          arrived: ["Y:3:FOUR", "Z:1:YES", "X:2:TEAM", "Y:1:PLAY", "X:1:GO", "Y:2:AT"],
        },
        out: ["X GOTEAM", "Y PLAYATFOUR", "Z YES", "DELIVERED 3 OF 3"],
      },
    ),
    palette: ["F", "R", "rep", "while", "if", "fn"],
    par: 26,
    starter:
      BOSS_PARSE +
      "done = 0\n# 1. sort the packets\n# 2. for mid, total in messages: collect that message's seqs and texts,\n#    then print it if it is complete, or a RESEND line for each missing number\n# 3. print('DELIVERED', done, 'OF', len(messages))\n# 4. one forward() per delivered message, then right() and drive to the flag\n",
    solution: boss(),
    mustFail: [boss({ sort: false }), boss({ last: "total" }), boss({ check: false })],
    hints: [
      "Break the job into steps: sort, then handle one message at a time, then the report, then the drive. Sorting the 3-part tuples already orders them by message and then by packet number.",
      "For each  mid, total  in messages: make two empty lists, seqs and parts. Loop over the packets and keep only those whose message id m equals mid. If len(seqs) == total the message is complete: print(mid, ''.join(parts)) and add 1 to done.",
      "Otherwise check  for n in range(1, total + 1):  and  print(mid, 'RESEND', n)  for each n not in seqs. Then the DELIVERED line, a loop of done forward() steps, right(), and  while not at_flag(): forward().",
    ],
    ai: {
      title: "The HTTPS padlock",
      body:
        "On its way, your packet passes through many computers you don't know, like routers in other cities. HTTPS encrypts what is inside your packets. Those computers can still see where a packet is going, but its contents look like scrambled text. The padlock also means the site proved who it is with a certificate.",
      question: "A website shows the padlock. What does that tell you?",
      options: [
        "The site is honest and safe to trust with anything",
        "Your packets to that site are encrypted, so others on the way can't read them",
        "The site has no bugs",
      ],
      answer: 1,
      why: "The padlock protects the journey, not the destination. A fake or scam site can have a padlock too, so still check the address and think before you type personal details.",
    },
  },
];
