// Island 109 "Heirloom Hall" (G11, island 7 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Inheritance and polymorphism: subclasses that share and override behaviour
// Strands: PRG, DES, DBG. Theme: hall. Full brief: docs/botopia-islands.json ("109").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 109.
//   1. Tutorial (py2, faded-copy): Worked Robot with describe(), and Digger(Robot) that calls super().__init__ and adds dig(). Add Flyer(Robot) and print the descriptions.
//   2. Practice (py2, write-program): Tiles are Grass, Rock or Water objects, each with cost(). Total a route with one loop and no if-chain.
//   3. Twist (NEW_KIND:predict, predict-output): Text view: a class diagram and a Java-style snippet with a py2 reference. Predict what three method calls print.
//   4. Debug (py2, fix-bug): The subclass __init__ forgets super().__init__ (AttributeError later), and an override has the wrong method name so the parent's runs. Fix both.
//   5. Boss (py2, mini-project): Base class Step with act(); Walk(n), Mine() and Jump() override it to call the robot API. Run a mission list to get Nano through the hall and print the log.
//
// Notes on the build:
// - Practice: the verifier cannot forbid an if-chain, so the level asks for one loop over tile objects,
//   bans isinstance( ) and type( ) (no type-switching), and its mustFail programs are the real class
//   mistakes (a misspelled override, so the parent's cost( ) runs; or counting every tile as 1).
// - Boss: the mission list is built from each map's plan data (a list such as [["walk", 3], ["mine"]]),
//   so the same program has to work on three different halls.
import type { LevelDef, MapSpec } from "../levels.ts";
import { trails } from "./trail.ts";

/**
 * A straight hall from Nano to the flag, written from Nano's cell onward.
 * h: floor height of each cell (1-3); o: '.' floor or 'R' rock (Nano's cell and the flag cell are
 * filled in). The hall runs east, or south when dir is "S". Water all round, plus the player's island.
 */
function hall(h: string, o: string, dir: "E" | "S", extra: { out?: string[]; vars?: MapSpec["vars"] } = {}): MapSpec {
  const n = h.length;
  const objs = "E" + o.slice(1, n - 1) + "F";
  // the hall as 3 rows (water, hall, water) running east
  let hs = [".".repeat(n + 2), "." + h + ".", ".".repeat(n + 2)];
  let os = [".".repeat(n + 2), "." + objs + ".", ".".repeat(n + 2)];
  if (dir === "S") {
    const turn = (rows: string[]) => Array.from({ length: rows[0].length }, (_, x) => rows.map((r) => r[x]).join(""));
    hs = turn(hs);
    os = turn(os).map((r) => r.replace("E", "S"));
  }
  const w = Math.max(hs[0].length, 5);
  const pad = (r: string) => r.padEnd(w, ".");
  const blank = ".".repeat(w);
  return {
    heights: [...hs.map(pad), blank, pad(".11")],
    objects: [...os.map(pad), blank, pad(".P.")],
    out: extra.out,
    vars: extra.vars,
  };
}

// ---------------------------------------------------------------- Tutorial
const ROBOT =
  'class Robot:\n    def __init__(self, name, job):\n        self.name = name\n        self.job = job\n\n    def describe(self):\n        return self.name + " the " + self.job\n\n    def walk(self, n):\n        for i in range(n):\n            forward()';
const DIGGER = 'class Digger(Robot):\n    def __init__(self, name):\n        super().__init__(name, "digger")\n\n    def dig(self):\n        mine()';
const FLYER = 'class Flyer(Robot):\n    def __init__(self, name):\n        super().__init__(name, "flyer")\n\n    def hop(self):\n        jump()';
const CREW = (flyer: string) =>
  `${ROBOT}\n\n${DIGGER}\n\n${flyer}\n\nd = Digger("Dot")\nf = Flyer("Zip")\nprint(d.describe())\nprint(f.describe())\nf.walk(2)\nf.hop()\nd.dig()\nd.walk(3)`;

// ---------------------------------------------------------------- Practice
const TILES = (rock: string) =>
  `class Tile:\n    def cost(self):\n        return 1\n\nclass Grass(Tile):\n    pass\n\nclass Rock(Tile):\n    def ${rock}(self):\n        return 3\n\nclass Water(Tile):\n    def cost(self):\n        return 5\n\nkinds = {"grass": Grass(), "rock": Rock(), "water": Water()}\ntotal = 0\nfor name in route:\n    total += kinds[name].cost()\nprint(total)\nwhile not at_flag():\n    forward()`;

