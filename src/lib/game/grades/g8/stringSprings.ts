// Grade 8 · Island 3 · String Springs: slicing, string methods, split/join, counting
// vowels, palindromes, and a Caesar cipher with ord/chr.
import type { CodeLevelData } from "../../codeLevels";

const SHORT_ANSWER = 'def short_day(day):\n    return day[:3]\n\ndef short_year(year):\n    return year[-2:]';
const TAG_ANSWER = 'def team_tag(name):\n    return name.strip().upper().replace(" ", "-")\n\ndef same_team(a, b):\n    return team_tag(a) == team_tag(b)';
const LIST_ANSWER = 'def fix_list(text):\n    items = []\n    for part in text.split(","):\n        items.append(part.strip())\n    return ", ".join(items)';
const VOWEL_ANSWER =
  'def count_vowels(text):\n    count = 0\n    for ch in text.lower():\n        if ch in "aeiou":\n            count += 1\n    return count\n\ndef is_palindrome(text):\n    clean = text.lower().replace(" ", "")\n    return clean == clean[::-1]';
const CAESAR_ANSWER =
  'def caesar(text, shift):\n    result = ""\n    for ch in text:\n        if ch.islower():\n            result += chr((ord(ch) - 97 + shift) % 26 + 97)\n        elif ch.isupper():\n            result += chr((ord(ch) - 65 + shift) % 26 + 65)\n        else:\n            result += ch\n    return result\n\ndef decode(text, shift):\n    return caesar(text, -shift)';

