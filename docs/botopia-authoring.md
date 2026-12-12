# Botopia level authoring guide

How to fill an island with its 5 levels. The curriculum (what each island teaches, with 5 level briefs) is in
docs/botopia-curriculum.md and docs/botopia-islands.json; the island file header repeats the briefs.

## Golden rules
- Edit only `src/lib/botopia/islands/i<ID>.ts`. Keep its header line `// Island <ID> "<Name>" ...` exactly.
- Exactly 5 levels, tags in order: Tutorial, Practice, Twist, Debug, Boss. Level number = (ID-1)*5 + idx.
- English only in every game string (the children are in an English Programme). Short, warm, clear sentences.
  Age-appropriate vocabulary: Grades 1-3 tiny words; Grades 4-6 simple; Grades 7-12 normal; University precise.
- Every level has 3 hints that get gradually more specific (never the full answer in hint 1), a `learn` line
  (the one idea), and an AI card (`ai`: title, body, question, options, answer (-1 = opinion, then whyEach),
  why) on the island's AI/society topic: digital citizenship, safety, ethics, history, how AI works.
- Follow the brief, but the verifier is the judge: a brief that cannot be built must be adapted to the closest
  buildable level that teaches the same idea (note it in a comment).
- Look at existing islands for style: i1.ts (blocks), i3.ts (sensors), i4.ts (sort lab), i5.ts (train lab),
  i8.ts (typed Python + swarm), i9.ts/i10.ts (py2), i13-i20 (py2 with mustFail), islands/trail.ts (map helpers
  trail(), trails(), grid()).
- py2 levels on islands above 12 need `mustFail` programs (wrong approaches that must lose), and every py2 level
  needs `py2Tags` from Grade 7 up so it trains a skill. University levels may set `py2Mode: "uni"` (floats,
  true division) and `py2Limits` for heavier programs; py2 supports most of real Python (classes, tuples, sets,
  comprehensions, lambda, try/except, import math / collections.deque / heapq) - see the header of
  src/lib/botopia/py2.ts.
- Check with `npm run -s verify:botopia -- <ID>` (3 s) until it passes, then `npx tsc --noEmit -p .`.

## How Nano moves (the rules every map and program must follow)
Like classic robot-puzzle games, each move does one thing, so a child can't win with one "do everything" block:
- **Forward** rolls onto flat ground or down any number of steps. A step up is too high ("high").
- **Jump** moves only when the tile ahead is exactly one step up, or lower (down a step). On flat ground Nano
  hops in place: a visible hop, no move and no failure. Two steps up is still too high. So a program made only
  of Jump (or `repeat [Jump]`) does not win a level with flat tiles; a pure staircase (every tile one step up
  or down) is the only ground where Jump alone works.
- **Mine** digs the rock right in front of Nano. With no rock there, the run stops gently with the fail reason
  `nodig`: "Nothing to mine there! Use Mine only when a rock is right in front of Nano." This holds for blocks,
  typed Python (World 1) and py2. So "mine before every step" loses; a program must look first
  (`if rock_ahead(): mine()`) or put Mine exactly where the rocks are.
- Consequences for maps:
  - Without a rock sensor (Little Bots without If, or no `rockAhead` in `conds`), rocks must sit at the same
    place in the program's pattern on every test map (for example "a rock on the first step of each zigzag").
  - A `mine(); forward()` loop can never reach the flag, because the flag tile has no rock. End such a loop one
    tile early and finish with Forward.
  - Little Bots have no If / else and no path sensor, so they can't choose between Forward and Jump: put the
    flat part and the stairs in known places (Repeat for the flat part, then `until flag: Jump` up a pure
    staircase), or make every tile of a route a step up or down.
  - Bigger Bots choose the move with `if path_ahead(): forward() else: jump()` (`path_ahead()` is false at a
    step up).
- Add `mustFail` programs that show the closed shortcuts where they matter: a Jump-only program on a stair
  level, a mine-every-step program on a rock or rock-sensor level. They may lose for the new reasons
  (a hop-forever "loop", or `nodig`); that is fine.
- Fail reasons a predict level can name: win, fall, noflag, tree, wall, rock, high, dark, nodig, gears, loop.

