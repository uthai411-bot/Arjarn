// Botopia — the oracle trick for py2 levels: a provided function such as guess(x) ("higher" / "lower" /
// "yes") or is_bad(commit) that is expensive to call, so a linear scan honestly runs out of time while
// binary search or bisect wins. Pure code with ".ts" imports (the verifier imports it with Node).

import type { Oracle } from "./levels.ts";
import type { Py2Extra } from "./py2.ts";

/** The extra built-in a level's oracle gives the program: name(i) returns data[i]. */
export function oracleExtras(o: Oracle | undefined): Record<string, Py2Extra> {
  if (!o) return {};
  const last = o.data.length - 1;
  return {
    [o.name]: {
      cost: o.cost,
      fn: (args) => {
        const i = args[0];
        if (args.length !== 1 || typeof i !== "number" || !Number.isInteger(i) || i < 0 || i > last)
          throw new Error(`${o.name}( ) needs one whole number from 0 to ${last}.`);
        return o.data[i];
      },
    },
  };
}
