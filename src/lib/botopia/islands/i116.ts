// Island 116 "Circuit Cellar" (G12, island 2 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: How a CPU adds: full adders, ripple carry, two's complement and bit masks
// Strands: SYS, REP, MTH. Theme: mine. Full brief: docs/botopia-islands.json ("116").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 116.
//   1. Tutorial (py2, faded-copy): Worked half adder; build full_adder(a, b, cin) from two half adders and print its 8-row table.
//   2. Practice (py2, write-program): Add two 8-bit strings right to left; print the result and 'OVERFLOW' if a carry is left.
//   3. Twist (py2, write-program): Nano's status byte: bit 0 low battery, bit 1 carrying, bit 2 rock ahead. Test, set and clear with & | and & ~ (needs bitwise ops in the py2 upgrade; fallback // 2**k and % 2). Act on 3 maps.
//   4. Debug (py2, fix-bug): to_twos(n) forgets the +1 after inverting and masks with 15 instead of 255. Tests use -1, -128, 127 and 0.
//   5. Boss (py2, mini-project): alu(op, a, b) for ADD, SUB, AND, OR, XOR, SHL with 8-bit wrap and zero/negative flags. Run an instruction list; the final result is Nano's step count.
import type { LevelDef } from "../levels.ts";

export const ISLAND_116: LevelDef[] = [];
