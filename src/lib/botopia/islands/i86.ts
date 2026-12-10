// Island 86 "Grid Glen" (G9, island 1 of 12: Python World 3: Structure, Search and Safety).
// Topic: 2D lists (grids): rows, columns and nested loops; images as grids
// Strands: PRG, REP, ALG. Theme: meadow. Full brief: docs/botopia-islands.json ("86").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: grid = [[0,1,0],[1,1,1],[0,1,0]] printed as '#' and '.'. Predict the picture.
//   2. Practice (py2, fill-gap): Fill the blanks to count lit pixels and print grid[r][c] for 3 coordinates; 2 grids of different sizes.
//   3. Twist (py2, write-program): Flip an image with row[::-1] and invert it (1 - pixel); print both.
//   4. Debug (py2, fix-bug): grid[c][r] works on a square image but raises IndexError on a 3x5 one. Fix the swapped indexes.
//   5. Boss (py2, mini-project): Nano sweeps a 4x4 glen row by row reading number() into a 2D list. Print the map and the (row, col) of the highest tile; 2 maps.
import type { LevelDef } from "../levels.ts";
import { grid, trails } from "./trail.ts";

const DRIVE = "while not at_flag():\n    forward()";

/** prints one row of 0 / 1 pixels as a line of '#' (on) and '.' (off) */
const SHOW = 'def show(row):\n    line = ""\n    for p in row:\n        if p == 1:\n            line = line + "#"\n        else:\n            line = line + "."\n    print(line)';

const FLIP = "for row in image:\n    show(row[::-1])";
/** inverts the image itself, pixel by pixel, then shows it (the "change grid[r][c]" objective) */
const INVERT = "for r in range(len(image)):\n    for c in range(len(image[r])):\n        image[r][c] = 1 - image[r][c]\nfor row in image:\n    show(row)";

/** the badge printer: walks every (r, c) and prints the picture; `idx` is how it reads a pixel */
const PRINTER = (rows: string, cols: string, idx: string) =>
  `for r in range(${rows}):\n    line = ""\n    for c in range(${cols}):\n        if ${idx} == 1:\n            line = line + "#"\n        else:\n            line = line + "."\n    print(line)\n${DRIVE}`;

/** the boss sweep: east along row 0, west along row 1, east along row 2, west along row 3 */
const SWEEP = (read: string, fixRow: string) =>
  `glen = []\nfor r in range(4):\n    row = []\n    for c in range(4):\n        forward()\n${read}\n    forward()\n${fixRow}\n    glen.append(row)\n    if r % 2 == 0:\n        right()\n        forward()\n        right()\n    elif r < 3:\n        left()\n        forward()\n        left()`;
const READ = "        row.append(number())";
const UNFLIP = "    if r % 2 == 1:\n        row = row[::-1]";
const BEST = (cmp: string) =>
  `best = (0, 0)\nfor r in range(4):\n    print(glen[r])\n    for c in range(4):\n        if glen[r][c] ${cmp} glen[best[0]][best[1]]:\n            best = (r, c)\nprint(best)`;

