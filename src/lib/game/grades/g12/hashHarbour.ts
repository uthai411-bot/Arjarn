// Grade 12 · Island 4 · Hash Harbour: hash functions, hash tables with chaining
// (put/get/delete), open addressing with linear probing, load factor and resizing
// (A-level CS: hash tables, hashing algorithms, collisions, rehashing).
import type { CodeLevelData, CodeRequirement } from "../../codeLevels";

const answer = (code: string) => ({ en: code.trimEnd(), th: code.trimEnd() });

/** Building a hash table on top of Python's own dict would miss the point. */
const NO_DICT: CodeRequirement[] = [
  { key: "Dict", label: { en: "a {…} dict", th: "ดิกชันนารี {…}" } },
  { key: "DictComp", label: { en: "a dict comprehension", th: "ดิกชันนารีคอมพรีเฮนชัน" } },
  { key: "call:dict", label: { en: "dict()", th: "dict()" } },
];

const H = `def h(key, size):
    total = 0
    for ch in key:
        total = (total * 31 + ord(ch)) % size
    return total
`;

const MARKET = `
def _market(size, items):
    t = HashTable(size)
    for k, v in items:
        t.put(k, v)
    return t
`;

const CHAIN_INIT = `class HashTable:
    def __init__(self, size):
        self.buckets = [[] for _ in range(size)]
`;

const CHAIN_PUT_GET = `
    def put(self, key, value):
        bucket = self.buckets[h(key, len(self.buckets))]
        for pair in bucket:
            if pair[0] == key:
                pair[1] = value
                return
        bucket.append([key, value])

    def get(self, key):
        for k, v in self.buckets[h(key, len(self.buckets))]:
            if k == key:
                return v
        return None
`;

const CHAIN = CHAIN_INIT + CHAIN_PUT_GET;

const CHAIN_DELETE =
  CHAIN +
  `
    def delete(self, key):
        bucket = self.buckets[h(key, len(self.buckets))]
        for i in range(len(bucket)):
            if bucket[i][0] == key:
                bucket.pop(i)
                return True
        return False

    def __len__(self):
        return sum(len(b) for b in self.buckets)
`;

const PROBE = `class ProbeTable:
    def __init__(self, size):
        self.slots = [None] * size

    def put(self, key, value):
        i = h(key, len(self.slots))
        for _ in range(len(self.slots)):
            if self.slots[i] is None or self.slots[i][0] == key:
                self.slots[i] = (key, value)
                return True
            i = (i + 1) % len(self.slots)
        return False

    def get(self, key):
        i = h(key, len(self.slots))
        for _ in range(len(self.slots)):
            if self.slots[i] is None:
                return None
            if self.slots[i][0] == key:
                return self.slots[i][1]
            i = (i + 1) % len(self.slots)
        return None
`;

const RESIZE_START = `class HashTable:
    def __init__(self, size=4):
        self.buckets = [[] for _ in range(size)]
        self.count = 0

    def get(self, key):
        for k, v in self.buckets[h(key, len(self.buckets))]:
            if k == key:
                return v
        return None
`;

const RESIZE =
  RESIZE_START +
  `
    def load_factor(self):
        return self.count / len(self.buckets)

    def put(self, key, value):
        bucket = self.buckets[h(key, len(self.buckets))]
        for pair in bucket:
            if pair[0] == key:
                pair[1] = value
                return
        bucket.append([key, value])
        self.count += 1
        if self.load_factor() > 0.75:
            self.resize(len(self.buckets) * 2)

    def resize(self, new_size):
        old = self.buckets
        self.buckets = [[] for _ in range(new_size)]
        for bucket in old:
            for key, value in bucket:
                self.buckets[h(key, new_size)].append([key, value])
`;

const FILL = `
def _fill(items):
    t = HashTable()
    for k, v in items:
        t.put(k, v)
    return t
`;

const FRUIT4 = '[("mango", 40), ("durian", 120), ("lychee", 60), ("rambutan", 80)]';

