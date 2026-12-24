// Code Lab (Botopia School, AI subject): a small Python task the child edits and runs for real in the browser
// (Pyodide in a worker with the network switched off, see public/py-worker.mjs). The checks run in the same
// harness as the code levels of the Botopia game. Pure data: scripts/verify-codelab.mjs runs every lab's
// worked solution (must pass all tests) and starter (must not).
import type { CodeTest } from "../game/codeLevels";
import { aiBase } from "./ai-base.ts";

export interface CodeLabDef {
  /** "js" runs JavaScript (public/js-worker.mjs); missing = Python. */
  lang?: "js";
  task: { en: string; th: string };
  starter: string;
  tests: CodeTest[];
  hint: { en: string; th: string };
  /** Shown only after three tries that did not pass, never before. */
  solution: string;
}

const call = (c: string, expect: string, hidden = false): CodeTest => ({ kind: "call", call: c, expect, hidden });

export const CODE_LABS: Record<string, CodeLabDef> = {
  "g7-ai/t02": {
    task: { en: "Finish followers_of: return the list of words that come right after target in the training text.", th: "เติมฟังก์ชัน followers_of ให้คืนรายการคำที่อยู่ถัดจาก target ในข้อความฝึก" },
    starter: `words = ["the", "cat", "sat", "on", "the", "mat", "and", "the", "cat", "ran"]

def followers_of(words, target):
    result = []
    # TODO: look at every position except the last one.
    # If words[i] is the target, add words[i + 1] to result.
    return result
`,
    tests: [call('followers_of(words, "the")', '["cat", "mat", "cat"]'), call('followers_of(words, "cat")', '["sat", "ran"]'), call('followers_of(words, "ran")', "[]"), call('followers_of(["a", "b", "a"], "a")', '["b"]', true)],
    hint: { en: "Use for i in range(len(words) - 1). Why minus one?", th: "ใช้ for i in range(len(words) - 1) ทำไมต้องลบหนึ่ง" },
    solution: `words = ["the", "cat", "sat", "on", "the", "mat", "and", "the", "cat", "ran"]

def followers_of(words, target):
    result = []
    for i in range(len(words) - 1):
        if words[i] == target:
            result.append(words[i + 1])
    return result
`,
  },
  "g7-ai/t08": {
    task: { en: "Write word_count(text) from this spec: return how many words are in text. Extra spaces do not count, and an empty text has 0 words.", th: "เขียน word_count(text) ตามสเปก: คืนจำนวนคำใน text ช่องว่างเกินไม่นับ และข้อความว่างมี 0 คำ" },
    starter: `def word_count(text):
    # TODO
    return 0
`,
    tests: [call('word_count("hello world")', "2"), call('word_count("")', "0"), call('word_count("  a   b  ")', "2"), call('word_count("one")', "1", true)],
    hint: { en: "A string has a method that splits on any run of spaces.", th: "สตริงมีเมธอดที่ตัดตามช่องว่างกี่ช่องก็ได้" },
    solution: `def word_count(text):
    return len(text.split())
`,
  },
  "g7-ai/t10": {
    task: { en: "An AI wrote clamp(x, low, high) and it is wrong. Run the tests, read what fails, and fix the bug. (clamp keeps x between low and high.)", th: "AI เขียน clamp(x, low, high) ผิด รันเทสต์ ดูว่าอะไรไม่ผ่าน แล้วแก้บั๊ก (clamp ให้ x อยู่ระหว่าง low กับ high)" },
    starter: `def clamp(x, low, high):
    if x < low:
        return high
    if x > high:
        return low
    return x
`,
    tests: [call("clamp(5, 0, 10)", "5"), call("clamp(-3, 0, 10)", "0"), call("clamp(99, 0, 10)", "10"), call("clamp(0, 0, 10)", "0", true)],
    hint: { en: "When x is too small, which of the two limits should come back?", th: "เมื่อ x น้อยเกินไป ควรคืนค่าขอบไหน" },
    solution: `def clamp(x, low, high):
    if x < low:
        return low
    if x > high:
        return high
    return x
`,
  },
  "g7-ai/t11": {
    task: { en: "This program crashes. Read the error, then fix it so it prints the average score 8.5.", th: "โปรแกรมนี้พัง อ่านข้อความผิดพลาด แล้วแก้ให้พิมพ์คะแนนเฉลี่ย 8.5" },
    starter: `scores = [8, 9, "10", 7]
total = 0
for s in scores:
    total += s
print(total / len(scores))
`,
    tests: [{ kind: "io", stdout: "8.5" }],
    hint: { en: "One score is text, not a number. Turn it into a number with int().", th: "มีคะแนนหนึ่งเป็นข้อความ ไม่ใช่ตัวเลข แปลงด้วย int()" },
    solution: `scores = [8, 9, "10", 7]
total = 0
for s in scores:
    total += int(s)
print(total / len(scores))
`,
  },
  "g8-ai/t11": {
    task: { en: "Finish clean(rows): each row is text like \" Mia , 12 \". Return a list of (name, age) pairs with spaces removed and age as a number. Skip rows whose age is not a number.", th: "เติม clean(rows): แต่ละแถวเป็นข้อความเช่น \" Mia , 12 \" คืนรายการคู่ (name, age) ที่ตัดช่องว่างแล้วและอายุเป็นตัวเลข ข้ามแถวที่อายุไม่ใช่ตัวเลข" },
    starter: `def clean(rows):
    out = []
    for r in rows:
        # TODO: split r on the comma, strip both parts,
        # keep the row only if the age is all digits.
        pass
    return out
`,
    tests: [call('clean([" Mia , 12 ", "Ton,x", "Fah, 9"])', '[("Mia", 12), ("Fah", 9)]'), call("clean([])", "[]"), call('clean(["Bo,  "])', "[]", true)],
    hint: { en: "str.split(\",\"), str.strip(), str.isdigit(), int().", th: "str.split(\",\"), str.strip(), str.isdigit(), int()" },
    solution: `def clean(rows):
    out = []
    for r in rows:
        name, age = [p.strip() for p in r.split(",")]
        if age.isdigit():
            out.append((name, int(age)))
    return out
`,
  },
  "g9-ai/t09": {
    task: { en: "Write is_safe_filename(name): True only if name is 1 to 30 characters, uses only letters, digits, underscore or dot, and does not contain \"..\" (so ../secret is refused).", th: "เขียน is_safe_filename(name): True เฉพาะเมื่อ name ยาว 1–30 ตัว ใช้เฉพาะตัวอักษร ตัวเลข underscore หรือจุด และไม่มี \"..\" (เพื่อปฏิเสธ ../secret)" },
    starter: `import re

def is_safe_filename(name):
    # TODO: check the length, check ".." and check the allowed characters
    return True
`,
    tests: [call('is_safe_filename("notes.txt")', "True"), call('is_safe_filename("../secret")', "False"), call('is_safe_filename("a/b")', "False"), call('is_safe_filename("")', "False"), call('is_safe_filename("x" * 31)', "False"), call('is_safe_filename("my_file2.py")', "True", true), call('is_safe_filename("a..b")', "False", true)],
    hint: { en: "re.fullmatch(r\"[A-Za-z0-9_.]+\", name) is None when a bad character is present.", th: "re.fullmatch(r\"[A-Za-z0-9_.]+\", name) ให้ None เมื่อมีอักขระที่ไม่อนุญาต" },
    solution: `import re

def is_safe_filename(name):
    if not (1 <= len(name) <= 30):
        return False
    if ".." in name:
        return False
    return re.fullmatch(r"[A-Za-z0-9_.]+", name) is not None
`,
  },
  "g9-ai/t10": {
    task: { en: "Write pass_rate(results): results is a list of True/False from a rubric check. Return the percentage that passed, rounded to a whole number. An empty list gives 0.", th: "เขียน pass_rate(results): results คือรายการ True/False จากการตรวจตามเกณฑ์ คืนเปอร์เซ็นต์ที่ผ่าน ปัดเป็นจำนวนเต็ม รายการว่างให้ 0" },
    starter: `def pass_rate(results):
    # TODO
    return 0
`,
    tests: [call("pass_rate([True, False, True, True])", "75"), call("pass_rate([])", "0"), call("pass_rate([False])", "0"), call("pass_rate([True, True, False])", "67", true)],
    hint: { en: "sum() counts the True values. Watch out for dividing by zero.", th: "sum() นับค่า True ระวังการหารด้วยศูนย์" },
    solution: `def pass_rate(results):
    if not results:
        return 0
    return round(100 * sum(results) / len(results))
`,
  },
  "g10-ai/t04": {
    task: { en: "An API replied with this JSON text. Parse it and print the first choice's text and the token count on one line, like: Hello! 12", th: "API ตอบกลับเป็นข้อความ JSON นี้ แปลงแล้วพิมพ์ข้อความของตัวเลือกแรกและจำนวนโทเคนในบรรทัดเดียว เช่น Hello! 12" },
    starter: `import json

response = '{"id": 7, "choices": [{"text": "Hello!"}, {"text": "Hi!"}], "usage": {"tokens": 12}}'
data = json.loads(response)
# TODO: print the first choice's text and the number of tokens
`,
    tests: [{ kind: "io", stdout: "Hello! 12" }],
    hint: { en: "data[\"choices\"] is a list. data[\"usage\"] is a dictionary.", th: "data[\"choices\"] เป็นลิสต์ data[\"usage\"] เป็นดิกชันนารี" },
    solution: `import json

response = '{"id": 7, "choices": [{"text": "Hello!"}, {"text": "Hi!"}], "usage": {"tokens": 12}}'
data = json.loads(response)
print(data["choices"][0]["text"], data["usage"]["tokens"])
`,
  },
  "g10-ai/t07": {
    task: { en: "Finish with_retries(fn, tries): call fn(). If it raises an error, try again, up to tries calls in total. Return the result, or \"gave up\" if every try failed.", th: "เติม with_retries(fn, tries): เรียก fn() ถ้าเกิดข้อผิดพลาดให้ลองใหม่ รวมสูงสุด tries ครั้ง คืนผลลัพธ์ หรือ \"gave up\" ถ้าล้มเหลวทุกครั้ง" },
    starter: `calls = {"n": 0}

def flaky():
    calls["n"] += 1
    if calls["n"] < 3:
        raise RuntimeError("busy")
    return "ok"

def with_retries(fn, tries):
    # TODO: use a loop and try / except
    return "gave up"
`,
    tests: [
      { kind: "assert", label: { en: "flaky works on the 3rd call with 5 tries", th: "flaky ทำงานได้ในครั้งที่ 3 เมื่อมี 5 ครั้ง" }, code: 'calls["n"] = 0\nassert with_retries(flaky, 5) == "ok"\nassert calls["n"] == 3' },
      { kind: "assert", label: { en: "with only 2 tries it gives up after exactly 2 calls", th: "ถ้ามีแค่ 2 ครั้ง ต้องยอมแพ้หลังเรียกครบ 2 ครั้ง" }, code: 'calls["n"] = 0\nassert with_retries(flaky, 2) == "gave up"\nassert calls["n"] == 2' },
      { kind: "assert", label: { en: "no retry when the first call works", th: "ไม่ลองซ้ำเมื่อครั้งแรกสำเร็จ" }, code: 'calls["n"] = 5\nassert with_retries(flaky, 3) == "ok"\nassert calls["n"] == 6', hidden: true },
    ],
    hint: { en: "for _ in range(tries): try: return fn() except Exception: pass", th: "for _ in range(tries): try: return fn() except Exception: pass" },
    solution: `calls = {"n": 0}

def flaky():
    calls["n"] += 1
    if calls["n"] < 3:
        raise RuntimeError("busy")
    return "ok"

def with_retries(fn, tries):
    for _ in range(tries):
        try:
            return fn()
        except Exception:
            pass
    return "gave up"
`,
  },
  "g10-ai/t09": {
    task: { en: "Finish accuracy(cases, model): run model on every question. Return (how many were right, list of the questions it got wrong).", th: "เติม accuracy(cases, model): ให้โมเดลตอบทุกคำถาม คืน (จำนวนที่ถูก, รายการคำถามที่ตอบผิด)" },
    starter: `cases = [("2+2", "4"), ("capital of France", "Paris"), ("3*3", "9")]

def fake_model(q):
    return {"2+2": "4", "capital of France": "Paris", "3*3": "6"}[q]

def accuracy(cases, model):
    right = 0
    wrong = []
    # TODO: loop over (question, expected) pairs
    return (right, wrong)
`,
    tests: [call("accuracy(cases, fake_model)", '(2, ["3*3"])'), call("accuracy([], fake_model)", "(0, [])", true)],
    hint: { en: "for question, expected in cases: compare model(question) with expected.", th: "for question, expected in cases: เทียบ model(question) กับ expected" },
    solution: `cases = [("2+2", "4"), ("capital of France", "Paris"), ("3*3", "9")]

def fake_model(q):
    return {"2+2": "4", "capital of France": "Paris", "3*3": "6"}[q]

def accuracy(cases, model):
    right = 0
    wrong = []
    for question, expected in cases:
        if model(question) == expected:
            right += 1
        else:
            wrong.append(question)
    return (right, wrong)
`,
  },
  "g11-ai/t02": {
    task: { en: "Retrieval by hand. score(chunk, question) counts the different words (4+ letters) of the question that appear in the chunk. best_chunk returns the chunk with the highest score (the first one if tied).", th: "ค้นหาด้วยมือ score(chunk, question) นับคำที่ต่างกัน (ยาว 4 ตัวขึ้นไป) ของคำถามที่ปรากฏใน chunk best_chunk คืน chunk ที่คะแนนสูงสุด (อันแรกถ้าเสมอ)" },
    starter: `chunks = ["The museum opens at 10 and closes at 4.", "The cafe sells tea and cakes.", "Tickets cost 50 baht for adults."]

def words(text):
    return [w.strip(".,?!").lower() for w in text.split()]

def score(chunk, question):
    # TODO
    return 0

def best_chunk(chunks, question):
    # TODO
    return chunks[0]
`,
    tests: [call('best_chunk(chunks, "When does the museum close?")', '"The museum opens at 10 and closes at 4."'), call('best_chunk(chunks, "What do tickets cost?")', '"Tickets cost 50 baht for adults."'), call('best_chunk(chunks, "Is there tea at the cafe?")', '"The cafe sells tea and cakes."', true)],
    hint: { en: "Use set(words(...)) so a repeated word counts once. Keep the best chunk so far in a loop.", th: "ใช้ set(words(...)) เพื่อให้คำซ้ำนับครั้งเดียว และเก็บ chunk ที่ดีที่สุดไว้ในลูป" },
    solution: `chunks = ["The museum opens at 10 and closes at 4.", "The cafe sells tea and cakes.", "Tickets cost 50 baht for adults."]

def words(text):
    return [w.strip(".,?!").lower() for w in text.split()]

def score(chunk, question):
    cw = set(words(chunk))
    return sum(1 for w in set(words(question)) if len(w) >= 4 and w in cw)

def best_chunk(chunks, question):
    best = chunks[0]
    for c in chunks:
        if score(c, question) > score(best, question):
            best = c
    return best
`,
  },
  "g11-ai/t05": {
    task: { en: "Tool calling: the model proposes, the program executes. Finish run_tool(request) where request looks like {\"tool\": \"add\", \"args\": [2, 3]}. Run the named tool, or return \"unknown tool\" if it is not in TOOLS.", th: "การเรียกเครื่องมือ: โมเดลเสนอ โปรแกรมเป็นผู้ทำ เติม run_tool(request) โดย request หน้าตาเช่น {\"tool\": \"add\", \"args\": [2, 3]} ให้เรียกเครื่องมือที่ระบุ หรือคืน \"unknown tool\" ถ้าไม่อยู่ใน TOOLS" },
    starter: `def add(a, b):
    return a + b

def shout(text):
    return text.upper()

TOOLS = {"add": add, "shout": shout}

def run_tool(request):
    # TODO: only tools listed in TOOLS may run
    return "unknown tool"
`,
    tests: [call('run_tool({"tool": "add", "args": [2, 3]})', "5"), call('run_tool({"tool": "shout", "args": ["hi"]})', '"HI"'), call('run_tool({"tool": "delete_all", "args": []})', '"unknown tool"'), call('run_tool({"tool": "print", "args": ["x"]})', '"unknown tool"', true)],
    hint: { en: "Check the name is in TOOLS first, then call TOOLS[name](*args).", th: "ตรวจว่าชื่ออยู่ใน TOOLS ก่อน แล้วเรียก TOOLS[name](*args)" },
    solution: `def add(a, b):
    return a + b

def shout(text):
    return text.upper()

TOOLS = {"add": add, "shout": shout}

def run_tool(request):
    if request["tool"] not in TOOLS:
        return "unknown tool"
    return TOOLS[request["tool"]](*request["args"])
`,
  },
  "g11-ai/t06": {
    task: { en: "The agent loop with a stop rule. agent(goal, max_steps): the counter starts at 0 and each step adds 1. Stop when the counter reaches goal or after max_steps steps. Return (counter, steps used).", th: "ลูปของเอเจนต์ที่มีกฎหยุด agent(goal, max_steps): ตัวนับเริ่มที่ 0 แต่ละขั้นบวก 1 หยุดเมื่อตัวนับถึง goal หรือครบ max_steps ขั้น คืน (ตัวนับ, จำนวนขั้นที่ใช้)" },
    starter: `def agent(goal, max_steps):
    counter = 0
    steps = 0
    # TODO: a while loop with TWO conditions
    return (counter, steps)
`,
    tests: [call("agent(3, 10)", "(3, 3)"), call("agent(5, 2)", "(2, 2)"), call("agent(0, 5)", "(0, 0)", true)],
    hint: { en: "while counter < goal and steps < max_steps: ... Why do we need the second condition?", th: "while counter < goal and steps < max_steps: ... ทำไมต้องมีเงื่อนไขที่สอง" },
    solution: `def agent(goal, max_steps):
    counter = 0
    steps = 0
    while counter < goal and steps < max_steps:
        counter += 1
        steps += 1
    return (counter, steps)
`,
  },
  "g12-ai/t03": {
    task: { en: "Evaluation at scale. summarise(results): each result is {\"id\", \"pass\", \"cost\"}. Return a dictionary with pass_rate (whole percent), failed (list of ids) and total_cost (rounded to 2 decimals).", th: "การประเมินระดับใหญ่ summarise(results): แต่ละผลเป็น {\"id\", \"pass\", \"cost\"} คืนดิกชันนารีที่มี pass_rate (เปอร์เซ็นต์จำนวนเต็ม), failed (รายการ id ที่ไม่ผ่าน) และ total_cost (ปัด 2 ตำแหน่ง)" },
    starter: `def summarise(results):
    # TODO
    return {"pass_rate": 0, "failed": [], "total_cost": 0}
`,
    tests: [
      call('summarise([{"id": "a", "pass": True, "cost": 0.01}, {"id": "b", "pass": False, "cost": 0.02}, {"id": "c", "pass": True, "cost": 0.01}])', '{"pass_rate": 67, "failed": ["b"], "total_cost": 0.04}'),
      call("summarise([])", '{"pass_rate": 0, "failed": [], "total_cost": 0}', true),
    ],
    hint: { en: "Build the failed list with a loop or a list comprehension. Guard against an empty list.", th: "สร้างรายการ failed ด้วยลูปหรือ list comprehension และกันกรณีรายการว่าง" },
    solution: `def summarise(results):
    failed = [r["id"] for r in results if not r["pass"]]
    rate = round(100 * (len(results) - len(failed)) / len(results)) if results else 0
    return {"pass_rate": rate, "failed": failed, "total_cost": round(sum(r["cost"] for r in results), 2)}
`,
  },
};

