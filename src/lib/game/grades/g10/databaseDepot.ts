// Grade 10 · Island 8 · Database Depot: GCSE SQL on a school co-op shop — SELECT / WHERE /
// ORDER BY on two keys, LIKE wildcards, aggregate functions, previewing an UPDATE with the
// same WHERE, and a boss that joins two tables through a primary key / foreign key
// (สสวท. ม.4 ฐานข้อมูล; GCSE AQA 8525 3.7 / OCR J277 2.2.3 SQL). The harness runs one query,
// so INSERT / UPDATE / DELETE are taught by the SELECT that shows which rows they touch.
// Every level has a hidden test whose `pre` changes the data.
import type { CodeLevelData } from "../../codeLevels";
import type { Line } from "../../robotLevels";

const same = (s: string): Line => ({ en: s, th: s });

const SHOP = `CREATE TABLE suppliers (id INTEGER PRIMARY KEY, name TEXT, district TEXT);
INSERT INTO suppliers VALUES
  (1, 'Siam Drinks', 'Bang Rak'),
  (2, 'Krob Krob Snacks', 'Chatuchak'),
  (3, 'Paper Plus', 'Bang Kapi'),
  (4, 'Golden Farm', 'Nonthaburi');
CREATE TABLE products (id INTEGER PRIMARY KEY, code TEXT, name TEXT, category TEXT, price INTEGER, stock INTEGER, supplier_id INTEGER REFERENCES suppliers(id));
INSERT INTO products VALUES
  (1, 'DR01', 'Thai tea', 'drinks', 25, 30, 1),
  (2, 'DR02', 'Green tea latte', 'drinks', 35, 12, 1),
  (3, 'DR03', 'Lemon tea', 'drinks', 20, 8, 2),
  (4, 'DR04', 'Soy milk', 'drinks', 15, 40, 3),
  (5, 'SN01', 'Rice crackers', 'snacks', 12, 25, 2),
  (6, 'SN02', 'Dried mango', 'snacks', 30, 6, 4),
  (7, 'SN03', 'Seaweed chips', 'snacks', 18, 15, 4),
  (8, 'SN04', 'Banana chips', 'snacks', 15, 9, 2),
  (9, 'ST01', 'Pencil', 'stationery', 5, 100, 3),
  (10, 'ST02', 'Eraser', 'stationery', 8, 4, 3),
  (11, 'ST03', 'Notebook', 'stationery', 20, 18, 1),
  (12, 'DR05', 'Coconut water', 'drinks', 30, 5, 4),
  (13, 'SN05', 'Apple chips', 'snacks', 15, 20, 2),
  (14, 'SN06', 'Tea biscuits', 'snacks', 22, 11, 2);`;

const PRODUCTS_INFO: Line = {
  en: "Table products: id, code, name, category, price (baht), stock, supplier_id.",
  th: "ตาราง products: id, code, name, category, price (บาท), stock, supplier_id",
};

const L1_REF = "SELECT name, price\nFROM products\nWHERE category = 'snacks' AND price < 20\nORDER BY price, name;";
const L2_REF = "SELECT code, name\nFROM products\nWHERE code LIKE 'DR%' AND name LIKE '%tea%';";
const L3_REF = "SELECT COUNT(*), MIN(price), MAX(price), ROUND(AVG(price), 1), SUM(stock)\nFROM products\nWHERE category = 'drinks';";
const L4_REF = "SELECT name, price, ROUND(price * 1.1, 2)\nFROM products\nWHERE category = 'drinks' AND stock < 15;";
const L5_REF =
  "SELECT products.name, suppliers.name, suppliers.district\nFROM products\nJOIN suppliers ON products.supplier_id = suppliers.id\nWHERE products.stock < 10\nORDER BY suppliers.name, products.name;";

