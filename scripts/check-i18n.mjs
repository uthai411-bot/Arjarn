// verify:i18n — flags Thai text in src/**/*.ts(x) that is not part of a Thai/English pair.
//
// The owner's rule: if English is selected, everything on screen is English (and Thai → Thai),
// except content that is one language by design. So every Thai literal in code must sit in one
// of these shapes (anything else is reported):
//   tx(lang, "ไทย", "English")         a call where the Thai argument is followed by another string
//   { th: "ไทย", en: "English" }       a property named th / *_th / *Th (name_th, titleTh …)
//   lang === "th" ? "ไทย" : "English"  a language ternary (JSX branches count too)
//   const TH: X = {...}; const EN: X = {...}   a TH table with an EN twin in the same file
// By-design exceptions live in scripts/i18n-allowlist.json — each entry needs a reason.
//
// Usage: node scripts/check-i18n.mjs [--list]   (--list prints every finding, even allow-listed)

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
// Thai letters, vowels, tone marks and digits; not ฿ (U+0E3F), which shows in both languages.
const THAI = /[ก-ฺเ-๿]/;
const listAll = process.argv.includes("--list");

const allow = JSON.parse(readFileSync(join(root, "scripts", "i18n-allowlist.json"), "utf8"));
for (const a of allow.entries) {
  if (!a.file || !a.reason || a.reason.trim().length < 8) {
    console.error(`i18n-allowlist.json: every entry needs "file" and a real "reason": ${JSON.stringify(a)}`);
    process.exit(1);
  }
}
const used = new Set();
function allowed(file, text) {
  for (let i = 0; i < allow.entries.length; i++) {
    const a = allow.entries[i];
    const fileOk = a.file.endsWith("/") ? file.startsWith(a.file) : file === a.file;
    const m = a.match;
    const hit = !m || (m.startsWith("/") ? new RegExp(m.slice(1, m.lastIndexOf("/")), m.slice(m.lastIndexOf("/") + 1)).test(text) : text.includes(m));
    if (fileOk && hit) {
      used.add(i);
      return true;
    }
  }
  return false;
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name) && !name.endsWith(".d.ts")) out.push(p);
  }
  return out;
}

const WRAPPERS = new Set([
  ts.SyntaxKind.ParenthesizedExpression,
  ts.SyntaxKind.AsExpression,
  ts.SyntaxKind.SatisfiesExpression,
  ts.SyntaxKind.NonNullExpression,
  ts.SyntaxKind.TypeAssertionExpression,
]);
const THAI_SIDE = /(^|_)TH$|[a-z]Th$|^th[A-Z]|^thai[A-Z]|Thai$/;
const isThName = (n) => /^th$|_th$|[a-z]Th$/.test(n);
const textOf = (node, sf) => node.getText(sf);
const LANG_COND = /\blang\b|\bth\b|\ben\b|\blanguage\b|["'`]th["'`]|["'`]en["'`]|\bisTh\b|\bTH\b|\bEN\b/i;

function stringish(node) {
  return (
    node &&
    (ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateExpression(node) ||
      ts.isJsxElement(node) ||
      ts.isJsxFragment(node) ||
      ts.isParenthesizedExpression(node) ||
      ts.isBinaryExpression(node) ||
      ts.isCallExpression(node) ||
      ts.isIdentifier(node) ||
      ts.isPropertyAccessExpression(node) ||
      ts.isConditionalExpression(node) ||
      ts.isArrayLiteralExpression(node) ||
      ts.isObjectLiteralExpression(node) ||
      ts.isArrowFunction(node))
  );
}

/** Variable names in this file, to find TH/EN twin tables. */
function topNames(sf) {
  const names = new Set();
  sf.forEachChild(function visit(n) {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name)) names.add(n.name.text);
    n.forEachChild(visit);
  });
  return names;
}
function enTwin(name, names) {
  const cands = [
    name.replace(/^TH/, "EN"),
    name.replace(/^th/, "en"),
    name.replace(/TH$/, "EN"),
    name.replace(/Th$/, "En"),
    name.replace(/_TH/, "_EN"),
    name.replace(/Thai/, "English"),
  ];
  return cands.some((c) => c !== name && names.has(c));
}