export const HASH_HARBOUR: CodeLevelData[] = [
  {
    id: "g12-hashing-01-hash",
    title: { en: "Locker Numbers", th: "หมายเลขล็อกเกอร์" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "A hash function turns a key into a slot number", th: "ฟังก์ชันแฮชเปลี่ยนคีย์ให้เป็นเลขช่อง" },
      points: [
        { en: "A hash function maps a key (like a word) to a number from 0 to size − 1.", th: "ฟังก์ชันแฮชจับคู่คีย์ (เช่นคำ) กับตัวเลขตั้งแต่ 0 ถึง size − 1" },
        { en: "It must be deterministic: the same key always gives the same number.", th: "ต้องให้ผลแน่นอน: คีย์เดิมได้ตัวเลขเดิมเสมอ" },
        { en: "A good one spreads keys evenly. Just adding the character codes is weak: anagrams like \"ab\" and \"ba\" clash.", th: "ฟังก์ชันที่ดีกระจายคีย์ได้ทั่วถึง การบวกรหัสตัวอักษรเฉยๆ ไม่ดีพอ เพราะคำสลับอักษรอย่าง \"ab\" กับ \"ba\" จะชนกัน" },
        { en: "A polynomial hash multiplies by a prime (31) before adding each character, so position matters. ord(ch) gives a character's code.", th: "แฮชพหุนามคูณด้วยจำนวนเฉพาะ (31) ก่อนบวกอักษรแต่ละตัว ตำแหน่งจึงมีผล และ ord(ch) ให้รหัสของอักษร" },
      ],
      example: "def weak_hash(key, size):\n    return sum(ord(ch) for ch in key) % size\n\nprint(weak_hash(\"ab\", 11), weak_hash(\"ba\", 11))  # 8 8: a clash!",
    },
    task: {
      en: "Write h(key, size): start total at 0; for each character, total = (total * 31 + ord(ch)) % size. Return total.\nh(\"mango\", 11) is 4. Don't use Python's built-in hash().",
      th: "เขียน h(key, size): เริ่ม total ที่ 0 แล้วสำหรับอักษรแต่ละตัว total = (total * 31 + ord(ch)) % size แล้วคืน total\nh(\"mango\", 11) ได้ 4 ห้ามใช้ hash() ที่มากับไพทอน",
    },
    starter: "def h(key, size):\n    total = 0\n    return total\n",
    tests: [
      { kind: "call", call: 'h("mango", 11)', expect: "4" },
      { kind: "call", call: 'h("durian", 11)', expect: "10" },
      { kind: "call", call: 'h("", 7)', expect: "0" },
      { kind: "call", call: '[h("ab", 1000), h("ba", 1000)]', expect: "[105, 135]", hidden: true },
      { kind: "call", call: 'h("durian", 101)', expect: "83", hidden: true },
      { kind: "call", call: 'h("tamarind", 8)', expect: "6", hidden: true },
      { kind: "call", call: 'h("rambutan", 11)', expect: "8", hidden: true },
    ],
    mustUse: [{ key: "call:ord", label: { en: "ord()", th: "ord()" } }],
    mustNotUse: [{ key: "call:hash", label: { en: "hash()", th: "hash()" } }],
    optimalLines: 5,
    reference: H,
    wrongs: [
      "def h(key, size):\n    return sum(ord(ch) for ch in key) % size\n",
      "def h(key, size):\n    total = 0\n    for ch in key:\n        total = total * 31 + ord(ch) % size\n    return total\n",
      "def h(key, size):\n    total = 1\n    for ch in key:\n        total = (total * 31 + ord(ch)) % size\n    return total\n",
    ],
    intro: {
      en: "Welcome to Hash Harbour! Every fruit trader gets a locker. A hash function picks the locker number from their name.",
      th: "ยินดีต้อนรับสู่ท่าเรือแฮช! พ่อค้าผลไม้ทุกคนได้ล็อกเกอร์ และฟังก์ชันแฮชจะเลือกเลขล็อกเกอร์จากชื่อของเขา",
    },
    win: { en: "Locker numbers ready! Position matters now, so \"ab\" and \"ba\" get different lockers.", th: "เลขล็อกเกอร์พร้อมแล้ว! ตอนนี้ตำแหน่งมีผล \"ab\" กับ \"ba\" จึงได้ล็อกเกอร์ต่างกัน" },
    lesson: {
      en: "A hash function is fast, deterministic and spreads keys out. Taking % size at each step keeps the numbers small.",
      th: "ฟังก์ชันแฮชต้องเร็ว ให้ผลแน่นอน และกระจายคีย์ การ % size ทุกขั้นช่วยให้ตัวเลขไม่ใหญ่เกินไป",
    },
    hints: [
      { en: "Loop over the characters: for ch in key. ord(ch) gives each character's number.", th: "วนทีละอักษร: for ch in key และ ord(ch) ให้ตัวเลขของอักษรแต่ละตัว" },
      { en: "Inside the loop: total = (total * 31 + ord(ch)) % size. Mind the brackets!", th: "ในลูป: total = (total * 31 + ord(ch)) % size ระวังวงเล็บด้วย!" },
      answer(H),
    ],
  },
  {
    id: "g12-hashing-02-chaining",
    title: { en: "Shared Lockers", th: "ล็อกเกอร์ใช้ร่วมกัน" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Collisions and chaining", th: "การชนกันและการต่อสาย (chaining)" },
      points: [
        { en: "A collision is when two keys hash to the same slot. With more keys than slots, it must happen.", th: "การชนกันคือเมื่อคีย์สองตัวแฮชได้ช่องเดียวกัน ถ้าคีย์มากกว่าช่องก็ต้องเกิดแน่นอน" },
        { en: "Chaining: each slot (bucket) holds a list of [key, value] pairs.", th: "การต่อสาย: แต่ละช่อง (บักเก็ต) เก็บลิสต์ของคู่ [คีย์, ค่า]" },
        { en: "put: find the bucket, update the key if it is already there, otherwise append a new pair.", th: "put: หาบักเก็ต ถ้ามีคีย์นี้อยู่แล้วให้อัปเดต ไม่เช่นนั้นเพิ่มคู่ใหม่ต่อท้าย" },
        { en: "get: search only that one bucket. With short chains this is O(1) on average.", th: "get: ค้นแค่บักเก็ตเดียว ถ้าสายสั้น จะเป็น O(1) โดยเฉลี่ย" },
      ],
      example: "buckets = [[] for _ in range(4)]\nbuckets[2].append([\"mango\", 40])\nbuckets[2].append([\"lychee\", 60])  # a collision: same bucket\nprint(buckets)  # [[], [], [['mango', 40], ['lychee', 60]], []]",
    },
    task: {
      en: "h(key, size) is made for you. Finish the HashTable class with chaining: put(key, value) stores or updates a price, get(key) returns it or None. Use the bucket h(key, len(self.buckets)).\nNo Python dicts: you are building one!",
      th: "h(key, size) ถูกสร้างไว้แล้ว เขียนคลาส HashTable แบบต่อสายให้เสร็จ: put(key, value) เก็บหรืออัปเดตราคา get(key) คืนราคาหรือ None โดยใช้บักเก็ต h(key, len(self.buckets))\nห้ามใช้ดิกชันนารีของไพทอน เพราะเรากำลังสร้างมันเอง!",
    },
    setup: H + MARKET,
    starter: CHAIN_INIT + "\n    def put(self, key, value):\n        pass\n\n    def get(self, key):\n        return None\n",
    tests: [
      { kind: "call", call: '_market(8, [("mango", 40), ("durian", 120)]).get("durian")', expect: "120" },
      { kind: "call", call: '_market(8, [("mango", 40)]).get("lychee")', expect: "None" },
      { kind: "call", call: '_market(8, [("mango", 40), ("mango", 35)]).get("mango")', expect: "35" },
      { kind: "call", call: '_market(8, [("mango", 40), ("lychee", 60), ("papaya", 30), ("pomelo", 50)]).get("papaya")', expect: "30", hidden: true },
      { kind: "call", call: '_market(1, [("a", 1), ("b", 2), ("c", 3)]).get("b")', expect: "2", hidden: true },
      {
        kind: "assert",
        label: { en: "Pairs go in bucket h(key) and updates don't add copies", th: "คู่ต้องอยู่ในบักเก็ต h(key) และการอัปเดตต้องไม่เพิ่มสำเนา" },
        code: 't = _market(8, [("mango", 40), ("durian", 120)])\nassert any(p[0] == "mango" for p in t.buckets[h("mango", 8)]), "mango should be in bucket h(\\"mango\\", 8)"\nassert any(p[0] == "durian" for p in t.buckets[h("durian", 8)]), "durian should be in bucket h(\\"durian\\", 8)"\nt.put("mango", 45)\nassert sum(len(b) for b in t.buckets) == 2, "updating mango should not add a second mango"',
        hidden: true,
      },
    ],
    mustUse: [{ key: "ClassDef", label: { en: "the HashTable class", th: "คลาส HashTable" } }],
    mustNotUse: NO_DICT,
    optimalLines: 15,
    reference: CHAIN,
    wrongs: [
      // always appends: an update leaves the old price first
      CHAIN_INIT +
        "\n    def put(self, key, value):\n        self.buckets[h(key, len(self.buckets))].append([key, value])\n\n    def get(self, key):\n        for k, v in self.buckets[h(key, len(self.buckets))]:\n            if k == key:\n                return v\n        return None\n",
      // everything in bucket 0
      CHAIN.replace(/h\(key, len\(self\.buckets\)\)/g, "0"),
      // get returns the first pair in the bucket, whatever its key
      CHAIN_INIT +
        "\n    def put(self, key, value):\n        bucket = self.buckets[h(key, len(self.buckets))]\n        for pair in bucket:\n            if pair[0] == key:\n                pair[1] = value\n                return\n        bucket.append([key, value])\n\n    def get(self, key):\n        bucket = self.buckets[h(key, len(self.buckets))]\n        return bucket[0][1] if bucket else None\n",
    ],
    intro: {
      en: "The harbour has fewer lockers than traders, so some must share. Build a hash table that chains them together!",
      th: "ท่าเรือมีล็อกเกอร์น้อยกว่าพ่อค้า บางคนจึงต้องใช้ร่วมกัน มาสร้างตารางแฮชที่ต่อสายพวกเขาไว้ด้วยกัน!",
    },
    win: { en: "Shared lockers work! Collisions just make a bucket's list a little longer.", th: "ล็อกเกอร์ร่วมใช้ได้แล้ว! การชนกันแค่ทำให้ลิสต์ในบักเก็ตยาวขึ้นนิดหน่อย" },
    lesson: {
      en: "Chaining handles collisions by keeping a small list in each bucket. Search only the key's own bucket.",
      th: "การต่อสายรับมือการชนกันด้วยลิสต์เล็กๆ ในแต่ละบักเก็ต และค้นเฉพาะในบักเก็ตของคีย์นั้น",
    },
    hints: [
      { en: "In both methods, bucket = self.buckets[h(key, len(self.buckets))].", th: "ในทั้งสองเมธอด ใช้ bucket = self.buckets[h(key, len(self.buckets))]" },
      { en: "put: loop over the pairs; if pair[0] == key, set pair[1] = value and return. After the loop, append [key, value]. get: return v when k == key, else None.", th: "put: วนคู่ในบักเก็ต ถ้า pair[0] == key ให้ pair[1] = value แล้ว return หลังลูปให้ append [key, value]  get: คืน v เมื่อ k == key ไม่เช่นนั้นคืน None" },
      answer(CHAIN),
    ],
  },
  {
    id: "g12-hashing-03-delete",
    title: { en: "Checking Out", th: "คืนล็อกเกอร์" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Deleting from a chained hash table", th: "การลบจากตารางแฮชแบบต่อสาย" },
      points: [
        { en: "To delete, find the key's bucket, then find the pair with that key inside it.", th: "จะลบ ให้หาบักเก็ตของคีย์ แล้วหาคู่ที่มีคีย์นั้นในบักเก็ต" },
        { en: "Remove only that pair. Other keys in the same bucket must stay.", th: "ลบเฉพาะคู่นั้น คีย์อื่นในบักเก็ตเดียวกันต้องอยู่ต่อ" },
        { en: "list.pop(i) removes the item at position i.", th: "list.pop(i) ลบสมาชิกที่ตำแหน่ง i" },
        { en: "__len__ lets Python's len(table) work on your own class.", th: "__len__ ทำให้ len(table) ของไพทอนใช้กับคลาสของเราได้" },
      ],
      example: "pairs = [[\"mango\", 40], [\"lychee\", 60], [\"papaya\", 30]]\nfor i in range(len(pairs)):\n    if pairs[i][0] == \"lychee\":\n        pairs.pop(i)\n        break\nprint(pairs)  # [['mango', 40], ['papaya', 30]]",
    },
    task: {
      en: "Your HashTable from last time is here. Add delete(key): remove the key and return True, or return False if it was not there. Add __len__(self): the number of keys stored.",
      th: "HashTable จากด่านที่แล้วอยู่ที่นี่ เพิ่ม delete(key): ลบคีย์แล้วคืน True หรือคืน False ถ้าไม่มีคีย์นั้น และเพิ่ม __len__(self): จำนวนคีย์ที่เก็บอยู่",
    },
    setup: H + MARKET,
    starter: CHAIN + "\n    def delete(self, key):\n        return False\n\n    def __len__(self):\n        return 0\n",
    tests: [
      { kind: "call", call: '_market(8, [("mango", 40), ("lychee", 60)]).delete("mango")', expect: "True" },
      { kind: "call", call: '_market(8, [("mango", 40)]).delete("durian")', expect: "False" },
      { kind: "call", call: 'len(_market(8, [("mango", 40), ("durian", 120), ("mango", 45)]))', expect: "2" },
      {
        kind: "assert",
        label: { en: "Deleting one key keeps the others in its bucket", th: "ลบคีย์หนึ่งแล้วคีย์อื่นในบักเก็ตเดียวกันต้องอยู่" },
        code: 't = _market(8, [("mango", 40), ("lychee", 60), ("papaya", 30)])\nassert t.delete("lychee") == True\nassert t.get("lychee") is None, "lychee should be gone"\nassert t.get("mango") == 40 and t.get("papaya") == 30, "mango and papaya share the bucket and must stay"\nassert len(t) == 2, f"len is {len(t)}, expected 2"',
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "Deleting twice: the second time returns False", th: "ลบสองครั้ง: ครั้งที่สองต้องคืน False" },
        code: 't = _market(4, [("durian", 120)])\nassert t.delete("durian") == True\nassert t.delete("durian") == False\nassert len(t) == 0',
        hidden: true,
      },
      { kind: "call", call: "len(HashTable(8))", expect: "0", hidden: true },
    ],
    mustUse: [{ key: "ClassDef", label: { en: "the HashTable class", th: "คลาส HashTable" } }],
    mustNotUse: NO_DICT,
    optimalLines: 24,
    reference: CHAIN_DELETE,
    wrongs: [
      // empties the whole bucket
      CHAIN_DELETE.replace("                bucket.pop(i)\n", "                bucket.clear()\n"),
      // always says True
      CHAIN_DELETE.replace("        return False\n\n    def __len__", "        return True\n\n    def __len__"),
      // counts buckets, not keys
      CHAIN_DELETE.replace("return sum(len(b) for b in self.buckets)", "return len(self.buckets)"),
    ],
    intro: {
      en: "Traders leave at sunset and hand back their lockers. Delete them from the table, carefully!",
      th: "พ่อค้ากลับบ้านตอนพระอาทิตย์ตกและคืนล็อกเกอร์ มาลบพวกเขาออกจากตารางอย่างระมัดระวังกัน!",
    },
    win: { en: "Checked out! Only the right pair left its bucket.", th: "คืนล็อกเกอร์เรียบร้อย! เฉพาะคู่ที่ถูกต้องเท่านั้นที่ออกจากบักเก็ต" },
    lesson: {
      en: "With chaining, delete is simple: remove one pair from one bucket's list. Open addressing makes delete much harder.",
      th: "เมื่อใช้การต่อสาย การลบทำได้ง่าย: ลบคู่เดียวออกจากลิสต์ของบักเก็ตเดียว ส่วนการเปิดที่อยู่ทำให้ลบยากกว่ามาก",
    },
    hints: [
      { en: "delete: get the bucket, loop i over range(len(bucket)), and look for bucket[i][0] == key.", th: "delete: หาบักเก็ต วน i ใน range(len(bucket)) แล้วหา bucket[i][0] == key" },
      { en: "Found: bucket.pop(i) and return True. After the loop: return False. __len__: return sum(len(b) for b in self.buckets).", th: "เจอ: bucket.pop(i) แล้ว return True หลังลูป: return False  __len__: return sum(len(b) for b in self.buckets)" },
      answer(CHAIN_DELETE),
    ],
  },
  {
    id: "g12-hashing-04-probing",
    title: { en: "Parking Bay Probe", th: "หาช่องจอดเรือ" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Open addressing with linear probing", th: "การเปิดที่อยู่ด้วยการตรวจเชิงเส้น" },
      points: [
        { en: "Open addressing keeps one item per slot. No lists.", th: "การเปิดที่อยู่เก็บของช่องละหนึ่งชิ้น ไม่มีลิสต์" },
        { en: "Linear probing: if slot i is taken by another key, try i + 1, then i + 2, wrapping round with % size.", th: "การตรวจเชิงเส้น: ถ้าช่อง i มีคีย์อื่นอยู่ ให้ลอง i + 1 แล้ว i + 2 และวนกลับด้วย % size" },
        { en: "get follows the same probe path, and stops at an empty slot: the key can't be further on.", th: "get เดินตามเส้นทางเดียวกัน และหยุดเมื่อเจอช่องว่าง เพราะคีย์ไม่มีทางอยู่ถัดไปแล้ว" },
        { en: "Probe at most size times, so a full table can't loop forever. Clusters of full slots slow it down.", th: "ตรวจได้มากที่สุด size ครั้ง ตารางที่เต็มจะได้ไม่วนไม่จบ และกลุ่มช่องที่เต็มติดกันทำให้ช้าลง" },
      ],
      example: "size = 7\ni = 6\ni = (i + 1) % size\nprint(i)  # 0: wrapped round to the start",
    },
    task: {
      en: "Write the ProbeTable class with linear probing. slots holds None or a (key, value) tuple. put(key, value) stores or updates and returns True, or returns False if the table is full. get(key) returns the value or None. Start each probe at h(key, len(self.slots)).",
      th: "เขียนคลาส ProbeTable ที่ใช้การตรวจเชิงเส้น โดย slots เก็บ None หรือทูเพิล (key, value) ให้ put(key, value) เก็บหรืออัปเดตแล้วคืน True หรือคืน False ถ้าตารางเต็ม และ get(key) คืนค่าหรือ None เริ่มตรวจที่ h(key, len(self.slots)) ทุกครั้ง",
    },
    setup:
      H +
      `
def _probe(size, items):
    t = ProbeTable(size)
    for k, v in items:
        t.put(k, v)
    return t
`,
    starter: "# h(key, size) is made for you\nclass ProbeTable:\n    def __init__(self, size):\n        self.slots = [None] * size\n\n    def put(self, key, value):\n        self.slots[h(key, len(self.slots))] = (key, value)\n        return True\n\n    def get(self, key):\n        return None\n",
    tests: [
      {
        kind: "call",
        call: '_probe(7, [("mango", 40), ("papaya", 30), ("pomelo", 50)]).slots',
        expect: "[('papaya', 30), ('pomelo', 50), None, None, None, None, ('mango', 40)]",
      },
      { kind: "call", call: '_probe(7, [("durian", 120), ("rambutan", 80)]).get("rambutan")', expect: "80" },
      { kind: "call", call: '_probe(7, [("durian", 120)]).get("mango")', expect: "None" },
      {
        kind: "call",
        call: '_probe(7, [("mango", 40), ("papaya", 30), ("mango", 45)]).slots',
        expect: "[('papaya', 30), None, None, None, None, None, ('mango', 45)]",
        hidden: true,
      },
      { kind: "call", call: '_probe(7, [("durian", 120), ("rambutan", 80)]).get("guava")', expect: "None", hidden: true },
      { kind: "call", call: '_probe(7, [("mango", 40), ("papaya", 30), ("pomelo", 50)]).get("pomelo")', expect: "50", hidden: true },
      {
        kind: "assert",
        label: { en: "A full table: put returns False and get still stops", th: "ตารางเต็ม: put คืน False และ get ยังหยุดได้" },
        code: 't = ProbeTable(2)\nassert t.put("a", 1) == True and t.put("b", 2) == True\nassert t.put("c", 3) == False, "the table is full"\nassert t.get("c") is None\nassert t.get("a") == 1 and t.get("b") == 2\nassert t.put("a", 9) == True and t.get("a") == 9, "updating a key in a full table is fine"',
        hidden: true,
      },
    ],
    mustUse: [{ key: "ClassDef", label: { en: "the ProbeTable class", th: "คลาส ProbeTable" } }],
    mustNotUse: NO_DICT,
    optimalLines: 20,
    reference: PROBE,
    wrongs: [
      // no wrap-around
      PROBE.replace(/i = \(i \+ 1\) % len\(self\.slots\)/g, "i = i + 1"),
      // get gives up at the first different key
      PROBE.replace(
        "            if self.slots[i][0] == key:\n                return self.slots[i][1]\n            i = (i + 1) % len(self.slots)\n        return None",
        "            if self.slots[i][0] == key:\n                return self.slots[i][1]\n            return None\n        return None",
      ),
      // put overwrites whatever is in the home slot
      PROBE.replace("            if self.slots[i] is None or self.slots[i][0] == key:", "            if True:"),
    ],
    intro: {
      en: "Boats park in numbered bays, one boat per bay. If your bay is taken, try the next one along!",
      th: "เรือจอดในช่องที่มีเลข ช่องละหนึ่งลำ ถ้าช่องของเราไม่ว่าง ก็ลองช่องถัดไป!",
    },
    win: { en: "Every boat parked! Probing found the next free bay, wrapping round the end.", th: "จอดเรือครบทุกลำ! การตรวจหาช่องว่างถัดไป และวนกลับเมื่อถึงปลายแถว" },
    lesson: {
      en: "Linear probing stores items in the table itself. put and get walk the same path, and an empty slot ends a search.",
      th: "การตรวจเชิงเส้นเก็บของไว้ในตารางเลย put และ get เดินเส้นทางเดียวกัน และช่องว่างคือจุดจบของการค้นหา",
    },
    hints: [
      { en: "Both methods: i = h(key, len(self.slots)), then loop for _ in range(len(self.slots)) and move on with i = (i + 1) % len(self.slots).", th: "ทั้งสองเมธอด: i = h(key, len(self.slots)) แล้ววน for _ in range(len(self.slots)) และเลื่อนด้วย i = (i + 1) % len(self.slots)" },
      { en: "put: an empty slot or the same key → store (key, value), return True. get: None → return None; same key → return the value.", th: "put: เจอช่องว่างหรือคีย์เดิม → เก็บ (key, value) แล้ว return True  get: เจอ None → return None  เจอคีย์เดิม → คืนค่า" },
      answer(PROBE),
    ],
  },
  {
    id: "g12-hashing-05-resize",
    title: { en: "Harbour Expansion", th: "ขยายท่าเรือ" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Load factor and rehashing", th: "ตัวประกอบภาระและการแฮชใหม่" },
      points: [
        { en: "Load factor = items ÷ buckets. As it grows, chains get longer and the table slows down.", th: "ตัวประกอบภาระ = จำนวนของ ÷ จำนวนบักเก็ต ยิ่งสูง สายยิ่งยาว ตารางยิ่งช้า" },
        { en: "When it passes a limit (here 0.75), double the number of buckets.", th: "เมื่อเกินขีดจำกัด (ด่านนี้คือ 0.75) ให้เพิ่มจำนวนบักเก็ตเป็นสองเท่า" },
        { en: "Every key must be rehashed: h(key, new_size) is a different bucket from h(key, old_size).", th: "ต้องแฮชคีย์ทุกตัวใหม่ เพราะ h(key, new_size) เป็นคนละบักเก็ตกับ h(key, old_size)" },
        { en: "Resizing costs O(n), but it is rare, so put is still O(1) on average (amortised).", th: "การขยายใช้ O(n) แต่เกิดไม่บ่อย put จึงยังเป็น O(1) โดยเฉลี่ย (แบบเฉลี่ยตลอดการใช้งาน)" },
      ],
      example: "count, buckets = 7, 8\nprint(count / buckets)  # 0.875: over 0.75, time to grow to 16",
    },
    task: {
      en: "Start with 4 buckets and count = 0. Write load_factor() (count ÷ buckets), and make put add 1 to count for a NEW key only. After a put, if the load factor is over 0.75, call resize(len(self.buckets) * 2). Write resize(new_size): new empty buckets, then rehash every pair.",
      th: "เริ่มด้วย 4 บักเก็ตและ count = 0 เขียน load_factor() (count ÷ จำนวนบักเก็ต) และให้ put บวก count เพิ่ม 1 เฉพาะคีย์ใหม่ หลัง put ถ้าตัวประกอบภาระเกิน 0.75 ให้เรียก resize(len(self.buckets) * 2) แล้วเขียน resize(new_size): สร้างบักเก็ตว่างชุดใหม่ แล้วแฮชทุกคู่ใหม่",
    },
    setup: H + FILL,
    starter:
      RESIZE_START +
      "\n    def load_factor(self):\n        return 0\n\n    def put(self, key, value):\n        bucket = self.buckets[h(key, len(self.buckets))]\n        for pair in bucket:\n            if pair[0] == key:\n                pair[1] = value\n                return\n        bucket.append([key, value])\n\n    def resize(self, new_size):\n        pass\n",
    tests: [
      { kind: "call", call: "HashTable().load_factor()", expect: "0.0" },
      { kind: "call", call: 'len(_fill([("mango", 40), ("durian", 120), ("lychee", 60)]).buckets)', expect: "4" },
      { kind: "call", call: `len(_fill(${FRUIT4}).buckets)`, expect: "8" },
      { kind: "call", call: `_fill(${FRUIT4}).load_factor()`, expect: "0.5", hidden: true },
      {
        kind: "assert",
        label: { en: "After growing, every key is in its new bucket", th: "หลังขยาย ทุกคีย์อยู่ในบักเก็ตใหม่ของมัน" },
        code: `t = _fill(${FRUIT4})\nfor k, v in ${FRUIT4}:\n    assert t.get(k) == v, f"get({k!r}) gave {t.get(k)}"\n    assert any(p[0] == k for p in t.buckets[h(k, 8)]), f"{k} is not in bucket h({k!r}, 8)"`,
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "Updating a key does not change count", th: "การอัปเดตคีย์ไม่เปลี่ยน count" },
        code: 't = _fill([("mango", 40), ("mango", 45), ("mango", 50)])\nassert t.count == 1, f"count is {t.count}"\nassert t.get("mango") == 50 and t.load_factor() == 0.25',
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "100 traders: 256 buckets, all found", th: "พ่อค้า 100 คน: 256 บักเก็ต และหาเจอทุกคน" },
        code: 't = _fill([(f"trader{i}", i) for i in range(100)])\nassert len(t.buckets) == 256, f"{len(t.buckets)} buckets"\nassert t.count == 100\nassert all(t.get(f"trader{i}") == i for i in range(100)), "some traders are lost after resizing"',
        hidden: true,
      },
    ],
    mustUse: [{ key: "ClassDef", label: { en: "the HashTable class", th: "คลาส HashTable" } }],
    mustNotUse: NO_DICT,
    optimalLines: 27,
    reference: RESIZE,
    wrongs: [
      // grows without rehashing
      RESIZE.replace(
        "        old = self.buckets\n        self.buckets = [[] for _ in range(new_size)]\n        for bucket in old:\n            for key, value in bucket:\n                self.buckets[h(key, new_size)].append([key, value])\n",
        "        self.buckets += [[] for _ in range(new_size - len(self.buckets))]\n",
      ),
      // counts updates as new keys
      RESIZE.replace("                pair[1] = value\n                return\n        bucket.append([key, value])\n        self.count += 1", "                pair[1] = value\n        bucket.append([key, value])\n        self.count += 1"),
      // grows at 0.75 instead of over it
      RESIZE.replace("if self.load_factor() > 0.75:", "if self.load_factor() >= 0.75:"),
    ],
    intro: {
      en: "Hash Harbour is getting crowded! When it's too full, build twice as many lockers and move everyone. This is the boss!",
      th: "ท่าเรือแฮชเริ่มแน่นแล้ว! เมื่อแน่นเกินไป ให้สร้างล็อกเกอร์เพิ่มเป็นสองเท่าแล้วย้ายทุกคน นี่คือบอส!",
    },
    win: {
      en: "The harbour grew and nobody got lost! Rehashing keeps chains short.",
      th: "ท่าเรือขยายแล้ว และไม่มีใครหายเลย! การแฮชใหม่ช่วยให้สายสั้นอยู่เสมอ",
    },
    lesson: {
      en: "A hash table stays fast by keeping its load factor low: double the buckets and rehash every key when it gets too full.",
      th: "ตารางแฮชเร็วได้เพราะรักษาตัวประกอบภาระให้ต่ำ: เมื่อแน่นเกินไปให้เพิ่มบักเก็ตเป็นสองเท่าและแฮชทุกคีย์ใหม่",
    },
    hints: [
      { en: "load_factor returns self.count / len(self.buckets). In put, add 1 to count only after appending a new pair.", th: "load_factor คืน self.count / len(self.buckets) และใน put ให้บวก count เพิ่ม 1 หลังเพิ่มคู่ใหม่เท่านั้น" },
      { en: "resize: keep old = self.buckets, make new empty buckets, then for every [key, value] in old, append it to self.buckets[h(key, new_size)].", th: "resize: เก็บ old = self.buckets สร้างบักเก็ตว่างชุดใหม่ แล้วทุก [key, value] ใน old ให้ append ไปที่ self.buckets[h(key, new_size)]" },
      answer(RESIZE),
    ],
  },
];
