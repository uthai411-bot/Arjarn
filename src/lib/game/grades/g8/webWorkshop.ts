// Grade 8 · Island 8 · Web Workshop: HTML headings, paragraphs, lists, links, images with
// alt text, tables and a simple form. Judged by `html` checks on the parsed page
// (src/lib/game/python/harness.ts); the preview is a sandboxed iframe, so no scripts run.
import type { CodeLevelData } from "../../codeLevels";

const CANTEEN =
  "<h1>School Canteen</h1>\n<h2>Today's Menu</h2>\n<p>Pad kra pao with a fried egg: 40 baht.</p>\n<p>Mango sticky rice: 30 baht.</p>";

const CLUBS =
  '<h1>Grade 8 Clubs</h1>\n<ul>\n  <li><a href="robots.html">Robot Club</a></li>\n  <li><a href="football.html">Football Club</a></li>\n  <li><a href="art.html">Art Club</a></li>\n</ul>\n<h2>How to join</h2>\n<ol>\n  <li>Pick a club</li>\n  <li>Ask your teacher for a form</li>\n  <li>Come to the first meeting</li>\n</ol>';

const STALL =
  '<h1>Auntie Noi\'s Noodles</h1>\n<img src="noodles.jpg" alt="A bowl of boat noodles">\n<table>\n  <tr><th>Dish</th><th>Price</th></tr>\n  <tr><td>Boat noodles</td><td>20 baht</td></tr>\n  <tr><td>Tom yum noodles</td><td>50 baht</td></tr>\n  <tr><td>Iced tea</td><td>15 baht</td></tr>\n</table>';

const VOTE =
  '<h2>Vote for the class party snack</h2>\n<form>\n  <label for="snack">Snack</label>\n  <input type="text" id="snack" name="snack">\n  <label for="boxes">How many boxes?</label>\n  <input type="number" id="boxes" name="boxes">\n  <button type="submit">Vote</button>\n</form>';

const KRATHONG =
  '<h1>Loy Krathong Night</h1>\n<p>Join us at the school pond on the full moon night.</p>\n<img src="krathong.jpg" alt="A banana-leaf krathong with a candle">\n<h2>Bring with you</h2>\n<ul>\n  <li>Your krathong</li>\n  <li>A candle</li>\n  <li>A kind wish</li>\n</ul>\n<h2>Timetable</h2>\n<table>\n  <tr><th>Time</th><th>Event</th></tr>\n  <tr><td>18:00</td><td>Krathong contest</td></tr>\n  <tr><td>19:30</td><td>Floating at the pond</td></tr>\n</table>\n<p><a href="map.html">Map to the pond</a></p>\n<form>\n  <label for="wish">My wish</label>\n  <input type="text" id="wish" name="wish">\n  <button>Send wish</button>\n</form>';