export const STRING_SPRINGS: CodeLevelData[] = [
  {
    id: "g8-str-01-slices",
    title: { en: "Calendar Codes", th: "รหัสปฏิทิน" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "Slicing takes a piece of text", th: "การสไลซ์ (slice) หยิบข้อความบางส่วน" },
      points: [
        { en: "text[0] is the first letter. text[-1] is the last letter.", th: "text[0] คือตัวแรก และ text[-1] คือตัวสุดท้าย" },
        { en: "text[a:b] takes letters from a up to, but not including, b.", th: "text[a:b] หยิบตัวอักษรตั้งแต่ a ไปจนถึงก่อน b (ไม่รวม b)" },
        { en: "Leave a side empty to go to the end: text[:3] is the first 3, text[-2:] is the last 2.", th: "เว้นว่างไว้ข้างหนึ่งเพื่อไปถึงสุดทาง: text[:3] คือ 3 ตัวแรก text[-2:] คือ 2 ตัวท้าย" },
      ],
      example: 'fruit = "Durian"\nprint(fruit[0])     # D\nprint(fruit[1:4])   # uri\nprint(fruit[-3:])   # ian',
    },
    task: {
      en: 'Write two functions for the school calendar:\nshort_day(day) returns the first 3 letters: "Monday" → "Mon"\nshort_year(year) returns the last 2 characters: "2569" → "69"',
      th: 'เขียน 2 ฟังก์ชันสำหรับปฏิทินโรงเรียน:\nshort_day(day) คืนค่า 3 ตัวแรก: "Monday" → "Mon"\nshort_year(year) คืนค่า 2 ตัวท้าย: "2569" → "69"',
    },
    starter: 'def short_day(day):\n    return day\n\ndef short_year(year):\n    return year\n\nprint(short_day("Monday"))\n',
    tests: [
      { kind: "call", call: 'short_day("Monday")', expect: "'Mon'" },
      { kind: "call", call: 'short_year("2569")', expect: "'69'" },
      { kind: "call", call: 'short_day("Wednesday")', expect: "'Wed'", hidden: true },
      { kind: "call", call: 'short_day("Saturday")', expect: "'Sat'", hidden: true },
      { kind: "call", call: 'short_year("2026")', expect: "'26'", hidden: true },
    ],
    mustUse: [{ key: "Slice", label: { en: "a slice like [:3]", th: "การสไลซ์ เช่น [:3]" } }],
    optimalLines: 4,
    reference: SHORT_ANSWER + "\n",
    wrongs: [
      'def short_day(day):\n    return day[:2]\n\ndef short_year(year):\n    return year[-2:]\n',
      'def short_day(day):\n    return day[1:4]\n\ndef short_year(year):\n    return year[-2:]\n',
      'def short_day(day):\n    return day[:3]\n\ndef short_year(year):\n    return year[:2]\n',
    ],
    intro: {
      en: "Welcome to String Springs! The school calendar is too wide. Let's cut the words down to size.",
      th: "ยินดีต้อนรับสู่น้ำพุสตริง! ปฏิทินโรงเรียนกว้างเกินไป มาตัดคำให้สั้นลงกัน",
    },
    win: { en: "Mon, Tue, Wed... the calendar fits now!", th: "Mon, Tue, Wed... ปฏิทินพอดีแล้ว!" },
    lesson: {
      en: "text[a:b] slices from a up to b. Empty sides mean the start or the end, and negative numbers count from the end.",
      th: "text[a:b] ตัดตั้งแต่ a ถึงก่อน b ช่องว่างหมายถึงต้นหรือท้าย และเลขติดลบนับจากท้าย",
    },
    hints: [
      { en: "The first 3 letters are day[:3].", th: "3 ตัวแรกคือ day[:3]" },
      { en: "Negative numbers count from the end. The last 2 are year[-2:].", th: "เลขติดลบนับจากท้าย 2 ตัวท้ายคือ year[-2:]" },
      { en: SHORT_ANSWER, th: SHORT_ANSWER },
    ],
  },
  {
    id: "g8-str-02-tags",
    title: { en: "Football Team Tags", th: "ป้ายชื่อทีมฟุตบอล" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "String methods tidy up text", th: "เมธอดของสตริงช่วยจัดข้อความ" },
      points: [
        { en: ".strip() removes spaces from both ends.", th: ".strip() ตัดช่องว่างหัวและท้ายออก" },
        { en: ".upper() makes CAPITALS. .lower() makes small letters.", th: ".upper() ทำเป็นตัวพิมพ์ใหญ่ .lower() ทำเป็นตัวพิมพ์เล็ก" },
        { en: '.replace(old, new) swaps every old piece for a new one.', th: ".replace(old, new) เปลี่ยนทุกส่วนที่เป็น old ให้เป็น new" },
        { en: "Methods can be chained: text.strip().lower(). Order matters!", th: "ต่อเมธอดกันได้: text.strip().lower() ลำดับสำคัญนะ!" },
      ],
      example: 's = "  Pad Thai  "\nprint(s.strip().lower())        # pad thai\nprint("a-b-c".replace("-", " ")) # a b c',
    },
    task: {
      en: 'Fans type team names in messy ways. Write:\nteam_tag(name): strip spaces from the ends, make it CAPITALS, and swap the spaces inside for "-".\n"  bangkok united " → "BANGKOK-UNITED"\nsame_team(a, b): return True if both names give the same tag. Use team_tag inside it!',
      th: 'แฟนบอลพิมพ์ชื่อทีมไม่เป็นระเบียบ ให้เขียน:\nteam_tag(name): ตัดช่องว่างหัวท้าย ทำเป็นตัวพิมพ์ใหญ่ และเปลี่ยนช่องว่างข้างในเป็น "-"\n"  bangkok united " → "BANGKOK-UNITED"\nsame_team(a, b): คืนค่า True ถ้าสองชื่อได้ป้ายเดียวกัน ใช้ team_tag ข้างในด้วย!',
    },
    starter: 'def team_tag(name):\n    return name.upper()\n\ndef same_team(a, b):\n    return a == b\n\nprint(team_tag("  bangkok united "))\n',
    tests: [
      { kind: "call", call: 'team_tag("  bangkok united ")', expect: "'BANGKOK-UNITED'" },
      { kind: "call", call: 'same_team(" port fc", "PORT FC ")', expect: "True" },
      { kind: "call", call: 'team_tag("buriram")', expect: "'BURIRAM'", hidden: true },
      { kind: "call", call: 'team_tag(" chiang mai fc ")', expect: "'CHIANG-MAI-FC'", hidden: true },
      { kind: "call", call: 'same_team("Port FC", "Police FC")', expect: "False", hidden: true },
      { kind: "call", call: 'same_team("muang thong", "  Muang Thong")', expect: "True", hidden: true },
    ],
    mustUse: [
      { key: "method:strip", label: { en: ".strip()", th: ".strip()" } },
      { key: "method:replace", label: { en: ".replace()", th: ".replace()" } },
    ],
    optimalLines: 4,
    reference: TAG_ANSWER + "\n",
    wrongs: [
      'def team_tag(name):\n    return name.replace(" ", "-").strip().upper()\n\ndef same_team(a, b):\n    return team_tag(a) == team_tag(b)\n',
      'def team_tag(name):\n    return name.strip().replace(" ", "-")\n\ndef same_team(a, b):\n    return team_tag(a) == team_tag(b)\n',
      'def team_tag(name):\n    return name.strip().upper().replace(" ", "-")\n\ndef same_team(a, b):\n    return a == b\n',
    ],
    intro: {
      en: "The stadium screen shows team tags, but fans type names with extra spaces and small letters. Clean them up!",
      th: "จอในสนามแสดงป้ายชื่อทีม แต่แฟนบอลพิมพ์ชื่อมีช่องว่างเกินและตัวพิมพ์เล็ก มาจัดให้เรียบร้อยกัน!",
    },
    win: { en: "Every team tag looks sharp on the big screen!", th: "ป้ายชื่อทุกทีมบนจอใหญ่ดูเนี้ยบแล้ว!" },
    lesson: {
      en: "Chain strip, upper and replace to tidy text. Strip first, or the end spaces turn into dashes!",
      th: "ต่อ strip, upper และ replace เพื่อจัดข้อความ ต้อง strip ก่อน ไม่งั้นช่องว่างหัวท้ายจะกลายเป็นขีด!",
    },
    hints: [
      { en: "Do the steps in order: strip, then upper, then replace.", th: "ทำตามลำดับ: strip แล้ว upper แล้ว replace" },
      { en: 'same_team can just compare team_tag(a) == team_tag(b).', th: "same_team แค่เทียบ team_tag(a) == team_tag(b)" },
      { en: TAG_ANSWER, th: TAG_ANSWER },
    ],
  },
  {
    id: "g8-str-03-split-join",
    title: { en: "Market List Fixer", th: "จัดรายการจ่ายตลาด" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "split and join", th: "split และ join" },
      points: [
        { en: 'text.split(",") cuts text at every comma and gives a list.', th: 'text.split(",") ตัดข้อความทุกจุลภาค ได้เป็นลิสต์' },
        { en: '", ".join(items) glues a list back into one text, with ", " between.', th: '", ".join(items) ต่อลิสต์กลับเป็นข้อความเดียว โดยมี ", " คั่น' },
        { en: "Loop over the pieces to clean each one before you join.", th: "วนลูปทำความสะอาดแต่ละชิ้นก่อนนำมาต่อกัน" },
      ],
      example: 'words = "red blue green".split()\nprint(words)              # [\'red\', \'blue\', \'green\']\nprint(" + ".join(words))  # red + blue + green',
    },
    task: {
      en: 'Mum typed the market list quickly. Write fix_list(text): split it at commas, strip each item, and join them with ", ".\n"mango,rice ,  egg" → "mango, rice, egg"',
      th: 'แม่พิมพ์รายการจ่ายตลาดเร็วไปหน่อย เขียน fix_list(text): ตัดที่จุลภาค strip แต่ละรายการ แล้วต่อด้วย ", "\n"mango,rice ,  egg" → "mango, rice, egg"',
    },
    starter: 'def fix_list(text):\n    parts = text.split(",")\n    return text\n\nprint(fix_list("mango,rice ,  egg"))\n',
    tests: [
      { kind: "call", call: 'fix_list("mango,rice ,  egg")', expect: "'mango, rice, egg'" },
      { kind: "call", call: 'fix_list("noodles")', expect: "'noodles'" },
      { kind: "call", call: 'fix_list("  som tam,khao niao,gai yang  ")', expect: "'som tam, khao niao, gai yang'", hidden: true },
      { kind: "call", call: 'fix_list(" milk , bread")', expect: "'milk, bread'", hidden: true },
      { kind: "call", call: 'fix_list("a,b,c,d")', expect: "'a, b, c, d'", hidden: true },
    ],
    mustUse: [
      { key: "method:split", label: { en: ".split()", th: ".split()" } },
      { key: "method:join", label: { en: ".join()", th: ".join()" } },
    ],
    optimalLines: 5,
    reference: LIST_ANSWER + "\n",
    wrongs: [
      'def fix_list(text):\n    return ", ".join(text.split(","))\n',
      'def fix_list(text):\n    items = []\n    for part in text.split(", "):\n        items.append(part.strip())\n    return ", ".join(items)\n',
      'def fix_list(text):\n    items = []\n    for part in text.split(","):\n        items.append(part.strip())\n    return ",".join(items)\n',
    ],
    intro: {
      en: "Mum's market list has commas and spaces everywhere. Make it neat before she goes to Talad Thai!",
      th: "รายการจ่ายตลาดของแม่มีจุลภาคและช่องว่างกระจัดกระจาย จัดให้เรียบร้อยก่อนแม่ไปตลาดไทกัน!",
    },
    win: { en: "A neat list! Mum can shop in no time.", th: "รายการเรียบร้อย! แม่ซื้อของได้ไวเลย" },
    lesson: {
      en: "split turns text into a list, you clean each piece, and join turns the list back into text.",
      th: "split เปลี่ยนข้อความเป็นลิสต์ เราทำความสะอาดทีละชิ้น แล้ว join เปลี่ยนลิสต์กลับเป็นข้อความ",
    },
    hints: [
      { en: 'Split at "," only. Some items have spaces before or after them.', th: 'ตัดที่ "," อย่างเดียว บางรายการมีช่องว่างหน้าหรือหลัง' },
      { en: 'Make an empty list, append part.strip() for each part, then ", ".join(items).', th: 'สร้างลิสต์ว่าง append part.strip() ทีละชิ้น แล้ว ", ".join(items)' },
      { en: LIST_ANSWER, th: LIST_ANSWER },
    ],
  },
  {
    id: "g8-str-04-vowels",
    title: { en: "Vowels & Palindromes", th: "สระและพาลินโดรม" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Loop over letters, and read text backwards", th: "วนทีละตัวอักษร และอ่านข้อความย้อนกลับ" },
      points: [
        { en: "for ch in text: visits every letter, one at a time.", th: "for ch in text: ไล่ทีละตัวอักษร" },
        { en: 'ch in "aeiou" is True when ch is a small vowel. Use .lower() first to catch capitals.', th: 'ch in "aeiou" เป็น True เมื่อ ch เป็นสระตัวเล็ก ใช้ .lower() ก่อนเพื่อจับตัวใหญ่ด้วย' },
        { en: "text[::-1] is the text backwards.", th: "text[::-1] คือข้อความกลับหลัง" },
        { en: "A palindrome reads the same both ways, like \"level\". Ignore capitals and spaces.", th: "พาลินโดรมอ่านได้เหมือนกันทั้งสองทาง เช่น \"level\" ไม่สนตัวพิมพ์ใหญ่และช่องว่าง" },
      ],
      example: 'word = "Thai"\nfor ch in word.lower():\n    print(ch)\nprint(word[::-1])   # iahT',
    },
    task: {
      en: 'Write two functions:\ncount_vowels(text) returns how many a, e, i, o, u it has, small or CAPITAL. "Banana" → 3\nis_palindrome(text) returns True if it reads the same backwards, ignoring capitals and spaces. "Racecar" → True',
      th: 'เขียน 2 ฟังก์ชัน:\ncount_vowels(text) คืนจำนวนตัว a, e, i, o, u ทั้งตัวเล็กและตัวใหญ่ "Banana" → 3\nis_palindrome(text) คืนค่า True ถ้าอ่านกลับหลังแล้วเหมือนเดิม โดยไม่สนตัวพิมพ์ใหญ่และช่องว่าง "Racecar" → True',
    },
    starter: 'def count_vowels(text):\n    count = 0\n    return count\n\ndef is_palindrome(text):\n    return False\n\nprint(count_vowels("Banana"))\n',
    tests: [
      { kind: "call", call: 'count_vowels("Banana")', expect: "3" },
      { kind: "call", call: 'is_palindrome("Racecar")', expect: "True" },
      { kind: "call", call: 'count_vowels("Songkran Festival")', expect: "5", hidden: true },
      { kind: "call", call: 'count_vowels("ORANGE")', expect: "3", hidden: true },
      { kind: "call", call: 'count_vowels("SKY")', expect: "0", hidden: true },
      { kind: "call", call: 'is_palindrome("nurses run")', expect: "True", hidden: true },
      { kind: "call", call: 'is_palindrome("mango")', expect: "False", hidden: true },
      { kind: "call", call: 'is_palindrome("Step on no pets")', expect: "True", hidden: true },
    ],
    mustUse: [{ key: "For", label: { en: "a for loop", th: "ลูป for" } }],
    optimalLines: 9,
    reference: VOWEL_ANSWER + "\n",
    wrongs: [
      'def count_vowels(text):\n    count = 0\n    for ch in text:\n        if ch in "aeiou":\n            count += 1\n    return count\n\ndef is_palindrome(text):\n    clean = text.lower().replace(" ", "")\n    return clean == clean[::-1]\n',
      'def count_vowels(text):\n    count = 0\n    for ch in text.lower():\n        if ch in "aeiou":\n            count += 1\n    return count\n\ndef is_palindrome(text):\n    clean = text.lower()\n    return clean == clean[::-1]\n',
      'def count_vowels(text):\n    count = 0\n    for ch in text.lower():\n        if ch in "aeiou":\n            count += 1\n    return count\n\ndef is_palindrome(text):\n    clean = text.replace(" ", "")\n    return clean == clean[::-1]\n',
    ],
    intro: {
      en: "The school word club has two puzzles: count the vowels, and spot words that read the same both ways.",
      th: "ชมรมคำศัพท์ของโรงเรียนมีโจทย์สองข้อ: นับสระ และหาคำที่อ่านกลับหลังได้เหมือนเดิม",
    },
    win: { en: "Step on no pets! You cracked both word puzzles.", th: "Step on no pets! ไขโจทย์คำศัพท์ได้ทั้งสองข้อ" },
    lesson: {
      en: "Loop over letters to count them, and compare text with text[::-1] to test a palindrome. Tidy the text first.",
      th: "วนทีละตัวอักษรเพื่อนับ และเทียบข้อความกับ text[::-1] เพื่อเช็กพาลินโดรม จัดข้อความให้เรียบร้อยก่อน",
    },
    hints: [
      { en: "Loop over text.lower() so capital vowels count too.", th: "วนลูปบน text.lower() เพื่อให้นับสระตัวใหญ่ด้วย" },
      { en: 'For the palindrome, make clean = text.lower().replace(" ", ""), then compare clean with clean[::-1].', th: 'สำหรับพาลินโดรม ให้ clean = text.lower().replace(" ", "") แล้วเทียบ clean กับ clean[::-1]' },
      { en: VOWEL_ANSWER, th: VOWEL_ANSWER },
    ],
  },
  {
    id: "g8-str-05-caesar",
    title: { en: "Festival Secret Code", th: "รหัสลับงานเทศกาล" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Letters are numbers inside the computer", th: "ในคอมพิวเตอร์ ตัวอักษรคือตัวเลข" },
      points: [
        { en: 'ord("a") is 97 and ord("A") is 65. chr(98) turns 98 back into "b".', th: 'ord("a") คือ 97 และ ord("A") คือ 65 ส่วน chr(98) เปลี่ยน 98 กลับเป็น "b"' },
        { en: "A Caesar cipher moves each letter along the alphabet by shift places.", th: "รหัสซีซาร์เลื่อนตัวอักษรแต่ละตัวไปตามตัวอักษร shift ตำแหน่ง" },
        { en: "% 26 wraps around: after z comes a again.", th: "% 26 ทำให้วนรอบ: ต่อจาก z คือ a อีกครั้ง" },
        { en: "ch.islower() and ch.isupper() tell you the kind of letter. Leave spaces and marks alone.", th: "ch.islower() และ ch.isupper() บอกชนิดตัวอักษร ส่วนช่องว่างและเครื่องหมายให้คงไว้" },
      ],
      example: 'print(ord("A"), chr(66))   # 65 B\nprint((25 + 2) % 26)        # 1\npos = ord("c") - 97         # 2',
    },
    task: {
      en: 'Write caesar(text, shift): move each small and CAPITAL letter forward by shift, wrapping z → a. Keep every other character the same.\ncaesar("xyz", 3) → "abc"\nThen write decode(text, shift), which undoes it by calling caesar with -shift.',
      th: 'เขียน caesar(text, shift): เลื่อนตัวอักษรเล็กและใหญ่ไปข้างหน้า shift ตำแหน่ง วน z → a ตัวอื่นให้คงเดิม\ncaesar("xyz", 3) → "abc"\nแล้วเขียน decode(text, shift) ที่ถอดรหัสโดยเรียก caesar ด้วย -shift',
    },
    starter: 'def caesar(text, shift):\n    result = ""\n    for ch in text:\n        result += ch\n    return result\n\ndef decode(text, shift):\n    return text\n\nprint(caesar("abc", 1))\n',
    tests: [
      { kind: "call", call: 'caesar("abc", 1)', expect: "'bcd'" },
      { kind: "call", call: 'caesar("xyz", 3)', expect: "'abc'" },
      { kind: "call", call: 'caesar("Hello, Loy Krathong!", 5)', expect: "'Mjqqt, Qtd Pwfymtsl!'" },
      { kind: "call", call: 'decode("Mjqqt", 5)', expect: "'Hello'", hidden: true },
      { kind: "call", call: 'caesar("Zoo", 1)', expect: "'App'", hidden: true },
      { kind: "call", call: 'caesar("Meet at 7", 26)', expect: "'Meet at 7'", hidden: true },
      { kind: "call", call: 'decode(caesar("See you at the temple fair!", 11), 11)', expect: "'See you at the temple fair!'", hidden: true },
    ],
    mustUse: [
      { key: "call:ord", label: { en: "ord()", th: "ord()" } },
      { key: "call:chr", label: { en: "chr()", th: "chr()" } },
    ],
    optimalLines: 12,
    reference: CAESAR_ANSWER + "\n",
    wrongs: [
      'def caesar(text, shift):\n    result = ""\n    for ch in text:\n        if ch.islower() or ch.isupper():\n            result += chr(ord(ch) + shift)\n        else:\n            result += ch\n    return result\n\ndef decode(text, shift):\n    return caesar(text, -shift)\n',
      'def caesar(text, shift):\n    result = ""\n    for ch in text:\n        if ch.islower():\n            result += chr((ord(ch) - 97 + shift) % 26 + 97)\n        else:\n            result += ch\n    return result\n\ndef decode(text, shift):\n    return caesar(text, -shift)\n',
      'def caesar(text, shift):\n    result = ""\n    for ch in text:\n        if ch.islower():\n            result += chr((ord(ch) - 97 + shift) % 26 + 97)\n        elif ch.isupper():\n            result += chr((ord(ch) - 65 + shift) % 26 + 65)\n        else:\n            result += ch\n    return result\n\ndef decode(text, shift):\n    return caesar(text, shift)\n',
    ],
    intro: {
      en: "Boss time! Friends at the Loy Krathong fair send secret notes. Build the code machine that locks and unlocks them.",
      th: "ด่านบอส! เพื่อนๆ ในงานลอยกระทงส่งโน้ตลับกัน สร้างเครื่องเข้ารหัสที่ล็อกและปลดล็อกข้อความได้",
    },
    win: { en: "Mjqqt! Your cipher locks and unlocks every secret note.", th: "Mjqqt! เครื่องรหัสของเราล็อกและปลดล็อกโน้ตลับได้ทุกใบ" },
    lesson: {
      en: "ord turns a letter into a number, maths moves it, % 26 wraps it, and chr turns it back. Decoding is just shifting the other way.",
      th: "ord เปลี่ยนตัวอักษรเป็นตัวเลข คณิตศาสตร์เลื่อนมัน % 26 ทำให้วนรอบ และ chr เปลี่ยนกลับ การถอดรหัสก็แค่เลื่อนกลับทางเดิม",
    },
    hints: [
      { en: "For a small letter: position = ord(ch) - 97. Add shift, then % 26, then + 97 and chr().", th: "สำหรับตัวเล็ก: ตำแหน่ง = ord(ch) - 97 บวก shift แล้ว % 26 แล้ว + 97 และ chr()" },
      { en: "Capitals work the same way with 65. Anything else is added unchanged. decode returns caesar(text, -shift).", th: "ตัวใหญ่ทำเหมือนกันแต่ใช้ 65 ตัวอื่นต่อไปเลยไม่เปลี่ยน decode คืน caesar(text, -shift)" },
      { en: CAESAR_ANSWER, th: CAESAR_ANSWER },
    ],
  },
];
