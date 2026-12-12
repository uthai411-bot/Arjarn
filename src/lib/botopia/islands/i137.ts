// Island 137 "Jamboree Isle" (Y1, island 13 of 13: University Year 1: Foundations of Computer Science).
// Topic: Year 1 module project in Nano's Town: a text adventure engine with rooms, items and a command parser
// Strands: DES, PRG, DBG, IMP. Theme: city. Full brief: docs/botopia-islands.json ("137").
//   1. Tutorial (NEW_KIND:testlab, test-cases): Testlab kill mode: for parse(command) write cases that kill 5 mutants (case, extra spaces, unknown verb, missing object, empty).
//   2. Practice (NEW_KIND:project, write-program): Project kind: rooms.py editable; move between rooms from a command list given in vars (there is no input()); tests check the room path.
//   3. Twist (NEW_KIND:project, write-program): Add take/drop/use with a dict of items; the read-only engine calls your functions; 6 tests must pass.
//   4. Debug (NEW_KIND:project, fix-bug): A teammate renamed a function your module calls; resolve the 'conflict' shown as two versions so all tests pass.
//   5. Boss (NEW_KIND:project, mini-project): Finish an adventure that the read-only grader plays with 3 scripted command lists; reaching the treasure room makes Nano walk to the isle's flag.
// Adaptations (the engine is the judge):
// - Levels 2-5 are project levels (src/lib/botopia/project.ts): locked engine / grader / main files,
//   the child's editable module(s), a locked tests.py whose tests must all be green, and on the
//   Practice a test file of the child's own that must catch a reported bug.
// - Each map is also a test: its vars hold the scripted commands (there is no input()), its out holds
//   every reply, and its road is as long as the number of commands that really work, because the
//   engine's step() walks Nano one street per success. A program that lets a wrong command "work"
//   walks Nano off the end of the road; one that refuses a good command stops short of the flag.
// - Debug: a py2 starter must parse, so the merge conflict keeps both versions of the function as
//   real code, with the <<<<<<< ======= >>>>>>> conflict markers written as comments.
// - Boss: "the treasure room" is the vault. The grader plays each script and, once you are in the
//   vault, walks Nano along the road to the flag.
import type { LevelDef, ProjectFile, PyData } from "../levels.ts";
import { joinFiles } from "../project.ts";
import { trail, trails } from "./trail.ts";

const py = (...lines: string[]) => lines.join("\n");

// ---------------------------------------------------------------- shared engine code

const STEP = py(
  "def step():",
  "    if path_ahead():",
  "        forward()",
  "    elif path_left():",
  "        left()",
  "        forward()",
  "    else:",
  "        right()",
  "        forward()",
);

const ENGINE = py("# Nano walks one street each time a command works.", STEP);
const file = (name: string, code: string, editable = false): ProjectFile => ({ name, code, ...(editable ? { editable: true } : {}) });

type Exits = Record<string, Record<string, string>>;

/** checks that the road is exactly as long as the number of commands that work */
function road(moves: string, streets: number, what: string): string {
  const len = moves.split(" ").reduce((t, m) => t + Number(m.slice(1)), 0);
  if (len !== streets) throw new Error(`${what}: road ${moves} has ${len} streets but ${streets} commands work`);
  return moves;
}

// ---------------------------------------------------------------- 1. Tutorial: parse( ) test lab

const PARSE_REF = py(
  "def parse(command):",
  '    if command.strip() == "":',
  '        return ["error", "empty"]',
  "    words = command.lower().split()",
  "    verb = words[0]",
  '    if verb not in ["go", "take", "drop", "look"]:',
  '        return ["error", "unknown verb"]',
  '    if verb != "look" and len(words) < 2:',
  '        return ["error", "missing object"]',
  '    return [verb, " ".join(words[1:])]',
);

// ---------------------------------------------------------------- 2. Practice: rooms as a state machine

const TOWN_A: Exits = {
  plaza: { north: "library", east: "bakery" },
  library: { south: "plaza", east: "museum" },
  bakery: { west: "plaza", north: "museum" },
  museum: { west: "library", south: "bakery" },
};
const TOWN_B: Exits = {
  station: { west: "park", north: "market" },
  park: { east: "station", north: "school" },
  market: { south: "station", west: "school", north: "tower" },
  school: { east: "market", south: "park" },
  tower: { south: "market" },
};

interface Tour {
  exits: Exits;
  start: string;
  commands: string[];
  moves: string;
}
/** the Practice / Debug replies: the start room, then one line per command ("look" says where you are) */
function playTour(t: Tour): { out: string[]; streets: number } {
  let room = t.start;
  const out = [room];
  let streets = 0;
  for (const c of t.commands) {
    const words = c.toLowerCase().split(/\s+/).filter(Boolean);
    if (words[0] !== "go") {
      out.push(`You are in the ${room}.`);
      continue;
    }
    const next = t.exits[room][words[1]];
    if (next) {
      room = next;
      out.push(room);
      streets++;
    } else out.push(`You can't go ${words[1]}.`);
  }
  return { out, streets };
}
const tourMap = (t: Tour, what: string) => {
  const { out, streets } = playTour(t);
  return { moves: road(t.moves, streets, what), out, vars: { exits: t.exits as PyData, start: t.start, commands: t.commands } };
};

