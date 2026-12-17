// Builds public/botopia/th/names.json (level titles + island names in Thai) from the Thai level files
// (public/botopia/th/i<ID>.json) and island-names.json. Run again after more islands are translated.
import fs from "node:fs";

const dir = "public/botopia/th";
const levels = {};
for (const f of fs.readdirSync(dir)) {
  const m = /^i(\d+)\.json$/.exec(f);
  if (!m) continue;
  const id = +m[1];
  JSON.parse(fs.readFileSync(`${dir}/${f}`, "utf8")).levels.forEach((l, i) => {
    if (l.title) levels[(id - 1) * 5 + i + 1] = l.title;
  });
}
const islands = fs.existsSync(`${dir}/island-names.json`) ? JSON.parse(fs.readFileSync(`${dir}/island-names.json`, "utf8")) : {};
fs.writeFileSync(`${dir}/names.json`, JSON.stringify({ levels, islands }));
console.log(Object.keys(levels).length, "level titles,", Object.keys(islands).length, "island names");
