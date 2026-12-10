// Island 103 "Blueprint Boulevard" (G10, island 10 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Classes and objects: attributes, methods and __init__
// Strands: PRG, DES, SYS. Theme: city. Full brief: docs/botopia-islands.json ("103").
//   1. Tutorial (py2, faded-copy): Worked class Bot with name, x, y and move(dx, dy); fill the method body, make a bot, move it twice and print its position.
//   2. Practice (py2, fill-gap): class Battery: use(n) never drops below 0, recharge() sets 100. Fill 3 gaps and print the charge after each action.
//   3. Twist (py2, refactor-to-par): Record Vault-style shops as dicts with an is_open check repeated 3 times: refactor into class Shop with is_open(hour). Same output, within a line budget (parRequired).
//   4. Debug (py2, fix-bug): A method uses 'x' instead of 'self.x' (NameError), and cargo = [] is a class attribute so all bots share it (aliasing). Fix both.
//   5. Boss (py2, mini-project): class Driver with go(n), turn(d) and a log; drive Nano down the boulevard from a route list and print the total steps and the log.
// Notes: in every level the object's state steers Nano (the bot's x and y, the battery's charge, the open
// shops, the van's cargo, the driver's route), so a class that keeps the wrong state also sends Nano the wrong
// way. Twist: the line budget forces the repeated dictionary check out of the program. A class with
// is_open(hour) is the intended refactor (the starter, hints and learn line lead there); the engine counts lines
// only, so another refactor that removes the repetition (a list of dictionaries and one loop) also fits.
import type { LevelDef, Pal, PyData } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

const PAL: Pal[] = ["F", "L", "R", "rep", "ifelse", "fn"];

// ---------------------------------------------------------------- 1. Tutorial: the Bot blueprint

const BOT_CLASS =
  "class Bot:\n    def __init__(self, name, x, y):\n        self.name = name\n        self.x = x\n        self.y = y\n\n    def move(self, dx, dy):\n";
const BOT_DRIVE = "for i in range(nano.x):\n    forward()\nright()\nfor i in range(nano.y):\n    forward()";
const BOT = (moveBody: string) =>
  `${BOT_CLASS}${moveBody}\n\nnano = Bot("Nano", 0, 0)\nnano.move(hop1[0], hop1[1])\nnano.move(hop2[0], hop2[1])\nprint(nano.name, nano.x, nano.y)\n${BOT_DRIVE}`;
const hops = (a: [number, number], b: [number, number]): TrailSpec => {
  const x = a[0] + b[0],
    y = a[1] + b[1];
  return { moves: `E${x} S${y}`, vars: { hop1: a, hop2: b }, out: [`Nano ${x} ${y}`] };
};

// ---------------------------------------------------------------- 2. Practice: the battery

const BATTERY = (use: string, recharge: string) =>
  `class Battery:\n    def __init__(self):\n        self.charge = 100\n\n    def use(self, n):\n${use}\n\n    def recharge(self):\n${recharge}\n\nbat = Battery()\nfor job in jobs:\n    if job == "charge":\n        bat.recharge()\n    else:\n        bat.use(job)\n    print(bat.charge)\n    if bat.charge > 0:\n        forward()`;
const USE_OK = "        self.charge = self.charge - n\n        if self.charge < 0:\n            self.charge = 0";
const RECHARGE_OK = "        self.charge = 100";
type Job = number | "charge";
/** the charge after each job (never below 0); Nano rolls one block after every job that leaves charge */
const charges = (jobs: Job[]) => {
  let c = 100;
  return jobs.map((j) => (c = j === "charge" ? 100 : Math.max(0, c - j)));
};
const shift = (dir: string, jobs: Job[]): TrailSpec => {
  const cs = charges(jobs);
  return { moves: `${dir}${cs.filter((c) => c > 0).length}`, vars: { jobs }, out: cs.map(String) };
};

// ---------------------------------------------------------------- 3. Twist: shops on the boulevard

const SHOPS: Array<[string, number, number]> = [
  ["Bakery", 7, 15],
  ["Cafe", 9, 22],
  ["Books", 10, 18],
];
const DICT_SHOPS =
  SHOPS.map(([n, o, c]) => `${n.toLowerCase()} = {"name": "${n}", "opens": ${o}, "closes": ${c}}`).join("\n") +
  "\n" +
  SHOPS.map(([n]) => {
    const v = n.toLowerCase();
    return `if ${v}["opens"] <= hour and hour < ${v}["closes"]:\n    print(${v}["name"], "open")\n    forward()\nelse:\n    print(${v}["name"], "closed")`;
  }).join("\n");
