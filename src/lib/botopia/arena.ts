// Botopia — the Arenas: one harder challenge per island, opened by beating that island's boss.
//
// The child equips Nano with Power Chips (chips.ts) and plain blocks, within a battery limit.
// ONE program must win every round (the maps change, so a memorised path fails), then a secret
// Mystery Round tests it on a map nobody has seen. A rival robot sets the energy score to beat.
//   ★ win every round   ★ use less energy than the rival   ★ also win the Mystery Round
//
// Map strings use the same legend as levels.ts. flat() turns a one-grid drawing into a map where
// all land is 1 block high; pad() adds a small island for the player away from the track, so the
// player's ground never confuses Nano's sensors.

import { parseLevel, type CodeLevel, type Cond, type MapSpec, type Pal, type ParsedLevel, type Theme } from "./levels.ts";
import { energyOf, parseWithChips } from "./chips.ts";

export interface Rival {
  name: string;
  icon: string;
  /** what the rival says on the intro card */
  line: string;
  /** the rival's program (Python with chip calls); its energy is the score to beat */
  program: string;
}

export interface ArenaDef {
  /** 1..8, opens after the boss of island `id` */
  id: number;
  name: string;
  theme: Theme;
  night?: boolean;
  lineOnly?: boolean;
  mission: string;
  learn: string;
  rival: Rival;
  battery: number;
  /** Power Chips allowed in this arena (some are traps: read their weakness!) */
  chips: string[];
  /** plain blocks allowed */
  palette: Pal[];
  conds?: Cond[];
  rounds: MapSpec[];
  mystery: MapSpec;
  /** reference answer: wins every round and the Mystery Round, with less energy than the rival */
  solution: string;
  hints: [string, string, string];
}

