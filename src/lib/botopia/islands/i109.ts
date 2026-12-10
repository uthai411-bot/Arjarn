// Island 109 "Heirloom Hall" (G11, island 7 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Inheritance and polymorphism: subclasses that share and override behaviour
// Strands: PRG, DES, DBG. Theme: hall. Full brief: docs/botopia-islands.json ("109").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 109.
//   1. Tutorial (py2, faded-copy): Worked Robot with describe(), and Digger(Robot) that calls super().__init__ and adds dig(). Add Flyer(Robot) and print the descriptions.
//   2. Practice (py2, write-program): Tiles are Grass, Rock or Water objects, each with cost(). Total a route with one loop and no if-chain.
//   3. Twist (NEW_KIND:predict, predict-output): Text view: a class diagram and a Java-style snippet with a py2 reference. Predict what three method calls print.
//   4. Debug (py2, fix-bug): The subclass __init__ forgets super().__init__ (AttributeError later), and an override has the wrong method name so the parent's runs. Fix both.
//   5. Boss (py2, mini-project): Base class Step with act(); Walk(n), Mine() and Jump() override it to call the robot API. Run a mission list to get Nano through the hall and print the log.
import type { LevelDef } from "../levels.ts";

export const ISLAND_109: LevelDef[] = [];