const TOURS: Tour[] = [
  { exits: TOWN_A, start: "plaza", commands: ["go north", "go north", "go east", "go south", "go up", "go west"], moves: "E2 S2" },
  {
    exits: TOWN_B,
    start: "station",
    commands: ["go west", "go west", "go north", "go east", "go east", "go north", "go south", "go down"],
    moves: "N1 E3 N1",
  },
  {
    exits: TOWN_A,
    start: "museum",
    commands: ["go north", "go west", "go south", "go south", "go east", "go north", "go west", "go east"],
    moves: "E1 S2 E2 N1",
  },
];

const ROOMS = (o: { noGuard?: boolean; word?: number; fromStart?: boolean } = {}) =>
  py(
    "def direction_of(command):",
    `    return command.split()[${o.word ?? 1}]`,
    "",
    "def move(exits, room, command):",
    "    direction = direction_of(command)",
    ...(o.noGuard ? ["    return exits[room][direction]"] : ["    if direction in exits[room]:", "        return exits[room][direction]", "    return room"]),
    "",
    "def path(exits, start, commands):",
    "    rooms = [start]",
    "    for command in commands:",
    `        rooms.append(move(exits, ${o.fromStart ? "start" : "rooms[-1]"}, command))`,
    "    return rooms",
  );
const PRACTICE_MAIN = py(
  "# The game: Nano walks one street for every command that works.",
  "room = start",
  "print(room)",
  "for command in commands:",
  "    nxt = move(exits, room, command)",
  "    if nxt != room:",
  "        room = nxt",
  "        print(room)",
  "        step()",
  "    else:",
  '        print("You can\'t go " + direction_of(command) + ".")',
);
const PRACTICE_TESTS = py(
  "# A tiny town just for testing: hall -> attic -> tower",
  'TINY = {"hall": {"north": "attic"}, "attic": {"south": "hall", "east": "tower"}, "tower": {"west": "attic"}}',
  "",
  "def test_direction_of():",
  '    assert direction_of("go north") == "north"',
  "",
  "def test_move_through_an_exit():",
  '    assert move(TINY, "hall", "go north") == "attic"',
  "",
  "def test_no_exit_means_no_move():",
  '    assert move(TINY, "hall", "go east") == "hall"',
  "",
  "def test_path_starts_at_start():",
  '    assert path(TINY, "hall", []) == ["hall"]',
);
const OWN_TEST = py("def test_path_follows_the_rooms():", '    assert path(TINY, "hall", ["go north", "go east"]) == ["hall", "attic", "tower"]');
const PRACTICE_FILES = [
  file("engine.py", ENGINE),
  file(
    "rooms.py",
    py(
      "def direction_of(command):",
      '    # "go north" -> "north"',
      '    return ""',
      "",
      "def move(exits, room, command):",
      "    # the room you reach, or the same room if there is no such exit",
      "    return room",
      "",
      "def path(exits, start, commands):",
      "    # every room you are in, starting with start",
      "    return [start]",
    ),
    true,
  ),
  file("tests.py", PRACTICE_TESTS),
  file(
    "test_mine.py",
    py(
      "# Bug report: \"path() always moves from the start room, not from the room you are in.\"",
      "# Write a test here that FAILS on that buggy path() and passes on yours.",
      "# TINY from tests.py is ready to use.",
    ),
    true,
  ),
  file("main.py", PRACTICE_MAIN),
];

// ---------------------------------------------------------------- 3. Twist: items and inventory

const PLAY = py(
  "def play(command):",
  "    verb, item = command.split()",
  '    if verb == "take":',
  "        ok = take(item)",
  '    elif verb == "drop":',
  "        ok = drop(item)",
  "    else:",
  "        ok = use(item)",
  "    if ok:",
  '        print("You " + verb + " the " + item + ".")',
  "        step()",
  "    else:",
  '        print("You can\'t " + verb + " the " + item + ".")',
);
const RUN = py("# Play the script, one command at a time.", "for command in commands:", "    play(command)");