function isPaired(node, sf, names) {
  // climb straight wrappers (parens, `as`, string concatenation, template spans)
  let cur = node;
  if (ts.isJsxText(cur)) cur = cur.parent;
  for (;;) {
    const p = cur.parent;
    if (!p) return false;
    if (WRAPPERS.has(p.kind)) { cur = p; continue; }
    if (ts.isBinaryExpression(p) && p.operatorToken.kind === ts.SyntaxKind.PlusToken) { cur = p; continue; }
    if (ts.isTemplateSpan(p)) { cur = p.parent; continue; }
    break;
  }
  // 5) inside a declaration that names itself the Thai side (SKILL_TH, gradeTh, thLabel): its
  //    English twin lives elsewhere and the call site picks one with a language check
  for (let q = cur.parent; q; q = q.parent)
    if ((ts.isVariableDeclaration(q) || ts.isFunctionDeclaration(q)) && q.name && ts.isIdentifier(q.name) && THAI_SIDE.test(q.name.text)) return true;
  // 6) inside the th half of { en: {…}, th: {…} }
  for (let q = cur.parent; q; q = q.parent)
    if (ts.isPropertyAssignment(q) && q.name.getText(sf) === "th" && ts.isObjectLiteralExpression(q.parent) &&
        q.parent.properties.some((s) => s.name && s.name.getText(sf) === "en")) return true;
  // 1) a property named th / name_th / titleTh
  let a = cur;
  let direct = true;
  let seenProp = false; // only the nearest property name counts ({ th: { detail: "…" } } is not a pair)
  for (let depth = 0; a && depth < 40; depth++) {
    const p = a.parent;
    if (!p) break;
    if (ts.isPropertyAssignment(p) && p.initializer === a && !seenProp) {
      seenProp = true;
      const nm = p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? p.name.text : "";
      if (isThName(nm)) return true;
      // { label: "ไทย", labelEn: "English" }
      if (nm && p.parent.properties.some((s) => s.name && [`${nm}En`, `${nm}_en`].includes(s.name.getText(sf)))) return true;
    }
    // 2) call: the Thai argument is followed by another argument — tx(lang, th, en), say(th, en)
    if (ts.isCallExpression(p) && direct) {
      const i = p.arguments.indexOf(a);
      if (i >= 0 && i + 1 < p.arguments.length && !THAI.test(textOf(p.arguments[i + 1], sf))) return true;
    }
    // 2b) a [th, en] tuple
    if (ts.isArrayLiteralExpression(p) && (depth === 0 || ts.isConditionalExpression(a)) && p.elements.length === 2 && p.elements[0] === a && !THAI.test(textOf(p.elements[1], sf))) return true;
    // 3) a language ternary, at any depth (the JSX branch of `lang === "th" ? <>…</> : <>…</>`)
    if (ts.isConditionalExpression(p) && (p.whenTrue === a || p.whenFalse === a)) {
      const other = p.whenTrue === a ? p.whenFalse : p.whenTrue;
      if (LANG_COND.test(textOf(p.condition, sf)) && stringish(other) && !THAI.test(textOf(other, sf))) return true;
    }
    // 4) a TH table with an EN twin: const TH: PrepText = { … }; const EN: PrepText = { … }
    if (ts.isVariableDeclaration(p) && ts.isIdentifier(p.name) && enTwin(p.name.text, names)) return true;
    // still a direct argument while passing through ternaries, template literals and parens
    if (!(ts.isConditionalExpression(p) || ts.isTemplateSpan(p) || ts.isTemplateExpression(p) || ts.isParenthesizedExpression(p))) direct = false;
    // stop at statement / function boundaries: pairing must be local
    if (ts.isSourceFile(p) || ts.isBlock(p)) break;
    a = p;
  }
  return false;
}