/** All land 1 block high: '#' ground, '.' water, any other letter is that object on ground. */
function flat(rows: string[]): MapSpec {
  return pad({
    heights: rows.map((r) => r.replace(/[^.]/g, "1")),
    objects: rows.map((r) => r.replace(/#/g, ".")),
  });
}

/** Add a separate little island at the bottom where the player starts. */
function pad(m: MapSpec): MapSpec {
  const w = m.heights[0].length;
  const water = ".".repeat(w);
  return {
    heights: [...m.heights, ".11" + ".".repeat(w - 3), water],
    objects: [...m.objects, ".P" + ".".repeat(w - 2), water],
  };
}

const SENSORS: Cond[] = ["pathAhead", "pathLeft", "pathRight", "rockAhead"];
const FULL: Pal[] = ["F", "L", "R", "J", "M", "rep", "until", "if", "ifelse"];

export const ARENAS: ArenaDef[] = [
  // ------------------------------------------------------------------ 1 Sprout Isle
  {
    id: 1,
    name: "Rusty's Stair Rally",
    theme: "meadow",
    mission: "Race to the flag! Round 1 starts flat, Round 2 starts with steps down. Then the stairs go up. One program must win both.",
    learn: "Pick the command that fits the ground. Forward rolls on flat ground and down steps. Jump climbs up a step.",
    rival: {
      name: "Rusty",
      icon: "🔧",
      line: "I only use single steps. Slow and steady, kid!",
      program: "forward()\nforward()\nforward()\njump()\njump()\njump()\nleft()\njump()\njump()\njump()",
    },
    battery: 10,
    chips: ["dash", "u_turn", "stair_climb"],
    palette: ["F", "L", "R", "J"],
    // Jump only moves up one step or down (on flat ground it hops in place), so the flat or
    // downhill start needs Dash and the stairs need Stair Climber
    rounds: [
      pad({
        heights: [
          ".........",
          ".......7.",
          ".......6.",
          ".......5.",
          ".1111234.",
          ".........",
        ],
        objects: [
          ".........",
          ".......F.",
          ".........",
          ".........",
          ".E.......",
          ".........",
        ],
      }),
      pad({
        heights: [
          ".........",
          ".......7.",
          ".......6.",
          ".......5.",
          ".4321234.",
          ".........",
        ],
        objects: [
          ".........",
          ".......F.",
          ".........",
          ".........",
          ".E.......",
          ".........",
        ],
      }),
    ],
    mystery: pad({
      heights: [
        ".........",
        ".......8.",
        ".......7.",
        ".......6.",
        ".3332345.",
        ".........",
      ],
      objects: [
        ".........",
        ".......F.",
        ".........",
        ".........",
        ".E.......",
        ".........",
      ],
      }),
    solution: "dash()\nstair_climb()\nleft()\nstair_climb()",
    hints: [
      "Can Dash climb a step? Can Stair Climber move on flat ground?",
      "Dash rolls on flat ground and down steps. Stair Climber jumps up 3 steps.",
      "Dash, Stair Climber, Turn left, Stair Climber.",
    ],
  },
  // ------------------------------------------------------------------ 2 Loop Mines
  {
    id: 2,
    name: "Mole-X Dig Derby",
    theme: "mine",
    mission: "Each tunnel has a different length, then a rock after the corner. Build one program that digs through every tunnel.",
    learn: "A sensor loop (Runner) works for ANY length. A fixed number only works for one length.",
    rival: {
      name: "Mole-X",
      icon: "🦔",
      line: "I build my own loops from blocks. Bet you can't beat my energy!",
      program: "while path_ahead():\n    forward()\nright()\nmine()\nforward()\nwhile path_ahead():\n    forward()",
    },
    battery: 9,
    chips: ["dash", "u_turn", "stair_climb", "drill_strike", "runner"],
    palette: ["F", "L", "R", "J", "M", "rep"],
    rounds: [
      flat([
        "........",
        ".E####..",
        ".....R..",
        ".....#..",
        ".....F..",
        "........",
      ]),
      flat([
        "...........",
        ".E#######..",
        "........R..",
        "........#..",
        "........F..",
        "...........",
      ]),
    ],
    mystery: flat([
      "..............",
      ".E##########..",
      "...........R..",
      "...........#..",
      "...........#..",
      "...........#..",
      "...........#..",
      "...........F..",
      "..............",
    ]),
    solution: "runner()\nright()\ndrill_strike()\nrunner()",
    hints: [
      "Round 1 and Round 2 tunnels are different lengths. Dash or Repeat can't fit both.",
      "Runner keeps going until something blocks the way, however long the tunnel is.",
      "Runner, Turn right, Drill Strike, Runner.",
    ],
  },
  // ------------------------------------------------------------------ 3 Sensor Forest
  {
    id: 3,
    name: "Owl-9's Night Trail",
    theme: "forest",
    night: true,
    lineOnly: true,
    mission: "Follow the glowing trail at night. Every round bends a different way!",
    learn: "Put sensor chips inside a loop and Nano can follow a path it has never seen.",
    rival: {
      name: "Owl-9",
      icon: "🦉",
      line: "Hoo! I check every square with If blocks. Very careful, very costly.",
      program: "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
    },
    battery: 9,
    chips: ["dash", "u_turn", "runner", "corner_sense", "smart_drill", "hill_sense"],
    palette: ["F", "L", "R", "rep", "until"],
    rounds: [
      flat([
        ".........",
        ".#T###T#.",
        ".###llll.",
        ".#T#l#Tl.",
        ".###l##F.",
        ".Elll#T#.",
        ".##T###T.",
        ".........",
      ]),
      flat([
        ".........",
        ".#T###lF.",
        ".###T#l#.",
        ".#lllll#.",
        ".#l#T###.",
        ".#l###T#.",
        ".#N#T##T.",
        ".........",
      ]),
    ],
    mystery: flat([
      "...........",
      ".#T##T##T#.",
      ".##llllll#.",
      ".#Tl#T##l#.",
      ".##l#T##l#.",
      ".#Tlll##F#.",
      ".#T#Tl#T##.",
      ".Ellll##T#.",
      "...........",
    ]),
    solution: "while not at_flag():\n    runner()\n    corner_sense()",
    hints: [
      "Nano needs to run along each straight part, then turn at the corner. Then again!",
      "Put Runner and Corner Sensor inside Repeat until at the flag.",
      "Repeat until at the flag: Runner, Corner Sensor.",
    ],
  },
  // ------------------------------------------------------------------ 4 Data Farm
  {
    id: 4,
    name: "Tractor-Tron's Rock Run",
    theme: "farm",
    mission: "Winding farm tracks with rocks in different places. Run, dig and turn: one program for every track.",
    learn: "If / else lets Nano choose the right chip: dig when there is a rock, turn when there isn't.",
    rival: {
      name: "Tractor-Tron",
      icon: "🚜",
      line: "Rocks? Corners? I've got an If for everything!",
      program:
        "while not at_flag():\n    if rock_ahead():\n        mine()\n        forward()\n    else:\n        if path_ahead():\n            forward()\n        else:\n            if path_left():\n                left()\n            else:\n                right()",
    },
    battery: 12,
    chips: ["dash", "drill_strike", "runner", "corner_sense", "smart_drill", "tunnel_borer"],
    palette: ["F", "L", "R", "M", "rep", "until", "if", "ifelse"],
    conds: SENSORS,
    rounds: [
      flat([
        "..........",
        ".E#RRG#...",
        "......#...",
        "......#...",
        "......R...",
        "......##F.",
        "..........",
      ]),
      flat([
        "........",
        "..S.....",
        "..#..F..",
        "..R..#..",
        "..R..R..",
        "..R..#..",
        "..####..",
        "........",
      ]),
    ],
    mystery: flat([
      "..........",
      ".......F#.",
      ".ER##...G.",
      "....#...#.",
      "....R...#.",
      "....R...#.",
      "....##R##.",
      "..........",
    ]),
    solution: "while not at_flag():\n    runner()\n    if rock_ahead():\n        tunnel_borer()\n    else:\n        corner_sense()",
    hints: [
      "When Runner stops, Nano is either at a rock or at a corner. Which chip fits each one?",
      "Use If rock ahead: Tunnel Borer, else: Corner Sensor. Put it after Runner, inside Repeat until at the flag.",
      "Repeat until at the flag: Runner, then If rock ahead: Tunnel Borer, else: Corner Sensor.",
    ],
  },
  // ------------------------------------------------------------------ 5 Training Hall
  {
    id: 5,
    name: "Coach Volt's Zig-Zag Trials",
    theme: "hall",
    mission: "Zig-zag tracks full of corners and rocks. The arena 4 trick works, but it costs too much. Find a smarter chip!",
    learn: "A new, smarter tool can make an old plan shorter. Good engineers keep improving their programs.",
    rival: {
      name: "Coach Volt",
      icon: "⚡",
      line: "I use the Rock Run trick from the farm. It always works!",
      program: "while not at_flag():\n    runner()\n    if rock_ahead():\n        tunnel_borer()\n    else:\n        corner_sense()",
    },
    battery: 11,
    chips: ["runner", "corner_sense", "smart_drill", "hill_sense", "tunnel_borer", "smart_step"],
    palette: ["F", "L", "R", "M", "rep", "until", "if", "ifelse"],
    conds: SENSORS,
    rounds: [
      flat([
        "..........",
        ".E#.......",
        "..##......",
        "...##.....",
        "....R.....",
        "....#.....",
        "....##R#F.",
        "..........",
      ]),
      flat([
        ".........",
        ".........",
        "...#R##..",
        "...#..#..",
        ".###..#..",
        ".R....F..",
        ".#.......",
        ".N.......",
        ".........",
      ]),
    ],
    mystery: flat([
      "...........",
      ".S.........",
      ".#...##R##.",
      ".R...#...#.",
      ".#...#...#.",
      ".##R##...#.",
      ".......F##.",
      "...........",
    ]),
    solution: "while not at_flag():\n    if rock_ahead():\n        mine()\n    smart_step()",
    hints: [
      "Smart Step moves forward OR turns the right way. But it sees a rock as a wall.",
      "Before Smart Step, check for a rock: If rock ahead: Mine.",
      "Repeat until at the flag: If rock ahead: Mine, then Smart Step.",
    ],
  },
  // ------------------------------------------------------------------ 6 Reward Maze
  {
    id: 6,
    name: "Maze Mouse Mayhem",
    theme: "maze",
    mission: "Three twisty maze bridges. You just unlocked the Legendary Auto-Pilot... but read its weakness before you trust it!",
    learn: "The most powerful tool is not always the right one. Test it on every case.",
    rival: {
      name: "Maze Mouse",
      icon: "🐭",
      line: "Squeak! I wrote my maze plan all by myself with blocks.",
      program:
        "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
    },
    battery: 10,
    chips: ["auto_pilot", "smart_step", "runner", "corner_sense", "smart_drill", "tunnel_borer"],
    palette: ["F", "L", "R", "M", "rep", "until", "if", "ifelse"],
    conds: SENSORS,
    rounds: [
      flat([
        ".........",
        ".E######.",
        ".......#.",
        ".#####.#.",
        ".#...#.#.",
        ".#.F##.#.",
        ".#.....#.",
        ".#######.",
        ".........",
      ]),
      flat([
        ".........",
        ".###R#...",
        ".#...#...",
        ".R...###.",
        ".#.....#.",
        ".N.....R.",
        ".......#.",
        ".......F.",
        ".........",
      ]),
      flat([
        ".........",
        "...#####.",
        "...R...#.",
        "...#...F.",
        "...###...",
        ".....#...",
        ".....#...",
        ".E#R##...",
        ".........",
      ]),
    ],
    mystery: flat([
      "...........",
      ".E#G#R####.",
      ".........#.",
      ".###R#####.",
      ".#.........",
      ".#####R#G#.",
      ".........#.",
      ".....F#R##.",
      "...........",
    ]),
    solution: "while not at_flag():\n    if rock_ahead():\n        mine()\n    smart_step()",
    hints: [
      "Try Auto-Pilot alone. It wins Round 1, but what happens at a rock?",
      "You can't put anything inside Auto-Pilot. But you CAN put a rock check before Smart Step in your own loop.",
      "Repeat until at the flag: If rock ahead: Mine, then Smart Step.",
    ],
  },
  // ------------------------------------------------------------------ 7 Chatty Harbor
  {
    id: 7,
    name: "Captain Cog's Dock Climb",
    theme: "harbor",
    mission: "The docks have corners AND steps going up. Omni Core is shiny and new, but can it climb?",
    learn: "Combine a simple check (path ahead) with a clever chip (Parkour) to handle two problems at once.",
    rival: {
      name: "Captain Cog",
      icon: "⚓",
      line: "Arr! Three Ifs inside each other. Works every time!",
      program:
        "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            if path_right():\n                right()\n            else:\n                jump()",
    },
    battery: 10,
    chips: ["runner", "hill_sense", "smart_step", "auto_pilot", "parkour", "omni_core"],
    palette: FULL,
    conds: SENSORS,
    rounds: [
      pad({
        heights: [
          "..........",
          "......444.",
          "......4...",
          "......4...",
          "......3...",
          ".112233...",
          "..........",
        ],
        objects: [
          "..........",
          "........F.",
          "..........",
          "..........",
          "..........",
          ".E........",
          "..........",
        ],
      }),
      pad({
        heights: [
          ".........",
          ".1...33..",
          ".2....3..",
          ".2....2..",
          ".223322..",
          ".........",
        ],
        objects: [
          ".........",
          ".S...F...",
          ".........",
          ".........",
          ".........",
          ".........",
        ],
      }),
      pad({
        heights: [
          ".........",
          ".........",
          ".33455...",
          ".3...5...",
          ".3...4...",
          ".2...4...",
          ".1...444.",
          ".........",
        ],
        objects: [
          ".........",
          ".........",
          ".........",
          ".........",
          ".........",
          ".........",
          ".N.....F.",
          ".........",
        ],
      }),
    ],
    mystery: pad({
      heights: [
        ".........",
        ".1122333.",
        ".......3.",
        ".5.....4.",
        ".4.....4.",
        ".4443344.",
        ".........",
      ],
      objects: [
        ".........",
        ".E.......",
        ".........",
        ".F.......",
        ".........",
        ".........",
        ".........",
      ],
    }),
    solution: "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        parkour()",
    hints: [
      "When the path ahead is clear, just walk. When it isn't, Nano is at a corner or a step.",
      "Parkour turns at corners and jumps at steps. Use it only when the path ahead is NOT clear.",
      "Repeat until at the flag: If path ahead: Move forward, else: Parkour.",
    ],
  },
  // ------------------------------------------------------------------ 8 Smart City
  {
    id: 8,
    name: "Turbo Titan's Grand Prix",
    theme: "city",
    mission: "The final race! Rocks, steps, drops and corners, all mixed up. Build the ultimate Nano.",
    learn: "Big problems are solved by combining small checks: rock? path? corner or step? Order matters!",
    rival: {
      name: "Turbo Titan",
      icon: "🏎️",
      line: "I'm the champion of Botopia. My program has an If for every single thing!",
      program:
        "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            if path_right():\n                right()\n            else:\n                jump()",
    },
    battery: 13,
    chips: ["runner", "smart_drill", "hill_sense", "tunnel_borer", "smart_step", "auto_pilot", "parkour", "omni_core"],
    palette: FULL,
    conds: SENSORS,
    rounds: [
      pad({
        heights: [
          ".........",
          ".11122...",
          ".....2...",
          ".....2...",
          ".....3...",
          ".....333.",
          ".........",
        ],
        objects: [
          ".........",
          ".ER......",
          ".........",
          ".....R...",
          ".........",
          ".......F.",
          ".........",
        ],
      }),
      pad({
        heights: [
          ".........",
          ".........",
          "..111122.",
          "..1....2.",
          "..2....2.",
          "..2....1.",
          ".......1.",
          ".........",
        ],
        objects: [
          ".........",
          ".........",
          "...R.....",
          ".........",
          ".......R.",
          "..F......",
          ".......N.",
          ".........",
        ],
      }),
      pad({
        heights: [
          ".........",
          ".........",
          "...3333..",
          "......3..",
          "......2..",
          "......1..",
          ".222211..",
          ".........",
        ],
        objects: [
          ".........",
          ".........",
          "...FR....",
          ".........",
          ".........",
          ".........",
          ".ERR.....",
          ".........",
        ],
      }),
    ],
    mystery: pad({
      heights: [
        "...........",
        "...........",
        ".22333222..",
        ".2......2..",
        ".2......3..",
        ".1......3..",
        ".1...4433..",
        ".1.........",
        "...........",
      ],
      objects: [
        "...........",
        "...........",
        "....R......",
        "...........",
        "........R..",
        ".R.........",
        ".....F.....",
        ".N.........",
        "...........",
      ],
    }),
    solution: "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        forward()\n    else:\n        parkour()",
    hints: [
      "Three problems: rocks, corners and steps. Which chip handles corners AND steps?",
      "First check for a rock and mine it. Then: if the path ahead is clear, walk; if not, Parkour.",
      "Repeat until at the flag: If rock ahead: Mine. If path ahead: Move forward, else: Parkour.",
    ],
  },
];

export const ARENA_COUNT = ARENAS.length;

export function getArena(id: number): ArenaDef | null {
  return ARENAS.find((a) => a.id === id) ?? null;
}

/** Energy the rival used: the score to beat for the second star. */
export function rivalEnergy(a: ArenaDef): number {
  return energyOf(parseWithChips(a.rival.program));
}

/** An arena dressed as a code level, so the block editor and simulator can use it directly.
 *  Round 1 is the main map and the other rounds are its test maps. */
export function arenaLevel(a: ArenaDef): CodeLevel {
  return {
    kind: "code",
    title: a.name,
    tag: "Boss",
    mission: a.mission,
    learn: a.learn,
    theme: a.theme,
    night: a.night,
    lineOnly: a.lineOnly,
    heights: a.rounds[0].heights,
    objects: a.rounds[0].objects,
    tests: a.rounds.slice(1),
    palette: a.palette,
    conds: a.conds,
    par: rivalEnergy(a) - 1,
    solution: a.solution,
    hints: a.hints,
    ai: { title: "", body: "", question: "", options: [], answer: -1, why: "" },
    // far above real level numbers (1-180), so it never matches a saved level
    n: 9000 + a.id,
    island: a.id,
    idx: 6,
  };
}

/** The Mystery Round as a parsed map. */
export function mysteryMap(a: ArenaDef): ParsedLevel {
  return parseLevel({ ...a.mystery, lineOnly: a.lineOnly });
}
