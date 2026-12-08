// Grade 12 (ม.6) islands, in play order. Value imports use explicit .ts extensions so the
// Node verifiers (scripts/verify-*.mjs) can load this file directly.
// Aligned to A-level Computer Science (AQA 7517 / OCR H446): data structures (trees, graphs,
// hash tables), algorithms (traversals, BFS/DFS, Dijkstra, Bellman–Ford), theory of
// computation (FSMs, regular expressions, Turing machines), assembly language (LMC) and
// data representation (two's complement, fixed/floating point, Boolean algebra, RSA).
import type { Island } from "../world";
import { TREE_TERRACE } from "./g12/treeTerrace.ts";
import { GRAPH_GORGE } from "./g12/graphGorge.ts";
import { SHORTEST_PATH_PASS } from "./g12/shortestPathPass.ts";
import { HASH_HARBOUR } from "./g12/hashHarbour.ts";
import { AUTOMATA_ATOLL } from "./g12/automataAtoll.ts";
import { TURING_TOWER } from "./g12/turingTower.ts";
import { ASSEMBLY_ANCHORAGE } from "./g12/assemblyAnchorage.ts";
import { NUMBER_SUMMIT } from "./g12/numberSummit.ts";

export const G12_ISLANDS: Island[] = [
  {
    kind: "code",
    id: "g12-trees",
    title: { en: "Tree Terrace", th: "ระเบียงต้นไม้" },
    skill: { en: "binary trees & BSTs", th: "ต้นไม้ทวิภาคและ BST" },
    emoji: "🌳",
    levels: TREE_TERRACE,
  },
  {
    kind: "code",
    id: "g12-graphs",
    title: { en: "Graph Gorge", th: "หุบเขากราฟ" },
    skill: { en: "graphs, BFS & DFS", th: "กราฟ BFS และ DFS" },
    emoji: "🕸️",
    levels: GRAPH_GORGE,
  },
  {
    kind: "code",
    id: "g12-paths",
    title: { en: "Shortest-Path Pass", th: "ช่องเขาเส้นทางสั้นสุด" },
    skill: { en: "Dijkstra & weighted graphs", th: "ดิกสตราและกราฟถ่วงน้ำหนัก" },
    emoji: "🧭",
    levels: SHORTEST_PATH_PASS,
  },
  {
    kind: "code",
    id: "g12-hashing",
    title: { en: "Hash Harbour", th: "ท่าเรือแฮช" },
    skill: { en: "hash tables", th: "ตารางแฮช" },
    emoji: "🔑",
    levels: HASH_HARBOUR,
  },
  {
    kind: "fsm",
    id: "g12-automata",
    title: { en: "Automata Atoll", th: "อะทอลล์ออโตมาตา" },
    skill: { en: "finite-state machines", th: "เครื่องสถานะจำกัด" },
    emoji: "🔁",
    levels: AUTOMATA_ATOLL,
  },
  {
    kind: "turing",
    id: "g12-turing",
    title: { en: "Turing Tower", th: "หอคอยทัวริง" },
    skill: { en: "Turing machines", th: "เครื่องทัวริง" },
    emoji: "🗼",
    levels: TURING_TOWER,
  },
  {
    kind: "lmc",
    id: "g12-assembly",
    title: { en: "Assembly Anchorage", th: "ท่าเรือแอสเซมบลี" },
    skill: { en: "assembly language (LMC)", th: "ภาษาแอสเซมบลี (LMC)" },
    emoji: "⚓",
    levels: ASSEMBLY_ANCHORAGE,
  },
  {
    kind: "puzzle",
    id: "g12-numbers",
    title: { en: "Number Systems Summit", th: "ยอดเขาระบบตัวเลข" },
    skill: { en: "data representation & RSA", th: "การแทนข้อมูลและ RSA" },
    emoji: "🔢",
    levels: NUMBER_SUMMIT,
  },
];