export const ISLAND_86: LevelDef[] = [
  {
    kind: "predict",
    title: "Pixel Peek",
    tag: "Tutorial",
    theme: "meadow",
    mission:
      "Welcome to Grid Glen! A grid is a list of lists: each inner list is one row of pixels. This program draws the grid with '#' for 1 and '.' for 0. What picture will it print?",
    learn: "grid[row] is one row, and a loop inside a loop visits every pixel: the outer loop picks a row, the inner loop walks along it.",
    view: "py2",
    program:
      'grid = [[0, 1, 0], [1, 1, 1], [0, 1, 0]]\nfor row in grid:\n    line = ""\n    for pixel in row:\n        if pixel == 1:\n            line = line + "#"\n        else:\n            line = line + "."\n    print(line)',
    ask: "output",
    ...grid(["S..F"], "E"),
    hints: [
      "The outer loop runs once per row, and each row prints one line. How many rows does grid have?",
      "Do the first row [0, 1, 0] by hand: 0 gives '.', 1 gives '#', 0 gives '.'.",
      "Three lines of three characters: the first line is .#. and the middle row is all 1s.",
    ],
    ai: {
      title: "Every photo is a grid",
      body:
        "A digital photo is a grid of tiny squares called pixels. A phone photo of 4000 by 3000 pixels holds 12 million of them (12 megapixels). Each pixel is just numbers, so a computer can read and change any one of them.",
      question: "A picture is 1920 pixels wide and 1080 pixels high. Roughly how many pixels does it have?",
      options: ["About 3,000", "About 2 million", "About 2 billion"],
      answer: 1,
      why: "Width times height: 1920 x 1080 = 2,073,600, so about 2 million pixels. That's the 'Full HD' resolution of many screens.",
    },
  },
  {
    kind: "code",
    title: "Lit Pixel Count",
    tag: "Practice",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["list", "var"],
    mission:
      "The glen's camera sends a grey picture: each pixel is a brightness from 0 (dark) to 9 (bright). Fill in the four blanks ___ so the program counts the lit pixels (brighter than 0), then prints the pixel at each [row, col] in spots. The two maps have pictures of different sizes!",
    learn: "grid[r][c] means: first pick row r, then column c inside it. Nested loops let you check every pixel, whatever the size of the grid.",
    ...trails(
      {
        moves: "E4",
        vars: { grid: [[0, 7, 0, 3], [9, 0, 5, 0], [2, 0, 0, 8]], spots: [[0, 1], [2, 3], [1, 0]] },
        out: ["6", "7", "8", "9"],
      },
      {
        moves: "S5",
        vars: { grid: [[4, 0, 0, 0, 6], [0, 0, 9, 0, 0]], spots: [[1, 2], [0, 4], [1, 0]] },
        out: ["3", "9", "6", "0"],
      },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 12,
    starter:
      "lit = 0\nfor row in grid:\n    for pixel in ___:\n        if pixel > ___:\n            lit = lit + 1\nprint(lit)\nfor spot in spots:\n    r = spot[0]\n    c = spot[1]\n    print(grid[___][___])\n" + DRIVE,
    solution:
      "lit = 0\nfor row in grid:\n    for pixel in row:\n        if pixel > 0:\n            lit = lit + 1\nprint(lit)\nfor spot in spots:\n    r = spot[0]\n    c = spot[1]\n    print(grid[r][c])\n" + DRIVE,
    mustFail: [
      // adds the brightness instead of counting lit pixels
      "lit = 0\nfor row in grid:\n    for pixel in row:\n        lit = lit + pixel\nprint(lit)\nfor spot in spots:\n    r = spot[0]\n    c = spot[1]\n    print(grid[r][c])\n" + DRIVE,
      // counts every pixel, dark ones too
      "print(len(grid) * len(grid[0]))\nfor spot in spots:\n    r = spot[0]\n    c = spot[1]\n    print(grid[r][c])\n" + DRIVE,
      // column first: the classic swap
      "lit = 0\nfor row in grid:\n    for pixel in row:\n        if pixel > 0:\n            lit = lit + 1\nprint(lit)\nfor spot in spots:\n    r = spot[0]\n    c = spot[1]\n    print(grid[c][r])\n" + DRIVE,
    ],
    hints: [
      "The inner loop walks along one row of the picture. Which variable holds that row?",
      "A pixel is lit when it is brighter than 0. For a spot, the row comes first and the column second.",
      "The blanks are: row, 0, r, c. So the lines read  for pixel in row:  if pixel > 0:  print(grid[r][c])",
    ],
    ai: {
      title: "Resolution",
      body:
        "Resolution is how many pixels a picture has across and down. Zooming in on a small picture doesn't add detail: the computer only stretches the pixels it has, so the picture turns blocky or blurry.",
      question: "A TV show 'enhances' a tiny, blurry face until it is sharp. Is that real?",
      options: [
        "Yes, the hidden detail was always in the file",
        "No: the missing detail isn't in the pixels, so a tool can only guess (or invent) it",
        "Yes, if you zoom in enough times",
      ],
      answer: 1,
      why: "A blurry face has only a few pixels. AI upscalers can draw a sharp face, but it is a guess, not the real person, so it must never be used as proof.",
    },
  },
  {
    kind: "code",
    title: "Mirror Meadow",
    tag: "Twist",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["list", "param"],
    mission:
      "image is a grid of 0s and 1s. First show it flipped left-to-right, one row at a time. Then print the line --- . Then invert the image itself: change every pixel with image[r][c] = 1 - image[r][c], so 1 becomes 0 and 0 becomes 1, and show it. show(row) is ready for you; Nano just walks to the flag at the end.",
    learn: "row[::-1] makes a reversed copy and leaves the image alone. image[r][c] = value changes one pixel of the image itself.",
    ...trails(
      {
        moves: "E5",
        vars: { image: [[0, 0, 1, 0, 0], [0, 0, 1, 1, 0], [1, 1, 1, 1, 1], [0, 0, 1, 1, 0], [0, 0, 1, 0, 0]] },
        out: ["..#..", ".##..", "#####", ".##..", "..#..", "---", "##.##", "##..#", ".....", "##..#", "##.##"],
      },
      {
        moves: "S4",
        vars: { image: [[1, 1, 1, 0], [1, 0, 0, 0], [1, 1, 0, 0], [1, 0, 0, 0]] },
        out: [".###", "...#", "..##", "...#", "---", "...#", ".###", "..##", ".###"],
      },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 18,
    starter: `${SHOW}\n\n# 1. show each row of image flipped left-to-right\n# 2. print("---")\n# 3. change every image[r][c] to 1 - image[r][c], then show each row\n${DRIVE}`,
    solution: `${SHOW}\n\n${FLIP}\nprint("---")\n${INVERT}\n${DRIVE}`,
    mustFail: [
      // flips the list of rows: upside down, not a mirror
      `${SHOW}\n\nfor row in image[::-1]:\n    show(row)\nprint("---")\n${INVERT}\n${DRIVE}`,
      // reverse() changes the image itself, so the inverted picture comes out flipped too
      `${SHOW}\n\nfor row in image:\n    row.reverse()\n    show(row)\nprint("---")\n${INVERT}\n${DRIVE}`,
      // changing the loop variable p does not change the image, so the "inverted" picture is the original
      `${SHOW}\n\n${FLIP}\nprint("---")\nfor row in image:\n    for p in row:\n        p = 1 - p\n    show(row)\n${DRIVE}`,
    ],
    hints: [
      "Two parts with print(\"---\") between them. The flip only reads the image; the invert really changes it.",
      "For the flip, show(row[::-1]). To change a pixel you need its row and column numbers, so loop r over range(len(image)) and c over range(len(image[r])). Writing p = 1 - p only changes p, not the image!",
      "for row in image:  show(row[::-1])   then print(\"---\")   then  image[r][c] = 1 - image[r][c]  inside the two range loops, and finally  for row in image:  show(row)",
    ],
    ai: {
      title: "Spotting a mirrored photo",
      body:
        "Flipping or editing a photo is easy, so fact-checkers look for clues: writing that reads backwards, a clock with its numbers the wrong way, or a car driving on the wrong side of the road. A reverse image search can also find the original picture online.",
      question: "In a news photo, every shop sign reads backwards. What is the most likely reason?",
      options: ["The camera was broken", "The picture was flipped left-to-right", "The signs are in a secret code"],
      answer: 1,
      why: "A left-right flip reverses every row of pixels, so text comes out as mirror writing. It's one of the easiest edits to spot.",
    },
  },
  {
    kind: "code",
    title: "Badge Printer",
    tag: "Debug",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["list", "algo"],
    mission:
      "The glen's badge printer prints a picture with '#' and '.'. It worked on the square test picture, but on the wide 3x5 badge it crashes with an IndexError! Find the mix-up between rows and columns and fix it so all three badges print the right way up.",
    learn: "grid[r][c]: row first, then column. A square grid can hide a row and column swap, so always test a grid that is wider than it is tall (and one that is taller).",
    ...trails(
      {
        moves: "E4",
        vars: { grid: [[0, 1, 1, 0], [1, 0, 0, 1], [1, 0, 0, 1], [0, 1, 1, 0]] },
        out: [".##.", "#..#", "#..#", ".##."],
      },
      {
        moves: "E6",
        vars: { grid: [[1, 0, 1, 0, 1], [1, 1, 1, 1, 1], [0, 1, 1, 1, 0]] },
        out: ["#.#.#", "#####", ".###."],
      },
      {
        moves: "S3",
        vars: { grid: [[0, 1, 0], [1, 1, 1], [0, 1, 0], [0, 1, 0], [0, 1, 0]] },
        out: [".#.", "###", ".#.", ".#.", ".#."],
      },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 10,
    starter: PRINTER("len(grid)", "len(grid[0])", "grid[c][r]"),
    solution: PRINTER("len(grid)", "len(grid[0])", "grid[r][c]"),
    mustFail: [
      // "fixing" the crash by swapping the ranges: no crash, but the picture comes out turned on its side
      PRINTER("len(grid[0])", "len(grid)", "grid[c][r]"),
    ],
    hints: [
      "Run it on the wide badge and read the error line. Which index goes past the end?",
      "r counts rows (up to len(grid)) and c counts columns (up to len(grid[0])). Which one should go in the first [ ]?",
      "Change grid[c][r] to grid[r][c]. Swapping the two ranges instead stops the crash but prints the badge on its side.",
    ],
    ai: {
      title: "Size can give an edit away",
      body:
        "When part of a photo is pasted in from another picture, it often has a different resolution: one area looks sharper or blockier than the rest. Experts zoom in and compare the pixels, the noise and the shadows across the whole image.",
      question: "One face in a group photo is much blurrier and more blocky than the faces next to it. What could it mean?",
      options: [
        "Nothing: blurry faces always mean the person moved",
        "It might have been pasted in from a smaller picture, so it's worth checking",
        "It proves the whole photo is fake",
      ],
      answer: 1,
      why: "A mismatch is a clue, not proof: the person may have moved, or the face may come from a lower-resolution picture. Good checkers collect several clues before deciding.",
    },
  },
  {
    kind: "code",
    title: "Glen Mapper",
    tag: "Boss",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["list", "algo", "logic"],
    mission:
      "Boss time! Nano sweeps the 4x4 glen like a lawnmower: east along row 0, west along row 1, east again, west again. The sweep is ready. Store each tile's number() in row, fix the rows Nano read backwards, then print every row of glen and the (row, col) of the highest tile. If two tiles tie, give the first one in reading order (top row first, left to right).",
    learn: "A robot's sensor readings become a 2D map: glen[r][c] is the tile in row r, column c. Readings taken right-to-left must be reversed to fit the map.",
    ...grid(["S3517.", ".2846.", ".9134.", "F5262."], "E", { out: ["[3, 5, 1, 7]", "[2, 8, 4, 6]", "[9, 1, 3, 4]", "[5, 2, 6, 2]", "(2, 0)"] }),
    tests: [grid(["S4729.", ".1958.", ".3642.", "F8193."], "E", { out: ["[4, 7, 2, 9]", "[1, 9, 5, 8]", "[3, 6, 4, 2]", "[8, 1, 9, 3]", "(0, 3)"] })],
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 25,
    starter:
      "glen = []\nfor r in range(4):\n    row = []\n    for c in range(4):\n        forward()\n        # 1. add this tile's number() to row\n    forward()\n    # 2. rows 1 and 3 were read right-to-left\n    glen.append(row)\n    if r % 2 == 0:\n        right()\n        forward()\n        right()\n    elif r < 3:\n        left()\n        forward()\n        left()\n# 3. print each row of glen, then the (row, col) of the highest tile",
    solution: `${SWEEP(READ, UNFLIP)}\n${BEST(">")}`,
    mustFail: [
      // forgets that rows 1 and 3 were read backwards
      `${SWEEP(READ, "    pass")}\n${BEST(">")}`,
      // >= keeps the LAST highest tile, not the first
      `${SWEEP(READ, UNFLIP)}\n${BEST(">=")}`,
    ],
    hints: [
      "After each forward(), number() tells you the tile Nano is standing on: add it to the end of row. Which rows did Nano drive west along?",
      "Use row.append(number()). After the inner loop, if r % 2 == 1 the row is backwards: fix it with row = row[::-1]. Then keep best = (0, 0) and loop over every r and c: if glen[r][c] is bigger than the tile at best, set best = (r, c).",
      "Compare with glen[best[0]][best[1]]. Use > (not >=) so a tie keeps the first tile. Print glen[r] for each row, and print(best) at the end.",
    ],
    ai: {
      title: "Maps from sensors",
      body:
        "Robot vacuums, drones and Mars rovers build grid maps from sensor readings, square by square, just like Nano. Satellite photos are grids too: analysts compare 'before' and 'after' pictures pixel by pixel to see what really changed, which helps them check claims about an event.",
      question: "Someone shares a 'live' storm photo. How could you check it?",
      options: [
        "Trust it if it has lots of likes",
        "Do a reverse image search to see if it was posted years earlier, and look for odd edges or shadows",
        "Check that it has a high resolution",
      ],
      answer: 1,
      why: "Old photos are often re-shared as 'new'. A reverse image search finds earlier copies, and odd edges or shadows can show edits. High resolution alone proves nothing.",
    },
  },
];
