// Grade 9 · Island 6 · Cipher Cove: Caesar shift, encrypt, decrypt and brute force, Vigenère,
// then a password-strength checker and a simple one-way hash (สสวท. ม.3 information security;
// KS3→GCSE encryption and hashing). Age-appropriate: classic ciphers only, no attack tooling.
import type { CodeLevelData, CodeRequirement } from "../../codeLevels";
import type { Line } from "../../robotLevels";

const code = String.raw;
const same = (s: string): Line => ({ en: s, th: s });
const FUNC: CodeRequirement = { key: "FunctionDef", label: { en: "functions", th: "ฟังก์ชัน" } };
const FOR: CodeRequirement = { key: "For", label: { en: "a for loop", th: "ลูป for" } };

const SHIFT_REF = code`def shift_letter(ch, k):
    pos = ord(ch) - ord("a")
    return chr((pos + k) % 26 + ord("a"))
`;

const ENCRYPT_REF = code`def encrypt(text, k):
    result = ""
    for ch in text:
        if "a" <= ch <= "z":
            result += chr((ord(ch) - ord("a") + k) % 26 + ord("a"))
        else:
            result += ch
    return result
`;

const CRACK_REF = code`def decrypt(text, k):
    result = ""
    for ch in text:
        if "a" <= ch <= "z":
            result += chr((ord(ch) - ord("a") - k) % 26 + ord("a"))
        else:
            result += ch
    return result


def crack(secret, word):
    for k in range(26):
        if word in decrypt(secret, k):
            return k
`;

const VIG_REF = code`def vigenere(text, key):
    result = ""
    i = 0
    for ch in text:
        if "a" <= ch <= "z":
            k = ord(key[i % len(key)]) - ord("a")
            result += chr((ord(ch) - ord("a") + k) % 26 + ord("a"))
            i += 1
        else:
            result += ch
    return result
`;

const VAULT_REF = code`def strength(pw):
    points = 0
    if len(pw) >= 8:
        points += 1
    if any(c.isdigit() for c in pw):
        points += 1
    if any(c.isupper() for c in pw):
        points += 1
    if any(c.islower() for c in pw):
        points += 1
    if any(not c.isalnum() for c in pw):
        points += 1
    if points <= 2:
        return "weak"
    if points <= 4:
        return "medium"
    return "strong"


def simple_hash(pw):
    total = 0
    for i, ch in enumerate(pw):
        total += (i + 1) * ord(ch)
    return total % 997


def check_login(saved, attempt):
    return simple_hash(attempt) == saved
`;

const vaultWith = (strengthBody: string, hashBody: string, check: string) =>
  `def strength(pw):\n${strengthBody}\n\n\ndef simple_hash(pw):\n${hashBody}\n\n\ndef check_login(saved, attempt):\n${check}\n`;
const GOOD_STRENGTH = VAULT_REF.split("\n\n\n")[0].split("\n").slice(1).join("\n");
const GOOD_HASH = "    total = 0\n    for i, ch in enumerate(pw):\n        total += (i + 1) * ord(ch)\n    return total % 997";
const GOOD_CHECK = "    return simple_hash(attempt) == saved";

