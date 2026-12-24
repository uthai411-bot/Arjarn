// verify:media — checks Botopia School's media overlays (public/school/media/<courseId>.json) and
// writes public/school/media/index.json (which courses have media; read by the credits page and
// the parent's video list).
//
// Rules:
//  - the overlay's course exists and every key is a topic id of that course;
//  - photos: a relative path under public/school/media/img/ (never an absolute URL) to a file that
//    exists, alt + caption text, author, a licence from the allowed set (public domain, CC0,
//    CC BY, CC BY-SA) and the Wikimedia Commons file page as the source;
//  - every image file is used by an overlay, and none is bigger than 250 KB;
//  - videos: an 11-character YouTube id, title, a channel from the trusted list, the date checked;
//  - the app's code never links to youtube.com / youtu.be (videos play through youtube-nocookie.com).
//
// Usage: node scripts/verify-media.mjs

import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const SCHOOL = join(root, "public", "school");
const MEDIA = join(SCHOOL, "media");
const IMG = join(MEDIA, "img");

/** Channels whose videos may appear in lessons (author_name as YouTube's oEmbed reports it). */
export const TRUSTED_CHANNELS = [
  // Added at the parent's approval (2026-12-24) for the AI subject; names match oEmbed author_name.
  "3Blue1Brown",
  "StatQuest with Josh Starmer",
  "Computerphile",
  "IBM Technology",
  "Google",
  "BBC Newsround",
  "Common Sense Media",
  "Khan Academy India - English",
  "Khan Academy Vietnam",
  // Cartoon channels, approved by the parent (2026-12-24).
  "Pants Bear Kids - Cartoons",
  "OxfordSparks",
  "LearningMole",
  "Common Sense Education",
  "NASA",
  "NASA Space Place",
  "NASA Jet Propulsion Laboratory",
  "NASA Goddard",
  "National Geographic Kids",
  "National Geographic",
  "BBC Bitesize",
  "BBC Teach",
  "BBC Bitesize for Teachers",
  // Added at the parent's request (2026-12-14): large, established children's education channels.
  "Numberblocks",
  "Alphablocks",
  "Numberock",
  "Jack Hartmann Kids Music Channel",
  "Math Antics",
  "mathantics", // the same channel as oEmbed now spells it (youtube.com/@mathantics)
  "Scratch Garden",
  "Smile and Learn - English",
  "Periwinkle",
  "Homeschool Pop",
  "Peekaboo Kidz",
  "Free School",
  "Nessy",
  "Code.org",
  "CodeAI", // Code.org's own channel (youtube.com/@codeorg), under the name it reports today
  "SciShow Kids",
  "SciShow",
  "Crash Course Kids",
  "CrashCourse",
  "Khan Academy",
  "Khan Academy Kids",
  "TED-Ed",
  "PBS KIDS",
  "PBS LearningMedia",
  "PBS Eons",
  "Smithsonian",
  "Smithsonian Channel",
  "Smithsonian's National Museum of Natural History",
  "Natural History Museum",
  // Added at the parent's approval (2026-12-20) to fill the last topics without a video; names must match oEmbed author_name.
  "BBC Learning English",
  "Tynker",
  "Khan Academy Computing",
  "Khan Academy Labs", // Added at the parent's request (2026-12-21)
  "The STEAMist", // Added at the parent's request (2026-12-22)
  "sofatutor US", // Added at the parent's request (2026-12-22)
  // Added at the parent's request (2026-12-20) for the chips strand and binary/logic topics.
  "Branch Education",
  "Veritasium",
  "Intel",
  "Socratica Kids",
  "Potato Pirates",
  // Thai-language channels, added at the parent's request (2026-12-15): public or institutional publishers.
  "ThaiPBS Kids",
  "OBEC Channel",
  "ครูตู้ DLTV",
  "ECT MEDIA",
];
const LICENCE = /^(Public domain|CC0( 1\.0)?|CC BY(-SA)? (1\.0|2\.0|2\.5|3\.0|4\.0))$/;
const MAX_IMG = 250 * 1024;

const errors = [];
const err = (m) => errors.push(m);
const text = (v) => typeof v === "string" && v.trim().length > 0;

const files = existsSync(MEDIA) ? readdirSync(MEDIA).filter((f) => /^g\d+-.+\.json$/.test(f)) : [];
const used = new Set();
const index = { courses: {} };
let photos = 0;
let videos = 0;
const perCourse = [];

