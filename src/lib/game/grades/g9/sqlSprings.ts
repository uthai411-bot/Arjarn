// Grade 9 · Island 5 · SQL Springs: one-table queries on a school / market database —
// SELECT columns, WHERE with AND / OR, ORDER BY, LIMIT, COUNT / SUM, GROUP BY in the boss
// (สสวท. ม.3 databases; KS3→GCSE SQL). Queries run on sqlite3 with the level's setup script.
import type { CodeLevelData } from "../../codeLevels";
import type { Line } from "../../robotLevels";

const same = (s: string): Line => ({ en: s, th: s });

const STUDENTS = `CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, class TEXT, house TEXT, score INTEGER);
INSERT INTO students VALUES
  (1, 'Mali', '3/1', 'red', 78),
  (2, 'Ton', '3/1', 'blue', 92),
  (3, 'Ploy', '3/2', 'green', 55),
  (4, 'Nok', '3/2', 'red', 88),
  (5, 'Beam', '3/1', 'green', 60),
  (6, 'Fah', '3/2', 'blue', 71),
  (7, 'Korn', '3/1', 'red', 49),
  (8, 'Mint', '3/2', 'blue', 95);`;

const SALES = `CREATE TABLE sales (id INTEGER PRIMARY KEY, stall TEXT, item TEXT, price INTEGER, qty INTEGER);
INSERT INTO sales VALUES
  (1, 'fruit', 'mango', 30, 4),
  (2, 'noodles', 'pad thai', 50, 3),
  (3, 'drinks', 'thai tea', 25, 6),
  (4, 'fruit', 'durian', 120, 1),
  (5, 'drinks', 'coconut', 40, 2),
  (6, 'noodles', 'boat noodles', 45, 4),
  (7, 'fruit', 'rambutan', 35, 2),
  (8, 'sweets', 'khanom krok', 20, 5);`;

const STUDENTS_INFO = "Table students: id, name, class, house, score";
const SALES_INFO = "Table sales: id, stall, item, price, qty";

const ALL_SCORES = [
  ["Mali", 78],
  ["Ton", 92],
  ["Ploy", 55],
  ["Nok", 88],
  ["Beam", 60],
  ["Fah", 71],
  ["Korn", 49],
  ["Mint", 95],
];

const SELECT_REF = "SELECT name, score FROM students;";
const WHERE_REF = "SELECT name FROM students WHERE class = '3/1' AND score >= 60;";
const ORDER_REF = "SELECT name, score FROM students ORDER BY score DESC LIMIT 3;";
const COUNT_REF = "SELECT COUNT(*), SUM(qty) FROM sales WHERE stall = 'fruit' OR stall = 'drinks';";
const GROUP_REF = "SELECT stall, SUM(price * qty) AS takings\nFROM sales\nGROUP BY stall\nORDER BY takings DESC;";

const TAKINGS = [
  ["noodles", 330],
  ["fruit", 310],
  ["drinks", 230],
  ["sweets", 100],
];