## Islands, ids and progression

- **Where things live:**
  - The source of truth is `docs/botopia-curriculum.json`. Run `npm run gen:curriculum` to regenerate `src/lib/botopia/curriculum.ts`, `src/lib/botopia/islands/index.ts` and `docs/botopia-islands.json`. Never hand-edit those three files.
  - The generator only creates placeholder `iNN.ts` files for islands that are missing or still empty.
- **Island ids:**
  - Islands 1-20 keep their ids; in the JSON they are marked `"existing": <id>`.
  - New islands get ids 21..178 in the order they appear in the JSON (G1..G12, then Y1..Y4).
  - Never insert, remove or reorder islands in the JSON once ids are given out. The verifier now catches this.
- **Filling an island:**
  - Edit `src/lib/botopia/islands/i<ID>.ts`.
  - Keep the header line `// Island <ID> "<Name>" …` exactly.
  - Export exactly 5 levels tagged Tutorial, Practice, Twist, Debug, Boss, in that order. The briefs are in the header comment and in `docs/botopia-islands.json["<ID>"]`.
  - An island with fewer than 5 levels stays "Coming soon" everywhere.
  - Level number = `(ID-1)*5 + idx`.
  - Check your island with `npm run verify:botopia -- <ID>`, then run the full verifier.
  - Grade 7-12 code levels need `py2Tags` so that they train a skill. Other kinds are mapped through the island's strands.

Example, `src/lib/botopia/islands/i21.ts`:
```ts
// Island 21 "Hello Meadow" (G1, island 1 of 8: Little Bots 1: Steps in Order).
// Topic: A program is steps in order: meet the Forward block
// ...(5 level briefs)...
import type { LevelDef } from "../levels.ts";

export const ISLAND_21: LevelDef[] = [
  { kind: "code", tag: "Tutorial", title: "Two Steps Home", mission: "…", learn: "…",
    heights: ["....", "1111", "...."], objects: ["....", "E..F", "...."],
    palette: ["F"], par: 2, solution: "…", hints: ["…", "…", "…"], ai: { /* AI card */ } },
  // Practice, Twist, Debug, Boss …
];
```

- **Progression (how islands open; `progress.ts`, wrapped by `save.ts`):**
  - **Play order** is GRADES flattened.
  - **An island opens when** any of these is true:
    - demo mode is on;
    - any of its levels is done;
    - it is the entry island (the first ready island at or after the start grade);
    - the boss of the previous ready island in play order is beaten;
    - it is a Side Trail: before the child's furthest progress, or below the start grade.
  - **Grade limit:** `save.maxGrade` stops new islands opening above that grade.
  - **Start grade:** `save.startGrade` is G4 for a child who already has progress. Otherwise it comes from the profile age (≤6 G1 … 17 G12, 18+ Y1), or G4 if there is no age.

## Predict levels (kind "predict")

A predict level is one member of the `LevelDef` union. Besides `kind: "predict"` it has the usual LevelBase fields (`title`, `tag`, `mission`, `learn`, `hints`, `ai`, optional `question`) and the map (`heights`, `objects` with exactly one Nano and one flag, optional `vars`, `out`, `lineOnly`). Never write the answer itself: the game works it out by running the program (`runProgram` for blocks and typed views, `runPy2` for py2 views and for the reference).

**`view`**, how the program is shown:
- `"blocks"` or `"typed"`: `program` is typed-blocks Python.
- `"py2"`: `program` is py2 code.
- `"text"`: `program` is code to read only. It also needs `lang` (one of pseudocode, sql, asm, c, js, lambda, shell, java) and `reference`, py2 code that computes the same thing.

**`reference`**:
- Required for text views.
- Optional for py2 views. If given, it must print the same as the program. For a py2 table question it is instead the program plus print lines.
- Not allowed on blocks or typed views.

**`ask`**, what the child predicts:
- `end_tile`: where Nano stops.
  - `choices` is optional: 2–4 tiles written `"x,z"` (2–3 for Little Bots), containing the true end tile exactly once.
  - Leave `choices` out and the game picks tiles from Nano's path.
  - Nano must move and must not end where it starts.
