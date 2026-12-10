// Island 6 "Reward Maze" (Grade 6): functions, and learning by trial and error (reinforcement learning).
import type { LevelDef } from "../levels.ts";
import type { MapSpec } from "../levels.ts";
import { mazeMap } from "../labs.ts";

/** mazeMap, with any short objects row padded so the Lost Gear sits on its pillar. */
function mazeSpec(rows: string[]): MapSpec {
  const m = mazeMap(rows);
  const w = m.heights[0].length;
  const objects = m.objects.map((r) => (r.length < w ? r.slice(0, -2) + ".".repeat(w - r.length) + r.slice(-2) : r));
  return { heights: m.heights, objects };
}

const MAZE_3 = [
  "S..#..",
  "##.#X.",
  "......",
  ".X###.",
  "...X..",
  "##...F",
];

const MAZE_4 = [
  "S.#...",
  ".c#.#.",
  "...X#.",
  "#.##..",
  "..c..#",
  "#X..F.",
];

export const ISLAND_6: LevelDef[] = [
  {
    kind: "code",
    title: "Name That Skill",
    tag: "Tutorial",
    theme: "maze",
    mission:
      "The maze has a square path with the same side three times. Teach Nano one side as a function, then use it again and again.",
    learn: "A function gives a group of steps a name, so you can use it many times.",
    heights: [
      ".........",
      ".111111..",
      "..11111..",
      "..11111..",
      "..11111..",
      "..111112.",
      ".........",
    ],
    objects: [
      ".........",
      ".PE......",
      "..HHHH...",
      "...HHH...",
      "..FHHH...",
      ".......L.",
      ".........",
    ],
    palette: ["F", "L", "R", "fn"],
    par: 9,
    solution: "def side():\n    forward()\n    forward()\n    forward()\n    forward()\n    right()\n\nside()\nside()\nside()\nforward()",
    hints: [
      "Look at the path. Which group of moves happens again and again?",
      "One side is: Move forward 4 times, then Turn right. Put those 5 blocks in a function called side.",
      "Make side() = forward 4 times + right(). Then call side() 3 times and add one more forward().",
    ],
    ai: {
      title: "Functions: name a skill, use it again",
      body:
        "A function is a skill with a name. You teach it once, then you only need to say its name. Big programs, like the ones inside AI apps, are built from many small named skills.",
      question: "Why is a function useful?",
      options: [
        "It makes Nano walk faster",
        "You write the steps once and reuse them by name",
        "It lets Nano walk through walls",
      ],
      answer: 1,
      why: "A function saves you from writing the same steps again. Fix it once and every call gets better.",
    },
  },
  {
    kind: "code",
    title: "Stairway Skills",
    tag: "Practice",
    theme: "maze",
    mission:
      "Two big staircases lead to the flag. Make a climb() function, then use it inside two Repeat loops.",
    learn: "A function and a loop work great together: the loop calls the function many times.",
    heights: [
      "............",
      ".1222333444.",
      ".12.......5.",
      ".11111111.5.",
      ".11111111.5.",
      ".11111111.6.",
      ".11111111.6.",
      ".11111111.6.",
      ".11111111.7.",
      ".11111111.7.",
      "..........7.",
      "............",
    ],
    objects: [
      "............",
      ".E..........",
      ".PL.........",
      "............",
      "..H.H.H.....",
      "..H...H.f...",
      "..HHH.HHH...",
      "....f.......",
      "..HHH.H.H...",
      "............",
      "..........F.",
      "............",
    ],
    palette: ["F", "L", "R", "J", "rep", "fn"],
    par: 8,
    solution:
      "def climb():\n    jump()\n    forward()\n    forward()\n\nfor i in range(3):\n    climb()\nright()\nfor i in range(3):\n    climb()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "def climb():\n    jump()\n    jump()\n    jump()\n\nfor i in range(3):\n    climb()\nright()\nfor i in range(3):\n    climb()",
    ],
    hints: [
      "Each stair is 3 squares long. How does Nano get up one stair and across it?",
      "One stair is: Jump forward, Move forward, Move forward. Put that in a function called climb.",
      "Repeat climb() 3 times, turn right, then repeat climb() 3 times again.",
    ],
    ai: {
      title: "Small skills make big skills",
      body:
        "Robots learn small skills first, like 'climb one step'. Then they join small skills into big ones, like 'climb the whole stairs'. Engineers build AI programs the same way.",
      question: "You made climb(). What is the best way to climb 3 stairs?",
      options: ["Write all 9 moves again", "Repeat climb() 3 times", "Climb only 1 stair and hope"],
      answer: 1,
      why: "A loop that calls your function is short, clear and easy to change.",
    },
  },
  {
    kind: "reward",
    title: "Nano Learns by Trying",
    tag: "Twist",
    theme: "maze",
    mission:
      "This time nobody tells Nano the way! Set the rewards, press Train, and let Nano learn the path to the flag by itself.",
    learn: "In reinforcement learning, an AI tries things and learns from rewards and penalties.",
    maze: MAZE_3,
    ...mazeSpec(MAZE_3),
    sliders: [
      { id: "flag", label: "Reach the flag", min: 0, max: 20 },
      { id: "step", label: "Each step", min: -5, max: 0 },
      { id: "lava", label: "Fall in lava", min: -20, max: 0 },
    ],
    start: { flag: 10, step: 0, lava: -10, coin: 0 },
    maxSteps: 14,
    maxEpisodes: 30,
    solution: { flag: 10, step: -1, lava: -10, coin: 0, episodes: 20 },
    hints: [
      "Train Nano a few times and watch the heatmap. Does Nano ever find the flag?",
      "If a step costs nothing, Nano doesn't care how long it walks. Make each step cost a little.",
      "Set Each step to -1 (keep flag +10 and lava -10), train +10 tries twice, then press Test run.",
    ],
    ai: {
      title: "Learning from rewards",
      body:
        "Nobody gave Nano a map. Nano tries moves and gets rewards or penalties, and after many tries it remembers which moves pay off. The heatmap shows what Nano learned: bright squares are close to a good reward.",
      question: "Why does a small penalty for each step help Nano?",
      options: [
        "It makes Nano scared of the flag",
        "Nano learns that a shorter path is better",
        "It turns off the lava",
      ],
      answer: 1,
      why: "Every extra step costs a little, so the best plan is the shortest safe way to the flag.",
    },
  },
  {
    kind: "reward",
    title: "The Coin Trap",
    tag: "Debug",
    theme: "maze",
    mission:
      "Nano found a coin that pays every time it steps on it. Now Nano just walks back and forth on the coin! Fix the rewards so Nano finishes the maze.",
    learn: "An AI does what you reward, not what you meant, so reward the real goal.",
    maze: MAZE_4,
    ...mazeSpec(MAZE_4),
    sliders: [
      { id: "flag", label: "Reach the flag", min: 0, max: 20 },
      { id: "step", label: "Each step", min: -5, max: 0 },
      { id: "coin", label: "Step on a coin", min: 0, max: 10 },
    ],
    start: { flag: 10, step: -1, lava: -10, coin: 5 },
    maxSteps: 14,
    maxEpisodes: 50,
    solution: { flag: 10, step: -1, lava: -10, coin: 0, episodes: 30 },
    hints: [
      "Train Nano and press Test run. Where does Nano get stuck?",
      "The coin pays +5 every visit. Walking on and off it earns more than the flag ever gives.",
      "Set the coin reward to 0, keep each step at -1, train +10 tries 3 times, then press Test run.",
    ],
    ai: {
      title: "Reward hacking",
      body:
        "AI does what you reward, not what you meant. We wanted Nano to finish the maze, but we paid it for coins, so it farmed coins forever. Real AI engineers check their rewards very carefully.",
      question: "A cleaning robot gets points for every piece of trash it picks up. What could go wrong?",
      options: [
        "It might drop trash and pick it up again to get more points",
        "It will always clean perfectly",
        "It will refuse to move",
      ],
      answer: 0,
      why: "The robot follows the points, not the idea. Reward a clean room, not each pick-up.",
    },
  },
  {
    kind: "code",
    title: "The Shifting Maze",
    tag: "Boss",
    theme: "maze",
    mission:
      "The maze walls keep moving! Write ONE program that gets Nano out of all 3 mazes. Tip: keep the wall on your right.",
    learn: "A clever rule inside a function can solve mazes it has never seen.",
    heights: [
      ".........",
      ".1111111.",
      ".1111111.",
      ".1111111.",
      ".1111111.",
      ".1111111.",
      ".1111111.",
      ".1111112.",
      ".........",
    ],
    objects: [
      ".........",
      ".E...H.F.",
      ".HHH.H.H.",
      ".H...H.H.",
      ".H.HHH.H.",
      ".H.....H.",
      ".HHHHHHH.",
      ".P....fL.",
      ".........",
    ],
    tests: [
      {
        heights: [
          ".........",
          ".1111111.",
          ".1111111.",
          ".1111111.",
          ".1111111.",
          ".1111111.",
          ".1111111.",
          ".1111112.",
          ".........",
        ],
        objects: [
          ".........",
          ".F.H.....",
          ".H.H.HH..",
          ".H...H...",
          ".HHH.H.H.",
          ".N....H..",
          ".HHHHHH..",
          ".P....HL.",
          ".........",
        ],
      },
      {
        heights: [
          ".........",
          ".1111111.",
          ".1111111.",
          ".1111111.",
          ".1111111.",
          ".1111111.",
          ".1111111.",
          ".1111112.",
          ".........",
        ],
        objects: [
          ".........",
          ".SH......",
          "..H.HHH..",
          "....HFH..",
          ".HH.H.H..",
          "....H....",
          ".HHHHHHH.",
          ".P....fL.",
          ".........",
        ],
      },
    ],
    palette: ["F", "L", "R", "while", "ifelse", "fn"],
    conds: ["pathAhead", "pathLeft", "pathRight", "atFlag"],
    par: 8,
    solution:
      "def follow():\n    if path_right():\n        right()\n        forward()\n    else:\n        if path_ahead():\n            forward()\n        else:\n            left()\n\nwhile not at_flag():\n    follow()",
    hints: [
      "A famous maze trick: keep one hand on the wall and never let go. Try the right hand.",
      "In a function follow(): if there is a path on the right, turn right and move. Else if the path ahead is open, move. Else turn left.",
      "def follow(): if path_right(): right() + forward(), else: if path_ahead(): forward(), else: left(). Then: while not at_flag(): follow().",
    ],
    ai: {
      title: "Explore or use what you know?",
      body:
        "Your wall rule always works, but it can take a long way. A learning AI has a choice: try new paths (explore) or use the best path it knows (exploit). Good AI does a bit of both.",
      question: "Nano knows a path to the flag that takes 20 steps. What should a smart learner do sometimes?",
      options: [
        "Never try anything new",
        "Try a new path, in case there is a shorter one",
        "Stop moving forever",
      ],
      answer: 1,
      why: "Exploring a little can find a better path. Using what you know keeps you safe. Smart AI mixes both.",
    },
  },
];
