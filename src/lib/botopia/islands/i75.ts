// Island 75 "Feature Fields" (G7, island 10 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: Classification: features, labels, if-rules, training vs test examples, bias
// Strands: AI, DAT, PRG, IMP. Theme: farm. Full brief: docs/botopia-islands.json ("75").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 75.
//   1. Tutorial (sort, faded-copy): Sort lab: rules on weight, colour and shape put produce into baskets; the first rule is given, the child adds two more.
//   2. Practice (py2, fill-gap): Input variables weight and colour describe one fruit per map. Complete the if/elif rule so it prints the right label on 3 maps.
//   3. Twist (py2, test-cases): Two 'training' maps are visible while writing; three hidden 'test' maps (one fruit each) check it afterwards. A failed test map is revealed with its features.
//   4. Debug (py2, fix-bug): The rule uses weight > 100 where 100 g counts as 'large', so the boundary map fails. Fix the comparison.
//   5. Boss (train, mini-project): Train lab: many examples of one crop and few of another, so new points are mislabelled. Add or relabel until every test crop is right; the AI card asks why this matters for apps that judge people.
import type { LevelDef } from "../levels.ts";

export const ISLAND_75: LevelDef[] = [];
