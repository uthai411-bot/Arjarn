# Thai level text for Botopia: brief for translators

You translate the words a child reads in Botopia levels into Thai. Read this whole file first.

## Files
- English source: `content-review/botopia-th/src/i<ID>.json` (made by `node scripts/botopia-th-extract.mjs <ids>`).
  `kind`, `tag`, `palette`, `solution` are CONTEXT only so you understand the level. Never translate or output them.
- Your output: `public/botopia/th/i<ID>.json`, one file per island, exactly this shape (levels in the same order, 5 per island):
  `{ "levels": [ { "title": "", "mission": "", "learn": "", "hints": ["","",""], "ai": { "title": "", "body": "", "question": "", "options": ["",""], "why": "", "whyEach": ["",""] } } ] }`
  `whyEach` only where the English has it. Same number of hints and options as the English. Valid JSON, UTF-8.
- Check with `node scripts/verify-botopia-th.mjs <ids>`; fix every problem it prints before you finish.

## Who reads it
Children 5 to 12 (older levels: teenagers). Texts are also READ ALOUD by a Thai voice, so write what sounds natural when spoken.
Voice: a friendly, slightly cheeky teenager talking to a friend ("เรา", "เธอ" or no pronoun; no stiff textbook tone, no ครับ/ค่ะ).
Short sentences. Light particles (นะ, สิ, เลย, ล่ะ, น่า) where natural, not on every sentence. Encouraging, never scolding.
Keep it safe: nothing scary, rude or slangy-rude. Keep exclamation marks when the English has them.
Meaning must stay exact: a hint must not give away more or less than the English one; the options keep their order (the right answer is by position); `why` must still explain the right option.
Do not translate by machine word-for-word. Rewrite so a Thai child would say it. Keep the same teaching point.

## Do not translate (keep exactly)
- Code and code words: anything in `backticks`, function calls like `forward()`, `range(n)`, `print`, variable names, keywords (`for`, `while`, `if`, `else`, `def`, `return`, `True`, `False`, `None`), file or command names. Keep their English spelling inside Thai sentences.
- Quoted program output and strings in quotes, numbers, symbols and arrows (→ ↔), emoji.
- The names Nano, Botopia, Pyodide. Proper nouns of tools (Python, Java, SQL, HTML, Git...) stay English.
- If an option is code or a short English-only value (True, 42, `x + 1`), keep it as is.

## Glossary: use these words every time
Nano นาโน · robot หุ่นยนต์ · program โปรแกรม · code โค้ด · bug บั๊ก · debug/fix a bug แก้บั๊ก · instruction/command คำสั่ง · block บล็อก ·
flag ธง · gear เฟือง · rock ก้อนหิน · tree ต้นไม้ · path ทาง · square/tile ช่อง · sensor เซนเซอร์ · motor มอเตอร์ · map แผนที่ · island เกาะ · level ด่าน · mission ภารกิจ ·
loop ลูป (ทำซ้ำ) · repeat ทำซ้ำ · variable ตัวแปร · function ฟังก์ชัน · list ลิสต์ · input อินพุต · output เอาต์พุต · data ข้อมูล · AI เอไอ (write `AI` in Latin letters) ·
Block names as shown on the buttons: Move forward เดินหน้า · Turn left เลี้ยวซ้าย · Turn right เลี้ยวขวา · Jump กระโดด · Mine ขุด · Wait รอ ·
Repeat ทำซ้ำ · Repeat until flag ทำซ้ำจนถึงธง · Repeat while ทำซ้ำขณะที่ · If ถ้า · If / else ถ้า / ไม่งั้น · My Move ท่าของฉัน · Run (button) เริ่ม · Step (button) ทีละก้าว.
Level titles: short and catchy, translate the meaning or keep a fun English name when it is a pun that cannot be carried over (then add nothing).

## Work method
Do the islands you were given one at a time: read the English file, write the Thai file, run the verifier on that island, then go on. Do not skip any field. Do not change the English files. Do not touch other files.