const SHOP_CLASS = (test: string) =>
  `class Shop:\n    def __init__(self, name, opens, closes):\n        self.name = name\n        self.opens = opens\n        self.closes = closes\n\n    def is_open(self, hour):\n        return ${test}\n\nshops = [${SHOPS.map(([n, o, c]) => `Shop("${n}", ${o}, ${c})`).join(", ")}]\nfor shop in shops:\n    if shop.is_open(hour):\n        print(shop.name, "open")\n        forward()\n    else:\n        print(shop.name, "closed")`;
const street = (dir: string, hour: number): TrailSpec => {
  const open = SHOPS.map(([, o, c]) => o <= hour && hour < c);
  return {
    moves: `${dir}${open.filter(Boolean).length}`,
    vars: { hour },
    out: SHOPS.map(([n], i) => `${n} ${open[i] ? "open" : "closed"}`),
  };
};

// ---------------------------------------------------------------- 4. Debug: two vans, one cargo hold

const VAN = (opts: { shared?: boolean; local?: boolean; bareX?: boolean } = {}) =>
  `class Van:\n${opts.shared ? "    cargo = []\n\n" : ""}    def __init__(self, name):\n        self.name = name\n        self.x = 0\n${opts.shared ? "" : opts.local ? "        cargo = []\n" : "        self.cargo = []\n"}\n    def load(self, box):\n        self.cargo.append(box)\n\n    def drive(self, n):\n        self.x = ${opts.bareX ? "x" : "self.x"} + n\n\nnano = Van("Nano")\npip = Van("Pip")\nfor owner, box in orders:\n    if owner == "Nano":\n        nano.load(box)\n    else:\n        pip.load(box)\nnano.drive(len(nano.cargo))\nprint(nano.name, nano.cargo)\nprint(pip.name, pip.cargo)\nfor i in range(nano.x):\n    forward()`;
const pyList = (xs: string[]) => `[${xs.map((x) => `'${x}'`).join(", ")}]`;
const depot = (dir: string, orders: Array<[string, string]>): TrailSpec => {
  const mine = orders.filter((o) => o[0] === "Nano").map((o) => o[1]);
  const pips = orders.filter((o) => o[0] === "Pip").map((o) => o[1]);
  return { moves: `${dir}${mine.length}`, vars: { orders }, out: [`Nano ${pyList(mine)}`, `Pip ${pyList(pips)}`] };
};

// ---------------------------------------------------------------- 5. Boss: the driver

const DIRS = "NESW";
type Leg = number | "L" | "R";
/** road moves ("E3 S2") for a route of block counts and turns, starting toward `start` */
const roadOf = (route: Leg[], start: string) => {
  let d = DIRS.indexOf(start);
  const out: string[] = [];
  for (const r of route) {
    if (r === "L") d = (d + 3) % 4;
    else if (r === "R") d = (d + 1) % 4;
    else out.push(`${DIRS[d]}${r}`);
  }
  return out.join(" ");
};
const DRIVER = (opts: { stepsPerGo?: boolean; noMine?: boolean; quietTurns?: boolean } = {}) =>
  "class Driver:\n    def __init__(self):\n        self.steps = 0\n        self.log = []\n\n    def go(self, n):\n        for i in range(n):\n" +
  (opts.noMine ? "" : "            if rock_ahead():\n                mine()\n") +
  `            forward()\n        self.steps = self.steps + ${opts.stepsPerGo ? "1" : "n"}\n        self.log.append("go " + str(n))\n\n    def turn(self, d):\n        if d == "L":\n            left()\n        else:\n            right()\n` +
  (opts.quietTurns ? "" : '        self.log.append("turn " + d)\n') +
  '\nnano = Driver()\nfor r in route:\n    if r == "L" or r == "R":\n        nano.turn(r)\n    else:\n        nano.go(r)\nprint(nano.steps)\nprint(", ".join(nano.log))';
const boulevard = (start: string, route: Leg[], rocks: number[]): TrailSpec => {
  const steps = route.reduce((t: number, r) => t + (typeof r === "number" ? r : 0), 0);
  return {
    moves: roadOf(route, start),
    marks: Object.fromEntries(rocks.map((i) => [i, "R"])),
    vars: { route: route as PyData[] },
    out: [String(steps), route.map((r) => (typeof r === "number" ? `go ${r}` : `turn ${r}`)).join(", ")],
  };
};