- `facing`: which way Nano faces at the end (N, E, S or W). Nano must turn at least once.
- `count`: a number. `metric` is `"moves"` (the default), `"blocks"` (blocks that actually run, counting each loop round), `"gears"` or `"fails"`.
  - The answer must be between 1 and 99.
  - `"moves"` must not end in a fall into water.
  - `"fails"` needs `tests: MapSpec[]`, the extra maps.
- `output`: what the program prints. Only for py2 and text views.
- `choose`: pick from 2–4 `choices` (2–3 for Little Bots), with exactly one right answer.
  - Blocks and typed views use outcome keys: win, fall, noflag, tree, wall, rock, high, dark, nodig, gears, loop.
  - py2 and text views use the printed text, with lines joined by `\n`.
- `table`: a trace table, with `table: { cols: string[], fill: number[] }`.
  - Each printed line is one row, split on spaces.
  - `cols` gives one name per value in a row.
  - `fill` lists the rows (counting from 0) that the child fills in.
- `tap_lines`: find the wrong lines. Only for blocks, typed and py2 views.
  - `bugLines` gives the wrong lines, counting from 1. `fixes` gives the corrected code line for each, in the same order (indentation is kept automatically).
  - The program must fail as written and pass with every fix. Passing means winning every map, or printing what the reference prints.
  - Every listed line must really be a bug.

**`little: true`** (Little Bots) allows only end_tile, facing, or choose on a blocks or typed view.

Example:
```ts
{ kind: "predict", title: "Doubling Trace", tag: "Tutorial",
  mission: "Trace the pseudocode. Fill in the empty rows.", learn: "Trace a loop with a table",
  hints: ["…", "…", "…"], ai: { /* AiCard */ },
  view: "text", lang: "pseudocode",
  program: "x ← 1\nFOR i ← 1 TO 4\n    x ← x * 2\n    OUTPUT i, x\nENDFOR",
  reference: "x = 1\nfor i in range(1, 5):\n    x = x * 2\n    print(i, x)",
  ask: "table", table: { cols: ["i", "x"], fill: [1, 2, 3] },
  heights: ["111"], objects: ["E.F"] }
```

**Stars:**
- 1 star for predicting right.
- +1 for predicting right in 2 tries or fewer.
- +1 for right first time and the AI card answered right.

The level's score is 100 ÷ tries, shown as a percentage.

## Bits levels (kind "bits")

A level is a LevelBase (map, title, tag, mission, learn, hints, ai, optional `little`) plus:
- `kind: "bits"`
- `labels: "dots" | "numbers"`
- `rounds`: 1–6 rounds, played in order
- `par?`: total taps for star 2. Without `par`, star 2 is for no wrong checks.

The saved score is the % of rounds right on the first check. Every round may have `say`, a short instruction.

| Mode | Fields |
|---|---|
| lamps encode | `{mode:"lamps", task:"encode", cards:1-8, target, solution:"0101", starter?, ghost?}` — the left lamp is the biggest card |
| lamps decode | `{mode:"lamps", task:"decode", cards, lit:"10110", solution:22}` |
| pixels | `{mode:"pixels", task:"encode"\|"decode", palette, picture:["010",...], starter?, ghost?}` — `starter` is grid rows |
| rle | `{mode:"rle", task, palette, picture, runs:[[[colour,count],...] per row], starter?}` — runs must be fully squeezed; `starter` is grid rows for decode, run rows for encode |
| letters | `{mode:"letters", task, codeTable:"A1"\|"ascii", word (1-8 chars), codes, starter?}` — `starter` is numbers for encode, letters or "" for decode |
| parity | `{mode:"parity", task:"add"\|"fix", bits, solution}` — add: `solution` has one extra column and maybe one extra row; fix: same size, exactly one flipped bit, which the parity check must point to |
| rgb | `{mode:"rgb", step: 15\|17\|51\|85\|255, target:[r,g,b], starter?, showNumbers?}` — all values must be multiples of `step` |

