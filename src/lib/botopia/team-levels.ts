// Botopia — Team Island levels (legend in team.ts). Every level is checked by
// scripts/verify-botopia.mjs: the reference programs win, the "must fail" programs don't, the par is
// right, and (except the tutorial) at least one robot can't reach its flag without the other's help.

import type { TeamLevelDef } from "./team.ts";

export const TEAM_LEVELS: TeamLevelDef[] = [
  {
    id: 1,
    name: "Meet Bolt",
    mission: "Bolt is Nano's new robot friend! Give each robot its own program, then press Run. Both robots start at the same time.",
    learn: "Two programs can run at the same time.",
    heights: ["11111", ".....", "11111", "11111"],
    objects: ["E...F", ".....", "e...V", "P.f.."],
    palette: ["F", "L", "R", "rep"],
    par: 4,
    solution: ["for i in range(4):\n    forward()", "for i in range(4):\n    forward()"],
    intro: true,
    tip: "Tap a robot's name to switch which program you are building.",
  },
  {
    id: 2,
    name: "Wait Your Turn",
    mission: "The two paths cross in the middle. If both robots go at once, they bump! Use Wait so one robot goes first.",
    learn: "Wait makes a robot stand still for one step.",
    heights: ["1.1..", "..1..", "11111", "..1..", "..1.."],
    objects: ["P.s..", ".....", "E...F", ".....", "..V.."],
    palette: ["F", "L", "R", "Z", "rep"],
    par: 5,
    solution: ["for i in range(4):\n    forward()", "wait()\nfor i in range(4):\n    forward()"],
    mustFail: [["for i in range(4):\n    forward()", "for i in range(4):\n    forward()"]],
    tip: "Count the steps: when does each robot reach the middle?",
  },
  {
    id: 3,
    name: "Button Gate",
    mission: "A gate blocks Bolt's path. The gate opens while a robot stands on the button. Nano can reach the button!",
    learn: "One robot can help another.",
    heights: ["11111", ".....", "11111", "1...."],
    objects: ["e.D.V", ".....", "E.o.F", "P...."],
    palette: ["F", "L", "R", "Z", "rep"],
    par: 6,
    solution: ["for i in range(4):\n    forward()", "forward()\nwait()\nfor i in range(3):\n    forward()"],
    mustFail: [["for i in range(4):\n    forward()", "for i in range(4):\n    forward()"]],
    tip: "The gate opens one step AFTER Nano steps on the button.",
  },
  {
    id: 4,
    name: "Gear Team",
    mission: "The team needs both gears. Nano grabs one on the way to the button, and Bolt grabs the one past the gate.",
    learn: "Timing: wait for the gate, then go.",
    heights: ["111111", "......", "111111", "1..1.1"],
    objects: ["e.D.GV", "......", ".Go...", "N..P.F"],
    palette: ["F", "L", "R", "Z", "rep"],
    par: 11,
    solution: [
      "forward()\nright()\nfor i in range(5):\n    forward()\nright()\nforward()",
      "forward()\nfor i in range(3):\n    wait()\nfor i in range(4):\n    forward()",
    ],
    mustFail: [
      [
        "forward()\nright()\nfor i in range(5):\n    forward()\nright()\nforward()",
        "for i in range(5):\n    forward()",
      ],
    ],
    tip: "Count Nano's steps to the button. Bolt should reach the gate just after that.",
  },
  {
    id: 5,
    name: "Swap Duty",
    mission: "Each robot has a gate, and each robot can reach a button. First Nano helps Bolt, then Bolt helps Nano!",
    learn: "Teams take turns helping.",
    heights: ["1111111", ".......", "1111111", "1......"],
    objects: ["e.D.o.V", ".......", "Eo..D.F", "P......"],
    palette: ["F", "L", "R", "Z", "rep"],
    par: 7,
    solution: ["for i in range(3):\n    forward()\nwait()\nfor i in range(3):\n    forward()", "for i in range(6):\n    forward()"],
    mustFail: [["for i in range(6):\n    forward()", "for i in range(6):\n    forward()"]],
    tip: "Bolt's button opens Nano's gate. When is Bolt standing on it?",
  },
  {
    id: 6,
    name: "Long Relay",
    mission: "Nano has a long walk to the button. Bolt must wait by the gate until it opens. Repeat makes long programs short!",
    learn: "Repeat works with Wait too.",
    heights: ["11111111", "........", "11111111", "1......1", "11111111"],
    objects: ["e.....DV", "........", "E.......", "P.......", "F...o..."],
    palette: ["F", "L", "R", "Z", "rep"],
    par: 14,
    solution: [
      "for i in range(7):\n    forward()\nright()\nfor i in range(2):\n    forward()\nright()\nfor i in range(7):\n    forward()",
      "for i in range(5):\n    forward()\nfor i in range(9):\n    wait()\nfor i in range(2):\n    forward()",
    ],
    mustFail: [
      [
        "for i in range(7):\n    forward()\nright()\nfor i in range(2):\n    forward()\nright()\nfor i in range(7):\n    forward()",
        "for i in range(7):\n    forward()",
      ],
    ],
    tip: "Count every block Nano does before it stands on the button, turns too!",
  },
  {
    id: 7,
    name: "Hill Team",
    mission: "Nano climbs to the button on the hill. Bolt climbs too, but its gate is far away. Nano must hold the button!",
    learn: "A robot can wait on a button to keep a gate open.",
    heights: ["1122223", ".......", "11233..", "1......"],
    objects: ["e....DV", ".......", "E..oF..", "P......"],
    palette: ["F", "L", "R", "J", "Z", "rep"],
    par: 10,
    solution: ["forward()\njump()\njump()\nwait()\nforward()", "forward()\njump()\nfor i in range(3):\n    forward()\njump()"],
    mustFail: [["forward()\njump()\njump()\nforward()", "forward()\njump()\nfor i in range(3):\n    forward()\njump()"]],
    tip: "Bolt reaches its gate on step 5. Is Nano still on the button then?",
  },
  {
    id: 8,
    name: "Team Finale",
    mission: "The big one! Two gates, two buttons, two gears, and a hill. Plan together who goes first.",
    learn: "Put it all together: Wait, Repeat, Jump and teamwork.",
    heights: ["11111122", "........", "11111111", "1......."],
    objects: ["eG.D.o.V", "........", "Eo...DGF", "P......."],
    palette: ["F", "L", "R", "J", "Z", "rep"],
    par: 8,
    solution: ["forward()\nwait()\nfor i in range(6):\n    forward()", "for i in range(5):\n    forward()\njump()\nforward()"],
    mustFail: [["for i in range(7):\n    forward()", "for i in range(5):\n    forward()\njump()\nforward()"]],
    tip: "Bolt's button is past Bolt's gate. Who has to help first?",
  },
];

export const TEAM_COUNT = TEAM_LEVELS.length;

export function teamLevel(id: number): TeamLevelDef | null {
  return TEAM_LEVELS.find((l) => l.id === id) ?? null;
}
