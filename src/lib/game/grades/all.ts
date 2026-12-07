// All islands of Grades 5–12 keyed by grade id, loadable from Node (scripts/verify-*.mjs).
// Grade 4 lives in ../world.ts.
import type { Island } from "../world";
import { G5_ISLANDS } from "./g5.ts";
import { G6_ISLANDS } from "./g6.ts";
import { G7_ISLANDS } from "./g7.ts";
import { G8_ISLANDS } from "./g8.ts";
import { G9_ISLANDS } from "./g9.ts";
import { G10_ISLANDS } from "./g10.ts";
import { G11_ISLANDS } from "./g11.ts";
import { G12_ISLANDS } from "./g12.ts";

export const GRADE_ISLANDS: Record<string, Island[]> = {
  g5: G5_ISLANDS,
  g6: G6_ISLANDS,
  g7: G7_ISLANDS,
  g8: G8_ISLANDS,
  g9: G9_ISLANDS,
  g10: G10_ISLANDS,
  g11: G11_ISLANDS,
  g12: G12_ISLANDS,
};
