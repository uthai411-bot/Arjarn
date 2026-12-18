// node --experimental-strip-types scripts/verify-motivation.mjs
import { touchChain, openChest, chestReady, chainDays, miniBits } from "../src/lib/botopia/motivation.ts";

let bad = 0;
const ok = (c, m) => {
  if (!c) {
    bad++;
    console.error("FAIL", m);
  }
};
const mk = (hooks) => ({ bits: 0, owned: [], ...(hooks ? { motivation: { hooks: true, breakMin: 20 } } : {}) });

// hooks off: nothing happens
const off = mk(false);
const o = [];
ok(!touchChain(off, o, "2026-12-01") && !off.chain, "off: no chain");
ok(!chestReady(off, "2026-12-01") && !openChest(off, o, "2026-12-01") && off.bits === 0 && !off.chest, "off: no chest");
ok(chainDays(off, "2026-12-01") === 0 && miniBits(off, 10) === 10 && o.length === 0, "off: nothing");

// chain
const s = mk(true);
const out = [];
ok(touchChain(s, out, "2026-12-01") && s.chain.days === 1, "day 1");
ok(!touchChain(s, out, "2026-12-01") && s.chain.days === 1, "same day twice counts once");
touchChain(s, out, "2026-12-02");
ok(s.bits === 0, "no bonus before day 3");
touchChain(s, out, "2026-12-03");
ok(s.chain.days === 3 && s.bits === 15, "day 3 bonus");
for (const d of ["04", "05", "06", "07"]) touchChain(s, out, `2026-12-${d}`);
ok(s.chain.days === 7 && s.bits === 55, "day 7 bonus");
ok(chainDays(s, "2026-12-08") === 7 && chainDays(s, "2026-12-09") === 0, "chain shows until a day is missed");
touchChain(s, out, "2026-12-10");
ok(s.chain.days === 1 && s.chain.best === 7, "missed day restarts at 1, best kept");
touchChain(s, out, "2026-12-11"); // month and year edges
ok(s.chain.days === 2, "continues");
const e = mk(true);
touchChain(e, [], "2026-12-31");
touchChain(e, [], "2027-01-01");
ok(e.chain.days === 2, "year edge");

// chest
const c = mk(true);
const r = [];
ok(chestReady(c, "2026-12-05") && openChest(c, r, "2026-12-05"), "chest opens");
ok(c.bits >= 10 && c.bits <= 25, "chest bits range");
const after = c.bits;
ok(!chestReady(c, "2026-12-05") && !openChest(c, r, "2026-12-05") && c.bits === after, "chest once per day");
ok(chestReady(c, "2026-12-06"), "chest again next day");
const a = mk(true), b = mk(true);
openChest(a, [], "2026-12-09");
openChest(b, [], "2026-12-09");
ok(a.bits === b.bits && a.owned.join() === b.owned.join(), "deterministic by date");
let stickers = 0;
for (let d = 1; d <= 28; d++) {
  const x = mk(true);
  openChest(x, [], `2026-11-${String(d).padStart(2, "0")}`);
  stickers += x.owned.length;
}
ok(stickers > 0 && stickers < 28, "stickers appear sometimes");
ok(miniBits(mk(true), 10) === 15, "mini rewards bigger when on");

if (bad) process.exit(1);
console.log("motivation: ok");
