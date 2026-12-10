// Island 119 "Stack Spires" (G12, island 6 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: How the web works in layers: encapsulation, DNS with caching, and HTTP requests
// Strands: NET, SEC, REP. Theme: city. Full brief: docs/botopia-islands.json ("119").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 119.
//   1. Tutorial (py2, faded-copy): Worked nested dicts for tcp, ip and link headers around an HTTP message; write unwrap() that prints each layer from outside in.
//   2. Practice (py2, write-program): Split 'GET /map HTTP/1.1\nHost: ...' into method, path and a headers dict; look up the path in a routes dict and print '200 OK' or '404 Not Found'.
//   3. Twist (py2, write-program): A resolver checks a cache dict with expiry ticks before asking the 'root' dict; print each IP and the cache hits for 10 requests.
//   4. Debug (NEW_KIND:predict, predict-output): Text view: a 6-line JavaScript fetch() with a py2 reference. Predict the request line and the status that is printed.
//   5. Boss (py2, mini-project): Resolve with the cache, build the request, wrap it in layers, unwrap at the server, answer from routes, and print every step; Nano delivers the reply.
import type { LevelDef } from "../levels.ts";

export const ISLAND_119: LevelDef[] = [];
