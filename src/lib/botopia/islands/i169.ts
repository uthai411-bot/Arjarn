// Island 169 "Minimax Moor" (Y4, island 5 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Game search: minimax, alpha-beta pruning and evaluation functions
// Strands: AI, ALG. Theme: meadow. Full brief: docs/botopia-islands.json ("169").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a hand-drawn game tree with leaf scores. Predict the root value.
//   2. Practice (py2, write-program): Tic-tac-toe boards with 5 or fewer empty cells: print the best move (ties by lowest cell index) and its value.
//   3. Twist (py2, write-program): Add pruning; print nodes visited with and without pruning on the same boards.
//   4. Debug (py2, fix-bug): The maximiser and minimiser are swapped at odd depths and the win check misses diagonals. Fix both.
//   5. Boss (py2, mini-project): Write an evaluation function for a 4x4 connect-three variant at depth 3; beat the provided bot on 3 starting positions; Nano marches to the winning square.
//
// Notes on adapting the briefs:
// - Boards are 9-letter (or 16-letter) strings read row by row: "X", "O" or "." for an empty cell. X is always to
//   move, and values are from X's side: +1 win, 0 draw, -1 loss.
// - Debug: the player to move is worked out from the depth, and the bug makes depth 1, 3, 5 ... (O's turns) take
//   the max and the even depths take the min, so maximiser and minimiser are swapped; the lines list has no diagonals.
// - Boss: the output is checked line by line, so the evaluation function is given as an exact rule (every child's
//   correct program plays the same game). The mustFail programs (no evaluation, depth 1, an evaluation that
//   ignores O's lines) really lose to the bot on all three boards.
import type { LevelDef } from "../levels.ts";
import { grid, trail } from "./trail.ts";

// ---------------------------------------------------------------- shared pieces (3x3)
const LINES_ALL = "LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]";
const LINES_NO_DIAG = "LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8)]";
const WINNER =
  'def winner(b):\n    for a, c, d in LINES:\n        if b[a] != "." and b[a] == b[c] == b[d]:\n            return b[a]\n    return "."';
const TERMINAL = '    if w == "X":\n        return 1\n    if w == "O":\n        return -1\n    if "." not in b:\n        return 0';
const ROAD = "while not at_flag():\n    if not path_ahead():\n        if path_left():\n            left()\n        else:\n            right()\n    forward()";

// ---------------------------------------------------------------- level 2: best move
const MINIMAX = (both: "minmax" | "maxmax") =>
  `def minimax(b, turn):\n    w = winner(b)\n${TERMINAL}\n    nxt = "O" if turn == "X" else "X"\n    vals = []\n    for i in range(9):\n        if b[i] == ".":\n            vals.append(minimax(b[:i] + turn + b[i + 1:], nxt))\n` +
  (both === "minmax" ? '    if turn == "X":\n        return max(vals)\n    return min(vals)' : "    return max(vals)");
const ROOT = (cmp: ">" | ">=") =>
  `best = -1\nbest_v = -2\nfor i in range(9):\n    if board[i] == ".":\n        v = minimax(board[:i] + "X" + board[i + 1:], "O")\n        if v ${cmp} best_v:\n            best = i\n            best_v = v\nprint("move", best, "value", best_v)`;
const GREEDY =
  'best = -1\nbest_v = 0\nfor i in range(9):\n    if board[i] == "." and best == -1:\n        best = i\nfor i in range(9):\n    if board[i] == "." and winner(board[:i] + "X" + board[i + 1:]) == "X":\n        best = i\n        best_v = 1\n        break\nprint("move", best, "value", best_v)';
const MARCH3 = "for k in range(3 - best // 3):\n    forward()\nright()\nfor k in range(best % 3):\n    forward()";