// --english <dir…>: report-only audit of English UI text with no Thai twin (JSX text, aria-label /
// title / placeholder / alt, alert/confirm). Proper names and code show up too; review by hand.
const enIdx = process.argv.indexOf("--english");
const enScope = enIdx >= 0 ? process.argv.slice(enIdx + 1) : null;
const EN_ATTR = /label|title|placeholder|^alt$|kicker|caption|heading|hint|message|empty/i;
const EN_CALLS = new Set(["alert", "confirm", "setErr", "setError", "setMsg", "setMessage", "toast", "fail"]);
function isPairedEn(node, sf) {
  let a = node;
  for (let depth = 0; a && depth < 40; depth++) {
    const p = a.parent;
    if (!p || ts.isSourceFile(p) || ts.isBlock(p)) return false;
    if (ts.isConditionalExpression(p) && (p.whenTrue === a || p.whenFalse === a) && LANG_COND.test(textOf(p.condition, sf))) return true;
    if (ts.isCallExpression(p)) {
      const i = p.arguments.indexOf(a);
      if (i > 0 && THAI.test(textOf(p.arguments[i - 1], sf))) return true;
    }
    if (ts.isPropertyAssignment(p) && p.initializer === a) {
      const nm = p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? p.name.text : "";
      if (/^(en|english)$|_en$|[a-z]En$/.test(nm)) return true;
    }
    if (ts.isArrayLiteralExpression(p) && p.elements.length === 2 && p.elements[1] === a && THAI.test(textOf(p.elements[0], sf))) return true;
    a = p;
  }
  return false;
}
function englishCandidate(n) {
  if (ts.isJsxText(n)) return n.text;
  const lit = ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n);
  if (!lit && !ts.isTemplateExpression(n)) return null;
  const text = lit ? n.text : n.head.text + n.templateSpans.map((s) => " … " + s.literal.text).join("");
  const p = n.parent;
  // {"text"} / {`text ${x}`} as a JSX child, or a branch of a ternary that is one
  if (ts.isJsxExpression(p) && !ts.isJsxAttribute(p.parent)) return text;
  if (ts.isConditionalExpression(p) && p.condition !== n && ts.isJsxExpression(p.parent) && !ts.isJsxAttribute(p.parent.parent)) return text;
  if (!lit) return null;
  if (ts.isJsxAttribute(p) && EN_ATTR.test(p.name.getText())) return n.text;
  if (ts.isJsxExpression(p) && ts.isJsxAttribute(p.parent) && EN_ATTR.test(p.parent.name.getText())) return n.text;
  if (ts.isCallExpression(p) && EN_CALLS.has(p.expression.getText().replace(/^window\./, ""))) return n.text;
  return null;
}
const enFindings = [];

const findings = [];
for (const abs of walk(join(root, "src"))) {
  const file = relative(root, abs).split(sep).join("/");
  const src = readFileSync(abs, "utf8");
  const inEnScope = enScope && enScope.some((d) => file.startsWith(d));
  if (!THAI.test(src) && !inEnScope) continue;
  const sf = ts.createSourceFile(abs, src, ts.ScriptTarget.Latest, true, abs.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const names = topNames(sf);
  const visit = (n) => {
    if (inEnScope) {
      const en = englishCandidate(n);
      if (en && /[A-Za-z]{3,}/.test(en) && !THAI.test(en) && !isPairedEn(n, sf)) {
        const { line } = sf.getLineAndCharacterOfPosition(n.getStart(sf));
        enFindings.push(`${file}:${line + 1}  ${en.trim().replace(/\s+/g, " ").slice(0, 90)}`);
      }
    }
    let text = null;
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isJsxText(n)) text = n.text;
    else if (ts.isTemplateExpression(n)) text = n.head.text + n.templateSpans.map((s) => s.literal.text).join(" … ");
    if (text !== null && THAI.test(text)) {
      if (!isPaired(n, sf, names)) {
        const { line } = sf.getLineAndCharacterOfPosition(n.getStart(sf));
        const isAllowed = allowed(file, text);
        findings.push({ file, line: line + 1, text: text.trim().replace(/\s+/g, " ").slice(0, 90), isAllowed });
      }
      if (!ts.isTemplateExpression(n)) return;
    }
    n.forEachChild(visit);
  };
  visit(sf);
}

if (enScope) {
  for (const f of enFindings) console.log(f);
  console.log(`\n${enFindings.length} English-only candidate(s) — report only.`);
  process.exit(0);
}

const bad = findings.filter((f) => !f.isAllowed);
for (const f of listAll ? findings : bad) console.log(`${f.isAllowed ? "  (allowed) " : ""}${f.file}:${f.line}  ${f.text}`);
allow.entries.forEach((a, i) => {
  if (!used.has(i)) console.log(`note: unused allow-list entry: ${a.file}${a.match ? ` «${a.match}»` : ""}`);
});
if (bad.length) {
  console.log(`\n✗ ${bad.length} Thai string(s) without an English pair. Wrap them as tx(lang, "ไทย", "English"),`);
  console.log(`  a { th, en } object or a language ternary — or, if the text is Thai by design, add an entry`);
  console.log(`  with a reason to scripts/i18n-allowlist.json.`);
  process.exit(1);
}
console.log(`✓ i18n: every Thai string is paired with English (${findings.length} allow-listed by design)`);