export const DATABASE_DEPOT: CodeLevelData[] = [
  {
    id: "g10-db-01-cheap-snacks",
    title: { en: "Cheap Snacks Shelf", th: "ชั้นขนมราคาประหยัด" },
    difficulty: 1,
    mode: "sql",
    learn: {
      title: { en: "SELECT, WHERE and a two-key ORDER BY", th: "SELECT, WHERE และ ORDER BY สองคีย์" },
      points: [
        { en: "SELECT picks columns. FROM names the table. WHERE keeps the rows that match.", th: "SELECT เลือกคอลัมน์ FROM บอกชื่อตาราง WHERE เก็บเฉพาะแถวที่ตรงเงื่อนไข" },
        { en: "ORDER BY price sorts smallest first (ASC). Add DESC for biggest first.", th: "ORDER BY price เรียงจากน้อยไปมาก (ASC) เติม DESC เพื่อเรียงจากมากไปน้อย" },
        { en: "ORDER BY price, name sorts by price; rows with the same price are then sorted by name.", th: "ORDER BY price, name เรียงตามราคาก่อน แถวที่ราคาเท่ากันจึงเรียงตามชื่อ" },
        { en: "< 20 means under 20. 20 itself is not included.", th: "< 20 แปลว่าน้อยกว่า 20 ไม่รวม 20" },
      ],
      example: "SELECT name, stock\nFROM products\nWHERE category = 'stationery'\nORDER BY stock DESC, name;",
    },
    task: {
      en: `${PRODUCTS_INFO.en}\nThe co-op shop wants a cheap snacks shelf. Show the name and price of every product in category 'snacks' that costs under 20 baht. Cheapest first; if two cost the same, sort them by name A to Z.`,
      th: `${PRODUCTS_INFO.th}\nร้านสหกรณ์โรงเรียนอยากจัดชั้นขนมราคาประหยัด แสดงชื่อ (name) และราคา (price) ของสินค้าหมวด 'snacks' ที่ราคาน้อยกว่า 20 บาท เรียงจากถูกไปแพง ถ้าราคาเท่ากันให้เรียงตามชื่อ A ถึง Z`,
    },
    setup: SHOP,
    starter: "SELECT name, price\nFROM products;\n",
    tests: [
      { kind: "rows", ordered: true, expect: [["Rice crackers", 12], ["Apple chips", 15], ["Banana chips", 15], ["Seaweed chips", 18]] },
      { kind: "rows", ordered: true, expect: [["Rice crackers", 12], ["Apple chips", 15], ["Banana chips", 15], ["Seaweed chips", 18]], hidden: true },
      {
        kind: "rows",
        ordered: true,
        pre: "INSERT INTO products VALUES (15, 'SN07', 'Cassava chips', 'snacks', 12, 30, 2), (16, 'DR06', 'Iced cocoa', 'drinks', 10, 9, 1); UPDATE products SET price = 20 WHERE id = 7; UPDATE products SET price = 19 WHERE id = 14;",
        expect: [["Cassava chips", 12], ["Rice crackers", 12], ["Apple chips", 15], ["Banana chips", 15], ["Tea biscuits", 19]],
        hidden: true,
      },
    ],
    optimalLines: 4,
    reference: L1_REF,
    wrongs: [
      "SELECT name, price FROM products WHERE category = 'snacks' AND price < 20 ORDER BY price;",
      "SELECT name, price FROM products WHERE category = 'snacks' AND price <= 20 ORDER BY price, name;",
      "SELECT name, price FROM products WHERE price < 20 ORDER BY price, name;",
    ],
    intro: {
      en: "Welcome to Database Depot! The school co-op shop keeps all its stock in a database. Let's ask it questions.",
      th: "ยินดีต้อนรับสู่คลังฐานข้อมูล! ร้านสหกรณ์โรงเรียนเก็บข้อมูลสินค้าทั้งหมดไว้ในฐานข้อมูล มาถามมันกัน",
    },
    win: { en: "The cheap snacks shelf is ready, in perfect order!", th: "ชั้นขนมราคาประหยัดพร้อมแล้ว เรียงลำดับเป๊ะ!" },
    lesson: {
      en: "WHERE filters rows. ORDER BY can take two columns: the second one only breaks ties.",
      th: "WHERE กรองแถว ORDER BY ใส่ได้สองคอลัมน์ โดยคอลัมน์ที่สองใช้ตัดสินเฉพาะแถวที่ค่าแรกเท่ากัน",
    },
    hints: [
      { en: "You need two conditions joined with AND: the category and the price.", th: "ต้องมีสองเงื่อนไขเชื่อมด้วย AND: หมวดสินค้าและราคา" },
      { en: "Apple chips and Banana chips both cost 15. ORDER BY price, name puts them A to Z.", th: "Apple chips กับ Banana chips ราคา 15 เท่ากัน ORDER BY price, name จะเรียงให้ตาม A ถึง Z" },
      same(L1_REF),
    ],
  },
  {
    id: "g10-db-02-wildcards",
    title: { en: "Tea Time Search", th: "ค้นหาเมนูชา" },
    difficulty: 2,
    mode: "sql",
    learn: {
      title: { en: "LIKE and wildcards", th: "LIKE และอักขระตัวแทน (wildcard)" },
      points: [
        { en: "LIKE matches text patterns. % means any number of characters, even none.", th: "LIKE ใช้จับคู่รูปแบบข้อความ % แทนตัวอักษรกี่ตัวก็ได้ หรือไม่มีเลยก็ได้" },
        { en: "_ means exactly one character: 'ST0_' matches ST01 and ST09.", th: "_ แทนตัวอักษรหนึ่งตัวพอดี: 'ST0_' ตรงกับ ST01 และ ST09" },
        { en: "'DR%' starts with DR. '%tea' ends with tea. '%tea%' has tea anywhere.", th: "'DR%' ขึ้นต้นด้วย DR ส่วน '%tea' ลงท้ายด้วย tea และ '%tea%' มีคำว่า tea ตรงไหนก็ได้" },
        { en: "In SQLite, LIKE ignores upper and lower case for English letters.", th: "ใน SQLite คำสั่ง LIKE ไม่สนตัวพิมพ์เล็กพิมพ์ใหญ่ของตัวอักษรภาษาอังกฤษ" },
      ],
      example: "SELECT name FROM products\nWHERE name LIKE '%chips' AND code LIKE 'SN0_';",
    },
    task: {
      en: `${PRODUCTS_INFO.en}\nA student wants a tea drink. Show the code and name of every product whose code starts with 'DR' and whose name contains 'tea' anywhere.`,
      th: `${PRODUCTS_INFO.th}\nนักเรียนคนหนึ่งอยากได้เครื่องดื่มชา แสดงรหัส (code) และชื่อ (name) ของสินค้าที่รหัสขึ้นต้นด้วย 'DR' และชื่อมีคำว่า 'tea' อยู่ตรงไหนก็ได้`,
    },
    setup: SHOP,
    starter: "SELECT code, name\nFROM products\nWHERE name = 'tea';\n",
    tests: [
      { kind: "rows", expect: [["DR01", "Thai tea"], ["DR02", "Green tea latte"], ["DR03", "Lemon tea"]] },
      { kind: "rows", expect: [["DR01", "Thai tea"], ["DR02", "Green tea latte"], ["DR03", "Lemon tea"]], hidden: true },
      {
        kind: "rows",
        pre: "INSERT INTO products VALUES (15, 'DR06', 'Teapot jelly drink', 'drinks', 18, 10, 1), (16, 'SN07', 'Milk tea candy', 'snacks', 10, 50, 2), (17, 'DR07', 'Iced coffee', 'drinks', 30, 7, 1);",
        expect: [["DR01", "Thai tea"], ["DR02", "Green tea latte"], ["DR03", "Lemon tea"], ["DR06", "Teapot jelly drink"]],
        hidden: true,
      },
    ],
    optimalLines: 3,
    reference: L2_REF,
    wrongs: [
      "SELECT code, name FROM products WHERE name LIKE '%tea%';",
      "SELECT code, name FROM products WHERE code LIKE 'DR%' AND name LIKE '%tea';",
      "SELECT code, name FROM products WHERE code LIKE 'DR' AND name LIKE '%tea%';",
    ],
    intro: {
      en: "Thai tea, lemon tea, green tea… Wildcards find them all without typing every name.",
      th: "ชาไทย ชามะนาว ชาเขียว… อักขระตัวแทนช่วยหาได้หมดโดยไม่ต้องพิมพ์ทุกชื่อ",
    },
    win: { en: "Every tea drink found. Tea biscuits stayed on the snack shelf!", th: "เจอเครื่องดื่มชาครบ ส่วนบิสกิตชาอยู่บนชั้นขนมเหมือนเดิม!" },
    lesson: {
      en: "LIKE with % and _ searches for patterns. Put % on the side where other text may appear.",
      th: "LIKE กับ % และ _ ใช้ค้นหารูปแบบ ใส่ % ไว้ฝั่งที่อาจมีข้อความอื่นอยู่",
    },
    hints: [
      { en: "= needs an exact match. Use LIKE with % instead.", th: "= ต้องตรงกันทุกตัวอักษร ให้ใช้ LIKE กับ % แทน" },
      { en: "Green tea latte has text after 'tea', so put % on both sides: '%tea%'. Then add AND code LIKE 'DR%'.", th: "Green tea latte มีข้อความต่อท้าย 'tea' จึงต้องใส่ % ทั้งสองข้าง: '%tea%' แล้วเติม AND code LIKE 'DR%'" },
      same(L2_REF),
    ],
  },
  {
    id: "g10-db-03-aggregates",
    title: { en: "Drinks Fridge Report", th: "รายงานตู้เครื่องดื่ม" },
    difficulty: 3,
    mode: "sql",
    learn: {
      title: { en: "Aggregate functions", th: "ฟังก์ชันสรุปผล (aggregate)" },
      points: [
        { en: "COUNT(*) counts rows. SUM adds up a column. AVG finds the mean.", th: "COUNT(*) นับจำนวนแถว SUM รวมค่าในคอลัมน์ AVG หาค่าเฉลี่ย" },
        { en: "MIN and MAX find the smallest and biggest value.", th: "MIN และ MAX หาค่าที่น้อยที่สุดและมากที่สุด" },
        { en: "WHERE runs first, so the functions only see the matching rows.", th: "WHERE ทำงานก่อน ฟังก์ชันสรุปผลจึงเห็นเฉพาะแถวที่ตรงเงื่อนไข" },
        { en: "ROUND(x, 1) keeps one decimal place: ROUND(24.67, 1) is 24.7.", th: "ROUND(x, 1) เก็บทศนิยมหนึ่งตำแหน่ง: ROUND(24.67, 1) ได้ 24.7" },
      ],
      example: "SELECT COUNT(*), SUM(stock), ROUND(AVG(price), 1)\nFROM products\nWHERE category = 'stationery';",
    },
    task: {
      en: `${PRODUCTS_INFO.en}\nWrite a one-row report for category 'drinks'. Show five values in this order: how many products, the lowest price, the highest price, the average price rounded to 1 decimal place, and the total stock.`,
      th: `${PRODUCTS_INFO.th}\nเขียนรายงานหนึ่งแถวของหมวด 'drinks' แสดงห้าค่าตามลำดับนี้: จำนวนสินค้า ราคาต่ำสุด ราคาสูงสุด ราคาเฉลี่ยปัดเป็นทศนิยม 1 ตำแหน่ง และจำนวนสต็อกรวม`,
    },
    setup: SHOP,
    starter: "SELECT COUNT(*)\nFROM products;\n",
    tests: [
      { kind: "rows", expect: [[5, 15, 35, 25, 95]] },
      { kind: "rows", expect: [[5, 15, 35, 25, 95]], hidden: true },
      {
        kind: "rows",
        pre: "INSERT INTO products VALUES (15, 'DR06', 'Iced cocoa', 'drinks', 23, 9, 1); UPDATE products SET stock = 50 WHERE id = 4;",
        expect: [[6, 15, 35, 24.7, 114]],
        hidden: true,
      },
    ],
    optimalLines: 3,
    reference: L3_REF,
    wrongs: [
      "SELECT COUNT(*), MIN(price), MAX(price), AVG(price), SUM(stock) FROM products WHERE category = 'drinks';",
      "SELECT COUNT(*), MIN(price), MAX(price), ROUND(AVG(price), 1), SUM(price) FROM products WHERE category = 'drinks';",
      "SELECT COUNT(*), MIN(price), MAX(price), ROUND(AVG(price), 1), SUM(stock) FROM products;",
    ],
    intro: {
      en: "The head teacher asks: how is the drinks fridge doing? Summarise it in one row.",
      th: "ผู้อำนวยการถามว่า ตู้เครื่องดื่มเป็นอย่างไรบ้าง? สรุปให้ในแถวเดียว",
    },
    win: { en: "Five facts in one line. That's a real report!", th: "ห้าข้อมูลในบรรทัดเดียว รายงานของจริงเลย!" },
    lesson: {
      en: "Aggregate functions turn many rows into one answer. WHERE chooses which rows they summarise.",
      th: "ฟังก์ชันสรุปผลเปลี่ยนหลายแถวให้เป็นคำตอบเดียว WHERE เป็นตัวเลือกว่าจะสรุปแถวไหน",
    },
    hints: [
      { en: "Put all five functions after SELECT, separated by commas.", th: "ใส่ฟังก์ชันทั้งห้าหลัง SELECT คั่นด้วยจุลภาค" },
      { en: "The average needs ROUND(AVG(price), 1). The total stock is SUM(stock), not SUM(price).", th: "ค่าเฉลี่ยต้องใช้ ROUND(AVG(price), 1) ส่วนสต็อกรวมคือ SUM(stock) ไม่ใช่ SUM(price)" },
      same(L3_REF),
    ],
  },
  {
    id: "g10-db-04-update-preview",
    title: { en: "Price Rise Preview", th: "ดูก่อนขึ้นราคา" },
    difficulty: 4,
    mode: "sql",
    learn: {
      title: { en: "INSERT, UPDATE and DELETE", th: "INSERT, UPDATE และ DELETE" },
      points: [
        { en: "INSERT INTO products VALUES (…) adds a new row.", th: "INSERT INTO products VALUES (…) เพิ่มแถวใหม่" },
        { en: "UPDATE products SET price = price * 1.1 WHERE … changes only the rows that match.", th: "UPDATE products SET price = price * 1.1 WHERE … เปลี่ยนเฉพาะแถวที่ตรงเงื่อนไข" },
        { en: "DELETE FROM products WHERE … removes rows. Forget the WHERE and every row is gone!", th: "DELETE FROM products WHERE … ลบแถว ถ้าลืม WHERE ทุกแถวจะหายหมด!" },
        { en: "Safe habit: first run a SELECT with the same WHERE, to see exactly which rows will change.", th: "นิสัยที่ปลอดภัย: รัน SELECT ที่มี WHERE เดียวกันก่อน เพื่อดูว่าแถวไหนจะถูกเปลี่ยน" },
      ],
      example: "-- Before: DELETE FROM products WHERE stock = 0;\nSELECT name FROM products WHERE stock = 0;",
    },
    task: {
      en: `${PRODUCTS_INFO.en}\nThe manager will run:\nUPDATE products SET price = price * 1.1 WHERE category = 'drinks' AND stock < 15;\nPreview it first. Show name, the current price, and the new price (price × 1.1, rounded to 2 decimal places) for exactly the rows this UPDATE will change.`,
      th: `${PRODUCTS_INFO.th}\nผู้จัดการจะรันคำสั่ง:\nUPDATE products SET price = price * 1.1 WHERE category = 'drinks' AND stock < 15;\nดูผลก่อน แสดงชื่อ ราคาปัจจุบัน และราคาใหม่ (price × 1.1 ปัดเป็นทศนิยม 2 ตำแหน่ง) ของแถวที่ UPDATE นี้จะเปลี่ยนเท่านั้น`,
    },
    setup: SHOP,
    starter: "SELECT name, price\nFROM products\nWHERE category = 'drinks';\n",
    tests: [
      { kind: "rows", expect: [["Green tea latte", 35, 38.5], ["Lemon tea", 20, 22], ["Coconut water", 30, 33]] },
      { kind: "rows", expect: [["Green tea latte", 35, 38.5], ["Lemon tea", 20, 22], ["Coconut water", 30, 33]], hidden: true },
      {
        kind: "rows",
        pre: "INSERT INTO products VALUES (15, 'DR06', 'Iced cocoa', 'drinks', 27, 15, 1), (16, 'DR07', 'Orange juice', 'drinks', 19, 3, 4), (17, 'SN07', 'Cassava chips', 'snacks', 14, 2, 2); UPDATE products SET stock = 20 WHERE id = 2;",
        expect: [["Lemon tea", 20, 22], ["Coconut water", 30, 33], ["Orange juice", 19, 20.9]],
        hidden: true,
      },
    ],
    optimalLines: 3,
    reference: L4_REF,
    wrongs: [
      "SELECT name, price, ROUND(price * 1.1, 2) FROM products WHERE category = 'drinks' OR stock < 15;",
      "SELECT name, price, ROUND(price * 1.1, 2) FROM products WHERE category = 'drinks' AND stock <= 15;",
      "SELECT name, price, ROUND(price * 0.1, 2) FROM products WHERE category = 'drinks' AND stock < 15;",
    ],
    intro: {
      en: "Changing data cannot be undone easily. Smart database users look before they leap!",
      th: "การแก้ข้อมูลย้อนกลับได้ยาก คนใช้ฐานข้อมูลเก่งๆ จะดูก่อนลงมือเสมอ!",
    },
    win: { en: "You know exactly which prices will rise. Safe to run!", th: "รู้แน่ชัดแล้วว่าราคาไหนจะขึ้น รันได้อย่างปลอดภัย!" },
    lesson: {
      en: "UPDATE and DELETE change every row their WHERE matches. Test the WHERE with a SELECT first.",
      th: "UPDATE และ DELETE เปลี่ยนทุกแถวที่ WHERE จับได้ ทดสอบ WHERE ด้วย SELECT ก่อนเสมอ",
    },
    hints: [
      { en: "Copy the WHERE from the UPDATE exactly. Both conditions must be true.", th: "คัดลอก WHERE จากคำสั่ง UPDATE มาให้ตรง ต้องจริงทั้งสองเงื่อนไข" },
      { en: "The new price is a calculated column: ROUND(price * 1.1, 2).", th: "ราคาใหม่เป็นคอลัมน์ที่คำนวณ: ROUND(price * 1.1, 2)" },
      same(L4_REF),
    ],
  },
  {
    id: "g10-db-05-reorder-join",
    title: { en: "Reorder Run", th: "รอบสั่งของเข้าร้าน" },
    difficulty: 5,
    boss: true,
    mode: "sql",
    learn: {
      title: { en: "Primary keys, foreign keys and JOIN", th: "คีย์หลัก คีย์นอก และ JOIN" },
      points: [
        { en: "A primary key is unique for every row: suppliers.id names one supplier.", th: "คีย์หลัก (primary key) ไม่ซ้ำกันในแต่ละแถว: suppliers.id ระบุผู้จำหน่ายได้รายเดียว" },
        { en: "A foreign key points to a primary key in another table: products.supplier_id → suppliers.id.", th: "คีย์นอก (foreign key) ชี้ไปยังคีย์หลักของอีกตาราง: products.supplier_id → suppliers.id" },
        { en: "JOIN … ON products.supplier_id = suppliers.id matches each product to its supplier.", th: "JOIN … ON products.supplier_id = suppliers.id จับคู่สินค้าแต่ละตัวกับผู้จำหน่ายของมัน" },
        { en: "Both tables have a name column, so write table.column: products.name, suppliers.name.", th: "ทั้งสองตารางมีคอลัมน์ name จึงต้องเขียน ตาราง.คอลัมน์: products.name, suppliers.name" },
      ],
      example: "SELECT products.code, suppliers.district\nFROM products\nJOIN suppliers ON products.supplier_id = suppliers.id\nWHERE products.category = 'stationery';",
    },
    task: {
      en: `${PRODUCTS_INFO.en}\nTable suppliers: id, name, district. products.supplier_id is a foreign key to suppliers.id.\nMake the reorder list: every product with stock under 10. Show the product name, its supplier's name and the supplier's district. Sort by supplier name A to Z, then by product name A to Z.`,
      th: `${PRODUCTS_INFO.th}\nตาราง suppliers: id, name, district โดย products.supplier_id เป็นคีย์นอกที่ชี้ไปยัง suppliers.id\nทำรายการสั่งของ: สินค้าทุกตัวที่สต็อกน้อยกว่า 10 แสดงชื่อสินค้า ชื่อผู้จำหน่าย และเขต (district) ของผู้จำหน่าย เรียงตามชื่อผู้จำหน่าย A ถึง Z แล้วตามชื่อสินค้า A ถึง Z`,
    },
    setup: SHOP,
    starter: "SELECT products.name, products.stock\nFROM products\nWHERE products.stock < 10;\n",
    tests: [
      {
        kind: "rows",
        ordered: true,
        expect: [
          ["Coconut water", "Golden Farm", "Nonthaburi"],
          ["Dried mango", "Golden Farm", "Nonthaburi"],
          ["Banana chips", "Krob Krob Snacks", "Chatuchak"],
          ["Lemon tea", "Krob Krob Snacks", "Chatuchak"],
          ["Eraser", "Paper Plus", "Bang Kapi"],
        ],
      },
      {
        kind: "rows",
        ordered: true,
        expect: [
          ["Coconut water", "Golden Farm", "Nonthaburi"],
          ["Dried mango", "Golden Farm", "Nonthaburi"],
          ["Banana chips", "Krob Krob Snacks", "Chatuchak"],
          ["Lemon tea", "Krob Krob Snacks", "Chatuchak"],
          ["Eraser", "Paper Plus", "Bang Kapi"],
        ],
        hidden: true,
      },
      {
        kind: "rows",
        ordered: true,
        pre: "INSERT INTO suppliers VALUES (5, 'Ayutthaya Farm', 'Ayutthaya'); INSERT INTO products VALUES (15, 'SN07', 'Durian chips', 'snacks', 40, 3, 5), (16, 'ST04', 'Ruler', 'stationery', 10, 10, 3); UPDATE products SET stock = 2 WHERE id = 9;",
        expect: [
          ["Durian chips", "Ayutthaya Farm", "Ayutthaya"],
          ["Coconut water", "Golden Farm", "Nonthaburi"],
          ["Dried mango", "Golden Farm", "Nonthaburi"],
          ["Banana chips", "Krob Krob Snacks", "Chatuchak"],
          ["Lemon tea", "Krob Krob Snacks", "Chatuchak"],
          ["Eraser", "Paper Plus", "Bang Kapi"],
          ["Pencil", "Paper Plus", "Bang Kapi"],
        ],
        hidden: true,
      },
    ],
    optimalLines: 5,
    reference: L5_REF,
    wrongs: [
      "SELECT products.name, suppliers.name, suppliers.district FROM products JOIN suppliers ON products.id = suppliers.id WHERE products.stock < 10 ORDER BY suppliers.name, products.name;",
      "SELECT products.name, suppliers.name, suppliers.district FROM products JOIN suppliers ON products.supplier_id = suppliers.id WHERE products.stock < 10 ORDER BY suppliers.name;",
      "SELECT products.name, suppliers.name, suppliers.district FROM products JOIN suppliers ON products.supplier_id = suppliers.id WHERE products.stock <= 10 ORDER BY suppliers.name, products.name;",
    ],
    intro: {
      en: "Boss time! Shelves are emptying. Link the two tables to see who to call for each product.",
      th: "ด่านบอส! ของบนชั้นเริ่มหมด เชื่อมสองตารางเพื่อดูว่าต้องโทรหาใครสำหรับสินค้าแต่ละตัว",
    },
    win: { en: "The reorder list is ready. Every supplier knows what to send!", th: "รายการสั่งของพร้อมแล้ว ผู้จำหน่ายทุกรายรู้ว่าต้องส่งอะไร!" },
    lesson: {
      en: "A foreign key links a row to a primary key in another table. JOIN on that link to combine the data.",
      th: "คีย์นอกเชื่อมแถวไปยังคีย์หลักในอีกตาราง ใช้ JOIN บนจุดเชื่อมนั้นเพื่อรวมข้อมูลเข้าด้วยกัน",
    },
    hints: [
      { en: "Add JOIN suppliers ON products.supplier_id = suppliers.id after FROM products.", th: "เติม JOIN suppliers ON products.supplier_id = suppliers.id ต่อจาก FROM products" },
      { en: "Choose products.name, suppliers.name, suppliers.district, then ORDER BY suppliers.name, products.name.", th: "เลือก products.name, suppliers.name, suppliers.district แล้ว ORDER BY suppliers.name, products.name" },
      same(L5_REF),
    ],
  },
];