interface Shelf {
  room: string;
  items: Record<string, string>;
  usable: string[];
  commands: string[];
  moves: string;
}
function playShelf(s: Shelf): { out: string[]; streets: number } {
  const items = { ...s.items };
  const out: string[] = [];
  let streets = 0;
  for (const c of s.commands) {
    const [verb, item] = c.split(" ");
    let ok = false;
    if (verb === "take" && items[item] === s.room) (items[item] = "bag"), (ok = true);
    else if (verb === "drop" && items[item] === "bag") (items[item] = s.room), (ok = true);
    else if (verb === "use" && items[item] === "bag" && s.usable.includes(item)) delete items[item], (ok = true);
    out.push(ok ? `You ${verb} the ${item}.` : `You can't ${verb} the ${item}.`);
    if (ok) streets++;
  }
  return { out, streets };
}
const shelfMap = (s: Shelf, what: string) => {
  const { out, streets } = playShelf(s);
  return { moves: road(s.moves, streets, what), out, vars: { room: s.room, items: s.items, usable: s.usable, commands: s.commands } };
};
const SHELVES: Shelf[] = [
  // 1. take only what is in this room
  { room: "market", items: { lamp: "market", key: "bag", coin: "library" }, usable: ["coin"], commands: ["take lamp", "take coin", "drop key", "take key", "use lamp"], moves: "E3" },
  // 2. drop only what you carry
  { room: "library", items: { book: "library", coin: "bag", ticket: "station" }, usable: ["coin", "ticket"], commands: ["drop book", "take book", "drop book", "drop coin", "drop coin"], moves: "E1 S2" },
  // 3. use needs the item in your bag, and only some items can be used
  { room: "station", items: { ticket: "station", coin: "bag", map: "bag" }, usable: ["ticket"], commands: ["use ticket", "take ticket", "use ticket", "use map"], moves: "N2" },
  // 4. a used item is gone for good
  { room: "cafe", items: { coin: "bag", cup: "cafe" }, usable: ["coin"], commands: ["use coin", "use coin", "take coin", "take cup"], moves: "E1 N1" },
  // 5. an item that does not exist must not crash the game
  { room: "park", items: { kite: "park", ball: "bag" }, usable: ["ball"], commands: ["take dragon", "drop dragon", "use dragon", "take kite", "use ball"], moves: "S1 E1" },
  // 6. a full round trip
  {
    room: "museum",
    items: { key: "bag", map: "museum", ticket: "bag" },
    usable: ["key", "ticket"],
    commands: ["drop key", "use key", "take key", "use key", "take map", "use ticket"],
    moves: "E2 N1 E2",
  },
];

const TAKE = (check = "items.get(item) == room") => py("def take(item):", `    if ${check}:`, '        items[item] = "bag"', "        return True", "    return False");
const DROP = (check = 'items.get(item) == "bag"') => py("def drop(item):", `    if ${check}:`, "        items[item] = room", "        return True", "    return False");
const USE = (check = 'items.get(item) == "bag" and item in usable', gone = true) =>
  py("def use(item):", `    if ${check}:`, ...(gone ? ["        del items[item]"] : []), "        return True", "    return False");
const TWIST = (take: string, drop: string, use: string) => joinFiles({ "items.py": `${take}\n\n${drop}\n\n${use}` });
const TWIST_TESTS = py(
  "def setup(here, things, can_use):",
  "    global room, items, usable",
  "    room = here",
  "    items = things",
  "    usable = can_use",
  "",
  "def test_take_only_from_this_room():",
  '    setup("hall", {"lamp": "hall", "coin": "attic"}, [])',
  '    assert take("lamp") == True',
  '    assert items["lamp"] == "bag"',
  '    assert take("coin") == False',
  "",
  "def test_drop_only_what_you_carry():",
  '    setup("hall", {"key": "bag", "book": "hall"}, [])',
  '    assert drop("book") == False',
  '    assert drop("key") == True',
  '    assert items["key"] == "hall"',
  "",
  "def test_use_needs_the_bag_and_a_usable_item():",
  '    setup("hall", {"ticket": "hall", "map": "bag", "coin": "bag"}, ["ticket", "coin"])',
  '    assert use("ticket") == False',
  '    assert use("map") == False',
  '    assert use("coin") == True',
  "",
  "def test_a_used_item_is_gone():",
  '    setup("hall", {"coin": "bag"}, ["coin"])',
  '    use("coin")',
  '    assert "coin" not in items',
  '    assert use("coin") == False',
  "",
  "def test_unknown_items_do_not_crash():",
  '    setup("hall", {"kite": "hall"}, [])',
  '    assert take("dragon") == False',
  '    assert drop("dragon") == False',
  '    assert use("dragon") == False',
  "",
  "def test_round_trip():",
  '    setup("hall", {"key": "bag"}, ["key"])',
  '    assert drop("key") == True',
  '    assert take("key") == True',
  '    assert use("key") == True',
);

// ---------------------------------------------------------------- 4. Debug: the merge conflict

