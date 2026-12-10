// Island 82 "Packet Plaza" (G8, island 8 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: Tuples: packets as (number, text) pairs that are split, reordered and reassembled
// Strands: NET, PRG, DAT. Theme: city. Full brief: docs/botopia-islands.json ("82").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 82.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: p = (2, 'LLO'); seq, text = p; print(text, seq); and a loop over [(1,'HE'),(2,'LLO')]. Predict.
//   2. Practice (py2, write-program): Split msg into 4-character packets as (seq, text) tuples with range(0, len(msg), 4); print them, then size 5 on map 2.
//   3. Twist (py2, write-program): Packets arrive shuffled as tuples; sorted() and ''.join() rebuild the message, which is a route Nano then drives.
//   4. Debug (py2, fix-bug): The checker loops range(1, total) and misses the last number, and prints 'COMPLETE' inside the loop. Fix it to print 'RESEND n' for each gap or 'COMPLETE'.
//   5. Boss (py2, mini-project): Several messages' packets arrive mixed as (msg_id, seq, text). Rebuild each message in order, list resends, and print a delivery report.
import type { LevelDef } from "../levels.ts";

export const ISLAND_82: LevelDef[] = [];
