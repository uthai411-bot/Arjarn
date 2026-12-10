// Island 91 "Guardian Gardens" (G9, island 8 of 12: Python World 3: Structure, Search and Safety).
// Topic: Never trust input: validation, allow-lists, login lockout and firewall rules
// Strands: SEC, DBG, PRG. Theme: farm. Full brief: docs/botopia-islands.json ("91").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 91.
//   1. Tutorial (py2, faded-copy): Form entries: age must be 5-120 and names only letters from an alphabet string. The worked first check is given; add the second and print 'VALID' or 'INVALID: reason'.
//   2. Practice (py2, write-program): Users in a dict, a list of login attempts: after 3 failures print 'LOCKED' for every further attempt by that user.
//   3. Twist (py2, write-program): allow(port, ip) blocks ports in a blocked list and IPs in a ban set. Print ALLOW/BLOCK for a packet list.
//   4. Debug (py2, fix-bug): allow(port) uses port != 23 or port != 445, so blocked ports get through. Fix it with and (or not in).
//   5. Boss (py2, mini-project): A garden robot runs commands built from player text ('water ' + name). Hidden attack maps add ';mine' and other tricks. Validate so attacks print BLOCKED and normal maps run.
import type { LevelDef } from "../levels.ts";

export const ISLAND_91: LevelDef[] = [];
