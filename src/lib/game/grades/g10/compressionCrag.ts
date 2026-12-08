// Grade 10 · Island 6 · Compression Crag: lossless compression by hand — run-length encoding
// (encode and decode), dictionary coding (words → indexes), Huffman bit counts versus ASCII,
// and a Huffman boss that builds the tree with a stated tie-breaking rule
// (สสวท. ม.4 การบีบอัดข้อมูล; GCSE AQA 8525 3.3.8 / OCR J277 1.2.5 compression).
import type { CodeLevelData, CodeRequirement } from "../../codeLevels";

const NO_ITERTOOLS: CodeRequirement = { key: "import:itertools", label: { en: "no itertools", th: "ห้ามใช้ itertools" } };
const NO_RE: CodeRequirement = { key: "import:re", label: { en: "no re module", th: "ห้ามใช้โมดูล re" } };
const NO_COLLECTIONS: CodeRequirement = { key: "import:collections", label: { en: "no collections", th: "ห้ามใช้ collections" } };
const NO_COUNTER: CodeRequirement = { key: "call:Counter", label: { en: "no Counter()", th: "ห้ามใช้ Counter()" } };
const NO_HEAPQ: CodeRequirement = { key: "import:heapq", label: { en: "no heapq", th: "ห้ามใช้ heapq" } };

const RLE_ENCODE =
  'def rle_encode(text):\n    out = ""\n    i = 0\n    while i < len(text):\n        run = 1\n        while i + run < len(text) and text[i + run] == text[i]:\n            run += 1\n        out += str(run) + text[i]\n        i += run\n    return out';
const RLE_DECODE =
  'def rle_decode(code):\n    out = ""\n    num = ""\n    for ch in code:\n        if ch.isdigit():\n            num += ch\n        else:\n            out += ch * int(num)\n            num = ""\n    return out';
const DICT_CODE =
  'def dict_encode(text):\n    words = []\n    codes = []\n    for w in text.split():\n        if w not in words:\n            words.append(w)\n        codes.append(words.index(w))\n    return [words, codes]\n\ndef dict_decode(words, codes):\n    return " ".join(words[c] for c in codes)';
const HUFF_BITS =
  "def huffman_bits(text):\n    freq = {}\n    for ch in text:\n        freq[ch] = freq.get(ch, 0) + 1\n    weights = list(freq.values())\n    total = 0\n    while len(weights) > 1:\n        weights.sort()\n        a = weights.pop(0)\n        b = weights.pop(0)\n        total += a + b\n        weights.append(a + b)\n    return [total, 7 * len(text), 8 * len(text)]";
const HUFF_CODES =
  'def take_smallest(nodes):\n    best = 0\n    for i in range(1, len(nodes)):\n        if nodes[i][0] < nodes[best][0]:\n            best = i\n    return nodes.pop(best)\n\ndef huffman_codes(text):\n    freq = {}\n    for ch in text:\n        freq[ch] = freq.get(ch, 0) + 1\n    nodes = [[freq[ch], {ch: ""}] for ch in freq]\n    while len(nodes) > 1:\n        w0, left = take_smallest(nodes)\n        w1, right = take_smallest(nodes)\n        codes = {}\n        for ch in left:\n            codes[ch] = "0" + left[ch]\n        for ch in right:\n            codes[ch] = "1" + right[ch]\n        nodes.append([w0 + w1, codes])\n    return nodes[0][1]\n\ndef encode(text):\n    codes = huffman_codes(text)\n    return "".join(codes[ch] for ch in text)';

/** Python for tests: the fewest bits any Huffman tree can give (sum of every merged weight). */
const BEST_BITS =
  "def _best(t):\n    f = {}\n    for c in t:\n        f[c] = f.get(c, 0) + 1\n    w = sorted(f.values())\n    s = 0\n    while len(w) > 1:\n        a, b = w[0], w[1]\n        w = sorted(w[2:] + [a + b])\n        s += a + b\n    return s\n";

/** Assert: encode(t) has the optimal length and decodes back with the prefix-free codes. */
const huffmanCheck = (texts: string[]) =>
  `${BEST_BITS}for t in ${JSON.stringify(texts)}:\n    codes = huffman_codes(t)\n    bits = encode(t)\n    assert len(bits) == _best(t), f"encode({t!r}) has {len(bits)} bits, the best is {_best(t)}"\n    vals = list(codes.values())\n    for a in vals:\n        for b in vals:\n            assert a == b or not b.startswith(a), f"{a} is the start of {b}: not prefix-free"\n    back = {v: k for k, v in codes.items()}\n    out, cur = "", ""\n    for bit in bits:\n        cur += bit\n        if cur in back:\n            out += back[cur]\n            cur = ""\n    assert out == t, f"decoding gives {out!r}"`;

