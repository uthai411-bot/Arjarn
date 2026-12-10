// Island 157 "Handshake Haven" (Y3, island 6 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Reliable transport: handshakes, sequence numbers, stop-and-wait, Go-Back-N, flow control and AIMD congestion control
// Strands: NET, ALG, SYS. Theme: harbor. Full brief: docs/botopia-islands.json ("157").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 157.
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: SYN, SYN-ACK, ACK with sequence numbers. Fill each message's seq and ack.
//   2. Practice (py2, write-program): Send 6 packets with a loss list; print each send, timeout and resend.
//   3. Twist (py2, write-program): Window 4; a lost packet causes a resend of the window; print the sender log and total sends.
//   4. Debug (py2, fix-bug): The receiver acks the packet it got instead of the next expected one, and the timer is not restarted. Fix both.
//   5. Boss (py2, mini-project): Simulate 20 rounds of additive increase and halving on loss; print the window sizes as a text chart; Nano moves as many steps as the final window.
import type { LevelDef } from "../levels.ts";

export const ISLAND_157: LevelDef[] = [];
