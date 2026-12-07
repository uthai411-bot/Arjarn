// Grade 8 · Island 7 · Network Nest: IP addresses, DNS, client/server, HTTP vs HTTPS,
// packets and routing, bandwidth maths, wired vs wireless, staying safe on public wifi.
// Every computable round has a `py` program the verifier runs (scripts/verify-puzzle-levels.mjs).
import type { PuzzleLevelData } from "../../puzzleLevels";

/** Python helper: is this text a valid IPv4 address? (4 parts, each a number 0-255). */
const PY_VALID = `def valid(ip):
    parts = ip.split(".")
    return len(parts) == 4 and all(p.isdigit() and 0 <= int(p) <= 255 for p in parts)
`;

/** Python helper: is this IPv4 address in a private (home / school) range? */
const PY_PRIVATE = `def private(ip):
    a, b = [int(x) for x in ip.split(".")[:2]]
    return a == 10 or (a == 192 and b == 168) or (a == 172 and 16 <= b <= 31)
`;

export const NETWORK_NEST: PuzzleLevelData[] = [
  {
    id: "g8-net-01-ip-address",
    title: { en: "Address Labels", th: "ป้ายที่อยู่ไอพี" },
    difficulty: 1,
    learn: {
      title: { en: "Every device has an IP address", th: "ทุกอุปกรณ์มีที่อยู่ไอพี" },
      points: [
        { en: "An IPv4 address is 4 numbers joined by dots, like 172.217.3.14.", th: "ที่อยู่ IPv4 คือตัวเลข 4 ชุดคั่นด้วยจุด เช่น 172.217.3.14" },
        { en: "Each number is one byte, so it goes from 0 to 255.", th: "ตัวเลขแต่ละชุดคือ 1 ไบต์ จึงมีค่าตั้งแต่ 0 ถึง 255" },
        { en: "Addresses starting 192.168 or 10 are private: they only work inside a home or school network.", th: "ที่อยู่ที่ขึ้นต้นด้วย 192.168 หรือ 10 เป็นแบบส่วนตัว ใช้ได้แค่ในเครือข่ายบ้านหรือโรงเรียน" },
        { en: "Public addresses are unique on the whole internet, like a house number on a real street.", th: "ที่อยู่สาธารณะไม่ซ้ำกันทั้งอินเทอร์เน็ต เหมือนบ้านเลขที่บนถนนจริง" },
      ],
      example: "10.0.0.7      private (inside a school)\n203.150.20.9  public (on the internet)\n300.1.1.1     not valid: 300 > 255",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "Which one is a valid IPv4 address?", th: "ข้อใดเป็นที่อยู่ IPv4 ที่ถูกต้อง?" },
        options: ["192.168.1.300", "10.0.0.25", "172.16.5", "8.8.8.8.8"],
        answer: 1,
        explain: {
          en: "10.0.0.25 has 4 parts and each is 0 to 255. 300 is too big, 172.16.5 has only 3 parts, and 8.8.8.8.8 has 5.",
          th: "10.0.0.25 มี 4 ชุด และแต่ละชุดอยู่ระหว่าง 0 ถึง 255 ส่วน 300 ใหญ่เกิน 172.16.5 มีแค่ 3 ชุด และ 8.8.8.8.8 มี 5 ชุด",
        },
        py: PY_VALID + `opts = ["192.168.1.300", "10.0.0.25", "172.16.5", "8.8.8.8.8"]\nprint([o for o in opts if valid(o)][0])`,
      },
      {
        kind: "input",
        prompt: { en: "How many numbers are in one IPv4 address?", th: "ที่อยู่ IPv4 หนึ่งที่อยู่มีตัวเลขกี่ชุด?" },
        answer: "4",
        placeholder: { en: "a number", th: "ตัวเลข" },
        explain: { en: "Four numbers, split by three dots: 192.168.1.10.", th: "มี 4 ชุด คั่นด้วยจุด 3 จุด เช่น 192.168.1.10" },
        py: `print(len("192.168.1.10".split(".")))`,
      },
      {
        kind: "input",
        prompt: { en: "Each part is 8 bits. What is the biggest number one part can hold?", th: "แต่ละชุดมี 8 บิต ค่ามากที่สุดที่เก็บได้คือเท่าไร?" },
        answer: "255",
        hint: { en: "8 bits all set to 1 is 11111111.", th: "8 บิตที่เป็น 1 ทั้งหมดคือ 11111111" },
        explain: { en: "11111111 in binary is 255, so each part goes from 0 to 255.", th: "11111111 ในฐานสองคือ 255 แต่ละชุดจึงมีค่า 0 ถึง 255" },
        py: `print(int("11111111", 2))`,
      },
      {
        kind: "input",
        prompt: { en: "Write the first part of 192.168.1.1 as 8 binary digits.", th: "เขียนชุดแรกของ 192.168.1.1 เป็นเลขฐานสอง 8 หลัก" },
        answer: "11000000",
        placeholder: { en: "8 binary digits", th: "เลขฐานสอง 8 หลัก" },
        hint: { en: "192 = 128 + 64.", th: "192 = 128 + 64" },
        explain: { en: "192 = 128 + 64, so the two left bits are 1: 11000000. Computers read addresses as bits.", th: "192 = 128 + 64 สองบิตซ้ายจึงเป็น 1: 11000000 คอมพิวเตอร์อ่านที่อยู่เป็นบิต" },
        py: `print(format(192, "08b"))`,
      },
      {
        kind: "choice",
        prompt: { en: "Which address is private, like the one your home router gives your tablet?", th: "ข้อใดเป็นที่อยู่ส่วนตัว แบบที่เราเตอร์ที่บ้านแจกให้แท็บเล็ต?" },
        options: ["8.8.8.8", "192.168.1.20", "203.150.10.5", "1.1.1.1"],
        answer: 1,
        explain: {
          en: "192.168.x.x is a private range. Many homes reuse it, because it never goes out on the internet by itself.",
          th: "192.168.x.x เป็นช่วงส่วนตัว หลายบ้านใช้ซ้ำกันได้ เพราะไม่ได้ออกไปบนอินเทอร์เน็ตโดยตรง",
        },
        py: PY_PRIVATE + `opts = ["8.8.8.8", "192.168.1.20", "203.150.10.5", "1.1.1.1"]\nprint([o for o in opts if private(o)][0])`,
      },
    ],
    intro: {
      en: "Welcome to Network Nest! Every device online needs an address, just like every house needs a number.",
      th: "ยินดีต้อนรับสู่รังเครือข่าย! ทุกอุปกรณ์ที่ออนไลน์ต้องมีที่อยู่ เหมือนทุกบ้านต้องมีบ้านเลขที่",
    },
    win: { en: "You can read IP addresses like a network engineer!", th: "อ่านที่อยู่ไอพีได้เหมือนวิศวกรเครือข่ายแล้ว!" },
    lesson: {
      en: "IPv4 is 4 numbers from 0 to 255. 192.168 and 10 addresses are private; public ones are unique on the internet.",
      th: "IPv4 คือตัวเลข 4 ชุด ชุดละ 0 ถึง 255 ที่อยู่ 192.168 และ 10 เป็นแบบส่วนตัว ส่วนแบบสาธารณะไม่ซ้ำกันบนอินเทอร์เน็ต",
    },
  },
  {
    id: "g8-net-02-dns",
    title: { en: "The Internet Phone Book", th: "สมุดโทรศัพท์ของอินเทอร์เน็ต" },
    difficulty: 2,
    learn: {
      title: { en: "DNS turns names into numbers", th: "DNS แปลงชื่อเป็นตัวเลข" },
      points: [
        { en: "People remember names like www.school.ac.th. Computers need IP addresses.", th: "คนจำชื่ออย่าง www.school.ac.th แต่คอมพิวเตอร์ต้องใช้ที่อยู่ไอพี" },
        { en: "A DNS server is like a phone book: you give it a name, it gives back the IP address.", th: "เซิร์ฟเวอร์ DNS เหมือนสมุดโทรศัพท์ ให้ชื่อไป มันจะตอบที่อยู่ไอพีกลับมา" },
        { en: "A client asks for something. A server answers. Your phone is a client; the game's computer is a server.", th: "ไคลเอนต์คือผู้ขอ เซิร์ฟเวอร์คือผู้ตอบ โทรศัพท์ของเราเป็นไคลเอนต์ ส่วนคอมพิวเตอร์ของเกมเป็นเซิร์ฟเวอร์" },
      ],
      example: "You: \"What is the number for www.temple-fair.th?\"\nDNS: \"It is 203.0.113.40.\"",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "What does DNS do?", th: "DNS ทำหน้าที่อะไร?" },
        options: ["Makes the wifi faster", "Finds the IP address for a website name", "Stores your photos", "Blocks every advert"],
        answer: 1,
        explain: {
          en: "DNS is the internet's phone book. It looks up a name and returns the IP address to connect to.",
          th: "DNS คือสมุดโทรศัพท์ของอินเทอร์เน็ต มันค้นชื่อแล้วตอบที่อยู่ไอพีที่ต้องเชื่อมต่อ",
        },
      },
      {
        kind: "input",
        prompt: { en: "Use the DNS table. What is the IP address of lunch.school.th?", th: "ดูตาราง DNS ที่อยู่ไอพีของ lunch.school.th คืออะไร?" },
        table: {
          columns: ["Name", "IP address"],
          rows: [
            ["www.school.th", "203.0.113.10"],
            ["lunch.school.th", "203.0.113.25"],
            ["library.school.th", "203.0.113.31"],
          ],
        },
        answer: "203.0.113.25",
        exact: true,
        placeholder: { en: "an IP address", th: "ที่อยู่ไอพี" },
        explain: { en: "Find the name in the left column and read across: 203.0.113.25.", th: "หาชื่อในคอลัมน์ซ้าย แล้วอ่านไปทางขวา: 203.0.113.25" },
        py: `dns = {"www.school.th": "203.0.113.10", "lunch.school.th": "203.0.113.25", "library.school.th": "203.0.113.31"}\nprint(dns["lunch.school.th"])`,
      },
      {
        kind: "order",
        prompt: { en: "Put the steps in order: you type a website name and the page appears.", th: "เรียงลำดับขั้นตอน: พิมพ์ชื่อเว็บไซต์จนหน้าเว็บขึ้นมา" },
        items: [
          "You type www.school.th in the browser",
          "Your computer asks a DNS server for the IP address",
          "The DNS server replies with the IP address",
          "The browser sends a request to the web server",
          "The web server sends back the page",
        ],
        explain: {
          en: "Name first, then the DNS lookup, then the request to the server, then the reply. Without DNS the browser would not know where to go.",
          th: "เริ่มจากชื่อ ค้น DNS ส่งคำขอไปเซิร์ฟเวอร์ แล้วได้คำตอบกลับ ถ้าไม่มี DNS เบราว์เซอร์จะไม่รู้ว่าต้องไปที่ไหน",
        },
        py: `steps = ["You type www.school.th in the browser", "Your computer asks a DNS server for the IP address", "The DNS server replies with the IP address", "The browser sends a request to the web server", "The web server sends back the page"]\nprint("\\n".join(steps))`,
      },
      {
        kind: "choice",
        prompt: { en: "You open the football league app to see the scores. Your phone is the…", th: "เราเปิดแอปลีกฟุตบอลเพื่อดูผลการแข่งขัน โทรศัพท์ของเราคือ…" },
        options: ["client", "server", "router", "DNS server"],
        answer: 0,
        explain: {
          en: "Your phone asks for the scores, so it is the client. The league's computer that answers is the server.",
          th: "โทรศัพท์เป็นผู้ขอผลการแข่งขัน จึงเป็นไคลเอนต์ ส่วนคอมพิวเตอร์ของลีกที่ตอบคือเซิร์ฟเวอร์",
        },
      },
      {
        kind: "input",
        prompt: {
          en: "35 students each send 4 requests a minute to the school quiz server. How many requests a minute does the server answer?",
          th: "นักเรียน 35 คน ส่งคำขอคนละ 4 ครั้งต่อนาทีไปที่เซิร์ฟเวอร์ควิซของโรงเรียน เซิร์ฟเวอร์ต้องตอบกี่ครั้งต่อนาที?",
        },
        answer: "140",
        explain: { en: "35 × 4 = 140. One server serves many clients, so servers must be powerful.", th: "35 × 4 = 140 เซิร์ฟเวอร์เดียวรับใช้ไคลเอนต์จำนวนมาก จึงต้องแรง" },
        py: `print(35 * 4)`,
      },
    ],
    intro: {
      en: "How does your browser find a website from just its name? Let's open the internet's phone book.",
      th: "เบราว์เซอร์หาเว็บไซต์จากแค่ชื่อได้อย่างไร? มาเปิดสมุดโทรศัพท์ของอินเทอร์เน็ตกัน",
    },
    win: { en: "Name in, number out. You understand DNS!", th: "ใส่ชื่อ ได้ตัวเลข เข้าใจ DNS แล้ว!" },
    lesson: {
      en: "DNS turns names into IP addresses. Clients ask, servers answer.",
      th: "DNS แปลงชื่อเป็นที่อยู่ไอพี ไคลเอนต์เป็นผู้ขอ เซิร์ฟเวอร์เป็นผู้ตอบ",
    },
  },
  {
    id: "g8-net-03-packets",
    title: { en: "Packet Post", th: "ไปรษณีย์แพ็กเก็ต" },
    difficulty: 3,
    learn: {
      title: { en: "Data travels in packets", th: "ข้อมูลเดินทางเป็นแพ็กเก็ต" },
      points: [
        { en: "Big files are cut into small packets. Each packet has the sender, the receiver and a number.", th: "ไฟล์ใหญ่ถูกตัดเป็นแพ็กเก็ตเล็กๆ แต่ละแพ็กเก็ตมีผู้ส่ง ผู้รับ และหมายเลข" },
        { en: "Routers pass packets along. Packets can take different roads and arrive in any order.", th: "เราเตอร์ส่งต่อแพ็กเก็ต แพ็กเก็ตอาจไปคนละเส้นทางและมาถึงไม่ตามลำดับ" },
        { en: "The receiver uses the numbers to put them back in order.", th: "ผู้รับใช้หมายเลขเรียงแพ็กเก็ตกลับให้ถูกลำดับ" },
        { en: "HTTPS scrambles (encrypts) the packets, so people in between cannot read them. HTTP does not.", th: "HTTPS เข้ารหัสแพ็กเก็ต คนที่อยู่ระหว่างทางจึงอ่านไม่ได้ ส่วน HTTP ไม่เข้ารหัส" },
      ],
      example: "Photo: 4,000 bytes, packet size: 1,000 bytes\n→ 4 packets, numbered 1, 2, 3, 4",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "Which web address keeps your packets secret on the way?", th: "ที่อยู่เว็บใดเก็บแพ็กเก็ตเป็นความลับระหว่างทาง?" },
        options: ["http://market.example.th", "https://market.example.th"],
        answer: 1,
        explain: {
          en: "The S in HTTPS means secure: the packets are encrypted. With plain HTTP, anyone on the route could read them.",
          th: "ตัว S ใน HTTPS หมายถึงปลอดภัย แพ็กเก็ตถูกเข้ารหัส ถ้าเป็น HTTP ธรรมดา ใครอยู่บนเส้นทางก็อ่านได้",
        },
        py: `opts = ["http://market.example.th", "https://market.example.th"]\nprint([u for u in opts if u.startswith("https://")][0])`,
      },
      {
        kind: "input",
        prompt: {
          en: "A photo is 6,400 bytes. Each packet carries 1,500 bytes. How many packets are needed?",
          th: "รูปภาพขนาด 6,400 ไบต์ แพ็กเก็ตหนึ่งบรรจุได้ 1,500 ไบต์ ต้องใช้กี่แพ็กเก็ต?",
        },
        answer: "5",
        hint: { en: "4 packets carry 6,000 bytes. What about the rest?", th: "4 แพ็กเก็ตบรรจุได้ 6,000 ไบต์ แล้วส่วนที่เหลือล่ะ?" },
        explain: { en: "6,400 ÷ 1,500 = 4.27, so 4 full packets plus 1 more for the last 400 bytes: 5.", th: "6,400 ÷ 1,500 = 4.27 จึงต้องมี 4 แพ็กเก็ตเต็ม และอีก 1 แพ็กเก็ตสำหรับ 400 ไบต์ที่เหลือ: 5" },
        py: `import math\nprint(math.ceil(6400 / 1500))`,
      },
      {
        kind: "order",
        prompt: {
          en: "These packets arrived mixed up: 3 'ng Mai', 1 'Hello ', 4 '!', 2 'from Chia'. Put them back in order.",
          th: "แพ็กเก็ตมาถึงแบบสลับกัน: 3 'ng Mai', 1 'Hello ', 4 '!', 2 'from Chia' เรียงกลับให้ถูก",
        },
        items: ["1 Hello", "2 from Chia", "3 ng Mai", "4 !"],
        explain: {
          en: "Sort by packet number: 1, 2, 3, 4. Joined up, they say 'Hello from Chiang Mai!'.",
          th: "เรียงตามหมายเลข 1, 2, 3, 4 ต่อกันได้ว่า 'Hello from Chiang Mai!'",
        },
        py: `arrived = [(3, "ng Mai"), (1, "Hello"), (4, "!"), (2, "from Chia")]\nfor n, text in sorted(arrived):\n    print(n, text)`,
      },
      {
        kind: "choice",
        prompt: { en: "Why does every packet carry the receiver's IP address?", th: "ทำไมทุกแพ็กเก็ตต้องมีที่อยู่ไอพีของผู้รับ?" },
        options: [
          "So routers know where to send it next",
          "So the packet gets bigger",
          "So the packet is encrypted",
          "So the packet arrives first",
        ],
        answer: 0,
        explain: {
          en: "Each router reads the address and passes the packet one step closer, like a post office reading an envelope.",
          th: "เราเตอร์แต่ละตัวอ่านที่อยู่แล้วส่งต่อแพ็กเก็ตให้ใกล้ขึ้นทีละขั้น เหมือนไปรษณีย์อ่านหน้าซอง",
        },
      },
      {
        kind: "input",
        prompt: {
          en: "Routers are linked like this. What is the fewest number of links (hops) from Home to Server?",
          th: "เราเตอร์เชื่อมกันแบบนี้ จากบ้าน (Home) ไปเซิร์ฟเวอร์ (Server) ใช้จำนวนลิงก์ (hop) น้อยที่สุดกี่ลิงก์?",
        },
        code: "Home - A\nHome - C\nA - B\nA - D\nC - D\nB - Server\nD - E\nE - Server",
        answer: "3",
        hint: { en: "Try Home → A → B → Server.", th: "ลอง Home → A → B → Server" },
        explain: {
          en: "Home → A → B → Server uses 3 links. Routes through D need 4. If a link breaks, packets can still go another way.",
          th: "Home → A → B → Server ใช้ 3 ลิงก์ ส่วนเส้นทางผ่าน D ใช้ 4 ถ้าลิงก์ไหนขาด แพ็กเก็ตก็ยังไปทางอื่นได้",
        },
        py: `links = [("Home","A"),("Home","C"),("A","B"),("A","D"),("C","D"),("B","Server"),("D","E"),("E","Server")]\nnext_to = {}\nfor a, b in links:\n    next_to.setdefault(a, []).append(b)\n    next_to.setdefault(b, []).append(a)\nhops = {"Home": 0}\nqueue = ["Home"]\nwhile queue:\n    here = queue.pop(0)\n    for n in next_to[here]:\n        if n not in hops:\n            hops[n] = hops[here] + 1\n            queue.append(n)\nprint(hops["Server"])`,
      },
    ],
    intro: {
      en: "A photo does not fly across the internet in one piece. It goes as a parade of little packets!",
      th: "รูปภาพไม่ได้บินข้ามอินเทอร์เน็ตเป็นชิ้นเดียว แต่เดินทางเป็นขบวนแพ็กเก็ตเล็กๆ!",
    },
    win: { en: "Every packet delivered, in order and secure!", th: "ส่งแพ็กเก็ตครบ เรียงถูก และปลอดภัย!" },
    lesson: {
      en: "Files travel as numbered packets that routers pass along. HTTPS encrypts them so only the receiver can read them.",
      th: "ไฟล์เดินทางเป็นแพ็กเก็ตมีหมายเลข เราเตอร์ส่งต่อให้ HTTPS เข้ารหัสไว้ให้ผู้รับอ่านได้คนเดียว",
    },
  },
  {
    id: "g8-net-04-bandwidth",
    title: { en: "Download Race", th: "แข่งดาวน์โหลด" },
    difficulty: 4,
    learn: {
      title: { en: "Bandwidth and download time", th: "แบนด์วิดท์และเวลาดาวน์โหลด" },
      points: [
        { en: "File sizes use bytes (MB). Internet speeds use bits per second (Mbps).", th: "ขนาดไฟล์ใช้หน่วยไบต์ (MB) ความเร็วเน็ตใช้หน่วยบิตต่อวินาที (Mbps)" },
        { en: "1 byte = 8 bits, so megabits = megabytes × 8.", th: "1 ไบต์ = 8 บิต ดังนั้น เมกะบิต = เมกะไบต์ × 8" },
        { en: "Time in seconds = megabits ÷ speed in Mbps.", th: "เวลา (วินาที) = เมกะบิต ÷ ความเร็ว (Mbps)" },
        { en: "A cable (wired) link is usually faster and steadier than wifi (wireless), but wifi lets you move around.", th: "สายแลน (มีสาย) มักเร็วและนิ่งกว่าไวไฟ (ไร้สาย) แต่ไวไฟให้เราเดินไปไหนก็ได้" },
      ],
      example: "10 MB song on a 40 Mbps line\n10 × 8 = 80 megabits\n80 ÷ 40 = 2 seconds",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "How many megabits are in a 25 MB photo album?", th: "อัลบั้มรูปขนาด 25 MB มีกี่เมกะบิต?" },
        answer: "200",
        placeholder: { en: "megabits", th: "เมกะบิต" },
        explain: { en: "25 × 8 = 200 megabits. Always times by 8 to go from bytes to bits.", th: "25 × 8 = 200 เมกะบิต จากไบต์เป็นบิตให้คูณ 8 เสมอ" },
        py: `print(25 * 8)`,
      },
      {
        kind: "input",
        prompt: { en: "A 50 MB game update downloads on 100 Mbps fibre. How many seconds does it take?", th: "อัปเดตเกม 50 MB ดาวน์โหลดผ่านไฟเบอร์ 100 Mbps ใช้เวลากี่วินาที?" },
        answer: "4",
        placeholder: { en: "seconds", th: "วินาที" },
        explain: { en: "50 × 8 = 400 megabits. 400 ÷ 100 = 4 seconds.", th: "50 × 8 = 400 เมกะบิต 400 ÷ 100 = 4 วินาที" },
        py: `print(50 * 8 // 100)`,
      },
      {
        kind: "input",
        prompt: { en: "A 300 MB festival video downloads at 20 Mbps. How many minutes does it take?", th: "วิดีโองานเทศกาล 300 MB ดาวน์โหลดที่ 20 Mbps ใช้เวลากี่นาที?" },
        answer: "2",
        placeholder: { en: "minutes", th: "นาที" },
        hint: { en: "Find the seconds first, then divide by 60.", th: "หาวินาทีก่อน แล้วหารด้วย 60" },
        explain: { en: "300 × 8 = 2,400 megabits. 2,400 ÷ 20 = 120 seconds = 2 minutes.", th: "300 × 8 = 2,400 เมกะบิต 2,400 ÷ 20 = 120 วินาที = 2 นาที" },
        py: `seconds = 300 * 8 // 20\nprint(seconds // 60)`,
      },
      {
        kind: "choice",
        prompt: { en: "Which line downloads a 1,000 MB movie fastest?", th: "สายแบบไหนดาวน์โหลดหนัง 1,000 MB ได้เร็วที่สุด?" },
        table: {
          columns: ["Line", "Speed"],
          rows: [
            ["Home fibre", "500 Mbps"],
            ["Phone 4G", "40 Mbps"],
            ["Old ADSL", "10 Mbps"],
          ],
        },
        options: ["Home fibre: 16 seconds", "Phone 4G: 200 seconds", "Old ADSL: 800 seconds"],
        answer: 0,
        explain: {
          en: "8,000 megabits ÷ 500 = 16 s, ÷ 40 = 200 s, ÷ 10 = 800 s. More bandwidth means less waiting.",
          th: "8,000 เมกะบิต ÷ 500 = 16 วินาที ÷ 40 = 200 วินาที ÷ 10 = 800 วินาที แบนด์วิดท์มากยิ่งรอน้อย",
        },
        py: `lines = {"Home fibre": 500, "Phone 4G": 40, "Old ADSL": 10}\ntimes = {name: 1000 * 8 // speed for name, speed in lines.items()}\nbest = min(times, key=times.get)\nprint(f"{best}: {times[best]} seconds")`,
      },
      {
        kind: "input",
        prompt: {
          en: "4 people share a 100 Mbps home line, all streaming football at once. About how many Mbps does each get?",
          th: "4 คนใช้เน็ตบ้าน 100 Mbps ร่วมกัน ดูบอลพร้อมกันหมด แต่ละคนได้ประมาณกี่ Mbps?",
        },
        answer: "25",
        placeholder: { en: "Mbps", th: "Mbps" },
        explain: { en: "100 ÷ 4 = 25. Bandwidth is shared, so more users means less for each one.", th: "100 ÷ 4 = 25 แบนด์วิดท์ถูกแบ่งกันใช้ ยิ่งคนมากยิ่งได้คนละน้อย" },
        py: `print(100 // 4)`,
      },
      {
        kind: "choice",
        prompt: { en: "You have an online exam on the desktop PC far from the router. Which is best?", th: "มีสอบออนไลน์ที่คอมตั้งโต๊ะซึ่งอยู่ไกลเราเตอร์ แบบไหนดีที่สุด?" },
        options: ["Plug in a LAN cable", "Use wifi through two walls", "Use the neighbour's open wifi", "Turn on airplane mode"],
        answer: 0,
        explain: {
          en: "A wired cable is steady and does not get weaker through walls. Wifi is handy for phones that move around.",
          th: "สายแลนนิ่งและไม่อ่อนลงเมื่อผ่านกำแพง ส่วนไวไฟสะดวกสำหรับโทรศัพท์ที่ถือเดินไปมา",
        },
      },
    ],
    intro: {
      en: "Why does one download take seconds and another takes minutes? Let's do the maths!",
      th: "ทำไมดาวน์โหลดบางอย่างใช้ไม่กี่วินาที แต่บางอย่างใช้หลายนาที? มาคำนวณกัน!",
    },
    win: { en: "You can predict any download time!", th: "ทำนายเวลาดาวน์โหลดได้ทุกแบบแล้ว!" },
    lesson: {
      en: "Megabits = megabytes × 8, and seconds = megabits ÷ Mbps. Shared bandwidth is split between users.",
      th: "เมกะบิต = เมกะไบต์ × 8 และ วินาที = เมกะบิต ÷ Mbps แบนด์วิดท์ที่ใช้ร่วมกันถูกแบ่งให้ทุกคน",
    },
  },
  {
    id: "g8-net-05-safe-surfer",
    title: { en: "Safe Surfer Challenge", th: "ภารกิจท่องเน็ตอย่างปลอดภัย" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Putting the network together", th: "รวมความรู้เครือข่ายทั้งหมด" },
      points: [
        { en: "Addresses: 4 numbers from 0 to 255. DNS finds the address for a name.", th: "ที่อยู่: ตัวเลข 4 ชุด ชุดละ 0 ถึง 255 และ DNS หาที่อยู่จากชื่อ" },
        { en: "Data goes in numbered packets. HTTPS encrypts them.", th: "ข้อมูลเดินทางเป็นแพ็กเก็ตมีหมายเลข และ HTTPS เข้ารหัสไว้" },
        { en: "On public wifi (café, mall, airport) anyone may be watching: use HTTPS, avoid logging in, and never share files.", th: "ไวไฟสาธารณะ (ร้านกาแฟ ห้าง สนามบิน) อาจมีคนแอบดู ใช้ HTTPS เลี่ยงการล็อกอิน และอย่าแชร์ไฟล์" },
      ],
      example: "Safe:   https://library.example.th\nRisky:  http://free-prizes.example\nRisky:  wifi called \"Free_WiFi_2\" with no owner",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "You are on the free wifi at a shopping mall. What is the safest thing to do?", th: "ใช้ไวไฟฟรีในห้างสรรพสินค้า ข้อใดปลอดภัยที่สุด?" },
        options: [
          "Log in to your family's bank app",
          "Read the news on HTTPS sites and wait to log in at home",
          "Turn on file sharing so friends can see your photos",
          "Join any network that says FREE",
        ],
        answer: 1,
        explain: {
          en: "Strangers can share public wifi, and fake hotspots exist. Browse HTTPS sites and save logins for a trusted network.",
          th: "คนแปลกหน้าใช้ไวไฟสาธารณะร่วมกับเราได้ และมีจุดไวไฟปลอมด้วย ดูเว็บ HTTPS และเก็บการล็อกอินไว้ทำบนเครือข่ายที่ไว้ใจได้",
        },
      },
      {
        kind: "choice",
        prompt: { en: "Which address could be the router inside your home?", th: "ที่อยู่ใดน่าจะเป็นเราเตอร์ในบ้านของเรา?" },
        options: ["8.8.4.4", "256.1.1.1", "192.168.0.1", "142.250.1.1"],
        answer: 2,
        explain: {
          en: "192.168.0.1 is valid and private, the usual home-router address. 256 is not valid, and the others are public.",
          th: "192.168.0.1 ถูกต้องและเป็นแบบส่วนตัว มักเป็นที่อยู่ของเราเตอร์ที่บ้าน ส่วน 256 ใช้ไม่ได้ และข้ออื่นเป็นแบบสาธารณะ",
        },
        py: PY_VALID + PY_PRIVATE + `opts = ["8.8.4.4", "256.1.1.1", "192.168.0.1", "142.250.1.1"]\nprint([o for o in opts if valid(o) and private(o)][0])`,
      },
      {
        kind: "order",
        prompt: { en: "Put in order: you open https://market.example.th and the page appears.", th: "เรียงลำดับ: เปิด https://market.example.th จนหน้าเว็บขึ้น" },
        items: [
          "DNS finds the server's IP address",
          "Browser and server set up an encrypted HTTPS link",
          "Browser sends a request for the page",
          "The page travels back as packets through routers",
          "Browser puts the packets in order and shows the page",
        ],
        explain: {
          en: "Look up the address, lock the connection, ask, receive packets, rebuild the page. That is every visit you make!",
          th: "ค้นที่อยู่ ล็อกการเชื่อมต่อ ส่งคำขอ รับแพ็กเก็ต แล้วประกอบหน้าเว็บ ทุกครั้งที่เข้าเว็บเป็นแบบนี้!",
        },
        py: `steps = ["DNS finds the server's IP address", "Browser and server set up an encrypted HTTPS link", "Browser sends a request for the page", "The page travels back as packets through routers", "Browser puts the packets in order and shows the page"]\nfor s in steps:\n    print(s)`,
      },
      {
        kind: "input",
        prompt: { en: "Café wifi runs at 30 Mbps. How many seconds to download a 120 MB homework video?", th: "ไวไฟร้านกาแฟเร็ว 30 Mbps ดาวน์โหลดวิดีโอการบ้าน 120 MB ใช้กี่วินาที?" },
        answer: "32",
        placeholder: { en: "seconds", th: "วินาที" },
        explain: { en: "120 × 8 = 960 megabits. 960 ÷ 30 = 32 seconds.", th: "120 × 8 = 960 เมกะบิต 960 ÷ 30 = 32 วินาที" },
        py: `print(120 * 8 // 30)`,
      },
      {
        kind: "input",
        prompt: {
          en: "A 10,000-byte message is sent in 1,500-byte packets. 2 packets get lost and are sent again. How many packets are sent in total?",
          th: "ข้อความขนาด 10,000 ไบต์ ส่งเป็นแพ็กเก็ตละ 1,500 ไบต์ หาย 2 แพ็กเก็ตจึงส่งใหม่ รวมแล้วส่งทั้งหมดกี่แพ็กเก็ต?",
        },
        answer: "9",
        hint: { en: "First count the packets needed, then add the resent ones.", th: "นับแพ็กเก็ตที่ต้องใช้ก่อน แล้วบวกแพ็กเก็ตที่ส่งใหม่" },
        explain: { en: "10,000 ÷ 1,500 = 6.67, so 7 packets. 2 are resent: 7 + 2 = 9.", th: "10,000 ÷ 1,500 = 6.67 จึงต้องใช้ 7 แพ็กเก็ต ส่งใหม่ 2: 7 + 2 = 9" },
        py: `import math\nprint(math.ceil(10000 / 1500) + 2)`,
      },
      {
        kind: "choice",
        prompt: { en: "A website asks for your password but the address starts with http:// (no S). What should you do?", th: "เว็บไซต์ขอรหัสผ่าน แต่ที่อยู่ขึ้นต้นด้วย http:// (ไม่มี S) ควรทำอย่างไร?" },
        options: ["Type it quickly", "Do not type it, and tell a parent or teacher", "Send it in a chat instead", "Turn off the wifi and type it"],
        answer: 1,
        explain: {
          en: "Without HTTPS the password travels unencrypted. Stop, and ask a trusted adult to check the site.",
          th: "ถ้าไม่มี HTTPS รหัสผ่านจะเดินทางแบบไม่เข้ารหัส หยุดก่อน แล้วให้ผู้ใหญ่ที่ไว้ใจช่วยตรวจเว็บ",
        },
      },
    ],
    intro: {
      en: "Boss time! Use everything you know about networks to surf safely and smartly.",
      th: "ด่านบอส! ใช้ทุกอย่างที่รู้เรื่องเครือข่าย เพื่อท่องเน็ตอย่างปลอดภัยและฉลาด",
    },
    win: { en: "Network Nest cleared! You surf like a pro and stay safe.", th: "ผ่านรังเครือข่ายแล้ว! ท่องเน็ตเก่งและปลอดภัยแบบมือโปร" },
    lesson: {
      en: "Addresses, DNS, packets and HTTPS work together every time you open a page. On public wifi, stay on HTTPS and save logins for home.",
      th: "ที่อยู่ไอพี DNS แพ็กเก็ต และ HTTPS ทำงานร่วมกันทุกครั้งที่เปิดเว็บ บนไวไฟสาธารณะให้ใช้ HTTPS และเก็บการล็อกอินไว้ทำที่บ้าน",
    },
  },
];
