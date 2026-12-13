// Checks the Family Schedule rules (src/lib/schedule/core.ts): block transitions, never cutting a
// level in the middle (+3 minute cap), bedtime and daily maximum, weekday/weekend plans, merging two
// devices' day records, the parent's +15 / pause / homework, reload persistence, and time not counting
// while the page is hidden or the child is idle. Run:  npm run verify:schedule
import {
  AFTER_WIN_MS,
  GRACE_MS,
  IDLE_MS,
  PRESETS,
  addTime,
  areaOf,
  cleanControl,
  cleanDay,
  cleanRules,
  countDone,
  emptyDay,
  flow,
  fromScreenTime,
  inLevel,
  isActive,
  keepsOut,
  localDate,
  mergeDays,
  presetRules,
  status,
  streakOf,
  daysBefore,
} from "../src/lib/schedule/core.ts";
import { childMayWrite } from "../src/lib/account/rules.ts";
import { ALL_CASES, JOBS } from "../src/lib/botopia/jobs/jobs.ts";
import { readFileSync } from "node:fs";

let failures = 0;
let passes = 0;
function check(cond, msg) {
  if (cond) passes++;
  else {
    failures++;
    console.error("  FAIL:", msg);
  }
}

// Friday 11 Dec 2026 (a weekday) and Saturday 12 Dec 2026, local time
const FRI = (h, m = 0, s = 0) => new Date(2026, 11, 11, h, m, s);
const SAT = (h, m = 0) => new Date(2026, 11, 12, h, m);
const P = (n) => ({ kind: "play", n });
const L = (n, by = "levels") => ({ kind: "learn", n, by });
function rulesWith(weekday, extra = {}) {
  return cleanRules({ v: 1, enabled: true, weekday, weekend: { blocks: [P(60)], max: 0, bedtime: "" }, subjects: [], botopia: false, ...extra });
}
const school = (id, family = "math") => ({ kind: "school", id: `school:g3-${family}/${id}`, family });
const DATE = localDate(FRI(10));

