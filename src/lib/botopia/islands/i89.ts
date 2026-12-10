// Island 89 "Lookup Library" (G9, island 6 of 12: Python World 3: Structure, Search and Safety).
// Topic: Fast lookup by key: dicts (key to value) and sets (is it in?)
// Strands: PRG, NET, DAT. Theme: hall. Full brief: docs/botopia-islands.json ("89").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 89.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: dns = {'botopia.th': '10.0.0.7'}; print(dns.get('cat.th', 'unknown')); seen = set(['a','b','a']); print(len(seen)). Predict.
//   2. Practice (py2, write-program): A catalogue dict plus a list of requested codes: print each title or 'NOT FOUND'; 2 maps.
//   3. Twist (py2, write-program): A visitor log has repeats: print the number of unique visitors and which requested books were never borrowed (set difference by loop and in).
//   4. Debug (py2, fix-bug): The lookup prints 'unknown' for 'Botopia.TH'. Fix it with .lower() before .get(); loop over keys() (no .items()).
//   5. Boss (py2, mini-project): One dict maps names to IPs, another maps IPs to router paths (lists). Print 'host -> ip via r1 > r2' or an error line; hidden maps include an unknown host and an IP with no route.
import type { LevelDef } from "../levels.ts";

export const ISLAND_89: LevelDef[] = [];