const OLD_READ = py("def read_command(text):", "    words = text.split()", "    return words[0], words[1]");
const NEW_PARSE = py(
  "def parse(text):",
  "    words = text.lower().split()",
  "    if len(words) == 1:",
  '        return words[0], ""',
  "    return words[0], words[1]",
);
const CONFLICT = py(
  "# ---- parser.py: MERGE CONFLICT, both versions are still in the file ----",
  "# <<<<<<< yours (main)",
  OLD_READ,
  "# =======",
  NEW_PARSE,
  "# >>>>>>> teammate (renamed read_command to parse, and taught it capitals and look)",
);
const DEBUG_ROOMS = (moveCall: string, whereCall: string) =>
  py("def is_move(text):", `    verb, where = ${moveCall}(text)`, '    return verb == "go"', "", "def where_to(text):", `    verb, where = ${whereCall}(text)`, "    return where");
const DEBUG = (parser: string, moveCall: string, whereCall: string) => joinFiles({ "parser.py": parser, "rooms.py": DEBUG_ROOMS(moveCall, whereCall) });
const MERGED = NEW_PARSE;
const DEBUG_MAIN = py(
  "room = start",
  "print(room)",
  "for text in commands:",
  "    if is_move(text):",
  "        where = where_to(text)",
  "        if where in exits[room]:",
  "            room = exits[room][where]",
  "            print(room)",
  "            step()",
  "        else:",
  '            print("You can\'t go " + where + ".")',
  "    else:",
  '        print("You are in the " + room + ".")',
);
const DEBUG_TESTS = py(
  "def test_parse_ignores_capitals():",
  '    assert parse("Go East") == ("go", "east")',
  "",
  "def test_parse_look_alone():",
  '    assert parse("look") == ("look", "")',
  "",
  "def test_is_move():",
  '    assert is_move("GO SOUTH")',
  '    assert not is_move("look")',
  "",
  "def test_where_to():",
  '    assert where_to("Go West") == "west"',
  "",
  "def test_old_name_is_gone():",
  "    try:",
  '        read_command("go north")',
  "    except NameError:",
  "        return",
  '    assert False, "read_command is still in parser.py: finish resolving the conflict"',
);

const DEBUG_TOURS: Tour[] = [
  { exits: TOWN_A, start: "plaza", commands: ["go north", "look", "Go East", "go up", "GO SOUTH", "look"], moves: "N1 E2" },
  { exits: TOWN_B, start: "park", commands: ["look", "go north", "Go East", "go north", "Go West", "go south", "look"], moves: "E1 S1 E2" },
  { exits: TOWN_A, start: "bakery", commands: ["Go North", "go west", "look", "go west", "Go South", "go east", "go west"], moves: "S2 W1 S2" },
];

// ---------------------------------------------------------------- 5. Boss: the Jamboree adventure

const FAIR: Exits = {
  gate: { north: "square" },
  square: { south: "gate", east: "stage", west: "tent", north: "vault" },
  stage: { west: "square" },
  tent: { east: "square" },
  vault: { south: "square" },
};
interface Script {
  start: string;
  items: Record<string, string>;
  script: string[];
  moves: string;
}
/** the boss replies, line by line, until the player stands in the vault */
function playScript(s: Script): string[] {
  let room = s.start;
  const items = { ...s.items };
  const out: string[] = [];
  for (const line of s.script) {
    const reply = ((): string => {
      const words = line.toLowerCase().split(/\s+/).filter(Boolean);
      if (!words.length) return "Say something.";
      const verb = words[0];
      if (verb === "look") return `You are in the ${room}.`;
      if (!["go", "take", "drop"].includes(verb)) return `I don't know how to ${verb}.`;
      if (words.length < 2) return verb === "go" ? "Where do you want to go?" : `What do you want to ${verb}?`;
      const thing = words[1];
      if (verb === "go") {
        const next = FAIR[room][thing];
        if (!next) return `You can't go ${thing}.`;
        if (next === "vault" && items.key !== "bag") return "The door is locked.";
        room = next;
        return `You are in the ${room}.`;
      }
      if (verb === "take") {
        if (items[thing] !== room) return `There is no ${thing} here.`;
        items[thing] = "bag";
        return `Taken: ${thing}.`;
      }
      if (items[thing] !== "bag") return `You don't have the ${thing}.`;
      items[thing] = room;
      return `Dropped: ${thing}.`;
    })();
    out.push(reply);
    if (room === "vault") break;
  }
  if (room !== "vault") throw new Error("boss script never reaches the vault");
  return out;
}
const SCRIPTS: Script[] = [
  {
    start: "gate",
    items: { key: "tent", lamp: "gate" },
    script: ["look", "Take Lamp", "go north", "go north", "dance", "go  west", "take", "TAKE KEY", "go east", "go north"],
    moves: "N2 E3 N2",
  },
  {
    start: "square",
    items: { key: "stage", map: "bag" },
    script: ["go north", "", "go up", "Go East", "take map", "drop map", "take key", "go", "GO WEST", "go north"],
    moves: "E3 S2 E2",
  },
  {
    start: "tent",
    items: { key: "bag", coin: "tent" },
    script: ["drop key", "go east", "go north", "jump", "go west", "Take Key", "drop coin", "Go East", "go north"],
    moves: "W2 N3 E1",
  },
];
const scriptMap = (s: Script): Parameters<typeof trail>[0] => ({
  moves: s.moves,
  out: playScript(s),
  vars: { exits: FAIR as PyData, start: s.start, items: s.items, script: s.script },
});

