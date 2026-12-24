// Build the Cloudflare site: a static Next.js export into out/ (every page a ready-made file), then
// safety checks before `npx wrangler deploy`. Server secrets never reach out/: only NEXT_PUBLIC_*
// values can be put into browser code, and this script refuses to finish if a key slips in.

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// the light level index and per-island loaders must match the island files (see gen-level-index.mjs)
const g = spawnSync("npm run -s gen:levels", { stdio: "inherit", shell: true });
if (g.status !== 0) process.exit(g.status ?? 1);

// Prep exam sets: each subject's set-NNN.json files are merged into bundles of `size` sets
// (out/prep/<subject>/sets-01.json = sets 1..size, ...), so the site has ~6x fewer data files. `size` is
// the largest count (up to 10) that keeps every bundle under BUNDLE_MAX, so one fetch stays small;
// the pages learn it from NEXT_PUBLIC_PREP_BUNDLES (loadSet in src/lib/prep/subjects.ts).
const BUNDLE_MAX = 300 * 1024;
const setsOf = (dir) =>
  readdirSync(dir)
    .map((f) => /^set-(\d+)\.json$/.exec(f))
    .filter(Boolean)
    .map((m) => ({ n: Number(m[1]), file: m[0], bytes: statSync(join(dir, m[0])).size }))
    .sort((a, b) => a.n - b.n);
const bundleSize = {};
for (const subject of existsSync("public/prep") ? readdirSync("public/prep") : []) {
  const dir = join("public/prep", subject);
  if (!statSync(dir).isDirectory()) continue;
  const sets = setsOf(dir);
  let best = 1;
  for (let size = 2; size <= 10; size++) {
    const groups = new Map();
    for (const s of sets) {
      const g = Math.floor((s.n - 1) / size);
      groups.set(g, (groups.get(g) ?? 0) + s.bytes + 8);
    }
    if ([...groups.values()].every((b) => b <= BUNDLE_MAX)) best = size;
  }
  if (best > 1) bundleSize[subject] = best;
}

const r = spawnSync("npx next build", {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, AJARN_STATIC: "1", NEXT_PUBLIC_PREP_BUNDLES: JSON.stringify(bundleSize) },
});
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

// merge the prep sets into their bundles (see bundleSize above) and drop the single files
let bundled = 0;
for (const [subject, size] of Object.entries(bundleSize)) {
  const dir = join("out/prep", subject);
  const groups = new Map();
  for (const s of setsOf(dir)) {
    const g = Math.floor((s.n - 1) / size) + 1;
    if (!groups.has(g)) groups.set(g, {});
    groups.get(g)[s.n] = JSON.parse(readFileSync(join(dir, s.file), "utf8"));
    rmSync(join(dir, s.file));
    bundled++;
  }
  for (const [g, sets] of groups) writeFileSync(join(dir, `sets-${String(g).padStart(2, "0")}.json`), JSON.stringify(sets));
}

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

// The site's own Content-Security-Policy, report-only for now (see docs/cloudflare.md, "Content-Security-Policy").
const CSP_REPORT_ONLY = [
  "default-src 'self'",
  // Cloudflare's own web-analytics beacon is added to every page by Cloudflare (dashboard setting), so it is allowed here
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://cloudflareinsights.com",
  "worker-src 'self' blob:",
  "frame-src https://www.youtube-nocookie.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "report-uri /api/csp-report",
].join("; ");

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
    // School lesson photos: names stay the same when a picture changes, so a week, not a year
    "/school/media/img/*",
    "  Cache-Control: public, max-age=604800",
    // Whole site: a Content-Security-Policy in REPORT-ONLY mode (nothing is blocked; breaches are only reported to
    // /api/csp-report, which logs them). Read the log, fix what it names, then switch to the enforcing header.
    "/*",
    `  Content-Security-Policy-Report-Only: ${CSP_REPORT_ONLY}`,
    // Python runner for code levels: a child's code may not call other sites (see public/py-worker.mjs)
    "/py-worker.mjs",
    "  Content-Security-Policy: default-src 'none'; script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval'; connect-src 'self'",
    "  Cache-Control: no-cache",
    // JavaScript runner for the Code Lab: no network of any kind (see public/js-worker.mjs)
    "/js-worker.mjs",
    "  Content-Security-Policy: default-src 'none'; script-src 'self' 'unsafe-eval'; connect-src 'none'",
    "  Cache-Control: no-cache",
    "",
  ].join("\n"),
);

let files = 0;
let bytes = 0;
const byFolder = new Map();
let biggest = 0;
const leaks = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else {
      if (dir === "out" && (name === "_headers" || name === "_redirects")) continue; // read by Cloudflare, not served
      files++;
      const folders = p.split(/[\\/]/).slice(1, -1);
      const top = folders.length ? folders.slice(0, 2).join("/") : "(top level)";
      byFolder.set(top, (byFolder.get(top) ?? 0) + 1);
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
// Cloudflare static assets on the Workers Free plan: at most 20,000 files per Worker version and
// 25 MiB per file (https://developers.cloudflare.com/workers/platform/limits/#static-assets).
// Our own budget stays below that so there is always room to deploy: warn early, stop at FILE_FAIL.
const FILE_LIMIT = 20000;
const FILE_WARN = 14000;
const FILE_FAIL = 18000;
const counted = [...byFolder].sort((a, b) => b[1] - a[1]);
console.log("Files by folder (top 15):");
for (const [dir, n] of counted.slice(0, 15)) console.log(`  ${String(n).padStart(6)}  ${dir}`);
console.log(`Files: ${files} of Cloudflare's ${FILE_LIMIT} (budget: warn ${FILE_WARN}, stop ${FILE_FAIL}).`);
if (files > FILE_FAIL || biggest > 25 * 1024 * 1024) {
  console.error(
    `Too big for Cloudflare: ${files} files (budget ${FILE_FAIL}), biggest ${(biggest / 1048576).toFixed(1)} MiB (limit 25). See docs/cloudflare.md "File budget".`,
  );
  process.exit(1);
}
if (files > FILE_WARN) console.warn(`Warning: ${files} files is above ${FILE_WARN}. Plan the next cut now (docs/cloudflare.md "File budget").`);
console.log(`Flattened ${flattened} prefetch files. Prep sets: ${bundled} files merged into bundles ${JSON.stringify(bundleSize)}.`);
console.log(`Static site ready in out/: ${files} files, ${(bytes / 1048576).toFixed(0)} MiB, no keys. Deploy with: npx wrangler deploy`);