export const COMPRESSION_CRAG: CodeLevelData[] = [
  {
    id: "g10-comp-01-rle-encode",
    title: { en: "Pixel Runs", th: "แถวพิกเซลซ้ำ" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "Run-length encoding (RLE)", th: "การเข้ารหัสแบบความยาวช่วง (RLE)" },
      points: [
        { en: "Compression makes a file smaller. Lossless compression gets back every bit exactly.", th: "การบีบอัดทำให้ไฟล์เล็กลง การบีบอัดแบบไม่สูญเสีย (lossless) ได้ข้อมูลเดิมกลับมาครบทุกบิต" },
        { en: "RLE stores each run of the same value as a count and the value: WWWW becomes 4W.", th: "RLE เก็บช่วงที่ค่าซ้ำกันเป็น จำนวน + ค่า เช่น WWWW เป็น 4W" },
        { en: "It works well on images with big blocks of one colour.", th: "ได้ผลดีกับภาพที่มีพื้นสีเดียวกันเป็นบริเวณกว้าง" },
        { en: "A count can have more than one digit: twelve A's is 12A.", th: "จำนวนอาจมีหลายหลัก เช่น A สิบสองตัวคือ 12A" },
      ],
      example: 'row = "RRRGG"\n# runs: R three times, G twice\nprint("3R" + "2G")  # 3R2G',
    },
    task: {
      en: 'One row of a black-and-white school logo is a string of W and B pixels. Write rle_encode(text). Return each run as its count, then its character.\nrle_encode("WWWWBBBWW") is "4W3B2W". An empty string gives "".',
      th: 'แถวหนึ่งของโลโก้โรงเรียนขาวดำเป็นสตริงของพิกเซล W กับ B เขียน rle_encode(text) คืนแต่ละช่วงเป็น จำนวน ตามด้วยตัวอักษร\nrle_encode("WWWWBBBWW") ได้ "4W3B2W" สตริงว่างได้ ""',
    },
    starter: 'def rle_encode(text):\n    out = ""\n    # count each run of the same character\n    return out\n\nprint(rle_encode("WWWWBBBWW"))\n',
    tests: [
      { kind: "call", call: 'rle_encode("WWWWBBBWW")', expect: '"4W3B2W"' },
      { kind: "call", call: 'rle_encode("BWWB")', expect: '"1B2W1B"' },
      { kind: "call", call: 'rle_encode("AAAAAAAAAAAAB")', expect: '"12A1B"', hidden: true },
      { kind: "call", call: 'rle_encode("ABC")', expect: '"1A1B1C"', hidden: true },
      { kind: "call", call: 'rle_encode("")', expect: '""', hidden: true },
      { kind: "call", call: 'rle_encode("ZZZZZ")', expect: '"5Z"', hidden: true },
    ],
    mustNotUse: [NO_ITERTOOLS, NO_RE],
    optimalLines: 10,
    reference: RLE_ENCODE + "\n",
    wrongs: [
      'def rle_encode(text):\n    out = ""\n    count = 1\n    for i in range(1, len(text)):\n        if text[i] == text[i - 1]:\n            count += 1\n        else:\n            out += str(count) + text[i - 1]\n            count = 1\n    return out\n',
      'def rle_encode(text):\n    out = ""\n    i = 0\n    while i < len(text):\n        run = 1\n        while i + run < len(text) and text[i + run] == text[i]:\n            run += 1\n        out += text[i] + str(run)\n        i += run\n    return out\n',
      'def rle_encode(text):\n    out = ""\n    for ch in text:\n        if ch not in out:\n            out += str(text.count(ch)) + ch\n    return out\n',
    ],
    intro: {
      en: "Welcome to Compression Crag! The climbing club's logo is too big to send. Squash it without losing a single pixel.",
      th: "ยินดีต้อนรับสู่ผาบีบอัดข้อมูล! โลโก้ชมรมปีนเขาใหญ่เกินจะส่ง บีบให้เล็กลงโดยไม่เสียพิกเซลแม้แต่จุดเดียว",
    },
    win: { en: "Nine pixels became six characters. That's RLE!", th: "เก้าพิกเซลเหลือหกตัวอักษร นี่แหละ RLE!" },
    lesson: {
      en: "RLE replaces each run with a count and a value. Long runs shrink a lot; no runs can make the data bigger.",
      th: "RLE แทนแต่ละช่วงด้วยจำนวนและค่า ช่วงยาวๆ จะเล็กลงมาก แต่ถ้าไม่มีค่าซ้ำเลย ข้อมูลอาจใหญ่ขึ้นได้",
    },
    hints: [
      { en: "Stand at position i. Count how far the same character keeps going.", th: "ยืนที่ตำแหน่ง i แล้วนับว่าตัวอักษรเดิมต่อไปได้อีกกี่ตัว" },
      { en: "Grow run while text[i + run] == text[i]. Add str(run) + text[i], then jump i forward by run.", th: "เพิ่ม run ตราบที่ text[i + run] == text[i] แล้วต่อ str(run) + text[i] จากนั้นกระโดด i ไปข้างหน้า run ช่อง" },
      { en: RLE_ENCODE, th: RLE_ENCODE },
    ],
  },
  {
    id: "g10-comp-02-rle-decode",
    title: { en: "Unpack the Runs", th: "แตกช่วงกลับคืน" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Decoding RLE", th: "การถอดรหัส RLE" },
      points: [
        { en: "Lossless means decode(encode(x)) gives x back exactly.", th: "ไม่สูญเสีย หมายความว่า decode(encode(x)) ได้ x เดิมกลับมาเป๊ะ" },
        { en: "Collect digits until you reach a character that is not a digit.", th: "เก็บตัวเลขไว้เรื่อยๆ จนเจอตัวอักษรที่ไม่ใช่ตัวเลข" },
        { en: '"12A" means twelve A\'s, not one A then two A\'s.', th: '"12A" แปลว่า A สิบสองตัว ไม่ใช่ A หนึ่งตัวแล้ว A สองตัว' },
        { en: 'ch.isdigit() tells you if ch is 0–9. "ab" * 3 gives "ababab".', th: 'ch.isdigit() บอกว่า ch เป็น 0–9 หรือไม่ ส่วน "ab" * 3 ได้ "ababab"' },
      ],
      example: 'num = ""\nfor ch in "305":\n    num += ch\nprint(int(num) + 1)  # 306',
    },
    task: {
      en: 'Write rle_decode(code). Turn RLE text back into the full string.\nrle_decode("4W3B2W") is "WWWWBBBWW". Counts can have many digits: rle_decode("12A1B") is twelve A\'s and a B. The characters are never digits.',
      th: 'เขียน rle_decode(code) แปลงข้อความ RLE กลับเป็นสตริงเต็ม\nrle_decode("4W3B2W") ได้ "WWWWBBBWW" จำนวนอาจมีหลายหลัก: rle_decode("12A1B") ได้ A สิบสองตัวกับ B หนึ่งตัว ตัวอักษรที่เก็บจะไม่ใช่ตัวเลขเลย',
    },
    starter: 'def rle_decode(code):\n    out = ""\n    # read the count, then repeat the character\n    return out\n\nprint(rle_decode("4W3B2W"))\n',
    tests: [
      { kind: "call", call: 'rle_decode("4W3B2W")', expect: '"WWWWBBBWW"' },
      { kind: "call", call: 'rle_decode("12A1B")', expect: '"AAAAAAAAAAAAB"' },
      { kind: "call", call: 'rle_decode("1A1B1C")', expect: '"ABC"', hidden: true },
      { kind: "call", call: 'rle_decode("")', expect: '""', hidden: true },
      { kind: "call", call: 'rle_decode("3 2!")', expect: '"   !!"', hidden: true },
      { kind: "call", call: 'rle_decode("2x10y")', expect: '"xxyyyyyyyyyy"', hidden: true },
    ],
    mustNotUse: [NO_RE],
    optimalLines: 10,
    reference: RLE_DECODE + "\n",
    wrongs: [
      'def rle_decode(code):\n    out = ""\n    for i in range(0, len(code), 2):\n        out += code[i + 1] * int(code[i])\n    return out\n',
      'def rle_decode(code):\n    out = ""\n    num = ""\n    for ch in code:\n        if ch.isdigit():\n            num = ch\n        else:\n            out += ch * int(num)\n    return out\n',
      'def rle_decode(code):\n    out = ""\n    num = ""\n    for ch in code:\n        if ch.isdigit():\n            num += ch\n        else:\n            out += ch * int(num)\n    return out\n',
    ],
    intro: {
      en: "The logo arrived as 4W3B2W. The printer needs real pixels. Unpack it!",
      th: "โลโก้มาถึงในรูป 4W3B2W แต่เครื่องพิมพ์ต้องการพิกเซลจริง แตกมันออกมา!",
    },
    win: { en: "Every pixel is back. Nothing was lost!", th: "พิกเซลกลับมาครบ ไม่มีอะไรหายเลย!" },
    lesson: {
      en: "Decoding reverses encoding. Read the whole count first, then repeat the character that many times.",
      th: "การถอดรหัสคือย้อนการเข้ารหัส อ่านจำนวนให้ครบทุกหลักก่อน แล้วค่อยซ้ำตัวอักษรตามจำนวนนั้น",
    },
    hints: [
      { en: "Keep the digits you have seen so far in a string, like num.", th: "เก็บตัวเลขที่เจอมาแล้วไว้ในสตริง เช่น num" },
      { en: "When ch is not a digit: add ch * int(num), then empty num again.", th: "เมื่อ ch ไม่ใช่ตัวเลข: ต่อ ch * int(num) แล้วล้าง num ให้ว่าง" },
      { en: RLE_DECODE, th: RLE_DECODE },
    ],
  },
  {
    id: "g10-comp-03-dictionary",
    title: { en: "Market Word Book", th: "สมุดคำของตลาด" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Dictionary coding", th: "การเข้ารหัสแบบพจนานุกรม" },
      points: [
        { en: "Store each different word once, in a dictionary list. Give it a number: its position.", th: "เก็บแต่ละคำที่ต่างกันไว้ครั้งเดียวในลิสต์พจนานุกรม ให้หมายเลขเป็นตำแหน่งของมัน" },
        { en: "The text becomes a list of small numbers. Repeated words cost only one number each.", th: "ข้อความกลายเป็นลิสต์ตัวเลขเล็กๆ คำที่ซ้ำเสียแค่ตัวเลขเดียวต่อครั้ง" },
        { en: "Ideas like this (LZ compression) are inside ZIP and PNG files.", th: "แนวคิดแบบนี้ (การบีบอัด LZ) อยู่ในไฟล์ ZIP และ PNG" },
        { en: "To decode, look up each number in the dictionary.", th: "การถอดรหัส คือเปิดหาตัวเลขแต่ละตัวในพจนานุกรม" },
      ],
      example: 'words = ["red", "bus"]\ncodes = [0, 1, 0]\nprint([words[c] for c in codes])  # [\'red\', \'bus\', \'red\']',
    },
    task: {
      en: 'Write dict_encode(text). Split the text into words. Return [words, codes]: words lists each different word once, in the order it first appears; codes gives each word\'s position in words (starting at 0).\ndict_encode("buy mango buy rice") is [["buy", "mango", "rice"], [0, 1, 0, 2]].\nAlso write dict_decode(words, codes): it returns the text again, words joined by single spaces.',
      th: 'เขียน dict_encode(text) แยกข้อความเป็นคำ แล้วคืน [words, codes] โดย words เก็บแต่ละคำที่ต่างกันครั้งเดียว ตามลำดับที่เจอครั้งแรก ส่วน codes คือตำแหน่งของแต่ละคำใน words (เริ่มที่ 0)\ndict_encode("buy mango buy rice") ได้ [["buy", "mango", "rice"], [0, 1, 0, 2]]\nเขียน dict_decode(words, codes) ด้วย ให้คืนข้อความเดิม โดยคั่นคำด้วยช่องว่างหนึ่งช่อง',
    },
    starter: "def dict_encode(text):\n    words = []\n    codes = []\n    # fill words and codes\n    return [words, codes]\n\ndef dict_decode(words, codes):\n    return \"\"\n",
    tests: [
      { kind: "call", call: 'dict_encode("buy mango buy rice")', expect: '[["buy", "mango", "rice"], [0, 1, 0, 2]]' },
      { kind: "call", call: 'dict_decode(["fresh", "fish", "cheap"], [0, 1, 2, 1])', expect: '"fresh fish cheap fish"' },
      { kind: "call", call: 'dict_encode("go go go")', expect: '[["go"], [0, 0, 0]]', hidden: true },
      { kind: "call", call: 'dict_encode("")', expect: "[[], []]", hidden: true },
      { kind: "call", call: 'dict_encode("som tam som tam gai yang")', expect: '[["som", "tam", "gai", "yang"], [0, 1, 0, 1, 2, 3]]', hidden: true },
      {
        kind: "assert",
        label: { en: "Decode(encode(text)) gives the text back", th: "ถอดรหัสผลการเข้ารหัสแล้วได้ข้อความเดิม" },
        code: 't = "the bus to the market and the bus home"\nw, c = dict_encode(t)\nassert len(w) == 6, f"the dictionary has {len(w)} words, expected 6"\nassert dict_decode(w, c) == t, f"got {dict_decode(w, c)!r}"',
        hidden: true,
      },
    ],
    optimalLines: 10,
    reference: DICT_CODE + "\n",
    wrongs: [
      'def dict_encode(text):\n    words = []\n    codes = []\n    for w in text.split():\n        if w not in words:\n            words.append(w)\n        codes.append(words.index(w) + 1)\n    return [words, codes]\n\ndef dict_decode(words, codes):\n    return " ".join(words[c] for c in codes)\n',
      'def dict_encode(text):\n    words = []\n    codes = []\n    for w in text.split():\n        words.append(w)\n        codes.append(words.index(w))\n    return [words, codes]\n\ndef dict_decode(words, codes):\n    return " ".join(words[c] for c in codes)\n',
      'def dict_encode(text):\n    words = sorted(set(text.split()))\n    codes = []\n    for w in text.split():\n        codes.append(words.index(w))\n    return [words, codes]\n\ndef dict_decode(words, codes):\n    return "".join(words[c] for c in codes)\n',
    ],
    intro: {
      en: "Market sellers shout the same words again and again. Store each word once and send numbers instead.",
      th: "แม่ค้าในตลาดตะโกนคำเดิมซ้ำแล้วซ้ำอีก เก็บแต่ละคำไว้ครั้งเดียว แล้วส่งเป็นตัวเลขแทน",
    },
    win: { en: "Words in, numbers out, and back again!", th: "คำเข้าไป ตัวเลขออกมา แล้วแปลงกลับได้ด้วย!" },
    lesson: {
      en: "Dictionary coding stores each pattern once and replaces repeats with short references. It is lossless.",
      th: "การเข้ารหัสแบบพจนานุกรมเก็บแต่ละรูปแบบไว้ครั้งเดียว แล้วแทนตัวที่ซ้ำด้วยการอ้างอิงสั้นๆ เป็นแบบไม่สูญเสีย",
    },
    hints: [
      { en: "Loop over text.split(). Add a word to words only if it is not there yet.", th: "วนผ่าน text.split() เพิ่มคำลง words เฉพาะเมื่อยังไม่มี" },
      { en: 'Every word adds words.index(w) to codes. Decode with " ".join(words[c] for c in codes).', th: 'ทุกคำเพิ่ม words.index(w) ลงใน codes ถอดรหัสด้วย " ".join(words[c] for c in codes)' },
      { en: DICT_CODE, th: DICT_CODE },
    ],
  },
  {
    id: "g10-comp-04-huffman-bits",
    title: { en: "Weigh the Letters", th: "ชั่งน้ำหนักตัวอักษร" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Huffman coding saves bits", th: "รหัสฮัฟฟ์แมนช่วยประหยัดบิต" },
      points: [
        { en: "ASCII gives every character the same length: 7 bits (or 8 in a byte).", th: "ASCII ให้ทุกตัวอักษรยาวเท่ากัน: 7 บิต (หรือ 8 บิตเมื่อเก็บเป็นไบต์)" },
        { en: "Huffman gives common characters short codes and rare ones long codes.", th: "ฮัฟฟ์แมนให้ตัวที่พบบ่อยมีรหัสสั้น ตัวที่พบน้อยมีรหัสยาว" },
        { en: "Build it: count each character, then keep joining the two smallest weights into one.", th: "วิธีสร้าง: นับความถี่แต่ละตัว แล้วรวมน้ำหนักที่เล็กที่สุดสองตัวเข้าด้วยกันไปเรื่อยๆ" },
        { en: "Each join adds one bit to every character under it, so total bits = the sum of all the joined weights.", th: "ทุกครั้งที่รวม ตัวอักษรใต้โหนดนั้นยาวขึ้นหนึ่งบิต จำนวนบิตทั้งหมดจึงเท่ากับผลรวมน้ำหนักที่รวมทุกครั้ง" },
      ],
      example: "weights = [1, 1, 3]\n# join 1 + 1 = 2  -> [3, 2]\n# join 2 + 3 = 5  -> [5]\n# total bits = 2 + 5 = 7",
    },
    task: {
      en: 'Write huffman_bits(text). Count how often each character appears (no Counter). Then, while there is more than one weight: take out the two smallest, add their sum to a total, and put the sum back.\nReturn [total, bits in 7-bit ASCII, bits in 8-bit ASCII].\nhuffman_bits("ABRACADABRA") is [23, 77, 88]. The text always has at least 2 different characters.',
      th: 'เขียน huffman_bits(text) นับว่าแต่ละตัวอักษรปรากฏกี่ครั้ง (ห้ามใช้ Counter) จากนั้นตราบที่ยังมีน้ำหนักมากกว่าหนึ่งค่า: หยิบสองค่าที่เล็กที่สุดออก บวกผลรวมของมันเข้ายอดรวม แล้วใส่ผลรวมกลับเข้าไป\nคืน [ยอดรวม, จำนวนบิตแบบ ASCII 7 บิต, จำนวนบิตแบบ ASCII 8 บิต]\nhuffman_bits("ABRACADABRA") ได้ [23, 77, 88] ข้อความมีตัวอักษรต่างกันอย่างน้อย 2 ตัวเสมอ',
    },
    starter: "def huffman_bits(text):\n    freq = {}\n    # 1. count each character\n    # 2. join the two smallest weights until one is left\n    total = 0\n    return [total, 0, 0]\n",
    tests: [
      { kind: "call", call: 'huffman_bits("ABRACADABRA")', expect: "[23, 77, 88]" },
      { kind: "call", call: 'huffman_bits("AAB")', expect: "[3, 21, 24]" },
      { kind: "call", call: 'huffman_bits("BANGKOK")', expect: "[18, 49, 56]", hidden: true },
      { kind: "call", call: 'huffman_bits("SAWASDEE KHA")', expect: "[35, 84, 96]", hidden: true },
      { kind: "call", call: 'huffman_bits("ABCD")', expect: "[8, 28, 32]", hidden: true },
      { kind: "call", call: 'huffman_bits("TOM YUM KUNG")', expect: "[38, 84, 96]", hidden: true },
    ],
    mustNotUse: [NO_COUNTER, NO_COLLECTIONS, NO_HEAPQ],
    optimalLines: 13,
    reference: HUFF_BITS + "\n",
    wrongs: [
      "def huffman_bits(text):\n    freq = {}\n    for ch in text:\n        freq[ch] = freq.get(ch, 0) + 1\n    weights = list(freq.values())\n    weights.sort()\n    total = 0\n    while len(weights) > 1:\n        a = weights.pop(0)\n        b = weights.pop(0)\n        total += a + b\n        weights.append(a + b)\n    return [total, 7 * len(text), 8 * len(text)]\n",
      "def huffman_bits(text):\n    freq = {}\n    for ch in text:\n        freq[ch] = freq.get(ch, 0) + 1\n    weights = list(freq.values())\n    total = 0\n    while len(weights) > 1:\n        weights.sort()\n        a = weights.pop(0)\n        b = weights.pop(0)\n        total = a + b\n        weights.append(a + b)\n    return [total, 7 * len(text), 8 * len(text)]\n",
      "def huffman_bits(text):\n    kinds = len(set(text))\n    bits = 1\n    while 2 ** bits < kinds:\n        bits += 1\n    return [bits * len(text), 7 * len(text), 8 * len(text)]\n",
    ],
    intro: {
      en: "In ABRACADABRA, A appears five times but C only once. Why should they cost the same bits?",
      th: "ใน ABRACADABRA ตัว A โผล่ห้าครั้ง แต่ C โผล่ครั้งเดียว ทำไมต้องใช้บิตเท่ากันด้วย?",
    },
    win: { en: "23 bits instead of 77. Huffman wins!", th: "23 บิตแทนที่จะเป็น 77 ฮัฟฟ์แมนชนะ!" },
    lesson: {
      en: "Huffman coding uses character frequencies to give short codes to common characters. It beats fixed-length ASCII.",
      th: "รหัสฮัฟฟ์แมนใช้ความถี่ของตัวอักษร ให้ตัวที่พบบ่อยมีรหัสสั้น จึงใช้บิตน้อยกว่า ASCII ที่ยาวคงที่",
    },
    hints: [
      { en: "Count with freq[ch] = freq.get(ch, 0) + 1. Then weights = list(freq.values()).", th: "นับด้วย freq[ch] = freq.get(ch, 0) + 1 แล้ว weights = list(freq.values())" },
      { en: "Sort inside the loop every time, because the new sum may be smaller than other weights.", th: "เรียงลำดับใหม่ในลูปทุกรอบ เพราะผลรวมใหม่อาจเล็กกว่าน้ำหนักอื่น" },
      { en: HUFF_BITS, th: HUFF_BITS },
    ],
  },
  {
    id: "g10-comp-05-huffman-tree",
    title: { en: "The Huffman Tree", th: "ต้นไม้ฮัฟฟ์แมน" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "From tree to codes", th: "จากต้นไม้สู่รหัส" },
      points: [
        { en: "Each node has a weight and the characters under it. Leaves are single characters.", th: "แต่ละโหนดมีน้ำหนักและตัวอักษรที่อยู่ใต้มัน ใบไม้คือตัวอักษรตัวเดียว" },
        { en: "Joining two nodes: every code on the left gets a 0 in front; on the right, a 1.", th: "เมื่อรวมสองโหนด: ทุกรหัสทางซ้ายเติม 0 ข้างหน้า ทางขวาเติม 1" },
        { en: "No code is the start of another code (prefix-free), so the bits decode without gaps.", th: "ไม่มีรหัสไหนเป็นส่วนต้นของอีกรหัส (prefix-free) จึงถอดรหัสได้โดยไม่ต้องมีตัวคั่น" },
        { en: "Ties can make different trees. A fixed tie rule makes the codes the same every time.", th: "น้ำหนักเท่ากันทำให้ได้ต้นไม้ต่างกันได้ กฎตัดสินเสมอที่ตายตัวทำให้ได้รหัสเดิมทุกครั้ง" },
      ],
      example: 'left = {"X": "0", "Y": "1"}\nright = {"Z": ""}\njoined = {}\nfor ch in left:\n    joined[ch] = "0" + left[ch]\nfor ch in right:\n    joined[ch] = "1" + right[ch]\nprint(joined)  # X 00, Y 01, Z 1',
    },
    task: {
      en: 'Write huffman_codes(text): return a dict from each character to its code. Follow these rules exactly:\n1. Make a list of nodes [weight, {char: ""}], one per character, in the order each first appears.\n2. While there is more than one node: take out the lightest node (on a tie, the one nearest the front). Then take out the next lightest the same way.\n3. The first one taken is the left branch (add "0" in front of its codes), the second is the right (add "1"). Put the joined node at the END of the list.\nhuffman_codes("ABRACADABRA") is A 0, C 100, D 101, B 110, R 111.\nAlso write encode(text): the text as one string of bits using those codes. encode("ABRA") is "010110".',
      th: 'เขียน huffman_codes(text) คืนดิกชันนารีจากแต่ละตัวอักษรไปยังรหัสของมัน ทำตามกฎนี้เป๊ะๆ:\n1. สร้างลิสต์โหนด [น้ำหนัก, {ตัวอักษร: ""}] ตัวละหนึ่งโหนด ตามลำดับที่ตัวอักษรปรากฏครั้งแรก\n2. ตราบที่ยังมีมากกว่าหนึ่งโหนด: หยิบโหนดที่เบาที่สุดออก (ถ้าเท่ากัน เอาตัวที่อยู่หน้าสุด) แล้วหยิบโหนดที่เบาที่สุดถัดไปด้วยวิธีเดียวกัน\n3. ตัวที่หยิบก่อนเป็นกิ่งซ้าย (เติม "0" หน้ารหัส) ตัวที่สองเป็นกิ่งขวา (เติม "1") แล้ววางโหนดที่รวมแล้วไว้ท้ายลิสต์\nhuffman_codes("ABRACADABRA") ได้ A 0, C 100, D 101, B 110, R 111\nเขียน encode(text) ด้วย: แปลงข้อความเป็นสตริงบิตด้วยรหัสเหล่านั้น encode("ABRA") ได้ "010110"',
    },
    starter:
      'def huffman_codes(text):\n    freq = {}\n    for ch in text:\n        freq[ch] = freq.get(ch, 0) + 1\n    nodes = [[freq[ch], {ch: ""}] for ch in freq]\n    # join the two lightest nodes until one is left\n    return {}\n\ndef encode(text):\n    return ""\n',
    tests: [
      { kind: "call", call: 'huffman_codes("ABRACADABRA")', expect: '{"A": "0", "C": "100", "D": "101", "B": "110", "R": "111"}' },
      { kind: "call", call: 'encode("ABRA")', expect: '"010110"' },
      { kind: "call", call: 'huffman_codes("BANGKOK")', expect: '{"O": "00", "K": "01", "B": "100", "A": "101", "N": "110", "G": "111"}', hidden: true },
      { kind: "call", call: 'huffman_codes("GOOOAL")', expect: '{"O": "0", "L": "10", "G": "110", "A": "111"}', hidden: true },
      { kind: "call", call: 'encode("MANGO MANGO")', expect: '"10111011100011001011101110001"', hidden: true },
      {
        kind: "assert",
        label: { en: "Codes are prefix-free, as short as possible, and decode back", th: "รหัสไม่เป็นส่วนต้นของกัน สั้นที่สุด และถอดกลับได้" },
        code: huffmanCheck(["SAWASDEE KHA", "TOM YUM KUNG", "LOY KRATHONG", "AAAB"]),
        hidden: true,
      },
    ],
    mustNotUse: [NO_COUNTER, NO_COLLECTIONS, NO_HEAPQ],
    optimalLines: 24,
    reference: HUFF_CODES + "\n",
    wrongs: [
      // tie broken towards the back of the list
      HUFF_CODES.replace("if nodes[i][0] < nodes[best][0]:", "if nodes[i][0] <= nodes[best][0]:") + "\n",
      // 0 and 1 swapped
      HUFF_CODES.replace('codes[ch] = "0" + left[ch]', 'codes[ch] = "1" + left[ch]').replace('codes[ch] = "1" + right[ch]', 'codes[ch] = "0" + right[ch]') + "\n",
      // joined node put at the front of the list
      HUFF_CODES.replace("nodes.append([w0 + w1, codes])", "nodes.insert(0, [w0 + w1, codes])") + "\n",
      // bits separated by spaces
      HUFF_CODES.replace('return "".join(codes[ch] for ch in text)', 'return " ".join(codes[ch] for ch in text)') + "\n",
    ],
    intro: {
      en: "Boss time! Build the whole Huffman tree, read off every code, and turn the text into bits.",
      th: "ด่านบอส! สร้างต้นไม้ฮัฟฟ์แมนทั้งต้น อ่านรหัสทุกตัว แล้วแปลงข้อความเป็นบิต",
    },
    win: { en: "You built a real Huffman coder. ZIP files thank you!", th: "เราสร้างตัวเข้ารหัสฮัฟฟ์แมนของจริงได้แล้ว ไฟล์ ZIP ขอบคุณ!" },
    lesson: {
      en: "A Huffman tree joins the two lightest nodes again and again. Left adds 0, right adds 1. The codes are prefix-free and as short as possible.",
      th: "ต้นไม้ฮัฟฟ์แมนรวมสองโหนดที่เบาที่สุดซ้ำไปเรื่อยๆ ซ้ายเติม 0 ขวาเติม 1 ได้รหัสที่ไม่เป็นส่วนต้นของกันและสั้นที่สุด",
    },
    hints: [
      { en: "Write a helper take_smallest(nodes): find the position of the lightest node, using < so ties keep the front one, and pop it.", th: "เขียนฟังก์ชันช่วย take_smallest(nodes): หาตำแหน่งโหนดที่เบาที่สุด ใช้ < เพื่อให้กรณีเท่ากันได้ตัวหน้า แล้ว pop ออก" },
      { en: 'Join: codes = {}; put "0" + left[ch] for left characters and "1" + right[ch] for right ones; append [w0 + w1, codes].', th: 'รวม: codes = {} ใส่ "0" + left[ch] ให้ตัวอักษรฝั่งซ้าย และ "1" + right[ch] ให้ฝั่งขวา แล้ว append [w0 + w1, codes]' },
      { en: HUFF_CODES, th: HUFF_CODES },
    ],
  },
];