export const ISLAND_103: LevelDef[] = [
  {
    kind: "code",
    title: "Bot Blueprint",
    tag: "Tutorial",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["class", "param"],
    mission:
      "Welcome to Blueprint Boulevard! A class is a blueprint: class Bot describes what every bot knows (name, x, y) and what it can do (move). __init__ is already written. Fill in move(dx, dy), make a Bot called Nano at 0, 0, move it by hop1 and then by hop2, and print its name, x and y. The last lines drive Nano to that spot.",
    learn:
      "A class is a blueprint and an object is one thing built from it. __init__ runs when the object is made and gives it attributes like self.x. A method such as move( ) changes the object's own attributes through self.",
    ...trails(hops([2, 1], [3, 2]), hops([1, 3], [2, 1]), hops([4, 1], [2, 2])),
    palette: PAL,
    par: 17,
    starter: `${BOT_CLASS}        pass  # add dx to self.x and dy to self.y\n\n# 1. make a Bot called "Nano" at 0, 0:  nano = Bot(...)\n# 2. move it by hop1, then by hop2 (each hop is [dx, dy])\n# 3. print its name, x and y\n${BOT_DRIVE}`,
    solution: BOT("        self.x = self.x + dx\n        self.y = self.y + dy"),
    mustFail: [
      // forgets self: x and y are new local names that vanish when move( ) ends
      BOT("        x = self.x + dx\n        y = self.y + dy"),
      // overwrites the position instead of adding to it
      BOT("        self.x = dx\n        self.y = dy"),
    ],
    hints: [
      "move( ) must change the bot's own data. Inside a method, the bot's attributes are reached through self, like self.x.",
      "In move: self.x = self.x + dx, and the same for y. Then make the bot with  nano = Bot(\"Nano\", 0, 0).",
      "nano.move(hop1[0], hop1[1]), then nano.move(hop2[0], hop2[1]), then print(nano.name, nano.x, nano.y).",
    ],
    ai: {
      title: "Digital twins",
      body:
        "A digital twin is a model of a real thing in code, kept up to date with real data. Singapore and Helsinki have built 3D digital twins of their streets and buildings, so planners can try out new roads or flood defences on the model first.",
      question: "Why would a city test a new bus lane on its digital twin first?",
      options: ["Trying ideas on a model is cheaper and safer than building them", "The digital twin can drive the real buses", "Cities are not allowed to change real roads"],
      answer: 0,
      why: "A model lets planners see likely traffic jams and problems before spending money and disrupting people. Only the best idea then gets built.",
    },
  },
  {
    kind: "code",
    title: "Battery Block",
    tag: "Practice",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["class", "logic"],
    mission:
      "Nano's battery is an object. Each item in jobs is a job: a number uses that much charge, and \"charge\" plugs Nano in. Fill the 3 gaps: use(n) must never let the charge drop below 0, recharge( ) fills it back to 100, and the loop must call use( ). The program prints the charge after each job, and Nano rolls one block whenever charge is left.",
    learn:
      "Methods change an object's state. The object protects its own rules: use( ) keeps the charge at 0 or more, so no code outside the class can make the battery negative by mistake.",
    ...trails(
      shift("E", [30, 50, 40, "charge", 25, 90, 10]),
      shift("S", [20, "charge", 60, 60, "charge", 35]),
      shift("N", [45, 45, 45, "charge", 99, 1, 5]),
    ),
    palette: PAL,
    par: 18,
    starter: BATTERY(
      "        self.charge = self.charge - n\n        # GAP 1: the charge must never drop below 0",
      "        pass  # GAP 2: fill the battery back to 100",
    ).replace("        bat.use(job)", "        pass  # GAP 3: use job units of charge"),
    solution: BATTERY(USE_OK, RECHARGE_OK),
    mustFail: [
      // no floor: the charge goes negative
      BATTERY("        self.charge = self.charge - n", RECHARGE_OK),
      // refuses a job that is too big instead of draining to 0
      BATTERY("        if n <= self.charge:\n            self.charge = self.charge - n", RECHARGE_OK),
      // recharge adds 100 on top of what is left
      BATTERY(USE_OK, "        self.charge = self.charge + 100"),
    ],
    hints: [
      "Run it first: the charge stays at 100, because the loop never calls use( ). Each gap is one or two lines.",
      "GAP 3 calls a method on bat. GAP 2 sets the charge, it doesn't add to it. GAP 1 checks the charge after n was taken away and fixes it if it went too low.",
      "GAP 1:  if self.charge < 0:  then  self.charge = 0  inside it. GAP 2:  self.charge = 100. GAP 3:  bat.use(job).",
    ],
    ai: {
      title: "Keeping the twin up to date",
      body:
        "A model is only useful while its state matches the real world. City twins get updates from sensors such as traffic counters, air-quality monitors and smart water meters. Each update changes the twin's attributes, like use( ) and recharge( ) change charge.",
      question: "A city twin shows no traffic on a bridge, but the bridge's sensor broke a week ago. What is the problem?",
      options: ["Nothing: a model is always right", "The twin's state is out of date, so decisions based on it may be wrong", "The bridge must be closed at once"],
      answer: 1,
      why: "The twin only knows what its data tells it. A broken sensor means the model shows an empty bridge that may really be full of cars.",
    },
  },
  {
    kind: "code",
    title: "Shop Street",
    tag: "Twist",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["class", "dict", "list"],
    parRequired: true,
    mission:
      "This program works, but it is bulky: three shop dictionaries and the same opening-hours check copied three times. Nano's backpack only holds 14 lines! Refactor it into class Shop with attributes name, opens and closes and a method is_open(hour), then loop over a list of shops. The output and Nano's walk must stay the same.",
    learn:
      "An object is data plus behaviour. A dictionary only stores a shop's data; class Shop also carries the rule is_open( ), written once and used by every shop. Fixing that one method fixes every shop.",
    ...trails(street("E", 9), street("S", 12), street("N", 18)),
    palette: PAL,
    par: 14,
    starter: DICT_SHOPS,
    solution: SHOP_CLASS("self.opens <= hour < self.closes"),
    mustFail: [
      // the starter: right answers, but 18 lines do not fit the backpack
      DICT_SHOPS,
      // a shop is still open at its closing hour
      SHOP_CLASS("self.opens <= hour <= self.closes"),
      // only checks the opening time
      SHOP_CLASS("hour >= self.opens"),
    ],
    hints: [
      "Look for the line that is copied three times: the opening-hours check. That rule belongs inside a method, written once.",
      "class Shop needs __init__(self, name, opens, closes) storing three attributes, and is_open(self, hour) that returns self.opens <= hour < self.closes.",
      "shops = [Shop(\"Bakery\", 7, 15), Shop(\"Cafe\", 9, 22), Shop(\"Books\", 10, 18)], then  for shop in shops:  with the if / else from the starter, using shop.is_open(hour) and shop.name.",
    ],
    ai: {
      title: "One blueprint, many buildings",
      body:
        "A city twin can hold millions of objects: every building, lamp post, tree and bus stop. Each kind of thing is described once and then copied for every real one. Standards such as CityGML give cities a shared way to describe buildings, roads and bridges.",
      question: "Why describe a shop once as a class instead of writing separate code for every shop?",
      options: ["Separate code for each shop is always shorter", "Every shop follows the same rules, and one fix updates them all", "A class makes the program run without a computer"],
      answer: 1,
      why: "With one blueprint, a change to the rule (say, new closing times on holidays) happens in one place and every shop object uses it.",
    },
  },
  {
    kind: "code",
    title: "Van Mix-up",
    tag: "Debug",
    theme: "city",
    night: true,
    python: true,
    py2: true,
    py2Tags: ["class", "list", "error"],
    mission:
      "Two delivery vans, Nano and Pip, load their own boxes from orders, then Nano drives one block per box in its cargo. The program has two bugs. First it crashes inside drive( ). After that fix, look closely at the two cargo lists it prints. Fix both bugs so each van keeps its own boxes and Nano stops on the flag.",
    learn:
      "Inside a method, a bare name like x is a local variable, not the object's attribute: write self.x. And a list made in the class body (cargo = []) belongs to the class, so every object shares that ONE list. Give each object its own list in __init__ with self.cargo = [].",
    ...trails(
      depot("E", [
        ["Nano", "tea"],
        ["Pip", "lamp"],
        ["Nano", "rug"],
        ["Pip", "vase"],
        ["Nano", "fan"],
      ]),
      depot("S", [
        ["Pip", "book"],
        ["Nano", "cake"],
        ["Pip", "plant"],
        ["Pip", "clock"],
        ["Nano", "kite"],
      ]),
      depot("N", [
        ["Nano", "shoes"],
        ["Nano", "drum"],
        ["Pip", "toy"],
        ["Nano", "hat"],
        ["Nano", "bell"],
      ]),
    ),
    palette: PAL,
    par: 21,
    starter: VAN({ shared: true, bareX: true }),
    solution: VAN(),
    mustFail: [
      // fixes only the NameError: both vans still share one cargo list
      VAN({ shared: true }),
      // fixes only the shared list: drive( ) still crashes
      VAN({ bareX: true }),
      // moves the list into __init__ but forgets self: it is a local name, so self.cargo doesn't exist
      VAN({ local: true }),
    ],
    hints: [
      "Run it and read the error: which name in drive( ) has no value? A method only sees the object's data through self.",
      "After fixing drive( ), Nano's and Pip's cargo print the same five boxes. cargo = [] in the class body makes one list that every van shares.",
      "Write  self.x = self.x + n  in drive( ). Delete  cargo = []  from the class body and add  self.cargo = []  inside __init__.",
    ],
    ai: {
      title: "When the model is wrong",
      body:
        "A model can look precise and still be wrong. If code mixes up which data belongs to which object, like the shared cargo list, the twin shows a city that doesn't exist. Modellers check a twin by comparing what it predicts with what really happens.",
      question: "How can a city check that its traffic model is right?",
      options: ["Ask the model if it is right", "Make the model bigger", "Compare the model's predictions with real traffic counts"],
      answer: 2,
      why: "Testing against reality is the only real check. If the predicted and counted traffic disagree, there is a bug in the model or its data.",
    },
  },
  {
    kind: "code",
    title: "Boulevard Driver",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["class", "list", "string"],
    mission:
      "Boss! Build class Driver. go(n) drives n blocks (mine any rock in the way first), adds n to self.steps and adds \"go n\" to self.log. turn(d) turns left for \"L\" or right for \"R\" and logs \"turn L\" or \"turn R\". Drive Nano through route, a list like [3, \"R\", 2], then print the total steps and the log joined with \", \".",
    learn:
      "An object can wrap the robot itself: methods do the moving and attributes remember what happened. The log is a list that belongs to the driver, so the trip report is always ready to print.",
    ...trails(
      boulevard("E", [3, "R", 2, "L", 4, "L", 2], [2, 8]),
      boulevard("S", [2, "L", 3, "R", 3, "R", 1], [4]),
      boulevard("E", [4, "L", 2, "L", 2, "R", 3], [3, 7]),
    ),
    palette: [...PAL, "M"],
    conds: ["rockAhead"],
    par: 25,
    starter:
      "class Driver:\n    def __init__(self):\n        self.steps = 0\n        self.log = []\n\n    # go(n): mine any rock ahead, move n blocks, add n to self.steps, log \"go n\"\n    # turn(d): turn left for \"L\" or right for \"R\", log \"turn L\" or \"turn R\"\n\nnano = Driver()\n# drive every item of route, then print the steps and the log joined with \", \"",
    solution: DRIVER(),
    mustFail: [
      // counts commands, not blocks
      DRIVER({ stepsPerGo: true }),
      // only logs the go commands
      DRIVER({ quietTurns: true }),
      // drives into the roadworks
      DRIVER({ noMine: true }),
    ],
    hints: [
      "Start with the methods. go(n) is a loop of n forward( ) moves, with  if rock_ahead(): mine()  before each one. Then update self.steps and self.log.",
      "In go: self.steps = self.steps + n  and  self.log.append(\"go \" + str(n)). In turn: left( ) or right( ), then  self.log.append(\"turn \" + d).",
      "for r in route:  if r == \"L\" or r == \"R\": nano.turn(r)  else: nano.go(r). Then print(nano.steps) and print(\", \".join(nano.log)).",
    ],
    ai: {
      title: "Whose city, whose data?",
      body:
        "A city twin that knows where crowds and cars move can cut traffic jams and help ambulances arrive faster. But location data can also reveal where one person lives, works and spends time, so cities must decide what to collect and who may see it.",
      question: "Your city wants phone location data for its digital twin. Which rule matters most to you?",
      options: ["Only count people in groups, never track one person", "Collect everything: better data, better city", "Let residents see and vote on what is collected"],
      answer: -1,
      whyEach: [
        "Counting crowds, not people, keeps most of the benefit for traffic planning while protecting each person's privacy.",
        "More data can improve a model, but detailed tracks of single people are easy to misuse and hard to keep safe.",
        "Openness builds trust: people are more willing to share data when they understand and help decide how it is used.",
      ],
      why: "Digital twins can make cities better, but the data comes from real people. Good rules decide what is collected, how it is protected and who can see it.",
    },
  },
];
