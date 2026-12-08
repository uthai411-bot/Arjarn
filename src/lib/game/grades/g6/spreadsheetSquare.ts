// Grade 6 · Island 6 · Spreadsheet Square (puzzle): class data tables — read cells, filter,
// sort, SUM / AVERAGE / MAX / MIN / COUNTIF formulas, choosing a chart, and spotting data-entry
// mistakes (สสวท. ป.6 การรวบรวม ประมวลผล และนำเสนอข้อมูลด้วยซอฟต์แวร์; CSTA 1B-DA-06 / 2-DA-08).
//
// Each table looks like a real spreadsheet: column letters across the top, row numbers down
// the side, headings in row 1. `py` loads the very same table into a tiny spreadsheet engine
// and evaluates the formula shown to the learner, so every numeric answer is computed.
import type { PuzzleLevelData, PuzzleTable } from "../../puzzleLevels";

/** Python: a tiny spreadsheet — C("B4"), R("B2:B6"), SUM / AVERAGE / MAX / MIN / COUNT / COUNTIF, ev("=…"). */
const SHEET_FNS = `import re

def C(ref):
    return SHEET[int(ref[1:])][ord(ref[0]) - 65]

def R(rng):
    a, b = rng.split(":")
    cols = [chr(c) for c in range(ord(a[0]), ord(b[0]) + 1)]
    return [C(c + str(r)) for r in range(int(a[1:]), int(b[1:]) + 1) for c in cols]

def _nums(v):
    # like a real spreadsheet, functions skip cells that hold text
    return [x for x in v if isinstance(x, (int, float)) and not isinstance(x, bool)]

def SUM(v): return sum(_nums(v))
def AVERAGE(v): return sum(_nums(v)) / len(_nums(v))
def MAX(v): return max(_nums(v))
def MIN(v): return min(_nums(v))
def COUNT(v): return len(_nums(v))

def COUNTIF(v, crit):
    m = re.match(r"(>=|<=|<>|>|<|=)?(.*)$", crit)
    op, val = m.group(1) or "=", m.group(2)
    try:
        val = float(val)
        xs = _nums(v)
    except ValueError:
        val = val.lower()
        xs = [str(x).lower() for x in v]
    tests = {">=": lambda x: x >= val, "<=": lambda x: x <= val, ">": lambda x: x > val,
             "<": lambda x: x < val, "=": lambda x: x == val, "<>": lambda x: x != val}
    return sum(1 for x in xs if tests[op](x))

# ev() only ever runs the fixed formulas written in this file, inside the verifier.
def ev(formula):
    e = formula.lstrip("=")
    e = re.sub(r"([A-Z])(\\d+):([A-Z])(\\d+)", r'R("\\1\\2:\\3\\4")', e)
    e = re.sub(r'(?<![A-Za-z":])([A-Z])(\\d+)(?![\\d:"])', r'C("\\1\\2")', e)
    v = eval(e)
    if isinstance(v, float):
        v = int(v) if v.is_integer() else round(v, 2)
    return v

def ref_of(row, col):
    return chr(65 + col) + str(row)
`;

/** Python: the table as SHEET = {row number: [cells A, B, C, …]}. */
function sheetPy(t: PuzzleTable): string {
  return `SHEET = {${t.rows.map((r) => `${r[0]}: ${JSON.stringify(r.slice(1))}`).join(", ")}}`;
}

/** Python program: load `t`, then run `body`. */
function onSheet(t: PuzzleTable, body: string): string {
  return `${SHEET_FNS}\n${sheetPy(t)}\n${body}`;
}

/** Python program: load `t` and print the value of `formula`. */
function formula(t: PuzzleTable, f: string): string {
  return onSheet(t, `print(ev(${JSON.stringify(f)}))`);
}

const READING: PuzzleTable = {
  columns: ["", "A", "B", "C"],
  rows: [
    [1, "Name", "Reading", "Maths"],
    [2, "Mali", 85, 72],
    [3, "Niran", 64, 90],
    [4, "Ploy", 92, 81],
    [5, "Somchai", 78, 66],
    [6, "Fah", 88, 95],
  ],
};

const SPORTS_DAY: PuzzleTable = {
  columns: ["", "A", "B", "C"],
  rows: [
    [1, "Name", "50 m time (s)", "Team"],
    [2, "Ton", 8.4, "Red"],
    [3, "Pim", 7.9, "Blue"],
    [4, "Beam", 9.1, "Red"],
    [5, "Kla", 8.1, "Green"],
    [6, "Nok", 7.6, "Blue"],
    [7, "Arm", 8.8, "Green"],
  ],
};

