// Island 157 "Handshake Haven" (Y3, island 6 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Reliable transport: handshakes, sequence numbers, stop-and-wait, Go-Back-N, flow control and AIMD congestion control
// Strands: NET, ALG, SYS. Theme: harbor. Full brief: docs/botopia-islands.json ("157").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 157.
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: SYN, SYN-ACK, ACK with sequence numbers. Fill each message's seq and ack.
//   2. Practice (py2, write-program): Send 6 packets with a loss list; print each send, timeout and resend.
//   3. Twist (py2, write-program): Window 4; a lost packet causes a resend of the window; print the sender log and total sends.
//   4. Debug (py2, fix-bug): The receiver acks the packet it got instead of the next expected one, and the timer is not restarted. Fix both.
//   5. Boss (py2, mini-project): Simulate 20 rounds of additive increase and halving on loss; print the window sizes as a text chart; Nano moves as many steps as the final window.
//
// Notes:
// - Loss lists count TRANSMISSIONS (1st send, 2nd send, ...), not packet numbers, so a resend can be lost
//   too and every program always ends.
// - Twist: Go-Back-N is run in rounds: each round the sender sends its whole window starting at base; the
//   receiver keeps only in-order packets and throws the rest away, then the sender goes back to the first
//   packet that did not arrive. This is the textbook "resend the window" picture without a clock.
// - Debug: the same protocol with a clock (one send per tick, a timeout in ticks) and TCP-style cumulative
//   acks (ack = the next packet the receiver expects). The two seeded bugs: the receiver acks p + 1 (the
//   packet it just got) even when p was out of order, so the sender skips a lost packet; and the timer is
//   not restarted when the window moves, so it fires although acks keep arriving.
// - Boss: combines flow control and congestion control: the window used is min(cwnd, rwnd); a loss is
//   either an overfull network (window > cap) or Wi-Fi noise (a round in noise), and both halve cwnd.
//   Every map's output and road length are worked out below from the same rules.
import type { LevelDef, PyData } from "../levels.ts";
import { trail, trails, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- helpers

/** stop-and-wait: every send, timeout, resend and ack; one road tile per transmission */
function stopAndWait(dir: "E" | "S" | "N" | "W", n: number, lost: number[]): TrailSpec {
  const out: string[] = [];
  let sends = 0;
  for (let p = 1; p <= n; p++) {
    let word = "send";
    for (;;) {
      sends++;
      out.push(`${word} ${p}`);
      if (lost.includes(sends)) {
        out.push(`timeout ${p}`);
        word = "resend";
      } else {
        out.push(`ack ${p}`);
        break;
      }
    }
  }
  out.push(`total sends ${sends}`);
  return { moves: `${dir}${sends}`, vars: { n, lost }, out };
}

/** Go-Back-N in rounds with a window of 4 */
function goBackN(moves: string, n: number, lost: number[]): TrailSpec {
  const out: string[] = [];
  let base = 1;
  let sends = 0;
  while (base <= n) {
    const top = Math.min(base + 4, n + 1);
    let nxt = base;
    for (let p = base; p < top; p++) {
      sends++;
      if (nxt === p && !lost.includes(sends)) {
        out.push(`send ${p} ok`);
        nxt = p + 1;
      } else if (lost.includes(sends)) out.push(`send ${p} lost`);
      else out.push(`send ${p} discarded`);
    }
    if (nxt < top) out.push(`go back to ${nxt}`);
    base = nxt;
  }
  out.push(`total sends ${sends}`);
  return { moves, vars: { n, lost }, out };
}

/** Go-Back-N with a clock and cumulative acks (the fixed Debug program) */
function gbnClock(dir: "E" | "S" | "N" | "W", n: number, w: number, timeout: number, lost: number[]): TrailSpec {
  const out: string[] = [];
  let base = 1;
  let nxt = 1;
  let expected = 1;
  let timer = 0;
  let tick = 0;
  let sends = 0;
  while (base <= n) {
    tick++;
    if (tick - timer >= timeout) {
      out.push(`tick ${tick} timeout, go back to ${base}`);
      nxt = base;
      timer = tick;
    }
    if (nxt < base + w && nxt <= n) {
      const p = nxt;
      nxt++;
      sends++;
      if (lost.includes(sends)) out.push(`tick ${tick} send ${p} lost`);
      else {
        if (p === expected) expected++;
        const ack = expected;
        out.push(`tick ${tick} send ${p} ack ${ack}`);
        if (ack > base) {
          base = ack;
          timer = tick;
        }
      }
    }
  }
  out.push(`delivered ${expected - 1} with ${sends} sends`);
  if (expected - 1 !== n) throw new Error("debug map: not everything delivered");
  return { moves: `${dir}${n}`, vars: { n, w, timeout, lost }, out };
}

/** AIMD for 20 rounds, limited by the receiver window; Nano walks the final window */
function aimd(dir: "E" | "S" | "N" | "W", cap: number, rwnd: number, noise: number[]): TrailSpec {
  const out: string[] = [];
  let cwnd = 1;
  for (let r = 1; r <= 20; r++) {
    const win = Math.min(cwnd, rwnd);
    out.push(`${r} ${"#".repeat(win)}`);
    if (win > cap || noise.includes(r)) cwnd = Math.max(1, Math.floor(cwnd / 2));
    else cwnd++;
  }
  const fin = Math.min(cwnd, rwnd);
  out.push(`final window ${fin}`);
  return { moves: `${dir}${fin}`, vars: { cap, rwnd, noise }, out };
}

// ---------------------------------------------------------------- programs

const FOLLOW = "while not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()";

// Tutorial
const HANDSHAKE =
  'client = 100\nserver = 300\n\ndef send(kind, seq, ack):\n    print(kind, seq, ack)\n\nsend("SYN", client, 0)\nclient = client + 1\nsend("SYN-ACK", server, client)\nserver = server + 1\nsend("ACK", client, server)\nfor size in [50, 30]:\n    send("DATA", client, server)\n    client = client + size\n    send("ACK", server, client)';

// Practice
const SAW_OK =
  'sends = 0\nfor p in range(1, n + 1):\n    word = "send"\n    done = False\n    while not done:\n        sends += 1\n        print(word, p)\n        forward()\n        if sends in lost:\n            print("timeout", p)\n            word = "resend"\n        else:\n            print("ack", p)\n            done = True\nprint("total sends", sends)';
// fire and forget: a lost packet is never sent again
const SAW_FORGET =
  'sends = 0\nfor p in range(1, n + 1):\n    sends += 1\n    print("send", p)\n    forward()\n    if sends in lost:\n        print("timeout", p)\n    else:\n        print("ack", p)\nprint("total sends", sends)';
// resend once and hope: a lost resend is never noticed
const SAW_ONCE =
  'sends = 0\nfor p in range(1, n + 1):\n    sends += 1\n    print("send", p)\n    forward()\n    if sends in lost:\n        print("timeout", p)\n        sends += 1\n        print("resend", p)\n        forward()\n    print("ack", p)\nprint("total sends", sends)';

// Twist
const GBN_OK =
  'base = 1\nsends = 0\nwhile base <= n:\n    top = min(base + 4, n + 1)\n    nxt = base\n    for p in range(base, top):\n        sends += 1\n        if sends in lost:\n            print("send", p, "lost")\n        elif p == nxt:\n            print("send", p, "ok")\n            nxt = p + 1\n        else:\n            print("send", p, "discarded")\n    if nxt < top:\n        print("go back to", nxt)\n    base = nxt\nprint("total sends", sends)\n' +
  FOLLOW;
// the receiver keeps out-of-order packets and only the missing ones are sent again (that is Selective Repeat)
const GBN_SELECTIVE =
  'base = 1\nsends = 0\nreceived = []\nwhile base <= n:\n    top = min(base + 4, n + 1)\n    for p in range(base, top):\n        if p not in received:\n            sends += 1\n            if sends in lost:\n                print("send", p, "lost")\n            else:\n                print("send", p, "ok")\n                received.append(p)\n    while base in received:\n        base += 1\n    if base < top:\n        print("go back to", base)\nprint("total sends", sends)\n' +
  FOLLOW;
// after a loss, the whole old window is sent again, even the packets that already arrived
const GBN_OLD_BASE =
  'base = 1\nsends = 0\nwhile base <= n:\n    top = min(base + 4, n + 1)\n    nxt = base\n    for p in range(base, top):\n        sends += 1\n        if sends in lost:\n            print("send", p, "lost")\n        elif p == nxt:\n            print("send", p, "ok")\n            nxt = p + 1\n        else:\n            print("send", p, "discarded")\n    if nxt < top:\n        print("go back to", base)\n    else:\n        base = nxt\nprint("total sends", sends)\n' +
  FOLLOW;

// Debug
const CLOCK = (ackLine: string, restart: boolean) =>
  "base = 1\nnxt = 1\nexpected = 1\ntimer = 0\ntick = 0\nsends = 0\nwhile base <= n:\n    tick += 1\n    if tick - timer >= timeout:\n" +
  '        print("tick", tick, "timeout, go back to", base)\n        nxt = base\n        timer = tick\n    if nxt < base + w and nxt <= n:\n' +
  '        p = nxt\n        nxt += 1\n        sends += 1\n        if sends in lost:\n            print("tick", tick, "send", p, "lost")\n        else:\n' +
  "            if p == expected:\n                expected += 1\n" +
  `            ack = ${ackLine}\n` +
  '            print("tick", tick, "send", p, "ack", ack)\n            if ack > base:\n                base = ack\n' +
  (restart ? "                timer = tick\n" : "") +
  'print("delivered", expected - 1, "with", sends, "sends")\nfor i in range(expected - 1):\n    forward()';

// Boss
const AIMD = (onLoss: string, win: string) =>
  `cwnd = 1\nfor r in range(1, 21):\n    win = ${win}\n    print(r, "#" * win)\n    if win > cap or r in noise:\n        cwnd = ${onLoss}\n    else:\n        cwnd += 1\nwin = ${win}\nprint("final window", win)\nfor i in range(win):\n    forward()`;
const AIMD_OK = AIMD("max(1, cwnd // 2)", "min(cwnd, rwnd)");

// ---------------------------------------------------------------- levels

export const ISLAND_157: LevelDef[] = [
  {
    kind: "predict",
    title: "Three Ships Say Hello",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Handshake Haven! Before two computers swap data over TCP, they shake hands in three messages: SYN, SYN-ACK and ACK. Each message carries seq (the number of its first byte) and ack (the next byte the sender expects to get; 0 means nothing to acknowledge yet). The client starts at 100, the server at 300. Trace the program and fill in the empty rows: kind, seq and ack.",
    learn:
      "In the three-way handshake each side picks a starting sequence number, and the other side acknowledges it with that number + 1. After that, ack always means: the next byte I expect, so it grows by the size of each data segment, and seq tells the receiver where each segment fits when it puts the bytes back in order.",
    view: "py2",
    program: HANDSHAKE,
    ask: "table",
    table: { cols: ["kind", "seq", "ack"], fill: [1, 2, 4, 5, 6] },
    ...trail({ moves: "E2 S2 E2" }),
    hints: [
      "Row 0 is given: SYN 100 0. Before the next send, client becomes 101. The SYN-ACK is sent by the server, so its seq is the server's number.",
      "SYN-ACK is 300 101 (server seq, client + 1). Then server becomes 301, and the client's ACK is 101 301. A DATA segment does not change the numbers until after it is sent.",
      "After DATA 101 301 the client adds 50, so the server answers ACK 301 151. The next DATA is 151 301, and after adding 30 the last ACK is 301 181.",
    ],
    ai: {
      title: "Video calls skip the resends",
      body:
        "Web pages and files use TCP, which resends every lost byte. Most video calls send their sound and pictures over UDP instead (for example with WebRTC), because a resent frame that arrives late is useless: the moment has already passed.",
      question: "Why do video calls usually avoid waiting for lost packets to be resent?",
      options: [
        "Resending is not possible on Wi-Fi",
        "A late frame is no use in a live call, so it is better to skip it and keep going",
        "Video data cannot be numbered",
      ],
      answer: 1,
      why: "Live audio and video care about time more than perfection. Skipping a lost frame causes a tiny glitch; waiting for it would freeze the call.",
    },
  },
  {
    kind: "code",
    title: "One Crate at a Time",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["list", "logic", "algo"],
    mission:
      "The harbor ferry uses stop-and-wait: send one packet, wait for its ack, and only then send the next. Packets 1 to n cross the water, and lost lists which transmissions the storm swallows (1 = the very first send, 2 = the second send, and so on, resends included). For every packet print send p (or resend p if it is a second try), then either timeout p when that transmission was lost, or ack p when it got through. Nano rows one tile for every transmission. Finish with total sends and the count.",
    learn:
      "Stop-and-wait makes a channel reliable with one rule: keep a copy, and if no ack arrives before the timeout, send it again, as often as it takes. A packet that fails its checksum is dropped too, so it also times out. Counting transmissions (not packets) shows the price of every loss.",
    ...trails(stopAndWait("E", 6, [2, 5, 6]), stopAndWait("S", 6, [1, 4]), stopAndWait("N", 6, [3, 4, 5, 9])),
    palette: ["F", "while"],
    par: 15,
    starter:
      'sends = 0\nfor p in range(1, n + 1):\n    word = "send"\n    # keep sending packet p until one transmission gets through:\n    # count the send, print word and p, row one tile with forward(),\n    # then print timeout (and switch word to "resend") or print ack and stop\nprint("total sends", sends)',
    solution: SAW_OK,
    mustFail: [SAW_FORGET, SAW_ONCE],
    hints: [
      "Packet p may need several tries, so it needs its own loop inside the for loop: keep going until one transmission is not in lost.",
      "Use done = False and  while not done:  Inside: sends += 1, print(word, p), forward(). The check is  if sends in lost:  (the transmission number, not p).",
      "If it was lost: print(\"timeout\", p) and set word = \"resend\". Otherwise: print(\"ack\", p) and set done = True.",
    ],
    ai: {
      title: "Wi-Fi resends too",
      body:
        "Wi-Fi uses its own stop-and-wait: every frame must be acked by the next device, or it is sent again, a few times. On a weak signal many frames need retries, so some packets arrive late and unevenly. That uneven delay, called jitter, is a big reason video calls stutter.",
      question: "Why can a weak Wi-Fi signal make a video call stutter even if no data is lost in the end?",
      options: [
        "Retries make some packets arrive much later than others, so the video runs out of frames to show",
        "Wi-Fi turns the video into black and white",
        "The camera gets slower on weak signals",
      ],
      answer: 0,
      why: "Retries rescue the data but cost time. A call needs frames at a steady pace, so late frames are as bad as missing ones.",
    },
  },
  {
    kind: "code",
    title: "Four Boats in a Row",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["list", "logic", "algo"],
    mission:
      "Waiting for every ack is slow, so the harbor now uses Go-Back-N with a window of 4. Each round, the sender sends packets base, base+1, ... (up to 4, and never past n). The receiver only keeps packets in order: after a loss, later packets in that round still arrive but are discarded. Print send p ok, send p lost or send p discarded for each one. If the round did not deliver all of them, print go back to and the first missing packet, which becomes the new base. End with total sends. lost again counts transmissions. Nano's road code at the bottom is ready.",
    learn:
      "Go-Back-N keeps up to N packets in flight. The receiver accepts only the next packet in order, so one loss throws away everything sent after it, and the sender goes back to the lost packet and sends the window again from there.",
    ...trails(goBackN("E3 S3 E2 N2 E2", 8, [3]), goBackN("S2 E4 S3", 10, [2, 9]), goBackN("N3 E3 S1 E3", 7, [4, 5])),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 25,
    starter:
      "base = 1\nsends = 0\nwhile base <= n:\n    top = min(base + 4, n + 1)\n    nxt = base\n    # send every packet from base up to top - 1; nxt is the packet the receiver wants next\n    # then go back to nxt if a packet went missing\n    base = nxt\nprint(\"total sends\", sends)\n" +
      FOLLOW,
    solution: GBN_OK,
    mustFail: [GBN_SELECTIVE, GBN_OLD_BASE],
    hints: [
      "Loop  for p in range(base, top):  and count every send. A packet is lost if sends is in lost; it is ok only if it is also the one the receiver wants (p == nxt).",
      "Check lost first: print(\"send\", p, \"lost\"). elif p == nxt: print ok and move nxt to p + 1. else: it arrived out of order, so print discarded.",
      "After the for loop:  if nxt < top: print(\"go back to\", nxt). The line base = nxt then starts the next round at the first missing packet.",
    ],
    ai: {
      title: "The jitter buffer",
      body:
        "Packets reach a video call at uneven times. Apps keep a small jitter buffer: they hold incoming audio and video for a few tens of milliseconds, then play it at a steady pace. A bigger buffer hides more jitter but adds delay, so people start talking over each other.",
      question: "What is the trade-off of a bigger jitter buffer?",
      options: [
        "Smoother playback, but a longer delay in the conversation",
        "Better picture colour, but more battery use",
        "Fewer lost packets on the Wi-Fi",
      ],
      answer: 0,
      why: "The buffer waits for late packets. Waiting longer smooths the sound, but every millisecond of buffer is a millisecond of delay between the speakers.",
    },
  },
  {
    kind: "code",
    title: "The Skipping Receiver",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["logic", "algo", "var"],
    mission:
      "This Go-Back-N runs on a clock: one send per tick, a window of w, and a timeout in ticks. Acks are cumulative, like TCP: ack means the next packet I expect. Two bugs make it lose cargo. The receiver acks the packet it just got (p + 1), even when it was out of order, so the sender skips a lost packet. And the timer is never restarted when an ack moves the window, so it fires while acks are still arriving. Fix both. Nano carries each delivered packet one tile.",
    learn:
      "A cumulative ack must name the next packet the receiver expects, not the one that just arrived, or a gap goes unnoticed. And the retransmission timer belongs to the oldest unacked packet, so it restarts every time the window moves.",
    ...trails(gbnClock("E", 6, 3, 4, [2]), gbnClock("S", 7, 2, 3, [3, 4]), gbnClock("N", 5, 4, 5, [1])),
    palette: ["F"],
    par: 29,
    starter: CLOCK("p + 1", false),
    solution: CLOCK("expected", true),
    mustFail: [
      // only the ack fixed: the timer still fires while acks arrive
      CLOCK("expected", false),
      // only the timer fixed: an out-of-order packet still skips the gap
      CLOCK("p + 1", true),
    ],
    hints: [
      "Run map 1 and read the log: packet 2 is lost, but packet 3 is acked with 4 and delivered ends far short of n. Which line decides the ack?",
      "The receiver keeps count in expected, the next packet it wants. The ack should be that number, so change  ack = p + 1  to  ack = expected.",
      "With the ack fixed, map 1 times out at tick 4, although packet 1 was acked at tick 1. When the window moves (base = ack), restart the timer: add  timer = tick  right under it, inside the same if.",
    ],
    ai: {
      title: "AI fills the gaps",
      body:
        "Since a call cannot wait for resends, apps hide lost audio. Older tricks repeat or fade the last sound. In 2020 Google added WaveNetEQ to its Duo calls: a neural network that guesses the missing few tens of milliseconds of speech from what came before.",
      question: "What should an AI that fills audio gaps do if a gap is long, say a whole second?",
      options: [
        "Keep inventing words until the gap ends",
        "Fill only short gaps, and fade to silence for long ones",
        "Replay the whole call from the start",
      ],
      answer: 1,
      why: "A guess for a tiny gap sounds natural. A long guess could put words in someone's mouth that they never said, so such systems fade out instead.",
    },
  },
  {
    kind: "code",
    title: "The Sawtooth Sea",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["string", "logic", "algo"],
    mission:
      "Final voyage! The sender's congestion window cwnd starts at 1. In each of 20 rounds it may send win = min(cwnd, rwnd) packets, where rwnd is the receiver's window (flow control). Print the round and a bar of win # signs. If win > cap (the network overflows) or the round is in noise (Wi-Fi interference), a packet is lost: halve cwnd (whole number, at least 1). Otherwise add 1. After round 20, print final window and min(cwnd, rwnd), and Nano sails that many tiles.",
    learn:
      "AIMD: grow the window by 1 each round (additive increase), halve it on a loss (multiplicative decrease). It makes the sawtooth pattern of TCP and shares a network fairly. The receiver window caps the sender too, so a slow receiver is never flooded.",
    ...trails(aimd("E", 8, 20, []), aimd("S", 12, 20, [6, 13]), aimd("N", 10, 5, [])),
    palette: ["F"],
    par: 12,
    starter:
      "cwnd = 1\nfor r in range(1, 21):\n    # win is the smaller of cwnd and rwnd: print r and a bar of win # signs\n    # on a loss (win > cap, or r in noise) halve cwnd, at least 1; otherwise add 1\n    pass\n# print final window, then sail that many tiles",
    solution: AIMD_OK,
    mustFail: [
      // flow control forgotten: the sender ignores the receiver's window
      AIMD("max(1, cwnd // 2)", "cwnd"),
      // a gentle decrease (take 1 off) is AIAD: it backs off far too slowly
      AIMD("max(1, cwnd - 1)", "min(cwnd, rwnd)"),
      // starting all over at 1 after every loss (like old TCP Tahoe) is not halving
      AIMD("1", "min(cwnd, rwnd)"),
    ],
    hints: [
      "Each round has three steps in this order: work out win = min(cwnd, rwnd), print it as a bar, then change cwnd. \"#\" * win makes the bar.",
      "print(r, \"#\" * win). A loss is  if win > cap or r in noise:  and then cwnd = max(1, cwnd // 2). Else: cwnd += 1.",
      "After the loop work out win = min(cwnd, rwnd) once more, print(\"final window\", win), then  for i in range(win): forward().",
    ],
    ai: {
      title: "When the network gets worse",
      body:
        "TCP's AIMD treats every loss as a full network, but on Wi-Fi many losses are just interference, so the window halves for nothing. Video apps use their own congestion control: they watch delay as well as loss, and lower the picture quality when the network struggles.",
      question: "Your video call's network gets much worse. What do you think the app should do first?",
      options: [
        "Lower the picture quality but keep the sound smooth",
        "Keep HD video, even if it freezes now and then",
        "Turn the video off and keep only the sound",
      ],
      answer: -1,
      whyEach: [
        "This is what most apps do: people forgive a blurry face, but broken sound makes talking impossible.",
        "Sharp pictures are nice for showing details, but freezes interrupt the conversation and annoy everyone.",
        "Sound needs far less data, so this works on very bad networks, but you lose faces and gestures that help people understand each other.",
      ],
      why: "There is no perfect answer: every choice trades smoothness, quality and delay. Good apps adapt step by step and let users choose too.",
    },
  },
];