CODE_LABS["g8-ai/t09"] = {
  lang: "js",
  task: { en: "An AI wrote the Add button's code for a savings page, and the total comes out as joined-up text. Fix addToTotal(total, typed) so it adds numbers. typed is what the user typed in the box (text).", th: "AI เขียนโค้ดปุ่ม Add ของหน้าเก็บเงิน แต่ยอดรวมกลายเป็นข้อความที่ต่อกัน จงแก้ addToTotal(total, typed) ให้บวกเป็นตัวเลข โดย typed คือสิ่งที่ผู้ใช้พิมพ์ในกล่อง (เป็นข้อความ)" },
  starter: `function addToTotal(total, typed) {
  return total + typed;
}
`,
  tests: [call('addToTotal(0, "20")', "20"), call('addToTotal(20, "5")', "25"), call('addToTotal(5, "")', "5"), call('addToTotal(1.5, "2")', "3.5", true)],
  hint: { en: "In JavaScript, number + text joins the two as text. Turn the typed text into a number first with Number(...).", th: "ใน JavaScript ตัวเลขบวกข้อความจะต่อกันเป็นข้อความ ให้แปลงข้อความที่พิมพ์เป็นตัวเลขก่อนด้วย Number(...)" },
  solution: `function addToTotal(total, typed) {
  return total + Number(typed);
}
`,
};
CODE_LABS["g9-ai/t05"] = {
  lang: "js",
  task: { en: "Star Catcher: step(s) moves the star down 4 pixels. When it reaches y = 280 it is either caught (score + 1) or missed (lives - 1). The AI forgot one thing, so one miss keeps counting again every frame. Fix step.", th: "Star Catcher: step(s) เลื่อนดาวลง 4 พิกเซล เมื่อถึง y = 280 จะจับได้ (คะแนน + 1) หรือพลาด (ชีวิต - 1) AI ลืมอย่างหนึ่ง ทำให้พลาดครั้งเดียวแต่ถูกนับซ้ำทุกเฟรม จงแก้ step" },
  starter: `function step(s) {
  s.starY = s.starY + 4;
  if (s.starY >= 280) {
    if (s.starX >= s.basketX && s.starX <= s.basketX + 60) {
      s.score = s.score + 1;
    } else {
      s.lives = s.lives - 1;
    }
  }
  return s;
}
`,
  tests: [
    call("(() => { const s = { basketX: 120, starX: 150, starY: 0, score: 0, lives: 3 }; for (let i = 0; i < 70; i++) step(s); return [s.score, s.lives, s.starY]; })()", "[1, 3, 0]"),
    call("(() => { const s = { basketX: 120, starX: 200, starY: 0, score: 0, lives: 3 }; for (let i = 0; i < 75; i++) step(s); return [s.score, s.lives]; })()", "[0, 2]"),
    call("(() => { const s = { basketX: 120, starX: 200, starY: 0, score: 0, lives: 3 }; for (let i = 0; i < 70; i++) step(s); return s.starY; })()", "0", true),
  ],
  hint: { en: "After the star is caught or missed, it must go back to the top (starY = 0) so a new star can fall. Where does that line belong?", th: "หลังจับได้หรือพลาด ดาวต้องกลับไปที่ด้านบน (starY = 0) เพื่อให้ดาวดวงใหม่ตกลงมา บรรทัดนี้ควรอยู่ตรงไหน" },
  solution: `function step(s) {
  s.starY = s.starY + 4;
  if (s.starY >= 280) {
    if (s.starX >= s.basketX && s.starX <= s.basketX + 60) {
      s.score = s.score + 1;
    } else {
      s.lives = s.lives - 1;
    }
    s.starY = 0;
  }
  return s;
}
`,
};

export const codeLabFor = (courseId: string, topicId: string): CodeLabDef | undefined => CODE_LABS[`${aiBase(courseId)}/${topicId}`];
export const CODE_LAB_MAX_CHARS = 4000;
