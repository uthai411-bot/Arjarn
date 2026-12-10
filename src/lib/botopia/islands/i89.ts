// Island 89 "Lookup Library" (G9, island 6 of 12: Python World 3: Structure, Search and Safety).
// Topic: Fast lookup by key: dicts (key to value) and sets (is it in?)
// Strands: PRG, NET, DAT. Theme: hall. Full brief: docs/botopia-islands.json ("89").
// The 5 levels (briefs):
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: dns = {'botopia.th': '10.0.0.7'}; print(dns.get('cat.th', 'unknown')); seen = set(['a','b','a']); print(len(seen)). Predict.
//   2. Practice (py2, write-program): A catalogue dict plus a list of requested codes: print each title or 'NOT FOUND'; 2 maps.
//   3. Twist (py2, write-program): A visitor log has repeats: print the number of unique visitors and which requested books were never borrowed (set difference by loop and in).
//   4. Debug (py2, fix-bug): The lookup prints 'unknown' for 'Botopia.TH'. Fix it with .lower() before .get(); loop over keys() (no .items()).
//   5. Boss (py2, mini-project): One dict maps names to IPs, another maps IPs to router paths (lists). Print 'host -> ip via r1 > r2' or an error line; hidden maps include an unknown host and an IP with no route.
// Notes: every py2 program must also bring Nano to the flag, so the printed answers steer Nano
// (unique visitors, names found, router hops = steps before the turn). In the Debug level the
// "loop over keys()" part of the brief is a hint (print the keys to see they are all lower case),
// because the one real bug is the missing .lower() before .get().
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