const WALK = py(
  "def walk_to_flag():",
  "    while not at_flag():",
  "        if path_ahead():",
  "            forward()",
  "        elif path_left():",
  "            left()",
  "        else:",
  "            right()",
);
const GRADE = py(
  "# Play the script. Once you are in the vault, Nano walks to the flag.",
  "for line in script:",
  "    print(handle(line))",
  '    if room == "vault":',
  "        walk_to_flag()",
  "        break",
);
const HANDLE = (o: { lower?: boolean; lock?: boolean; takeCheck?: boolean; dropCheck?: boolean; empty?: boolean } = {}) => {
  const { lower = true, lock = true, takeCheck = true, dropCheck = true, empty = true } = o;
  return py(
    "room = start",
    "",
    "def handle(line):",
    "    global room",
    `    words = line${lower ? ".lower()" : ""}.split()`,
    ...(empty ? ["    if len(words) == 0:", '        return "Say something."'] : []),
    "    verb = words[0]",
    '    if verb == "look":',
    '        return "You are in the " + room + "."',
    '    if verb not in ["go", "take", "drop"]:',
    '        return "I don\'t know how to " + verb + "."',
    "    if len(words) < 2:",
    '        if verb == "go":',
    '            return "Where do you want to go?"',
    '        return "What do you want to " + verb + "?"',
    "    thing = words[1]",
    '    if verb == "go":',
    "        if thing not in exits[room]:",
    '            return "You can\'t go " + thing + "."',
    "        nxt = exits[room][thing]",
    ...(lock ? ['        if nxt == "vault" and items.get("key") != "bag":', '            return "The door is locked."'] : []),
    "        room = nxt",
    '        return "You are in the " + room + "."',
    '    if verb == "take":',
    ...(takeCheck ? ["        if items.get(thing) != room:", '            return "There is no " + thing + " here."'] : []),
    '        items[thing] = "bag"',
    '        return "Taken: " + thing + "."',
    ...(dropCheck ? ['    if items.get(thing) != "bag":', '        return "You don\'t have the " + thing + "."'] : []),
    "    items[thing] = room",
    '    return "Dropped: " + thing + "."',
  );
};
const BOSS = (handle: string) => joinFiles({ "adventure.py": handle });
const BOSS_TESTS = py(
  "def at(place, things):",
  "    global room, items",
  "    room = place",
  "    items = things",
  "",
  "def test_look_says_where_you_are():",
  '    at("gate", {})',
  '    assert handle("look") == "You are in the gate."',
  "",
  "def test_capitals_and_spaces_do_not_matter():",
  '    at("gate", {})',
  '    assert handle("  GO   North ") == "You are in the square."',
  "",
  "def test_unknown_verb_and_missing_object():",
  '    at("gate", {})',
  '    assert handle("dance") == "I don\'t know how to dance."',
  '    assert handle("take") == "What do you want to take?"',
  "",
  "def test_the_vault_needs_the_key():",
  '    at("square", {"key": "tent"})',
  '    assert handle("go north") == "The door is locked."',
);


