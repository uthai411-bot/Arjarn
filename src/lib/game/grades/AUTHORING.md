# Authoring Grade 5–12 islands

The CS game world runs from Grade 4 (age 10) to Grade 12 (age 18). Each grade is
**8 islands × 5 levels**; level 5 of every island is a difficulty-5 **boss**.
Grade 4 lives in `../world.ts`; Grades 5–12 live here (`gN.ts` + a `gN/` folder).

## Where things go

- `gN.ts` exports `GN_ISLANDS: Island[]` in play order. Value imports must use explicit
  `.ts` extensions (`import { X } from "./gN/foo.ts"`) and type imports must be
  `import type`, so the Node verifiers can load the file directly.
- One file per island in `gN/` (e.g. `g7/printPier.ts`) exporting its 5 levels.
- Ids: island ids start with `gN-` (e.g. `g7-print`), level ids start with `gN-` too
  (e.g. `g7-print-01-hello`). Level ids are progress keys: never rename a shipped one.

## Island kinds

| kind | Level type | Component | Verifier |
|---|---|---|---|
| `code` | `CodeLevelData` (`../codeLevels.ts`) | `CodeLevel.tsx` | `npm run verify:code -- gN` |
| `puzzle` | `PuzzleLevelData` (`../puzzleLevels.ts`) | `PuzzleLevel.tsx` | `npm run verify:puzzle -- gN` |
| `robot`, `shelf`, `data` | Grade 4 mechanics (see `../world.ts`) | `RobotLevel` / `ShelfLevel` / `DataLevel` | `verify:levels` / `verify:list` / `verify:data` |

A new mechanic (a new `kind`) needs: a level type + pure engine in `src/lib/game/`, a
component in `src/components/game/`, a case in `IslandPlayer.tsx`, the island interface
in the `Island` union in `../world.ts`, and its own exhaustive verifier script + npm script.

## Code levels (Python / SQL / HTML)

- Python runs in Pyodide through `../python/harness.ts` — the browser and the verifier
  use the same harness, so a level that verifies behaves the same for the learner.
- `setup` = starting variables (python) or the `CREATE TABLE` + `INSERT` script (sql).
  Tests can add `pre` (python run before the learner's code, for that test only) to try
  other values. Mark most of those `hidden: true` so hard-coding the visible answer fails.
- SQL `rows` tests can also take `pre` (SQL run after `setup`, e.g. extra INSERTs or an
  UPDATE). Give every SQL level at least one hidden test with changed data so typing the
  answer rows by hand fails.
- Choice options are shown shuffled (fixed per level), so write them in any order — but
  never write options that depend on position ("all of the above").
- Prefer `io` tests (exact printed output) and `call` tests (`call: "add(2, 3)"`,
  `expect: "5"`). Use `assert` for anything richer; `__stdout__` holds the printed output.
- `mustUse` / `mustNotUse` keys are AST node names (`For`, `While`, `If`, `FunctionDef`,
  `Return`, `ClassDef`, `ListComp`, `Dict`, `JoinedStr`, `Recursion`) or `call:name`,
  `method:name`, `import:module`. Use `mustNotUse` to stop shortcuts (e.g. `call:sorted`
  on a "write your own sort" level).
- `reference` must pass; `starter` must fail; give 2–3 `wrongs` = the mistakes a learner
  really makes (off-by-one, hard-coding, wrong operator). Each must fail a test.
- `optimalLines` = reference line count (non-blank, non-comment). 3 stars allows +2.
- The third hint shows the full answer (it costs a star).

## Puzzle levels

- 4–6 rounds: `choice`, `input`, or `order`. Every round has an `explain` (it teaches).
- Give every computable round a `py` program that prints the answer (binary, sizes,
  outputs of code, counts, cipher text…). The verifier runs it. Aim for most rounds.
- For "what does this code print?" rounds, put the code in `code` and the same code in `py`.

## Content rules

- Every learner-facing string is a `Line` `{ en, th }`. English is spoken aloud; keep
  sentences short. Thai should be natural, not word-for-word.
- Each level has a `learn` card: 2–4 points + an example that is NOT the answer.
- Difficulty 1→5 never goes down inside an island; the boss combines the island's ideas.
- Child safety: no personal data prompts, no scary content; examples use everyday Thai
  contexts (markets, schools, festivals, football, food).
- Align with real curricula: สสวท. วิทยาการคำนวณ, CSTA, England KS3/GCSE (G10–11),
  A-level CS (G12). Cite topics, don't copy text.

## Done means

`npx tsc --noEmit -p .` clean, `npx eslint src/components/game src/lib/game scripts`
clean, the grade's verifiers all pass, and a browser spot-check of one level per new
mechanic.
