// Island 156 "Subnet Sound" (Y3, island 5 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Networks: IP addresses and subnets, longest-prefix match, and distance-vector routing with count-to-infinity
// Strands: NET, ALG. Theme: harbor. Full brief: docs/botopia-islands.json ("156").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 156.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: '10.1.2.3' to a number and checks against '10.1.0.0/16' and '10.2.0.0/16'. Predict.
//   2. Practice (py2, write-program): Forward 10 packets with a routing table; ties broken by the longest prefix; print the next hop.
//   3. Twist (py2, write-program): Run synchronous rounds of distance-vector updates on 5 routers; print the tables after convergence.
//   4. Debug (py2, fix-bug): A link breaks and two routers keep raising their cost. Add split horizon and fix a table update that ignores the link cost.
//   5. Boss (py2, mini-project): Route packets across the sound after a link failure; print each packet's path and Nano sails the delivered route.
import type { LevelDef } from "../levels.ts";

export const ISLAND_156: LevelDef[] = [];
