// verify:spoken — checks that every line the cartoon class reads aloud can be spoken well.
// For the EP courses (g1–g6 math, english, science, computing) it looks at episode, story, class (teach) and watch text:
//  - every topic has quest, episode, story, teach and watch (the class layer is complete);
//  - every speaker is "teacher", "narrator" or a cast name of the course (so a voice is picked for it);
//  - the text has nothing a speech voice stumbles on (IPA letters, raw ids, code symbols, very long lines);
//  - line length by grade band, moods used, at least 3 check-ins in each class.
// Usage: node scripts/verify-spoken.mjs [course ...]   (exit 1 if any error; warnings are printed as "warn")
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const subjects = ["math", "english", "science", "computing"];
const all = [];
for (const s of subjects) for (let g = 1; g <= 6; g++) all.push(`g${g}-${s}`);
const only = process.argv.slice(2);
const courses = only.length ? only : all;

const MOODS = new Set(["hype", "excited", "curious", "suspense", "calm", "sad"]);
const words = (s) => s.trim().split(/\s+/).filter(Boolean).length;
/** What the voice actually reads (mirrors speakable() in src/lib/school/voice.ts). */
const speakable = (s) =>
  s.replace(/\[\[(-?\d+ )?([\w.-]+)\/([\w.]+)\]\]/g, (_, w, n, d) => `${w ?? ""}${n} over ${d}`).replace(/\*\*|__/g, "").replace(/\p{Extended_Pictographic}/gu, "").replace(/\s+/g, " ").trim();

let errors = 0;
let warns = 0;
const out = [];
const err = (c, t, m) => (errors++, out.push(`✗ ${c} ${t}: ${m}`));
const warn = (c, t, m) => (warns++, out.push(`warn ${c} ${t}: ${m}`));

function checkText(c, t, where, raw, maxWords) {
  if (typeof raw !== "string") return err(c, t, `${where}: not text`);
  const s = speakable(raw);
  if (!s) return warn(c, t, `${where}: nothing to speak`);
  if (/[\u0250-\u02AF\u02B0-\u02FF]/.test(s) && !/^\s*$/.test(s)) err(c, t, `${where}: IPA/phonetic symbols (voice cannot read them): "${s.slice(0, 60)}"`);
  if (/\bt\d{2}\b|\bu\d\b|https?:|www\.|\.json|\.com\b/.test(s)) err(c, t, `${where}: id or web address in spoken text: "${s.slice(0, 60)}"`);
  if (/[{}<>|\\^~`]|=>|==|!=|\/\//.test(s)) warn(c, t, `${where}: symbols a voice may skip or misread: "${s.slice(0, 60)}"`);
  if (/_{2,}/.test(s)) warn(c, t, `${where}: underscores in spoken text`);
  if (/\d{7,}/.test(s)) warn(c, t, `${where}: a very long number: "${s.slice(0, 60)}"`);
  if (maxWords && words(s) > maxWords) warn(c, t, `${where}: ${words(s)} words (limit ${maxWords}): "${s.slice(0, 50)}…"`);
}

for (const c of courses) {
  const file = join(root, "public", "school", `${c}.json`);
  if (!existsSync(file)) {
    err(c, "-", "course file missing");
    continue;
  }
  const course = JSON.parse(readFileSync(file, "utf8"));
  const grade = Number(/^g(\d+)/.exec(c)[1]);
  const limit = grade <= 2 ? 16 : grade <= 4 ? 20 : 26;
  const speakers = new Set(["teacher", "narrator", ...course.cast.map((m) => m.name)]);
  for (const m of course.cast) if (!/[👧👩👦👨]/u.test(m.emoji)) warn(c, "cast", `${m.name} has no girl/boy emoji, so gets the small voice (${m.emoji})`);
  for (const u of course.units)
    for (const t of u.topics) {
      const tid = t.id;
      for (const f of ["quest", "episode", "story", "teach", "watch", "facts"]) if (!t[f] || (Array.isArray(t[f]) && !t[f].length)) err(c, tid, `missing ${f}`);
      const lines = (arr, where, max) => {
        for (const [k, l] of (arr ?? []).entries()) {
          if (!speakers.has(l.who)) err(c, tid, `${where} line ${k + 1}: unknown speaker "${l.who}"`);
          if (l.mood && !MOODS.has(l.mood)) err(c, tid, `${where} line ${k + 1}: bad mood "${l.mood}"`);
          checkText(c, tid, `${where} line ${k + 1}`, l.text, max);
        }
      };
      lines(t.episode, "episode", limit);
      lines(t.story?.hook, "story.hook", limit);
      lines(t.story?.ending, "story.ending", limit);
      if (t.episode) {
        const moods = t.episode.map((l) => l.mood);
        if (moods.filter((m) => m === "suspense").length < 1) warn(c, tid, "episode has no suspense line");
        if (moods.filter(Boolean).length < t.episode.length / 2) warn(c, tid, "episode has few mood tags");
      }
      if (t.teach) {
        let asks = 0;
        let parts = 0;
        for (const [k, b] of t.teach.entries()) {
          if ("part" in b) {
            parts++;
            checkText(c, tid, `teach part ${k + 1}`, b.part, 14);
          } else {
            if (!speakers.has(b.who)) err(c, tid, `teach beat ${k + 1}: unknown speaker "${b.who}"`);
            if ("ask" in b) {
              asks++;
              checkText(c, tid, `teach ask ${k + 1}`, b.ask, limit + 6);
              checkText(c, tid, `teach yes ${k + 1}`, b.yes, limit + 8);
              checkText(c, tid, `teach no ${k + 1}`, b.no, limit + 8);
              if (!(b.answer >= 0 && b.answer < b.options.length)) err(c, tid, `teach ask ${k + 1}: answer index out of range`);
            } else checkText(c, tid, `teach beat ${k + 1}`, b.text, limit + 4);
          }
        }
        if (parts !== 2) err(c, tid, `teach has ${parts} parts (needs 2)`);
        if (asks < 3) err(c, tid, `teach has ${asks} check-ins (needs 3+)`);
      }
      if (t.lecture) {
        for (const [k, b] of t.lecture.entries()) {
          if ("part" in b) checkText(c, tid, `lecture part ${k + 1}`, b.part, 14);
          else if ("ask" in b) {
            checkText(c, tid, `lecture ask ${k + 1}`, b.ask, limit + 6);
            checkText(c, tid, `lecture yes ${k + 1}`, b.yes, limit + 8);
            checkText(c, tid, `lecture no ${k + 1}`, b.no, limit + 8);
          } else checkText(c, tid, `lecture beat ${k + 1}`, b.text, limit + 4);
        }
      }
      if (t.watch) {
        checkText(c, tid, "watch mission", t.watch.mission, limit + 8);
        checkText(c, tid, "watch move", t.watch.move, limit + 12);
        if (t.watch.questions.length < 2) err(c, tid, "watch has fewer than 2 questions");
        for (const q of t.watch.questions) {
          checkText(c, tid, "watch ask", q.ask, limit + 6);
          checkText(c, tid, "watch yes", q.yes, limit + 8);
          checkText(c, tid, "watch no", q.no, limit + 8);
          if (/the video (showed|said|told|explained)|in the video/i.test(`${q.ask} ${q.yes} ${q.no} ${t.watch.mission}`)) warn(c, tid, "watch text depends on details of the video");
        }
      }
    }
}
console.log(out.join("\n"));
console.log(`\nverify:spoken — ${courses.length} course(s), ${errors} error(s), ${warns} warning(s)`);
process.exit(errors ? 1 : 0);