export const WEB_WORKSHOP: CodeLevelData[] = [
  {
    id: "g8-web-01-headings",
    title: { en: "Canteen Menu Page", th: "หน้าเมนูโรงอาหาร" },
    difficulty: 1,
    mode: "html",
    learn: {
      title: { en: "Tags build a web page", th: "แท็กสร้างหน้าเว็บ" },
      points: [
        { en: "HTML uses tags in angle brackets. Most come in pairs: <p> opens and </p> closes.", th: "HTML ใช้แท็กในวงเล็บแหลม ส่วนใหญ่มาเป็นคู่: <p> เปิด และ </p> ปิด" },
        { en: "<h1> is the biggest heading, for the page title. Use only one. <h2> is for sections.", th: "<h1> คือหัวข้อใหญ่สุด ใช้เป็นชื่อหน้า มีได้อันเดียว ส่วน <h2> ใช้กับหัวข้อย่อย" },
        { en: "<p> is a paragraph: a block of normal text.", th: "<p> คือย่อหน้า ใช้กับข้อความทั่วไป" },
      ],
      example: "<h1>Football Day</h1>\n<h2>Teams</h2>\n<p>Red plays Blue at 9:00.</p>",
    },
    task: {
      en: "Make the canteen page:\n- one <h1> that says School Canteen\n- an <h2> that says Today's Menu\n- at least two <p> paragraphs, one dish in each",
      th: "สร้างหน้าโรงอาหาร:\n- <h1> หนึ่งอันที่เขียนว่า School Canteen\n- <h2> ที่เขียนว่า Today's Menu\n- ย่อหน้า <p> อย่างน้อย 2 ย่อหน้า ย่อหน้าละหนึ่งเมนู",
    },
    starter: "<h1>School Canteen</h1>\n<!-- Add an h2 and two paragraphs below -->\n",
    tests: [
      { kind: "html", check: { tag: "h1", count: 1 }, label: { en: "Exactly one <h1>", th: "มี <h1> พอดีหนึ่งอัน" } },
      { kind: "html", check: { tag: "h1", text: "School Canteen" }, label: { en: "<h1> says School Canteen", th: "<h1> เขียนว่า School Canteen" } },
      { kind: "html", check: { tag: "h2", text: "Menu" }, label: { en: "An <h2> for Today's Menu", th: "มี <h2> สำหรับ Today's Menu" } },
      { kind: "html", check: { tag: "p", minCount: 2 }, label: { en: "At least two <p> paragraphs", th: "มี <p> อย่างน้อย 2 ย่อหน้า" } },
    ],
    optimalLines: 4,
    reference: CANTEEN + "\n",
    wrongs: [
      "<h1>School Canteen</h1>\n<h3>Today's Menu</h3>\n<p>Pad kra pao with a fried egg: 40 baht.</p>\n<p>Mango sticky rice: 30 baht.</p>\n",
      "<h1>School Canteen</h1>\n<h1>Today's Menu</h1>\n<p>Pad kra pao with a fried egg: 40 baht.</p>\n<p>Mango sticky rice: 30 baht.</p>\n",
      "<h1>School Canteen</h1>\n<h2>Today's Menu</h2>\n<p>Pad kra pao with a fried egg: 40 baht. Mango sticky rice: 30 baht.</p>\n",
    ],
    intro: {
      en: "Welcome to Web Workshop! Every web page is built from tags. Let's make a page for the school canteen.",
      th: "ยินดีต้อนรับสู่โรงงานเว็บ! ทุกหน้าเว็บสร้างจากแท็ก มาทำหน้าเว็บให้โรงอาหารของโรงเรียนกัน",
    },
    win: { en: "Your first web page is live in the preview!", th: "หน้าเว็บแรกของเราขึ้นในหน้าตัวอย่างแล้ว!" },
    lesson: {
      en: "One <h1> for the title, <h2> for sections, and <p> for each paragraph. Open a tag, then close it.",
      th: "<h1> หนึ่งอันสำหรับชื่อหน้า <h2> สำหรับหัวข้อย่อย และ <p> สำหรับแต่ละย่อหน้า เปิดแท็กแล้วต้องปิดด้วย",
    },
    hints: [
      { en: "Under the <h1>, add <h2>Today's Menu</h2>.", th: "ใต้ <h1> ให้เพิ่ม <h2>Today's Menu</h2>" },
      { en: "Each dish goes in its own <p>...</p>, so you need two of them.", th: "แต่ละเมนูอยู่ใน <p>...</p> ของตัวเอง จึงต้องมี 2 อัน" },
      { en: CANTEEN, th: CANTEEN },
    ],
  },
  {
    id: "g8-web-02-lists-links",
    title: { en: "Club Menu", th: "เมนูชมรม" },
    difficulty: 2,
    mode: "html",
    learn: {
      title: { en: "Lists and links", th: "รายการและลิงก์" },
      points: [
        { en: "<ul> is a bullet list. <ol> is a numbered list, for steps in order.", th: "<ul> คือรายการแบบจุด ส่วน <ol> คือรายการแบบตัวเลข ใช้กับขั้นตอนที่มีลำดับ" },
        { en: "Every item goes in <li>...</li>, inside the <ul> or <ol>.", th: "ทุกรายการอยู่ใน <li>...</li> ซึ่งต้องอยู่ข้างใน <ul> หรือ <ol>" },
        { en: '<a href="page.html">text</a> makes a link. href is where it goes; the text is what you click.', th: '<a href="page.html">ข้อความ</a> สร้างลิงก์ href คือปลายทาง ส่วนข้อความคือสิ่งที่กด' },
      ],
      example: '<ul>\n  <li><a href="songkran.html">Songkran</a></li>\n</ul>\n<ol>\n  <li>Wash</li>\n  <li>Dry</li>\n</ol>',
    },
    task: {
      en: "Make the clubs page:\n- a <ul> bullet list with 3 clubs, each one a link: Robot Club → robots.html, Football Club → football.html, Art Club → art.html\n- an <ol> numbered list with 3 steps for joining",
      th: "สร้างหน้าชมรม:\n- รายการ <ul> มี 3 ชมรม แต่ละอันเป็นลิงก์: Robot Club → robots.html, Football Club → football.html, Art Club → art.html\n- รายการ <ol> มี 3 ขั้นตอนการสมัคร",
    },
    starter: "<h1>Grade 8 Clubs</h1>\n<ul>\n  <li>Robot Club</li>\n</ul>\n",
    tests: [
      { kind: "html", check: { tag: "li", inside: "ul", minCount: 3 }, label: { en: "3 items inside the <ul>", th: "มี 3 รายการอยู่ใน <ul>" } },
      { kind: "html", check: { tag: "a", inside: "li", attr: { href: "*" }, minCount: 3 }, label: { en: "3 links with href in the list", th: "มีลิงก์ที่มี href 3 อันในรายการ" } },
      { kind: "html", check: { tag: "a", attr: { href: "robots.html" }, text: "Robot" }, label: { en: "Robot Club links to robots.html", th: "Robot Club ลิงก์ไป robots.html" } },
      { kind: "html", check: { tag: "a", attr: { href: "art.html" }, text: "Art" }, label: { en: "Art Club links to art.html", th: "Art Club ลิงก์ไป art.html" } },
      { kind: "html", check: { tag: "li", inside: "ol", minCount: 3 }, label: { en: "3 steps inside an <ol>", th: "มี 3 ขั้นตอนอยู่ใน <ol>" } },
    ],
    optimalLines: 12,
    reference: CLUBS + "\n",
    wrongs: [
      '<h1>Grade 8 Clubs</h1>\n<ul>\n  <li><a>Robot Club</a></li>\n  <li><a>Football Club</a></li>\n  <li><a>Art Club</a></li>\n</ul>\n<ol>\n  <li>Pick a club</li>\n  <li>Ask your teacher for a form</li>\n  <li>Come to the first meeting</li>\n</ol>\n',
      '<h1>Grade 8 Clubs</h1>\n<li><a href="robots.html">Robot Club</a></li>\n<li><a href="football.html">Football Club</a></li>\n<li><a href="art.html">Art Club</a></li>\n<ol>\n  <li>Pick a club</li>\n  <li>Ask your teacher for a form</li>\n  <li>Come to the first meeting</li>\n</ol>\n',
      '<h1>Grade 8 Clubs</h1>\n<ul>\n  <li><a href="robots.html">Robot Club</a></li>\n  <li><a href="football.html">Football Club</a></li>\n  <li><a href="art.html">Art Club</a></li>\n</ul>\n<ul>\n  <li>Pick a club</li>\n  <li>Ask your teacher for a form</li>\n  <li>Come to the first meeting</li>\n</ul>\n',
    ],
    intro: {
      en: "The school wants a clubs page. Lists keep it tidy, and links take students to each club.",
      th: "โรงเรียนอยากได้หน้าชมรม รายการทำให้เป็นระเบียบ และลิงก์พานักเรียนไปหน้าของแต่ละชมรม",
    },
    win: { en: "Click, click, click: every club is one tap away!", th: "คลิก คลิก คลิก ทุกชมรมอยู่ห่างแค่แตะเดียว!" },
    lesson: {
      en: "<ul> for bullets, <ol> for steps, <li> for each item. A link needs href, or it goes nowhere.",
      th: "<ul> สำหรับรายการจุด <ol> สำหรับขั้นตอน <li> สำหรับแต่ละรายการ ลิงก์ต้องมี href ไม่งั้นไปไหนไม่ได้",
    },
    hints: [
      { en: "Put each link inside an <li>: <li><a href=\"robots.html\">Robot Club</a></li>.", th: "ใส่ลิงก์ไว้ใน <li>: <li><a href=\"robots.html\">Robot Club</a></li>" },
      { en: "The joining steps happen in order, so they need <ol>, not <ul>.", th: "ขั้นตอนการสมัครมีลำดับ จึงต้องใช้ <ol> ไม่ใช่ <ul>" },
      { en: CLUBS, th: CLUBS },
    ],
  },
  {
    id: "g8-web-03-image-table",
    title: { en: "Noodle Stall Board", th: "ป้ายร้านก๋วยเตี๋ยว" },
    difficulty: 3,
    mode: "html",
    learn: {
      title: { en: "Pictures and tables", th: "รูปภาพและตาราง" },
      points: [
        { en: '<img src="pic.jpg" alt="..."> shows a picture. It has no closing tag.', th: '<img src="pic.jpg" alt="..."> แสดงรูปภาพ และไม่มีแท็กปิด' },
        { en: "alt describes the picture for people who cannot see it. It also shows if the picture is missing.", th: "alt อธิบายรูปให้คนที่มองไม่เห็นรูป และจะแสดงแทนเมื่อรูปหาย" },
        { en: "A <table> is made of rows <tr>. Header cells are <th>; normal cells are <td>.", th: "<table> ประกอบด้วยแถว <tr> ช่องหัวตารางคือ <th> ช่องธรรมดาคือ <td>" },
      ],
      example: '<img src="elephant.jpg" alt="An elephant in a river">\n<table>\n  <tr><th>Day</th><th>Weather</th></tr>\n  <tr><td>Mon</td><td>Sunny</td></tr>\n</table>',
    },
    task: {
      en: 'Make the noodle stall board:\n- an <img> with src="noodles.jpg" and alt text that describes it\n- a <table> with a header row (Dish, Price in <th>) and 3 dish rows',
      th: 'สร้างป้ายร้านก๋วยเตี๋ยว:\n- <img> ที่มี src="noodles.jpg" และ alt ที่อธิบายรูป\n- <table> ที่มีแถวหัว (Dish, Price ใน <th>) และ 3 แถวเมนู',
    },
    starter: "<h1>Auntie Noi's Noodles</h1>\n<!-- picture here -->\n<table>\n</table>\n",
    tests: [
      { kind: "html", check: { tag: "img", attr: { src: "noodles.jpg" } }, label: { en: "Picture shows noodles.jpg", th: "รูปแสดง noodles.jpg" } },
      { kind: "html", check: { tag: "img", attr: { alt: "*" } }, label: { en: "Picture has alt text", th: "รูปมีข้อความ alt" } },
      { kind: "html", check: { tag: "th", inside: "table", count: 2 }, label: { en: "2 header cells <th>", th: "มีช่องหัวตาราง <th> 2 ช่อง" } },
      { kind: "html", check: { tag: "tr", inside: "table", count: 4 }, label: { en: "4 rows: 1 header + 3 dishes", th: "4 แถว: หัว 1 + เมนู 3" } },
      { kind: "html", check: { tag: "td", inside: "tr", minCount: 6 }, label: { en: "6 data cells <td>", th: "มีช่องข้อมูล <td> 6 ช่อง" } },
    ],
    optimalLines: 8,
    reference: STALL + "\n",
    wrongs: [
      '<h1>Auntie Noi\'s Noodles</h1>\n<img src="noodles.jpg">\n<table>\n  <tr><th>Dish</th><th>Price</th></tr>\n  <tr><td>Boat noodles</td><td>20 baht</td></tr>\n  <tr><td>Tom yum noodles</td><td>50 baht</td></tr>\n  <tr><td>Iced tea</td><td>15 baht</td></tr>\n</table>\n',
      '<h1>Auntie Noi\'s Noodles</h1>\n<img src="noodles.jpg" alt="A bowl of boat noodles">\n<table>\n  <tr><td>Dish</td><td>Price</td></tr>\n  <tr><td>Boat noodles</td><td>20 baht</td></tr>\n  <tr><td>Tom yum noodles</td><td>50 baht</td></tr>\n  <tr><td>Iced tea</td><td>15 baht</td></tr>\n</table>\n',
      '<h1>Auntie Noi\'s Noodles</h1>\n<img src="noodles.jpg" alt="A bowl of boat noodles">\n<tr><th>Dish</th><th>Price</th></tr>\n<tr><td>Boat noodles</td><td>20 baht</td></tr>\n<tr><td>Tom yum noodles</td><td>50 baht</td></tr>\n<tr><td>Iced tea</td><td>15 baht</td></tr>\n',
    ],
    intro: {
      en: "Auntie Noi wants a web board for her noodle stall: a picture on top and a clear price table.",
      th: "ป้าน้อยอยากได้ป้ายเว็บของร้านก๋วยเตี๋ยว มีรูปข้างบนและตารางราคาที่อ่านง่าย",
    },
    win: { en: "Customers can see the noodles and every price!", th: "ลูกค้าเห็นทั้งก๋วยเตี๋ยวและราคาทุกเมนูแล้ว!" },
    lesson: {
      en: "Every <img> needs src and helpful alt text. Tables are rows of cells: <th> for headers, <td> for data.",
      th: "ทุก <img> ต้องมี src และ alt ที่มีประโยชน์ ตารางคือแถวของช่อง: <th> สำหรับหัว <td> สำหรับข้อมูล",
    },
    hints: [
      { en: 'Add <img src="noodles.jpg" alt="A bowl of boat noodles"> under the heading. The picture file is not here, so the preview shows the alt text.', th: 'เพิ่ม <img src="noodles.jpg" alt="A bowl of boat noodles"> ใต้หัวข้อ ไฟล์รูปไม่มีจริง หน้าตัวอย่างจึงแสดงข้อความ alt แทน' },
      { en: "Row 1 is <tr><th>Dish</th><th>Price</th></tr>. Then 3 rows of <td> cells.", th: "แถวแรกคือ <tr><th>Dish</th><th>Price</th></tr> แล้วต่อด้วย 3 แถวที่ใช้ <td>" },
      { en: STALL, th: STALL },
    ],
  },
  {
    id: "g8-web-04-form",
    title: { en: "Snack Vote Form", th: "ฟอร์มโหวตขนม" },
    difficulty: 4,
    mode: "html",
    learn: {
      title: { en: "Forms collect answers", th: "ฟอร์มใช้รับคำตอบ" },
      points: [
        { en: "<form> holds the boxes people fill in. Everything to send goes inside it.", th: "<form> เก็บช่องที่ให้คนกรอก ทุกอย่างที่จะส่งต้องอยู่ข้างใน" },
        { en: '<input type="text" name="..."> is a text box. type="number" only takes numbers.', th: '<input type="text" name="..."> คือช่องกรอกข้อความ ส่วน type="number" รับเฉพาะตัวเลข' },
        { en: '<label for="id"> names a box. Its for matches the input\'s id, so tapping the label picks the box.', th: '<label for="id"> บอกชื่อช่อง ค่า for ต้องตรงกับ id ของ input กดที่ป้ายแล้วจะเลือกช่องนั้น' },
        { en: "<button> sends the form. Never make forms that ask for passwords or home addresses.", th: "<button> ใช้ส่งฟอร์ม และอย่าทำฟอร์มที่ขอรหัสผ่านหรือที่อยู่บ้าน" },
      ],
      example: '<form>\n  <label for="team">Team</label>\n  <input type="text" id="team" name="team">\n  <button>Cheer</button>\n</form>',
    },
    task: {
      en: 'Make the snack vote form. Inside one <form>:\n- a label "Snack" and a text box with id and name "snack"\n- a label "How many boxes?" and a number box with id and name "boxes"\n- a button that says Vote',
      th: 'สร้างฟอร์มโหวตขนม ภายใน <form> เดียว:\n- ป้าย "Snack" และช่องข้อความที่มี id และ name เป็น "snack"\n- ป้าย "How many boxes?" และช่องตัวเลขที่มี id และ name เป็น "boxes"\n- ปุ่มที่เขียนว่า Vote',
    },
    starter: "<h2>Vote for the class party snack</h2>\n<form>\n</form>\n",
    tests: [
      { kind: "html", check: { tag: "form", count: 1 }, label: { en: "Exactly one <form>", th: "มี <form> พอดีหนึ่งอัน" } },
      { kind: "html", check: { tag: "input", inside: "form", attr: { type: "text", name: "snack" } }, label: { en: "Text box named snack in the form", th: "ช่องข้อความชื่อ snack อยู่ในฟอร์ม" } },
      { kind: "html", check: { tag: "input", inside: "form", attr: { type: "number", name: "boxes" } }, label: { en: "Number box named boxes in the form", th: "ช่องตัวเลขชื่อ boxes อยู่ในฟอร์ม" } },
      { kind: "html", check: { tag: "label", inside: "form", attr: { for: "snack" } }, label: { en: "A label for the snack box", th: "มีป้ายสำหรับช่อง snack" } },
      { kind: "html", check: { tag: "label", inside: "form", attr: { for: "boxes" } }, label: { en: "A label for the boxes box", th: "มีป้ายสำหรับช่อง boxes" } },
      { kind: "html", check: { tag: "button", inside: "form", text: "Vote" }, label: { en: "A Vote button in the form", th: "มีปุ่ม Vote อยู่ในฟอร์ม" } },
    ],
    optimalLines: 8,
    reference: VOTE + "\n",
    wrongs: [
      '<h2>Vote for the class party snack</h2>\n<form>\n</form>\n<label for="snack">Snack</label>\n<input type="text" id="snack" name="snack">\n<label for="boxes">How many boxes?</label>\n<input type="number" id="boxes" name="boxes">\n<button type="submit">Vote</button>\n',
      '<h2>Vote for the class party snack</h2>\n<form>\n  <label for="snack">Snack</label>\n  <input type="text" id="snack" name="snack">\n  <label for="boxes">How many boxes?</label>\n  <input type="text" id="boxes" name="boxes">\n  <button type="submit">Vote</button>\n</form>\n',
      '<h2>Vote for the class party snack</h2>\n<form>\n  <label>Snack</label>\n  <input type="text" name="snack">\n  <label>How many boxes?</label>\n  <input type="number" name="boxes">\n  <button type="submit">Vote</button>\n</form>\n',
    ],
    intro: {
      en: "Class party time! Build a form so everyone can vote for the snack.",
      th: "ได้เวลาปาร์ตี้ห้อง! สร้างฟอร์มให้ทุกคนโหวตขนมกัน",
    },
    win: { en: "The votes are rolling in. Pass the khanom!", th: "คะแนนโหวตหลั่งไหลมาแล้ว ส่งขนมมาเลย!" },
    lesson: {
      en: "A form holds inputs, labels and a button. Match label for to input id, and pick the right input type.",
      th: "ฟอร์มมี input ป้าย และปุ่ม ให้ for ของป้ายตรงกับ id ของ input และเลือกชนิด input ให้ถูก",
    },
    hints: [
      { en: "Everything goes between <form> and </form>.", th: "ทุกอย่างต้องอยู่ระหว่าง <form> กับ </form>" },
      { en: 'The number box is <input type="number" id="boxes" name="boxes">, with <label for="boxes"> just above it.', th: 'ช่องตัวเลขคือ <input type="number" id="boxes" name="boxes"> และมี <label for="boxes"> อยู่ข้างบน' },
      { en: VOTE, th: VOTE },
    ],
  },
  {
    id: "g8-web-05-festival",
    title: { en: "Loy Krathong Night Page", th: "หน้าเว็บคืนลอยกระทง" },
    difficulty: 5,
    boss: true,
    mode: "html",
    learn: {
      title: { en: "A whole page, all together", th: "หน้าเว็บเต็มหน้า รวมทุกอย่าง" },
      points: [
        { en: "Start with one <h1>, then use <h2> for each section.", th: "เริ่มด้วย <h1> หนึ่งอัน แล้วใช้ <h2> กับแต่ละส่วน" },
        { en: "Pick the right tag for each job: <ul> for a list, <table> for a timetable, <a> for a link.", th: "เลือกแท็กให้เหมาะกับงาน: <ul> สำหรับรายการ <table> สำหรับตารางเวลา <a> สำหรับลิงก์" },
        { en: "Pictures need alt text. Form boxes need labels and must sit inside the <form>.", th: "รูปต้องมี alt ช่องฟอร์มต้องมีป้าย และต้องอยู่ข้างใน <form>" },
      ],
      example: '<h1>Sports Day</h1>\n<h2>Events</h2>\n<ul><li>Relay</li></ul>\n<p><a href="results.html">Results</a></p>',
    },
    task: {
      en: 'Build the Loy Krathong Night page:\n- one <h1> with Loy Krathong in it, and a <p> about the night\n- an <img> with alt text\n- a <ul> of at least 3 things to bring\n- a <table> timetable with <th> headers and at least 2 event rows\n- a link to map.html\n- a <form> with a label, a text box named wish, and a button',
      th: 'สร้างหน้าเว็บคืนลอยกระทง:\n- <h1> หนึ่งอันที่มีคำว่า Loy Krathong และ <p> เล่าเรื่องงาน\n- <img> ที่มี alt\n- <ul> ของที่ต้องเตรียม อย่างน้อย 3 อย่าง\n- ตารางเวลา <table> มีหัว <th> และกิจกรรมอย่างน้อย 2 แถว\n- ลิงก์ไป map.html\n- <form> ที่มีป้าย ช่องข้อความชื่อ wish และปุ่ม',
    },
    starter: "<h1>Loy Krathong Night</h1>\n<!-- Build the rest of the page here -->\n",
    tests: [
      { kind: "html", check: { tag: "h1", count: 1 }, label: { en: "Exactly one <h1>", th: "มี <h1> พอดีหนึ่งอัน" } },
      { kind: "html", check: { tag: "h1", text: "Loy Krathong" }, label: { en: "<h1> mentions Loy Krathong", th: "<h1> มีคำว่า Loy Krathong" } },
      { kind: "html", check: { tag: "p" }, label: { en: "A paragraph about the night", th: "มีย่อหน้าเล่าเรื่องงาน" } },
      { kind: "html", check: { tag: "img", attr: { src: "*", alt: "*" } }, label: { en: "A picture with src and alt", th: "มีรูปที่มี src และ alt" } },
      { kind: "html", check: { tag: "li", inside: "ul", minCount: 3 }, label: { en: "3 things to bring in a <ul>", th: "มีของ 3 อย่างใน <ul>" } },
      { kind: "html", check: { tag: "th", inside: "table", minCount: 2 }, label: { en: "Timetable has <th> headers", th: "ตารางเวลามีหัว <th>" } },
      { kind: "html", check: { tag: "tr", inside: "table", minCount: 3 }, label: { en: "Timetable has a header and 2 event rows", th: "ตารางเวลามีแถวหัวและกิจกรรม 2 แถว" } },
      { kind: "html", check: { tag: "a", attr: { href: "map.html" } }, label: { en: "A link to map.html", th: "มีลิงก์ไป map.html" } },
      { kind: "html", check: { tag: "input", inside: "form", attr: { name: "wish" } }, label: { en: "A wish box inside the form", th: "มีช่อง wish อยู่ในฟอร์ม" } },
      { kind: "html", check: { tag: "label", inside: "form" }, label: { en: "A label inside the form", th: "มีป้ายอยู่ในฟอร์ม" } },
      { kind: "html", check: { tag: "button", inside: "form" }, label: { en: "A button inside the form", th: "มีปุ่มอยู่ในฟอร์ม" } },
    ],
    optimalLines: 21,
    reference: KRATHONG + "\n",
    wrongs: [
      KRATHONG.replace(' alt="A banana-leaf krathong with a candle"', "") + "\n",
      KRATHONG.replace("<tr><th>Time</th><th>Event</th></tr>", "<tr><td>Time</td><td>Event</td></tr>") + "\n",
      KRATHONG.replace("<form>\n", "<form></form>\n").replace("\n</form>", "") + "\n",
    ],
    intro: {
      en: "Boss time! The school is holding Loy Krathong Night. Build its whole web page with everything you know.",
      th: "ด่านบอส! โรงเรียนจัดงานคืนลอยกระทง สร้างหน้าเว็บทั้งหน้าด้วยทุกอย่างที่เรารู้",
    },
    win: { en: "What a page! Everyone knows when, where and what to bring. Happy Loy Krathong!", th: "หน้าเว็บสุดเจ๋ง! ทุกคนรู้ว่างานเมื่อไร ที่ไหน และต้องเตรียมอะไร สุขสันต์วันลอยกระทง!" },
    lesson: {
      en: "Real pages mix headings, paragraphs, lists, images, tables, links and forms. Choose the tag that fits each job.",
      th: "หน้าเว็บจริงผสมทั้งหัวข้อ ย่อหน้า รายการ รูป ตาราง ลิงก์ และฟอร์ม เลือกแท็กให้เหมาะกับแต่ละงาน",
    },
    hints: [
      { en: "Go one part at a time: paragraph, picture, list, table, link, form. Press Check after each part.", th: "ทำทีละส่วน: ย่อหน้า รูป รายการ ตาราง ลิงก์ ฟอร์ม กดตรวจหลังทำแต่ละส่วน" },
      { en: 'The form is <form>, then <label for="wish">My wish</label>, <input type="text" id="wish" name="wish">, <button>Send wish</button>, then </form>.', th: 'ฟอร์มคือ <form> ตามด้วย <label for="wish">My wish</label>, <input type="text" id="wish" name="wish">, <button>Send wish</button> แล้วปิด </form>' },
      { en: KRATHONG, th: KRATHONG },
    ],
  },
];