// ---------------------------------------------------------------- level 3: alpha-beta
const COUNTED = (name: string, args: string) => `def ${name}(${args}):\n    global nodes\n    nodes += 1\n    w = winner(b)\n${TERMINAL}`;
const PLAIN = `${COUNTED("minimax", "b, turn")}\n    nxt = "O" if turn == "X" else "X"\n    vals = []\n    for i in range(9):\n        if b[i] == ".":\n            vals.append(minimax(b[:i] + turn + b[i + 1:], nxt))\n    if turn == "X":\n        return max(vals)\n    return min(vals)`;
const AB = (window: string) =>
  `${COUNTED("alphabeta", "b, turn, alpha, beta")}\n    nxt = "O" if turn == "X" else "X"\n    for i in range(9):\n        if b[i] == ".":\n            v = alphabeta(b[:i] + turn + b[i + 1:], nxt, ${window})\n            if turn == "X":\n                alpha = max(alpha, v)\n            else:\n                beta = min(beta, v)\n            if alpha >= beta:\n                break\n    if turn == "X":\n        return alpha\n    return beta`;
const COMPARE = (reset: boolean) =>
  `for b in boards:\n    nodes = 0\n    v = minimax(b, "X")\n    plain = nodes\n${reset ? "    nodes = 0\n" : ""}    alphabeta(b, "X", -2, 2)\n    print("value", v, "minimax", plain, "alphabeta", nodes)`;

// ---------------------------------------------------------------- level 4: the ranger's buggy search
const DEPTH_MM = (maxAt: "0" | "1") =>
  `def minimax(b, depth):\n    w = winner(b)\n${TERMINAL}\n    mark = "X" if depth % 2 == 0 else "O"\n    vals = []\n    for i in range(9):\n        if b[i] == ".":\n            vals.append(minimax(b[:i] + mark + b[i + 1:], depth + 1))\n    if depth % 2 == ${maxAt}:\n        return max(vals)\n    return min(vals)`;
const DEPTH_ROOT =
  'for board in boards:\n    best = -1\n    best_v = -2\n    for i in range(9):\n        if board[i] == ".":\n            v = minimax(board[:i] + "X" + board[i + 1:], 1)\n            if v > best_v:\n                best = i\n                best_v = v\n    print("move", best, "value", best_v)';
const RANGER = (diag: boolean, maxAt: "0" | "1") => [diag ? LINES_ALL : LINES_NO_DIAG, WINNER, DEPTH_MM(maxAt), DEPTH_ROOT, ROAD].join("\n");

// ---------------------------------------------------------------- level 5: 4x4 connect three
const LINES16 =
  "LINES = []\nfor r in range(4):\n    for c in range(4):\n        for dr, dc in [(0, 1), (1, 0), (1, 1), (1, -1)]:\n            if 0 <= r + 2 * dr < 4 and 0 <= c + 2 * dc < 4:\n                LINES.append((4 * r + c, 4 * (r + dr) + c + dc, 4 * (r + 2 * dr) + c + 2 * dc))";
const BOT =
  'PREF = [5, 6, 9, 10, 0, 3, 12, 15, 1, 2, 4, 7, 8, 11, 13, 14]\ndef bot_move(b):\n    for me in ["O", "X"]:\n        for line in LINES:\n            s = b[line[0]] + b[line[1]] + b[line[2]]\n            if s.count(me) == 2 and s.count(".") == 1:\n                return line[s.index(".")]\n    for i in PREF:\n        if b[i] == ".":\n            return i';
const EVAL = (kind: "full" | "xonly" | "zero") =>
  kind === "zero"
    ? "def evaluate(b):\n    return 0"
    : `W = [0, 1, 10]\ndef evaluate(b):\n    score = 0\n    for a, c, d in LINES:\n        s = b[a] + b[c] + b[d]\n        x = s.count("X")\n        o = s.count("O")\n        if o == 0:\n            score += W[x]` +
      (kind === "full" ? "\n        if x == 0:\n            score -= W[o]" : "") +
      "\n    return score";
