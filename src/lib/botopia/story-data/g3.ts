// Story arcs for Grade 3 (ages 8-9): a festival and a lost-message mystery.
import type { Arc } from "../story.ts";

export const ARCS_G3: Arc[] = [
  {
    id: "g3-a",
    title: { th: "งานเทศกาลโคมไฟแห่งป่าใหญ่", en: "The Great Lantern Fair" },
    pitch: { th: "พรุ่งนี้มีงานเทศกาล แต่ทุกอย่างยังไม่พร้อมเลย ช่วยกันหน่อย!", en: "The forest fair is tomorrow and nothing is ready. Let's help!" },
    emoji: "🏮",
    color: "#2d6a4f",
    grade: "G3",
    cast: [
      { id: "nutmeg", name: { th: "น้องถั่ว", en: "Nutmeg" }, emoji: "🐿️", color: "#e07a3f" },
      { id: "moka", name: { th: "ตัวตุ่นโมกะ", en: "Moka the Mole" }, emoji: "🦔", color: "#a68a64" },
      { id: "lumi", name: { th: "ลุงโคมลูมี่", en: "Uncle Lumi" }, emoji: "🏮", color: "#f4b400" },
      { id: "pelly", name: { th: "เพลิกันเพลลี่", en: "Pelly the Pelican" }, emoji: "🦩", color: "#00a6c8" },
    ],
    cards: [
      { id: "g3a-1", name: { th: "เพลงเต้นของน้องถั่ว", en: "Nutmeg's Dance Trick" }, emoji: "🐿️", blurb: { th: "ท่าเต้นท่าเดียว ใช้ซ้ำได้ทั้งงาน", en: "One dance move that can be used again and again." } },
      { id: "g3a-2", name: { th: "เรดาร์หินของโมกะ", en: "Moka's Rock Radar" }, emoji: "🪨", blurb: { th: "เซนเซอร์ที่รู้ว่ามีหินอยู่ข้างหน้า", en: "A sensor that knows when a rock is ahead." } },
      { id: "g3a-3", name: { th: "โคมเลขฐานสอง", en: "The Number Lanterns" }, emoji: "🏮", blurb: { th: "โคมสามดวง ใช้บอกเลข 0 ถึง 7", en: "Three lanterns that can show any number from 0 to 7." } },
      { id: "g3a-4", name: { th: "ธงเรือของเพลลี่", en: "Pelly's Boat Flag" }, emoji: "⛵", blurb: { th: "ธงของเพื่อนที่ช่วยเราไม่กดลิงก์แปลก ๆ", en: "A flag from a friend who reminds us to ask before we tap." } },
      { id: "g3a-fin", name: { th: "ตราเทศกาลโคมไฟ", en: "Lantern Fair Badge" }, emoji: "🎆", blurb: { th: "ตราแห่งงานเทศกาลที่ทุกคนช่วยกันทำ", en: "The badge of a fair that everyone built together." } },
    ],
    islands: [
      {
        island: 37,
        intro: [
          { who: "nutmeg", th: "นาโน! พรุ่งนี้มีงานเทศกาล แต่ฉันต้องเต้นโชว์ตั้ง 6 รอบ ท่าเดิมซ้ำ ๆ", en: "Nano! The fair is tomorrow and I must dance six times, the same moves again and again." },
          { who: "nano", th: "ฉันรู้แล้ว! สอนท่าเต้นให้ฉันครั้งเดียว แล้วเรียกใช้ซ้ำได้เลย", en: "I know! Teach me the moves just once, then we can call them whenever we like." },
          { who: "nutmeg", th: "จริงเหรอ แล้วถ้าท่าผิด ต้องแก้ทุกรอบเลยไหม", en: "Really? And if a move is wrong, do I fix it six times?" },
          { who: "nano", th: "ไม่ต้องเลย แก้ท่าเดียว ทุกรอบก็ถูกตามกัน เธอลองสร้างท่าเต้นดูสิ!", en: "Nope! Fix it once and every dance is fixed. You try making the move!" },
        ],
        outro: [
          { who: "nutmeg", th: "เย้! ท่าเต้นสวยมาก ฉันไม่เหนื่อยเลยสักรอบ", en: "Hooray! The dance looks great and I did not get tired once." },
          { who: "nano", th: "ท่าเดียว ใช้ซ้ำได้เยอะ เจ๋งใช่ไหมล่ะ", en: "One trick, used many times. Pretty cool, right?" },
          { who: "nutmeg", th: "ตึง ตึง... ได้ยินเสียงอะไรไหม เหมือนมีคนขุดอยู่ที่เหมืองเลย", en: "Thud, thud... do you hear that? It sounds like someone digging at the quarry." },
        ],
        card: "g3a-1",
      },
      {
        island: 38,
        intro: [
          { who: "moka", th: "ฮือ ๆ รถเข็นขนมของงานติดอยู่ ทางเดินในเหมืองมีหินเต็มไปหมด", en: "Oh dear, the fair's snack cart is stuck. The quarry path is full of rocks." },
          { who: "moka", th: "แต่หินแต่ละวันอยู่คนละที่ ฉันเลยเขียนโปรแกรมไม่ถูกสักที", en: "But the rocks sit in different places every day, so my program never works." },
          { who: "nano", th: "ให้ฉันมีเซนเซอร์ตรวจหิน ถ้าหินอยู่ข้างหน้า ก็ขุดเลย ไม่งั้นเดินต่อ", en: "Give me a rock sensor. If a rock is ahead, I mine it. If not, I keep walking." },
          { who: "moka", th: "ว้าว แบบนี้ใช้ได้ทุกวันเลย!", en: "Wow, that works every day!" },
        ],
        outro: [
          { who: "moka", th: "โล่งแล้ว! ขนมถึงงานทันเวลา ขอบใจนะนาโน", en: "All clear! The snacks will reach the fair in time. Thanks, Nano." },
          { who: "nano", th: "เซนเซอร์ก็เหมือนตาและหูของเครื่องจักรนะ", en: "Sensors are like the eyes and ears of a machine." },
          { who: "moka", th: "ว่าแต่... ที่ถนนโคมไฟมีตัวเลขบนโคมเขียนไว้ แต่ไฟมันดับหมดเลย", en: "By the way... the lanterns on Lamp Lane should show numbers, but all the lights are out." },
        ],
        card: "g3a-2",
      },
      {
        island: 39,
        intro: [
          { who: "lumi", th: "สวัสดีนาโน! ฉันลุงลูมี่ ต้องใช้โคมสามดวงบอกเลขแผงขายของ 0 ถึง 7", en: "Hello Nano! I'm Uncle Lumi. My three lanterns must show the stall numbers, 0 to 7." },
          { who: "lumi", th: "โคมติดคือ 1 โคมดับคือ 0 โคมดวงแรกมีค่า 4 ดวงสองค่า 2 ดวงสามค่า 1", en: "A lit lantern is 1, a dark one is 0. The first is worth 4, the second 2, the third 1." },
          { who: "nano", th: "เหมือนคอมพิวเตอร์เลย มันเก็บทุกอย่างเป็น 0 กับ 1", en: "Just like a computer! It keeps everything as 0s and 1s." },
          { who: "lumi", th: "ใช่เลย ลองจุดโคมให้ตรงกับเลขดูนะ", en: "Exactly. Try lighting the lanterns to match the numbers." },
        ],
        outro: [
          { who: "lumi", th: "สว่างไสวเลย! ทุกแผงมีเลขของตัวเองแล้ว", en: "How bright! Every stall has its own number now." },
          { who: "nano", th: "ดวงที่มีค่าเป็นสองเท่าของดวงก่อนหน้า เข้าใจง่ายจัง", en: "Each lantern is worth double the one before. That's easy to see now." },
          { who: "lumi", th: "ฮึ่ม... แต่ท่าเรือมีเรือลำหนึ่งส่งข้อความแปลก ๆ มา เธอไปดูหน่อยได้ไหม", en: "Hmm... a boat at the pier got a strange message. Could you go and look?" },
        ],
        card: "g3a-3",
      },
      {
        island: 40,
        intro: [
          { who: "pelly", th: "นาโน ช่วยด้วย! เรือฉันได้ข้อความว่า คุณได้รางวัล กดที่นี่เลย", en: "Nano, help! My boat got a message: You won a prize, click here!" },
          { who: "nano", th: "เดี๋ยวก่อนเพลลี่ อย่าเพิ่งกด ต้องถามผู้ใหญ่ก่อน ข้อความแบบนี้น่าสงสัย", en: "Wait, Pelly. Don't tap yet. Ask a grown-up first. A message like that is suspicious." },
          { who: "pelly", th: "ฉันตื่นเต้นเกินไปหน่อย ง่วงด้วย ช่วยฉันทบทวนปริศนาที่ท่าเรือไหม", en: "I got too excited, and I'm a bit sleepy too. Will you help me with the pier puzzles?" },
          { who: "nano", th: "ได้เลย มีท่า เซนเซอร์ และลูปมาผสมกันเลย ลองทายก่อนว่าโปรแกรมจะทำอะไร", en: "Sure! Tricks, sensors and loops are all mixed up. Guess what each program will do first." },
        ],
        outro: [
          { who: "pelly", th: "ปริศนาหมดแล้ว และฉันจะไม่กดลิงก์แปลก ๆ อีกเลย", en: "The puzzles are done, and I won't tap strange links again." },
          { who: "nano", th: "ถูกต้อง ถามผู้ใหญ่ก่อนเสมอ", en: "That's right. Always ask a grown-up first." },
          { who: "lumi", th: "ทุกอย่างพร้อมแล้ว! ไปงานเทศกาลกันเถอะ", en: "Everything is ready! Off to the fair we go!" },
        ],
        card: "g3a-4",
      },
    ],
    finale: [
      { who: "nutmeg", th: "งานเทศกาลเริ่มแล้ว! ฉันเต้นรอบที่ 6 ก็ยังสนุกอยู่เลย", en: "The fair has begun! Even my sixth dance is still fun." },
      { who: "moka", th: "ขนมมาถึงครบ ไม่มีหินมาขวางสักก้อน", en: "All the snacks arrived, with not one rock in the way." },
      { who: "lumi", th: "โคมทุกดวงสว่างบอกเลขแผงตรงเป๊ะ", en: "Every lantern shines with exactly the right stall number." },
      { who: "nano", th: "เราช่วยกันทำได้ทุกอย่างเลย ขอบคุณที่เป็นเพื่อนกันนะ", en: "Together we did it all. Thank you for being my friends." },
    ],
    finaleCard: "g3a-fin",
  },
  {
    id: "g3-b",
    title: { th: "จดหมายน้อยที่หลงทาง", en: "The Little Message That Got Lost" },
    pitch: { th: "ข้อความอวยพรวันเกิดหลงทางอยู่ตรงไหนสักแห่ง ไปตามหากัน!", en: "A birthday message got lost on its way. Let's find it!" },
    emoji: "💌",
    color: "#7209b7",
    grade: "G3",
    cast: [
      { id: "pixel", name: { th: "พิกเซลซองจดหมาย", en: "Pixel the Packet" }, emoji: "💌", color: "#7209b7" },
      { id: "mali", name: { th: "คุณยายมะลิ", en: "Granny Mali" }, emoji: "👵", color: "#8ac926" },
      { id: "inspo", name: { th: "นักสืบแว่นขยาย", en: "Inspector Lens" }, emoji: "🕵️", color: "#e76f51" },
      { id: "bam", name: { th: "ช่างบัมบาม", en: "Builder Bam" }, emoji: "🧑‍🔧", color: "#f15bb5" },
    ],
    cards: [
      { id: "g3b-1", name: { th: "พิกเซลซองจดหมาย", en: "Pixel the Packet" }, emoji: "💌", blurb: { th: "ข้อความตัวน้อยที่เดินทางผ่านทางแยกได้เอง", en: "A tiny message that can find its way through the crossroads." } },
      { id: "g3b-2", name: { th: "แอปเปิลนักเรียน", en: "The Student Apple" }, emoji: "🍎", blurb: { th: "ผลไม้ที่ช่วยให้หุ่นยนต์เรียนรู้จากตัวอย่าง", en: "A fruit that helps a robot learn from examples." } },
      { id: "g3b-3", name: { th: "โคมนักสืบ", en: "The Detective Lamp" }, emoji: "🔦", blurb: { th: "โคมที่ส่องหาบั๊กทีละจุด", en: "A lamp that shines on one bug at a time." } },
      { id: "g3b-4", name: { th: "สะพานแห่งมิตรภาพ", en: "The Friendship Bridge" }, emoji: "🌉", blurb: { th: "สะพานที่สร้างจากความร่วมมือของทุกคน", en: "A bridge built by everybody working together." } },
      { id: "g3b-fin", name: { th: "การ์ดวันเกิดคุณยาย", en: "Granny's Birthday Card" }, emoji: "🎂", blurb: { th: "การ์ดที่ไปถึงมือคุณยายในที่สุด", en: "The card that finally reached Granny." } },
    ],
    islands: [
      {
        island: 41,
        intro: [
          { who: "pixel", th: "ฮือ... ฉันคือพิกเซล ต้องไปส่งคำอวยพรวันเกิดให้คุณยายมะลิ แต่ฉันหลงทาง", en: "Sniff... I'm Pixel. I must deliver birthday wishes to Granny Mali, but I'm lost." },
          { who: "nano", th: "ไม่เป็นไร ข้อความเดินทางผ่านทางแยกของเราเตอร์ เหมือนเวลาข้อความไปถึงแท็บเล็ตเธอ", en: "No worries. Messages hop through router crossroads, just like on the way to your tablet." },
          { who: "pixel", th: "แต่ทางแยกบางทางปิดอยู่ด้วย", en: "But some roads are blocked." },
          { who: "nano", th: "เราก็หาทางใหม่ที่ใช้ได้และสั้นที่สุดกัน เธอช่วยฉันเลือกทางนะ", en: "Then we find a new road that works and is short. Help me pick the way!" },
        ],
        outro: [
          { who: "pixel", th: "ถึงบ้านยายแล้ว! ...แต่ยายบอกว่าแอปเปิลในสวนยังไม่ถูกคัดเลย", en: "I'm at Granny's! ...But she says her apples in the orchard haven't been sorted yet." },
          { who: "nano", th: "งั้นเราไปช่วยที่สวนผลไม้กัน", en: "Then let's go and help in the orchard." },
        ],
        card: "g3b-1",
      },
      {
        island: 42,
        intro: [
          { who: "mali", th: "ขอบใจที่พาพิกเซลมานะ ยายอยากได้หุ่นคัดแอปเปิลแดงกับแอปเปิลเขียว", en: "Thank you for bringing Pixel. I'd love a robot that sorts red apples from green ones." },
          { who: "nano", th: "เราสอนหุ่นได้ด้วยตัวอย่างค่ะ ใส่รูปแอปเปิลพร้อมชื่อให้มันดู", en: "We can teach it with examples. Show it apple pictures with their names." },
          { who: "mali", th: "ถ้ามันทายผิดล่ะ", en: "And if it guesses wrong?" },
          { who: "nano", th: "เครื่องที่เรียนรู้ก็ผิดได้ ถ้าเห็นตัวอย่างน้อยไป เพิ่มตัวอย่างมันจะเก่งขึ้น", en: "Learning machines can make mistakes when they've seen too few examples. More examples help." },
        ],
        outro: [
          { who: "mali", th: "เก่งจริง ๆ หุ่นคัดแอปเปิลถูกเกือบทุกลูก", en: "Wonderful! The robot sorts almost every apple right." },
          { who: "nano", th: "ลูกที่ยังผิด เราก็ให้ตัวอย่างเพิ่มได้", en: "For the ones it still gets wrong, we can give more examples." },
          { who: "mali", th: "แต่ยายสงสัยจัง ทำไมพิกเซลถึงส่งไม่ถึงตั้งแต่แรก มีนักสืบอยู่ที่ห้องโถงนะ", en: "But I wonder why Pixel got lost at first. There's a detective at the hall." },
        ],
        card: "g3b-2",
      },
      {
        island: 43,
        intro: [
          { who: "inspo", th: "ผมนักสืบแว่นขยาย เรื่องบั๊กไม่มีใครซ่อนจากผมได้", en: "I'm Inspector Lens. No bug can hide from me." },
          { who: "inspo", th: "ขั้นตอนของผมมีสี่ข้อ อ่าน ทาย ทดสอบ แล้วเปลี่ยนทีละอย่าง", en: "My method has four steps: read, predict, test, then change one thing." },
          { who: "nano", th: "ทีละอย่างเท่านั้นเหรอ", en: "Only one thing at a time?" },
          { who: "inspo", th: "ใช่ ไม่งั้นเราจะไม่รู้ว่าอะไรช่วยได้ และถ้าเราเอาโปรแกรมเพื่อนมาแก้ ต้องบอกด้วยว่าไอเดียของใคร", en: "Yes, or we won't know what helped. And if we remix a friend's program, we say whose idea it was." },
        ],
        outro: [
          { who: "inspo", th: "เจอบั๊กแล้ว! ทางแยกหนึ่งมีป้ายผิด พิกเซลเลยเลี้ยวผิด", en: "Found the bug! One crossroad had a wrong sign, so Pixel took a wrong turn." },
          { who: "nano", th: "ขอบคุณที่ทำงานเป็นทีมนะ คนหนึ่งขับ อีกคนนำทาง แล้วสลับกัน", en: "Thanks for the teamwork. One drives, one navigates, then we swap." },
          { who: "inspo", th: "ได้ยินเสียงค้อนไหม ช่างบัมบามกำลังสร้างอะไรสักอย่างที่งานแฟร์", en: "Hear that hammering? Builder Bam is making something big at the fair." },
        ],
        card: "g3b-3",
      },
      {
        island: 44,
        intro: [
          { who: "bam", th: "ยินดีต้อนรับสู่งานแฟร์ช่างสะพาน! คุณยายมะลิอยู่อีกฝั่งแม่น้ำ ต้องมีสะพาน", en: "Welcome to the Bridge Builders Fair! Granny Mali is across the river, so we need a bridge." },
          { who: "nano", th: "งั้นเราวางแผนทางก่อน แล้วค่อยเขียนโปรแกรมนะ", en: "Then let's plan the route first and code after." },
          { who: "bam", th: "ดีมาก! ใช้ท่า เซนเซอร์ และลูปรวมกันได้เลย แล้วลองกับแผนที่ทดสอบสองแบบ", en: "Great! Mix tricks, sensors and loops, then try it on two test maps." },
          { who: "nano", th: "สร้างสะพานด้วยกันก่อน แล้วฉันจะเดินข้ามให้ดู", en: "Let's build the bridge together first, then I'll walk across." },
        ],
        outro: [
          { who: "bam", th: "สะพานเสร็จแล้ว แข็งแรงด้วย!", en: "The bridge is done, and it's strong!" },
          { who: "nano", th: "ฉันได้เรียนรู้ทั้งการวางแผน การแก้บั๊ก และการช่วยกัน", en: "I learned planning, bug fixing and teamwork." },
          { who: "pixel", th: "ไปส่งการ์ดให้คุณยายด้วยกันนะ", en: "Let's deliver the card to Granny together." },
        ],
        card: "g3b-4",
      },
    ],
    finale: [
      { who: "pixel", th: "สุขสันต์วันเกิดค่ะคุณยาย! พิกเซลมาส่งแล้ว", en: "Happy birthday, Granny! Pixel has arrived." },
      { who: "mali", th: "โอ๊ย ดีใจจัง ขอบใจทุกคนมาก ยายมีเค้กด้วยนะ", en: "Oh, how lovely! Thank you all. And I have cake too." },
      { who: "inspo", th: "ปริศนานี้ปิดคดีแล้ว ทุกคนทำได้ดีมาก", en: "Case closed! Everyone did a great job." },
      { who: "nano", th: "เธอสมกับเป็นบอทน้อยตัวจริงเลย ฉันภูมิใจในตัวเธอ", en: "You are a real Little Bot. I'm so proud of you." },
    ],
    finaleCard: "g3b-fin",
  },
];
