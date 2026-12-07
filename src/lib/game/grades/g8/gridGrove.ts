// Grade 8 · Island 4 · Grid Grove: 2D lists — cells, row and column totals,
// a tic-tac-toe judge, neighbour counting, and one step of Conway's Game of Life.
import type { CodeLevelData } from "../../codeLevels";

const CELL_ANSWER = "def cell(grid, r, c):\n    return grid[r][c]\n\ndef row_total(grid, r):\n    return sum(grid[r])";
const COL_ANSWER =
  "def col_total(grid, c):\n    total = 0\n    for row in grid:\n        total += row[c]\n    return total\n\ndef row_totals(grid):\n    totals = []\n    for row in grid:\n        totals.append(sum(row))\n    return totals";
const WINNER_ANSWER =
  'def winner(board):\n    lines = []\n    for i in range(3):\n        lines.append(board[i])\n        lines.append([board[0][i], board[1][i], board[2][i]])\n    lines.append([board[0][0], board[1][1], board[2][2]])\n    lines.append([board[0][2], board[1][1], board[2][0]])\n    for a, b, c in lines:\n        if a == b == c and a != " ":\n            return a\n    return ""';
const NEIGHBOUR_ANSWER =
  "def count_neighbours(grid, r, c):\n    count = 0\n    for dr in [-1, 0, 1]:\n        for dc in [-1, 0, 1]:\n            nr = r + dr\n            nc = c + dc\n            if (dr != 0 or dc != 0) and 0 <= nr < len(grid) and 0 <= nc < len(grid[0]):\n                count += grid[nr][nc]\n    return count";
const LIFE_STEP =
  "def next_gen(grid):\n    new = []\n    for r in range(len(grid)):\n        row = []\n        for c in range(len(grid[0])):\n            n = count_neighbours(grid, r, c)\n            if n == 3 or (grid[r][c] == 1 and n == 2):\n                row.append(1)\n            else:\n                row.append(0)\n        new.append(row)\n    return new";
const LIFE_ANSWER = NEIGHBOUR_ANSWER + "\n\n" + LIFE_STEP;

const winnerWith = (body: string) => `def winner(board):\n    lines = []\n${body}    for a, b, c in lines:\n        if a == b == c and a != " ":\n            return a\n    return ""\n`;
const neighboursWith = (cond: string) =>
  `def count_neighbours(grid, r, c):\n    count = 0\n    for dr in [-1, 0, 1]:\n        for dc in [-1, 0, 1]:\n            nr = r + dr\n            nc = c + dc\n            if ${cond}:\n                count += grid[nr][nc]\n    return count\n`;
const lifeWith = (rule: string) =>
  `${NEIGHBOUR_ANSWER}\n\ndef next_gen(grid):\n    new = []\n    for r in range(len(grid)):\n        row = []\n        for c in range(len(grid[0])):\n            n = count_neighbours(grid, r, c)\n            if ${rule}:\n                row.append(1)\n            else:\n                row.append(0)\n        new.append(row)\n    return new\n`;