// ---------------------------------------------------------------- Debug
const SCOUT = (init: string, turnName: string) =>
  `class Walker:\n    def __init__(self, name):\n        self.name = name\n        self.steps = 0\n\n    def step(self):\n        forward()\n        self.steps += 1\n\n    def turn(self):\n        left()\n\n    def run(self):\n        while not at_flag():\n            if path_ahead():\n                self.step()\n            else:\n                self.turn()\n        print(self.name, self.steps)\n\nclass Scout(Walker):\n    def __init__(self, name):\n        ${init}\n        self.turns = 0\n\n    def ${turnName}(self):\n        if path_left():\n            left()\n        else:\n            right()\n        self.turns += 1\n\ns = Scout(nick)\ns.run()\nprint("turns", s.turns)`;
const INIT_BUG = "self.name = name";
const INIT_OK = "super().__init__(name)";

// ---------------------------------------------------------------- Boss
const STEPS = (o: { walkInit: string; mineAct: string; walkLabel: boolean }) =>
  `class Step:\n    def __init__(self, name):\n        self.name = name\n\n    def act(self):\n        pass\n\n    def label(self):\n        return self.name\n\n    def energy(self):\n        return 1\n\nclass Walk(Step):\n    def __init__(self, n):\n        ${o.walkInit}\n        self.n = n\n\n    def act(self):\n        for i in range(self.n):\n            forward()\n${
    o.walkLabel ? '\n    def label(self):\n        return self.name + " " + str(self.n)\n' : ""
  }\n    def energy(self):\n        return self.n\n\nclass Mine(Step):\n    def __init__(self):\n        super().__init__("mine")\n\n    def ${o.mineAct}(self):\n        mine()\n\n    def energy(self):\n        return 3\n\nclass Jump(Step):\n    def __init__(self):\n        super().__init__("jump")\n\n    def act(self):\n        jump()\n\n    def energy(self):\n        return 2\n\nmission = []\nfor p in plan:\n    if p[0] == "walk":\n        mission.append(Walk(p[1]))\n    elif p[0] == "mine":\n        mission.append(Mine())\n    else:\n        mission.append(Jump())\n\nlog = []\ntotal = 0\nfor s in mission:\n    s.act()\n    log.append(s.label())\n    total += s.energy()\nprint(", ".join(log))\nprint("energy", total)`;
const BOSS_OK = { walkInit: 'super().__init__("walk")', mineAct: "act", walkLabel: true };

