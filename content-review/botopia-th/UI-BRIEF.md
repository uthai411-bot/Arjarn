# Thai screen words for Botopia (the game): brief

Goal: every word a child or parent sees or hears in the game exists in Thai and English; the child's profile language picks one
(`th` unless the profile says `en`). The English stays exactly as it is now.

## How
- In a component: `import { tx, useGameLang } from "@/lib/botopia/lang";` then `const lang = useGameLang();` and write
  `tx(lang, "ภาษาไทย", "English")` for every visible text, `aria-label`, `title`, `placeholder`, `alt`, toast, error and every
  text passed to `sayAloud(...)` / `speak...` (the voice reads what you pass: pass the language-picked string).
- Components are "use client"; hooks go at the top of the component, never inside conditions or loops. Sub-components that show words need `lang` too (call the hook there, or pass it as a prop).
- In plain `.ts` data files (no hooks): store pairs `{ th: "...", en: "..." }` next to the English (or add a parallel `th` field) and let the component choose with `lang`. Do not change what logic reads (ids, keys, answers, enum values). English strings used as keys or compared in code stay English.
- Words with plurals or numbers: use template strings in both languages.
- Never change layout, logic, styling, state or behaviour. Only wrap strings. If a Thai text is longer, keep it short enough to fit buttons (Thai has no spaces: prefer short words).
- Do NOT translate: code, program output, block-code text shown in code panels (Python keywords), `Nano` (นาโน in Thai sentences is fine: write นาโน in Thai strings), `Botopia`, emoji, keyboard keys, numbers, English-only technical names in the curriculum when they are proper nouns.

## Voice of the Thai text
A friendly teenager talking to a friend. Short, light, encouraging; use "เธอ"/"เรา" or no pronoun; particles (นะ, สิ, เลย) sparingly; no ครับ/ค่ะ. Buttons: short verbs. Never scolding: mistakes are "ลองใหม่อีกนิดนะ", "มาดูด้วยกัน".
Safe and calm for ages 5 to 12. Read-aloud text is spoken by a Thai voice: avoid symbols that sound odd when read.

## Glossary: use these words every time
Nano นาโน · program โปรแกรม · code โค้ด · bug บั๊ก · block บล็อก · flag ธง · gear เฟือง · island เกาะ · level ด่าน · mission ภารกิจ · stars ดาว · bits บิต · badge เหรียญตรา · rank ระดับ · power พลัง · avatar อวตาร · wardrobe ตู้เสื้อผ้า · parent ผู้ปกครอง · menu เมนู · settings ตั้งค่า · sound เสียง · music เพลง · save บันทึก · back กลับ · next ต่อไป · hint คำใบ้ · try again ลองอีกครั้ง · practice ฝึกซ้อม · team ทีม · friends เพื่อนๆ · plaza ลานกลาง · grade ชั้น (ป.1 ... use "ชั้น 4" for Grade 4) ·
Move forward เดินหน้า · Turn left เลี้ยวซ้าย · Turn right เลี้ยวขวา · Jump กระโดด · Mine ขุด · Wait รอ · Repeat ทำซ้ำ · Repeat until flag ทำซ้ำจนถึงธง · Repeat while ทำซ้ำขณะที่ · If ถ้า · If / else ถ้า / ไม่งั้น · My Move ท่าของฉัน · Run เริ่ม · Step ทีละก้าว · Stop หยุด.
Level and island names come from other files (do not translate them here). Level text is handled elsewhere (`public/botopia/th`): do not touch `src/lib/botopia/islands/`.

## Check before you finish
`npx tsc --noEmit`, `npx eslint <your files>`, `npm run -s verify:i18n` must show no new problem for your files (every Thai literal must sit in a `tx(lang, th, en)` call, a `{th, en}` pair or a `lang === "th" ?` ternary).
Do not run git, build, deploy or the dev server. Other people edit other files at the same time: edit only the files you were given.