export const GRID_GROVE: CodeLevelData[] = [
  {
    id: "g8-grid-01-cells",
    title: { en: "Market Sales Grid", th: "ตารางยอดขายตลาดนัด" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "A grid is a list of lists", th: "ตารางคือลิสต์ที่มีลิสต์อยู่ข้างใน" },
      points: [
        { en: "Each inner list is one row. grid[0] is the whole first row.", th: "ลิสต์ข้างในแต่ละอันคือหนึ่งแถว grid[0] คือแถวแรกทั้งแถว" },
        { en: "grid[r][c] is the cell in row r, column c. Row first, then column!", th: "grid[r][c] คือช่องในแถว r คอลัมน์ c แถวก่อน แล้วค่อยคอลัมน์!" },
        { en: "Counting starts at 0, just like a normal list.", th: "เริ่มนับจาก 0 เหมือนลิสต์ปกติ" },
      ],
      example: "seats = [[1, 0, 1],\n         [0, 0, 1]]\nprint(seats[1])      # [0, 0, 1]\nprint(seats[0][2])   # 1",
    },
    task: {
      en: "sales is made for you. Each row is a day, each column is a stall (mango, noodles, tea).\nWrite cell(grid, r, c) that returns the number in row r, column c,\nand row_total(grid, r) that returns the total of row r.",
      th: "มี sales ให้แล้ว แต่ละแถวคือหนึ่งวัน แต่ละคอลัมน์คือหนึ่งร้าน (มะม่วง ก๋วยเตี๋ยว ชา)\nเขียน cell(grid, r, c) ที่คืนค่าตัวเลขในแถว r คอลัมน์ c\nและ row_total(grid, r) ที่คืนผลรวมของแถว r",
    },
    setup: "sales = [[12, 5, 8],\n         [7, 10, 3],\n         [9, 4, 11]]",
    starter: "# sales is made for you\ndef cell(grid, r, c):\n    return grid[0][0]\n\ndef row_total(grid, r):\n    return 0\n\nprint(cell(sales, 0, 1))\n",
    tests: [
      { kind: "call", call: "cell(sales, 0, 1)", expect: "5" },
      { kind: "call", call: "row_total(sales, 1)", expect: "20" },
      { kind: "call", call: "cell(sales, 2, 0)", expect: "9", hidden: true },
      { kind: "call", call: "cell([[1, 2, 3, 4]], 0, 3)", expect: "4", hidden: true },
      { kind: "call", call: "row_total(sales, 2)", expect: "24", hidden: true },
      { kind: "call", call: "row_total([[4, 4], [1, 2]], 0)", expect: "8", hidden: true },
    ],
    mustUse: [{ key: "FunctionDef", label: { en: "your own functions", th: "ฟังก์ชันของเราเอง" } }],
    optimalLines: 4,
    reference: CELL_ANSWER + "\n",
    wrongs: [
      "def cell(grid, r, c):\n    return grid[c][r]\n\ndef row_total(grid, r):\n    return sum(grid[r])\n",
      "def cell(grid, r, c):\n    return grid[r][c]\n\ndef row_total(grid, r):\n    return grid[r][0] + grid[r][1] + grid[r][2]\n",
      "def cell(grid, r, c):\n    return grid[r][c]\n\ndef row_total(grid, r):\n    return sum(grid[r - 1])\n",
    ],
    intro: {
      en: "Welcome to Grid Grove! The weekend market keeps its sales in a grid. Let's read it.",
      th: "ยินดีต้อนรับสู่สวนตาราง! ตลาดนัดเสาร์อาทิตย์เก็บยอดขายเป็นตาราง มาอ่านกันเถอะ",
    },
    win: { en: "You can read any cell and any row!", th: "อ่านได้ทุกช่องและทุกแถวแล้ว!" },
    lesson: {
      en: "grid[r] is a whole row and grid[r][c] is one cell. Always row first, then column.",
      th: "grid[r] คือทั้งแถว และ grid[r][c] คือหนึ่งช่อง แถวก่อนเสมอ แล้วค่อยคอลัมน์",
    },
    hints: [
      { en: "Row first: grid[r], then the column inside it: grid[r][c].", th: "แถวก่อน: grid[r] แล้วคอลัมน์ข้างใน: grid[r][c]" },
      { en: "grid[r] is a normal list, so sum(grid[r]) adds the whole row.", th: "grid[r] เป็นลิสต์ธรรมดา sum(grid[r]) จึงบวกทั้งแถวได้" },
      { en: CELL_ANSWER, th: CELL_ANSWER },
    ],
  },
  {
    id: "g8-grid-02-columns",
    title: { en: "Sports Day Scores", th: "คะแนนกีฬาสี" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Columns need a loop", th: "คอลัมน์ต้องใช้ลูป" },
      points: [
        { en: "A row is easy: grid[r]. A column is spread across every row.", th: "แถวหยิบง่าย: grid[r] แต่คอลัมน์กระจายอยู่ในทุกแถว" },
        { en: "for row in grid: visits each row. row[c] is that row's cell in column c.", th: "for row in grid: ไล่ทีละแถว row[c] คือช่องคอลัมน์ c ของแถวนั้น" },
        { en: "Grids are not always square. Rows and columns can have different counts.", th: "ตารางไม่จำเป็นต้องเป็นสี่เหลี่ยมจัตุรัส จำนวนแถวกับคอลัมน์อาจไม่เท่ากัน" },
      ],
      example: "marks = [[3, 1], [4, 2], [5, 9]]\nfor row in marks:\n    print(row[1])   # 1, then 2, then 9",
    },
    task: {
      en: "points is made for you: each row is a colour house, each column is an event.\nWrite col_total(grid, c) that adds up column c,\nand row_totals(grid) that returns a list with the total of each row.",
      th: "มี points ให้แล้ว: แต่ละแถวคือคณะสี แต่ละคอลัมน์คือหนึ่งรายการแข่ง\nเขียน col_total(grid, c) ที่บวกคอลัมน์ c\nและ row_totals(grid) ที่คืนลิสต์ผลรวมของแต่ละแถว",
    },
    setup: "points = [[5, 3, 8, 2],\n          [6, 7, 1, 5],\n          [2, 9, 3, 6]]",
    starter: "# points is made for you\ndef col_total(grid, c):\n    total = 0\n    return total\n\ndef row_totals(grid):\n    return []\n\nprint(col_total(points, 0))\n",
    tests: [
      { kind: "call", call: "col_total(points, 0)", expect: "13" },
      { kind: "call", call: "row_totals(points)", expect: "[18, 19, 20]" },
      { kind: "call", call: "col_total(points, 3)", expect: "13", hidden: true },
      { kind: "call", call: "col_total(points, 1)", expect: "19", hidden: true },
      { kind: "call", call: "col_total([[1], [2], [3]], 0)", expect: "6", hidden: true },
      { kind: "call", call: "row_totals([[1, 1], [2, 2], [10, 0]])", expect: "[2, 4, 10]", hidden: true },
    ],
    mustUse: [{ key: "For", label: { en: "a for loop", th: "ลูป for" } }],
    optimalLines: 10,
    reference: COL_ANSWER + "\n",
    wrongs: [
      "def col_total(grid, c):\n    return sum(grid[c])\n\ndef row_totals(grid):\n    totals = []\n    for row in grid:\n        totals.append(sum(row))\n    return totals\n",
      "def col_total(grid, c):\n    total = 0\n    for r in range(len(grid[0])):\n        total += grid[r][c]\n    return total\n\ndef row_totals(grid):\n    totals = []\n    for row in grid:\n        totals.append(sum(row))\n    return totals\n",
      "def col_total(grid, c):\n    total = 0\n    for row in grid:\n        total += row[c]\n    return total\n\ndef row_totals(grid):\n    totals = []\n    for row in grid:\n        totals.append(row[0])\n    return totals\n",
    ],
    intro: {
      en: "Sports day! Red, blue and yellow houses score in four events. Add up the scores both ways.",
      th: "วันกีฬาสี! สีแดง สีน้ำเงิน และสีเหลือง แข่งกัน 4 รายการ มาบวกคะแนนทั้งแนวนอนและแนวตั้งกัน",
    },
    win: { en: "The scoreboard adds up across and down!", th: "กระดานคะแนนบวกได้ทั้งแนวนอนและแนวตั้งแล้ว!" },
    lesson: {
      en: "Rows are lists you can grab. Columns need a loop: take row[c] from every row.",
      th: "แถวเป็นลิสต์ที่หยิบได้เลย ส่วนคอลัมน์ต้องวนลูป หยิบ row[c] จากทุกแถว",
    },
    hints: [
      { en: "grid[c] is a row, not a column. Loop over the rows and add row[c].", th: "grid[c] คือแถว ไม่ใช่คอลัมน์ ให้วนทุกแถวแล้วบวก row[c]" },
      { en: "For row_totals, start with [] and append sum(row) for each row.", th: "สำหรับ row_totals เริ่มจาก [] แล้ว append sum(row) ทีละแถว" },
      { en: COL_ANSWER, th: COL_ANSWER },
    ],
  },
  {
    id: "g8-grid-03-tictactoe",
    title: { en: "Tic-Tac-Toe Judge", th: "กรรมการโอเอ็กซ์" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Checking lines in a grid", th: "ตรวจเส้นในตาราง" },
      points: [
        { en: "A 3×3 board has 8 lines: 3 rows, 3 columns and 2 diagonals.", th: "กระดาน 3×3 มี 8 เส้น: 3 แถว 3 คอลัมน์ และ 2 เส้นทแยง" },
        { en: "Column i is board[0][i], board[1][i], board[2][i].", th: "คอลัมน์ i คือ board[0][i], board[1][i], board[2][i]" },
        { en: "The diagonals are [0][0], [1][1], [2][2] and [0][2], [1][1], [2][0].", th: "เส้นทแยงคือ [0][0], [1][1], [2][2] และ [0][2], [1][1], [2][0]" },
        { en: 'a == b == c checks three things at once. Three empty " " cells are not a win!', th: 'a == b == c เช็กสามค่าพร้อมกัน ช่องว่าง " " สามช่องไม่ใช่การชนะนะ!' },
      ],
      example: 'b = [["X", "O", " "],\n     ["X", "O", " "],\n     [" ", "O", "X"]]\nprint(b[0][1], b[1][1], b[2][1])   # O O O',
    },
    task: {
      en: 'Write winner(board). board is 3×3 and each cell is "X", "O" or " ".\nReturn "X" or "O" if that player has three in a line (row, column or diagonal). Otherwise return "".',
      th: 'เขียน winner(board) โดย board มีขนาด 3×3 แต่ละช่องเป็น "X", "O" หรือ " "\nคืนค่า "X" หรือ "O" ถ้าผู้เล่นคนนั้นเรียงครบ 3 ในเส้นเดียว (แถว คอลัมน์ หรือทแยง) ถ้าไม่มีให้คืน ""',
    },
    starter: 'def winner(board):\n    for row in board:\n        if row[0] == row[1] == row[2]:\n            return row[0]\n    return ""\n',
    tests: [
      { kind: "call", pre: 'b = [["X", "X", "X"], ["O", "O", " "], [" ", " ", " "]]', call: "winner(b)", expect: "'X'" },
      { kind: "call", pre: 'b = [["O", "X", " "], ["O", "X", " "], ["O", " ", "X"]]', call: "winner(b)", expect: "'O'" },
      { kind: "call", pre: 'b = [["X", "O", "X"], ["X", "O", "O"], ["O", "X", "X"]]', call: "winner(b)", expect: "''" },
      { kind: "call", pre: 'b = [["X", "O", "O"], [" ", "X", " "], ["O", " ", "X"]]', call: "winner(b)", expect: "'X'", hidden: true },
      { kind: "call", pre: 'b = [["X", "X", "O"], [" ", "O", " "], ["O", "X", " "]]', call: "winner(b)", expect: "'O'", hidden: true },
      { kind: "call", pre: 'b = [[" ", " ", " "], [" ", " ", " "], [" ", " ", " "]]', call: "winner(b)", expect: "''", hidden: true },
      { kind: "call", pre: 'b = [["X", " ", "O"], ["X", "O", " "], [" ", " ", " "]]', call: "winner(b)", expect: "''", hidden: true },
    ],
    mustUse: [{ key: "For", label: { en: "a for loop", th: "ลูป for" } }],
    optimalLines: 11,
    reference: WINNER_ANSWER + "\n",
    wrongs: [
      winnerWith(
        "    for i in range(3):\n        lines.append(board[i])\n        lines.append([board[0][i], board[1][i], board[2][i]])\n    lines.append([board[0][0], board[1][1], board[2][2]])\n",
      ),
      'def winner(board):\n    lines = []\n    for i in range(3):\n        lines.append(board[i])\n        lines.append([board[0][i], board[1][i], board[2][i]])\n    lines.append([board[0][0], board[1][1], board[2][2]])\n    lines.append([board[0][2], board[1][1], board[2][0]])\n    for a, b, c in lines:\n        if a == b == c:\n            return a\n    return ""\n',
      winnerWith(
        "    for i in range(3):\n        lines.append(board[i])\n    lines.append([board[0][0], board[1][1], board[2][2]])\n    lines.append([board[0][2], board[1][1], board[2][0]])\n",
      ),
    ],
    intro: {
      en: "The school fair has a giant tic-tac-toe game. Be the judge who never misses a win!",
      th: "งานโรงเรียนมีเกมโอเอ็กซ์ยักษ์ มาเป็นกรรมการที่ไม่พลาดการชนะสักครั้ง!",
    },
    win: { en: "Rows, columns, diagonals: you see every win!", th: "แถว คอลัมน์ เส้นทแยง: มองเห็นการชนะทุกแบบ!" },
    lesson: {
      en: "List every line you must check, then test each one the same way. Don't forget the empty cells!",
      th: "ลิสต์ทุกเส้นที่ต้องตรวจ แล้วเช็กทุกเส้นด้วยวิธีเดียวกัน อย่าลืมช่องว่างด้วย!",
    },
    hints: [
      { en: "Collect all 8 lines in a list first: 3 rows, 3 columns, 2 diagonals.", th: "รวบรวมทั้ง 8 เส้นไว้ในลิสต์ก่อน: 3 แถว 3 คอลัมน์ 2 เส้นทแยง" },
      { en: 'Then loop: for a, b, c in lines, and win if a == b == c and a != " ".', th: 'แล้ววนลูป: for a, b, c in lines และชนะถ้า a == b == c และ a != " "' },
      { en: WINNER_ANSWER, th: WINNER_ANSWER },
    ],
  },
  {
    id: "g8-grid-04-neighbours",
    title: { en: "Firefly Field", th: "ทุ่งหิ่งห้อย" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Looking at the 8 neighbours", th: "มองเพื่อนบ้านทั้ง 8 ช่อง" },
      points: [
        { en: "The neighbours of (r, c) are at r-1, r, r+1 and c-1, c, c+1, but not (r, c) itself.", th: "เพื่อนบ้านของ (r, c) อยู่ที่ r-1, r, r+1 และ c-1, c, c+1 แต่ไม่นับ (r, c) เอง" },
        { en: "Two loops over [-1, 0, 1] give every step: dr for rows, dc for columns.", th: "ลูปซ้อนบน [-1, 0, 1] ให้ทุกทิศ: dr สำหรับแถว dc สำหรับคอลัมน์" },
        { en: "Stay inside the grid: 0 <= nr < len(grid) and 0 <= nc < len(grid[0]).", th: "อยู่ในตารางเท่านั้น: 0 <= nr < len(grid) และ 0 <= nc < len(grid[0])" },
        { en: "Careful: grid[-1] does not crash. It quietly wraps to the last row!", th: "ระวัง: grid[-1] ไม่ error แต่แอบวนไปแถวสุดท้าย!" },
      ],
      example: "for dr in [-1, 0, 1]:\n    for dc in [-1, 0, 1]:\n        print(dr, dc)   # 9 pairs, (0, 0) is the middle",
    },
    task: {
      en: "field is made for you: 1 means a firefly, 0 means none.\nWrite count_neighbours(grid, r, c) that counts the fireflies in the 8 cells around (r, c).\nDon't count the cell itself, and don't step outside the grid.",
      th: "มี field ให้แล้ว: 1 คือมีหิ่งห้อย 0 คือไม่มี\nเขียน count_neighbours(grid, r, c) ที่นับหิ่งห้อยใน 8 ช่องรอบ (r, c)\nไม่นับช่องตัวเอง และห้ามออกนอกตาราง",
    },
    setup: "field = [[0, 1, 0, 0],\n         [1, 1, 0, 1],\n         [0, 0, 1, 0]]",
    starter: "# field is made for you\ndef count_neighbours(grid, r, c):\n    count = 0\n    return count\n\nprint(count_neighbours(field, 1, 1))\n",
    tests: [
      { kind: "call", call: "count_neighbours(field, 1, 1)", expect: "3" },
      { kind: "call", call: "count_neighbours(field, 0, 0)", expect: "3" },
      { kind: "call", call: "count_neighbours(field, 2, 3)", expect: "2", hidden: true },
      { kind: "call", call: "count_neighbours(field, 1, 2)", expect: "4", hidden: true },
      { kind: "call", call: "count_neighbours(field, 0, 3)", expect: "1", hidden: true },
      { kind: "call", call: "count_neighbours([[1]], 0, 0)", expect: "0", hidden: true },
    ],
    mustUse: [{ key: "For", label: { en: "a for loop", th: "ลูป for" } }],
    optimalLines: 9,
    reference: NEIGHBOUR_ANSWER + "\n",
    wrongs: [
      neighboursWith("0 <= nr < len(grid) and 0 <= nc < len(grid[0])"),
      neighboursWith("dr != 0 or dc != 0"),
      neighboursWith("(dr != 0 or dc != 0) and 0 <= nr < len(grid) and 0 <= nc < len(grid)"),
    ],
    intro: {
      en: "At night the rice field glows with fireflies. Count how many are around each spot.",
      th: "ตอนกลางคืนทุ่งนาสว่างไปด้วยหิ่งห้อย มานับกันว่ารอบแต่ละจุดมีกี่ตัว",
    },
    win: { en: "You counted every glow, even at the edges!", th: "นับแสงได้ครบทุกดวง แม้แต่ที่ขอบ!" },
    lesson: {
      en: "Loop dr and dc over -1, 0, 1, skip the middle, and check the edges before you look.",
      th: "วน dr และ dc บน -1, 0, 1 ข้ามช่องกลาง และเช็กขอบก่อนมองเสมอ",
    },
    hints: [
      { en: "Use two loops: for dr in [-1, 0, 1] and for dc in [-1, 0, 1]. nr = r + dr, nc = c + dc.", th: "ใช้ลูปซ้อน: for dr in [-1, 0, 1] และ for dc in [-1, 0, 1] แล้ว nr = r + dr, nc = c + dc" },
      { en: "Only add grid[nr][nc] when it is not the middle (dr, dc not both 0) and nr, nc are inside the grid.", th: "บวก grid[nr][nc] เฉพาะเมื่อไม่ใช่ช่องกลาง (dr, dc ไม่เป็น 0 ทั้งคู่) และ nr, nc อยู่ในตาราง" },
      { en: NEIGHBOUR_ANSWER, th: NEIGHBOUR_ANSWER },
    ],
  },
  {
    id: "g8-grid-05-life",
    title: { en: "Game of Life", th: "เกมแห่งชีวิต" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Conway's Game of Life", th: "เกมแห่งชีวิตของคอนเวย์" },
      points: [
        { en: "Each cell is alive (1) or empty (0). The next grid depends on each cell's 8 neighbours.", th: "แต่ละช่องมีชีวิต (1) หรือว่าง (0) ตารางถัดไปขึ้นกับเพื่อนบ้าน 8 ช่องของแต่ละช่อง" },
        { en: "A live cell with 2 or 3 live neighbours stays alive. Otherwise it dies.", th: "ช่องที่มีชีวิตและมีเพื่อนบ้าน 2 หรือ 3 ตัวจะอยู่รอด ไม่งั้นจะตาย" },
        { en: "An empty cell with exactly 3 live neighbours comes alive.", th: "ช่องว่างที่มีเพื่อนบ้านพอดี 3 ตัวจะเกิดชีวิตใหม่" },
        { en: "Build a NEW grid. If you change the old one while counting, later counts go wrong.", th: "สร้างตารางใหม่ ถ้าแก้ตารางเดิมระหว่างนับ ช่องหลังๆ จะนับผิด" },
      ],
      example: "new = []\nfor r in range(2):\n    row = []\n    for c in range(3):\n        row.append(r + c)\n    new.append(row)\nprint(new)   # [[0, 1, 2], [1, 2, 3]]",
    },
    task: {
      en: "Write next_gen(grid) that returns the next grid of the Game of Life.\nUse your count_neighbours from Firefly Field (paste it in), and don't change the old grid.\nExample: [[0,0,0],[1,1,1],[0,0,0]] → [[0,1,0],[0,1,0],[0,1,0]]",
      th: "เขียน next_gen(grid) ที่คืนตารางรุ่นถัดไปของเกมแห่งชีวิต\nใช้ count_neighbours จากทุ่งหิ่งห้อย (วางโค้ดลงมา) และห้ามแก้ตารางเดิม\nตัวอย่าง: [[0,0,0],[1,1,1],[0,0,0]] → [[0,1,0],[0,1,0],[0,1,0]]",
    },
    starter: "# Paste your count_neighbours from Firefly Field here.\n\ndef next_gen(grid):\n    new = []\n    return new\n\nprint(next_gen([[0, 0, 0], [1, 1, 1], [0, 0, 0]]))\n",
    tests: [
      { kind: "call", pre: "g = [[0, 0, 0], [1, 1, 1], [0, 0, 0]]", call: "next_gen(g)", expect: "[[0, 1, 0], [0, 1, 0], [0, 1, 0]]" },
      { kind: "call", pre: "g = [[1, 1], [1, 1]]", call: "next_gen(g)", expect: "[[1, 1], [1, 1]]" },
      { kind: "call", pre: "g = [[0, 0, 0], [0, 1, 0], [0, 0, 0]]", call: "next_gen(g)", expect: "[[0, 0, 0], [0, 0, 0], [0, 0, 0]]", hidden: true },
      { kind: "call", pre: "g = [[0, 1, 0], [0, 1, 0], [0, 1, 0]]", call: "next_gen(g)", expect: "[[0, 0, 0], [1, 1, 1], [0, 0, 0]]", hidden: true },
      { kind: "call", pre: "g = [[1, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1]]", call: "next_gen(g)", expect: "[[1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 0, 0]]", hidden: true },
      {
        kind: "assert",
        label: { en: "The old grid is not changed", th: "ตารางเดิมไม่ถูกแก้" },
        code: 'g = [[0, 0, 0], [1, 1, 1], [0, 0, 0]]\nnext_gen(g)\nassert g == [[0, 0, 0], [1, 1, 1], [0, 0, 0]], "next_gen changed the old grid"',
      },
    ],
    mustUse: [
      { key: "FunctionDef", label: { en: "functions", th: "ฟังก์ชัน" } },
      { key: "For", label: { en: "for loops", th: "ลูป for" } },
    ],
    optimalLines: 21,
    reference: LIFE_ANSWER + "\n",
    wrongs: [
      `${NEIGHBOUR_ANSWER}\n\ndef next_gen(grid):\n    for r in range(len(grid)):\n        for c in range(len(grid[0])):\n            n = count_neighbours(grid, r, c)\n            if n == 3 or (grid[r][c] == 1 and n == 2):\n                grid[r][c] = 1\n            else:\n                grid[r][c] = 0\n    return grid\n`,
      lifeWith("n == 2 or n == 3"),
      lifeWith("n == 3"),
    ],
    intro: {
      en: "Boss time! Build a tiny world where cells live, die and are born. One step at a time.",
      th: "ด่านบอส! สร้างโลกจิ๋วที่เซลล์มีชีวิต ตาย และเกิดใหม่ ทีละรุ่น",
    },
    win: { en: "Your world is alive! The blinker flips just like in Conway's game.", th: "โลกของเรามีชีวิตแล้ว! ไฟกะพริบพลิกไปมาเหมือนเกมของคอนเวย์เลย" },
    lesson: {
      en: "Count neighbours with a helper function, apply the rules, and always build a new grid so the old one stays true.",
      th: "นับเพื่อนบ้านด้วยฟังก์ชันช่วย ใช้กฎ และสร้างตารางใหม่เสมอ เพื่อให้ตารางเดิมไม่เพี้ยน",
    },
    hints: [
      { en: "Loop over every r and c. Build a new row list, then append it to a new grid.", th: "วนทุก r และ c สร้างลิสต์แถวใหม่ แล้ว append ลงตารางใหม่" },
      { en: "With n = count_neighbours(grid, r, c): the cell is 1 if n == 3, or if it is alive and n == 2.", th: "ให้ n = count_neighbours(grid, r, c): ช่องเป็น 1 ถ้า n == 3 หรือถ้ามีชีวิตอยู่และ n == 2" },
      { en: LIFE_ANSWER, th: LIFE_ANSWER },
    ],
  },
];
