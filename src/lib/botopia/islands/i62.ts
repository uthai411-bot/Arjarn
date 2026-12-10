// Island 62 "Byte Bazaar" (G6, island 5 of 11: Big Bots 3: Functions, Bytes and First Python).
// Topic: 8 bits make a byte; letters are bytes too (ASCII)
// Strands: REP, SYS, MTH. Theme: city. Full brief: docs/botopia-islands.json ("62").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 62.
//   1. Tutorial (NEW_KIND:bits, fill-gap): Price tags in binary: read 3 tags, then write prices 77, 150 and 255. The first tag is guided.
//   2. Practice (NEW_KIND:bits, write-program): Letters mode with an ASCII table (65 = A). Decode the shop sign 'HI', then encode 'CAT' as three bytes.
//   3. Twist (NEW_KIND:bits, write-program): RGB mode: match 3 lantern colours by setting the R, G and B bytes (revisits Pixel Palace pixels).
//   4. Debug (NEW_KIND:bits, fix-bug): A shopkeeper wrote binary prices backwards. Fix two tags so they show 12 and 200.
//   5. Boss (NEW_KIND:bits, mini-project): Bazaar Banner: encode a 4-letter shop name in ASCII, then light the lamps for how many bytes it uses with its 3-byte colour (7). The AI card compares this with a 1 MB photo.
import type { LevelDef } from "../levels.ts";