const SEARCH16 =
  'def search(b, depth, turn):\n    w = winner(b)\n    if w == "X":\n        return 100\n    if w == "O":\n        return -100\n    if "." not in b:\n        return 0\n    if depth == 0:\n        return evaluate(b)\n    nxt = "O" if turn == "X" else "X"\n    vals = []\n    for i in range(16):\n        if b[i] == ".":\n            vals.append(search(b[:i] + turn + b[i + 1:], depth - 1, nxt))\n    if turn == "X":\n        return max(vals)\n    return min(vals)';
const CHOOSE = (rest: number) =>
  `def choose(b):\n    best = -1\n    best_v = -1000\n    for i in range(16):\n        if b[i] == ".":\n            v = search(b[:i] + "X" + b[i + 1:], ${rest}, "O")\n            if v > best_v:\n                best = i\n                best_v = v\n    return best`;
const GAME =
  'b = board\nturn = "X"\nwhile winner(b) == "." and "." in b:\n    if turn == "X":\n        m = choose(b)\n    else:\n        m = bot_move(b)\n    b = b[:m] + turn + b[m + 1:]\n    print(turn, m)\n    turn = "O" if turn == "X" else "X"\nprint("winner", winner(b))\nfor k in range(4 - m // 4):\n    forward()\nright()\nfor k in range(m % 4):\n    forward()';
const DUEL = (evalKind: "full" | "xonly" | "zero", rest = 2) => [LINES16, WINNER, BOT, EVAL(evalKind), SEARCH16, CHOOSE(rest), GAME].join("\n");

/** a 3 x 3 (or 4 x 4) board on the moor, with a start tile below its left column; the flag is on cell `cell` */
function board(size: 3 | 4, cell: number, vars: Record<string, string>, out: string[]) {
  const rows: string[] = [];
  for (let r = 0; r < size; r++) {
    let row = "";
    for (let c = 0; c < size; c++) row += r * size + c === cell ? "F" : ".";
    rows.push(row);
  }
  rows.push("S" + "#".repeat(size - 1));
  return grid(rows, "N", { out, vars });
}

