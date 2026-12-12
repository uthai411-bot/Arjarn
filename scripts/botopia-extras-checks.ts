// Checks for the engine extras (counter, parRequired, mustFail on blocks, oracle, open checker) and
// the Test Lab kind. Pure functions that return problems as text, so scripts/verify-botopia.mjs can
// run them on real levels AND on broken copies of the sample levels (to prove each check bites).

import type { CodeLevelDef, Pal, TestLabLevelDef } from "../src/lib/botopia/levels.ts";
import { countBlocks, parsePython, type Program } from "../src/lib/botopia/program.ts";
import { PY2_NAMES, parsePy2 } from "../src/lib/botopia/py2.ts";
import { BLOCK_FEATURES, PY2_FEATURES, blockFeatures, blocksWin, extraRules, py2Features } from "../src/lib/botopia/rules.ts";
import { levelPy2 } from "../src/lib/botopia/rules-py2.ts";
import { noChanges, runAll } from "../src/lib/botopia/sim.ts";
import { breaksClaim, callFn, domainSample, gives, litRepr, parseLit, parseSignature, readCase, runLab, sameOutcome, type Lit, type Outcome } from "../src/lib/botopia/testlab.ts";


/** Problems with a code level's extras (empty when it has none). */
export function checkCodeExtras(lv: CodeLevelDef): string[] {
  const out: string[] = [];
  const maps = [lv, ...(lv.tests ?? [])];
  const ch = noChanges();
  // build-spot levels are judged with the bridge built, like the solution
  lv.objects.forEach((r, z) => [...r].forEach((c, x) => c === "B" && ch.placed.add(`${x},${z}`)));
  const parse = (src: string, what: string): Program | null => {
    try {
      return parsePython(src);
    } catch (e) {
      out.push(`${what} does not parse: ${(e as Error).message}`);
      return null;
    }
  };
  const parse2 = (src: string, what: string) => {
    try {
      return parsePy2(src);
    } catch (e) {
      out.push(`${what} does not parse: ${(e as Error).message}`);
      return null;
    }
  };

  // counter
  const counting = lv.palette.includes("count");
  const goals = maps.map((m) => m.counterGoal ?? lv.counterGoal);
  if (counting && lv.py2) out.push('the counter block is for block levels; World 2 programs count with a variable');
  if (counting && lv.counterGoal === undefined) out.push('offers the counter ("count") but has no counterGoal');
  if (!counting && maps.some((m) => m.counterGoal !== undefined)) out.push('has a counterGoal but the palette has no "count" block');
  if (counting && goals.some((g) => g !== undefined && !(Number.isInteger(g) && g >= 1))) out.push("counterGoal must be a whole number from 1 up");

  // mustFail on block levels (World 2+ levels are checked in checkPy2)
  if (!lv.py2)
    (lv.mustFail ?? []).forEach((src, i) => {
      const p = parse(src, `mustFail ${i + 1}`);
      if (p && blocksWin(lv, p, ch)) out.push(`mustFail program ${i + 1} wins, so the lesson isn't needed`);
    });

  // parRequired: some longer program must reach the flag and be stopped only by the backpack
  if (lv.parRequired) {
    const stopped = (lv.mustFail ?? []).some((src) => {
      try {
        if (lv.py2) {
          const p = parsePy2(src);
          return p.lines > lv.par && levelPy2(lv, p).every((r) => r.win);
        }
        const p = parsePython(src);
        return countBlocks(p) > lv.par && runAll(lv, p, ch).every((r) => r.win);
      } catch {
        return false; // reported above
      }
    });
    if (!stopped) out.push("parRequired needs a mustFail program that reaches the flag but is longer than par (so the backpack rule is what stops it)");
  }

  // open checker
  if (lv.check) {
    const names = lv.py2 ? PY2_FEATURES : BLOCK_FEATURES;
    if (!lv.check.uses.length) out.push("check.uses is empty: list the features the showcase needs");
    for (const f of lv.check.uses) {
      if (!(f in names)) out.push(`check.uses has unknown feature "${f}" (known: ${Object.keys(names).join(", ")})`);
      else if (!lv.py2 && !lv.palette.includes(f as Pal)) out.push(`check.uses needs "${f}" but the palette doesn't offer it`);
    }
    if (maps.some((m) => m.out?.length)) out.push("an open-check level doesn't compare printed lines: remove out");
    if (lv.py2) {
      const p = parse2(lv.solution, "solution");
      const why = p && extraRules(lv, p.lines, py2Features(p));
      if (why) out.push(`the solution doesn't pass the open check: ${why}`);
    } else {
      const p = parse(lv.solution, "solution");
      const why = p && extraRules(lv, countBlocks(p), blockFeatures(p));
      if (why) out.push(`the solution doesn't pass the open check: ${why}`);
    }
  }

  // oracle: a provided expensive function; the slow way must run out of time
  const oracles = maps.map((m) => m.oracle).filter((o) => o !== undefined);
  if (oracles.length) {
    if (!lv.py2) out.push("an oracle needs a py2 level");
    if (!lv.oracle) out.push("a test map has an oracle but the level has none");
    const o = lv.oracle;
    if (o) {
      if (!/^[a-z_][a-z0-9_]*$/.test(o.name) || PY2_NAMES.includes(o.name)) out.push(`oracle name "${o.name}" must be a new lowercase name, not a Python or Nano name`);
      for (const x of oracles) {
        if (x.name !== o.name) out.push(`every map's oracle must be called ${o.name}`);
        if (!x.data.length) out.push("oracle data is empty");
        if (!(Number.isInteger(x.cost) && x.cost >= 1)) out.push("oracle cost must be a whole number of ticks from 1 up");
      }
      if (!new RegExp(`\\b${o.name}\\s*\\(`).test(lv.solution)) out.push(`the solution never calls ${o.name}( )`);
      const slow = (lv.mustFail ?? []).some((src) => {
        const p = parse2(src, "mustFail");
        return !!p && levelPy2(lv, p).some((r) => r.reason === "loop");
      });
      if (!slow) out.push(`oracle levels need a mustFail program (the slow way) that runs out of time calling ${o.name}( )`);
    }
  }
  return out;
}