export const ISLAND_62: LevelDef[] = [
  // 1. Tutorial: read three price tags (the first one is guided), then write three prices.
  {
    kind: "bits",
    title: "Binary Price Tags",
    tag: "Tutorial",
    theme: "city",
    mission:
      "Welcome to Byte Bazaar! Every price tag here is a byte: 8 lamps. Read three tags, then write the prices 77, 150 and 255 for the shopkeepers.",
    learn: "A byte is 8 bits. Lamps worth 128, 64, 32, 16, 8, 4, 2 and 1 can make any number from 0 to 255.",
    heights: [
      ".........",
      ".1111111.",
      ".1111111.",
      ".1111111.",
      ".........",
    ],
    objects: [
      ".........",
      ".H.H.H.H.",
      "....P....",
      ".f.T.T.f.",
      ".........",
    ],
    labels: "numbers",
    par: 24,
    rounds: [
      { mode: "lamps", task: "decode", cards: 8, lit: "00011001", solution: 25, say: "Guided tag: the lit lamps are 16, 8 and 1. Add them up: 16 + 8 + 1 = ?" },
      { mode: "lamps", task: "decode", cards: 8, lit: "01100100", solution: 100, say: "Your turn. Add the numbers of the lit lamps." },
      { mode: "lamps", task: "decode", cards: 8, lit: "11000111", solution: 199, say: "A pricey teapot! What does this tag say?" },
      { mode: "lamps", task: "encode", cards: 8, target: 77, solution: "01001101", say: "Now write 77. Start with the biggest lamp that fits." },
      { mode: "lamps", task: "encode", cards: 8, target: 150, solution: "10010110", say: "Write 150 for the rug shop." },
      { mode: "lamps", task: "encode", cards: 8, target: 255, solution: "11111111", say: "Write 255, the biggest price one byte can show." },
    ],
    hints: [
      "Each lamp has a number above it. Only the lit lamps count.",
      "To read a tag, add the lit numbers. To write a price, take the biggest lamp that fits, then fill the rest.",
      "77 = 64 + 8 + 4 + 1 and 150 = 128 + 16 + 4 + 2. For 255, turn every lamp on.",
    ],
    ai: {
      title: "Bytes, kilobytes and megabytes",
      body: "Computers measure storage in bytes. A kilobyte (KB) is about 1,000 bytes, and a megabyte (MB) is about 1,000,000 bytes. A short text message of 20 letters is only about 20 bytes: one byte for each letter.",
      question: "About how many bytes are in one kilobyte (KB)?",
      options: ["About 10", "About 1,000", "About 1,000,000"],
      answer: 1,
      why: "Kilo means a thousand, so 1 KB is about 1,000 bytes. (Some computers count 1,024, which is 2 to the power of 10.)",
    },
  },

  // 2. Practice: letters are bytes too. Light A = 65, read the sign HI, write CAT, then small letters.
  {
    kind: "bits",
    title: "Shop Sign Letters",
    tag: "Practice",
    theme: "city",
    mission:
      "Shop signs at the bazaar are stored as bytes too. Use the ASCII table to light the letter A, read the sign, and write CAT for the pet shop.",
    learn: "ASCII gives every letter a number: A is 65, B is 66, and so on. Each letter fits in one byte.",
    heights: [
      "1111111",
      "1111111",
      "1122211",
      "1111111",
      "1111111",
    ],
    objects: [
      "H.H.H.H",
      ".......",
      "..fPf..",
      ".......",
      "H.H.H.H",
    ],
    labels: "numbers",
    par: 18,
    rounds: [
      { mode: "lamps", task: "encode", cards: 8, target: 65, solution: "01000001", say: "The letter A is saved as the byte 65. Light it: 64 + 1." },
      { mode: "letters", task: "decode", codeTable: "ascii", word: "HI", codes: [72, 73], say: "The sign over the door says 72, 73. Which letters are they?" },
      { mode: "letters", task: "encode", codeTable: "ascii", word: "CAT", codes: [67, 65, 84], say: "Write CAT for the pet shop as three bytes." },
      { mode: "letters", task: "encode", codeTable: "ascii", word: "hi", codes: [104, 105], say: "Small letters have their own codes. Write hi in small letters." },
    ],
    hints: [
      "Open the code table. A is 65, and each next letter is one more.",
      "H is the 8th letter, so it is 65 + 7 = 72. Count along the alphabet from A.",
      "CAT is 67, 65, 84. Small letters start at a = 97, so h is 104 and i is 105.",
    ],
    ai: {
      title: "The hard disk drive",
      body: "Many computers keep their bytes on a hard disk drive (HDD). Inside, a metal disk spins very fast, and a tiny arm reads and writes bits as small magnetic spots.",
      question: "What is inside a hard disk drive (HDD)?",
      options: ["A spinning disk and a tiny moving arm", "A small cloud of water", "Thousands of light bulbs"],
      answer: 0,
      why: "An HDD stores bits as magnetic spots on a spinning disk. The moving parts make it cheap and roomy, but slower and easier to break if dropped.",
    },
  },

  // 3. Twist: a colour is three bytes. Two lanterns show their numbers; the last one is matched by eye.
  {
    kind: "bits",
    title: "Lantern Colours",
    tag: "Twist",
    theme: "city",
    mission:
      "Night falls on Lantern Lane. Remember the pixels in Pixel Palace? Every screen pixel is three bytes: red, green and blue. Mix the colour for three lanterns.",
    learn: "A colour on a screen is 3 bytes: how much red, green and blue light, each from 0 to 255. All three at 255 make white.",
    night: true,
    heights: [
      "11111...",
      "11111...",
      "11111111",
      "...11111",
      "...11111",
    ],
    objects: [
      "H.T.H...",
      "........",
      "..P...f.",
      "....T...",
      "...H.H.H",
    ],
    labels: "numbers",
    par: 30,
    rounds: [
      { mode: "rgb", step: 51, target: [255, 204, 0], showNumbers: true, say: "The gold lantern is (255, 204, 0). Set red, green and blue." },
      { mode: "rgb", step: 51, target: [102, 0, 204], showNumbers: true, say: "The purple lantern is (102, 0, 204). Lots of blue, a little red." },
      { mode: "rgb", step: 51, target: [255, 255, 255], say: "No numbers this time! Match the bright white lantern by eye." },
    ],
    hints: [
      "Each of the three bytes is one colour of light. 0 means off and 255 means full.",
      "Read the numbers in order: red first, then green, then blue. Tap each one up to its number.",
      "Gold is red 255 and green 204. For white, turn all three lights up to 255.",
    ],
    ai: {
      title: "The solid state drive",
      body: "Most new laptops and phones use a solid state drive (SSD) or flash memory. It keeps bits in tiny memory chips, with no moving parts at all.",
      question: "Why do many laptops now use an SSD instead of an HDD?",
      options: ["It has no moving parts, so it is fast and tough", "It is made of glass, so it is clear", "It can never get full"],
      answer: 0,
      why: "With no spinning disk, an SSD reads files very quickly and is less likely to break if the laptop is bumped. It can still fill up!",
    },
  },

  // 4. Debug: two price tags were written back to front (bit order reversed).
  {
    kind: "bits",
    title: "Backwards Tags",
    tag: "Debug",
    theme: "city",
    mission:
      "Oops! A busy shopkeeper wrote two price tags back to front, so the prices are wrong. Fix the tags so they show 12 and 200.",
    learn: "Bit order matters: the left lamp is the biggest (128) and the right lamp is the smallest (1).",
    heights: [
      "1111111",
      "1.....1",
      "1.111.1",
      "1.....1",
      "1111111",
    ],
    objects: [
      "H..P..H",
      ".......",
      "..fTf..",
      ".......",
      "H.....H",
    ],
    labels: "numbers",
    par: 10,
    rounds: [
      { mode: "lamps", task: "encode", cards: 8, target: 12, starter: "00110000", solution: "00001100", say: "This tag should say 12, but it shows 48. Fix it." },
      { mode: "lamps", task: "encode", cards: 8, target: 200, starter: "00010011", solution: "11001000", say: "This tag should say 200, but it shows 19. Fix it." },
    ],
    hints: [
      "Read the live number under the lamps. Is it too big or too small?",
      "The shopkeeper started with the 1 lamp on the left. Read the row from right to left to see what was meant.",
      "12 = 8 + 4, so light only the 8 and 4 lamps. 200 = 128 + 64 + 8.",
    ],
    ai: {
      title: "Why backups matter",
      body: "Drives can break, phones get lost and people delete things by mistake. A backup is an extra copy of your files kept somewhere else, like a second drive or the cloud.",
      question: "Your only copy of a story is on one laptop, and the laptop breaks. What would have saved it?",
      options: ["A backup copy kept somewhere else", "Turning the screen brighter", "Typing the story faster"],
      answer: 0,
      why: "Mistakes and broken drives happen to everyone. A backup in a second place means one accident never takes your work away.",
    },
  },

  // 5. Boss: Bazaar Banner. Name (4 ASCII bytes) + colour (3 bytes) = 7 bytes = 56 bits.
  {
    kind: "bits",
    title: "Bazaar Banner",
    tag: "Boss",
    theme: "city",
    mission:
      "Nano is opening a shop called NANO! Write the name in ASCII, mix the banner colour, then light the lamps to show how many bytes and bits the banner needs.",
    learn: "Bytes add up: 4 letters (4 bytes) plus one colour (3 bytes) make 7 bytes, which is 7 x 8 = 56 bits.",
    heights: [
      "111111111",
      "122222221",
      "123333321",
      "122222221",
      "111111111",
    ],
    objects: [
      "H.T...T.H",
      "..f...f..",
      "....P....",
      "..C...C..",
      "H.......H",
    ],
    labels: "numbers",
    par: 26,
    rounds: [
      { mode: "letters", task: "encode", codeTable: "ascii", word: "NANO", codes: [78, 65, 78, 79], say: "Write the shop name NANO as four ASCII bytes." },
      { mode: "rgb", step: 51, target: [255, 102, 0], showNumbers: true, say: "The banner is orange: (255, 102, 0). Mix it." },
      { mode: "lamps", task: "encode", cards: 8, target: 7, solution: "00000111", say: "4 letter bytes + 3 colour bytes. Light the number of bytes." },
      { mode: "lamps", task: "encode", cards: 8, target: 56, solution: "00111000", say: "Each byte is 8 bits. How many bits is the whole banner?" },
    ],
    hints: [
      "Each letter is one byte and a colour is three bytes. Count the bytes as you go.",
      "N is 78 and O is 79. Orange is lots of red, a little green and no blue.",
      "4 + 3 = 7 bytes, so light 4 + 2 + 1. 7 x 8 = 56 bits, so light 32 + 16 + 8.",
    ],
    ai: {
      title: "Tiny banner, giant photo",
      body: "Our banner needs just 7 bytes. A 1 MB photo is about 1,000,000 bytes: it stores 3 colour bytes for every pixel, then squeezes them smaller. Photos often go to the cloud: big computers in data centres that keep your files over the internet.",
      question: "A 1 MB photo is about 1,000,000 bytes. Our banner is 7 bytes. Which is true?",
      options: ["The photo is about the same size as the banner", "The photo could hold over 100,000 banners", "The banner is bigger than the photo"],
      answer: 1,
      why: "1,000,000 divided by 7 is about 142,857, so one photo has room for over 100,000 banners. That is why photos fill up phones and why the cloud is so handy.",
    },
  },
];