export const ISLAND_137: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial
  {
    kind: "testlab",
    title: "Parser Tests First",
    tag: "Tutorial",
    theme: "city",
    mission:
      "The Jamboree team is building a text adventure for Nano's Town. Before anyone writes the parser, you agree its interface and write its tests. Five teammates each sent a version of parse(command) with one hidden bug. Write tests that catch all five.",
    learn:
      "Design the interface first (what goes in, what comes out, what counts as an error), then write tests for every rule. Each test should aim at one way the code could break.",
    heights: ["11111", "11111"],
    objects: ["E....", "...P."],
    mode: "kill",
    spec:
      'parse(command) turns what the player types into [verb, object]. Capitals don\'t matter and extra spaces are ignored, so "Take  KEY" gives ["take", "key"]. The verbs are go, take, drop and look. look needs no object ("look" gives ["look", ""]); the others do. Mistakes give ["error", "empty"] for blank text, ["error", "unknown verb"] and ["error", "missing object"].',
    signature: "parse(command) -> list",
    domain: {
      text: "text of up to 16 letters (small or capital) and spaces",
      args: [{ type: "str", maxLen: 16, chars: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ " }],
    },
    reference: PARSE_REF,
    mutants: [
      {
        code: PARSE_REF.replace("command.lower().split()", "command.split()"),
        hint: 'One version forgets about capital letters. Try "Take Key".',
      },
      {
        code: PARSE_REF.replace("command.lower().split()", 'command.lower().split(" ")'),
        hint: 'One version splits on single spaces. Try two spaces in the middle, like "go  north".',
      },
      {
        code: PARSE_REF.replace('    if verb not in ["go", "take", "drop", "look"]:\n        return ["error", "unknown verb"]\n', ""),
        hint: 'One version accepts any verb at all. Try a word the game doesn\'t know, like "dance".',
      },
      {
        code: PARSE_REF.replace('    if verb != "look" and len(words) < 2:\n        return ["error", "missing object"]\n', ""),
        hint: 'One version forgets that take needs an object. Try just "take".',
      },
      {
        code: PARSE_REF.replace('    if command.strip() == "":\n        return ["error", "empty"]\n', ""),
        hint: 'One version never checks for blank input. Try an empty text: "".',
      },
    ],
    maxCases: 8,
    parCases: 5,
    starter: [{ args: ['"go north"'], want: '["go", "north"]' }],
    solution: [
      { args: ['"Take Key"'], want: '["take", "key"]' },
      { args: ['"go  north"'], want: '["go", "north"]' },
      { args: ['"dance"'], want: '["error", "unknown verb"]' },
      { args: ['"take"'], want: '["error", "missing object"]' },
      { args: ['""'], want: '["error", "empty"]' },
    ],
    hints: [
      'The starter test "go north" is a happy path: every version gets it right. Read the spec and list the rules it never touches.',
      "The spec has five promises: capitals don't matter, extra spaces don't matter, unknown verbs, a missing object and blank text. Write one test for each.",
      'For example: "Take Key" gives ["take", "key"], "go  north" (two spaces) gives ["go", "north"], "dance" gives ["error", "unknown verb"], "take" gives ["error", "missing object"], and "" gives ["error", "empty"].',
    ],
    ai: {
      title: "Games for every player",
      body:
        "Text adventures began with Colossal Cave Adventure in the mid-1970s. Because they are only words, blind players can enjoy them with a screen reader, which reads the text aloud. Today, many game designers follow accessibility guidelines so that more people can play.",
      question: "Why can a blind player enjoy a text adventure more easily than many action games?",
      options: [
        "The whole game is text, so a screen reader can read every part of it aloud",
        "Text adventures are always shorter",
        "Screen readers can see pictures perfectly",
      ],
      answer: 0,
      why: "A screen reader turns text into speech or braille. When all the information is text, nothing important is hidden in a picture, so the player misses nothing.",
    },
  },

  // ------------------------------------------------------------ 2. Practice
  {
    kind: "code",
    title: "Rooms on the Map",
    tag: "Practice",
    theme: "city",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["dict", "string", "logic"],
    mission:
      'Your first module in a real codebase! The town is a dictionary of exits: exits["plaza"]["north"] is the room north of the plaza. main.py (locked) plays the game and calls your functions in rooms.py: direction_of(command) gives "north" from "go north"; move(exits, room, command) gives the room you reach, or the same room when there is no such exit; path(exits, start, commands) gives every room you are in, starting with start. Make every test in tests.py green, then add one test of your own in test_mine.py for the bug report written there.',
    learn:
      "A game world is a state machine: the current room is the state, and each command is a transition looked up in a table. A missing exit means the state does not change.",
    ...trails(tourMap(TOURS[0], "practice map 1"), tourMap(TOURS[1], "practice map 2"), tourMap(TOURS[2], "practice map 3")),
    palette: ["F", "L", "R"],
    par: 12,
    project: { entry: "main.py", files: PRACTICE_FILES, own: { file: "test_mine.py", min: 1, catch: { "rooms.py": ROOMS({ fromStart: true }) } } },
    solution: joinFiles({ "rooms.py": ROOMS(), "test_mine.py": OWN_TEST }),
    mustFail: [
      joinFiles({ "rooms.py": ROOMS({ noGuard: true }), "test_mine.py": OWN_TEST }),
      joinFiles({ "rooms.py": ROOMS({ word: 0 }), "test_mine.py": OWN_TEST }),
      joinFiles({ "rooms.py": ROOMS({ fromStart: true }), "test_mine.py": OWN_TEST }),
      joinFiles({ "rooms.py": ROOMS(), "test_mine.py": py("def test_path_of_nothing():", '    assert path(TINY, "attic", []) == ["attic"]') }),
    ],
    hints: [
      'Read tests.py first: each test is a small promise. command.split() turns "go north" into ["go", "north"], and the direction is the second word.',
      "move: check  if direction in exits[room]:  before you look it up, and return room when there is no exit. path: start a list with start, and move from the LAST room in the list each time.",
      'Your own test needs a walk where the start room matters for the second step: from "hall", "go north" then "go east" should give ["hall", "attic", "tower"]. The buggy path would try "east" from the hall again.',
    ],
    ai: {
      title: "Colours for everyone",
      body:
        "About 1 in 12 men and 1 in 200 women have some colour blindness, most often finding red and green hard to tell apart. Good games never use colour as the only clue: they add shapes, labels or patterns, and many offer colour-blind modes.",
      question: "A door in your game is locked when it glows red and open when it glows green. How do you make it fair for everyone?",
      options: ["Also show a lock icon or the word Locked", "Make the red brighter", "Tell players to ask a friend"],
      answer: 0,
      why: "A second clue that is not colour, like an icon or a word, works for every player, and it also helps on bad screens or in bright sunlight.",
    },
  },

  // ------------------------------------------------------------ 3. Twist
  {
    kind: "code",
    title: "Pockets and Packs",
    tag: "Twist",
    theme: "city",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["dict", "param", "module"],
    mission:
      'Now the game has items. items is a dictionary from an item to where it is: a room name, or "bag" when the player carries it. The locked engine.py calls your take(item), drop(item) and use(item) in items.py; each returns True if it worked. Take only what is in this room; drop only what is in the bag; use only an item in the bag that is in the list usable, and a used item is gone for good. All 6 tests in tests.py must be green, and an unknown item must not crash the game.',
    learn:
      "A module's interface is a promise: the engine only knows the names take, drop and use, what they receive and that they return True or False. Keep that promise and the inside can be anything.",
    ...trails(
      shelfMap(SHELVES[0], "twist test 1"),
      shelfMap(SHELVES[1], "twist test 2"),
      shelfMap(SHELVES[2], "twist test 3"),
      shelfMap(SHELVES[3], "twist test 4"),
      shelfMap(SHELVES[4], "twist test 5"),
      shelfMap(SHELVES[5], "twist test 6"),
    ),
    palette: ["F", "L", "R"],
    par: 15,
    project: {
      entry: "main.py",
      files: [
        file("engine.py", py(ENGINE, "", PLAY)),
        file(
          "items.py",
          py(
            "def take(item):",
            "    # is the item in this room? then it goes in the bag",
            "    return False",
            "",
            "def drop(item):",
            "    # is the item in the bag? then it goes into this room",
            "    return False",
            "",
            "def use(item):",
            "    # in the bag AND usable? then it is used up (gone from items)",
            "    return False",
          ),
          true,
        ),
        file("tests.py", TWIST_TESTS),
        file("main.py", RUN),
      ],
    },
    solution: TWIST(TAKE(), DROP(), USE()),
    mustFail: [
      TWIST(TAKE("item in items"), DROP(), USE()),
      TWIST(TAKE(), DROP("item in items"), USE()),
      TWIST(TAKE(), DROP(), USE('items.get(item) == "bag" and item in usable', false)),
      TWIST(TAKE(), DROP(), USE('items.get(item) == "bag"')),
      TWIST(TAKE('items[item] == room'), DROP('items[item] == "bag"'), USE('items[item] == "bag" and item in usable')),
      TWIST(TAKE(), DROP(), USE("item in items and item in usable")),
    ],
    hints: [
      "Every function asks one question about where the item is, changes items if the answer is yes, and returns True or False.",
      'items.get(item) gives None for an unknown item instead of crashing. take: items.get(item) == room. drop: items.get(item) == "bag".',
      'use(item): if items.get(item) == "bag" and item in usable:  del items[item]  and return True; otherwise return False. take and drop follow the same shape, setting items[item] to "bag" or to room.',
    ],
    ai: {
      title: "Many ways to play",
      body:
        "Microsoft's Xbox Adaptive Controller (2018) has big buttons and sockets for switches, so players with limited movement can build a controller that suits their body. Games help too, by letting players remap every button.",
      question: "Why should a game let players choose their own buttons?",
      options: [
        "Because bodies and hands are different, and one layout can't suit everyone",
        "So the game needs fewer menus",
        "Because buttons wear out",
      ],
      answer: 0,
      why: "Remapping lets each player put actions where they can reach them. It is a small feature that decides whether some people can play at all.",
    },
  },

  // ------------------------------------------------------------ 4. Debug
  {
    kind: "code",
    title: "The Merge Conflict",
    tag: "Debug",
    theme: "city",
    night: true,
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["module", "tuple", "error"],
    mission:
      "Your teammate renamed read_command to parse and made it handle capitals and look. You both changed parser.py, so git shows a merge conflict: both versions are still in the file between the <<<<<<< and >>>>>>> markers. Your rooms.py still calls the old name, so the game crashes on look and gets lost on Go East. Resolve the conflict so every test in tests.py is green.",
    learn:
      "To resolve a merge conflict, keep one correct version, delete the other along with the markers, and then update EVERY place that calls the renamed function. Searching for the old name finds them all.",
    ...trails(tourMap(DEBUG_TOURS[0], "debug map 1"), tourMap(DEBUG_TOURS[1], "debug map 2"), tourMap(DEBUG_TOURS[2], "debug map 3")),
    palette: ["F", "L", "R"],
    par: 11,
    project: {
      entry: "main.py",
      files: [file("engine.py", ENGINE), file("parser.py", CONFLICT, true), file("rooms.py", DEBUG_ROOMS("read_command", "read_command"), true), file("tests.py", DEBUG_TESTS), file("main.py", DEBUG_MAIN)],
    },
    solution: DEBUG(MERGED, "parse", "parse"),
    mustFail: [DEBUG(CONFLICT, "parse", "parse"), DEBUG(MERGED, "read_command", "parse"), DEBUG(MERGED, "parse", "read_command"), DEBUG(OLD_READ, "read_command", "read_command")],
    hints: [
      'Run it and read the error: which line crashes on "look"? Which function does that line call?',
      "The old read_command splits without lower() and always reads words[1]. The teammate's parse fixes both. Keep parse and delete read_command and the marker lines.",
      "rooms.py calls the old name in TWO places: inside is_move and inside where_to. Change both to parse(text). Changing only one leaves half the game on the old code, and test_old_name_is_gone stays red until read_command is deleted.",
    ],
    ai: {
      title: "Words that everyone can read",
      body:
        "Good games let players change the text size, turn on subtitles and replay instructions. These options help players with low vision, players who are deaf or hard of hearing, and anyone learning the language.",
      question: "Which feature would help the most players read your adventure's text?",
      options: ["A setting to make the text bigger and higher in contrast", "A fancy curly font", "Text that fades away quickly"],
      answer: 0,
      why: "Bigger, high-contrast text helps people with low vision, people on small phones and people playing in bright light. Fancy fonts and fading text make reading harder for everyone.",
    },
  },

  // ------------------------------------------------------------ 5. Boss
  {
    kind: "code",
    title: "The Jamboree Adventure",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["dict", "string", "module", "param"],
    mission:
      'Boss! Finish the adventure module: handle(line) gets one line the player typed and returns the reply. Keep the current room in the global room. Make tests.py green; then the locked grader.py plays 3 scripts and stops when you reach the vault. Ignore capitals and extra spaces. Replies: "" gives Say something.; look gives You are in the gate.; an unknown verb gives I don\'t know how to dance.; a missing object gives Where do you want to go? or What do you want to take?; go gives You are in the square., You can\'t go up. or The door is locked. (the vault needs the key in the bag); take gives Taken: key. or There is no map here.; drop gives Dropped: key. or You don\'t have the coin.',
    learn:
      "A small project joins its modules through clear interfaces: a parser that cleans the input, a state machine for rooms, a dictionary for items and one function the grader calls. Each piece can be tested on its own, and then the whole game is tested together.",
    ...trails(scriptMap(SCRIPTS[0]), scriptMap(SCRIPTS[1]), scriptMap(SCRIPTS[2])),
    palette: ["F", "L", "R"],
    par: 33,
    project: {
      entry: "grader.py",
      files: [
        file(
          "adventure.py",
          py(
            "room = start",
            "",
            "def handle(line):",
            "    global room",
            "    # 1. parse: lower case, split into words, handle empty / unknown verb / missing object",
            "    # 2. go: look up exits[room]; the vault needs the key in the bag",
            "    # 3. take and drop: use the items dictionary, like in Pockets and Packs",
            '    return "Say something."',
          ),
          true,
        ),
        file("tests.py", BOSS_TESTS),
        file("grader.py", py(WALK, "", GRADE)),
      ],
    },
    solution: BOSS(HANDLE()),
    mustFail: [BOSS(HANDLE({ lower: false })), BOSS(HANDLE({ lock: false })), BOSS(HANDLE({ takeCheck: false })), BOSS(HANDLE({ dropCheck: false })), BOSS(HANDLE({ empty: false }))],
    hints: [
      "Build it in the same order as the island: first the parser checks (empty, look, unknown verb, missing object), then go, then take and drop.",
      'words = line.lower().split() fixes capitals and extra spaces. For go: if thing is not in exits[room], you can\'t go; if the next room is "vault" and items.get("key") != "bag", the door is locked; otherwise room = the next room.',
      'take: if items.get(thing) != room return "There is no ... here.", else set items[thing] = "bag". drop: if items.get(thing) != "bag" return "You don\'t have the ...", else items[thing] = room. Every branch returns its reply text.',
    ],
    ai: {
      title: "Fun for everyone",
      body:
        "The Last of Us Part II (2020) launched with more than 60 accessibility options, such as audio cues, high-contrast mode and skippable puzzles. Players with disabilities helped test them. Many studios now treat accessibility as part of design from day one, not an add-on.",
      question: "When is the best time to plan accessibility in your adventure game?",
      options: [
        "From the start, while you design the interface",
        "After the game is finished",
        "Only if a player complains",
      ],
      answer: 0,
      why: "Adding accessibility at the end often means rebuilding parts of the game. Planning it with the interface, and testing with real players, makes the game better for everyone.",
    },
  },
];
