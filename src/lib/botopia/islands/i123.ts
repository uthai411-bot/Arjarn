// Island 123 "Sentinel Shoals" (G12, island 10 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: Secure coding: injection and allow-list validation
// Strands: SEC, DBG, IMP. Theme: maze. Full brief: docs/botopia-islands.json ("123").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 123.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a toy query runner builds "name = '" + user + "'"; predict how many rows "x' OR '1'='1" returns, then the count with the provided safe run(query, params).
//   2. Practice (py2, write-program): is_safe_name and is_safe_path: block '../', absolute paths, length over 20 and characters outside a-z0-9_. Print ALLOW or BLOCK for 10 inputs.
//   3. Twist (NEW_KIND:testlab, test-cases): Testlab break mode: a login check uses user.startswith('admin'). Find an input that wrongly gets admin rights.
//   4. Debug (py2, fix-bug): A handler checks the role on 'view' but not 'delete', and the lockout uses > 3 so it allows 4 tries. Hidden attack maps must be blocked.
//   5. Boss (py2, mini-project): Harden a request handler with validation, a parameterised query, salted-hash login and a role check. Hidden attack maps print BLOCKED; on the legit map Nano passes the gate.
import type { LevelDef } from "../levels.ts";

export const ISLAND_123: LevelDef[] = [];