Shared rules:
- **Palette:** 2–4 of white, black, red, orange, yellow, green, blue, sky, purple, pink, brown. Index 0 is the background.
- **Grids:** at most 12×12.
- **The start must not already win.**
- **Debug:** every round needs a starter with exactly one wrong item. For parity use task `"fix"`. For lamps encode, the solution back to front is also allowed.
- **`par`:** must be at least the fewest taps, and can't be used on a level with an rle encode round.
- **Dot labels:** at most 4 cards, and no letters or rgb rounds.
- **Little Bots** (`little: true`): dot labels, at most 3 lamps (numbers up to 7), pictures at most 6×6, mission of 25 words or fewer, each `say` 15 words or fewer.

Example:
```ts
{ kind:"bits", title:"Wonky Lamps", tag:"Debug", little:true, labels:"dots",
  mission:"One lamp is wrong in each row. Find it and fix it!", learn:"One wrong bit changes the whole number.",
  heights:[...], objects:[...], hints:[...], ai:{...},
  rounds:[ { mode:"lamps", task:"encode", cards:3, target:6, starter:"111", solution:"110", say:"This row should make 6." },
           { mode:"lamps", task:"encode", cards:3, target:5, starter:"100", solution:"101" } ] }
```

Files changed in the fix commit:
- D:/AI/Code/ajarn-wt/bits/src/lib/botopia/bits.ts
- D:/AI/Code/ajarn-wt/bits/src/components/botopia/BitsPanel.tsx
- D:/AI/Code/ajarn-wt/bits/src/components/botopia/HubScreen.tsx
- D:/AI/Code/ajarn-wt/bits/src/components/botopia/LevelScreen.tsx
- D:/AI/Code/ajarn-wt/bits/scripts/fixtures/bits-levels.ts
- D:/AI/Code/ajarn-wt/bits/scripts/verify-botopia.mjs

## Little Bots levels (little: true, Grades 1-3)

Add `little: true` to a level of kind code, sort or train. Other kinds only get the text checks. The verifier (`littleProblems` in `little.ts`) enforces these rules.

- **Every little level**
  - `mission` is at most 120 characters, each hint at most 70, and `learn` at most 90.
  - The AI card has 2 or 3 `options`. Each option is an emoji followed by one or two words, for example `"🔧 Fix it"`.
  - The AI `question` is at most 90 characters, `body` at most 160, and `why` / `whyEach` at most 140.
- **code levels**
  - Use blocks only: no `python` and no `py2`.
  - `palette` may only contain F L R J M rep until if fn.
  - `conds` may only contain rockAhead and atFlag, and must not be empty if `if` is offered.
  - `par`, the solution and the starter are each at most 12 blocks.
  - Repeat counts are 2 to 10, shown as dots.
  - No while other than "repeat until flag", no if/else, no "if not".
  - The only function allowed is `my_move()`, and it takes no inputs.
  - Starter blocks must be in the palette.
  - A `tag: "Debug"` level needs a `starter` that differs from `solution` by exactly ONE block: a wrong, extra, missing or moved block. There is no `bugAt` field; the glow is worked out from the difference.
  - The normal code checks also apply: the solution wins, par is right, and the starter must not already win.
