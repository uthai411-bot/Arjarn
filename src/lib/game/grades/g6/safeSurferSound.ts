// Grade 6 · Island 8 · Safe Surfer Sound (puzzle): strong passwords and counting combinations,
// two-factor login, phishing messages and look-alike web addresses, personal information,
// digital footprint, checking if online information is true, and cyberbullying — what to do
// and who to tell (สสวท. ป.6 การใช้เทคโนโลยีสารสนเทศอย่างปลอดภัย รู้เท่าทันสื่อ; CSTA 1B-NI-04 /
// 2-NI-05 / 1B-IC-21). "Tell a trusted adult" is part of every right answer when something
// feels wrong. Counting and web-address rounds are computed by `py`.
import type { PuzzleLevelData } from "../../puzzleLevels";

/** Python: the host part of a web address (what comes before the first / after the scheme). */
const URL_FNS = `def host(u):
    return u.split("://")[-1].split("/")[0]

def main_site(u):
    return ".".join(host(u).split(".")[-2:])
`;

export const SAFE_SURFER_SOUND: PuzzleLevelData[] = [
  {
    id: "g6-safety-01-passwords",
    title: { en: "Password Power", th: "พลังรหัสผ่าน" },
    difficulty: 1,
    learn: {
      title: { en: "Make passwords strong and keep them private", th: "ตั้งรหัสผ่านให้แข็งแรง และเก็บเป็นความลับ" },
      points: [
        { en: "Long is strong. Joining 3 or 4 random words is long and easy to remember.", th: "ยาวคือแข็งแรง การต่อคำสุ่ม 3–4 คำได้รหัสที่ยาวและจำง่าย" },
        { en: "Mix small letters, capitals, numbers and symbols.", th: "ผสมตัวพิมพ์เล็ก ตัวพิมพ์ใหญ่ ตัวเลข และสัญลักษณ์" },
        { en: "Never use your name, birthday or phone number. Others can guess them.", th: "อย่าใช้ชื่อ วันเกิด หรือเบอร์โทรศัพท์ เพราะคนอื่นเดาได้" },
        { en: "Share passwords only with your parent or guardian, never with friends.", th: "บอกรหัสผ่านได้แค่พ่อแม่หรือผู้ปกครอง ไม่บอกเพื่อน" },
      ],
      example: "Weak: somchai2014\nStrong: Kite!Noodle7Cloud",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "Which password is the strongest?", th: "รหัสผ่านไหนแข็งแรงที่สุด?" },
        options: ["Mango!Kite7River#Blue", "123456", "mali2014", "password"],
        answer: 0,
        explain: { en: "It is long, uses random words, and mixes capitals, numbers and symbols.", th: "ยาว ใช้คำสุ่ม และผสมตัวพิมพ์ใหญ่ ตัวเลข และสัญลักษณ์" },
      },
      {
        kind: "choice",
        prompt: { en: "Mali was born in 2014. Which password is the easiest to guess?", th: "มะลิเกิดปี 2014 รหัสผ่านไหนเดาง่ายที่สุด?" },
        options: ["mali2014", "Tr33-Bus-Lamp-Cloud", "Rain$Cup9Moon", "k7#Pq2!zXw"],
        answer: 0,
        explain: { en: "A name plus a birth year is the first thing someone would try.", th: "ชื่อกับปีเกิดเป็นสิ่งแรกที่คนจะลองเดา" },
      },
      {
        kind: "choice",
        prompt: { en: "Who can you share your password with?", th: "เราบอกรหัสผ่านกับใครได้บ้าง?" },
        options: ["Your parent or guardian", "Your best friend", "A gamer who asks nicely", "Everyone in your class chat"],
        answer: 0,
        explain: {
          en: "Even best friends can fall out or make mistakes. A parent or guardian helps keep your accounts safe.",
          th: "แม้แต่เพื่อนสนิทก็อาจทะเลาะกันหรือพลาดได้ พ่อแม่หรือผู้ปกครองช่วยดูแลบัญชีของเราให้ปลอดภัย",
        },
      },
      {
        kind: "input",
        prompt: { en: "Count every character, including dashes. How long is this password?", th: "นับทุกตัวอักขระ รวมขีดด้วย รหัสผ่านนี้ยาวกี่ตัว?" },
        code: "Sun-Rice-42",
        answer: "11",
        explain: { en: "S-u-n, a dash, R-i-c-e, a dash, 4-2: 11 characters. Longer is stronger.", th: "S-u-n ขีด R-i-c-e ขีด 4-2: 11 ตัว ยิ่งยาวยิ่งแข็งแรง" },
        py: 'print(len("Sun-Rice-42"))',
      },
      {
        kind: "choice",
        prompt: { en: "You use the same password for every app. Why is that risky?", th: "ใช้รหัสผ่านเดียวกันทุกแอป ทำไมจึงเสี่ยง?" },
        options: [
          "If one app leaks it, all your accounts can be opened",
          "Apps do not allow the same password",
          "It makes the internet slower",
          "It is not risky at all",
        ],
        answer: 0,
        explain: { en: "One leak would unlock everything. Use a different password for each account.", th: "รั่วที่เดียวก็เปิดได้ทุกบัญชี ควรใช้รหัสผ่านต่างกันในแต่ละบัญชี" },
      },
      {
        kind: "choice",
        prompt: { en: "You think someone knows your password. What should you do first?", th: "สงสัยว่ามีคนรู้รหัสผ่านของเรา ควรทำอะไรก่อน?" },
        options: [
          "Tell a trusted adult and change the password together",
          "Do nothing and hope for the best",
          "Post about it online",
          "Delete all your files",
        ],
        answer: 0,
        explain: { en: "A trusted adult can help you change it quickly and check your account is safe.", th: "ผู้ใหญ่ที่ไว้ใจช่วยเปลี่ยนรหัสได้เร็ว และตรวจว่าบัญชียังปลอดภัย" },
      },
    ],
    intro: {
      en: "Welcome to Safe Surfer Sound! Before we ride the internet waves, let's build a strong password.",
      th: "ยินดีต้อนรับสู่ช่องแคบท่องเน็ตปลอดภัย! ก่อนโต้คลื่นอินเทอร์เน็ต มาสร้างรหัสผ่านที่แข็งแรงกัน",
    },
    win: { en: "Your passwords are super strong!", th: "รหัสผ่านของเราแข็งแรงมาก!" },
    lesson: {
      en: "Long, mixed and not about you. A different password for each account, shared only with your parent or guardian.",
      th: "ยาว ผสมหลายแบบ และไม่เกี่ยวกับตัวเรา ใช้รหัสต่างกันทุกบัญชี และบอกได้แค่พ่อแม่หรือผู้ปกครอง",
    },
  },
  {
    id: "g6-safety-02-combos",
    title: { en: "Count the Combos", th: "นับจำนวนแบบ" },
    difficulty: 2,
    learn: {
      title: { en: "Why longer passwords are harder to guess", th: "ทำไมรหัสยาวจึงเดายาก" },
      points: [
        { en: "Each spot has some choices. Multiply the choices for every spot.", th: "แต่ละตำแหน่งมีตัวเลือกจำนวนหนึ่ง ให้คูณตัวเลือกของทุกตำแหน่ง" },
        { en: "Small letters a–z give 26 choices. Add capitals and digits: 26 + 26 + 10 = 62.", th: "ตัวพิมพ์เล็ก a–z มี 26 แบบ เพิ่มตัวพิมพ์ใหญ่และตัวเลข: 26 + 26 + 10 = 62" },
        { en: "One more character multiplies the total again. Length grows the number fastest.", th: "เพิ่มอีกหนึ่งตัวก็คูณจำนวนแบบอีกรอบ ความยาวทำให้จำนวนแบบเพิ่มเร็วที่สุด" },
      ],
      example: "A 2-digit lock: 10 × 10 = 100 codes (00 to 99)",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "A bike lock has 3 dials, each 0 to 9. How many codes are there?", th: "กุญแจจักรยานมี 3 วง แต่ละวงเป็น 0 ถึง 9 มีรหัสได้กี่แบบ?" },
        answer: "1000",
        explain: { en: "10 × 10 × 10 = 1000 codes, from 000 to 999.", th: "10 × 10 × 10 = 1000 แบบ ตั้งแต่ 000 ถึง 999" },
        py: "print(10 ** 3)",
      },
      {
        kind: "input",
        prompt: { en: "A password has 2 small letters, a to z. How many passwords are possible?", th: "รหัสผ่านมีตัวพิมพ์เล็ก a ถึง z สองตัว ตั้งได้กี่แบบ?" },
        answer: "676",
        explain: { en: "26 choices for each spot: 26 × 26 = 676.", th: "แต่ละตำแหน่งมี 26 แบบ: 26 × 26 = 676" },
        py: "print(26 ** 2)",
      },
      {
        kind: "input",
        prompt: { en: "Small letters, capital letters and digits 0–9. How many characters in total?", th: "ตัวพิมพ์เล็ก ตัวพิมพ์ใหญ่ และตัวเลข 0–9 รวมกันมีกี่ตัว?" },
        answer: "62",
        explain: { en: "26 + 26 + 10 = 62 choices for every spot.", th: "26 + 26 + 10 = 62 แบบต่อหนึ่งตำแหน่ง" },
        py: "import string\nprint(len(string.ascii_lowercase + string.ascii_uppercase + string.digits))",
      },
      {
        kind: "input",
        prompt: { en: "A robot tries one 4-digit PIN every second. At most, how many seconds to try them all?", th: "หุ่นยนต์ลอง PIN 4 หลักวินาทีละรหัส อย่างมากต้องใช้กี่วินาทีจึงลองครบ?" },
        answer: "10000",
        explain: { en: "10 × 10 × 10 × 10 = 10000 PINs, so 10000 seconds, about 2 hours 47 minutes.", th: "10 × 10 × 10 × 10 = 10000 รหัส จึงใช้ 10000 วินาที ประมาณ 2 ชั่วโมง 47 นาที" },
        py: "print(10 ** 4)",
      },
      {
        kind: "choice",
        prompt: { en: "You add one more small letter to a password. The number of possible passwords becomes…", th: "เพิ่มตัวพิมพ์เล็กอีกหนึ่งตัวในรหัสผ่าน จำนวนแบบที่เป็นไปได้จะกลายเป็น…" },
        options: ["26 times more", "1 more", "2 times more", "10 times more"],
        answer: 0,
        explain: { en: "The new spot has 26 choices, so every old password now has 26 versions.", th: "ตำแหน่งใหม่มี 26 แบบ รหัสเดิมทุกตัวจึงแตกได้อีก 26 แบบ" },
        py: 'print(f"{26 ** 5 // 26 ** 4} times more")',
      },
      {
        kind: "choice",
        prompt: { en: "Which has MORE possible passwords?", th: "แบบไหนมีจำนวนรหัสผ่านที่เป็นไปได้มากกว่า?" },
        options: ["8 small letters", "4 mixed characters (a–z, A–Z, 0–9)"],
        answer: 0,
        explain: {
          en: "26 multiplied 8 times is about 200 billion. 62 multiplied 4 times is under 15 million. Length wins!",
          th: "26 คูณกัน 8 ครั้งได้ประมาณ 2 แสนล้าน ส่วน 62 คูณกัน 4 ครั้งได้ไม่ถึง 15 ล้าน ความยาวชนะ!",
        },
        hint: { en: "Work out 26 × 26 × … (8 times) and 62 × 62 × 62 × 62.", th: "คำนวณ 26 × 26 × … (8 ครั้ง) และ 62 × 62 × 62 × 62" },
        py: 'print("8 small letters" if 26 ** 8 > 62 ** 4 else "4 mixed characters (a–z, A–Z, 0–9)")',
      },
    ],
    intro: {
      en: "How long would a robot need to guess your password? Let's do the maths!",
      th: "หุ่นยนต์ต้องใช้เวลานานแค่ไหนจึงจะเดารหัสผ่านของเราได้? มาคำนวณกัน!",
    },
    win: { en: "You proved why long passwords win!", th: "พิสูจน์ได้แล้วว่าทำไมรหัสยาวจึงชนะ!" },
    lesson: {
      en: "Multiply the choices for every spot. Each extra character multiplies the total, so length matters most.",
      th: "คูณตัวเลือกของทุกตำแหน่ง ทุกตัวที่เพิ่มขึ้นจะคูณจำนวนแบบอีกรอบ ความยาวจึงสำคัญที่สุด",
    },
  },
  {
    id: "g6-safety-03-login",
    title: { en: "Lock the Login", th: "ล็อกการเข้าสู่ระบบ" },
    difficulty: 3,
    learn: {
      title: { en: "Two-factor login and phishing", th: "การยืนยันตัวตนสองขั้นและฟิชชิง" },
      points: [
        { en: "Two-factor login asks for your password AND a second check, like a code sent to a parent's phone.", th: "การยืนยันสองขั้นขอทั้งรหัสผ่านและการตรวจอีกชั้น เช่น รหัสที่ส่งไปยังโทรศัพท์ของผู้ปกครอง" },
        { en: "Never give that code to anyone. Real companies never ask for it.", th: "ห้ามให้รหัสนั้นกับใคร บริษัทจริงไม่เคยขอ" },
        { en: "Phishing is a fake message that tries to trick you into giving passwords, codes or money.", th: "ฟิชชิงคือข้อความหลอกที่พยายามให้เราบอกรหัสผ่าน รหัสยืนยัน หรือเงิน" },
        { en: "Warning signs: it rushes you, offers prizes, has odd links, or asks for secrets.", th: "สัญญาณอันตราย: เร่งให้รีบ ให้รางวัล มีลิงก์แปลก ๆ หรือขอข้อมูลลับ" },
      ],
      example: "'Free 1000 gems! Log in here in 5 minutes!'\n→ rushing + prize + strange link = phishing",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "What is two-factor login?", th: "การยืนยันตัวตนสองขั้นคืออะไร?" },
        options: [
          "A password plus a second check, like a code on a phone",
          "Typing your password twice",
          "Two people sharing one account",
          "A password with two numbers in it",
        ],
        answer: 0,
        explain: {
          en: "Even if someone steals your password, they still do not have the second check.",
          th: "แม้มีคนขโมยรหัสผ่านไปได้ เขาก็ยังไม่มีการตรวจชั้นที่สอง",
        },
      },
      {
        kind: "input",
        prompt: { en: "A login code has 6 digits. How many different codes are possible?", th: "รหัสยืนยันมี 6 หลัก มีรหัสได้กี่แบบ?" },
        answer: "1000000",
        accept: ["1 000 000", "one million"],
        explain: { en: "10 multiplied 6 times is 1,000,000. And the code changes every time, so guessing is very hard.", th: "10 คูณกัน 6 ครั้งได้ 1,000,000 และรหัสเปลี่ยนทุกครั้ง จึงเดายากมาก" },
        py: "print(10 ** 6)",
      },
      {
        kind: "choice",
        prompt: { en: "A message says: 'I'm from the game team. Send me the 6-digit code we just sent you.' What do you do?", th: "มีข้อความว่า 'เราคือทีมงานเกม ส่งรหัส 6 หลักที่เพิ่งส่งไปให้หน่อย' เราควรทำอย่างไร?" },
        options: [
          "Don't send it. Show the message to a trusted adult",
          "Send it, because they are the game team",
          "Send only the first 3 digits",
          "Reply and ask for a prize first",
        ],
        answer: 0,
        explain: {
          en: "That code is the key to your account. Real teams never ask for it. Show a trusted adult and report it together.",
          th: "รหัสนั้นคือกุญแจเข้าบัญชีของเรา ทีมงานจริงไม่เคยขอ ให้ผู้ใหญ่ที่ไว้ใจดู แล้วช่วยกันรายงาน",
        },
      },
      {
        kind: "choice",
        prompt: { en: "Which message is most likely phishing?", th: "ข้อความไหนน่าจะเป็นฟิชชิงมากที่สุด?" },
        options: [
          "You WON a free phone! Click this link in 10 minutes and type your password!",
          "Class 6/2: sports day is on Friday. Bring a water bottle. (from your teacher in the school app)",
          "Dinner is at 6. Love, Mum",
          "Your library book is due next Monday. (from the school library)",
        ],
        answer: 0,
        explain: { en: "A prize, a rush, a link and a password request: four warning signs in one message.", th: "รางวัล การเร่ง ลิงก์ และการขอรหัสผ่าน: สัญญาณอันตรายสี่อย่างในข้อความเดียว" },
      },
      {
        kind: "choice",
        prompt: { en: "Which is a warning sign of phishing?", th: "ข้อไหนเป็นสัญญาณอันตรายของฟิชชิง?" },
        options: [
          "It rushes you: 'Act now or lose your account!'",
          "It comes from your teacher's usual school app",
          "It has no link and asks for nothing",
          "It says 'see you tomorrow'",
        ],
        answer: 0,
        explain: { en: "Tricksters rush you so you do not stop and think. Slow down and ask an adult.", th: "มิจฉาชีพเร่งเราเพื่อไม่ให้หยุดคิด ให้ใจเย็นแล้วถามผู้ใหญ่" },
      },
      {
        kind: "order",
        prompt: { en: "A strange message arrives. Put the safe steps in order.", th: "มีข้อความแปลก ๆ เข้ามา เรียงขั้นตอนที่ปลอดภัย" },
        items: ["Stop and don't click the link", "Show the message to a trusted adult", "Report or block it together with the adult"],
        explain: {
          en: "Stop first, so nothing bad happens. Then get help. Then report it so it cannot trick others.",
          th: "หยุดก่อน เพื่อไม่ให้เกิดเรื่องไม่ดี แล้วขอความช่วยเหลือ จากนั้นรายงานเพื่อไม่ให้หลอกคนอื่นได้",
        },
      },
    ],
    intro: {
      en: "Some messages are fishing for your secrets! Learn to lock your login and spot the bait.",
      th: "บางข้อความกำลังตกปลาหาความลับของเรา! มาเรียนวิธีล็อกบัญชีและจับเหยื่อล่อกัน",
    },
    win: { en: "No phisher can catch you!", th: "ไม่มีใครตกเราได้แล้ว!" },
    lesson: {
      en: "Two-factor login adds a second lock. Never share codes or passwords. When a message feels wrong, stop and tell a trusted adult.",
      th: "การยืนยันสองขั้นเพิ่มกุญแจชั้นที่สอง ห้ามบอกรหัสหรือรหัสผ่าน ถ้าข้อความดูแปลก ให้หยุดแล้วบอกผู้ใหญ่ที่ไว้ใจ",
    },
  },
  {
    id: "g6-safety-04-fake-sites",
    title: { en: "Spot the Fake", th: "จับของปลอม" },
    difficulty: 4,
    learn: {
      title: { en: "Fake sites and real facts", th: "เว็บปลอมและข้อมูลจริง" },
      points: [
        { en: "Fake sites copy real names with tiny changes: an l for an i, or 0 for o.", th: "เว็บปลอมลอกชื่อจริงแต่เปลี่ยนนิดเดียว: ตัว l แทน i หรือเลข 0 แทนตัว o" },
        { en: "Read a web address up to the first /. The real site is the name at the END of that part.", th: "อ่านที่อยู่เว็บจนถึงเครื่องหมาย / ตัวแรก เว็บไซต์จริงคือชื่อที่อยู่ท้ายสุดของส่วนนั้น" },
        { en: "Keep personal information private: home address, phone, school, and photos of you.", th: "เก็บข้อมูลส่วนตัวเป็นความลับ: ที่อยู่บ้าน เบอร์โทร โรงเรียน และรูปของเรา" },
        { en: "Not everything online is true. Check trusted sources and ask an adult.", th: "ไม่ใช่ทุกอย่างในเน็ตเป็นความจริง ตรวจจากแหล่งที่เชื่อถือได้และถามผู้ใหญ่" },
      ],
      example: "games.starkids.com/play → ends in starkids.com ✔\nstarkids.com.win-prize.net/play → ends in win-prize.net ✘",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "Your game StarKids lives at starkids.com. Which is the real login page?", th: "เกม StarKids อยู่ที่ starkids.com หน้าเข้าสู่ระบบจริงคือข้อไหน?" },
        options: ["starkids.com/login", "starklds.com/login", "starkids.com.free-gems.net/login", "star-kids-prize.com/login"],
        answer: 0,
        explain: { en: "Only the first one is exactly starkids.com before the /. The others only look similar.", th: "มีแค่ข้อแรกที่เป็น starkids.com พอดีก่อนเครื่องหมาย / ข้ออื่นแค่ดูคล้าย" },
        py: `${URL_FNS}\nopts = ["starklds.com/login", "starkids.com/login", "star-kids-prize.com/login", "starkids.com.free-gems.net/login"]\nprint([u for u in opts if host(u) == "starkids.com"][0])`,
      },
      {
        kind: "choice",
        prompt: { en: "Compare starkids.com and starklds.com. What changed?", th: "เทียบ starkids.com กับ starklds.com อะไรเปลี่ยนไป?" },
        options: ["i became l", "s became z", "k became c", ".com became .net"],
        answer: 0,
        explain: { en: "A small l looks almost like an i. Tricksters hope you do not notice.", th: "ตัว l เล็กดูเกือบเหมือนตัว i มิจฉาชีพหวังว่าเราจะไม่ทันสังเกต" },
        py: 'a, b = "starkids.com", "starklds.com"\nx, y = [(p, q) for p, q in zip(a, b) if p != q][0]\nprint(f"{x} became {y}")',
      },
      {
        kind: "input",
        prompt: { en: "Which site does this address really go to? Type the site name at the end, before the /.", th: "ที่อยู่นี้พาไปเว็บไหนจริง ๆ? พิมพ์ชื่อเว็บที่อยู่ท้ายสุดก่อนเครื่องหมาย /" },
        code: "starkids.com.free-gems.net/login",
        answer: "free-gems.net",
        exact: true,
        placeholder: { en: "the real site", th: "เว็บไซต์จริง" },
        explain: { en: "Read from the right, just before the /. This site is free-gems.net, not StarKids!", th: "อ่านจากขวา ตรงก่อนเครื่องหมาย / เว็บนี้คือ free-gems.net ไม่ใช่ StarKids!" },
        hint: { en: "Ignore what comes first. Look at the end of the name.", th: "อย่าดูส่วนหน้า ให้ดูท้ายชื่อ" },
        py: `${URL_FNS}\nprint(main_site("starkids.com.free-gems.net/login"))`,
      },
      {
        kind: "choice",
        prompt: { en: "Which is OK to share in a public game chat?", th: "ข้อไหนบอกในแชตเกมสาธารณะได้?" },
        options: ["Your favourite fruit", "Your home address", "Your phone number", "Your school and class"],
        answer: 0,
        explain: {
          en: "A favourite fruit cannot help a stranger find you. Address, phone and school can, so keep them private.",
          th: "ผลไม้ที่ชอบไม่ทำให้คนแปลกหน้าตามหาเราได้ แต่ที่อยู่ เบอร์โทร และโรงเรียนทำได้ จึงต้องเก็บเป็นความลับ",
        },
      },
      {
        kind: "choice",
        prompt: { en: "What is your digital footprint?", th: "ร่องรอยดิจิทัลของเราคืออะไร?" },
        options: [
          "Everything you post and do online, which can stay for a long time",
          "The marks your shoes leave on a tablet screen",
          "Only the games you have downloaded",
          "Something that is deleted when you close the app",
        ],
        answer: 0,
        explain: {
          en: "Posts, comments and photos can be copied and saved by others. Think before you post: would you be happy for a teacher to see it?",
          th: "โพสต์ ความคิดเห็น และรูป อาจถูกคนอื่นคัดลอกเก็บไว้ คิดก่อนโพสต์: ถ้าครูเห็นแล้วเราจะสบายใจไหม?",
        },
      },
      {
        kind: "choice",
        prompt: { en: "A post says: 'Drinking cola cures a fever!' It has 10,000 likes. What should you do?", th: "มีโพสต์ว่า 'ดื่มน้ำอัดลมรักษาไข้ได้!' มีคนกดถูกใจ 10,000 คน ควรทำอย่างไร?" },
        options: [
          "Check trusted sources, like a doctor or official health sites, and ask an adult",
          "Believe it, because lots of people liked it",
          "Share it with everyone fast",
          "Believe it, because it has a photo",
        ],
        answer: 0,
        explain: {
          en: "Likes do not make something true. Check who wrote it and what trusted experts say.",
          th: "ยอดถูกใจไม่ได้ทำให้เรื่องจริง ตรวจว่าใครเขียน และผู้เชี่ยวชาญที่เชื่อถือได้พูดว่าอะไร",
        },
      },
    ],
    intro: {
      en: "Some websites wear disguises! Become a fake-spotter and keep your information safe.",
      th: "บางเว็บไซต์ปลอมตัวมา! มาเป็นนักจับของปลอม แล้วเก็บข้อมูลของเราให้ปลอดภัย",
    },
    win: { en: "Sharp eyes! No fake gets past you.", th: "ตาไวมาก! ไม่มีของปลอมหลุดรอดไปได้" },
    lesson: {
      en: "Read web addresses carefully, keep personal information private, think before you post, and check facts.",
      th: "อ่านที่อยู่เว็บให้ดี เก็บข้อมูลส่วนตัว คิดก่อนโพสต์ และตรวจสอบข้อเท็จจริง",
    },
  },
  {
    id: "g6-safety-05-boss",
    title: { en: "Safe Surfer Boss", th: "บอสนักท่องเน็ตปลอดภัย" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "When something online feels wrong", th: "เมื่อมีอะไรในเน็ตที่รู้สึกไม่ดี" },
      points: [
        { en: "Cyberbullying is being mean to someone online again and again. It is never your fault.", th: "การกลั่นแกล้งออนไลน์คือการทำร้ายจิตใจใครซ้ำ ๆ บนโลกออนไลน์ ไม่ใช่ความผิดของเรา" },
        { en: "Stop, Save, Block, Tell: don't reply, take a screenshot, block the account, and tell a trusted adult.", th: "หยุด เก็บ บล็อก บอก: ไม่ตอบโต้ แคปหน้าจอ บล็อกบัญชี และบอกผู้ใหญ่ที่ไว้ใจ" },
        { en: "Trusted adults are parents, guardians and teachers. You can tell them at any step.", th: "ผู้ใหญ่ที่ไว้ใจได้คือพ่อแม่ ผู้ปกครอง และครู บอกได้ทุกเมื่อ" },
        { en: "If an online friend asks for secrets, photos or to meet, stop and tell an adult straight away.", th: "ถ้าเพื่อนออนไลน์ขอให้เก็บความลับ ขอรูป หรือนัดเจอ ให้หยุดแล้วบอกผู้ใหญ่ทันที" },
      ],
      example: "Kind words online are a superpower:\n'Are you OK? Let's tell Kru Nok together.'",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "Someone keeps posting mean comments about you in a group chat. What should you do?", th: "มีคนโพสต์ข้อความใจร้ายเกี่ยวกับเราในแชตกลุ่มซ้ำ ๆ ควรทำอย่างไร?" },
        options: [
          "Don't reply, take screenshots, block them, and tell a trusted adult",
          "Post mean things back",
          "Keep it a secret so nobody worries",
          "Delete your account and tell no one",
        ],
        answer: 0,
        explain: {
          en: "Replying can make it worse. Screenshots are proof, and a trusted adult can help stop it.",
          th: "การตอบโต้อาจทำให้แย่ลง ภาพหน้าจอคือหลักฐาน และผู้ใหญ่ที่ไว้ใจช่วยหยุดเรื่องนี้ได้",
        },
      },
      {
        kind: "order",
        prompt: {
          en: "Someone is being mean online. Put the steps in the order of the rule's name: Stop, Save, Block, Tell.",
          th: "มีคนใจร้ายในเน็ต เรียงขั้นตอนตามชื่อกฎ: หยุด เก็บ บล็อก บอก",
        },
        items: ["Stop: don't reply", "Save: take a screenshot", "Block: block the account", "Tell: show a trusted adult"],
        explain: {
          en: "Stop, Save, Block, Tell. Telling an adult is the most important step. You never have to wait: you can tell an adult first, or at any step.",
          th: "หยุด เก็บ บล็อก บอก การบอกผู้ใหญ่สำคัญที่สุด ไม่ต้องรอ จะบอกผู้ใหญ่ก่อนเลยหรือตอนไหนก็ได้",
        },
        hint: { en: "Save the proof before you block, or you may lose it.", th: "เก็บหลักฐานก่อนบล็อก ไม่อย่างนั้นอาจหายไป" },
      },
      {
        kind: "choice",
        prompt: { en: "Your friend is being teased online and feels sad. How can you help?", th: "เพื่อนถูกล้อเลียนในเน็ตและรู้สึกเศร้า เราช่วยได้อย่างไร?" },
        options: [
          "Be kind to them and help them tell a teacher or parent",
          "Share the mean posts so more people see",
          "Laugh along so you are not teased too",
          "Tell them to just ignore it forever",
        ],
        answer: 0,
        explain: { en: "Standing by a friend and getting an adult's help makes a real difference.", th: "การอยู่เคียงข้างเพื่อนและขอความช่วยเหลือจากผู้ใหญ่ช่วยได้จริง" },
      },
      {
        kind: "choice",
        prompt: {
          en: "A new online friend asks for your photo and home address, and says 'keep it our secret'. What do you do?",
          th: "เพื่อนออนไลน์คนใหม่ขอรูปและที่อยู่บ้าน แล้วบอกว่า 'เก็บเป็นความลับของเรานะ' เราควรทำอย่างไร?",
        },
        options: [
          "Don't share. Stop chatting and tell a trusted adult straight away",
          "Send only the photo",
          "Send the address but not the photo",
          "Keep the secret like they asked",
        ],
        answer: 0,
        explain: {
          en: "Safe people never ask children to keep secrets from their parents. You will not be in trouble for telling.",
          th: "คนที่ปลอดภัยจะไม่ขอให้เด็กเก็บความลับจากพ่อแม่ การบอกผู้ใหญ่ไม่ทำให้เราเดือดร้อน",
        },
      },
      {
        kind: "input",
        prompt: { en: "A password has 6 characters, each from 62. How many passwords are possible?", th: "รหัสผ่านยาว 6 ตัว แต่ละตัวเลือกได้ 62 แบบ ตั้งได้กี่แบบ?" },
        answer: "56800235584",
        explain: {
          en: "62 multiplied 6 times is 56,800,235,584: almost 57 billion! Make it longer and it grows even faster.",
          th: "62 คูณกัน 6 ครั้งได้ 56,800,235,584: เกือบ 5 หมื่น 7 พันล้าน! ถ้าทำให้ยาวขึ้น จำนวนจะเพิ่มเร็วยิ่งขึ้นอีก",
        },
        hint: { en: "62 × 62 × 62 × 62 × 62 × 62.", th: "62 × 62 × 62 × 62 × 62 × 62" },
        py: "print(62 ** 6)",
      },
      {
        kind: "choice",
        prompt: { en: "StarKids lives at starkids.com. Which link is safe to log in on?", th: "StarKids อยู่ที่ starkids.com ลิงก์ไหนปลอดภัยสำหรับเข้าสู่ระบบ?" },
        options: [
          "https://starkids.com/login",
          "http://starkids.com.login-prize.net",
          "https://starklds.com/login",
          "https://starkids-free-gems.com/login",
        ],
        answer: 0,
        explain: {
          en: "It starts with https (the padlock) and the site is exactly starkids.com. The others are look-alikes. If unsure, ask an adult before you type anything.",
          th: "ขึ้นต้นด้วย https (รูปแม่กุญแจ) และเป็น starkids.com พอดี ข้ออื่นเป็นเว็บหน้าคล้าย ถ้าไม่แน่ใจ ให้ถามผู้ใหญ่ก่อนพิมพ์อะไร",
        },
        py: `${URL_FNS}\nopts = ["http://starkids.com.login-prize.net", "https://starklds.com/login", "https://starkids.com/login", "https://starkids-free-gems.com/login"]\nprint([u for u in opts if u.startswith("https://") and host(u) == "starkids.com"][0])`,
      },
    ],
    intro: {
      en: "The final wave! Use everything you know to keep yourself and your friends safe online.",
      th: "คลื่นลูกสุดท้าย! ใช้ทุกอย่างที่รู้ดูแลตัวเองและเพื่อน ๆ ให้ปลอดภัยบนโลกออนไลน์",
    },
    win: { en: "Safe Surfer champion! You know what to do and who to tell.", th: "แชมป์นักท่องเน็ตปลอดภัย! รู้ว่าต้องทำอะไรและต้องบอกใคร" },
    lesson: {
      en: "Strong passwords, sharp eyes, kind words. And when anything feels wrong: stop, save, block, and tell a trusted adult.",
      th: "รหัสผ่านแข็งแรง ตาไว พูดจาดี และเมื่อมีอะไรไม่ชอบมาพากล: หยุด เก็บหลักฐาน บล็อก และบอกผู้ใหญ่ที่ไว้ใจ",
    },
  },
];