// ---------------------------------------------------------------- Test Lab

/** The fewest inputs whose caught-mutant sets together cover every mutant (exact, over bitmasks). */
function fewestCovering(masks: number[], mutants: number): number | null {
  const full = (1 << mutants) - 1;
  const uniq = [...new Set(masks)].filter(Boolean);
  const dist = new Map<number, number>([[0, 0]]);
  let frontier = [0];
  while (frontier.length) {
    const next: number[] = [];
    for (const s of frontier)
      for (const m of uniq) {
        const t = s | m;
        if (dist.has(t)) continue;
        dist.set(t, dist.get(s)! + 1);
        if (t === full) return dist.get(t)!;
        next.push(t);
      }
    frontier = next;
  }
  return full === 0 ? 0 : null;
}

const show = (o: Outcome) => ("out" in o ? o.out : `a crash (${o.crash})`);

/** Problems with a Test Lab level, and a one-line summary when it is fine. */
export function checkTestLab(lv: TestLabLevelDef): { problems: string[]; info: string } {
  const out: string[] = [];
  const sig = parseSignature(lv.signature);
  if (!sig) return { problems: [`signature "${lv.signature}" can't be read: write it like is_leap(year) -> bool`], info: "" };
  const call = (args: Lit[]) => `${sig.name}(${args.map(litRepr).join(", ")})`;
  if (sig.params.length !== lv.domain.args.length) out.push(`the signature has ${sig.params.length} inputs but domain.args has ${lv.domain.args.length}`);
  if (!lv.domain.text.trim() || !lv.spec.trim()) out.push("spec and domain.text must say in words what the function does and takes");
  for (const a of lv.domain.args) {
    if (a.min !== undefined && a.max !== undefined && a.min > a.max) out.push("a domain input has min > max");
    if ((a.minLen ?? 0) > (a.maxLen ?? 8)) out.push("a domain input has minLen > maxLen");
    for (const e of a.edges ?? []) if ((a.min !== undefined && e < a.min) || (a.max !== undefined && e > a.max)) out.push(`edge ${e} is outside the domain`);
  }
  if (lv.maxCases < 1 || lv.maxCases > 10) out.push("maxCases must be from 1 to 10 (the table must fit on an iPad)");
  if (lv.parCases < 1 || lv.parCases > lv.maxCases) out.push("parCases must be from 1 to maxCases");
  if (lv.solution.length !== lv.parCases) out.push(`parCases is ${lv.parCases} but the solution has ${lv.solution.length} tests`);
  if ((lv.starter?.length ?? 0) > lv.maxCases) out.push("the starter has more tests than maxCases");
  [...lv.solution, ...(lv.starter ?? [])].forEach((c, i) => {
    if (c.args.length !== lv.domain.args.length) out.push(`${i < lv.solution.length ? `solution test ${i + 1}` : `starter test ${i + 1 - lv.solution.length}`} has ${c.args.length} inputs, not ${lv.domain.args.length}`);
  });
  const defines = (code: string, name: string, n: number, what: string) => {
    try {
      const p = parsePy2(code);
      if (p.fns[name]?.params.list.length !== n) out.push(`${what} must define ${name}( ) with ${n} input${n === 1 ? "" : "s"}`);
      else return true;
    } catch (e) {
      out.push(`${what} does not parse: ${(e as Error).message}`);
    }
    return false;
  };
  if (!defines(lv.reference, sig.name, sig.params.length, "reference") || out.length) return { problems: out, info: "" };
  const rows = lv.solution.map((c) => readCase(lv, sig, c));
  rows.forEach((r, i) => r.error && out.push(`solution test ${i + 1}: ${r.error}`));
  if (out.length) return { problems: out, info: "" };
  const inputs = [...domainSample(lv), ...rows.map((r) => r.args!)];
  const real = inputs.map((args) => callFn(lv.reference, sig, args));

  if (lv.mode === "break") {
    if (!lv.claim?.trim()) out.push("break mode needs a claim in words");
    if (lv.mutants?.length) out.push("break mode has no mutants (the child breaks the reference itself)");
    if (lv.solution.some((c) => c.want !== undefined)) out.push("break mode tests have no expected answer");
    if (lv.parCases !== 1) out.push("break mode: one counterexample is always enough, so parCases must be 1");
    if (!defines(lv.violates ?? "", "violates", sig.params.length + 1, "violates")) return { problems: out, info: "" };
    const verdicts = inputs.map((args, i) => breaksClaim(lv, sig, args, real[i]));
    const bad = verdicts.findIndex((v) => v === null);
    if (bad >= 0) out.push(`violates( ) crashes or doesn't give True / False for ${call(inputs[bad])}`);
    const sampled = verdicts.length - rows.length;
    const holds = verdicts.slice(0, sampled).filter((v) => v === false).length;
    if (!holds) out.push("every sampled input breaks the claim, so any test would win");
    const win = rows.findIndex((_, i) => verdicts[sampled + i] === true);
    if (win < 0) out.push("no solution test breaks the claim");
    return { problems: out, info: win < 0 ? "" : `${call(rows[win].args!)} breaks the claim; it holds on ${holds}/${sampled} sampled inputs` };
  }

  // kill mode
  const mutants = lv.mutants ?? [];
  if (mutants.length < 3 || mutants.length > 8) out.push(`kill mode needs 3 to 8 mutants, not ${mutants.length}`);
  mutants.forEach((m, i) => {
    defines(m.code, sig.name, sig.params.length, `mutant ${i + 1}`);
    if (m.code.trim() === lv.reference.trim()) out.push(`mutant ${i + 1} is the reference itself`);
    if (!m.hint.trim()) out.push(`mutant ${i + 1} needs a hint`);
  });
  if (out.length) return { problems: out, info: "" };
  const crash = real.findIndex((o) => "crash" in o);
  if (crash >= 0) out.push(`the reference crashes on ${call(inputs[crash])}: ${show(real[crash])}`);
  // the child types every expected answer, so each answer must be a literal they can type
  // (py2 shows a text with ' inside as 'it's': the child can still type "it's")
  const untypeable = real.findIndex((o) => "out" in o && !o.out.startsWith("'") && "error" in parseLit(o.out));
  if (untypeable >= 0) out.push(`the reference gives ${show(real[untypeable])} for ${call(inputs[untypeable])}, which a child can't type as an answer`);
  rows.forEach((r, i) => {
    const o = real[inputs.length - rows.length + i];
    if (!gives(o, r.want!)) out.push(`solution test ${i + 1} expects ${litRepr(r.want!)} but the reference gives ${show(o)} for ${call(r.args!)}`);
  });
  // which inputs catch which mutants
  const outs = mutants.map((m) => inputs.map((args) => callFn(m.code, sig, args)));
  const masks = inputs.map((_, k) => mutants.reduce((mask, _m, i) => (sameOutcome(outs[i][k], real[k]) ? mask : mask | (1 << i)), 0));
  const lab = runLab(lv, lv.solution);
  lab.caughtBy.forEach((by, i) => {
    if (by >= 0) return;
    const k = masks.findIndex((mask) => mask & (1 << i));
    out.push(
      k < 0
        ? `mutant ${i + 1} gives the same answers as the reference on every sampled input: an equivalent mutant can never be caught`
        : `the solution doesn't catch mutant ${i + 1} (it differs on ${call(inputs[k])}: ${show(outs[i][k])} instead of ${show(real[k])})`,
    );
  });
  for (let i = 0; i < mutants.length; i++)
    for (let j = i + 1; j < mutants.length; j++)
      if (inputs.every((_, k) => sameOutcome(outs[i][k], outs[j][k]))) out.push(`mutants ${i + 1} and ${j + 1} give the same answers everywhere sampled: make them different bugs`);
  const fewest = fewestCovering(masks, mutants.length);
  if (fewest !== null && fewest < lv.parCases) out.push(`only ${fewest} tests are needed to catch every mutant, so parCases should be ${fewest}`);
  if (lv.starter && runLab(lv, lv.starter).win) out.push("the starter tests already win");
  return { problems: out, info: `${mutants.length} mutants caught by ${lv.parCases} tests (fewest possible ${fewest}, max ${lv.maxCases})` };
}
