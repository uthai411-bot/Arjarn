// Grade 11 · Join Junction: multi-table SQL — INNER JOIN, three-table joins, LEFT JOIN with
// COUNT, GROUP BY + HAVING, and a subquery in the boss. Two databases: a school
// (students / classes / scores) and a market stall shop (customers / products / orders).
// SQL tests run the same query on the same tables, so each task asks for an ORDER BY:
// test 1 checks the rows (any order), test 2 checks the order too.
import type { CodeLevelData } from "../../codeLevels";

const SCHOOL = `CREATE TABLE classes (id INTEGER PRIMARY KEY, room TEXT, teacher TEXT);
INSERT INTO classes VALUES (1, '5/1', 'Kru Somchai'), (2, '5/2', 'Kru Malee'), (3, '5/3', 'Kru Anan');
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, class_id INTEGER);
INSERT INTO students VALUES (1, 'Mali', 1), (2, 'Ton', 2), (3, 'Ploy', 1), (4, 'Nok', 3), (5, 'Beam', 2), (6, 'Fah', 3);
CREATE TABLE scores (student_id INTEGER, subject TEXT, score INTEGER);
INSERT INTO scores VALUES
  (1, 'Maths', 78), (1, 'Science', 91),
  (2, 'Maths', 64), (2, 'Science', 58),
  (3, 'Maths', 85), (3, 'Science', 72),
  (4, 'Maths', 90),
  (6, 'Maths', 70), (6, 'Science', 88);
`;

const SHOP = `CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, district TEXT);
INSERT INTO customers VALUES (1, 'Somchai', 'Bang Rak'), (2, 'Malee', 'Chatuchak'), (3, 'Anan', 'Bang Rak'), (4, 'Ploy', 'Sathon'), (5, 'Nok', 'Thonburi');
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INTEGER);
INSERT INTO products VALUES (1, 'Thai tea', 35), (2, 'Roti', 25), (3, 'Coconut ice cream', 40), (4, 'Mango sticky rice', 60), (5, 'Durian', 150);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, product_id INTEGER, qty INTEGER);
INSERT INTO orders VALUES
  (1, 1, 1, 2), (2, 1, 4, 1), (3, 2, 5, 1), (4, 2, 2, 4),
  (5, 3, 1, 2), (6, 1, 2, 2), (7, 5, 5, 1);
`;

const ROOMS_REF = `SELECT students.name, classes.room
FROM students
JOIN classes ON students.class_id = classes.id
ORDER BY students.name;
`;

const SCIENCE_REF = `SELECT students.name, classes.room, scores.score
FROM scores
JOIN students ON scores.student_id = students.id
JOIN classes ON students.class_id = classes.id
WHERE scores.subject = 'Science'
ORDER BY scores.score DESC;
`;

const MISSING_REF = `SELECT students.name, COUNT(scores.score) AS tests
FROM students
LEFT JOIN scores ON scores.student_id = students.id
GROUP BY students.name
ORDER BY tests, students.name;
`;

const REVENUE_REF = `SELECT products.name, SUM(orders.qty) AS units, SUM(orders.qty * products.price) AS revenue
FROM orders
JOIN products ON orders.product_id = products.id
GROUP BY products.name
HAVING SUM(orders.qty * products.price) >= 100
ORDER BY revenue DESC;
`;

const BIG_SPENDERS_REF = `SELECT customers.name, COUNT(*) AS orders_made, SUM(orders.qty * products.price) AS spent
FROM orders
JOIN customers ON orders.customer_id = customers.id
JOIN products ON orders.product_id = products.id
GROUP BY customers.name
HAVING SUM(orders.qty * products.price) > (SELECT AVG(o.qty * p.price) FROM orders o JOIN products p ON o.product_id = p.id)
ORDER BY spent DESC;
`;

