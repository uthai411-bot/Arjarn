// Grade 5 islands, in play order. Value imports use explicit .ts extensions so the
// Node verifiers (scripts/verify-*.mjs) can load this file directly.
import type { Island } from "../world";
import { NESTED_ISLAND } from "./g5/nestedIsland.ts";
import { UNTIL_ISLAND } from "./g5/untilIsland.ts";
import { INPUT_ISLAND } from "./g5/inputIsland.ts";
import { LOGIC_ISLAND } from "./g5/logicIsland.ts";
import { SEARCH_ISLAND, SORT_ISLAND } from "./g5/shelfIslands.ts";
import { BYTES_ISLAND } from "./g5/bytesIsland.ts";
import { INTERNET_ISLAND } from "./g5/internetIsland.ts";

export const G5_ISLANDS: Island[] = [
  NESTED_ISLAND,
  UNTIL_ISLAND,
  INPUT_ISLAND,
  LOGIC_ISLAND,
  SEARCH_ISLAND,
  SORT_ISLAND,
  BYTES_ISLAND,
  INTERNET_ISLAND,
];