export const ISLAND_109: LevelDef[] = [
  {
    kind: "code",
    title: "Family Likeness",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Tags: ["class", "string"],
    mission:
      "Welcome to Heirloom Hall, where every robot inherits something from the family. Robot is the parent class, and Digger(Robot) is a worked example: it calls super().__init__ and adds dig(). Copy the pattern to write Flyer(Robot) with a hop() that jumps. Then make Zip the flyer, print both descriptions, and climb the step.",
    learn: "class Child(Parent) inherits every method of the parent. super().__init__(...) runs the parent's setup first, then the child adds its own methods.",
    ...hall("1112222", "....R..", "S", { out: ["Dot the digger", "Zip the flyer"] }),
    palette: ["F", "L", "R", "J", "M"],
    par: 27,
    starter: `${ROBOT}\n\n${DIGGER}\n\n# Your turn: write class Flyer(Robot) here, just like Digger.\n# Its job is "flyer" and its hop() calls jump().\n\nd = Digger("Dot")\nprint(d.describe())\n# make f = Flyer("Zip"), print its description, walk 2 and hop\nd.dig()\nd.walk(3)`,
    solution: CREW(FLYER),
    mustFail: [
      CREW('class Flyer(Robot):\n    def __init__(self, name):\n        self.job = "flyer"\n\n    def hop(self):\n        jump()'),
      CREW('class Flyer:\n    def __init__(self, name):\n        self.name = name\n        self.job = "flyer"\n\n    def hop(self):\n        jump()'),
    ],
    hints: [
      "Look at Digger line by line. Flyer has the same shape: a class line, an __init__ and one new method.",
      "The class line is  class Flyer(Robot):  so Flyer gets describe() and walk() for free. Its __init__ hands the work to the parent with super().",
      'class Flyer(Robot):  then  def __init__(self, name): super().__init__(name, "flyer")  and  def hop(self): jump(). Below, add f = Flyer("Zip"), print(f.describe()), f.walk(2) and f.hop().',
    ],
    ai: {
      title: "Defaults you inherit",
      body:
        "A subclass quietly inherits every choice its parent made, including the defaults. The same is true of real software: many apps ship with a default setting that most users never change. That makes the person who picks a default partly responsible for what happens to everyone who keeps it.",
      question: "A new photo app shares every picture publicly unless the user changes a setting. What is the safer default?",
      options: ["Public, because most people like sharing", "Private, and the user can choose to share", "No default: the app should crash until the user picks"],
      answer: 1,
      why: "A safe default protects people who never open the settings. 'Private by default' is part of privacy-by-design, and laws such as the EU's GDPR ask for data protection by default.",
    },
  },
  {
    kind: "code",
    title: "Tile by Tile",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["class", "dict", "algo"],
    py2Ban: ["isinstance", "type"],
    mission:
      "The hall garden is paved with tiles, and route lists their names in order (\"grass\", \"rock\" or \"water\"). Grass costs 1 energy, Rock 3 and Water 5. Tile is the parent class and its cost() gives 1. Write Grass, Rock and Water subclasses that override cost() only where they need to. Match each name in route to a tile object, then add up the route with ONE loop that just asks each tile for its cost(), with no if-chain. Print the total, then walk to the flag.",
    learn: "Polymorphism: different objects answer the same method call in their own way, so one loop like total += tile.cost() works for every kind of tile, even ones added later.",
    ...trails(
      { moves: "E6", vars: { route: ["grass", "rock", "grass", "water", "grass", "rock"] }, out: ["14"] },
      { moves: "S5", vars: { route: ["water", "water", "grass", "rock", "grass"] }, out: ["15"] },
      { moves: "N7", vars: { route: ["rock", "grass", "grass", "grass", "water", "rock", "water"] }, out: ["19"] },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 18,
    starter: "class Tile:\n    def cost(self):\n        return 1\n\n# write Grass, Rock and Water here\n\n# then add up the route with one loop and print the total\n\nwhile not at_flag():\n    forward()",
    solution: TILES("cost"),
    mustFail: [
      TILES("Cost"),
      "total = 0\nfor name in route:\n    total += 1\nprint(total)\nwhile not at_flag():\n    forward()",
    ],
    hints: [
      "Grass can be  class Grass(Tile): pass  because a grass tile already costs 1. Rock and Water override cost().",
      "Make one object of each kind in a dictionary: kinds = {\"grass\": Grass(), \"rock\": Rock(), \"water\": Water()}. Then kinds[name] is the right tile for each name in route.",
      "total = 0, then  for name in route: total += kinds[name].cost()  and  print(total). Finish with  while not at_flag(): forward().",
    ],
    ai: {
      title: "Wrong numbers, no warning",
      body:
        "In 1999 NASA lost the Mars Climate Orbiter. One team's software gave thrust results in pound-force seconds; another team's software expected newton-seconds. Nothing crashed: the wrong numbers just flowed on, and the spacecraft flew too close to Mars. A misspelled override does the same thing here: the parent's cost() quietly answers instead.",
      question: "Which is usually safer when software gets data it doesn't understand?",
      options: ["Guess a value and carry on quietly", "Stop with a clear error or warning that a person can act on", "Hide the problem so users don't worry"],
      answer: 1,
      why: "A silent wrong answer can travel a long way before anyone notices. Failing loudly, with a clear message, gives people the chance to fix the problem early.",
    },
  },
  {
    kind: "predict",
    title: "Same Call, Different Answer",
    tag: "Twist",
    mission:
      "A visiting coder from the Java wing left this class diagram and code. Every variable has type Robot, but each one holds a different kind of object. Read it carefully and predict what the three println calls print.",
    learn: "In Java and Python alike, the OBJECT decides which method runs, not the variable's type. A parent method that calls name() gets the child's name() if the child overrides it.",
    view: "text",
    lang: "java",
    program:
      "// Class diagram: Robot is the parent. Each arrow points\n// from a child class up to the class it extends.\n//\n//            +---------------+\n//            |     Robot     |\n//            | name()        |\n//            | speak()       |\n//            +---------------+\n//              ^           ^\n//    +----------+         +----------+\n//    |  Digger  |         |  Flyer   |\n//    | speak()  |         | name()   |\n//    +----------+         +----------+\n\nclass Robot {\n    String name() { return \"bot\"; }\n    String speak() { return \"I am \" + name(); }\n}\n\nclass Digger extends Robot {\n    String speak() { return \"Dig! \" + super.speak(); }\n}\n\nclass Flyer extends Robot {\n    String name() { return \"flyer\"; }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Robot a = new Digger();\n        Robot b = new Flyer();\n        Robot c = new Robot();\n        System.out.println(a.speak());\n        System.out.println(b.speak());\n        System.out.println(c.speak());\n    }\n}",
    reference:
      'class Robot:\n    def name(self):\n        return "bot"\n\n    def speak(self):\n        return "I am " + self.name()\n\nclass Digger(Robot):\n    def speak(self):\n        return "Dig! " + super().speak()\n\nclass Flyer(Robot):\n    def name(self):\n        return "flyer"\n\na = Digger()\nb = Flyer()\nc = Robot()\nprint(a.speak())\nprint(b.speak())\nprint(c.speak())',
    ask: "choose",
    question: "What do the three println calls print?",
    choices: [
      "I am bot\nI am bot\nI am bot",
      "Dig! I am bot\nI am bot\nI am bot",
      "Dig! I am bot\nI am flyer\nI am bot",
      "Dig!\nI am flyer\nI am bot",
    ],
    heights: ["11111"],
    objects: ["E...F"],
    hints: [
      "Ignore the word Robot in front of a, b and c. Ask: what kind of object did new make?",
      "a is a Digger, so Digger's speak() runs, and super.speak() then runs Robot's speak(). Flyer doesn't override speak(), but it does override name().",
      "When Robot's speak() calls name() on a Flyer, Flyer's name() answers. So b prints 'I am flyer'. Only c is a plain Robot.",
    ],
    ai: {
      title: "When a warning cries wolf",
      body:
        "Between 1985 and 1987 the Therac-25 radiation machine gave several patients massive overdoses; some died. Its software had a timing bug, and it showed vague errors such as 'MALFUNCTION 54' so often that operators learned to press a key and carry on. Earlier models also had hardware safety locks that the Therac-25 dropped, trusting the software instead.",
      question: "What lesson do engineers take from the Therac-25 error messages?",
      options: [
        "Warnings should be rare, clear and say what to do, or people learn to ignore them",
        "Operators should never be shown errors",
        "More error codes always make a machine safer",
      ],
      answer: 0,
      why: "A warning only protects people if it is trusted and understood. Unclear, frequent alarms train people to click past them, which is why safety-critical systems also keep independent hardware checks.",
    },
  },
  {
    kind: "code",
    title: "The Forgotten Parent",
    tag: "Debug",
    night: true,
    python: true,
    py2: true,
    py2Tags: ["class", "error", "logic"],
    mission:
      "Scout(Walker) should walk the winding night corridor: it takes every corner the right way, counts its turns, then prints its name, its steps and its turns. Instead it crashes with an AttributeError on its first step. Fix that and Nano still turns the wrong way at some corners. There are TWO inheritance bugs in Scout. Find and fix both.",
    learn: "If a subclass writes its own __init__, it must call super().__init__(...) or the parent's attributes never exist. An override only works if its name matches the parent's method exactly.",
    ...trails(
      { moves: "E3 S2 E3 N3 E2", vars: { nick: "Ada" }, out: ["Ada 13", "turns 4"] },
      { moves: "S3 W2 S2 E4", vars: { nick: "Lin" }, out: ["Lin 11", "turns 3"] },
      { moves: "N2 E2 N2 E3 S5", vars: { nick: "Kai" }, out: ["Kai 14", "turns 4"] },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 29,
    starter: SCOUT(INIT_BUG, "trun"),
    solution: SCOUT(INIT_OK, "turn"),
    mustFail: [SCOUT(INIT_OK, "trun"), SCOUT(INIT_BUG, "turn")],
    hints: [
      "Read the error: which attribute is missing, and in which method? Then look at which __init__ actually runs for a Scout.",
      "Scout's __init__ replaces Walker's, so self.steps is never set. Let the parent do its setup with super().__init__(name). Then watch a corner: does Scout's turning code ever run?",
      "Change  self.name = name  in Scout to  super().__init__(name), and rename  def trun(self)  to  def turn(self)  so it overrides Walker's turn().",
    ],
    ai: {
      title: "Reused code, new world",
      body:
        "In 1996 the first Ariane 5 rocket broke up about 37 seconds after launch. It reused guidance code from Ariane 4. On the faster new rocket, a value grew too big to convert into a 16-bit number, the error was not handled, and the backup computer failed in exactly the same way. The code was fine for its old 'parent' rocket, but nobody re-checked its assumptions.",
      question: "What would have helped most when the Ariane 4 code was reused?",
      options: [
        "Testing it with Ariane 5's own flight-path numbers and re-checking every old assumption",
        "Running two copies of the same code instead of one",
        "Turning off all error messages",
      ],
      answer: 0,
      why: "Two identical copies fail the same way. Reused code, like an inherited method, has to be re-tested in its new setting, and errors need a safe way to be handled.",
    },
  },
  {
    kind: "code",
    title: "Heirloom Run",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["class", "list", "algo"],
    mission:
      "Final run through Heirloom Hall! Each hall gives you a list called plan, such as [[\"walk\", 3], [\"mine\"], [\"jump\"]]. Write a base class Step (a name, act(), label() and energy() costing 1) and subclasses Walk(n), Mine() and Jump() that call super().__init__ with their name and override what they need. A label is the step's name, but a Walk adds its n (\"walk 3\"). Walk(n) costs n energy, Mine 3, Jump 2. Build a mission list from plan and run it in one loop. Print the labels joined by \", \", then \"energy\" and the total.",
    learn: "Inheritance shares the common parts once (a name and a label), and polymorphism lets one loop run any mix of steps: for s in mission: s.act().",
    ...hall("111111222", "....R....", "E", { vars: { plan: [["walk", 3], ["mine"], ["walk", 2], ["jump"], ["walk", 2]] }, out: ["walk 3, mine, walk 2, jump, walk 2", "energy 12"] }),
    tests: [
      hall("11222111", "......R.", "E", { vars: { plan: [["walk", 1], ["jump"], ["walk", 3], ["mine"], ["walk", 2]] }, out: ["walk 1, jump, walk 3, mine, walk 2", "energy 11"] }),
      hall("11122333", ".R....R.", "E", {
        vars: { plan: [["mine"], ["walk", 2], ["jump"], ["walk", 1], ["jump"], ["mine"], ["walk", 2]] },
        out: ["mine, walk 2, jump, walk 1, jump, mine, walk 2", "energy 15"],
      }),
    ],
    palette: ["F", "L", "R", "J", "M", "rep", "while", "ifelse", "fn"],
    par: 50,
    solution: STEPS(BOSS_OK),
    mustFail: [
      STEPS({ ...BOSS_OK, mineAct: "run" }),
      STEPS({ ...BOSS_OK, walkInit: "self.steps = n" }),
      STEPS({ ...BOSS_OK, walkLabel: false }),
    ],
    hints: [
      "Start with Step: __init__ stores self.name, act() does nothing (pass), label() returns self.name and energy() returns 1. Every subclass calls super().__init__ with its own name.",
      "Walk stores self.n and overrides act() (forward n times), label() (name plus n) and energy(). Mine and Jump override act() and energy(). Build the list with one if / elif / else over p[0].",
      "Run it:  for s in mission:  s.act(), log.append(s.label()), total += s.energy(). Then print(\", \".join(log)) and print(\"energy\", total).",
    ],
    ai: {
      title: "Who is responsible?",
      body:
        "When software causes harm, many people touched it: the programmers, the testers, the company that sold it, the people who used it, and the regulators who approved it. Most countries are still deciding how the law should share the blame, especially for AI systems that learn their behaviour from data.",
      question: "A delivery robot's software misreads a sign and damages a garden. Who should be responsible?",
      options: ["The programmer who wrote the code", "The company that built and sold the robot", "Responsibility is shared, and each part should have checks"],
      answer: -1,
      whyEach: [
        "Programmers should write careful, tested code, but they rarely decide the deadlines, budgets or how the robot is used.",
        "Many laws do hold the maker responsible for a faulty product, which pushes companies to test well and choose safe defaults.",
        "Safety engineers often think this way: each layer (code, testing, hardware stops, rules, people) catches some failures the others miss.",
      ],
      why: "There is no single easy answer. What matters is that every layer, from code to company to law, has clear duties and safe defaults when something goes wrong.",
    },
  },
];
