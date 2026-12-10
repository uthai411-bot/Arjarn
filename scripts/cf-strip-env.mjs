// After `opennextjs-cloudflare build`: OpenNext copies values from the .env files into
// .open-next/cloudflare/next-env.mjs, which would upload secrets (like ANTHROPIC_API_KEY) inside the
// worker code. Keep only NEXT_PUBLIC_* values there; server secrets are set with
// `npx wrangler secret put NAME` instead. Prints key names only, never values.

import { pathToFileURL } from "node:url";
import { existsSync, writeFileSync } from "node:fs";

const file = ".open-next/cloudflare/next-env.mjs";
if (!existsSync(file)) {
  console.error(`${file} not found: run opennextjs-cloudflare build first.`);
  process.exit(1);
}
const mod = await import(pathToFileURL(file).href + `?t=${Date.now()}`);
const removed = new Set();
let out = "// Stripped by scripts/cf-strip-env.mjs: only NEXT_PUBLIC_* values are kept.\n";
for (const [name, vars] of Object.entries(mod)) {
  const kept = {};
  for (const [k, v] of Object.entries(vars ?? {})) {
    if (k.startsWith("NEXT_PUBLIC_")) kept[k] = v;
    else removed.add(k);
  }
  out += `export const ${name} = ${JSON.stringify(kept)};\n`;
}
writeFileSync(file, out);
console.log(removed.size ? `Removed from the worker bundle: ${[...removed].join(", ")}` : "No server-only values in the bundle.");
