// Copies the Pyodide runtime (Python compiled to WebAssembly) from node_modules into
// public/pyodide so the browser loads it from our own site, not a CDN.
// Runs on postinstall/predev/prebuild. public/pyodide is gitignored.
import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const from = join(root, "node_modules", "pyodide");
const to = join(root, "public", "pyodide");
const FILES = ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"];

if (!existsSync(from)) {
  console.warn("copy-pyodide: node_modules/pyodide not found; run npm install first.");
  process.exit(0);
}
mkdirSync(to, { recursive: true });
let copied = 0;
for (const f of FILES) {
  const src = join(from, f);
  const dst = join(to, f);
  if (existsSync(dst) && statSync(dst).size === statSync(src).size) continue;
  copyFileSync(src, dst);
  copied++;
}
if (copied) console.log(`copy-pyodide: copied ${copied} file(s) to public/pyodide`);