const CANTEEN: PuzzleTable = {
  columns: ["", "A", "B", "C", "D"],
  rows: [
    [1, "Day", "Rice", "Noodles", "Drinks"],
    [2, "Mon", 420, 300, 150],
    [3, "Tue", 380, 340, 180],
    [4, "Wed", 450, 280, 210],
    [5, "Thu", 400, 360, 160],
    [6, "Fri", 500, 320, 250],
  ],
};

const BOOK_CLUB: PuzzleTable = {
  columns: ["", "A", "B", "C"],
  rows: [
    [1, "Name", "Score", "Books read"],
    [2, "Mali", 85, 6],
    [3, "Niran", 64, 3],
    [4, "Ploy", 92, 8],
    [5, "Somchai", 78, 5],
    [6, "Fah", 88, 7],
    [7, "Ton", 71, 4],
    [8, "Pim", 95, 9],
    [9, "Kla", 75, 5],
  ],
};

/** The same book club table with one typing mistake (a score out of 100 typed as 780). */
const BOOK_CLUB_TYPO: PuzzleTable = {
  columns: BOOK_CLUB.columns,
  rows: BOOK_CLUB.rows.map((r) => (r[0] === 5 ? [5, "Somchai", 780, 5] : r)),
};

const HOUSES: PuzzleTable = {
  columns: ["", "A", "B", "C", "D"],
  rows: [
    [1, "House", "Run", "Jump", "Throw"],
    [2, "Red", 35, 20, 15],
    [3, "Blue", 30, 25, 25],
    [4, "Green", 40, 15, 20],
    [5, "Yellow", 25, 30, 10],
  ],
};

/** Houses with a typing mistake: the letter O typed instead of a zero in C2. */
const HOUSES_TYPO: PuzzleTable = {
  columns: HOUSES.columns,
  rows: HOUSES.rows.map((r) => (r[0] === 2 ? [2, "Red", 35, "2O", 15] : r)),
};

