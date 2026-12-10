// Island 162 "Backprop Bluffs" (Y3, island 11 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Neural networks: two layers, backpropagation, and how language models predict the next word (bigrams and embeddings)
// Strands: AI, MTH, PRG. Theme: mine. Full brief: docs/botopia-islands.json ("162").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 162.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode (floats rounded to 3): a 2-2-1 network with given weights on 4 inputs. Predict the outputs.
//   2. Practice (py2, write-program): Compute gradients for one example by the chain rule and check them against a small-step estimate.
//   3. Twist (py2, write-program): Train the 2-2-1 network on XOR with fixed starting weights; print the loss every 100 steps and the final outputs rounded.
//   4. Debug (py2, fix-bug): The hidden layer gradient forgets the activation derivative and weights update before all gradients are computed. Fix both.
//   5. Boss (py2, mini-project): Build a bigram table from a 150-word story; print the 3 most likely next words for 5 words and generate a sentence with the given LCG; Nano follows the generated route words.
import type { LevelDef } from "../levels.ts";

export const ISLAND_162: LevelDef[] = [];
