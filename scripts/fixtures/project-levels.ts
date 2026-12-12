// Sample project level (multi-file codebase). NOT in any island: only scripts/verify-botopia.mjs uses
// it, so the project checks run on real data and on broken copies.
import type { AiCard, BotLevel } from "../../src/lib/botopia/levels.ts";
import { joinFiles } from "../../src/lib/botopia/project.ts";

const AI: AiCard = {
  title: "Code written by many hands",
  body: "Big programs are written by teams. Tests let each person change their part without breaking someone else's.",
  question: "Why keep the old tests when you add a feature?",
  options: ["They show you did not break what already worked", "They make the program shorter"],
  answer: 0,
  why: "Old tests are a safety net: a red one means your change broke something.",
};

const py = (...l: string[]) => l.join("\n");
const STALL = py("def total(orders, stall):", "    s = 0", "    for o in orders:", "        if o[0] == stall:", "            s += o[1]", "    return s");
const ALL = py("def total(orders, stall):", "    s = 0", "    for o in orders:", "        s += o[1]", "    return s");

export const PROJECT_SAMPLES: BotLevel[] = [
  {
    kind: "code",
    title: "Market Report Sample",
    tag: "Practice",
    mission: "Finish total() in stall.py so every test is green, and add one test of your own.",
    learn: "Work inside a codebase: change only your module and keep every test green.",
    hints: ["Read tests.py first.", "Only count the orders of the stall you are asked about.", "Check o[0] == stall before adding o[1]."],
    ai: AI,
    island: 0,
    idx: 0,
    n: 9101,
    python: true,
    py2: true,
    py2Tags: ["list", "module"],
    palette: ["F"],
    par: 6,
    heights: ["1111"],
    objects: ["E..F"],
    vars: { orders: [["figs", 3], ["jam", 5], ["figs", 4]], stalls: ["figs", "jam"] },
    out: ["figs 7", "jam 5"],
    tests: [{ heights: ["111", "111"], objects: ["E..", "..F"], vars: { orders: [["tea", 2], ["tea", 2], ["pie", 9]], stalls: ["pie", "tea"] }, out: ["pie 9", "tea 4"] }],
    project: {
      entry: "main.py",
      files: [
        { name: "stall.py", editable: true, code: py("def total(orders, stall):", "    return 0") },
        {
          name: "tests.py",
          code: py(
            "def test_empty():",
            '    assert total([], "figs") == 0',
            "",
            "def test_one_stall():",
            '    assert total([["figs", 3], ["figs", 4]], "figs") == 7',
          ),
        },
        { name: "test_mine.py", editable: true, code: "# Write a test that checks other stalls are not counted." },
        {
          name: "main.py",
          code: py("for name in stalls:", '    print(name + " " + str(total(orders, name)))', "while not at_flag():", "    if path_ahead():", "        forward()", "    else:", "        right()"),
        },
      ],
      own: { file: "test_mine.py", min: 1, catch: { "stall.py": ALL } },
    },
    solution: joinFiles({ "stall.py": STALL, "test_mine.py": py("def test_other_stall():", '    assert total([["figs", 3], ["jam", 5]], "jam") == 5') }),
    mustFail: [joinFiles({ "stall.py": ALL, "test_mine.py": py("def test_mine():", '    assert total([], "x") == 0') })],
  } as BotLevel,
];
