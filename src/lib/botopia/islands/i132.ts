// Island 132 "Modulo Moorings" (Y1, island 8 of 13: University Year 1: Foundations of Computer Science).
// Topic: Number theory: divisibility, gcd by Euclid, modular arithmetic, inverses, fast power and a toy RSA
// Strands: MTH, SEC, ALG. Theme: harbor. Full brief: docs/botopia-islands.json ("132").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 132.
//   1. Tutorial (py2, faded-copy): Worked gcd(a, b) by repeated remainders; add a step counter and print gcd and steps for 3 pairs.
//   2. Practice (py2, write-program): Extended Euclid returns (g, x, y); print the inverse of a mod m or 'NONE' for 4 pairs.
//   3. Twist (py2, write-program): Write modpow(b, e, m) with halving e; compare its multiplications with the naive loop for e = 1000 (3-argument pow is not available).
//   4. Debug (py2, fix-bug): A toy RSA uses ** then % (number too big) and picks e not coprime with phi. Fix both; modulus stays below 9 x 10^7.
//   5. Boss (py2, mini-project): Generate keys from given primes, encrypt a 3-number message, decrypt it, and sign a short command list that Nano only follows if the signature checks.
import type { LevelDef } from "../levels.ts";

export const ISLAND_132: LevelDef[] = [];