export const CIPHER_COVE: CodeLevelData[] = [
  {
    id: "g9-sec-01-shift",
    title: { en: "Shift One Letter", th: "เลื่อนตัวอักษรหนึ่งตัว" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "Letters are numbers inside the computer", th: "ในคอมพิวเตอร์ ตัวอักษรคือตัวเลข" },
      points: [
        { en: "ord(\"a\") is 97, ord(\"b\") is 98. chr(98) turns 98 back into \"b\".", th: "ord(\"a\") คือ 97 ord(\"b\") คือ 98 และ chr(98) เปลี่ยน 98 กลับเป็น \"b\"" },
        { en: "Position in the alphabet: ord(ch) - ord(\"a\") gives a = 0 ... z = 25.", th: "ตำแหน่งในตัวอักษร: ord(ch) - ord(\"a\") ได้ a = 0 ... z = 25" },
        { en: "% 26 wraps around: after z comes a again.", th: "% 26 ทำให้วนกลับ: หลัง z ก็กลับมาที่ a" },
        { en: "Julius Caesar shifted every letter by 3 to hide his messages.", th: "จูเลียส ซีซาร์เลื่อนตัวอักษรทุกตัวไป 3 ตำแหน่งเพื่อซ่อนข้อความ" },
      ],
      example: 'pos = ord("c") - ord("a")   # 2\nprint(chr(pos + 1 + ord("a")))  # d',
    },
    task: {
      en: "Write shift_letter(ch, k). ch is one lowercase letter. Move it k places along the alphabet and wrap around after z. shift_letter(\"x\", 3) is \"a\".",
      th: "เขียน shift_letter(ch, k) โดย ch เป็นตัวอักษรพิมพ์เล็กหนึ่งตัว เลื่อนไป k ตำแหน่งในตัวอักษร และวนกลับหลัง z เช่น shift_letter(\"x\", 3) ได้ \"a\"",
    },
    starter: "def shift_letter(ch, k):\n    return chr(ord(ch) + k)\n",
    tests: [
      { kind: "call", call: 'shift_letter("a", 3)', expect: '"d"' },
      { kind: "call", call: 'shift_letter("x", 3)', expect: '"a"' },
      { kind: "call", call: 'shift_letter("m", 13)', expect: '"z"', hidden: true },
      { kind: "call", call: 'shift_letter("c", 26)', expect: '"c"', hidden: true },
      { kind: "call", call: 'shift_letter("b", 25)', expect: '"a"', hidden: true },
    ],
    mustUse: [FUNC],
    optimalLines: 3,
    reference: SHIFT_REF,
    wrongs: [
      "def shift_letter(ch, k):\n    pos = ord(ch) - ord(\"a\")\n    return chr((pos + k) % 25 + ord(\"a\"))\n",
      "def shift_letter(ch, k):\n    pos = ord(ch) - 96\n    return chr((pos + k) % 26 + 96)\n",
      "def shift_letter(ch, k):\n    return chr(ord(ch) + k % 26)\n",
    ],
    intro: {
      en: "Welcome to Cipher Cove! Pirates hide their messages here. First, learn to shift one letter.",
      th: "ยินดีต้อนรับสู่อ่าวรหัสลับ! โจรสลัดซ่อนข้อความไว้ที่นี่ เริ่มจากการเลื่อนตัวอักษรหนึ่งตัว",
    },
    win: { en: "x becomes a: your letters wrap around!", th: "x กลายเป็น a: ตัวอักษรวนกลับได้แล้ว!" },
    lesson: {
      en: "Turn a letter into a number, shift it, wrap with % 26, then turn it back into a letter.",
      th: "เปลี่ยนตัวอักษรเป็นตัวเลข เลื่อน วนด้วย % 26 แล้วเปลี่ยนกลับเป็นตัวอักษร",
    },
    hints: [
      { en: "The starter turns x + 3 into \"{\", not \"a\". It needs to wrap around.", th: "โค้ดเริ่มต้นทำให้ x + 3 เป็น \"{\" ไม่ใช่ \"a\" ต้องทำให้วนกลับ" },
      { en: "pos = ord(ch) - ord(\"a\"), then chr((pos + k) % 26 + ord(\"a\")).", th: "pos = ord(ch) - ord(\"a\") แล้ว chr((pos + k) % 26 + ord(\"a\"))" },
      same(SHIFT_REF),
    ],
  },
  {
    id: "g9-sec-02-caesar",
    title: { en: "Caesar's Secret", th: "ความลับของซีซาร์" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "The Caesar cipher", th: "รหัสซีซาร์" },
      points: [
        { en: "Encrypt: shift every letter by the same key k.", th: "เข้ารหัส: เลื่อนตัวอักษรทุกตัวด้วยกุญแจ k เท่ากัน" },
        { en: "Spaces, digits and punctuation stay the same.", th: "ช่องว่าง ตัวเลข และเครื่องหมายวรรคตอนคงเดิม" },
        { en: "\"a\" <= ch <= \"z\" checks for a lowercase letter.", th: "\"a\" <= ch <= \"z\" ตรวจว่าเป็นตัวอักษรพิมพ์เล็กหรือไม่" },
        { en: "Build the answer one character at a time: result += ...", th: "สร้างคำตอบทีละตัวอักษร: result += ..." },
      ],
      example: 'loud = ""\nfor ch in "hi 5":\n    if "a" <= ch <= "z":\n        loud += ch.upper()\n    else:\n        loud += ch\nprint(loud)  # HI 5',
    },
    task: {
      en: "Write encrypt(text, k). Shift each lowercase letter by k (wrap after z). Keep every other character as it is. encrypt(\"hello world\", 3) is \"khoor zruog\".",
      th: "เขียน encrypt(text, k) เลื่อนตัวอักษรพิมพ์เล็กแต่ละตัวไป k ตำแหน่ง (วนหลัง z) ตัวอักษรอื่นคงเดิม encrypt(\"hello world\", 3) ได้ \"khoor zruog\"",
    },
    starter: 'def encrypt(text, k):\n    result = ""\n    # shift each letter\n    return text\n',
    tests: [
      { kind: "call", call: 'encrypt("hello world", 3)', expect: '"khoor zruog"' },
      { kind: "call", call: 'encrypt("abc xyz", 1)', expect: '"bcd yza"' },
      { kind: "call", call: 'encrypt("meet at the temple!", 13)', expect: '"zrrg ng gur grzcyr!"', hidden: true },
      { kind: "call", call: 'encrypt("songkran 2025", 0)', expect: '"songkran 2025"', hidden: true },
      { kind: "call", call: 'encrypt("zoo", 52)', expect: '"zoo"', hidden: true },
    ],
    mustUse: [FUNC, FOR],
    optimalLines: 8,
    reference: ENCRYPT_REF,
    wrongs: [
      'def encrypt(text, k):\n    result = ""\n    for ch in text:\n        result += chr((ord(ch) - ord("a") + k) % 26 + ord("a"))\n    return result\n',
      'def encrypt(text, k):\n    result = ""\n    for ch in text:\n        if "a" <= ch <= "z":\n            result += chr((ord(ch) - ord("a") + k) % 26 + ord("a"))\n    return result\n',
      'def encrypt(text, k):\n    result = ""\n    for ch in text:\n        if "a" <= ch <= "z":\n            result += chr(ord(ch) + k)\n        else:\n            result += ch\n    return result\n',
    ],
    intro: {
      en: "Send a secret note to your friend across the cove. Only someone with the key can read it!",
      th: "ส่งโน้ตลับให้เพื่อนอีกฝั่งอ่าว เฉพาะคนที่มีกุญแจเท่านั้นที่อ่านได้!",
    },
    win: { en: "khoor zruog! Your message is hidden.", th: "khoor zruog! ข้อความของเราถูกซ่อนแล้ว" },
    lesson: {
      en: "A cipher changes letters with a rule and a key. Only change what the rule covers.",
      th: "รหัสลับเปลี่ยนตัวอักษรด้วยกฎและกุญแจ เปลี่ยนเฉพาะสิ่งที่กฎครอบคลุม",
    },
    hints: [
      { en: "Loop over text. If ch is a lowercase letter, shift it. Else add it unchanged.", th: "วนลูปใน text ถ้า ch เป็นตัวพิมพ์เล็ก ให้เลื่อน ถ้าไม่ใช่ ให้เติมแบบเดิม" },
      { en: "Shift: chr((ord(ch) - ord(\"a\") + k) % 26 + ord(\"a\")).", th: "การเลื่อน: chr((ord(ch) - ord(\"a\") + k) % 26 + ord(\"a\"))" },
      same(ENCRYPT_REF),
    ],
  },
  {
    id: "g9-sec-03-crack",
    title: { en: "Crack the Code", th: "ถอดรหัสลับ" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Decrypting and brute force", th: "การถอดรหัสและการลองทุกแบบ" },
      points: [
        { en: "Decrypt: shift back by k. In Python, -3 % 26 is 23, so it still wraps.", th: "ถอดรหัส: เลื่อนกลับ k ตำแหน่ง ในไพทอน -3 % 26 ได้ 23 จึงยังวนได้" },
        { en: "Caesar has only 26 keys. A computer can try them all in a blink.", th: "รหัสซีซาร์มีกุญแจแค่ 26 แบบ คอมพิวเตอร์ลองครบได้ในพริบตา" },
        { en: "Trying every key is called brute force. That is why Caesar is not safe today.", th: "การลองกุญแจทุกแบบเรียกว่า brute force นี่คือเหตุผลที่รหัสซีซาร์ไม่ปลอดภัยในปัจจุบัน" },
        { en: "A known word (a crib) tells you when you found the right key.", th: "คำที่รู้อยู่แล้ว (crib) บอกได้ว่าเราเจอกุญแจที่ถูกแล้ว" },
      ],
      example: 'for k in range(3):\n    print(k, "word" in "a word here")',
    },
    task: {
      en: "Write decrypt(text, k): undo encrypt. Then write crack(secret, word): try every key 0 to 25 and return the first key whose decrypted text contains word.",
      th: "เขียน decrypt(text, k): ย้อนการเข้ารหัส แล้วเขียน crack(secret, word): ลองกุญแจทุกตัว 0 ถึง 25 และคืนค่ากุญแจตัวแรกที่ถอดรหัสแล้วมีคำ word อยู่",
    },
    starter: 'def decrypt(text, k):\n    return text\n\n\ndef crack(secret, word):\n    return 0\n',
    tests: [
      { kind: "call", call: 'decrypt("khoor zruog", 3)', expect: '"hello world"' },
      { kind: "call", call: 'crack("mfuud xtslpwfs", "songkran")', expect: "5" },
      { kind: "call", call: 'crack("fn sdzl sgzhkzmc", "thailand")', expect: "25", hidden: true },
      { kind: "call", call: 'crack("loy krathong", "krathong")', expect: "0", hidden: true },
      { kind: "call", call: 'decrypt("bcd!", 27)', expect: '"abc!"', hidden: true },
    ],
    mustUse: [FUNC, FOR],
    optimalLines: 12,
    reference: CRACK_REF,
    wrongs: [
      CRACK_REF.replace("range(26)", "range(1, 26)"),
      CRACK_REF.replace("range(26)", "range(25)"),
      CRACK_REF.replace('ord("a") - k', 'ord("a") + k'),
      CRACK_REF.replace("return k", "return decrypt(secret, k)"),
    ],
    intro: {
      en: "You found a pirate note, but no key! Every message mentions a festival. Try all the keys!",
      th: "เราเจอโน้ตของโจรสลัด แต่ไม่มีกุญแจ! ทุกข้อความพูดถึงเทศกาล ลองกุญแจให้ครบทุกตัว!",
    },
    win: { en: "Cracked! 26 keys is far too few to keep a secret.", th: "ถอดได้แล้ว! กุญแจ 26 แบบน้อยเกินไปที่จะเก็บความลับ" },
    lesson: {
      en: "If there are few keys, a computer can try them all. Strong ciphers have a huge number of keys.",
      th: "ถ้ากุญแจมีน้อย คอมพิวเตอร์ลองได้ครบ รหัสที่แข็งแรงต้องมีกุญแจจำนวนมหาศาล",
    },
    hints: [
      { en: "decrypt is encrypt with - k instead of + k.", th: "decrypt ก็คือ encrypt ที่ใช้ - k แทน + k" },
      { en: "for k in range(26): if word in decrypt(secret, k): return k. Don't forget key 0!", th: "for k in range(26): if word in decrypt(secret, k): return k อย่าลืมกุญแจ 0!" },
      same(CRACK_REF),
    ],
  },
  {
    id: "g9-sec-04-vigenere",
    title: { en: "The Keyword Cipher", th: "รหัสคำกุญแจ" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "The Vigenère cipher", th: "รหัสวีชแนร์" },
      points: [
        { en: "Vigenère uses a keyword. Each letter of the key gives a different shift: a = 0, b = 1, c = 2 ...", th: "วีชแนร์ใช้คำกุญแจ ตัวอักษรแต่ละตัวของกุญแจให้การเลื่อนต่างกัน: a = 0, b = 1, c = 2 ..." },
        { en: "The key repeats: key[i % len(key)] goes round and round.", th: "กุญแจวนซ้ำ: key[i % len(key)] วนไปเรื่อยๆ" },
        { en: "Only letters use up a key letter. Spaces and punctuation are copied.", th: "เฉพาะตัวอักษรเท่านั้นที่ใช้ตัวกุญแจ ช่องว่างและเครื่องหมายคัดลอกไปเลย" },
        { en: "The same letter can become different letters, so brute force by hand is much harder.", th: "ตัวอักษรเดียวกันอาจกลายเป็นตัวต่างกัน การลองเองทีละแบบจึงยากขึ้นมาก" },
      ],
      example: 'key = "abc"\nfor i in range(5):\n    print(key[i % len(key)])  # a b c a b',
    },
    task: {
      en: "Write vigenere(text, key). Text and key are lowercase. Shift each letter by the next key letter (a = 0). Non-letters stay and do not use up a key letter. vigenere(\"attack at dawn\", \"lemon\") is \"lxfopv ef rnhr\".",
      th: "เขียน vigenere(text, key) ข้อความและกุญแจเป็นตัวพิมพ์เล็ก เลื่อนตัวอักษรแต่ละตัวด้วยตัวกุญแจตัวถัดไป (a = 0) อักขระอื่นคงเดิมและไม่ใช้ตัวกุญแจ vigenere(\"attack at dawn\", \"lemon\") ได้ \"lxfopv ef rnhr\"",
    },
    starter: 'def vigenere(text, key):\n    result = ""\n    i = 0  # which key letter is next\n    return text\n',
    tests: [
      { kind: "call", call: 'vigenere("attack at dawn", "lemon")', expect: '"lxfopv ef rnhr"' },
      { kind: "call", call: 'vigenere("abc", "b")', expect: '"bcd"' },
      { kind: "call", call: 'vigenere("hello", "a")', expect: '"hello"', hidden: true },
      { kind: "call", call: 'vigenere("go thai team!", "key")', expect: '"qs rreg diyw!"', hidden: true },
    ],
    mustUse: [FUNC, FOR],
    optimalLines: 11,
    reference: VIG_REF,
    wrongs: [
      'def vigenere(text, key):\n    result = ""\n    for i, ch in enumerate(text):\n        if "a" <= ch <= "z":\n            k = ord(key[i % len(key)]) - ord("a")\n            result += chr((ord(ch) - ord("a") + k) % 26 + ord("a"))\n        else:\n            result += ch\n    return result\n',
      VIG_REF.replace('ord(key[i % len(key)]) - ord("a")', "ord(key[i % len(key)]) - 96"),
      VIG_REF.replace("key[i % len(key)]", "key[i]"),
    ],
    intro: {
      en: "Caesar was too easy to crack. The pirate captain uses a secret keyword now!",
      th: "รหัสซีซาร์ถอดง่ายเกินไป ตอนนี้กัปตันโจรสลัดใช้คำกุญแจลับแล้ว!",
    },
    win: { en: "lxfopv ef rnhr! A keyword cipher, built by you.", th: "lxfopv ef rnhr! สร้างรหัสคำกุญแจได้เองแล้ว" },
    lesson: {
      en: "Vigenère changes the shift for every letter using a repeating keyword. Keep your own key counter.",
      th: "วีชแนร์เปลี่ยนการเลื่อนทุกตัวอักษรด้วยคำกุญแจที่วนซ้ำ ต้องมีตัวนับตำแหน่งกุญแจของตัวเอง",
    },
    hints: [
      { en: "Use your own counter i for the key. Add 1 to i only after a letter.", th: "ใช้ตัวนับ i ของตัวเองสำหรับกุญแจ บวก i ทีละ 1 หลังเจอตัวอักษรเท่านั้น" },
      { en: "k = ord(key[i % len(key)]) - ord(\"a\") is the shift for this letter.", th: "k = ord(key[i % len(key)]) - ord(\"a\") คือการเลื่อนของตัวอักษรนี้" },
      same(VIG_REF),
    ],
  },
  {
    id: "g9-sec-05-vault",
    title: { en: "Password Vault", th: "ตู้เซฟรหัสผ่าน" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Strong passwords and one-way hashes", th: "รหัสผ่านที่แข็งแรงและแฮชทางเดียว" },
      points: [
        { en: "Strong passwords are long and mix digits, capitals, small letters and symbols.", th: "รหัสผ่านที่แข็งแรงต้องยาว และผสมตัวเลข ตัวพิมพ์ใหญ่ ตัวพิมพ์เล็ก และสัญลักษณ์" },
        { en: "Websites should not keep your password. They keep a hash: a number made from it.", th: "เว็บไซต์ไม่ควรเก็บรหัสผ่านของเรา แต่เก็บแฮช: ตัวเลขที่สร้างจากรหัสผ่าน" },
        { en: "A hash is one-way: easy to make, but you can't turn it back into the password.", th: "แฮชเป็นทางเดียว: สร้างง่าย แต่ย้อนกลับเป็นรหัสผ่านไม่ได้" },
        { en: "To log in, hash what was typed and compare the two hashes. Real sites use strong hashes like SHA-256.", th: "ตอนล็อกอิน ให้แฮชสิ่งที่พิมพ์แล้วเทียบแฮชสองค่า เว็บจริงใช้แฮชที่แข็งแรงอย่าง SHA-256" },
      ],
      example: 'pw = "Ab1"\nprint(any(c.isdigit() for c in pw))  # True\nfor i, ch in enumerate("hi"):\n    print(i, ch)',
    },
    task: {
      en: "Write three functions.\nstrength(pw): 1 point each for length 8 or more, a digit, a capital, a small letter, a symbol (not a letter or digit). 0 to 2 points: \"weak\", 3 to 4: \"medium\", 5: \"strong\".\nsimple_hash(pw): add up (position + 1) × ord(letter) for every letter, positions from 0, then % 997.\ncheck_login(saved, attempt): True if the hash of attempt equals saved.",
      th: "เขียนฟังก์ชันสามตัว\nstrength(pw): ได้ 1 คะแนนต่อข้อ: ยาว 8 ตัวขึ้นไป มีตัวเลข มีตัวพิมพ์ใหญ่ มีตัวพิมพ์เล็ก มีสัญลักษณ์ (ไม่ใช่ตัวอักษรหรือตัวเลข) 0 ถึง 2 คะแนน: \"weak\" 3 ถึง 4: \"medium\" 5: \"strong\"\nsimple_hash(pw): รวม (ตำแหน่ง + 1) × ord(ตัวอักษร) ของทุกตัว ตำแหน่งเริ่มจาก 0 แล้ว % 997\ncheck_login(saved, attempt): เป็น True ถ้าแฮชของ attempt เท่ากับ saved",
    },
    starter: 'def strength(pw):\n    return "weak"\n\n\ndef simple_hash(pw):\n    return 0\n\n\ndef check_login(saved, attempt):\n    return False\n',
    tests: [
      { kind: "call", call: 'strength("abc")', expect: '"weak"' },
      { kind: "call", call: 'strength("Mango2024")', expect: '"medium"' },
      { kind: "call", call: 'strength("Mango#2024")', expect: '"strong"' },
      { kind: "call", call: 'simple_hash("ab")', expect: "293" },
      {
        kind: "assert",
        label: { en: "check_login accepts the right password only", th: "check_login รับเฉพาะรหัสผ่านที่ถูก" },
        code: 'saved = simple_hash("Mango#2024")\nassert check_login(saved, "Mango#2024") is True, "the right password was refused"\nassert check_login(saved, "mango#2024") is False, "a wrong password got in"',
      },
      { kind: "call", call: 'simple_hash("ba")', expect: "292", hidden: true },
      { kind: "call", call: 'simple_hash("")', expect: "0", hidden: true },
      { kind: "call", call: 'strength("abcdefg1")', expect: '"medium"', hidden: true },
      { kind: "call", call: 'strength("12345678")', expect: '"weak"', hidden: true },
      { kind: "call", call: 'strength("Ab1!")', expect: '"medium"', hidden: true },
    ],
    mustUse: [FUNC, FOR],
    optimalLines: 24,
    reference: VAULT_REF,
    wrongs: [
      vaultWith(GOOD_STRENGTH, "    total = 0\n    for ch in pw:\n        total += ord(ch)\n    return total % 997", GOOD_CHECK),
      vaultWith(GOOD_STRENGTH.replace("len(pw) >= 8", "len(pw) > 8"), GOOD_HASH, GOOD_CHECK),
      vaultWith(GOOD_STRENGTH, GOOD_HASH, "    return attempt == saved"),
    ],
    intro: {
      en: "Boss time! Build the cove's password vault: check strength, store only hashes, and let the right person in.",
      th: "ด่านบอส! สร้างตู้เซฟรหัสผ่านของอ่าว: ตรวจความแข็งแรง เก็บแค่แฮช และให้คนที่ถูกต้องเข้าได้",
    },
    win: { en: "Vault secured! Passwords are checked, and never stored.", th: "ตู้เซฟปลอดภัยแล้ว! ตรวจรหัสผ่านได้ โดยไม่ต้องเก็บรหัสผ่านไว้เลย" },
    lesson: {
      en: "Check password strength, store a one-way hash, and compare hashes to log in.",
      th: "ตรวจความแข็งแรงของรหัสผ่าน เก็บแฮชทางเดียว และเทียบแฮชตอนล็อกอิน",
    },
    hints: [
      { en: "strength: add a point for each rule with if and any(...). Then turn points into a word.", th: "strength: บวกคะแนนทีละกฎด้วย if และ any(...) แล้วเปลี่ยนคะแนนเป็นคำ" },
      { en: "simple_hash: for i, ch in enumerate(pw): total += (i + 1) * ord(ch). Position matters, so \"ab\" and \"ba\" differ.", th: "simple_hash: for i, ch in enumerate(pw): total += (i + 1) * ord(ch) ตำแหน่งมีผล \"ab\" กับ \"ba\" จึงต่างกัน" },
      same(VAULT_REF),
    ],
  },
];
