// Grade 5 · Internet Island (puzzle): URL parts, DNS, packets, routers, IP addresses, wifi vs
// cable and staying safe online (สสวท. ป.5 อินเทอร์เน็ตและการใช้อย่างปลอดภัย, CSTA 1B-NI-04/05).
// Rounds with a computable answer carry a `py` program; scripts/verify-puzzle-levels.mjs runs them.
import type { PuzzleLevelData } from "../../puzzleLevels";
import type { PuzzleIsland } from "../../world";

const LEVELS: PuzzleLevelData[] = [
  {
    id: "g5-internet-01-url",
    title: { en: "Level 1: Reading a Web Address", th: "ด่าน 1: อ่านที่อยู่เว็บ" },
    difficulty: 1,
    learn: {
      title: { en: "Parts of a URL", th: "ส่วนต่างๆ ของ URL" },
      points: [
        { en: "A URL is a web page's address.", th: "URL คือที่อยู่ของหน้าเว็บ" },
        { en: "https:// says how to talk to the site. The s means the line is locked (secure).", th: "https:// บอกวิธีคุยกับเว็บ ตัว s แปลว่าการส่งข้อมูลถูกล็อกไว้ (ปลอดภัย)" },
        { en: "Next comes the domain name, the site's name. After the first / comes the path: which page.", th: "ถัดมาคือชื่อโดเมน คือชื่อเว็บ หลัง / ตัวแรกคือพาธ บอกว่าเป็นหน้าไหน" },
      ],
      example: "https://  zoo.example  /animals/lion",
    },
    intro: {
      en: "Every web page has an address, just like your house. Let's read the parts!",
      th: "หน้าเว็บทุกหน้ามีที่อยู่ เหมือนบ้านของเรา มาอ่านส่วนต่างๆ กัน!",
    },
    win: { en: "You can read a URL like a pro!", th: "เธออ่าน URL ได้เหมือนมือโปรแล้ว!" },
    lesson: {
      en: "A URL has a scheme (https), a domain name and a path.",
      th: "URL ประกอบด้วยโปรโตคอล (https) ชื่อโดเมน และพาธ",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "What is the domain name in https://www.school.ac.th/news ?", th: "ชื่อโดเมนใน https://www.school.ac.th/news คืออะไร?" },
        answer: "www.school.ac.th",
        explain: { en: "The domain comes after https:// and stops at the next /.", th: "ชื่อโดเมนอยู่หลัง https:// และหยุดที่ / ตัวถัดไป" },
        py: "from urllib.parse import urlparse\nprint(urlparse('https://www.school.ac.th/news').netloc)",
      },
      {
        kind: "input",
        prompt: { en: "What is the path in https://kids.example/games/maze ?", th: "พาธใน https://kids.example/games/maze คืออะไร?" },
        answer: "/games/maze",
        exact: true,
        explain: { en: "The path is everything after the domain: /games/maze.", th: "พาธคือทุกอย่างที่อยู่หลังชื่อโดเมน: /games/maze" },
        py: "from urllib.parse import urlparse\nprint(urlparse('https://kids.example/games/maze').path)",
      },
      {
        kind: "choice",
        prompt: { en: "Which address uses a locked (secure) connection?", th: "ที่อยู่ไหนใช้การเชื่อมต่อแบบล็อกไว้ (ปลอดภัย)?" },
        options: ["http://shop.example", "https://shop.example", "shop.example"],
        answer: 1,
        explain: { en: "https has an s for secure. Look for it before typing anything private.", th: "https มีตัว s ที่แปลว่าปลอดภัย ดูให้ดีก่อนพิมพ์ข้อมูลส่วนตัว" },
        py: "urls = ['http://shop.example', 'https://shop.example', 'shop.example']\nprint([u for u in urls if u.startswith('https://')][0])",
      },
      {
        kind: "order",
        prompt: { en: "Put the parts of a URL in order, left to right.", th: "เรียงส่วนของ URL จากซ้ายไปขวา" },
        items: ["https://", "zoo.example", "/animals/lion"],
        explain: { en: "First how to connect, then the site's name, then which page.", th: "เริ่มจากวิธีเชื่อมต่อ ตามด้วยชื่อเว็บ แล้วจึงเป็นหน้าที่ต้องการ" },
        py: "from urllib.parse import urlparse\nu = urlparse('https://zoo.example/animals/lion')\nprint(u.scheme + '://')\nprint(u.netloc)\nprint(u.path)",
      },
      {
        kind: "input",
        prompt: { en: "How many / are in the path /a/b/c ?", th: "พาธ /a/b/c มีเครื่องหมาย / กี่ตัว?" },
        answer: "3",
        explain: { en: "Each / starts a new folder level: /a, /b, /c.", th: "/ แต่ละตัวเริ่มโฟลเดอร์ชั้นใหม่: /a, /b, /c" },
        py: "print('/a/b/c'.count('/'))",
      },
    ],
  },
  {
    id: "g5-internet-02-dns",
    title: { en: "Level 2: The Internet's Phone Book", th: "ด่าน 2: สมุดโทรศัพท์ของอินเทอร์เน็ต" },
    difficulty: 2,
    learn: {
      title: { en: "IP addresses and DNS", th: "ไอพีแอดเดรสและ DNS" },
      points: [
        { en: "Every computer on the internet has an IP address: four numbers with dots.", th: "คอมพิวเตอร์ทุกเครื่องบนอินเทอร์เน็ตมีไอพีแอดเดรส เป็นตัวเลขสี่ชุดคั่นด้วยจุด" },
        { en: "Each of the four numbers is from 0 to 255: one byte each.", th: "ตัวเลขแต่ละชุดมีค่า 0 ถึง 255 คือชุดละหนึ่งไบต์" },
        { en: "DNS is like a phone book: it turns a name into an IP address.", th: "DNS เหมือนสมุดโทรศัพท์ คือเปลี่ยนชื่อเว็บให้เป็นไอพีแอดเดรส" },
      ],
      example: "park.example  →  DNS  →  198.51.100.7",
    },
    intro: {
      en: "Computers find each other with numbers, but people like names. Who translates?",
      th: "คอมพิวเตอร์หากันด้วยตัวเลข แต่คนชอบใช้ชื่อ ใครเป็นคนแปลให้?",
    },
    win: { en: "DNS detective! Names become numbers.", th: "นักสืบ DNS! ชื่อกลายเป็นตัวเลขได้แล้ว" },
    lesson: {
      en: "DNS looks up a name and gives back the IP address the computer needs.",
      th: "DNS ค้นหาชื่อเว็บแล้วส่งไอพีแอดเดรสที่คอมพิวเตอร์ต้องใช้กลับมา",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "What does DNS do?", th: "DNS ทำหน้าที่อะไร?" },
        options: ["Makes the wifi faster", "Turns a name into an IP address", "Blocks viruses", "Stores your photos"],
        answer: 1,
        explain: { en: "DNS is the internet's phone book: name in, number out.", th: "DNS คือสมุดโทรศัพท์ของอินเทอร์เน็ต ใส่ชื่อเข้าไป ได้ตัวเลขออกมา" },
      },
      {
        kind: "choice",
        prompt: { en: "Which one is a real IP address?", th: "ข้อไหนเป็นไอพีแอดเดรสที่ใช้ได้จริง?" },
        options: ["192.168.1.300", "10.0.0.5", "1.2.3", "cat.dog.5.6"],
        answer: 1,
        explain: { en: "It needs four numbers, each from 0 to 255. 300 is too big and 1.2.3 has only three.", th: "ต้องมีตัวเลขสี่ชุด แต่ละชุด 0 ถึง 255 เลข 300 ใหญ่เกินไป และ 1.2.3 มีแค่สามชุด" },
        py: "def ok(s):\n    p = s.split('.')\n    return len(p) == 4 and all(x.isdigit() and int(x) <= 255 for x in p)\nprint([s for s in ['192.168.1.300', '10.0.0.5', '1.2.3', 'cat.dog.5.6'] if ok(s)][0])",
      },
      {
        kind: "input",
        prompt: {
          en: "The DNS book says: park.example = 198.51.100.7 and zoo.example = 203.0.113.9. What is zoo.example's IP?",
          th: "สมุด DNS บอกว่า park.example = 198.51.100.7 และ zoo.example = 203.0.113.9 ไอพีของ zoo.example คืออะไร?",
        },
        answer: "203.0.113.9",
        exact: true,
        explain: { en: "Look up the name in the book and read its number.", th: "หาชื่อในสมุด แล้วอ่านตัวเลขของมัน" },
        py: "dns = {'park.example': '198.51.100.7', 'zoo.example': '203.0.113.9'}\nprint(dns['zoo.example'])",
      },
      {
        kind: "input",
        prompt: { en: "What is the biggest number allowed in one part of an IP address?", th: "ตัวเลขแต่ละชุดในไอพีแอดเดรสมีค่ามากที่สุดได้เท่าไร?" },
        answer: "255",
        explain: { en: "Each part is one byte, and one byte goes up to 255.", th: "แต่ละชุดคือหนึ่งไบต์ และหนึ่งไบต์มีค่าได้ถึง 255" },
        py: "print(2 ** 8 - 1)",
      },
      {
        kind: "order",
        prompt: { en: "You type a web address. Put the steps in order.", th: "เราพิมพ์ที่อยู่เว็บ เรียงลำดับขั้นตอนให้ถูก" },
        items: [
          "You type the name",
          "DNS finds the IP address",
          "Your computer asks that IP for the page",
          "The page shows up",
        ],
        explain: { en: "Name first, then DNS, then the request, then the page arrives.", th: "พิมพ์ชื่อก่อน ต่อด้วย DNS แล้วส่งคำขอ จากนั้นหน้าเว็บก็มาถึง" },
      },
    ],
  },
  {
    id: "g5-internet-03-packets",
    title: { en: "Level 3: Packets on the Move", th: "ด่าน 3: แพ็กเก็ตออกเดินทาง" },
    difficulty: 3,
    learn: {
      title: { en: "Packets and routers", th: "แพ็กเก็ตและเราเตอร์" },
      points: [
        { en: "Big messages are cut into small pieces called packets.", th: "ข้อความใหญ่ถูกตัดเป็นชิ้นเล็กๆ เรียกว่าแพ็กเก็ต" },
        { en: "Each packet has a number, so the pieces can be put back in order.", th: "แพ็กเก็ตแต่ละชิ้นมีหมายเลข จึงนำมาเรียงต่อกันใหม่ได้" },
        { en: "Routers pass packets along, hop by hop. Packets may take different roads.", th: "เราเตอร์ส่งต่อแพ็กเก็ตทีละช่วง แพ็กเก็ตอาจไปคนละเส้นทางก็ได้" },
      ],
      example: "250 bytes in packets of 100  →  100 + 100 + 50  →  3 packets",
    },
    intro: {
      en: "Your message does not travel in one piece. It is chopped up and sent in packets!",
      th: "ข้อความของเราไม่ได้เดินทางเป็นก้อนเดียว แต่ถูกหั่นเป็นแพ็กเก็ตแล้วส่งไป!",
    },
    win: { en: "Packet pro! Small pieces, numbered, put back together.", th: "เซียนแพ็กเก็ต! ชิ้นเล็ก มีเลขกำกับ แล้วประกอบกลับคืน" },
    lesson: {
      en: "Data travels as numbered packets. Routers pass them on, and the receiver puts them back in order.",
      th: "ข้อมูลเดินทางเป็นแพ็กเก็ตที่มีหมายเลข เราเตอร์ส่งต่อไป แล้วผู้รับนำมาเรียงคืนตามลำดับ",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "A 600-byte message is cut into packets of 200 bytes. How many packets?", th: "ข้อความ 600 ไบต์ ตัดเป็นแพ็กเก็ตละ 200 ไบต์ ได้กี่แพ็กเก็ต?" },
        answer: "3",
        explain: { en: "600 ÷ 200 = 3 packets.", th: "600 ÷ 200 = 3 แพ็กเก็ต" },
        py: "print(600 // 200)",
      },
      {
        kind: "input",
        prompt: { en: "A 450-byte photo is cut into packets of 100 bytes. How many packets?", th: "รูป 450 ไบต์ ตัดเป็นแพ็กเก็ตละ 100 ไบต์ ได้กี่แพ็กเก็ต?" },
        answer: "5",
        explain: { en: "4 full packets carry 400 bytes. The last 50 bytes need one more packet: 5.", th: "4 แพ็กเก็ตเต็มได้ 400 ไบต์ อีก 50 ไบต์ที่เหลือต้องใช้อีกหนึ่งแพ็กเก็ต: 5" },
        py: "import math\nprint(math.ceil(450 / 100))",
      },
      {
        kind: "input",
        prompt: {
          en: "Packets arrive as 3:LO, 1:HE, 2:L. Sort by number and join them. What word is it?",
          th: "แพ็กเก็ตมาถึงเป็น 3:LO, 1:HE, 2:L เรียงตามหมายเลขแล้วต่อกัน ได้คำว่าอะไร?",
        },
        answer: "HELLO",
        explain: { en: "1:HE, 2:L, 3:LO makes HELLO.", th: "1:HE, 2:L, 3:LO ต่อกันได้ HELLO" },
        py: "got = {3: 'LO', 1: 'HE', 2: 'L'}\nprint(''.join(got[k] for k in sorted(got)))",
      },
      {
        kind: "choice",
        prompt: { en: "What does a router do?", th: "เราเตอร์ทำหน้าที่อะไร?" },
        options: ["Shows web pages", "Passes packets toward where they are going", "Prints the packets", "Turns names into numbers"],
        answer: 1,
        explain: { en: "A router is like a post office: it sends each packet on the next step of its trip.", th: "เราเตอร์เหมือนที่ทำการไปรษณีย์ ส่งแพ็กเก็ตแต่ละชิ้นต่อไปยังจุดถัดไปของเส้นทาง" },
      },
      {
        kind: "input",
        prompt: {
          en: "A packet goes Home → Router A → Router B → Router C → School. How many routers does it pass?",
          th: "แพ็กเก็ตเดินทาง บ้าน → เราเตอร์ A → เราเตอร์ B → เราเตอร์ C → โรงเรียน ผ่านเราเตอร์กี่ตัว?",
        },
        answer: "3",
        explain: { en: "A, B and C: 3 routers between home and school.", th: "A, B และ C: มีเราเตอร์ 3 ตัวระหว่างบ้านกับโรงเรียน" },
        py: "path = ['Home', 'Router A', 'Router B', 'Router C', 'School']\nprint(sum(1 for p in path if p.startswith('Router')))",
      },
    ],
  },
  {
    id: "g5-internet-04-connect",
    title: { en: "Level 4: Wifi or Cable?", th: "ด่าน 4: ไวไฟหรือสายแลน?" },
    difficulty: 4,
    learn: {
      title: { en: "Ways to connect", th: "วิธีเชื่อมต่อ" },
      points: [
        { en: "Wifi uses radio waves: no wire, easy to move around, but walls make it weaker.", th: "ไวไฟใช้คลื่นวิทยุ ไม่มีสาย ย้ายไปไหนก็ง่าย แต่ผนังทำให้สัญญาณอ่อนลง" },
        { en: "A cable is a wire: steady and usually faster, but you must stay near it.", th: "สายแลนเป็นสาย สัญญาณนิ่งและมักเร็วกว่า แต่ต้องอยู่ใกล้สาย" },
        { en: "Speed is in megabits per second (Mbps). 8 bits make 1 byte.", th: "ความเร็ววัดเป็นเมกะบิตต่อวินาที (Mbps) 8 บิตเป็น 1 ไบต์" },
      ],
      example: "40 megabits in 1 second  =  40 ÷ 8  =  5 megabytes",
    },
    intro: {
      en: "There is more than one way to get online. Which is best for each job?",
      th: "การต่ออินเทอร์เน็ตมีหลายวิธี งานไหนเหมาะกับวิธีไหน?",
    },
    win: { en: "Network planner! You pick the right connection.", th: "นักวางแผนเครือข่าย! เธอเลือกการเชื่อมต่อได้ถูกต้อง" },
    lesson: {
      en: "Wifi is free to move; a cable is steady and fast. Speed is counted in bits per second.",
      th: "ไวไฟเคลื่อนที่ได้อิสระ สายแลนนิ่งและเร็ว ความเร็วนับเป็นบิตต่อวินาที",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "You want to use a tablet while walking around the house. Which is best?", th: "อยากใช้แท็บเล็ตขณะเดินไปทั่วบ้าน ใช้แบบไหนดีที่สุด?" },
        options: ["Cable", "Wifi"],
        answer: 1,
        explain: { en: "Wifi has no wire, so you can move around.", th: "ไวไฟไม่มีสาย จึงเดินไปไหนก็ได้" },
      },
      {
        kind: "choice",
        prompt: { en: "A game computer sits on a desk and needs a steady, fast link. Which is best?", th: "คอมพิวเตอร์เล่นเกมวางอยู่บนโต๊ะ ต้องการสัญญาณนิ่งและเร็ว ใช้แบบไหนดีที่สุด?" },
        options: ["Cable", "Wifi"],
        answer: 0,
        explain: { en: "It does not move, so a cable gives the steadiest connection.", th: "เครื่องไม่ได้เคลื่อนที่ สายแลนจึงให้การเชื่อมต่อที่นิ่งที่สุด" },
      },
      {
        kind: "choice",
        prompt: { en: "Why is wifi weaker in a far room?", th: "ทำไมไวไฟในห้องที่อยู่ไกลจึงอ่อน?" },
        options: ["Walls and distance block radio waves", "The router gets tired", "Far rooms have no internet"],
        answer: 0,
        explain: { en: "Radio waves fade with distance and walls soak them up.", th: "คลื่นวิทยุอ่อนลงตามระยะทาง และผนังก็ดูดซับคลื่นไว้" },
      },
      {
        kind: "input",
        prompt: { en: "A link sends 80 megabits each second. How many megabytes is that each second?", th: "สายส่งข้อมูลได้ 80 เมกะบิตต่อวินาที เท่ากับกี่เมกะไบต์ต่อวินาที?" },
        answer: "10",
        explain: { en: "8 bits make a byte: 80 ÷ 8 = 10 megabytes.", th: "8 บิตเป็น 1 ไบต์: 80 ÷ 8 = 10 เมกะไบต์" },
        py: "print(80 // 8)",
      },
      {
        kind: "input",
        prompt: {
          en: "A 30-megabyte video downloads at 5 megabytes per second. How many seconds does it take?",
          th: "วิดีโอ 30 เมกะไบต์ ดาวน์โหลดด้วยความเร็ว 5 เมกะไบต์ต่อวินาที ใช้เวลากี่วินาที?",
        },
        answer: "6",
        explain: { en: "30 ÷ 5 = 6 seconds.", th: "30 ÷ 5 = 6 วินาที" },
        py: "print(30 // 5)",
      },
    ],
  },
  {
    id: "g5-internet-05-boss",
    title: { en: "Level 5: Safe Surfer (Boss)", th: "ด่าน 5: นักท่องเน็ตปลอดภัย (ด่านบอส)" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Smart and safe online", th: "ฉลาดและปลอดภัยบนโลกออนไลน์" },
      points: [
        { en: "Check the domain name carefully. Fake sites copy names with small changes.", th: "ดูชื่อโดเมนให้ดี เว็บปลอมชอบเลียนแบบชื่อโดยเปลี่ยนนิดเดียว" },
        { en: "Never share your password, home address or phone number online.", th: "อย่าบอกรหัสผ่าน ที่อยู่บ้าน หรือเบอร์โทรศัพท์บนอินเทอร์เน็ต" },
        { en: "A strong password is long and mixes letters, numbers and symbols.", th: "รหัสผ่านที่แข็งแรงต้องยาว และผสมตัวอักษร ตัวเลข และสัญลักษณ์" },
        { en: "If something online feels wrong, stop and tell a trusted adult.", th: "ถ้าเจออะไรบนเน็ตที่รู้สึกไม่ถูกต้อง ให้หยุดแล้วบอกผู้ใหญ่ที่ไว้ใจ" },
      ],
      example: "bank.example  vs  bank-example.prize.example  →  different sites!",
    },
    intro: {
      en: "Boss level! Use everything you know about the internet to spot tricks and stay safe.",
      th: "ด่านบอส! ใช้ทุกอย่างที่รู้เรื่องอินเทอร์เน็ต เพื่อจับกลโกงและอยู่อย่างปลอดภัย",
    },
    win: { en: "Safe Surfer badge! You know how the internet works and how to stay safe.", th: "ได้ตรานักท่องเน็ตปลอดภัย! เธอรู้ว่าอินเทอร์เน็ตทำงานอย่างไร และรู้วิธีอยู่อย่างปลอดภัย" },
    lesson: {
      en: "Read addresses carefully, keep private things private, and ask an adult when unsure.",
      th: "อ่านที่อยู่เว็บให้ดี เก็บเรื่องส่วนตัวไว้เป็นความลับ และถามผู้ใหญ่เมื่อไม่แน่ใจ",
    },
    rounds: [
      {
        kind: "choice",
        prompt: {
          en: "Your school site is learn.example. Which link really goes to it?",
          th: "เว็บโรงเรียนของเราคือ learn.example ลิงก์ไหนพาไปเว็บนั้นจริงๆ?",
        },
        options: [
          "https://learn.example.prize.example/login",
          "https://learn.example/login",
          "https://learn-example.example/login",
        ],
        answer: 1,
        explain: {
          en: "Read the whole domain, up to the first /. Only learn.example is the real site.",
          th: "อ่านชื่อโดเมนทั้งหมดจนถึง / ตัวแรก มีแค่ learn.example ที่เป็นเว็บจริง",
        },
        py: "from urllib.parse import urlparse\nlinks = ['https://learn.example.prize.example/login', 'https://learn.example/login', 'https://learn-example.example/login']\nprint([u for u in links if urlparse(u).netloc == 'learn.example'][0])",
      },
      {
        kind: "choice",
        prompt: { en: "Which password is the strongest?", th: "รหัสผ่านไหนแข็งแรงที่สุด?" },
        options: ["123456", "mango", "Mango!Kite7River", "password"],
        answer: 2,
        explain: { en: "It is long and mixes capitals, small letters, a number and a symbol.", th: "ยาว และผสมตัวพิมพ์ใหญ่ ตัวพิมพ์เล็ก ตัวเลข และสัญลักษณ์" },
        py: "def score(p):\n    kinds = [any(c.islower() for c in p), any(c.isupper() for c in p), any(c.isdigit() for c in p), any(not c.isalnum() for c in p)]\n    return len(p) + 5 * sum(kinds)\nprint(max(['123456', 'mango', 'Mango!Kite7River', 'password'], key=score))",
      },
      {
        kind: "choice",
        prompt: { en: "A game chat asks for your home address to send a prize. What do you do?", th: "แชตในเกมขอที่อยู่บ้านเพื่อส่งรางวัลให้ เราควรทำอย่างไร?" },
        options: ["Type it in quickly", "Don't share it, and tell a trusted adult", "Give only your street name"],
        answer: 1,
        explain: { en: "Home address is private. Real prizes never need it in a chat. Tell an adult.", th: "ที่อยู่บ้านเป็นข้อมูลส่วนตัว รางวัลจริงไม่ขอผ่านแชต บอกผู้ใหญ่ทันที" },
      },
      {
        kind: "input",
        prompt: {
          en: "A 1,000-byte page is sent in packets of 300 bytes. How many packets?",
          th: "หน้าเว็บ 1,000 ไบต์ ส่งเป็นแพ็กเก็ตละ 300 ไบต์ ต้องใช้กี่แพ็กเก็ต?",
        },
        answer: "4",
        explain: { en: "3 packets carry 900 bytes; the last 100 bytes need a 4th.", th: "3 แพ็กเก็ตได้ 900 ไบต์ อีก 100 ไบต์ที่เหลือต้องใช้แพ็กเก็ตที่ 4" },
        py: "import math\nprint(math.ceil(1000 / 300))",
      },
      {
        kind: "order",
        prompt: { en: "Put the trip of a web page in order.", th: "เรียงลำดับการเดินทางของหน้าเว็บ" },
        items: [
          "Type the URL",
          "DNS gives the IP address",
          "The request goes out in packets",
          "Routers pass the packets along",
          "Packets are put back in order and the page shows",
        ],
        explain: {
          en: "Name, DNS, packets, routers, then the page is rebuilt on your screen.",
          th: "ชื่อเว็บ DNS แพ็กเก็ต เราเตอร์ แล้วหน้าเว็บก็ถูกประกอบขึ้นบนจอเรา",
        },
      },
      {
        kind: "choice",
        prompt: { en: "Which of these is OK to share in a public post?", th: "ข้อไหนโพสต์ให้ทุกคนเห็นได้?" },
        options: ["Your password", "Your phone number", "Your favourite animal", "Your school and class"],
        answer: 2,
        explain: { en: "A favourite animal is fun and safe. The others help strangers find or trick you.", th: "สัตว์ที่ชอบเป็นเรื่องสนุกและปลอดภัย ข้ออื่นๆ ช่วยให้คนแปลกหน้าตามหาหรือหลอกเราได้" },
      },
    ],
  },
];

export const INTERNET_ISLAND: PuzzleIsland = {
  kind: "puzzle",
  id: "g5-internet",
  title: { en: "Internet Island", th: "เกาะอินเทอร์เน็ต" },
  skill: { en: "How the internet works", th: "อินเทอร์เน็ตทำงานอย่างไร" },
  emoji: "🌐",
  levels: LEVELS,
};