- **sort levels**
  - Every feature is `{min:0,max:1,step:1}` with a picture label such as `"🔴 red"`.
  - At most 3 `baskets`, each with an `emoji`.
  - At most 12 `items`, each with an `emoji` and feature values of 0 or 1.
  - `maxRules` is at most 2.
  - Rules are only `op ">" val 0` (has it) or `op "<" val 1` (doesn't have it).
- **train levels**
  - `axes.x` / `axes.y` and the class labels are picture labels.
  - At most 3 classes, `k` at most 3, at most 8 `test` points, and `maxAdd` at most 6.
  - All points are on whole numbers.

Example:
```ts
{ little: true, kind: "code", title: "Wrong Way!", tag: "Debug", theme: "meadow",
  mission: "Nano turns the wrong way and gets wet. Find the wrong block and fix it!",
  learn: "A bug is one wrong step. Step helps you find it.",
  heights: ["111", "..1", "..1"], objects: ["E..", "...", "..F"],
  palette: ["F", "L", "R"], par: 5,
  starter: "forward()\nforward()\nleft()\nforward()\nforward()",
  solution: "forward()\nforward()\nright()\nforward()\nforward()",
  hints: ["Tap Step to go one block at a time.", "Watch where Nano turns.", "Swap the turn for the other turn."],
  ai: { title: "Bugs are clues", body: "Everyone makes bugs, even grown-up coders.", question: "You found a bug. What now?",
        options: ["🔧 Fix it", "😢 Give up"], answer: 0, why: "Bugs are clues. Find them, fix them, and try again!" } }
```

What the child gets on a little level:
- The mission, hints, failure card, AI card and question are read aloud, in English and slightly slow. Parents can switch this off on `/parent`.
- 🔊 buttons replay the mission, the failure card, the AI card and each hint.
- Picture blocks can be tapped to add or dragged into place, and repeat counts show as dots.
- 👣 Step runs one block at a time.
- On Debug levels, the wrong block glows after one failed run.
- A failed run shows a picture card, the AI question has picture answers, and a win brings confetti.

## Test Lab, counter, parRequired, mustFail, oracle, open check

**Test Lab** (`kind: "testlab"`; besides the usual lab fields `title`, `tag`, `mission`, `learn`, `hints` (3), `ai`, and a small `heights`/`objects` map):
```ts
mode: "kill" | "break",
spec: "plain English",                       // what the function should do
signature: "name(p1, p2) -> type",           // the parameter names become the input fields
domain: { text: "in words", args: [          // one per parameter, in order
  { type: "int"|"str"|"bool"|"list"|"strlist",
    min?, max?,                               // int, and every number in a list
    minLen?, maxLen?,                         // str/list/strlist, default 0..8
    chars?,                                   // str/strlist letters allowed, default a-z
    edges?: number[] } ] },                   // int values worth a test (used by the boundary hint)
reference: "py2 code defining name(...)",   // must not crash anywhere in the domain (kill mode)
maxCases: 1-10,
parCases: number,                            // kill: = solution.length = the fewest tests possible; break: 1
mutants?: [{ code, hint }],                  // kill only: 3-8 full definitions, each a different bug,
                                             //   none equal to the reference anywhere in the domain
claim?: "plain English",                     // break only
violates?: "def violates(<params>, out): return <True when broken>",  // break only; a crash always breaks the claim
solution: [{ args: ["<literal>", ...], want?: "<literal>" }],  // want: kill only; one literal per parameter
starter?: [...same shape]                    // must not already win; at most maxCases rows
```
Literals are typed Python: whole numbers, "text" or 'text', True, False, None, [lists], {dicts}. Answers compare like Python `==`, so the order of dictionary items doesn't matter.

Example (kill mode):
```ts
{ kind: "testlab", title: "Leap Year Lab", tag: "Practice", mission: "Catch every broken leap-year robot.", /* learn, hints, ai, heights, objects */
  mode: "kill", spec: "is_leap(year) gives True for leap years: divisible by 4, except by 100, unless by 400.",
  signature: "is_leap(year) -> bool",
  domain: { text: "a year from 1 to 3000", args: [{ type: "int", min: 1, max: 3000, edges: [1900, 2000, 2024] }] },
  reference: "def is_leap(year):\n    if year % 400 == 0:\n        return True\n    if year % 100 == 0:\n        return False\n    return year % 4 == 0",
  mutants: [
    { code: "def is_leap(year):\n    if year % 100 == 0:\n        return False\n    return year % 4 == 0", hint: "Test a year like 2000." },
    { code: "def is_leap(year):\n    if year % 400 == 0:\n        return True\n    return year % 4 == 0", hint: "Test a year like 1900." },
    { code: "def is_leap(year):\n    if year % 400 == 0:\n        return True\n    if year % 100 == 0:\n        return False\n    return year % 2 == 0", hint: "Test an even year like 2022." } ],
  maxCases: 6, parCases: 3,
  solution: [{ args: ["2000"], want: "True" }, { args: ["1900"], want: "False" }, { args: ["2022"], want: "False" }] }
```
Break mode differs as follows: add `claim` and `violates`, drop `mutants`, leave `want` off every test, and set `parCases: 1`. Example:

`violates: "def violates(xs, out):\n    return out != max(xs)"`, `solution: [{ args: ["[-3, -5]"] }]`

**Code-level extras:**
- **Counter (block levels only):**
  - Add `"count"` to `palette` and set `counterGoal: N` (a whole number, 1 or more).
  - A test map can have its own number: `tests: [{ ..., counterGoal: M }]`.
  - The blocks are `counter += 1` and `counter = 0`.
  - To win, the counter must equal the goal while Nano is on the flag.
- **`parRequired: true`:** the win needs blocks (or py2 lines) ≤ `par`. Needs a `mustFail` program that is longer than `par` and still reaches the flag on every map.
- **`mustFail: [programs]`:** now also checked on block levels (typed-blocks Python text). Every listed program must lose the level under the full win rule.
- **`oracle: { name, data, cost }` (py2 only):**
  - `name(i)` returns `data[i]` and costs `cost` time steps (ticks) per call; a test map can have its own oracle with the same `name`.
  - `name` must be a new lowercase name, not a Python or Nano name.
  - The solution must call it.
  - A `mustFail` program must run out of time.
- **`check: { reach: true, uses: [...] }`:** the level is won by reaching the flag and using the listed features; printed lines are not compared, so leave `out` off.
  - A feature only counts when it really does something: an empty If / Repeat / loop / function body (no
    blocks, or only `pass`) does not count, and neither does a My Move or `def` that is never used.
  - Block features: rep, until, while, if (an If without else), ifelse (an If with blocks on both sides), fn,
    count. Each must also be in the palette.
  - py2 features: for, while, if, elif, else, ifexpr (`a if test else b`), def, return, print, list, dict, set,
    tuple, slice, fstring, recursion, and, or, not, break, continue, class, inherit (a class built on another),
    try, raise, assert, lambda, comprehension, import. The child-facing names are in `BLOCK_FEATURES` /
    `PY2_FEATURES` in `src/lib/botopia/rules.ts`.
  - A missing feature reads: "Nano made it! To finish this level, use a for loop in your program."

### Files changed in the review commit
All in D:/AI/Code/ajarn-wt/extras:
- src/lib/botopia/testlab.ts
- src/lib/botopia/sim.ts
- src/components/botopia/TestLabPanel.tsx
- src/components/botopia/engine.ts
- src/components/botopia/HubScreen.tsx
- src/components/botopia/LevelScreen.tsx
- scripts/botopia-extras-checks.ts
- scripts/verify-botopia.mjs

## Project levels (a py2 code level with `project`)

A small codebase instead of one program (src/lib/botopia/project.ts, ProjectSpec in levels.ts). Use it for
Nano's Town and other "work inside code written by others" levels (G10 and up).

- `project.files`: in load order, each `{ name: "stall.py", code, editable? }`. Later files see every name of
  earlier files (as if they did `from earlier import *`). Locked files are shown with a lock and can't be
  changed. A file whose name starts with `test` is a test file: each top-level `def test_name():` is one test.
- `project.entry`: the locked file that drives Nano. It runs after the modules on every map and must finish
  on the flag and print the map's `out`, exactly like a py2 program. Tests and modules must not move Nano.
- Each test runs on its own with every module and test file loaded (not the entry), on the main map, so the
  map's `vars` are there. It is green when it finishes without an error. Tests may set globals (a `setup()`
  helper with `global`) and may check that an old name is gone with `try / except NameError`.
- The maps only run when every test is green. Messages name the file and line ("stall.py line 3: ...").
- `project.own = { file, min, catch? }`: the child writes at least `min` new tests in the editable test file;
  with `catch` (file name -> buggy code), at least one new test must fail on that buggy code (a regression
  test for a bug report; write the report in the test file's starting comment).
- `solution` and every `mustFail` hold the editable files joined with `joinFiles({ "stall.py": ..., })`; a
  file left out keeps its starting code. No `starter` (the files' code is the start). `par` = lines of the
  editable non-test files.
- The verifier checks: the solution wins, the starting files, empty modules and every mustFail lose,
  deleting the starting tests of an editable test file loses, par, file names, the entry is locked, and
  the usual map checks. Examples: island 104 and 114 bosses, island 137 levels 2-5,
  scripts/fixtures/project-levels.ts.
- Editable files autosave on the device as a draft (`ajarn.botopia.draft.<profile>.L<n>`, demo-suffixed).
