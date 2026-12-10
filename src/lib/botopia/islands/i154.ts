// Island 154 "Folder Fjord" (Y3, island 3 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: File systems: directories as trees, paths, inodes, permissions, and reading shell commands
// Strands: SYS, SEC, PRG. Theme: harbor. Full brief: docs/botopia-islands.json ("154").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 154.
//   1. Tutorial (NEW_KIND:predict, predict-output): Text view: a 6-line shell script (cd, mkdir, ls, cp) with a py2 reference. Predict the final tree listing.
//   2. Practice (py2, write-program): Resolve 8 paths with . and .. against a directory tree dict; print the absolute path or 'NOT FOUND'.
//   3. Twist (py2, write-program): Parse octal modes like '754' digit by digit (no int(s, 8)); print can-read, can-write and can-run for owner, group and others.
//   4. Debug (py2, fix-bug): The resolver lets '../../secret' climb above the root and counts hard links wrongly. Fix both.
//   5. Boss (py2, mini-project): Implement mkdir, touch, ln, rm and ls on an inode table; run a command list from vars and print the final tree; Nano sails to the folder holding the treasure file.
import type { LevelDef } from "../levels.ts";

export const ISLAND_154: LevelDef[] = [];