export const ISLAND_169: LevelDef[] = [
  {
    kind: "predict",
    title: "Three Paths on the Moor",
    tag: "Tutorial",
    theme: "meadow",
    mission:
      "Welcome to Minimax Moor! Nano (the maximiser) picks one of 3 paths, then the rival (the minimiser) picks a fork, then Nano picks a leaf. Each leaf holds a score for Nano. Nano wants it high, the rival wants it low, and both play their best. The program scores the tree with minimax. Type exactly what it prints.",
    learn:
      "Minimax works from the leaves up. A max node takes the biggest child value, a min node takes the smallest, and the levels take turns. The root's value is the best score Nano can be sure of, however well the rival plays.",
    view: "py2",
    program:
      'tree = [[[4, 7], [2, 9]], [[6, 1], [8, 3]], [[5, 5], [3, 10]]]\n\ndef minimax(node, is_max):\n    if isinstance(node, int):\n        return node\n    values = [minimax(child, not is_max) for child in node]\n    if is_max:\n        return max(values)\n    return min(values)\n\nfor i in range(len(tree)):\n    print("path", i, minimax(tree[i], False))\nprint("root", minimax(tree, True))',
    ask: "output",
    ...trail({ moves: "E2 N2 E3 S4 E2" }),
    hints: [
      "Start at the bottom. The pairs like [4, 7] are max nodes: Nano picks there, so each pair is worth its bigger number.",
      "Path 0 is [[4, 7], [2, 9]]. The pairs are worth 7 and 9, and the rival picks the smaller one, so path 0 is worth 7.",
      "Path 1: the pairs are worth 6 and 8, so the rival gives 6. Path 2: the pairs are worth 5 and 10, so 5. The root is a max node, so take the biggest of 7, 6 and 5.",
    ],
    ai: {
      title: "Deep Blue and the brute force",
      body:
        "In May 1997, IBM's Deep Blue beat world chess champion Garry Kasparov 3.5 to 2.5 in a six-game match. It used special chess chips to look at about 200 million positions a second. It ran the same idea as this tree: alpha-beta minimax search, plus an evaluation function built with help from chess grandmasters and tuned on thousands of their games.",
      question: "What made Deep Blue strong?",
      options: [
        "It understood chess the way a human grandmaster does",
        "Very fast search through huge minimax trees, plus an evaluation of positions built from expert chess knowledge",
        "It had learned by playing millions of games against itself",
      ],
      answer: 1,
      why: "Deep Blue was search plus hand-written knowledge. Learning a game mainly by playing against itself is a different idea, used by TD-Gammon for backgammon in 1992 and by AlphaZero for chess in 2017.",
    },
  },
  {
    kind: "code",
    title: "Perfect Noughts",
    tag: "Practice",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["recursion", "algo", "string"],
    py2Limits: { ticks: 200000 },
    mission:
      "Nano has found a tic-tac-toe game half played on the moor. board is 9 letters, read row by row (cell 0 is top left, cell 8 bottom right): 'X', 'O' or '.' for empty. It is X's turn. Write minimax(b, turn): +1 if X has won, -1 if O has won, 0 for a full board, otherwise the max (X's turn) or min (O's turn) over every empty cell. Try every empty cell for X and print  move cell value  for the best one (on a tie, the lowest cell). The march at the end takes Nano to that cell.",
    learn:
      "A game is a tree: each board's children are the boards one move later. Minimax is recursion (remember Recursion Ridge?) that assumes both players play perfectly, so a value of 0 means X can always get at least a draw.",
    ...board(3, 8, { board: "OX.XO...." }, ["move 8 value 0"]),
    tests: [board(3, 4, { board: "XO...XO.." }, ["move 4 value 1"]), board(3, 0, { board: ".XOO.XO.X" }, ["move 0 value -1"])],
    palette: ["F", "R"],
    par: 36,
    starter: `${LINES_ALL}\n${WINNER}\n\n# def minimax(b, turn):  the value of board b when it is turn's move ("X" or "O")\n#     won by X: 1, won by O: -1, no empty cell left: 0\n#     else try every empty cell i: b[:i] + turn + b[i + 1:] is the new board, and the other player moves next\n#     X takes the max of those values, O takes the min\n\n# try each empty cell for X, keep the best (only replace it if strictly better)\n# print("move", best, "value", best_v)\n\n${MARCH3}`,
    solution: [LINES_ALL, WINNER, MINIMAX("minmax"), ROOT(">"), MARCH3].join("\n"),
    mustFail: [
      [LINES_ALL, WINNER, GREEDY, MARCH3].join("\n"),
      [LINES_ALL, WINNER, MINIMAX("maxmax"), ROOT(">"), MARCH3].join("\n"),
      [LINES_ALL, WINNER, MINIMAX("minmax"), ROOT(">="), MARCH3].join("\n"),
    ],
    hints: [
      "Strings can't be changed, so build the next board with slices: b[:i] + turn + b[i + 1:] puts turn's mark in cell i.",
      "In minimax, check winner(b) first and return 1, -1, or 0 for a full board (\".\" not in b). Otherwise collect minimax(next board, other player) for every empty cell in a list vals.",
      "End minimax with: if turn == \"X\": return max(vals), else return min(vals). At the top level, call minimax(board[:i] + \"X\" + board[i + 1:], \"O\") for each empty i and keep it only if v > best_v.",
    ],
    ai: {
      title: "A game from 1952",
      body:
        "In 1952 Sandy Douglas wrote OXO, noughts and crosses on Cambridge University's EDSAC computer: one of the first computer games ever. The computer played a perfect game. Tic-tac-toe is small enough to search to the very end, and the answer is known: with perfect play on both sides it is always a draw.",
      question: "Both players play tic-tac-toe perfectly from an empty board. What happens?",
      options: ["X always wins", "O always wins", "It is always a draw"],
      answer: 2,
      why: "Search the whole tree and the empty board's minimax value is 0. A perfect player can never be beaten, but can only beat a player who makes a mistake.",
    },
  },
  {
    kind: "code",
    title: "Prune the Heather",
    tag: "Twist",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["recursion", "algo", "param"],
    py2Limits: { ticks: 400000 },
    mission:
      "Minimax looks at every board, even ones that can't change the answer. Write alphabeta(b, turn, alpha, beta): alpha is the best X is already sure of, beta the best O is sure of. Try cells 0 to 8 in order; after each child, X raises alpha (alpha = max(alpha, v)) and O lowers beta, and stop trying moves as soon as alpha >= beta. Return alpha for X and beta for O. Every call counts 1 node (nodes += 1 at the top, as minimax already does). For each board print  value v minimax n alphabeta m, starting both counts at 0 and calling alphabeta(b, \"X\", -2, 2). Then Nano walks the moor path.",
    learn:
      "Alpha-beta pruning gives the same value as minimax but skips branches that can't change it: once a move is already worse for one player than a choice they have elsewhere, the rest of it can be cut. On these boards it looks at only about a quarter to two thirds of the nodes minimax needs.",
    ...trail({ moves: "E3 S2 W2 S2 E4", out: ["value 0 minimax 258 alphabeta 88", "value 1 minimax 226 alphabeta 110", "value 1 minimax 238 alphabeta 58"], vars: { boards: ["O..XXO...", "XO...XO..", "..X.XOO.."] } }),
    tests: [
      trail({ moves: "N2 E3 N2 W2", out: ["value 1 minimax 234 alphabeta 108", "value 0 minimax 210 alphabeta 63", "value 1 minimax 150 alphabeta 37"], vars: { boards: [".O..XO.X.", "X...O.OX.", "OO...XX.."] } }),
      trail({ moves: "S3 E2 S1 E3 N3", out: ["value 0 minimax 198 alphabeta 93", "value 0 minimax 210 alphabeta 136", "value 1 minimax 174 alphabeta 40"], vars: { boards: ["....OXOX.", ".XO.O...X", "XX.O....O"] } }),
    ],
    palette: ["F", "L", "R"],
    par: 62,
    starter: `${LINES_ALL}\n${WINNER}\nnodes = 0\n${PLAIN}\n\n# def alphabeta(b, turn, alpha, beta):\n#     count the node and check for the end of the game, just like minimax\n#     for each empty cell i (0 to 8): v = alphabeta(next board, other player, alpha, beta)\n#         X: alpha = max(alpha, v)    O: beta = min(beta, v)\n#         if alpha >= beta: break     (the rest can't change the answer)\n#     return alpha for X, beta for O\n\n# for b in boards: count minimax(b, "X"), then count alphabeta(b, "X", -2, 2) from 0 again\n#     print("value", v, "minimax", plain, "alphabeta", nodes)\n\n${ROAD}`,
    solution: [LINES_ALL, WINNER, "nodes = 0", PLAIN, AB("alpha, beta"), COMPARE(true), ROAD].join("\n"),
    mustFail: [
      [LINES_ALL, WINNER, "nodes = 0", PLAIN, AB("-2, 2"), COMPARE(true), ROAD].join("\n"),
      [LINES_ALL, WINNER, "nodes = 0", PLAIN, AB("alpha, beta"), COMPARE(false), ROAD].join("\n"),
    ],
    hints: [
      "alphabeta starts like minimax: global nodes, nodes += 1, then the same three end-of-game checks. Only the loop over the cells changes.",
      "Pass the window down: v = alphabeta(b[:i] + turn + b[i + 1:], nxt, alpha, beta). If you pass -2, 2 every time, nothing is ever pruned. After each v, X does alpha = max(alpha, v) and O does beta = min(beta, v).",
      "After updating: if alpha >= beta: break. After the loop: return alpha if turn is \"X\", else beta. In the main loop set nodes = 0 before EACH search, and save plain = nodes before the second reset.",
    ],
    ai: {
      title: "Twice as deep for free",
      body:
        "Alpha-beta pruning grew out of chess programs in the late 1950s, and Donald Knuth and Ronald Moore analysed it exactly in 1975. With the best moves tried first it looks at roughly the square root of the boards minimax would: in the same time, a program can search about twice as deep. That is why every strong chess engine sorts its moves before searching.",
      question: "Why do chess engines try the most promising moves first?",
      options: [
        "Good moves first make alpha and beta tight early, so many more branches are cut",
        "It changes the final value of the position",
        "The rules of chess require it",
      ],
      answer: 0,
      why: "The value is always the same as minimax. Move order only changes how much is pruned: a strong first move gives a good bound that cuts the weaker moves quickly.",
    },
  },
  {
    kind: "code",
    title: "Topsy-Turvy Ranger",
    tag: "Debug",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["recursion", "logic", "list"],
    py2Limits: { ticks: 200000 },
    mission:
      "A moor ranger wrote a tic-tac-toe helper, but its advice is strange. depth counts the moves made after the board it was given: X moves at even depths and O at odd depths. It has TWO bugs: at some depths the wrong player takes the max, and the win check misses some ways to make three in a row. Fix both so every board prints its best move and value (X to move, ties to the lowest cell), then Nano walks home.",
    learn:
      "When a search gives strange answers, check its two foundations: does each player really pick what is best for THEM (X max, O min), and does the game know every way to win? A bug in either one makes every value above it wrong.",
    ...trail({
      moves: "S2 E3 N4 E2",
      out: ["move 8 value 0", "move 7 value 0", "move 2 value 1"],
      vars: { boards: ["OX.XOOX..", "XOXXO.O..", "OX.O..XOX"] },
    }),
    tests: [
      trail({ moves: "E5 S3 W2", out: ["move 4 value 1", "move 3 value 0", "move 2 value 1"], vars: { boards: [".OXX.O.OX", "..X.OOOXX", "OX.O.XXO."] } }),
      trail({ moves: "N3 E2 S1 E3", out: ["move 2 value 1", "move 3 value 0", "move 4 value 1"], vars: { boards: ["X..O.XXOO", "OXO..X.OX", "X.OO..XOX"] } }),
    ],
    palette: ["F", "L", "R"],
    par: 39,
    starter: RANGER(false, "1"),
    solution: RANGER(true, "0"),
    mustFail: [RANGER(true, "1"), RANGER(false, "0")],
    hints: [
      "Test one bug at a time. Board X.OO..XOX on map 3: X can win in one move by filling cell 4, which completes the diagonal 0-4-8. Does the program see that?",
      "LINES lists 3 rows and 3 columns, but tic-tac-toe has 2 more lines. Also look at the last lines of minimax: depth 1 is O's move. Which player takes the max there?",
      "Add (0, 4, 8) and (2, 4, 6) to LINES. In minimax, X moves when depth % 2 == 0, so that is when it should return max(vals): change the test to depth % 2 == 0.",
    ],
    ai: {
      title: "Counting moves to find bugs",
      body:
        "Chess programmers test their code with 'perft': count every position reachable in exactly n moves and compare with numbers everyone agrees on. From the starting position there are 20 positions after 1 move, 400 after 2 and 8,902 after 3. If your count is different, your move generator has a bug, even before your engine plays a single game.",
      question: "Your perft count after 3 moves from the start is 8,890, not 8,902. What does it tell you?",
      options: [
        "Your evaluation function is too weak",
        "Your program misses (or wrongly adds) some legal moves",
        "Nothing: small differences are normal",
      ],
      answer: 1,
      why: "Perft counts only the rules of the game, not how good the moves are. A wrong count means move generation is broken, just like the missing diagonals here.",
    },
  },
  {
    kind: "code",
    title: "Duel on the Moor",
    tag: "Boss",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["recursion", "algo", "list", "param"],
    py2Limits: { ticks: 6000000, lines: 60 },
    mission:
      "Final duel! On a 4x4 board, three in a row (across, down or diagonal) wins. X (you) moves first against the moor bot, bot_move(b), which wins if it can, blocks if it must, and otherwise takes a centre square, then a corner. Search 3 moves ahead (X, O, X), then score the board with evaluate(b): for each 3-cell line in LINES, only X stones in it gives +1 for one and +10 for two; only O stones gives -1 or -10; mixed or empty lines give 0. Won boards score +100 or -100. X picks the best move, lowest cell on a tie. Beat the bot on all three boards and Nano marches to the winning square.",
    learn:
      "Big games can't be searched to the end, so search stops at a depth limit and an evaluation function guesses how good the board is. A good guess counts threats for BOTH sides. Like the rewards in Reward Maze, the numbers you choose decide what the AI goes for.",
    ...board(4, 4, { board: "X..X.O.....OO..X" }, ["X 14", "O 13", "X 9", "O 6", "X 4", "winner X"]),
    tests: [
      board(4, 9, { board: "...XO......OXO.X" }, ["X 2", "O 1", "X 6", "O 10", "X 9", "winner X"]),
      board(4, 10, { board: "X.OXO......O...X" }, ["X 14", "O 13", "X 6", "O 9", "X 10", "winner X"]),
    ],
    palette: ["F", "R"],
    par: 77,
    starter: `${LINES16}\n${WINNER}\n${BOT}\n\n# def evaluate(b): add up every line in LINES\n#     only X stones: +1 for one, +10 for two    only O stones: -1 for one, -10 for two\n# def search(b, depth, turn): +100 / -100 for a won board, 0 for a full one,\n#     evaluate(b) when depth is 0, else the max (X) or min (O) over every empty cell\n# def choose(b): try each empty cell for X with search(new board, 2, "O"); keep the best (lowest cell on a tie)\n\n${GAME}`,
    solution: DUEL("full"),
    mustFail: [DUEL("zero"), DUEL("full", 0), DUEL("xonly")],
    hints: [
      "Write evaluate first. For each line a, c, d in LINES, make s = b[a] + b[c] + b[d] and count s.count(\"X\") and s.count(\"O\"). A list W = [0, 1, 10] turns a count into points.",
      "search is your tic-tac-toe minimax with a depth: check for a winner (100 / -100) and a full board (0), then if depth == 0: return evaluate(b). Children get depth - 1 and the other player.",
      "choose(b) is the old top-level loop: for each empty i, v = search(b[:i] + \"X\" + b[i + 1:], 2, \"O\"); keep i only if v > best_v, and return best. The game loop and Nano's march are already written.",
    ],
    ai: {
      title: "From Deep Blue to AlphaGo",
      body:
        "Go has far too many positions for a hand-written evaluation. In 2016 DeepMind's AlphaGo beat Lee Sedol 4 to 1. It used neural networks, trained on human games and then by playing itself, to judge positions and suggest moves inside its tree search. Today professional Go and chess players train with AI programs.",
      question: "Top players now study the moves AI programs suggest. Is that good for the game?",
      options: [
        "Yes: people learn new ideas and play stronger",
        "No: everyone copies the machine and the game loses its human style",
        "Both: it depends on how players use it",
      ],
      answer: -1,
      why: "There is no single right answer. Many players say AI showed them moves nobody had tried for centuries; others worry that copying it makes games more alike.",
      whyEach: [
        "Many professionals say AI opened new ideas: Go players now use opening moves that were thought to be bad for hundreds of years.",
        "A real worry: if everyone memorises the same AI lines, games can look alike, and some players say the art feels less personal.",
        "A balanced view: AI can be a coach that teaches new ideas, as long as players still think for themselves in their own games.",
      ],
    },
  },
];