export const JOIN_JUNCTION: CodeLevelData[] = [
  {
    id: "g11-sql-01-rooms",
    title: { en: "Who Sits Where?", th: "ใครอยู่ห้องไหน?" },
    difficulty: 1,
    mode: "sql",
    learn: {
      title: { en: "JOIN links two tables", th: "JOIN เชื่อมสองตารางเข้าด้วยกัน" },
      points: [
        { en: "Tables are linked by keys. students.class_id points at classes.id.", th: "ตารางเชื่อมกันด้วยคีย์ students.class_id ชี้ไปที่ classes.id" },
        { en: "JOIN ... ON says which columns must match. Only matching pairs are kept.", th: "JOIN ... ON บอกว่าคอลัมน์ไหนต้องตรงกัน เก็บไว้เฉพาะคู่ที่ตรงกัน" },
        { en: "Write table.column, like students.name, so it is clear which table you mean.", th: "เขียนแบบ table.column เช่น students.name จะได้ชัดว่าหมายถึงตารางไหน" },
        { en: "Without ON you get every row paired with every row. That is almost never what you want.", th: "ถ้าไม่มี ON จะได้ทุกแถวจับคู่กับทุกแถว ซึ่งแทบไม่เคยเป็นสิ่งที่ต้องการ" },
      ],
      example: "SELECT players.name, teams.colour\nFROM players\nJOIN teams ON players.team_id = teams.id;",
    },
    task: {
      en: "students(id, name, class_id) and classes(id, room, teacher). List every student's name and room, sorted by name A to Z.",
      th: "มีตาราง students(id, name, class_id) และ classes(id, room, teacher) ให้แสดงชื่อนักเรียนทุกคนพร้อมห้องเรียน เรียงตามชื่อจาก A ถึง Z",
    },
    setup: SCHOOL,
    starter: "-- Link students to classes\nSELECT name FROM students;\n",
    tests: [
      { kind: "rows", expect: [["Beam", "5/2"], ["Fah", "5/3"], ["Mali", "5/1"], ["Nok", "5/3"], ["Ploy", "5/1"], ["Ton", "5/2"]] },
      { kind: "rows", expect: [["Beam", "5/2"], ["Fah", "5/3"], ["Mali", "5/1"], ["Nok", "5/3"], ["Ploy", "5/1"], ["Ton", "5/2"]], ordered: true },
      { kind: "rows", pre: "INSERT INTO students VALUES (101, 'Pim', 3), (102, 'Arm', 1); INSERT INTO scores VALUES (101, 'Science', 95), (101, 'Maths', 70), (102, 'Science', 66);", expect: [["Arm",  "5/1"],  ["Beam",  "5/2"],  ["Fah",  "5/3"],  ["Mali",  "5/1"],  ["Nok",  "5/3"],  ["Pim",  "5/3"],  ["Ploy",  "5/1"],  ["Ton",  "5/2"]], ordered: true, hidden: true },
    ],
    optimalLines: 4,
    reference: ROOMS_REF,
    wrongs: [
      // no ON: every student paired with every class
      "SELECT students.name, classes.room\nFROM students, classes\nORDER BY students.name;\n",
      // matches the wrong keys
      "SELECT students.name, classes.room\nFROM students\nJOIN classes ON students.id = classes.id\nORDER BY students.name;\n",
      // sorted by room, not by name
      "SELECT students.name, classes.room\nFROM students\nJOIN classes ON students.class_id = classes.id\nORDER BY classes.room;\n",
    ],
    intro: {
      en: "Welcome to Join Junction! The school keeps students and classes in separate tables. Let's link them.",
      th: "ยินดีต้อนรับสู่ชุมทางเชื่อมตาราง! โรงเรียนเก็บนักเรียนกับห้องเรียนไว้คนละตาราง มาเชื่อมกันเถอะ",
    },
    win: { en: "Every student found their room!", th: "นักเรียนทุกคนเจอห้องของตัวเองแล้ว!" },
    lesson: {
      en: "JOIN ... ON matches a foreign key to a primary key, so data from two tables sits in one row.",
      th: "JOIN ... ON จับคู่คีย์นอกกับคีย์หลัก ทำให้ข้อมูลจากสองตารางมาอยู่ในแถวเดียวกัน",
    },
    hints: [
      { en: "Start FROM students, then JOIN classes. Which column in students points at a class?", th: "เริ่ม FROM students แล้ว JOIN classes คอลัมน์ไหนใน students ที่ชี้ไปหาห้อง?" },
      { en: "ON students.class_id = classes.id, then ORDER BY students.name.", th: "ON students.class_id = classes.id แล้ว ORDER BY students.name" },
      { en: ROOMS_REF.trimEnd(), th: ROOMS_REF.trimEnd() },
    ],
  },
  {
    id: "g11-sql-02-science",
    title: { en: "Science Leaderboard", th: "กระดานคะแนนวิทยาศาสตร์" },
    difficulty: 2,
    mode: "sql",
    learn: {
      title: { en: "Joining three tables", th: "เชื่อมสามตาราง" },
      points: [
        { en: "Add one JOIN for each extra table. Each JOIN needs its own ON.", th: "เพิ่ม JOIN หนึ่งครั้งต่อหนึ่งตาราง และ JOIN แต่ละครั้งต้องมี ON ของตัวเอง" },
        { en: "Follow the keys like a path: scores → students → classes.", th: "ไล่ตามคีย์เหมือนเดินตามทาง: scores → students → classes" },
        { en: "WHERE filters rows after the join. ORDER BY ... DESC puts the biggest first.", th: "WHERE กรองแถวหลังเชื่อมตาราง และ ORDER BY ... DESC เอาค่ามากสุดขึ้นก่อน" },
      ],
      example: "SELECT books.title, members.name, branches.city\nFROM loans\nJOIN books ON loans.book_id = books.id\nJOIN members ON loans.member_id = members.id\nJOIN branches ON members.branch_id = branches.id;",
    },
    task: {
      en: "scores(student_id, subject, score) links to students, and students link to classes. Show name, room and score for Science only, highest score first.",
      th: "ตาราง scores(student_id, subject, score) เชื่อมกับ students และ students เชื่อมกับ classes ให้แสดงชื่อ ห้อง และคะแนน เฉพาะวิชา Science เรียงจากคะแนนสูงสุดลงมา",
    },
    setup: SCHOOL,
    starter: "-- Three tables: scores, students, classes\nSELECT score FROM scores WHERE subject = 'Science';\n",
    tests: [
      { kind: "rows", expect: [["Mali", "5/1", 91], ["Fah", "5/3", 88], ["Ploy", "5/1", 72], ["Ton", "5/2", 58]] },
      { kind: "rows", expect: [["Mali", "5/1", 91], ["Fah", "5/3", 88], ["Ploy", "5/1", 72], ["Ton", "5/2", 58]], ordered: true },
      { kind: "rows", pre: "INSERT INTO students VALUES (101, 'Pim', 3), (102, 'Arm', 1); INSERT INTO scores VALUES (101, 'Science', 95), (101, 'Maths', 70), (102, 'Science', 66);", expect: [["Pim",  "5/3",  95],  ["Mali",  "5/1",  91],  ["Fah",  "5/3",  88],  ["Ploy",  "5/1",  72],  ["Arm",  "5/1",  66],  ["Ton",  "5/2",  58]], ordered: true, hidden: true },
    ],
    optimalLines: 6,
    reference: SCIENCE_REF,
    wrongs: [
      // forgets the subject filter
      "SELECT students.name, classes.room, scores.score\nFROM scores\nJOIN students ON scores.student_id = students.id\nJOIN classes ON students.class_id = classes.id\nORDER BY scores.score DESC;\n",
      // joins classes on the student's id
      "SELECT students.name, classes.room, scores.score\nFROM scores\nJOIN students ON scores.student_id = students.id\nJOIN classes ON students.id = classes.id\nWHERE scores.subject = 'Science'\nORDER BY scores.score DESC;\n",
      // lowest first
      "SELECT students.name, classes.room, scores.score\nFROM scores\nJOIN students ON scores.student_id = students.id\nJOIN classes ON students.class_id = classes.id\nWHERE scores.subject = 'Science'\nORDER BY scores.score;\n",
    ],
    intro: {
      en: "Science Day is coming! The teachers want a leaderboard with each student's room.",
      th: "วันวิทยาศาสตร์ใกล้มาแล้ว! ครูอยากได้กระดานคะแนนที่บอกห้องของนักเรียนแต่ละคนด้วย",
    },
    win: { en: "Three tables, one clear leaderboard!", th: "สามตาราง กลายเป็นกระดานคะแนนเดียวที่ชัดเจน!" },
    lesson: {
      en: "Chain JOINs along the keys, one ON per table, then filter with WHERE and sort.",
      th: "ต่อ JOIN ไปตามคีย์ ตารางละหนึ่ง ON แล้วค่อยกรองด้วย WHERE และเรียงลำดับ",
    },
    hints: [
      { en: "FROM scores, JOIN students, then JOIN classes.", th: "FROM scores แล้ว JOIN students จากนั้น JOIN classes" },
      { en: "ON scores.student_id = students.id and ON students.class_id = classes.id. Then WHERE scores.subject = 'Science'.", th: "ON scores.student_id = students.id และ ON students.class_id = classes.id แล้ว WHERE scores.subject = 'Science'" },
      { en: SCIENCE_REF.trimEnd(), th: SCIENCE_REF.trimEnd() },
    ],
  },
  {
    id: "g11-sql-03-missing",
    title: { en: "Missing Exams", th: "ใครขาดสอบ?" },
    difficulty: 3,
    mode: "sql",
    learn: {
      title: { en: "LEFT JOIN keeps rows with no match", th: "LEFT JOIN เก็บแถวที่ไม่มีคู่ไว้ด้วย" },
      points: [
        { en: "JOIN drops rows that have no match. LEFT JOIN keeps every row of the left table.", th: "JOIN ทิ้งแถวที่ไม่มีคู่ แต่ LEFT JOIN เก็บทุกแถวของตารางซ้ายไว้" },
        { en: "Where there is no match, the right table's columns are NULL.", th: "ถ้าไม่มีคู่ คอลัมน์ของตารางขวาจะเป็น NULL" },
        { en: "GROUP BY makes one row per group. COUNT(column) skips NULLs, so no match gives 0.", th: "GROUP BY ทำให้ได้หนึ่งแถวต่อกลุ่ม COUNT(คอลัมน์) ไม่นับ NULL ถ้าไม่มีคู่จึงได้ 0" },
        { en: "COUNT(*) counts rows, so it would give 1, not 0.", th: "COUNT(*) นับแถว จึงได้ 1 ไม่ใช่ 0" },
      ],
      example: "SELECT teams.name, COUNT(players.id) AS players\nFROM teams\nLEFT JOIN players ON players.team_id = teams.id\nGROUP BY teams.name;",
    },
    task: {
      en: "Show every student's name and how many scores they have, as tests. Include students with no scores (they have 0). Sort by tests, fewest first, then by name.",
      th: "แสดงชื่อนักเรียนทุกคน และจำนวนคะแนนที่มี ตั้งชื่อคอลัมน์ว่า tests รวมนักเรียนที่ไม่มีคะแนนด้วย (ได้ 0) เรียงตาม tests จากน้อยไปมาก แล้วตามชื่อ",
    },
    setup: SCHOOL,
    starter: "-- Every student, even with no scores\nSELECT students.name, COUNT(*) AS tests\nFROM students\nJOIN scores ON scores.student_id = students.id;\n",
    tests: [
      { kind: "rows", expect: [["Beam", 0], ["Nok", 1], ["Fah", 2], ["Mali", 2], ["Ploy", 2], ["Ton", 2]] },
      { kind: "rows", expect: [["Beam", 0], ["Nok", 1], ["Fah", 2], ["Mali", 2], ["Ploy", 2], ["Ton", 2]], ordered: true },
      { kind: "rows", pre: "INSERT INTO students VALUES (101, 'Pim', 3), (102, 'Arm', 1); INSERT INTO scores VALUES (101, 'Science', 95), (101, 'Maths', 70), (102, 'Science', 66);", expect: [["Beam",  0],  ["Arm",  1],  ["Nok",  1],  ["Fah",  2],  ["Mali",  2],  ["Pim",  2],  ["Ploy",  2],  ["Ton",  2]], ordered: true, hidden: true },
    ],
    optimalLines: 5,
    reference: MISSING_REF,
    wrongs: [
      // INNER JOIN drops Beam, who has no scores
      "SELECT students.name, COUNT(scores.score) AS tests\nFROM students\nJOIN scores ON scores.student_id = students.id\nGROUP BY students.name\nORDER BY tests, students.name;\n",
      // COUNT(*) gives Beam 1 instead of 0
      "SELECT students.name, COUNT(*) AS tests\nFROM students\nLEFT JOIN scores ON scores.student_id = students.id\nGROUP BY students.name\nORDER BY tests, students.name;\n",
      // sorted by name only
      "SELECT students.name, COUNT(scores.score) AS tests\nFROM students\nLEFT JOIN scores ON scores.student_id = students.id\nGROUP BY students.name\nORDER BY students.name;\n",
    ],
    intro: {
      en: "Some students missed their exams. A normal JOIN hides them! Find everyone, even with zero scores.",
      th: "มีนักเรียนบางคนขาดสอบ JOIN ธรรมดาจะซ่อนพวกเขาไว้! หาให้ครบทุกคน แม้คนที่ไม่มีคะแนนเลย",
    },
    win: { en: "Beam has 0 scores. Now the teacher knows who needs a retest!", th: "บีมมีคะแนน 0 รายการ ครูรู้แล้วว่าใครต้องสอบซ่อม!" },
    lesson: {
      en: "LEFT JOIN keeps rows with no match. Count a right-table column so those rows show 0.",
      th: "LEFT JOIN เก็บแถวที่ไม่มีคู่ไว้ และให้นับคอลัมน์ของตารางขวา แถวเหล่านั้นจะได้ 0",
    },
    hints: [
      { en: "A plain JOIN loses Beam. Which JOIN keeps every student?", th: "JOIN ธรรมดาทำให้บีมหายไป JOIN แบบไหนที่เก็บนักเรียนไว้ครบ?" },
      { en: "LEFT JOIN scores, COUNT(scores.score) AS tests, GROUP BY students.name, ORDER BY tests, students.name.", th: "LEFT JOIN scores แล้ว COUNT(scores.score) AS tests และ GROUP BY students.name ตามด้วย ORDER BY tests, students.name" },
      { en: MISSING_REF.trimEnd(), th: MISSING_REF.trimEnd() },
    ],
  },
  {
    id: "g11-sql-04-revenue",
    title: { en: "Stall Best-Sellers", th: "สินค้าขายดีของแผง" },
    difficulty: 4,
    mode: "sql",
    learn: {
      title: { en: "GROUP BY with HAVING", th: "GROUP BY คู่กับ HAVING" },
      points: [
        { en: "SUM, COUNT and AVG work once per group when you use GROUP BY.", th: "SUM, COUNT และ AVG จะคำนวณทีละกลุ่มเมื่อใช้ GROUP BY" },
        { en: "WHERE filters single rows before grouping.", th: "WHERE กรองทีละแถวก่อนจัดกลุ่ม" },
        { en: "HAVING filters whole groups after grouping, using their totals.", th: "HAVING กรองทั้งกลุ่มหลังจัดกลุ่มแล้ว โดยใช้ผลรวมของกลุ่ม" },
        { en: "You can do maths inside SUM: SUM(qty * price).", th: "คำนวณข้างใน SUM ได้ เช่น SUM(qty * price)" },
      ],
      example: "SELECT city, COUNT(*) AS shops\nFROM stalls\nGROUP BY city\nHAVING COUNT(*) >= 3;",
    },
    task: {
      en: "A market stall: orders(id, customer_id, product_id, qty) and products(id, name, price). For each product, show name, units sold and revenue (qty × price). Keep only products with revenue of at least 100 baht. Highest revenue first.",
      th: "แผงในตลาดมีตาราง orders(id, customer_id, product_id, qty) และ products(id, name, price) แสดงชื่อสินค้า จำนวนที่ขายได้ (units) และรายได้ (revenue = qty × price) ของแต่ละสินค้า เอาเฉพาะสินค้าที่มีรายได้อย่างน้อย 100 บาท เรียงจากรายได้มากสุด",
    },
    setup: SHOP,
    starter: "-- One row per product\nSELECT products.name, orders.qty\nFROM orders\nJOIN products ON orders.product_id = products.id;\n",
    tests: [
      { kind: "rows", expect: [["Durian", 2, 300], ["Roti", 6, 150], ["Thai tea", 4, 140]] },
      { kind: "rows", expect: [["Durian", 2, 300], ["Roti", 6, 150], ["Thai tea", 4, 140]], ordered: true },
      { kind: "rows", pre: "INSERT INTO products VALUES (101, 'Coconut', 25); INSERT INTO orders VALUES (101, 4, 101, 6), (102, 5, 101, 1), (103, 2, 1, 3);", expect: [["Durian",  2,  300],  ["Thai tea",  7,  245],  ["Coconut",  7,  175],  ["Roti",  6,  150]], ordered: true, hidden: true },
    ],
    optimalLines: 6,
    reference: REVENUE_REF,
    wrongs: [
      // WHERE filters single orders, not product totals
      "SELECT products.name, SUM(orders.qty) AS units, SUM(orders.qty * products.price) AS revenue\nFROM orders\nJOIN products ON orders.product_id = products.id\nWHERE orders.qty * products.price >= 100\nGROUP BY products.name\nORDER BY revenue DESC;\n",
      // forgets to multiply by qty
      "SELECT products.name, SUM(orders.qty) AS units, SUM(products.price) AS revenue\nFROM orders\nJOIN products ON orders.product_id = products.id\nGROUP BY products.name\nHAVING SUM(products.price) >= 100\nORDER BY revenue DESC;\n",
      // no GROUP BY: one total row for the whole shop
      "SELECT products.name, SUM(orders.qty) AS units, SUM(orders.qty * products.price) AS revenue\nFROM orders\nJOIN products ON orders.product_id = products.id\nHAVING SUM(orders.qty * products.price) >= 100\nORDER BY revenue DESC;\n",
    ],
    intro: {
      en: "The night market stall wants to know its best-sellers. Group the orders by product!",
      th: "แผงตลาดนัดกลางคืนอยากรู้ว่าอะไรขายดี มาจัดกลุ่มออร์เดอร์ตามสินค้ากัน!",
    },
    win: { en: "Durian wins! The stall knows what to stock up on.", th: "ทุเรียนชนะ! แผงรู้แล้วว่าต้องสต๊อกอะไรเพิ่ม" },
    lesson: {
      en: "GROUP BY makes one row per group. WHERE filters rows before; HAVING filters groups after.",
      th: "GROUP BY ทำให้ได้หนึ่งแถวต่อกลุ่ม WHERE กรองแถวก่อนจัดกลุ่ม ส่วน HAVING กรองกลุ่มหลังจัดกลุ่ม",
    },
    hints: [
      { en: "Revenue is SUM(orders.qty * products.price), grouped by product name.", th: "รายได้คือ SUM(orders.qty * products.price) จัดกลุ่มตามชื่อสินค้า" },
      { en: "The 100-baht rule is about a product's total, so it goes in HAVING, not WHERE.", th: "เงื่อนไข 100 บาทเป็นเรื่องยอดรวมของสินค้า จึงต้องอยู่ใน HAVING ไม่ใช่ WHERE" },
      { en: REVENUE_REF.trimEnd(), th: REVENUE_REF.trimEnd() },
    ],
  },
  {
    id: "g11-sql-05-big-spenders",
    title: { en: "Big Spenders", th: "ลูกค้าขาประจำตัวท็อป" },
    difficulty: 5,
    boss: true,
    mode: "sql",
    learn: {
      title: { en: "A subquery is a query inside a query", th: "ซับคิวรีคือคิวรีซ้อนในคิวรี" },
      points: [
        { en: "Put a SELECT in brackets to use its answer as a value: (SELECT AVG(price) FROM products).", th: "ใส่ SELECT ไว้ในวงเล็บเพื่อใช้คำตอบเป็นค่า เช่น (SELECT AVG(price) FROM products)" },
        { en: "The inner query runs on its own, so it can use short table names like o and p.", th: "คิวรีด้านในทำงานแยกเอง จึงตั้งชื่อตารางสั้นๆ เช่น o และ p ได้" },
        { en: "Compare a group's total to it in HAVING: HAVING SUM(...) > (SELECT ...).", th: "เทียบยอดรวมของกลุ่มกับค่านั้นใน HAVING: HAVING SUM(...) > (SELECT ...)" },
      ],
      example: "SELECT name, price\nFROM products\nWHERE price > (SELECT AVG(price) FROM products);",
    },
    task: {
      en: "Use customers(id, name, district), products and orders. For each customer, show name, number of orders (orders_made) and total spent (spent = sum of qty × price). Keep only customers who spent more than the average order value (the average qty × price over all orders). Biggest spender first.",
      th: "ใช้ตาราง customers(id, name, district), products และ orders แสดงชื่อลูกค้า จำนวนออร์เดอร์ (orders_made) และยอดใช้จ่ายรวม (spent = ผลรวมของ qty × price) เอาเฉพาะลูกค้าที่ใช้จ่ายมากกว่ามูลค่าเฉลี่ยต่อออร์เดอร์ (ค่าเฉลี่ยของ qty × price ทุกออร์เดอร์) เรียงจากคนใช้จ่ายมากสุด",
    },
    setup: SHOP,
    starter: "-- Three tables and a subquery\nSELECT * FROM orders;\n",
    tests: [
      { kind: "rows", expect: [["Malee", 2, 250], ["Somchai", 3, 180], ["Nok", 1, 150]] },
      { kind: "rows", expect: [["Malee", 2, 250], ["Somchai", 3, 180], ["Nok", 1, 150]], ordered: true },
      { kind: "rows", pre: "INSERT INTO products VALUES (101, 'Coconut', 25); INSERT INTO orders VALUES (101, 4, 101, 6), (102, 5, 101, 1), (103, 2, 1, 3);", expect: [["Malee",  3,  355],  ["Somchai",  3,  180],  ["Nok",  2,  175],  ["Ploy",  1,  150]], ordered: true, hidden: true },
    ],
    optimalLines: 7,
    reference: BIG_SPENDERS_REF,
    wrongs: [
      // compares with the average product price (62), which lets Anan in
      "SELECT customers.name, COUNT(*) AS orders_made, SUM(orders.qty * products.price) AS spent\nFROM orders\nJOIN customers ON orders.customer_id = customers.id\nJOIN products ON orders.product_id = products.id\nGROUP BY customers.name\nHAVING SUM(orders.qty * products.price) > (SELECT AVG(price) FROM products)\nORDER BY spent DESC;\n",
      // filters single orders with WHERE before grouping
      "SELECT customers.name, COUNT(*) AS orders_made, SUM(orders.qty * products.price) AS spent\nFROM orders\nJOIN customers ON orders.customer_id = customers.id\nJOIN products ON orders.product_id = products.id\nWHERE orders.qty * products.price > (SELECT AVG(o.qty * p.price) FROM orders o JOIN products p ON o.product_id = p.id)\nGROUP BY customers.name\nORDER BY spent DESC;\n",
      // forgets qty in the total
      "SELECT customers.name, COUNT(*) AS orders_made, SUM(products.price) AS spent\nFROM orders\nJOIN customers ON orders.customer_id = customers.id\nJOIN products ON orders.product_id = products.id\nGROUP BY customers.name\nHAVING SUM(products.price) > (SELECT AVG(o.qty * p.price) FROM orders o JOIN products p ON o.product_id = p.id)\nORDER BY spent DESC;\n",
    ],
    intro: {
      en: "Boss time! The stall wants to thank its best customers. Who spends more than an average order?",
      th: "ด่านบอส! แผงอยากขอบคุณลูกค้าชั้นดี ใครใช้จ่ายมากกว่ามูลค่าออร์เดอร์เฉลี่ยบ้าง?",
    },
    win: { en: "Malee, Somchai and Nok get a free Thai tea. Great querying!", th: "มาลี สมชาย และนก ได้ชาไทยฟรี! เขียนคิวรีเก่งมาก!" },
    lesson: {
      en: "Join the tables, group, then compare each group with a subquery in HAVING.",
      th: "เชื่อมตาราง จัดกลุ่ม แล้วเทียบแต่ละกลุ่มกับซับคิวรีใน HAVING",
    },
    hints: [
      { en: "First get each customer's spent with two JOINs and GROUP BY customers.name.", th: "หา spent ของลูกค้าแต่ละคนก่อน ด้วย JOIN สองครั้งและ GROUP BY customers.name" },
      { en: "The average order value is (SELECT AVG(o.qty * p.price) FROM orders o JOIN products p ON o.product_id = p.id). Use it in HAVING.", th: "มูลค่าออร์เดอร์เฉลี่ยคือ (SELECT AVG(o.qty * p.price) FROM orders o JOIN products p ON o.product_id = p.id) นำไปใช้ใน HAVING" },
      { en: BIG_SPENDERS_REF.trimEnd(), th: BIG_SPENDERS_REF.trimEnd() },
    ],
  },
];
