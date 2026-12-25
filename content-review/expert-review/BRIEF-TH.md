# Extra rules for the Thai-medium set (วิชาภาษาไทย, Thai-programme maths and sciences, Thai AI)

Read `BRIEF.md` first; everything there applies except where this file differs. All content here is in Thai:
write every fix in correct, natural Thai for the age. `why` and `notes` may be in English.
Grade N = Thai level: G1-6 = ป.1-ป.6, G7-9 = ม.1-ม.3, G10-12 = ม.4-ม.6.

## Which course you have
- `gN-thai`: วิชาภาษาไทย (Thai as a mother tongue, หลักสูตรแกนกลาง 2551). Be strict on: spelling by the Royal Institute
  dictionary (พจนานุกรมฉบับราชบัณฑิตยสถาน), ไตรยางศ์ and the tone rules (คำเป็น/คำตาย, short/long vowel), มาตราตัวสะกด,
  อักษรนำ/คำควบกล้ำแท้-ไม่แท้, counting syllables, ชนิดของคำ, ประโยค, คำราชาศัพท์, สำนวน, คำบาลีสันสกฤต, ฉันทลักษณ์ (count
  every วรรค and check every สัมผัส), วรรณคดี (title, author, reign, character, plot, quoted lines). Derive tone and
  syllable answers letter by letter; do not trust the key or your first impression. Quote classic verse only as already
  in the file; if a quoted line is certainly wrong fix it, if you are unsure leave it and add a note.
- `g10-th-*`, `g11-th-*`, `g12-th-*`: คณิตศาสตร์ ฟิสิกส์ เคมี ชีววิทยา ม.ปลาย ตามหลักสูตร สสวท. (IPST), up to A-Level /
  TCAS level. Use IPST terms and notation. Re-derive every number: units, signs, significant figures, constants,
  equations balanced, conditions of a theorem. A key that is nearly right is wrong.
- `gN-ai-th`: the Thai edition of an English AI course that was already reviewed. The matching current English is in
  `content-review/ai-th/gN-ai/<tid>.src.json`, an array of `{p, s}` where `p` is the same path as in your topic file.
  Check that the Thai says the same thing, that numbers, code and keys agree, that it reads as natural Thai (not word for
  word), that terms are the same everywhere, and that a typed-answer question tells the child which language to type
  and accepts the forms a Thai child would type. Do not change code, keys that match the English, or product names.

## Number questions
The app compares numbers exactly. When the stem asks for rounding, the key must be the rounded value; when the exact
answer does not terminate, the stem must say how to round. Typed answers ignore spaces at the ends and quote marks
around a phrase, but nothing else is guessed: list the other correct forms in `answers`.

## Rules the app's checker enforces (a fix that breaks one will be thrown away)
- No two questions in a course may have exactly the same stem.
- A hint or solution must not name an option by letter or position: never "ข้อ ก", "ตอบ ข", "ข้อแรก"; name the content.
  No "ถูกทุกข้อ".
- A solution has 1 to 7 steps. A `quest` is at most 40 characters. No HTML tags, no angle-bracket text, no LaTeX
  (fractions are written `[[3/4]]`); `**bold**` marks must stay balanced.
- `unit` may be corrected; `id`, `kind`, `figure`, `who`, `mood`, `look` stay locked. `figureAlt` may be corrected.
- Stay neutral and respectful on religion, the monarchy and politics.

## Settle your own doubts
There is no second round. Fix it if a correct, safe fix exists inside the text; otherwise leave the text and write one
short line in `notes`. Use `notes` only for things a person must do (a picture to redraw, a source to check).
Check files with `node scripts/expert-review.mjs check <course> <tid>`.