export const SPREADSHEET_SQUARE: PuzzleLevelData[] = [
  {
    id: "g6-sheets-01-cells",
    title: { en: "Cell Hunt", th: "ล่าหาเซลล์" },
    difficulty: 1,
    learn: {
      title: { en: "Rows, columns and cells", th: "แถว คอลัมน์ และเซลล์" },
      points: [
        { en: "Columns go down and have letters: A, B, C. Rows go across and have numbers: 1, 2, 3.", th: "คอลัมน์เป็นแนวตั้งมีตัวอักษร: A, B, C แถวเป็นแนวนอนมีตัวเลข: 1, 2, 3" },
        { en: "A cell is the box where a column and a row meet.", th: "เซลล์คือช่องที่คอลัมน์กับแถวมาพบกัน" },
        { en: "A cell's name is its letter, then its number: B3 is column B, row 3.", th: "ชื่อเซลล์คือตัวอักษรตามด้วยตัวเลข: B3 คือคอลัมน์ B แถว 3" },
        { en: "Row 1 usually holds the headings that say what each column means.", th: "แถว 1 มักเป็นหัวข้อที่บอกว่าแต่ละคอลัมน์คืออะไร" },
      ],
      example: "Battleship game: 'C5' means column C, row 5.\nSpreadsheets name cells the same way.",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "What is in cell B4?", th: "เซลล์ B4 มีค่าอะไร?" },
        table: READING,
        answer: "92",
        explain: { en: "Go down column B to row 4: Ploy's reading score, 92.", th: "ลงตามคอลัมน์ B ไปถึงแถว 4: คะแนนการอ่านของพลอย 92" },
        py: onSheet(READING, 'print(C("B4"))'),
      },
      {
        kind: "choice",
        prompt: { en: "Which cell holds Niran's Maths score?", th: "เซลล์ไหนเก็บคะแนนคณิตศาสตร์ของนิรันดร์?" },
        table: READING,
        options: ["C3", "B3", "3C", "C2"],
        answer: 0,
        explain: { en: "Maths is column C. Niran is on row 3. Letter first, then number: C3.", th: "คณิตศาสตร์อยู่คอลัมน์ C นิรันดร์อยู่แถว 3 ตัวอักษรก่อนแล้วตามด้วยตัวเลข: C3" },
        hint: { en: "Find the Maths column letter, then Niran's row number.", th: "หาตัวอักษรของคอลัมน์ Maths แล้วหาเลขแถวของนิรันดร์" },
        py: onSheet(
          READING,
          'row = [r for r in SHEET if SHEET[r][0] == "Niran"][0]\ncol = SHEET[1].index("Maths")\nprint(ref_of(row, col))',
        ),
      },
      {
        kind: "input",
        prompt: { en: "Whose name is in cell A5?", th: "เซลล์ A5 เป็นชื่อของใคร?" },
        table: READING,
        answer: "Somchai",
        explain: { en: "Column A holds the names. Row 5 is Somchai.", th: "คอลัมน์ A เก็บชื่อ แถว 5 คือสมชาย" },
        py: onSheet(READING, 'print(C("A5"))'),
      },
      {
        kind: "input",
        prompt: { en: "How many students are in the table?", th: "ในตารางมีนักเรียนกี่คน?" },
        table: READING,
        answer: "5",
        explain: { en: "Row 1 is the headings, not a student. Rows 2 to 6 are 5 students.", th: "แถว 1 เป็นหัวข้อ ไม่ใช่นักเรียน แถว 2 ถึง 6 คือนักเรียน 5 คน" },
        py: onSheet(READING, "print(len(SHEET) - 1)"),
      },
      {
        kind: "choice",
        prompt: { en: "What is a cell?", th: "เซลล์คืออะไร?" },
        options: ["The box where a row and a column meet", "A whole row of data", "The name of the file", "A chart of the data"],
        answer: 0,
        explain: { en: "Every single box in a spreadsheet is a cell, and each one has its own name like B4.", th: "ทุกช่องในสเปรดชีตคือเซลล์ และแต่ละช่องมีชื่อของตัวเอง เช่น B4" },
      },
    ],
    intro: {
      en: "Welcome to Spreadsheet Square! A spreadsheet is a grid that helps us store and count data. Let's find our way around.",
      th: "ยินดีต้อนรับสู่ลานสเปรดชีต! สเปรดชีตคือตารางที่ช่วยเก็บและนับข้อมูล มาเรียนรู้ทางกัน",
    },
    win: { en: "You can find any cell!", th: "หาเซลล์ไหนก็เจอแล้ว!" },
    lesson: {
      en: "A cell is named by its column letter and row number, like B4. Row 1 holds the headings.",
      th: "เซลล์เรียกชื่อด้วยตัวอักษรคอลัมน์และเลขแถว เช่น B4 แถว 1 เป็นหัวข้อ",
    },
  },
  {
    id: "g6-sheets-02-filter-sort",
    title: { en: "Filter and Sort", th: "กรองและเรียงข้อมูล" },
    difficulty: 2,
    learn: {
      title: { en: "Find what you need fast", th: "หาสิ่งที่ต้องการได้เร็ว" },
      points: [
        { en: "Sort puts the rows in order by one column, smallest first or biggest first.", th: "การเรียง (Sort) จัดแถวตามคอลัมน์หนึ่ง จากน้อยไปมากหรือมากไปน้อย" },
        { en: "Filter hides the rows that do not match a rule, like Team = Blue.", th: "การกรอง (Filter) ซ่อนแถวที่ไม่ตรงกับกฎ เช่น ทีม = ฟ้า" },
        { en: "Sorting and filtering never change the data. They only change what you see.", th: "การเรียงและการกรองไม่เปลี่ยนข้อมูล แค่เปลี่ยนสิ่งที่เรามองเห็น" },
      ],
      example: "Sort by price, smallest first:\nwater 7, milk 12, juice 15",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "Sports day! Who ran 50 m the fastest?", th: "วันกีฬา! ใครวิ่ง 50 เมตรได้เร็วที่สุด?" },
        table: SPORTS_DAY,
        options: ["Nok", "Beam", "Pim", "Ton"],
        answer: 0,
        explain: { en: "In a race, the smallest time wins. Nok's 7.6 seconds is the smallest.", th: "ในการวิ่งแข่ง เวลาน้อยที่สุดชนะ 7.6 วินาทีของนกน้อยที่สุด" },
        hint: { en: "Fast means less time.", th: "เร็วแปลว่าใช้เวลาน้อย" },
        py: onSheet(SPORTS_DAY, "rows = [SHEET[r] for r in SHEET if r > 1]\nprint(min(rows, key=lambda x: x[1])[0])"),
      },
      {
        kind: "order",
        prompt: { en: "Sort the runners from fastest to slowest.", th: "เรียงนักวิ่งจากเร็วที่สุดไปช้าที่สุด" },
        table: SPORTS_DAY,
        items: ["Nok", "Pim", "Kla", "Ton", "Arm", "Beam"],
        explain: { en: "Sort column B smallest first: 7.6, 7.9, 8.1, 8.4, 8.8, 9.1.", th: "เรียงคอลัมน์ B จากน้อยไปมาก: 7.6, 7.9, 8.1, 8.4, 8.8, 9.1" },
        py: onSheet(SPORTS_DAY, "rows = [SHEET[r] for r in SHEET if r > 1]\nfor x in sorted(rows, key=lambda x: x[1]):\n    print(x[0])"),
      },
      {
        kind: "input",
        prompt: { en: "Filter: Team = Blue. How many rows are left?", th: "กรอง: ทีม = Blue เหลือกี่แถว?" },
        table: SPORTS_DAY,
        answer: "2",
        explain: { en: "Only Pim and Nok are in Blue team. The other rows are hidden, not deleted.", th: "มีแค่พิมกับนกที่อยู่ทีมฟ้า แถวอื่นถูกซ่อน ไม่ได้ถูกลบ" },
        py: onSheet(SPORTS_DAY, 'print(sum(1 for r in SHEET if r > 1 and SHEET[r][2] == "Blue"))'),
      },
      {
        kind: "choice",
        prompt: { en: "Filter: time less than 8.5. Which runner is hidden?", th: "กรอง: เวลาน้อยกว่า 8.5 นักวิ่งคนไหนถูกซ่อน?" },
        table: SPORTS_DAY,
        options: ["Arm", "Ton", "Kla", "Pim"],
        answer: 0,
        explain: { en: "Arm's 8.8 is not less than 8.5, so his row is hidden. Ton's 8.4 just gets in.", th: "8.8 ของอาร์มไม่น้อยกว่า 8.5 แถวของเขาจึงถูกซ่อน ส่วน 8.4 ของต้นผ่านพอดี" },
        py: onSheet(
          SPORTS_DAY,
          'hidden = [SHEET[r][0] for r in SHEET if r > 1 and not SHEET[r][1] < 8.5]\nprint([n for n in ["Arm", "Ton", "Kla", "Pim"] if n in hidden][0])',
        ),
      },
      {
        kind: "input",
        prompt: { en: "Sort fastest first. Who comes 3rd?", th: "เรียงจากเร็วที่สุดก่อน ใครได้ที่ 3?" },
        table: SPORTS_DAY,
        answer: "Kla",
        explain: { en: "Nok 7.6, Pim 7.9, then Kla 8.1 in third place.", th: "นก 7.6 พิม 7.9 แล้วกล้า 8.1 ได้ที่สาม" },
        py: onSheet(SPORTS_DAY, "rows = sorted([SHEET[r] for r in SHEET if r > 1], key=lambda x: x[1])\nprint(rows[2][0])"),
      },
      {
        kind: "choice",
        prompt: { en: "You sort the table by time. What happens to Ton's time?", th: "เรียงตารางตามเวลา เวลาของต้นจะเป็นอย่างไร?" },
        options: [
          "It stays 8.4. Only the row's place changes",
          "It changes to the next number",
          "It is deleted",
          "It becomes the smallest time",
        ],
        answer: 0,
        explain: {
          en: "Sorting moves whole rows together. Ton and his 8.4 always stay on the same row.",
          th: "การเรียงย้ายทั้งแถวไปด้วยกัน ต้นกับเวลา 8.4 ของเขาอยู่แถวเดียวกันเสมอ",
        },
      },
    ],
    intro: {
      en: "Sports day results are in! Sort and filter the table to find the stars.",
      th: "ผลวันกีฬาออกแล้ว! เรียงและกรองตารางเพื่อหาดาวเด่น",
    },
    win: { en: "You can sort and filter like a data pro!", th: "เรียงและกรองข้อมูลได้อย่างมือโปร!" },
    lesson: {
      en: "Sort changes the order of rows. Filter hides rows that do not match. Neither changes the data.",
      th: "การเรียงเปลี่ยนลำดับแถว การกรองซ่อนแถวที่ไม่ตรงเงื่อนไข ทั้งสองอย่างไม่เปลี่ยนข้อมูล",
    },
  },
  {
    id: "g6-sheets-03-formulas",
    title: { en: "Formula Fair", th: "งานสูตรคำนวณ" },
    difficulty: 3,
    learn: {
      title: { en: "Formulas do the maths for you", th: "สูตรช่วยคำนวณแทนเรา" },
      points: [
        { en: "A formula starts with =. The cell shows the answer, not the formula.", th: "สูตรขึ้นต้นด้วย = เซลล์จะแสดงคำตอบ ไม่ใช่ตัวสูตร" },
        { en: "B2:B6 is a range: every cell from B2 down to B6.", th: "B2:B6 คือช่วงเซลล์: ทุกเซลล์ตั้งแต่ B2 ลงไปถึง B6" },
        { en: "SUM adds, AVERAGE finds the mean, MAX finds the biggest, MIN the smallest.", th: "SUM รวม, AVERAGE หาค่าเฉลี่ย, MAX หาค่ามากสุด, MIN หาค่าน้อยสุด" },
        { en: "If a number changes, the formula updates by itself.", th: "ถ้าตัวเลขเปลี่ยน สูตรจะคำนวณใหม่เอง" },
      ],
      example: "=SUM(A1:A3) with 2, 5, 3 → 10\n=AVERAGE(A1:A3) → 10 ÷ 3 cells",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "The canteen's sales in baht. What does =SUM(B2:B6) show?", th: "ยอดขายโรงอาหาร (บาท) =SUM(B2:B6) แสดงค่าอะไร?" },
        table: CANTEEN,
        answer: "2150",
        explain: { en: "Add all the rice sales: 420 + 380 + 450 + 400 + 500 = 2150 baht.", th: "รวมยอดขายข้าวทั้งหมด: 420 + 380 + 450 + 400 + 500 = 2150 บาท" },
        py: formula(CANTEEN, "=SUM(B2:B6)"),
      },
      {
        kind: "input",
        prompt: { en: "What does =MAX(C2:C6) show?", th: "=MAX(C2:C6) แสดงค่าอะไร?" },
        table: CANTEEN,
        answer: "360",
        explain: { en: "MAX finds the biggest noodle sale: 360 baht on Thursday.", th: "MAX หายอดขายก๋วยเตี๋ยวที่มากที่สุด: 360 บาทในวันพฤหัสบดี" },
        py: formula(CANTEEN, "=MAX(C2:C6)"),
      },
      {
        kind: "input",
        prompt: { en: "What does =AVERAGE(D2:D6) show?", th: "=AVERAGE(D2:D6) แสดงค่าอะไร?" },
        table: CANTEEN,
        answer: "190",
        explain: { en: "Add the drinks: 950. There are 5 days, so 950 ÷ 5 = 190.", th: "รวมยอดเครื่องดื่ม: 950 มี 5 วัน จึงได้ 950 ÷ 5 = 190" },
        hint: { en: "Average = total ÷ how many.", th: "ค่าเฉลี่ย = ผลรวม ÷ จำนวน" },
        py: formula(CANTEEN, "=AVERAGE(D2:D6)"),
      },
      {
        kind: "choice",
        prompt: { en: "Which formula finds the smallest noodle sale?", th: "สูตรไหนหายอดขายก๋วยเตี๋ยวที่น้อยที่สุด?" },
        table: CANTEEN,
        options: ["=MIN(C2:C6)", "=MAX(C2:C6)", "=MIN(B2:B6)", "=SUM(C2:C6)"],
        answer: 0,
        explain: { en: "MIN finds the smallest, and noodles are in column C.", th: "MIN หาค่าน้อยสุด และก๋วยเตี๋ยวอยู่คอลัมน์ C" },
      },
      {
        kind: "input",
        prompt: { en: "A range can go across too. What does =SUM(B4:D4) show?", th: "ช่วงเซลล์ไปแนวนอนก็ได้ =SUM(B4:D4) แสดงค่าอะไร?" },
        table: CANTEEN,
        answer: "940",
        explain: { en: "Row 4 is Wednesday: 450 + 280 + 210 = 940 baht for the whole day.", th: "แถว 4 คือวันพุธ: 450 + 280 + 210 = 940 บาททั้งวัน" },
        py: formula(CANTEEN, "=SUM(B4:D4)"),
      },
      {
        kind: "choice",
        prompt: { en: "What does B2:B6 mean?", th: "B2:B6 หมายถึงอะไร?" },
        options: ["Cells B2, B3, B4, B5 and B6", "Only cells B2 and B6", "B2 divided by B6", "Columns B to the end"],
        answer: 0,
        explain: { en: "The colon means 'from … to'. It includes every cell in between.", th: "เครื่องหมาย : แปลว่า 'ตั้งแต่ … ถึง' รวมทุกเซลล์ที่อยู่ระหว่างนั้น" },
      },
    ],
    intro: {
      en: "The school canteen needs help with its sales! Let formulas do the adding.",
      th: "โรงอาหารของโรงเรียนต้องการความช่วยเหลือเรื่องยอดขาย! ให้สูตรช่วยบวกเลขกันเถอะ",
    },
    win: { en: "Formula fan! The canteen thanks you.", th: "เซียนสูตรคำนวณ! โรงอาหารขอบคุณมาก" },
    lesson: {
      en: "A formula starts with =. SUM, AVERAGE, MAX and MIN work on a range like B2:B6.",
      th: "สูตรขึ้นต้นด้วย = SUM, AVERAGE, MAX และ MIN ใช้กับช่วงเซลล์ เช่น B2:B6",
    },
  },
  {
    id: "g6-sheets-04-countif",
    title: { en: "Count If Corner", th: "มุมนับแบบมีเงื่อนไข" },
    difficulty: 4,
    learn: {
      title: { en: "COUNTIF counts the cells that match", th: "COUNTIF นับเซลล์ที่ตรงเงื่อนไข" },
      points: [
        { en: "=COUNTIF(range, rule) counts how many cells follow the rule.", th: "=COUNTIF(ช่วงเซลล์, เงื่อนไข) นับว่ามีกี่เซลล์ที่ตรงตามเงื่อนไข" },
        { en: "The rule goes in quotes: \">=80\" means 80 or more. \"Red\" means exactly Red.", th: "เงื่อนไขอยู่ในเครื่องหมายคำพูด: \">=80\" คือ 80 ขึ้นไป \"Red\" คือคำว่า Red ตรงตัว" },
        { en: "Pick the chart to match the question: bar to compare, line for change over time, pie for parts of a whole.", th: "เลือกแผนภูมิให้ตรงคำถาม: แท่งเพื่อเปรียบเทียบ เส้นเพื่อดูการเปลี่ยนแปลงตามเวลา วงกลมเพื่อดูส่วนของทั้งหมด" },
        { en: "Check the data: a value that cannot be true is probably a typing mistake.", th: "ตรวจข้อมูล: ค่าที่เป็นไปไม่ได้มักเป็นการพิมพ์ผิด" },
      ],
      example: '=COUNTIF(B2:B5, ">10") with 4, 12, 15, 9 → 2',
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "Book club scores. What does =COUNTIF(B2:B9, \">=80\") show?", th: "คะแนนชมรมหนังสือ =COUNTIF(B2:B9, \">=80\") แสดงค่าอะไร?" },
        table: BOOK_CLUB,
        answer: "4",
        explain: { en: "Mali 85, Ploy 92, Fah 88 and Pim 95 have 80 or more. That is 4.", th: "มะลิ 85, พลอย 92, ฟ้า 88 และพิม 95 ได้ 80 ขึ้นไป รวม 4 คน" },
        py: formula(BOOK_CLUB, '=COUNTIF(B2:B9, ">=80")'),
      },
      {
        kind: "input",
        prompt: { en: "What does =COUNTIF(C2:C9, \">=5\") show?", th: "=COUNTIF(C2:C9, \">=5\") แสดงค่าอะไร?" },
        table: BOOK_CLUB,
        answer: "6",
        explain: { en: "6, 8, 5, 7, 9 and 5 are 5 or more. Only 3 and 4 are not. That is 6.", th: "6, 8, 5, 7, 9 และ 5 ได้ 5 ขึ้นไป มีแค่ 3 กับ 4 ที่ไม่ใช่ รวม 6" },
        hint: { en: ">= includes 5 itself.", th: ">= นับ 5 ด้วย" },
        py: formula(BOOK_CLUB, '=COUNTIF(C2:C9, ">=5")'),
      },
      {
        kind: "input",
        prompt: { en: "What does =AVERAGE(B2:B9) show?", th: "=AVERAGE(B2:B9) แสดงค่าอะไร?" },
        table: BOOK_CLUB,
        answer: "81",
        explain: { en: "The 8 scores add up to 648. 648 ÷ 8 = 81.", th: "คะแนน 8 คนรวมกันได้ 648 แล้ว 648 ÷ 8 = 81" },
        py: formula(BOOK_CLUB, "=AVERAGE(B2:B9)"),
      },
      {
        kind: "choice",
        prompt: { en: "Which formula counts the students who read more than 5 books?", th: "สูตรไหนนับนักเรียนที่อ่านหนังสือมากกว่า 5 เล่ม?" },
        table: BOOK_CLUB,
        options: ['=COUNTIF(C2:C9, ">5")', "=COUNT(C2:C9)", "=SUM(C2:C9)", '=COUNTIF(B2:B9, ">5")'],
        answer: 0,
        explain: {
          en: "Books are in column C, and the rule is \">5\". COUNT counts every number, and SUM adds the books.",
          th: "จำนวนหนังสืออยู่คอลัมน์ C และเงื่อนไขคือ \">5\" ส่วน COUNT นับทุกตัวเลข และ SUM รวมจำนวนหนังสือ",
        },
      },
      {
        kind: "choice",
        prompt: { en: "Scores are out of 100. One cell has a typing mistake. Which cell?", th: "คะแนนเต็ม 100 มีเซลล์หนึ่งพิมพ์ผิด เซลล์ไหน?" },
        table: BOOK_CLUB_TYPO,
        options: ["B5", "C5", "B2", "A5"],
        answer: 0,
        explain: {
          en: "780 cannot be a score out of 100. Someone probably typed an extra 0 for 78. Always check data that looks impossible.",
          th: "780 เป็นคะแนนเต็ม 100 ไม่ได้ อาจมีคนพิมพ์ 0 เกินมาจาก 78 ควรตรวจข้อมูลที่ดูเป็นไปไม่ได้เสมอ",
        },
        py: onSheet(BOOK_CLUB_TYPO, "print([ref_of(r, 1) for r in SHEET if r > 1 and SHEET[r][1] > 100][0])"),
      },
      {
        kind: "choice",
        prompt: { en: "You want to compare how many books each student read. Which chart fits best?", th: "อยากเปรียบเทียบจำนวนหนังสือที่นักเรียนแต่ละคนอ่าน ใช้แผนภูมิแบบไหนดีที่สุด?" },
        options: ["Bar chart", "Line chart", "Pie chart"],
        answer: 0,
        explain: {
          en: "A bar for each student makes it easy to see who read more. Lines show change over time; pies show parts of one whole.",
          th: "แท่งของแต่ละคนทำให้เห็นง่ายว่าใครอ่านมากกว่า แผนภูมิเส้นแสดงการเปลี่ยนแปลงตามเวลา แผนภูมิวงกลมแสดงส่วนของทั้งหมด",
        },
      },
    ],
    intro: {
      en: "The book club wants answers! COUNTIF counts only what matches your rule.",
      th: "ชมรมหนังสืออยากได้คำตอบ! COUNTIF นับเฉพาะสิ่งที่ตรงกับเงื่อนไขของเรา",
    },
    win: { en: "You counted, averaged, and caught a mistake!", th: "นับได้ หาค่าเฉลี่ยได้ แถมจับข้อผิดพลาดได้ด้วย!" },
    lesson: {
      en: "COUNTIF counts cells that match a rule. Choose a chart that fits the question, and always check for typing mistakes.",
      th: "COUNTIF นับเซลล์ที่ตรงเงื่อนไข เลือกแผนภูมิให้เหมาะกับคำถาม และตรวจหาการพิมพ์ผิดเสมอ",
    },
  },
  {
    id: "g6-sheets-05-boss",
    title: { en: "Sports Day Data Boss", th: "บอสข้อมูลวันกีฬาสี" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Put it all together", th: "รวมทุกอย่างเข้าด้วยกัน" },
      points: [
        { en: "A range can be a block: B2:D5 is columns B to D, rows 2 to 5 (12 cells).", th: "ช่วงเซลล์เป็นสี่เหลี่ยมได้: B2:D5 คือคอลัมน์ B ถึง D แถว 2 ถึง 5 (12 เซลล์)" },
        { en: "SUM and AVERAGE skip cells with text. A typo like the letter O for zero gives a wrong answer with no warning.", th: "SUM และ AVERAGE ข้ามเซลล์ที่เป็นข้อความ การพิมพ์ตัว O แทนเลขศูนย์จึงให้คำตอบผิดโดยไม่เตือน" },
        { en: "Line charts are for things that change over time, like height each week.", th: "แผนภูมิเส้นใช้กับสิ่งที่เปลี่ยนไปตามเวลา เช่น ความสูงในแต่ละสัปดาห์" },
      ],
      example: "=AVERAGE(A1:A4) with 10, 20, 25, 30\n→ 85 ÷ 4 = 21.25",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "House points! What does =SUM(B3:D3) show?", th: "คะแนนกีฬาสี! =SUM(B3:D3) แสดงค่าอะไร?" },
        table: HOUSES,
        answer: "80",
        explain: { en: "Row 3 is Blue: 30 + 25 + 25 = 80.", th: "แถว 3 คือสีฟ้า: 30 + 25 + 25 = 80" },
        py: formula(HOUSES, "=SUM(B3:D3)"),
      },
      {
        kind: "choice",
        prompt: { en: "Which house has the most points in total?", th: "สีไหนได้คะแนนรวมมากที่สุด?" },
        table: HOUSES,
        options: ["Blue", "Red", "Green", "Yellow"],
        answer: 0,
        explain: { en: "Red 70, Blue 80, Green 75, Yellow 65. Green wins Run, but Blue wins overall.", th: "แดง 70 ฟ้า 80 เขียว 75 เหลือง 65 สีเขียวชนะวิ่ง แต่สีฟ้าชนะคะแนนรวม" },
        hint: { en: "Add each row across, like =SUM(B2:D2).", th: "รวมแต่ละแถวตามแนวนอน เช่น =SUM(B2:D2)" },
        py: onSheet(HOUSES, 'best = max(range(2, 6), key=lambda r: ev(f"=SUM(B{r}:D{r})"))\nprint(C("A" + str(best)))'),
      },
      {
        kind: "input",
        prompt: { en: "What does =AVERAGE(B2:B5) show?", th: "=AVERAGE(B2:B5) แสดงค่าอะไร?" },
        table: HOUSES,
        answer: "32.5",
        explain: { en: "Run points: 35 + 30 + 40 + 25 = 130. 130 ÷ 4 = 32.5. An average does not have to be a whole number.", th: "คะแนนวิ่ง: 35 + 30 + 40 + 25 = 130 แล้ว 130 ÷ 4 = 32.5 ค่าเฉลี่ยไม่จำเป็นต้องเป็นจำนวนเต็ม" },
        py: formula(HOUSES, "=AVERAGE(B2:B5)"),
      },
      {
        kind: "input",
        prompt: { en: "What does =COUNTIF(B2:D5, \">=25\") show?", th: "=COUNTIF(B2:D5, \">=25\") แสดงค่าอะไร?" },
        table: HOUSES,
        answer: "7",
        explain: {
          en: "Check all 12 cells. 35, 30, 25, 25, 40, 25 and 30 are 25 or more: 7 cells.",
          th: "ตรวจทั้ง 12 เซลล์ 35, 30, 25, 25, 40, 25 และ 30 ได้ 25 ขึ้นไป: 7 เซลล์",
        },
        hint: { en: "The range is a block: 4 rows × 3 columns.", th: "ช่วงเซลล์เป็นสี่เหลี่ยม: 4 แถว × 3 คอลัมน์" },
        py: formula(HOUSES, '=COUNTIF(B2:D5, ">=25")'),
      },
      {
        kind: "choice",
        prompt: {
          en: "Someone typed the letter O instead of zero in C2. What does =SUM(B2:D2) show now?",
          th: "มีคนพิมพ์ตัวอักษร O แทนเลขศูนย์ในเซลล์ C2 ตอนนี้ =SUM(B2:D2) แสดงค่าอะไร?",
        },
        table: HOUSES_TYPO,
        options: ["50", "70", "2O", "0"],
        answer: 0,
        explain: {
          en: "2O is text, not a number, so SUM skips it: 35 + 15 = 50. Red loses 20 points and nothing warns you. Check your data!",
          th: "2O เป็นข้อความ ไม่ใช่ตัวเลข SUM จึงข้ามไป: 35 + 15 = 50 สีแดงเสีย 20 คะแนนโดยไม่มีอะไรเตือน ตรวจข้อมูลให้ดี!",
        },
        py: formula(HOUSES_TYPO, "=SUM(B2:D2)"),
      },
      {
        kind: "choice",
        prompt: { en: "Your class measures a bean plant every week for 6 weeks. Which chart shows how it grew?", th: "ห้องเราวัดต้นถั่วทุกสัปดาห์เป็นเวลา 6 สัปดาห์ แผนภูมิแบบไหนแสดงการเติบโตได้ดี?" },
        options: ["Line chart", "Pie chart"],
        answer: 0,
        explain: {
          en: "Height changing over time is a line chart's job. You can see the line climb week by week.",
          th: "ความสูงที่เปลี่ยนไปตามเวลาเหมาะกับแผนภูมิเส้น จะเห็นเส้นค่อย ๆ สูงขึ้นทีละสัปดาห์",
        },
      },
    ],
    intro: {
      en: "Sports day is over and the house points are in. Use everything you learned to find the winner!",
      th: "วันกีฬาสีจบแล้ว คะแนนแต่ละสีก็มาแล้ว ใช้ทุกอย่างที่เรียนมาเพื่อหาผู้ชนะ!",
    },
    win: { en: "Spreadsheet champion! You found the winner and caught the typo.", th: "แชมป์สเปรดชีต! หาผู้ชนะเจอ แถมจับคำพิมพ์ผิดได้ด้วย" },
    lesson: {
      en: "Formulas are fast, but only as good as the data. Check for typos, and pick the chart that fits the question.",
      th: "สูตรคำนวณเร็ว แต่ถูกต้องได้เท่ากับข้อมูลที่ใส่ ตรวจคำพิมพ์ผิด และเลือกแผนภูมิให้เหมาะกับคำถาม",
    },
  },
];
