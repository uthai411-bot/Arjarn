// Grade 1 story arcs (ages 6-7): picture-first, voice-led, very short lines.
import type { Arc } from "../story.ts";

export const ARCS_G1: Arc[] = [
  {
    id: "g1-a",
    title: { th: "เพลงที่หายไปของปิ๊บ", en: "Pip's Lost Song" },
    pitch: { th: "ช่วยนกน้อยตามหาโน้ตเพลงที่ปลิวหายไป", en: "Help a little bird find the notes of his song." },
    emoji: "🎵",
    color: "#7bd389",
    grade: "G1",
    cast: [
      { id: "pip", name: { th: "ปิ๊บ", en: "Pip" }, emoji: "🐦", color: "#ffd166" },
      { id: "mimi", name: { th: "มีมี่", en: "Mimi" }, emoji: "🐰", color: "#f4a6c0" },
      { id: "tao", name: { th: "ลุงเต่าโต", en: "Uncle Tao" }, emoji: "🐢", color: "#8ecf9a" },
    ],
    cards: [
      { id: "g1a-1", name: { th: "โน้ตตัวแรก", en: "First Note" }, emoji: "🎵", blurb: { th: "โน้ตตัวน้อยที่นอนอยู่ในทุ่งหญ้า", en: "A tiny note napping in the meadow." } },
      { id: "g1a-2", name: { th: "ดอกไม้หมุนติ้ว", en: "Twirly Flower" }, emoji: "🌼", blurb: { th: "ดอกไม้ที่หมุนตามลมได้", en: "A flower that spins in the wind." } },
      { id: "g1a-3", name: { th: "ขั้นบันไดเนิน", en: "Hill Step" }, emoji: "⛰️", blurb: { th: "ขั้นเล็กๆ ที่ต้องกระโดดขึ้นไป", en: "A little step you jump up." } },
      { id: "g1a-4", name: { th: "ตะกร้าปิกนิก", en: "Picnic Basket" }, emoji: "🧺", blurb: { th: "ตะกร้าของมีมี่ ใส่ของอร่อยและโน้ตเพลง", en: "Mimi's basket of snacks and a note." } },
      { id: "g1a-fin", name: { th: "สมุดเพลงของปิ๊บ", en: "Pip's Song Book" }, emoji: "🎶", blurb: { th: "เพลงทั้งเพลงกลับมาแล้ว", en: "The whole song is back." } },
    ],
    islands: [
      {
        island: 21,
        card: "g1a-1",
        intro: [
          { who: "pip", th: "ฮือๆ เพลงของฉันหายไปแล้ว!", en: "Oh no, my song is lost!" },
          { who: "nano", th: "ฉันช่วยเอง! โน้ตตัวแรกอยู่ข้างหน้า", en: "I will help! The first note is ahead." },
          { who: "nano", th: "ช่วยฉันกลิ้งตรงไปข้างหน้านะ", en: "Help me roll forward, okay?" },
        ],
        outro: [
          { who: "pip", th: "ปิ๊ง! ได้โน้ตตัวแรกแล้ว!", en: "Ping! The first note!" },
          { who: "nano", th: "ทีละก้าว ฉันก็ไปถึงเลย", en: "One step at a time, and I got there!" },
          { who: "pip", th: "ฟังสิ มีเสียงติ๊งๆ จากสวนดอกไม้", en: "Listen, a tinkle from the flower garden." },
        ],
      },
      {
        island: 22,
        card: "g1a-2",
        intro: [
          { who: "mimi", th: "สวนนี้มีทางเลี้ยวเยอะจัง!", en: "So many twisty paths here!" },
          { who: "mimi", th: "โน้ตซ่อนอยู่หลังดอกไม้สีส้ม", en: "A note hides behind the orange flower." },
          { who: "nano", th: "หมุนซ้าย หมุนขวา ตามลูกศรเลย!", en: "Turn left, turn right, follow the arrows!" },
        ],
        outro: [
          { who: "mimi", th: "เก่งจัง! หมุนถูกทางเลย", en: "Great turning!" },
          { who: "nano", th: "ลำโพงของฉันเล่นโน้ตให้ฟังด้วย", en: "My speaker plays the note too." },
          { who: "mimi", th: "แต่ข้างหน้ามีเนินสูงนะ", en: "But there is a tall hill ahead." },
        ],
      },
      {
        island: 23,
        card: "g1a-3",
        intro: [
          { who: "tao", th: "โน้ตอยู่บนบันไดเนินนั่นแหละ", en: "The note sits on the hill steps." },
          { who: "nano", th: "ฉันกระโดดขึ้นทีละขั้นได้!", en: "I can jump up one step at a time!" },
          { who: "nano", th: "เรามาวาดทางก่อน แล้วค่อยไปนะ", en: "Let us draw the path first." },
        ],
        outro: [
          { who: "tao", th: "ฮ่าๆ ขาสปริงเด้งดึ๋งๆ เลย", en: "Ha ha, boing boing, spring legs!" },
          { who: "tao", th: "ลุงเห็นตะกร้าปิกนิกริมน้ำนะ", en: "I see a picnic basket by the water." },
        ],
      },
      {
        island: 24,
        card: "g1a-4",
        intro: [
          { who: "mimi", th: "ตะกร้าปิกนิกของฉัน! โน้ตอยู่ข้างใน", en: "My picnic basket! A note is inside." },
          { who: "nano", th: "ลองทายก่อนกด ฉันจะไปไหนนะ?", en: "Guess first: where will I go?" },
        ],
        outro: [
          { who: "mimi", th: "เปิดแล้ว! โน้ตตัวสุดท้ายจ้ะ", en: "Open! The last note!" },
          { who: "mimi", th: "ชื่อ บ้าน ของเรา ใส่ตะกร้าปิดไว้นะ", en: "Our name and home stay in a closed basket." },
          { who: "mimi", th: "ถ้าใครถาม ให้บอกผู้ใหญ่ก่อนนะ", en: "If someone asks, tell a grown-up first." },
        ],
      },
    ],
    finale: [
      { who: "pip", th: "โน้ตครบแล้ว! ฟังนะ ลา ลา ลา~", en: "All the notes! Listen: la la la~" },
      { who: "mimi", th: "เพราะจังเลย!", en: "So pretty!" },
      { who: "tao", th: "ลุงชอบเพลงนี้ที่สุดเลย", en: "This is my favourite song!" },
      { who: "nano", th: "เพลงของปิ๊บกลับมาแล้ว เย่!", en: "Pip's song is back. Hooray!" },
    ],
    finaleCard: "g1a-fin",
  },
  {
    id: "g1-b",
    title: { th: "งานวันแดดใส", en: "The Sunny Fair" },
    pitch: { th: "ช่วยเพื่อนๆ เตรียมงานเลี้ยงให้ทันตอนเย็น", en: "Help friends get the fair ready by evening." },
    emoji: "🎪",
    color: "#ff6b6b",
    grade: "G1",
    cast: [
      { id: "moo", name: { th: "ป้าวัวมู", en: "Auntie Moo" }, emoji: "🐮", color: "#ffd9a8" },
      { id: "chip", name: { th: "จิ๊บ", en: "Chip" }, emoji: "🐥", color: "#ffe066" },
      { id: "digby", name: { th: "ตุ่นดิ๊ก", en: "Digby" }, emoji: "🐹", color: "#d4b896" },
    ],
    cards: [
      { id: "g1b-1", name: { th: "สว่านจิ๋ว", en: "Mini Drill" }, emoji: "⛏️", blurb: { th: "ช่วยขุดหินก้อนใหญ่ออกไป", en: "It helps clear a big rock." } },
      { id: "g1b-2", name: { th: "โคมไฟวิเศษ", en: "Wobbly Lantern" }, emoji: "🏮", blurb: { th: "โคมที่ส่องดูว่าผิดตรงไหน", en: "A lantern that shows what went wrong." } },
      { id: "g1b-3", name: { th: "แอปเปิลสีแดง", en: "Red Apple" }, emoji: "🍎", blurb: { th: "ผลไม้ที่เรียงเข้าตะกร้าถูกสีแล้ว", en: "An apple sorted into the right basket." } },
      { id: "g1b-4", name: { th: "ธงงานวันแดดใส", en: "Fair Flag" }, emoji: "🚩", blurb: { th: "ธงสีสดที่โบกอยู่หน้างาน", en: "A bright flag waving at the fair." } },
      { id: "g1b-fin", name: { th: "ตั๋วงานเลี้ยง", en: "Fair Ticket" }, emoji: "🎟️", blurb: { th: "ตั๋วใบน้อยของวันแสนสนุก", en: "A little ticket for a happy day." } },
    ],
    islands: [
      {
        island: 25,
        card: "g1b-1",
        intro: [
          { who: "digby", th: "หินก้อนใหญ่ขวางทางไปงานเลี้ยง!", en: "A big rock blocks the way to the fair!" },
          { who: "nano", th: "ตาของฉันเห็นหิน สว่านของฉันขุดได้", en: "My eyes see it, my drill can clear it." },
          { who: "nano", th: "ช่วยฉันสั่งให้ขุดทีนะ", en: "Help me tell it to mine." },
        ],
        outro: [
          { who: "digby", th: "โครม! หินออกไปแล้ว ขอบใจจ้ะ", en: "Crash! The rock is gone. Thank you!" },
          { who: "digby", th: "ได้ยินเสียงโคมไฟกระทบกันดังกรุ๊งกริ๊ง", en: "I hear lanterns clinking nearby." },
        ],
      },
      {
        island: 26,
        card: "g1b-2",
        intro: [
          { who: "chip", th: "รถลากโคมของฉันส่ายไปมา!", en: "My lantern cart keeps wobbling!" },
          { who: "nano", th: "ไม่ต้องกลัว ปัญหาคือเบาะแสนะ", en: "No worries, a bug is a clue." },
          { who: "nano", th: "เรามาเดินทีละบล็อกกัน", en: "Let us step one block at a time." },
        ],
        outro: [
          { who: "chip", th: "เจอแล้ว! บล็อกนี้ผิดนี่เอง", en: "Found it! This block was wrong." },
          { who: "chip", th: "เจออะไรน่ากลัวในจอ ให้บอกผู้ใหญ่นะ", en: "If a screen shows something scary, tell a grown-up." },
          { who: "chip", th: "ฮึ่ย แอปเปิลกองเต็มโรงนาเลย!", en: "Oh my, apples are piled up in the barn!" },
        ],
      },
      {
        island: 27,
        card: "g1b-3",
        intro: [
          { who: "moo", th: "แอปเปิลปนกันมั่วเลยจ้ะ", en: "The apples are all mixed up." },
          { who: "moo", th: "แดงใส่ตะกร้าแดง เขียวใส่ตะกร้าเขียว", en: "Red to the red basket, green to the green." },
          { who: "nano", th: "ฉันมีก้ามเรียงของ ตามกติกาของเรา", en: "My claw sorts by our rule." },
        ],
        outro: [
          { who: "moo", th: "เรียบร้อยแล้ว สวยจังเลยจ้ะ", en: "All neat and tidy. Lovely!" },
          { who: "nano", th: "เครื่องเรียงทำตามกติกาที่เราบอกนะ", en: "The sorter follows the rule we give." },
          { who: "chip", th: "ฟังสิ มีเสียงดนตรีดังมาจากงาน!", en: "Listen, music from the fair!" },
        ],
      },
      {
        island: 28,
        card: "g1b-4",
        intro: [
          { who: "moo", th: "ถึงงานแล้ว! ช่วยแต่งงานให้เสร็จนะ", en: "The fair! Help us finish decorating." },
          { who: "nano", th: "เดิน หมุน กระโดด ขุด แก้บั๊ก ครบเลย!", en: "Forward, turn, jump, mine, fix bugs. All together!" },
        ],
        outro: [
          { who: "digby", th: "เสร็จแล้ว! ธงโบกสวยจัง", en: "Done! The flags look great." },
          { who: "moo", th: "มาส่งโปสการ์ดถึงยายกันเถอะ", en: "Let us send a postcard to Grandma." },
          { who: "nano", th: "อินเทอร์เน็ตส่งไปไกลๆ ได้เหมือนกัน", en: "The internet sends things far away too." },
        ],
      },
    ],
    finale: [
      { who: "chip", th: "เปิดงานแล้ว! เย้!", en: "The fair is open! Yay!" },
      { who: "moo", th: "ขนมหวานแจกทุกคนเลยจ้ะ", en: "Sweet treats for everyone!" },
      { who: "digby", th: "ไม่มีหินขวางทาง ไม่มีบั๊กด้วย", en: "No rocks in the way and no bugs." },
      { who: "nano", th: "วันนี้สนุกที่สุดเลย ขอบคุณนะ", en: "What a happy day. Thank you!" },
    ],
    finaleCard: "g1b-fin",
  },
];