export const ISLAND_89: LevelDef[] = [
  {
    kind: "predict",
    title: "The Library Phone Book",
    tag: "Tutorial",
    theme: "hall",
    mission:
      "Welcome to the Lookup Library! Nano keeps a tiny phone book of web addresses in a dictionary, and a set of letters it has seen. Read the program and predict exactly what it prints, line by line.",
    learn:
      "A dict maps a key to a value: dns.get(key, default) gives the default when the key is missing. A set keeps each item only once, and x in s asks \"is it in?\".",
    view: "py2",
    program:
      "dns = {'botopia.th': '10.0.0.7', 'nano.th': '10.0.0.9'}\nprint(dns.get('cat.th', 'unknown'))\nprint(dns['nano.th'])\nseen = set(['a', 'b', 'a'])\nprint(len(seen))\nprint('c' in seen)",
    ask: "output",
    heights: ["11111", "1...1", "11111"],
    objects: ["E....", ".....", "....F"],
    hints: [
      "Go one line at a time. Is 'cat.th' one of the keys in dns?",
      "get( ) never crashes: a missing key gives the second value instead. dns['nano.th'] finds the value stored for that key.",
      "A set drops repeats, so set(['a', 'b', 'a']) holds 2 items. And 'c' was never added, so 'c' in seen is False.",
    ],
    ai: {
      title: "DNS: the internet's phone book",
      body:
        "Computers find each other by IP address, like 10.0.0.7, but people remember names, like botopia.th. When you type a web address, your device asks a DNS server to look up the name and send back the IP address, just like dns.get( ).",
      question: "What does a DNS lookup give your computer?",
      options: ["The IP address that belongs to a name", "A copy of the whole website", "Your password for the site"],
      answer: 0,
      why: "DNS only turns a name into an address. Then your browser uses that address to connect to the website's computer.",
    },
  },
  {
    kind: "code",
    title: "Request Desk",
    tag: "Practice",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["dict", "print"],
    mission:
      "Readers hand in book codes at the request desk. The dictionary catalogue maps each code to a title. For every code in requests, print the code, a colon and the title, like B2: Robot Recipes. If the library doesn't have it, print NOT FOUND instead of the title. Then walk Nano to the flag.",
    learn:
      "catalogue.get(code, \"NOT FOUND\") looks up a key in one step and gives a safe default when the key is missing, so one loop handles found and missing codes alike.",
    ...trails(
      {
        moves: "E5",
        vars: {
          catalogue: { A1: "Moon Maps", B2: "Robot Recipes", C3: "Ocean Codes", D4: "Tiny Planets" },
          requests: ["B2", "Z9", "A1", "Q5"],
        },
        out: ["B2: Robot Recipes", "Z9: NOT FOUND", "A1: Moon Maps", "Q5: NOT FOUND"],
      },
      {
        moves: "S4",
        vars: {
          catalogue: { P7: "Python Puzzles", K1: "Kite Science", M5: "Music Machines" },
          requests: ["M5", "M6", "K1"],
        },
        out: ["M5: Music Machines", "M6: NOT FOUND", "K1: Kite Science"],
      },
    ),
    palette: ["F", "while"],
    par: 4,
    solution:
      'for code in requests:\n    print(code + ": " + catalogue.get(code, "NOT FOUND"))\nwhile not at_flag():\n    forward()',
    mustFail: [
      'for code in requests:\n    print(code + ": " + catalogue[code])\nwhile not at_flag():\n    forward()',
      'for code in requests:\n    if code in catalogue:\n        print(code + ": " + catalogue[code])\nwhile not at_flag():\n    forward()',
    ],
    hints: [
      "Start with  for code in requests:  and print one line for each code. Some codes, like Z9, are not keys in catalogue.",
      "catalogue[code] crashes with a KeyError for a missing code. catalogue.get(code, \"NOT FOUND\") gives NOT FOUND instead.",
      'Inside the loop:  print(code + ": " + catalogue.get(code, "NOT FOUND")). After the loop: while not at_flag(): forward().',
    ],
    ai: {
      title: "When a name doesn't exist",
      body:
        "If you type a web address that nobody has registered, the DNS server doesn't crash. It sends back a clear answer called NXDOMAIN, which means \"no such domain\", and your browser shows an error page. That is DNS's NOT FOUND.",
      question: "Why should a lookup give a clear \"not found\" answer instead of crashing?",
      options: [
        "So the program (or browser) can keep going and tell the person what happened",
        "Because missing names are rare, so it doesn't matter",
        "So the server can guess a different website",
      ],
      answer: 0,
      why: "Missing keys are normal, like typos in a web address. A clear default answer lets the program handle them calmly and move on to the next request.",
    },
  },
  {
    kind: "code",
    title: "Who Came, What Waited",
    tag: "Twist",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["dict", "list", "print"],
    mission:
      "The visitor log lists a name every time someone comes in, so regulars appear many times. Print how many DIFFERENT visitors came. Then print each requested book that was never borrowed, in the same order as the requested list. Nano walks one step per different visitor, then turns right to the flag. One step too many or too few means a splash!",
    learn:
      "set(visitors) drops the repeats, so len(set(visitors)) counts different people. lent = set(borrowed) makes  book not in lent  a fast \"is it missing?\" check.",
    ...trails(
      {
        moves: "E4 S3",
        branches: [{ at: 4, moves: "E2" }],
        vars: {
          visitors: ["Mali", "Ton", "Mali", "Ploy", "Ton", "Ben"],
          borrowed: ["B12", "B07", "B12", "B30"],
          requested: ["B07", "B44", "B30", "B21"],
        },
        out: ["4", "B44", "B21"],
      },
      {
        moves: "E5 S2",
        branches: [{ at: 5, moves: "E2" }],
        vars: {
          visitors: ["Ann", "Kai", "Ann", "Kai", "Kai", "Lin", "Noor", "Ann", "Joe"],
          borrowed: ["C3", "C9", "C3", "C1", "C5"],
          requested: ["C1", "C2", "C5", "C8"],
        },
        out: ["5", "C2", "C8"],
      },
      {
        moves: "S3 W4",
        branches: [{ at: 3, moves: "S2" }],
        vars: {
          visitors: ["Pim", "Pim", "Pim", "Oat", "Oat", "Fah"],
          borrowed: ["D4", "D4", "D2"],
          requested: ["D2", "D6", "D4", "D9", "D1"],
        },
        out: ["3", "D6", "D9", "D1"],
      },
    ),
    palette: ["F", "R", "rep", "while", "if"],
    par: 11,
    solution:
      "unique = len(set(visitors))\nprint(unique)\nlent = set(borrowed)\nfor book in requested:\n    if book not in lent:\n        print(book)\n\nfor i in range(unique):\n    forward()\nright()\nwhile not at_flag():\n    forward()",
    mustFail: [
      "unique = len(visitors)\nprint(unique)\nlent = set(borrowed)\nfor book in requested:\n    if book not in lent:\n        print(book)\nfor i in range(unique):\n    forward()\nright()\nwhile not at_flag():\n    forward()",
      "unique = len(set(visitors))\nprint(unique)\nwanted = set(requested)\nfor book in borrowed:\n    if book not in wanted:\n        print(book)\nfor i in range(unique):\n    forward()\nright()\nwhile not at_flag():\n    forward()",
    ],
    hints: [
      "Mali and Ton come twice on the first map, but they are still only 2 people. Which Python type keeps each item only once?",
      "len(set(visitors)) counts different people. For the books, loop over requested (not borrowed) and check each book against a set made from borrowed.",
      "unique = len(set(visitors)), print it, lent = set(borrowed), then print each book in requested that is not in lent. Last: for i in range(unique): forward(), then right(), then while not at_flag(): forward().",
    ],
    ai: {
      title: "Remembering answers: the DNS cache",
      body:
        "People visit the same websites again and again, just like regulars in the library log. So your device and DNS servers keep a cache: answers they already looked up, saved for a while (the TTL says how long). A repeat visit skips the long lookup.",
      question: "Why does a DNS cache make browsing faster?",
      options: [
        "It makes the internet cables shorter",
        "A name that was looked up recently is answered from memory instead of asking other servers again",
        "It deletes repeated visits from your history",
      ],
      answer: 1,
      why: "Repeats are common, so remembering answers saves many trips across the network. The TTL makes sure old answers expire and get looked up fresh.",
    },
  },
  {
    kind: "code",
    title: "Shouting Addresses",
    tag: "Debug",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["dict", "string", "print"],
    mission:
      "Visitors type web addresses at the library computer however they like: Botopia.TH, LIBRARY.th, even with extra spaces. The lookup says unknown for names that ARE in the dns dictionary, so the found count is wrong and Nano turns too early. Find the bug and fix it.",
    learn:
      "Dictionary keys must match exactly: 'Botopia.TH' and 'botopia.th' are different keys. Clean the text the same way every time (strip( ) then lower( )) before you call .get( ).",
    ...trails(
      {
        moves: "E3 S3",
        branches: [{ at: 3, moves: "E2" }],
        vars: {
          dns: { "botopia.th": "10.0.0.7", "nano.th": "10.0.0.9", "library.th": "10.0.2.4" },
          queries: ["Botopia.TH", " nano.th", "LIBRARY.th", "cat.th"],
        },
        out: ["botopia.th -> 10.0.0.7", "nano.th -> 10.0.0.9", "library.th -> 10.0.2.4", "cat.th -> unknown"],
      },
      {
        moves: "S4 W3",
        branches: [{ at: 4, moves: "S2" }],
        vars: {
          dns: { "maps.th": "10.1.0.3", "games.th": "10.1.0.8", "news.th": "10.1.4.1", "mail.th": "10.1.0.2" },
          queries: ["MAPS.th", "Games.Th", "shop.th", "mail.th ", "NEWS.TH"],
        },
        out: ["maps.th -> 10.1.0.3", "games.th -> 10.1.0.8", "shop.th -> unknown", "mail.th -> 10.1.0.2", "news.th -> 10.1.4.1"],
      },
    ),
    palette: ["F", "R", "rep", "while", "if"],
    par: 12,
    starter:
      'found = 0\nfor name in queries:\n    key = name.strip()\n    ip = dns.get(key, "unknown")\n    print(key, "->", ip)\n    if ip != "unknown":\n        found += 1\n\nfor i in range(found):\n    forward()\nright()\nwhile not at_flag():\n    forward()',
    solution:
      'found = 0\nfor name in queries:\n    key = name.strip().lower()\n    ip = dns.get(key, "unknown")\n    print(key, "->", ip)\n    if ip != "unknown":\n        found += 1\n\nfor i in range(found):\n    forward()\nright()\nwhile not at_flag():\n    forward()',
    mustFail: [
      'found = 0\nfor name in queries:\n    key = name.lower()\n    ip = dns.get(key, "unknown")\n    print(key, "->", ip)\n    if ip != "unknown":\n        found += 1\nfor i in range(found):\n    forward()\nright()\nwhile not at_flag():\n    forward()',
      'found = 0\nfor name in queries:\n    key = name.strip().upper()\n    ip = dns.get(key, "unknown")\n    print(key, "->", ip)\n    if ip != "unknown":\n        found += 1\nfor i in range(found):\n    forward()\nright()\nwhile not at_flag():\n    forward()',
    ],
    hints: [
      "Run it and compare: Botopia.TH says unknown, but botopia.th is in dns. Print the keys for a moment with  for k in dns.keys(): print(k)  - how are they all written?",
      "Every key in dns is lower case, but the visitors' text is not. The key must be cleaned before dns.get( ) sees it, on line 3.",
      "Keep strip( ) for the spaces and add lower( ):  key = name.strip().lower()",
    ],
    ai: {
      title: "Big or small letters?",
      body:
        "Domain names don't care about capital letters: BOTOPIA.TH, Botopia.th and botopia.th all reach the same website. DNS compares names without caring about case, which is why real lookup code turns names into one standard form first.",
      question: "You type WWW.EXAMPLE.COM in capitals. What happens?",
      options: [
        "You reach the same site as www.example.com",
        "You get a different website",
        "The browser refuses capital letters",
      ],
      answer: 0,
      why: "Domain names are case-insensitive. Turning text into one standard form (here: lower case) before a lookup is called normalising, and it prevents exactly this bug.",
    },
  },
  {
    kind: "code",
    title: "Mini DNS",
    tag: "Boss",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["dict", "list", "logic", "print"],
    mission:
      "Boss: build the library's own mini DNS! names maps each host name to an IP address, and routes maps an IP address to the list of routers a packet travels through. For each host in queries print one line: host -> ip via r1 > r2, or host -> unknown host, or host -> ip has no route. Every router on a working route is one hop: Nano walks one step per hop, then turns left to the flag.",
    learn:
      "Two lookups in a row: name to IP, then IP to route. Check each step with in (or .get) before you use [ ], so a missing host or a missing route gives a clear error line instead of a crash.",
    ...trails(
      {
        moves: "E5 N3",
        branches: [{ at: 5, moves: "E2" }],
        vars: {
          names: { "botopia.th": "10.0.0.7", "nano.th": "10.0.0.9", "ghost.th": "10.9.9.9" },
          routes: { "10.0.0.7": ["r1", "r4"], "10.0.0.9": ["r1", "r2", "r5"] },
          queries: ["botopia.th", "cat.th", "nano.th"],
        },
        out: ["botopia.th -> 10.0.0.7 via r1 > r4", "cat.th -> unknown host", "nano.th -> 10.0.0.9 via r1 > r2 > r5"],
      },
      {
        moves: "N3 W4",
        branches: [{ at: 3, moves: "N2" }],
        vars: {
          names: { "games.th": "10.1.0.8", "maps.th": "10.1.0.3", "old.th": "10.4.4.4" },
          routes: { "10.1.0.8": ["r2", "r3"], "10.1.0.3": ["r2"] },
          queries: ["maps.th", "old.th", "games.th", "zoo.th"],
        },
        out: ["maps.th -> 10.1.0.3 via r2", "old.th -> 10.4.4.4 has no route", "games.th -> 10.1.0.8 via r2 > r3", "zoo.th -> unknown host"],
      },
      {
        moves: "S5 E3",
        branches: [{ at: 5, moves: "S2" }],
        vars: {
          names: { "news.th": "10.2.1.1", "mail.th": "10.2.0.2", "shop.th": "10.2.0.5" },
          routes: { "10.2.1.1": ["r6", "r7", "r8"], "10.2.0.2": ["r6", "r9"], "10.3.3.3": ["r1"] },
          queries: ["mail.th", "shop.th", "news.th"],
        },
        out: ["mail.th -> 10.2.0.2 via r6 > r9", "shop.th -> 10.2.0.5 has no route", "news.th -> 10.2.1.1 via r6 > r7 > r8"],
      },
    ),
    palette: ["F", "L", "rep", "while", "ifelse"],
    par: 16,
    solution:
      'hops = 0\nfor host in queries:\n    if host not in names:\n        print(host, "-> unknown host")\n    else:\n        ip = names[host]\n        if ip not in routes:\n            print(host, "->", ip, "has no route")\n        else:\n            print(host, "->", ip, "via", " > ".join(routes[ip]))\n            hops += len(routes[ip])\n\nfor i in range(hops):\n    forward()\nleft()\nwhile not at_flag():\n    forward()',
    mustFail: [
      'hops = 0\nfor host in queries:\n    ip = names[host]\n    print(host, "->", ip, "via", " > ".join(routes[ip]))\n    hops += len(routes[ip])\nfor i in range(hops):\n    forward()\nleft()\nwhile not at_flag():\n    forward()',
      'hops = 0\nfor host in queries:\n    if host not in names:\n        print(host, "-> unknown host")\n    else:\n        ip = names[host]\n        print(host, "->", ip, "via", " > ".join(routes[ip]))\n        hops += len(routes[ip])\nfor i in range(hops):\n    forward()\nleft()\nwhile not at_flag():\n    forward()',
      'hops = 0\nfor host in queries:\n    if host not in names:\n        print(host, "-> unknown host")\n    else:\n        ip = names[host]\n        if ip not in routes:\n            print(host, "->", ip, "has no route")\n        else:\n            print(host, "->", ip, "via", " > ".join(routes[ip]))\n            hops += 1\nfor i in range(hops):\n    forward()\nleft()\nwhile not at_flag():\n    forward()',
    ],
    hints: [
      "Do it in two steps for each host: first find its IP in names, then find the IP's route in routes. Either step can be missing.",
      "if host not in names: print the unknown host line. Otherwise ip = names[host], and check  if ip not in routes  before you read routes[ip].",
      'For a working route:  print(host, "->", ip, "via", " > ".join(routes[ip]))  and  hops += len(routes[ip]). Then walk hops steps, left(), and on to the flag.',
    ],
    ai: {
      title: "Who sees your lookups?",
      body:
        "Every website you visit starts with a DNS lookup, so the DNS server learns which sites you go to. Normally your internet provider runs it. Newer systems like DNS over HTTPS encrypt the lookups so others on the network can't read them, but the DNS server you choose still sees them.",
      question: "A school network logs every DNS lookup its students make. What do you think about that?",
      options: [
        "Fine: it helps block harmful sites and keep students safe",
        "Only if students are told clearly what is logged and why",
        "Not fine: which sites you visit is private",
      ],
      answer: -1,
      whyEach: [
        "Safety is a real reason. Many schools filter sites with DNS. Ask how long the logs are kept and who can read them.",
        "Being open about it builds trust. Many privacy laws ask organisations to say what data they collect and why.",
        "Your browsing says a lot about you. Privacy matters, though schools also have a duty to protect students, so a fair balance is needed.",
      ],
      why: "DNS data is quietly powerful: it can protect people and it can reveal a lot about them. Good rules say who sees it, why, and for how long.",
    },
  },
];
