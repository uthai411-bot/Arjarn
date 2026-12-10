// Island 163 "Salted Shore" (Y3, island 12 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Applied cryptography: hashing attacks, key stretching, message authentication, digital signatures, Diffie-Hellman and man-in-the-middle
// Strands: SEC, MTH, NET. Theme: harbor. Full brief: docs/botopia-islands.json ("163").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 163.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a list of unsalted toy hashes and a table of common passwords. Predict which accounts are cracked.
//   2. Practice (py2, write-program): Hash 1000 times with a salt; print the stored value and the guesses-per-second cost increase.
//   3. Twist (py2, write-program): Compute toy_hash(key + toy_hash(key + message)) and verify 4 messages; tampered ones print INVALID.
//   4. Debug (py2, fix-bug): A Vigenère decoder (ciphertext as a letter list, cap raised) reuses the key wrongly, and signature verification compares with the message instead of its hash. Fix both.
//   5. Boss (py2, mini-project): Run Diffie-Hellman with own modpow (modulus below 9 x 10^7), show a man-in-the-middle swapping keys, then add signed keys so the attack prints DETECTED; Nano crosses only on a verified key.
import type { LevelDef } from "../levels.ts";

export const ISLAND_163: LevelDef[] = [];