export const SQL_SPRINGS: CodeLevelData[] = [
  {
    id: "g9-sql-01-select",
    title: { en: "Pick the Columns", th: "เลือกคอลัมน์" },
    difficulty: 1,
    mode: "sql",
    learn: {
      title: { en: "SELECT asks a table for columns", th: "SELECT ขอคอลัมน์จากตาราง" },
      points: [
        { en: "A database table is like a spreadsheet: rows are records, columns are fields.", th: "ตารางฐานข้อมูลเหมือนสเปรดชีต: แถวคือระเบียน คอลัมน์คือเขตข้อมูล" },
        { en: "SELECT col1, col2 FROM table; gives just those columns, in that order.", th: "SELECT col1, col2 FROM table; ให้เฉพาะคอลัมน์นั้น ตามลำดับที่เขียน" },
        { en: "SELECT * means every column.", th: "SELECT * หมายถึงทุกคอลัมน์" },
      ],
      example: "SELECT house, class FROM students;",
    },
    task: {
      en: `${STUDENTS_INFO}.\nShow every student's name and score (in that order).`,
      th: `ตาราง students: id, name, class, house, score\nแสดงชื่อ (name) และคะแนน (score) ของนักเรียนทุกคน (ตามลำดับนี้)`,
    },
    setup: STUDENTS,
    starter: "SELECT * FROM students;\n",
    tests: [
      { kind: "rows", expect: ALL_SCORES },
      { kind: "rows", expect: ALL_SCORES, hidden: true },
      { kind: "rows", pre: "INSERT INTO students VALUES (101, 'Pim', '3/1', 'blue', 99), (102, 'Arm', '3/2', 'green', 62), (103, 'Kaew', '3/1', 'red', 45); UPDATE students SET score = 64 WHERE id = 2;", expect: [["Mali",  78],  ["Ton",  64],  ["Ploy",  55],  ["Nok",  88],  ["Beam",  60],  ["Fah",  71],  ["Korn",  49],  ["Mint",  95],  ["Pim",  99],  ["Arm",  62],  ["Kaew",  45]], hidden: true },
    ],
    optimalLines: 1,
    reference: SELECT_REF,
    wrongs: ["SELECT name FROM students;", "SELECT score, name FROM students;", "SELECT name, class FROM students;"],
    intro: {
      en: "Welcome to SQL Springs! The school keeps its records in a database. Ask it with SQL.",
      th: "ยินดีต้อนรับสู่น้ำพุ SQL! โรงเรียนเก็บข้อมูลไว้ในฐานข้อมูล ถามมันด้วย SQL กัน",
    },
    win: { en: "Your first query! The database answered you.", th: "คิวรีแรกของเรา! ฐานข้อมูลตอบกลับมาแล้ว" },
    lesson: {
      en: "SELECT picks columns. Ask only for what you need, in the order you need it.",
      th: "SELECT เลือกคอลัมน์ ขอเฉพาะที่ต้องการ ตามลำดับที่ต้องการ",
    },
    hints: [
      { en: "Replace * with the two column names.", th: "เปลี่ยน * เป็นชื่อคอลัมน์สองคอลัมน์" },
      { en: "Put a comma between the columns: name, score.", th: "ใส่จุลภาคระหว่างคอลัมน์: name, score" },
      same(SELECT_REF),
    ],
  },
  {
    id: "g9-sql-02-where",
    title: { en: "Filter the Rows", th: "กรองแถว" },
    difficulty: 2,
    mode: "sql",
    learn: {
      title: { en: "WHERE keeps only matching rows", th: "WHERE เก็บเฉพาะแถวที่ตรงเงื่อนไข" },
      points: [
        { en: "WHERE score >= 60 keeps rows where the condition is true.", th: "WHERE score >= 60 เก็บแถวที่เงื่อนไขเป็นจริง" },
        { en: "Text goes in single quotes: house = 'red'.", th: "ข้อความใส่ในเครื่องหมายคำพูดเดี่ยว: house = 'red'" },
        { en: "AND needs both conditions true. OR needs at least one.", th: "AND ต้องจริงทั้งสองเงื่อนไข OR ขอแค่อย่างน้อยหนึ่ง" },
        { en: ">= means \"at least\". > means \"more than\".", th: ">= แปลว่า \"อย่างน้อย\" ส่วน > แปลว่า \"มากกว่า\"" },
      ],
      example: "SELECT name FROM students WHERE house = 'blue' AND class = '3/2';",
    },
    task: {
      en: `${STUDENTS_INFO}.\nShow the names of students in class '3/1' who scored 60 or more.`,
      th: `ตาราง students: id, name, class, house, score\nแสดงชื่อนักเรียนห้อง '3/1' ที่ได้คะแนน 60 ขึ้นไป`,
    },
    setup: STUDENTS,
    starter: "SELECT name FROM students;\n",
    tests: [
      { kind: "rows", expect: [["Mali"], ["Ton"], ["Beam"]] },
      { kind: "rows", expect: [["Mali"], ["Ton"], ["Beam"]], hidden: true },
      { kind: "rows", pre: "INSERT INTO students VALUES (101, 'Pim', '3/1', 'blue', 99), (102, 'Arm', '3/2', 'green', 62), (103, 'Kaew', '3/1', 'red', 45); UPDATE students SET score = 64 WHERE id = 2;", expect: [["Mali"],  ["Ton"],  ["Beam"],  ["Pim"]], hidden: true },
    ],
    optimalLines: 1,
    reference: WHERE_REF,
    wrongs: [
      "SELECT name FROM students WHERE class = '3/1' AND score > 60;",
      "SELECT name FROM students WHERE class = '3/1' OR score >= 60;",
      "SELECT name FROM students WHERE score >= 60;",
    ],
    intro: {
      en: "The teacher of class 3/1 wants to know who passed the test. Filter the rows!",
      th: "ครูประจำห้อง 3/1 อยากรู้ว่าใครสอบผ่านบ้าง กรองแถวกัน!",
    },
    win: { en: "Exactly the right students!", th: "ได้นักเรียนตรงตามที่ต้องการเป๊ะ!" },
    lesson: {
      en: "WHERE filters rows. AND narrows the result. Check >= versus > at the edge.",
      th: "WHERE กรองแถว AND ทำให้ผลแคบลง และระวัง >= กับ > ตรงค่าขอบ",
    },
    hints: [
      { en: "You need two conditions joined by AND.", th: "ต้องมีสองเงื่อนไขเชื่อมด้วย AND" },
      { en: "class = '3/1' AND score >= 60. Beam scored exactly 60, so use >=.", th: "class = '3/1' AND score >= 60 บีมได้ 60 พอดี เลยต้องใช้ >=" },
      same(WHERE_REF),
    ],
  },
  {
    id: "g9-sql-03-order",
    title: { en: "Top Three", th: "สามอันดับแรก" },
    difficulty: 3,
    mode: "sql",
    learn: {
      title: { en: "ORDER BY and LIMIT", th: "ORDER BY และ LIMIT" },
      points: [
        { en: "ORDER BY score sorts from small to big (ASC).", th: "ORDER BY score เรียงจากน้อยไปมาก (ASC)" },
        { en: "ORDER BY score DESC sorts from big to small.", th: "ORDER BY score DESC เรียงจากมากไปน้อย" },
        { en: "LIMIT 3 keeps only the first 3 rows. It comes last.", th: "LIMIT 3 เก็บแค่ 3 แถวแรก และเขียนไว้ท้ายสุด" },
      ],
      example: "SELECT name FROM students ORDER BY name LIMIT 2;",
    },
    task: {
      en: `${STUDENTS_INFO}.\nShow the name and score of the 3 highest scorers, highest first.`,
      th: `ตาราง students: id, name, class, house, score\nแสดงชื่อและคะแนนของ 3 คนที่คะแนนสูงสุด เรียงจากสูงสุดก่อน`,
    },
    setup: STUDENTS,
    starter: "SELECT name, score FROM students;\n",
    tests: [
      { kind: "rows", expect: [["Mint", 95], ["Ton", 92], ["Nok", 88]] },
      { kind: "rows", expect: [["Mint", 95], ["Ton", 92], ["Nok", 88]], ordered: true, hidden: true },
      { kind: "rows", pre: "INSERT INTO students VALUES (101, 'Pim', '3/1', 'blue', 99), (102, 'Arm', '3/2', 'green', 62), (103, 'Kaew', '3/1', 'red', 45); UPDATE students SET score = 64 WHERE id = 2;", expect: [["Pim",  99],  ["Mint",  95],  ["Nok",  88]], ordered: true, hidden: true },
    ],
    optimalLines: 1,
    reference: ORDER_REF,
    wrongs: [
      "SELECT name, score FROM students ORDER BY score LIMIT 3;",
      "SELECT name, score FROM students ORDER BY score DESC;",
      "SELECT name, score FROM students LIMIT 3;",
    ],
    intro: {
      en: "Prize day! Who are the top 3 in the science test?",
      th: "วันมอบรางวัล! ใครคือ 3 อันดับแรกในการสอบวิทยาศาสตร์?",
    },
    win: { en: "Gold, silver and bronze, in the right order!", th: "ทอง เงิน ทองแดง ถูกลำดับเป๊ะ!" },
    lesson: {
      en: "ORDER BY ... DESC puts the biggest first. LIMIT keeps the top few.",
      th: "ORDER BY ... DESC เอาค่ามากสุดขึ้นก่อน LIMIT เก็บเฉพาะไม่กี่อันดับแรก",
    },
    hints: [
      { en: "Sort by score, biggest first, then keep 3 rows.", th: "เรียงตามคะแนน มากสุดก่อน แล้วเก็บ 3 แถว" },
      { en: "ORDER BY score DESC LIMIT 3", th: "ORDER BY score DESC LIMIT 3" },
      same(ORDER_REF),
    ],
  },
  {
    id: "g9-sql-04-count",
    title: { en: "Market Counter", th: "ตัวนับตลาด" },
    difficulty: 4,
    mode: "sql",
    learn: {
      title: { en: "COUNT, SUM and AVG", th: "COUNT, SUM และ AVG" },
      points: [
        { en: "COUNT(*) counts rows. SUM(qty) adds up a column. AVG(price) is the mean.", th: "COUNT(*) นับแถว SUM(qty) รวมค่าในคอลัมน์ AVG(price) คือค่าเฉลี่ย" },
        { en: "COUNT and SUM are different: 3 sales of 4 mangoes is COUNT 3, SUM 12.", th: "COUNT กับ SUM ต่างกัน: ขาย 3 ครั้ง ครั้งละ 4 ลูก ได้ COUNT 3 แต่ SUM 12" },
        { en: "WHERE runs first, so the totals use only the matching rows.", th: "WHERE ทำงานก่อน ผลรวมจึงใช้เฉพาะแถวที่ตรงเงื่อนไข" },
        { en: "OR keeps a row if either condition is true.", th: "OR เก็บแถวถ้าเงื่อนไขใดเงื่อนไขหนึ่งเป็นจริง" },
      ],
      example: "SELECT COUNT(*), AVG(price) FROM sales WHERE stall = 'noodles';",
    },
    task: {
      en: `${SALES_INFO}.\nFor the 'fruit' and 'drinks' stalls together, show two numbers: how many sales rows, and the total qty sold.`,
      th: `ตาราง sales: id, stall, item, price, qty\nสำหรับร้าน 'fruit' และร้าน 'drinks' รวมกัน แสดงตัวเลขสองค่า: จำนวนแถวการขาย และจำนวนชิ้น (qty) ที่ขายได้ทั้งหมด`,
    },
    setup: SALES,
    starter: "SELECT * FROM sales;\n",
    tests: [
      { kind: "rows", expect: [[5, 15]] },
      { kind: "rows", expect: [[5, 15]], hidden: true },
      { kind: "rows", pre: "INSERT INTO sales VALUES (101, 'fruit', 'rambutan', 20, 10), (102, 'drinks', 'coconut', 35, 2), (103, 'noodles', 'boat noodles', 40, 5);", expect: [[7,  27]], hidden: true },
    ],
    optimalLines: 1,
    reference: COUNT_REF,
    wrongs: [
      "SELECT COUNT(*), COUNT(qty) FROM sales WHERE stall = 'fruit' OR stall = 'drinks';",
      "SELECT COUNT(*), SUM(qty) FROM sales WHERE stall = 'fruit' AND stall = 'drinks';",
      "SELECT COUNT(*), SUM(qty) FROM sales;",
    ],
    intro: {
      en: "The school fair market closed. How busy were the fruit and drinks stalls?",
      th: "ตลาดนัดงานโรงเรียนปิดแล้ว ร้านผลไม้กับร้านเครื่องดื่มขายดีแค่ไหน?",
    },
    win: { en: "5 sales, 15 items. The numbers add up!", th: "ขาย 5 ครั้ง ได้ 15 ชิ้น ตัวเลขถูกต้อง!" },
    lesson: {
      en: "COUNT counts rows, SUM adds values. A stall can't be fruit AND drinks, so use OR.",
      th: "COUNT นับแถว SUM รวมค่า ร้านหนึ่งเป็นทั้ง fruit และ drinks ไม่ได้ จึงต้องใช้ OR",
    },
    hints: [
      { en: "One row can't have stall = 'fruit' AND stall = 'drinks'. Which word keeps either?", th: "แถวเดียวมี stall = 'fruit' และ stall = 'drinks' พร้อมกันไม่ได้ คำไหนเก็บได้ทั้งสองแบบ?" },
      { en: "SELECT COUNT(*), SUM(qty) ... WHERE stall = 'fruit' OR stall = 'drinks'", th: "SELECT COUNT(*), SUM(qty) ... WHERE stall = 'fruit' OR stall = 'drinks'" },
      same(COUNT_REF),
    ],
  },
  {
    id: "g9-sql-05-group",
    title: { en: "Stall Takings", th: "รายได้แต่ละร้าน" },
    difficulty: 5,
    boss: true,
    mode: "sql",
    learn: {
      title: { en: "GROUP BY makes one row per group", th: "GROUP BY สร้างหนึ่งแถวต่อหนึ่งกลุ่ม" },
      points: [
        { en: "GROUP BY stall puts rows with the same stall together.", th: "GROUP BY stall รวมแถวที่เป็นร้านเดียวกันไว้ด้วยกัน" },
        { en: "SUM, COUNT and AVG then work inside each group.", th: "แล้ว SUM, COUNT และ AVG จะคำนวณภายในแต่ละกลุ่ม" },
        { en: "You can SUM a calculation: SUM(price * qty) is the money taken.", th: "SUM ผลคำนวณได้: SUM(price * qty) คือเงินที่ได้" },
        { en: "AS gives a column a name you can ORDER BY.", th: "AS ตั้งชื่อคอลัมน์ ให้ใช้กับ ORDER BY ได้" },
      ],
      example: "SELECT house, COUNT(*) AS members\nFROM students\nGROUP BY house\nORDER BY members;",
    },
    task: {
      en: `${SALES_INFO}.\nFor each stall, show the stall and its takings (price × qty added up). Put the biggest takings first.`,
      th: `ตาราง sales: id, stall, item, price, qty\nแสดงชื่อร้านและรายได้ของแต่ละร้าน (ราคา × จำนวน รวมกัน) เรียงจากรายได้มากที่สุดก่อน`,
    },
    setup: SALES,
    starter: "SELECT stall, price * qty FROM sales;\n",
    tests: [
      { kind: "rows", expect: TAKINGS },
      { kind: "rows", expect: TAKINGS, ordered: true, hidden: true },
      { kind: "rows", pre: "INSERT INTO sales VALUES (101, 'fruit', 'rambutan', 20, 10), (102, 'drinks', 'coconut', 35, 2), (103, 'noodles', 'boat noodles', 40, 5);", expect: [["noodles",  530],  ["fruit",  510],  ["drinks",  300],  ["sweets",  100]], ordered: true, hidden: true },
    ],
    optimalLines: 4,
    reference: GROUP_REF,
    wrongs: [
      "SELECT stall, SUM(qty) AS takings FROM sales GROUP BY stall ORDER BY takings DESC;",
      "SELECT stall, SUM(price * qty) AS takings FROM sales GROUP BY stall ORDER BY takings;",
      "SELECT stall, SUM(price * qty) AS takings FROM sales ORDER BY takings DESC;",
      "SELECT stall, SUM(price) AS takings FROM sales GROUP BY stall ORDER BY takings DESC;",
    ],
    intro: {
      en: "Boss time! Which stall made the most money at the school fair? Group, add up and rank!",
      th: "ด่านบอส! ร้านไหนทำเงินได้มากที่สุดในงานโรงเรียน? จัดกลุ่ม รวม และจัดอันดับ!",
    },
    win: { en: "The noodle stall wins! You can summarise a whole table with one query.", th: "ร้านก๋วยเตี๋ยวชนะ! เราสรุปทั้งตารางได้ด้วยคิวรีเดียว" },
    lesson: {
      en: "GROUP BY + SUM gives one total per group. ORDER BY ... DESC ranks them.",
      th: "GROUP BY + SUM ให้ผลรวมหนึ่งค่าต่อกลุ่ม และ ORDER BY ... DESC จัดอันดับ",
    },
    hints: [
      { en: "Money for one row is price * qty. Add those up per stall with SUM and GROUP BY stall.", th: "เงินของหนึ่งแถวคือ price * qty รวมแยกตามร้านด้วย SUM และ GROUP BY stall" },
      { en: "Name the total with AS takings, then ORDER BY takings DESC.", th: "ตั้งชื่อผลรวมด้วย AS takings แล้ว ORDER BY takings DESC" },
      same(GROUP_REF),
    ],
  },
];