console.log("blocks: play → learn → play → learn → done");
{
  const rules = rulesWith({ blocks: [P(30), L(2), P(20), L(2)], max: 0, bedtime: "" });
  let day = emptyDay(DATE);
  let st = status(rules, null, day, FRI(10));
  check(st.kind === "play" && st.index === 0 && st.left === 1800 && st.next === "learn", `starts with 30 min of play (${JSON.stringify(st)})`);
  check(st.train.map((s) => s.kind).join(">") === "play>learn>play>learn>bed" && st.train[0].state === "now", "the train shows 🎮→📚→🎮→📚→🌙");
  check(countDone(rules, day, st, school("t1")) === null, "a School level during play time doesn't count for the next learn block");
  day = addTime(rules, day, st, 600, "school");
  check(status(rules, null, day, FRI(10)).left === 1800 && day.total === 600, "School during play time counts toward the day but doesn't use play minutes");
  day = addTime(rules, day, st, 1800, "game");
  st = status(rules, null, day, FRI(10));
  check(st.kind === "learn" && st.index === 1 && st.learn.got === 0 && st.learn.need === 2, "after 30 minutes: learn 0/2");
  const before = day.used[1] ?? 0;
  day = addTime(rules, day, st, 120, "game");
  check((day.used[1] ?? 0) === before && day.total === 2520, "time in a learn block counts toward the day only");
  day = countDone(rules, day, st, school("t1"));
  st = status(rules, null, day, FRI(10));
  check(st.kind === "learn" && st.learn.got === 1, "one School level counted: 1/2");
  check(countDone(rules, day, st, school("t1")) === null, "the same level twice counts once");
  check(countDone(rules, day, st, { kind: "botopia", id: "botopia:level:3", coding: true }) === null, "Botopia coding levels don't count unless the parent allows it");
  day = countDone(rules, day, st, school("t2", "english"));
  st = status(rules, null, day, FRI(10));
  check(st.kind === "play" && st.index === 2 && st.left === 1200, "after 2 levels: play 20 minutes");
  check(st.unclaimed.join() === "1", "the finished learn block waits for its celebration");
  day = { ...day, claimed: [1] };
  day = addTime(rules, day, st, 1200, "code");
  st = status(rules, null, day, FRI(10));
  check(st.kind === "learn" && st.index === 3, "coding levels during play time use play minutes too");
  day = countDone(rules, day, st, school("t3"));
  day = countDone(rules, day, status(rules, null, day, FRI(10)), school("t4"));
  st = status(rules, null, day, FRI(10));
  check(st.kind === "done" && st.index === -1 && st.train.at(-1).state === "now" && st.unclaimed.join() === "3", "everything done: the train reaches 🌙");

  const math = rulesWith({ blocks: [L(1), P(10)], max: 0, bedtime: "" }, { subjects: ["math"] });
  const s0 = status(math, null, emptyDay(DATE), FRI(10));
  check(s0.kind === "learn" && countDone(math, emptyDay(DATE), s0, school("x", "english")) === null && countDone(math, emptyDay(DATE), s0, school("x", "math")) !== null, "only the subjects the parent picked count");
  check(countDone(math, emptyDay(DATE), s0, { kind: "school", id: "mission:doctor/m1" }) === null, "a career mission doesn't count when only some subjects do");
  const bot = rulesWith({ blocks: [L(1), P(10)], max: 0, bedtime: "" }, { botopia: true });
  check(countDone(bot, emptyDay(DATE), status(bot, null, emptyDay(DATE), FRI(10)), { kind: "botopia", id: "botopia:level:3", coding: true }) !== null, "with the switch on, a Botopia coding level counts as learning");
  check(countDone(bot, emptyDay(DATE), status(bot, null, emptyDay(DATE), FRI(10)), { kind: "botopia", id: "botopia:case:1", coding: false }) === null, "cases and races never count as learning");
  // Dream Jobs City: every job's cases (the Bot Agency's coding cases too) are play, never learning,
  // and the city reports them with reportPlay (coding: false), never reportCoding
  for (const c of ALL_CASES) {
    if (countDone(bot, emptyDay(DATE), status(bot, null, emptyDay(DATE), FRI(10)), { kind: "botopia", id: `botopia:case:${c.id}`, coding: false }) !== null) check(false, `Dream Jobs case ${c.id} must not count as learning`);
  }
  const jobsSrc = readFileSync(new URL("../src/components/botopia/jobs/JobsScreen.tsx", import.meta.url), "utf8");
  check(/reportPlay\(`case:/.test(jobsSrc) && !/reportCoding/.test(jobsSrc), "Dream Jobs cases are reported as play (reportPlay), never as coding levels");
  check(JOBS.some((j) => j.id === "programmer"), "the Bot Agency job exists (its cases are covered by the play-only rule)");

  const mins = rulesWith({ blocks: [L(15, "minutes"), P(10)], max: 0, bedtime: "" });
  let d = emptyDay(DATE);
  let s = status(mins, null, d, FRI(10));
  check(s.kind === "learn" && s.learn.by === "minutes" && s.left === 900, "learn by minutes: 15:00 to go");
  d = addTime(mins, d, s, 300, "game");
  check(status(mins, null, d, FRI(10)).left === 900, "minutes in the game don't count as learning");
  d = addTime(mins, d, s, 900, "school");
  check(status(mins, null, d, FRI(10)).kind === "play", "15 minutes in School finish the learn block");
}

console.log("never cut a level in the middle (+3 minutes at most)");
{
  const rules = rulesWith({ blocks: [P(10), L(1), P(10)], max: 0, bedtime: "" });
  const play = status(rules, null, emptyDay(DATE), FRI(10));
  const day = { ...emptyDay(DATE), used: [600] };
  const learn = status(rules, null, day, FRI(10));
  const LV = "/botopia/level/12";
  const t = 1_000_000;
  let r = flow({ grace: null, prev: play }, learn, LV, rules, t);
  check(r.eff.kind === "play" && r.eff.grace && !r.brk && r.flow.grace, "time is up in a level: the level carries on");
  check(!keepsOut(r.eff, LV, rules), "the game stays open during the grace time");
  const g = r.flow;
  r = flow(g, learn, LV, rules, t + 60_000);
  check(r.eff.grace && r.eff.left === 120, "one minute later: still finishing, 2:00 of grace left");
  r = flow(g, learn, LV, rules, t + GRACE_MS);
  check(!r.eff.grace && r.eff.kind === "learn" && r.brk, "the hard cap: after 3 minutes the brain break starts");
  const won = { grace: { ...g.grace, doneAt: t + 70_000 }, prev: g.prev };
  check(flow(won, learn, LV, rules, t + 70_000 + AFTER_WIN_MS - 1).eff.grace, "the win screen stays a moment after the level is finished");
  r = flow(won, learn, LV, rules, t + 70_000 + AFTER_WIN_MS);
  check(r.brk && r.eff.kind === "learn", "then the brain break starts (before the 3 minutes are up)");
  r = flow(g, learn, "/botopia", rules, t + 30_000);
  check(r.brk && !r.eff.grace, "leaving the level for the Plaza ends the grace time");
  r = flow({ grace: null, prev: play }, learn, "/botopia", rules, t);
  check(r.brk && !r.flow.grace && keepsOut(r.eff, "/botopia", rules), "in the Plaza (no level in progress) the break starts straight away");
  r = flow({ grace: null, prev: play }, learn, "/school", rules, t);
  check(!r.brk && !r.flow.grace, "on a School page nothing needs to stop");
  const paused = status(rules, { date: DATE, extra: 0, homework: 0, paused: true, at: 1 }, emptyDay(DATE), FRI(10));
  check(!flow({ grace: null, prev: play }, paused, LV, rules, t).eff.grace, "a parent's pause doesn't wait");
  check(flow(g, status(rules, { date: DATE, extra: 15, homework: 0, paused: false, at: 1 }, day, FRI(10)), LV, rules, t + 10_000).eff.kind === "bonus", "+15 during the grace time: straight into bonus time");
  const maxRules = rulesWith({ blocks: [L(5), P(10)], max: 30, bedtime: "" });
  const learning = status(maxRules, null, emptyDay(DATE), FRI(10));
  const atMax = status(maxRules, null, { ...emptyDay(DATE), total: 1800 }, FRI(10));
  const sp = "/school/g3-math/play";
  check(atMax.kind === "max" && flow({ grace: null, prev: learning }, atMax, sp, maxRules, t).eff.grace, "a School level in progress at the daily maximum may finish too");
  check(inLevel("/school/g3-math/play") && inLevel("/botopia/arena/2") && inLevel("/botopia/jobs") && !inLevel("/botopia") && !inLevel("/botopia/map") && !inLevel("/school"), "which pages can have a level in progress");
}

console.log("bedtime and daily maximum");
{
  const rules = rulesWith({ blocks: [P(120)], max: 60, bedtime: "20:00" });
  let st = status(rules, null, emptyDay(DATE), FRI(19, 59));
  check(st.kind === "play" && st.left === 60 && st.next === "bedtime", `one minute before bedtime: next is good night (${st.left}, ${st.next})`);
  check(status(rules, null, emptyDay(DATE), FRI(20, 0)).kind === "bedtime", "20:00: good night");
  check(status(rules, null, emptyDay(DATE), FRI(20, 0)).train.at(-1).state === "now" && status(rules, null, emptyDay(DATE), FRI(20, 0)).train[0].state === "next", "the train shows 🌙 as now at bedtime");
  check(status(rules, null, emptyDay(DATE), FRI(23, 30)).kind === "bedtime" && status(rules, null, emptyDay(DATE), FRI(5, 59)).kind === "bedtime", "still good night late at night and before 6:00");
  check(status(rules, null, emptyDay(DATE), FRI(6, 0)).kind === "play", "6:00: a new day");
  st = status(rules, null, { ...emptyDay(DATE), total: 3000 }, FRI(10));
  check(st.kind === "play" && st.left === 600 && st.next === "max", "10 minutes before the daily maximum: next is the end of the day");
  check(status(rules, null, { ...emptyDay(DATE), total: 3600 }, FRI(10)).kind === "max", "daily maximum reached: good night");
  check(keepsOut({ ...st, kind: "max" }, "/school", rules) && keepsOut({ ...st, kind: "bedtime" }, "/home", rules), "at bedtime and the daily maximum nothing is playable");
  check(!keepsOut({ ...st, kind: "bedtime" }, "/parent", rules) && !keepsOut({ ...st, kind: "bedtime" }, "/", rules), "the parent area and the sign-in page stay open");
  check(status(rules, null, { ...emptyDay("2026-12-10"), total: 3600 }, FRI(10)).kind === "play", "yesterday's minutes don't count today");
}

console.log("weekdays and weekends");
{
  const rules = cleanRules({ v: 1, enabled: true, weekday: { blocks: [P(20), L(1)], max: 60, bedtime: "19:30" }, weekend: { blocks: [P(45), L(2)], max: 150, bedtime: "21:00" }, subjects: [], botopia: false });
  check(status(rules, null, null, FRI(10)).left === 1200 && !status(rules, null, null, FRI(10)).weekend, "Friday: the weekday plan");
  check(status(rules, null, null, SAT(10)).left === 2700 && status(rules, null, null, SAT(10)).weekend, "Saturday: the weekend plan");
  check(status(rules, null, null, FRI(19, 45)).kind === "bedtime" && status(rules, null, null, SAT(20, 0)).kind === "play", "bedtime follows the day's plan");
  check(status(rules, null, null, new Date(2026, 11, 13, 10)).weekend && !status(rules, null, null, new Date(2026, 11, 14, 10)).weekend, "Sunday is a weekend, Monday isn't");
}

console.log("two devices");
{
  const a = { ...emptyDay(DATE), used: [600], done: [[], ["school:a"]], total: 700, extra: 0, claimed: [] };
  const b = { ...emptyDay(DATE), used: [900, 30], done: [[], ["school:a", "school:b"]], total: 950, extra: 60, claimed: [1] };
  const m = mergeDays(a, b);
  check(m.used.join() === "900,30" && m.total === 950 && m.extra === 60, "the larger number per block wins (never added)");
  check(m.done[1].length === 2 && m.claimed.join() === "1", "levels and rewards are joined, each once");
  check(JSON.stringify(mergeDays(m, m)) === JSON.stringify(m) && JSON.stringify(mergeDays(b, a)) === JSON.stringify(m), "merging is stable and order doesn't matter");
  check(mergeDays(a, { ...b, date: "2026-12-10" }) === a, "another day's record is ignored");
  // the child plays 10 minutes on the tablet, then 5 on the laptop (which first pulls the tablet's record)
  const rules = rulesWith({ blocks: [P(30)], max: 0, bedtime: "" });
  let tablet = addTime(rules, emptyDay(DATE), status(rules, null, null, FRI(10)), 600, "game");
  let laptop = mergeDays(emptyDay(DATE), tablet);
  laptop = addTime(rules, laptop, status(rules, null, laptop, FRI(10)), 300, "game");
  tablet = mergeDays(tablet, laptop);
  check(tablet.used[0] === 900 && status(rules, null, tablet, FRI(10)).left === 900, "play on two devices one after the other: 15 minutes used, not 25");
}

console.log("parent: +15 min, pause, homework");
{
  const rules = rulesWith({ blocks: [P(10), L(2), P(20)], max: 60, bedtime: "20:00" });
  const ctl = (c) => cleanControl({ date: DATE, extra: 0, homework: 0, paused: false, at: 1, ...c });
  let st = status(rules, ctl({ extra: 15 }), emptyDay(DATE), FRI(20, 30));
  check(st.kind === "bonus" && st.left === 900 && st.next === "bedtime", "+15 at bedtime: 15 minutes of bonus time");
  let day = addTime(rules, emptyDay(DATE), st, 600, "game");
  check(day.extra === 600 && status(rules, ctl({ extra: 15 }), day, FRI(20, 40)).left === 300, "bonus time counts down");
  day = addTime(rules, day, status(rules, ctl({ extra: 15 }), day, FRI(20, 45)), 300, "game");
  check(status(rules, ctl({ extra: 15 }), day, FRI(20, 45)).kind === "bedtime", "then good night again");
  check(status(rules, ctl({ extra: 30 }), day, FRI(20, 45)).kind === "bonus", "another +15 opens it again");
  check(status(rules, { ...ctl({ extra: 15 }), date: "2026-12-10" }, emptyDay(DATE), FRI(20, 30)).kind === "bedtime", "yesterday's +15 doesn't carry over");
  const learnDay = { ...emptyDay(DATE), used: [600] };
  check(status(rules, ctl({ extra: 15 }), learnDay, FRI(10)).kind === "bonus", "+15 during a learn block: bonus play first");
  check(status(rules, ctl({ paused: true, extra: 15 }), emptyDay(DATE), FRI(10)).kind === "paused", "pause beats everything, even bonus time");
  check(status(rules, { ...ctl({ paused: true }), date: "2026-12-01" }, emptyDay(DATE), FRI(10)).kind === "paused", "a pause lasts until the parent resumes, whatever the day");
  st = status(rules, ctl({ homework: 1 }), learnDay, FRI(10));
  check(st.kind === "play" && st.index === 2 && st.unclaimed.join() === "1", "real homework done: the learn block is done, the next play block opens");
  check(status(rules, ctl({ homework: 1 }), emptyDay(DATE), FRI(10)).index === 0, "homework ticked early still lets the current play block run first");
  check(childMayWrite("@profile.scheduleControl", true) === false && childMayWrite("@profile.schedule", false) === false && childMayWrite("@profile.schedule", true) && childMayWrite("ajarn.schedule.cabc.2026-12-11", false), "the server lets only parents set +15/pause, and only self-managed children edit their rules");
}

console.log("reload persistence and active time");
{
  const rules = rulesWith({ blocks: [P(30)], max: 0, bedtime: "" });
  let day = addTime(rules, emptyDay(DATE), status(rules, null, null, FRI(10)), 437.5, "game");
  const stored = JSON.stringify(day);
  const back = cleanDay(JSON.parse(stored), DATE);
  check(JSON.stringify(back) === stored, "today's record survives a reload exactly");
  const tab = addTime(rules, back, status(rules, null, back, FRI(10)), 20, "game");
  check(mergeDays(back, tab).used[0] === 457.5, "this tab's unsaved seconds win over the older saved copy");
  check(cleanDay(JSON.parse(stored), "2026-12-12").used.length === 0, "a reload on the next day starts fresh");
  check(cleanDay({ date: DATE, used: ["x", -5, 30], done: "no", total: "y", claimed: [1, 1, 99] }, DATE).used.join() === "0,0,30", "a broken record is cleaned");
  const t = 10_000_000;
  check(isActive(true, t - 1000, t), "visible and touched a moment ago: counts");
  check(!isActive(false, t - 1000, t), "hidden tab: doesn't count");
  check(!isActive(true, t - IDLE_MS, t), "no touch for 3 minutes: doesn't count");
  check(addTime(rules, day, status(rules, null, day, FRI(10)), 60, "none") === day, "the parent area never counts");
  day = addTime(rules, day, status(rules, null, day, FRI(23)), 60, "game");
  check(day.used[0] === 497.5, "time counts while playing");
  const off = cleanRules({ v: 1, enabled: false, weekday: { blocks: [P(1)] }, weekend: {} });
  check(status(off, null, null, FRI(10)).kind === "off" && status(null, null, null, FRI(10)).kind === "off", "no schedule: off");
}

console.log("pages, presets, old settings, streaks");
{
  const rules = rulesWith({ blocks: [L(1)], max: 0, bedtime: "" });
  const st = status(rules, null, null, FRI(10));
  check(areaOf("/botopia/level/3") === "code" && areaOf("/botopia") === "game" && areaOf("/school/g3-math/play#t01") === "school" && areaOf("/parent") === "none" && areaOf("/trophies") === "other", "page areas");
  check(keepsOut(st, "/botopia", rules) && keepsOut(st, "/botopia/level/3", rules), "during a learn block the game shows the brain-break card");
  check(!keepsOut(st, "/school", rules) && !keepsOut(st, "/trophies", rules) && !keepsOut(st, "/journey", rules) && !keepsOut(st, "/home", rules), "School, Trophies, Journey and home stay open");
  const bot = rulesWith({ blocks: [L(1)], max: 0, bedtime: "" }, { botopia: true });
  check(!keepsOut(st, "/botopia/practice/loops", bot) && keepsOut(st, "/botopia/build", bot), "with coding levels counting, coding levels stay open (the rest of the game doesn't)");
  for (const id of Object.keys(PRESETS)) {
    const r = presetRules(id);
    check(JSON.stringify(cleanRules(r)) === JSON.stringify(r) && r.weekday.blocks.length >= 3 && r.weekend.max >= r.weekday.max, `preset "${id}" is valid`);
  }
  const old = fromScreenTime({ enabled: true, dailyFreeMinutes: 45, prerequisites: [{ type: "ajarn_mission", requiredCount: 2 }] });
  check(old.enabled && old.weekday.blocks.length === 2 && old.weekday.blocks[0].kind === "learn" && old.weekday.blocks[0].n === 2 && old.weekday.blocks[1].n === 45, "the old screen-time rules become learn 2 → play 45");
  check(fromScreenTime({ enabled: false, dailyFreeMinutes: 45 }) === null && fromScreenTime(undefined) === null, "old rules that were off stay off");
  check(cleanRules("x") === null && cleanRules({ weekday: { blocks: [{ kind: "nap", n: 3 }, { kind: "play", n: 9999 }] } }).weekday.blocks[0].n === 240, "junk rules are cleaned");
  const days = { [DATE]: 1, [daysBefore(DATE, 1)]: 1, [daysBefore(DATE, 2)]: 2, [daysBefore(DATE, 4)]: 1 };
  const dayOn = (d) => (days[d] ? { ...emptyDay(d), claimed: Array.from({ length: days[d] }, (_, i) => i) } : null);
  check(streakOf(DATE, dayOn) === 3, "3 learning days in a row: a Smart Streak");
  check(streakOf(daysBefore(DATE, -1), dayOn) === 3, "the streak still shows the next morning before today's learning");
}

console.log(failures ? `\n${failures} of ${passes + failures} schedule checks FAILED` : `\nAll ${passes} schedule checks passed.`);
process.exit(failures ? 1 : 0);
