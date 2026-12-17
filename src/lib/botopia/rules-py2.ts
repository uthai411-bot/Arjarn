// Botopia — win rules that run World 2+ Python (the interpreter in py2.ts is big, so only Python
// levels load this file). The rest of the rules: rules.ts.

import type { CodeLevelDef } from "./levels.ts";
import { runPy2All, type Py2Program, type Py2Result } from "./py2.ts";
import { extraRules, py2Features } from "./rules.ts";
import type { Lang } from "./world.ts";

/**
 * World 2+ results for a level. With an open checker, finishing on the flag is enough (printing is
 * free). With an oracle, running out of ticks is explained as running out of time.
 */
export function levelPy2(lv: CodeLevelDef, prog: Py2Program, lang: Lang = "en"): Py2Result[] {
  const th = lang === "th";
  const o = lv.oracle;
  return runPy2All(lv, prog).map((r) => {
    if (lv.check && r.reason === "output") return { ...r, win: true, reason: undefined, message: th ? "เธอทำได้แล้ว! นาโนไปถึงธงแล้ว!" : "You did it! Nano finished on the flag!" };
    if (o && r.reason === "loop")
      return {
        ...r,
        message: th
          ? `นาโนหมดเวลาแล้ว! ${o.name}( ) แต่ละครั้งใช้เวลา ${o.cost} ก้าว การค้นหาที่ช้า (หรือลูปที่ไม่จบ) จึงทำไม่เสร็จ ลองถามให้น้อยครั้งลงดูนะ`
          : `Nano ran out of time! Each ${o.name}( ) costs ${o.cost} steps of time, so a slow search (or a loop that never ends) can't finish. Can you ask fewer times?`,
      };
    return r;
  });
}

/** Does a World 2+ program win the whole level? */
export function py2Wins(lv: CodeLevelDef, prog: Py2Program): boolean {
  return levelPy2(lv, prog).every((r) => r.win) && extraRules(lv, prog.lines, py2Features(prog)) === null;
}
