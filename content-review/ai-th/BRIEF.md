# Brief: Thai edition of the AI subject (Botopia School)

You translate the text of one AI-course topic from English into Thai. The Thai edition teaches the SAME lesson, so
keep every fact, step and number. Read `content-review/ai-th/<course>/<topic>.src.json` (a list of `{p, s}`; `p` says
where the string sits, for example `lecture/3/text`, `practice/4/options/2`, `check/1/answers/0`) and write
`content-review/ai-th/<course>/<topic>.th.json`: **a JSON array of strings, exactly as many as the source, same order**
(no objects, no paths). Do not skip, merge, split or reorder strings. Check the count with node before you finish.

## Audience and voice
- Thai children and teenagers (Grade 3 = ป.3 ... Grade 12 = ม.6). Younger grades: short, warm, simple Thai; older
  grades: clear, precise Thai like a good school textbook. Use "เรา/หนู/น้อง" naturally for the teacher talking to a
  child in lectures (`lecture/...`, `teach/...`, `episode/...`, `story/...`); Teacher Echo (🦜 the parrot) is friendly.
- Spoken lines (lecture, teach, episode, story) are read aloud by a Thai voice: write natural spoken Thai, short
  sentences, no markdown except what the source has.
- Real Thai school wording: use the standard Thai terms (ปัญญาประดิษฐ์, โมเดลภาษา, ข้อมูลฝึก, ตัวแปร, ลูป, ฟังก์ชัน,
  ลิสต์/รายการ). Put the English term in brackets the FIRST time in a topic where it helps: "ตัวแปร (variable)".
  Keep widely used English tech words as they are (prompt, token, API, Python, JavaScript, ChatGPT).

## Keep exactly as in the source
- All digits, numbers, units, maths symbols, percentages (write Arabic digits 0-9, never Thai digits).
- Code: anything that is Python/JavaScript or a code-like line (`len(x)`, `for i in range(3):`, `words = [...]`) stays
  English and identical, including line breaks (`\n`), spaces and indentation. Quoted data strings inside code
  (`"cat"`, `'the'`) stay identical so the program still works. Code comments may be translated.
- Markers: `**bold**` pairs, newlines, bullets, `→`, emoji. Keep the same number of `**`.
- Names: Mali, Ton, Bolt, Lin, Omar, Moss, Teacher Echo, product and company names stay in English letters.
- Strings that are only code or only numbers: copy them unchanged.

## Questions need care (the answer must still be right)
- `options`: translate each option, same order (the right answer is by position, do not reorder). Options that are code
  or numbers stay unchanged.
- `answers` (typed-word answers, e.g. `check/1/answers/0`): the child types this. If the answer is a word from a code
  sample, from an English training text or a code token, KEEP the English word. If it is an ordinary concept word
  in a Thai-worded question (for example "rule machine"), give the most natural short Thai word as the FIRST answer
  (the checker accepts only the strings you give, so prefer ONE short unambiguous form without spaces or particles).
  If you change the language of an answer, make sure the question text (`stem`) asks for it in a way that has one
  clear short answer.
- `hint` and `solution` steps: translate; never reveal more than the source does; numbers stay the same.
- Text that quotes English sentences on purpose (a training text, a prompt example, a sentence to classify) stays in
  English inside the Thai sentence when the lesson depends on the English words; mention it in Thai around it.
- A stem that asks about spelling/English wording of a word can stay as the source asks, translated around it.

## Do not
- Do not add, remove or "improve" teaching content; do not change facts or difficulty. If you find an error in the
  English, translate faithfully and list it at the end of your report.
- Do not leave English sentences untranslated (except code and deliberate English quotes).
- Do not use machine-literal word-for-word Thai; read it aloud in your head.

## When you finish
Run: `node scripts/ai-th.mjs check <course>` is for the whole course; for your topics just verify with
`node -e` that the .th.json parses, is an array of strings and has the same length as the .src.json, and that the
digits in each pair match. Report (3 lines max): topics done, anything you were unsure of, any English error found.

## Length limits
- `quest` (a short quest name) must be at most 40 characters; topic titles (`topics/tNN/title` in _course) short too (about 40 or less).