for (const f of files.sort((a, b) => a.localeCompare(b, "en", { numeric: true }))) {
  const id = f.replace(/\.json$/, "");
  const coursePath = join(SCHOOL, f);
  if (!existsSync(coursePath)) {
    err(`${f}: no course file public/school/${f}`);
    continue;
  }
  const course = JSON.parse(readFileSync(coursePath, "utf8"));
  const topicIds = new Set(course.units.flatMap((u) => u.topics.map((t) => t.id)));
  let overlay;
  try {
    overlay = JSON.parse(readFileSync(join(MEDIA, f), "utf8"));
  } catch (e) {
    err(`${f}: not valid JSON (${e.message})`);
    continue;
  }
  let cp = 0;
  let cv = 0;
  let ct = 0;
  for (const [tid, m] of Object.entries(overlay)) {
    const at = `${f} ${tid}`;
    if (!topicIds.has(tid)) err(`${at}: no topic "${tid}" in ${id}`);
    if (!m || typeof m !== "object") {
      err(`${at}: must be an object`);
      continue;
    }
    for (const k of Object.keys(m)) if (k !== "photos" && k !== "videos") err(`${at}: unknown field "${k}"`);
    if ((m.photos?.length ?? 0) + (m.videos?.length ?? 0) > 0) ct++;
    for (const [i, p] of (m.photos ?? []).entries()) {
      const pa = `${at} photo ${i + 1}`;
      cp++;
      if (!text(p.src) || /^[a-z]+:|^\/\//i.test(p.src) || p.src.startsWith("/") || p.src.includes("..")) err(`${pa}: src must be a relative path under the media base, got ${JSON.stringify(p.src)}`);
      else {
        const file = join(IMG, ...p.src.split("/"));
        if (!existsSync(file)) err(`${pa}: missing image file public/school/media/img/${p.src}`);
        else if (!/\.(webp|jpe?g|png)$/i.test(p.src)) err(`${pa}: image must be webp, jpg or png`);
        used.add(p.src);
      }
      for (const k of ["alt_en", "caption_en", "author", "licence", "sourceUrl"]) if (!text(p[k])) err(`${pa}: missing ${k}`);
      if (text(p.licence) && !LICENCE.test(p.licence)) err(`${pa}: licence "${p.licence}" is not in the allowed set (Public domain, CC0, CC BY or CC BY-SA 1.0-4.0)`);
      if (text(p.sourceUrl) && !/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(p.sourceUrl)) err(`${pa}: sourceUrl must be the Wikimedia Commons file page`);
    }
    for (const [i, v] of (m.videos ?? []).entries()) {
      const va = `${at} video ${i + 1}`;
      cv++;
      if (typeof v.id !== "string" || !/^[A-Za-z0-9_-]{11}$/.test(v.id)) err(`${va}: id must be an 11-character YouTube id`);
      if (!text(v.title)) err(`${va}: missing title`);
      if (!TRUSTED_CHANNELS.includes(v.channel)) err(`${va}: channel "${v.channel}" is not on the trusted list`);
      if (typeof v.checked !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v.checked)) err(`${va}: checked must be a YYYY-MM-DD date`);
      if (v.minutes !== undefined && !(typeof v.minutes === "number" && v.minutes > 0 && v.minutes < 60)) err(`${va}: minutes must be a number of minutes`);
    }
  }
  photos += cp;
  videos += cv;
  index.courses[id] = { photos: cp, videos: cv, topics: ct };
  perCourse.push(`${id}: ${ct}/${topicIds.size} topics, ${cp} photos, ${cv} videos`);
}

// every image is used, and small
let bytes = 0;
let count = 0;
function walk(dir) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else {
      const rel = relative(IMG, p).split(sep).join("/");
      const size = statSync(p).size;
      bytes += size;
      count++;
      if (!used.has(rel)) err(`public/school/media/img/${rel}: not used by any overlay (remove it)`);
      if (size > MAX_IMG) err(`public/school/media/img/${rel}: ${(size / 1024).toFixed(0)} KB, over ${MAX_IMG / 1024} KB`);
    }
  }
}
walk(IMG);

// the app never links out to YouTube
function scan(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) scan(p);
    else if (/\.(tsx?|jsx?|mjs|css|json)$/.test(name)) {
      const s = readFileSync(p, "utf8");
      const bad = s.match(/(?<![-\w])(?:www\.|m\.)?youtube\.com|youtu\.be\//g);
      if (bad) err(`${relative(root, p)}: links to ${bad[0]} (use youtube-nocookie.com embeds only)`);
    }
  }
}
scan(join(root, "src"));
for (const f of files) {
  const s = readFileSync(join(MEDIA, f), "utf8");
  if (/youtube\.com|youtu\.be/.test(s.replace(/youtube-nocookie\.com/g, ""))) err(`${f}: contains a youtube.com link (store video ids only)`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  console.error(`\nverify:media — ${errors.length} problem(s)`);
  process.exit(1);
}
const json = JSON.stringify(index) + "\n";
const out = join(MEDIA, "index.json");
if (!existsSync(out) || readFileSync(out, "utf8") !== json) writeFileSync(out, json);
if (process.argv.includes("--list")) console.log(perCourse.join("\n"));
console.log(`verify:media ok — ${files.length} overlays, ${photos} photos (${count} files, ${(bytes / 1048576).toFixed(2)} MiB), ${videos} videos`);
