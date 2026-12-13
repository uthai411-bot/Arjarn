// Build the Cloudflare site: a static Next.js export into out/ (every page a ready-made file), then
// safety checks before `npx wrangler deploy`. Server secrets never reach out/: only NEXT_PUBLIC_*
// values can be put into browser code, and this script refuses to finish if a key slips in.

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// the light level index and per-island loaders must match the island files (see gen-level-index.mjs)
const g = spawnSync("npm run -s gen:levels", { stdio: "inherit", shell: true });
if (g.status !== 0) process.exit(g.status ?? 1);
const r = spawnSync("npx next build", { stdio: "inherit", shell: true, env: { ...process.env, AJARN_STATIC: "1" } });
if (r.status !== 0) process.exit(r.status ?? 1);
if (!existsSync("out/index.html")) {
  console.error("out/index.html missing: the static export did not run.");
  process.exit(1);
}

// Next.js writes prefetch segment files as folders (__next.botopia/map/__PAGE__.txt), but the
// browser asks for them by one dotted name (__next.botopia.map.__PAGE__.txt). Next's own server maps
// one to the other; a plain file host can't, so flatten them here.
let flattened = 0;
const flatten = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (!name.startsWith("__next.")) {
      flatten(p);
      continue;
    }
    const inner = (d, rel) => {
      for (const f of readdirSync(d)) {
        const q = join(d, f);
        if (statSync(q).isDirectory()) inner(q, `${rel}.${f}`);
        else {
          renameSync(q, join(dir, `${rel}.${f}`));
          flattened++;
        }
      }
    };
    inner(p, name);
    rmSync(p, { recursive: true });
  }
};
flatten("out");

// Pages built once as a shell ("_") and served for every id, without running the worker: Cloudflare
// reads out/_redirects (status 200 = serve that file at the same address; not counted as a file).
// Each shell has its page (_.html), its data for in-app navigation (_.txt) and prefetch files (_/...).
// The ".txt" rule must come before the page rule (a placeholder matches "5.txt" too); "/5/" goes to "/5"
// as before instead of to the shell's own address.
const shells = ["/botopia/level", "/prep/:subject/set", "/prep/:subject/lesson"];
writeFileSync(
  "out/_redirects",
  shells
    .flatMap((base) => [
      `${base}/:id.txt ${base}/_.txt 200`,
      `${base}/:id/ ${base}/:id 308`,
      `${base}/:id/* ${base}/_/:splat 200`,
      `${base}/:id ${base}/_ 200`,
    ])
    .join("\n") + "\n",
);

// headers for files (Cloudflare reads out/_headers)
// /_next/static/* names carry a content hash, so a phone may keep them for a year without asking
// again. Cloudflare's default (max-age=0, must-revalidate) made every page load re-check each of
// the ~20 chunks: about 6 s of dead buttons per Botopia page on Fast 3G even with everything cached.
writeFileSync(
  "out/_headers",
  [
    "/sw.js",
    "  Cache-Control: no-cache",
    "  Content-Type: application/javascript",
    "/_next/static/*",
    "  Cache-Control: public, max-age=31536000, immutable",
    "",
  ].join("\n"),
);

let files = 0;
let bytes = 0;
let biggest = 0;
const leaks = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else {
      files++;
      bytes += st.size;
      biggest = Math.max(biggest, st.size);
      if (/\.(html|js|txt|json|rsc)$/.test(name) && st.size < 30e6 && readFileSync(p, "utf8").includes("sk-ant-")) leaks.push(p);
    }
  }
};
walk("out");
if (leaks.length) {
  console.error("An Anthropic key was found in:", leaks.join(", "));
  process.exit(1);
}
// Cloudflare static assets: at most 20,000 files and 25 MiB per file (free plan)
if (files > 20000 || biggest > 25 * 1024 * 1024) {
  console.error(`Too big for Cloudflare: ${files} files, biggest ${(biggest / 1048576).toFixed(1)} MiB.`);
  process.exit(1);
}
console.log(`Flattened ${flattened} prefetch files.`);
console.log(`Static site ready in out/: ${files} files, ${(bytes / 1048576).toFixed(0)} MiB, no keys. Deploy with: npx wrangler deploy`);
