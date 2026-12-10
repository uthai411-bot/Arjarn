// Island 158 "Query Quay" (Y3, island 7 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Databases: relational model, reading SQL, normalisation, indexes, NULL and constraints
// Strands: DAT, PRG, SEC. Theme: city. Full brief: docs/botopia-islands.json ("158").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 158.
//   1. Tutorial (NEW_KIND:predict, predict-output): Text view: a SELECT with JOIN, GROUP BY and HAVING with a py2 reference. Predict the rows.
//   2. Practice (py2, write-program): Use the provided select(rows, where_fn, order_key) to answer 5 questions over ship and cargo tables.
//   3. Twist (py2, write-program): Split a flat orders table into customers, orders and items; print the new tables and show the update anomaly is gone.
//   4. Debug (py2, fix-bug): A count treats None as a value, and an insert accepts an order for a missing customer. Fix both with explicit checks.
//   5. Boss (py2, mini-project): Answer 150 lookups on a 200-row table with a dict index inside the tick budget (a scan is a mustFail); print the answers; Nano loads the matched crates.
//
// Notes:
// - Map data is JSON, so a SQL NULL is written as null in the vars below and arrives in Python as None.
// - Boss: a run may normally print at most 50 lines, so py2Limits raises that to 160 for the 150 answers
//   plus the summary line, and sets a 6000-tick budget (the index solution needs under 2000, a scan over
//   20000). Nano "loads the crates" by collecting the gears on the quay road. The nested-loop
//   scan is the mustFail that runs out of ticks. (A built-in scan such as ids.index(q) costs very few ticks
//   in Nano's interpreter, so it is not listed as a mustFail; the mission and hints steer to the dict index.)
import type { LevelDef, PyData } from "../levels.ts";
import { trails } from "./trail.ts";

// ---------------------------------------------------------------- shared helpers

type Vars = Record<string, PyData>;
/** map data may hold SQL NULLs (null -> None in Python); PyData has no null, so cast once here */
const asVars = (v: unknown) => v as Vars;
/** Python's sort order for plain ASCII text */
const cmp = (a: string | number, b: string | number) => (a < b ? -1 : a > b ? 1 : 0);

const WALK = "while not at_flag():\n    forward()";
const FOLLOW =
  "while not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()";

/** small seeded random numbers, so the big boss maps are the same every time */
function rng(seed: number) {
  let s = seed;
  return (n: number) => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return Math.floor((s / 2147483648) * n);
  };
}

// ---------------------------------------------------------------- Tutorial (predict, SQL)

const TUT_SQL =
  "SELECT ships.name, COUNT(*), SUM(cargo.tons)\nFROM cargo\nJOIN ships ON cargo.ship_id = ships.id\nGROUP BY ships.name\nHAVING SUM(cargo.tons) > 20\nORDER BY ships.name;";
const TUT_REF =
  'name_of = {}\nfor s in ships:\n    name_of[s["id"]] = s["name"]\ncount = {}\ntons = {}\nfor c in cargo:\n    name = name_of[c["ship_id"]]\n    count[name] = count.get(name, 0) + 1\n    tons[name] = tons.get(name, 0) + c["tons"]\nfor name in sorted(count):\n    if tons[name] > 20:\n        print(name, count[name], tons[name])';

// ---------------------------------------------------------------- Practice (select helper)

type Ship = { name: string; flag: string; berth: number };
type Cargo = { ship: string; item: string; tons: number };

const SELECT_DEF =
  "def select(rows, where_fn, order_key):\n    found = [r for r in rows if where_fn(r)]\n    return sorted(found, key=order_key)\n";

const PRACTICE = (heavyKey: string, berthTest: string) =>
  SELECT_DEF +
  'thai = select(ships, lambda s: s["flag"] == "TH", lambda s: s["name"])\n' +
  'print(" ".join([s["name"] for s in thai]))\n' +
  `heavy = select(cargo, lambda c: c["tons"] > 20, lambda c: ${heavyKey})\n` +
  'print(" ".join([c["item"] for c in heavy]))\n' +
  `print(len(select(ships, lambda s: ${berthTest}, lambda s: s["name"])))\n` +
  'names = {s["name"] for s in thai}\n' +
  'on_thai = select(cargo, lambda c: c["ship"] in names, lambda c: c["tons"])\n' +
  'print(" ".join([c["item"] for c in on_thai]))\n' +
  'order = select(ships, lambda s: True, lambda s: s["berth"])\n' +
  'print(" ".join([s["name"] for s in order]))\n' +
  WALK;

const PRACTICE_STARTER =
  "# The query helper, ready to use:\n#   SELECT * FROM rows WHERE where_fn(row) ORDER BY order_key(row)\n" +
  SELECT_DEF +
  "\n# Example: every ship, A to Z (not one of the 5 answers)\n" +
  'everyone = select(ships, lambda s: True, lambda s: s["name"])\n\n' +
  "# Q1 Thai ships (flag TH), A to Z\n# Q2 cargo over 20 tons, heaviest first\n# Q3 how many ships are at berth 3 or higher\n" +
  "# Q4 cargo on Thai ships, lightest first\n# Q5 all ships in berth order\n\n" +
  WALK;

/** the five answers for one harbour, worked out here so each map's out lines always match its data */
function harbor(ships: Ship[], cargo: Cargo[]) {
  const names = (rows: Array<{ name?: string; item?: string }>, k: "name" | "item") => rows.map((r) => r[k]).join(" ");
  const thai = ships.filter((s) => s.flag === "TH").sort((a, b) => cmp(a.name, b.name));
  const heavy = cargo.filter((c) => c.tons > 20).sort((a, b) => b.tons - a.tons);
  const high = ships.filter((s) => s.berth >= 3).length;
  if (!ships.some((s) => s.berth === 3)) throw new Error("practice map: a ship must sit exactly at berth 3");
  const thaiNames = new Set(thai.map((s) => s.name));
  const onThai = cargo.filter((c) => thaiNames.has(c.ship)).sort((a, b) => a.tons - b.tons);
  const order = [...ships].sort((a, b) => a.berth - b.berth);
  return {
    vars: { ships, cargo } as unknown as Vars,
    out: [names(thai, "name"), names(heavy, "item"), String(high), names(onThai, "item"), names(order, "name")],
  };
}

// ---------------------------------------------------------------- Twist (normalisation)

type Flat = { order: number; customer: string; city: string; item: string; qty: number };

const SPLIT_PRINT =
  'for c in sorted(customers):\n    print("customer", c, customers[c])\n' +
  'for o in sorted(orders):\n    print("order", o, orders[o])\n' +
  'for o, item, qty in items:\n    print("item", o, item, qty)\n';
const SPLIT =
  "customers = {}\norders = {}\nitems = []\nfor r in flat:\n" +
  '    customers[r["customer"]] = r["city"]\n    orders[r["order"]] = r["customer"]\n' +
  '    items.append((r["order"], r["item"], r["qty"]))\n';
const TWIST_SOLUTION = SPLIT + "name, city = move\ncustomers[name] = city\n" + SPLIT_PRINT + FOLLOW;
const TWIST_STARTER =
  "# flat has one row per item: order, customer, city, item, qty.\n" +
  "# The customer's city is copied onto every row, so moving a customer means editing many rows.\n" +
  "# 1. Split flat into three tables:\n" +
  "#    customers: name -> city      orders: order number -> customer      items: (order, item, qty)\n" +
  "# 2. Apply move = [name, new_city] by changing ONE value.\n" +
  "# 3. Print every customer, then every order (both sorted), then every item in table order.\n" +
  "customers = {}\norders = {}\nitems = []\n" +
  SPLIT_PRINT +
  FOLLOW;
const TWIST_FAIL_ANOMALY =
  'name, city = move\nfor r in flat:\n    if r["customer"] == name:\n        r["city"] = city\n        break\n' + SPLIT + SPLIT_PRINT + FOLLOW;
const TWIST_FAIL_LOST_ITEMS =
  "customers = {}\norders = {}\nfor r in flat:\n" +
  '    customers[r["customer"]] = r["city"]\n    orders[r["order"]] = (r["customer"], r["item"], r["qty"])\n' +
  "name, city = move\ncustomers[name] = city\n" +
  'for c in sorted(customers):\n    print("customer", c, customers[c])\n' +
  'for o in sorted(orders):\n    print("order", o, orders[o][0])\n' +
  'for o in sorted(orders):\n    print("item", o, orders[o][1], orders[o][2])\n' +
  FOLLOW;

function shop(flat: Flat[], move: [string, string]) {
  const customers = new Map<string, string>();
  const orders = new Map<number, string>();
  for (const r of flat) {
    customers.set(r.customer, r.city);
    orders.set(r.order, r.customer);
  }
  customers.set(move[0], move[1]);
  const moved = flat.filter((r) => r.customer === move[0]);
  if (moved.length < 2) throw new Error("twist map: the moved customer needs at least two rows (the anomaly)");
  const out = [
    ...[...customers.keys()].sort(cmp).map((c) => `customer ${c} ${customers.get(c)}`),
    ...[...orders.keys()].sort(cmp).map((o) => `order ${o} ${orders.get(o)}`),
    ...flat.map((r) => `item ${r.order} ${r.item} ${r.qty}`),
  ];
  return { vars: { flat, move } as unknown as Vars, out };
}

// ---------------------------------------------------------------- Debug (NULL and constraints)

type Customer = { id: number; name: string; email: string | null };
type Order = { id: number; customer: number | null };

// The starter's primary-key check already works (a model of a key constraint in code, for the objective
// "enforce primary and foreign key constraints"); the two bugs are the NULL count and the foreign key.
const DEBUG = (emailTest: string, fkTest: string) =>
  "known = set()\nfor c in customers:\n    known.add(c[\"id\"])\n" +
  "taken = set()\nfor o in orders:\n    taken.add(o[\"id\"])\n" +
  "emails = 0\nfor c in customers:\n" +
  `    if ${emailTest}:\n        emails += 1\n` +
  'print("emails", emails)\n' +
  "for o in new_orders:\n" +
  '    if o["id"] in taken:\n        print("duplicate", o["id"])\n' +
  `    elif ${fkTest}:\n        orders.append(o)\n        taken.add(o["id"])\n    else:\n        print("rejected", o["id"])\n` +
  'print("orders", len(orders))\n' +
  FOLLOW;
const EMAIL_BUG = 'c["email"] != ""';
const EMAIL_FIX = 'c["email"] is not None';
const FK_BUG = 'o["customer"] is not None';
const FK_FIX = 'o["customer"] in known';
const DEBUG_HEADER =
  "# customers(id PRIMARY KEY, name NOT NULL, email NULL allowed)\n" +
  "# orders(id PRIMARY KEY, customer NOT NULL REFERENCES customers(id))\n" +
  "# SELECT COUNT(email) FROM customers;   -- COUNT(column) skips NULLs\n";

function office(customers: Customer[], orders: Order[], newOrders: Order[]) {
  const known = new Set(customers.map((c) => c.id));
  const out = [`emails ${customers.filter((c) => c.email !== null).length}`];
  const taken = new Set(orders.map((o) => o.id));
  for (const o of newOrders) {
    if (taken.has(o.id)) out.push(`duplicate ${o.id}`);
    else if (o.customer !== null && known.has(o.customer)) taken.add(o.id);
    else out.push(`rejected ${o.id}`);
  }
  const n = taken.size;
  if (!newOrders.some((o) => o.customer !== null && !known.has(o.customer)))
    throw new Error("debug map: needs a ghost order for a missing customer");
  out.push(`orders ${n}`);
  return { vars: asVars({ customers, orders, new_orders: newOrders }), out };
}

// ---------------------------------------------------------------- Boss (index vs scan)

const SHIP_NAMES = ["Mekong", "Orca", "Lotus", "Heron", "Kestrel", "Ibis", "Naga", "Pearl"];

/** a 200-crate manifest with unique 4-digit ids, and 150 lookups of which `misses` are not in it */
function manifest(seed: number, misses: number) {
  const r = rng(seed);
  const ids: number[] = [];
  while (ids.length < 200) {
    const id = 1000 + r(9000);
    if (!ids.includes(id)) ids.push(id);
  }
  const crates = ids.map((id) => ({ id, ship: SHIP_NAMES[r(SHIP_NAMES.length)], kg: 10 + r(90) }));
  const pool = [...ids];
  const lookups: number[] = [];
  for (let i = 0; i < 150 - misses; i++) lookups.push(pool.splice(r(pool.length), 1)[0]);
  while (lookups.length < 150) {
    const id = 1000 + r(9000);
    if (!ids.includes(id) && !lookups.includes(id)) lookups.splice(r(lookups.length + 1), 0, id);
  }
  const byId = new Map(crates.map((c) => [c.id, c]));
  let found = 0;
  let kg = 0;
  const out = lookups.map((q) => {
    const c = byId.get(q);
    if (!c) return `${q} missing`;
    found++;
    kg += c.kg;
    return `${q} ${c.ship}`;
  });
  out.push(`found ${found} kg ${kg}`);
  return { vars: { crates, lookups } as unknown as Vars, out };
}

const BOSS_REPORT =
  "found = 0\nkg = 0\nfor q in lookups:\n    c = index.get(q)\n" +
  '    if c is None:\n        print(q, "missing")\n    else:\n        print(q, c["ship"])\n        found += 1\n        kg += c["kg"]\n' +
  'print("found", found, "kg", kg)\n';
const BOSS_SOLUTION = 'index = {}\nfor c in crates:\n    index[c["id"]] = c\n' + BOSS_REPORT + FOLLOW;
const BOSS_SCAN =
  "found = 0\nkg = 0\nfor q in lookups:\n    hit = None\n    for c in crates:\n" +
  '        if c["id"] == q:\n            hit = c\n            break\n' +
  '    if hit is None:\n        print(q, "missing")\n    else:\n        print(q, hit["ship"])\n        found += 1\n        kg += hit["kg"]\n' +
  'print("found", found, "kg", kg)\n' +
  FOLLOW;
const BOSS_NO_NULL_CHECK =
  'index = {}\nfor c in crates:\n    index[c["id"]] = c\n' +
  "found = 0\nkg = 0\nfor q in lookups:\n    c = index[q]\n" +
  '    print(q, c["ship"])\n    found += 1\n    kg += c["kg"]\n' +
  'print("found", found, "kg", kg)\n' +
  FOLLOW;
const BOSS_COMP_SCAN =
  "found = 0\nkg = 0\nfor q in lookups:\n" +
  '    hits = [c for c in crates if c["id"] == q]\n' +
  '    if not hits:\n        print(q, "missing")\n    else:\n        print(q, hits[0]["ship"])\n        found += 1\n        kg += hits[0]["kg"]\n' +
  'print("found", found, "kg", kg)\n' +
  FOLLOW;

// ---------------------------------------------------------------- levels

export const ISLAND_158: LevelDef[] = [
  {
    kind: "predict",
    title: "Harbour Master's Query",
    tag: "Tutorial",
    theme: "city",
    mission:
      "Welcome to Query Quay! The harbour master keeps two tables: ships (id, name) and cargo (id, ship_id, tons). Each evening she runs the SQL below. It joins every crate to its ship, groups the crates by ship, and keeps only the groups that pass the HAVING test. Predict every row the query returns.",
    learn:
      "Read a query in its logical order: FROM and JOIN build the rows, WHERE filters them, GROUP BY makes one group per key, HAVING throws away whole groups, then SELECT and ORDER BY shape what is left. WHERE filters rows; HAVING filters groups.",
    hints: [
      "Start with the JOIN: write each crate's ship name next to it. Crate 2 has ship_id 2, so it belongs to Orca.",
      "Now group by ship name and add up the tons. Kestrel has no crates, so an inner join gives it no rows at all.",
      "Mekong has crates 1, 3 and 8: 3 crates, 20 + 25 + 5 = 50 tons. Do the same for each ship, drop every group with 20 tons or less, then sort A to Z.",
    ],
    ai: {
      title: "Privacy by design",
      body:
        "The idea of Privacy by Design was set out in the 1990s by Ann Cavoukian, then Information and Privacy Commissioner of Ontario, Canada. Europe's GDPR made it law in 2018: Article 25 asks for data protection by design and by default, so privacy is planned into a system from the first table, not added after a leak.",
      question: "When is the best time to decide which personal data a new database will store?",
      options: [
        "After launch, once we see which data turns out useful",
        "At the design stage, before the first table is created",
        "Only after a data breach",
      ],
      answer: 1,
      why: "Data protection by design means choosing the tables and columns with privacy in mind from the start. Removing data later is harder, and data you never collected can never leak.",
    },
    view: "text",
    lang: "sql",
    program: TUT_SQL,
    reference: TUT_REF,
    ask: "table",
    question: "Fill in the rows the query returns (name, count, tons), sorted by name.",
    table: { cols: ["name", "count", "tons"], fill: [0, 1, 2] },
    vars: {
      ships: [
        { id: 1, name: "Mekong" },
        { id: 2, name: "Orca" },
        { id: 3, name: "Lotus" },
        { id: 4, name: "Kestrel" },
        { id: 5, name: "Heron" },
      ],
      cargo: [
        { id: 1, ship_id: 1, tons: 20 },
        { id: 2, ship_id: 2, tons: 15 },
        { id: 3, ship_id: 1, tons: 25 },
        { id: 4, ship_id: 3, tons: 10 },
        { id: 5, ship_id: 2, tons: 10 },
        { id: 6, ship_id: 5, tons: 30 },
        { id: 7, ship_id: 3, tons: 5 },
        { id: 8, ship_id: 1, tons: 5 },
      ],
    },
    ...(({ heights, objects }) => ({ heights, objects }))(trails({ moves: "S2 E3 N2 E2" })),
  },
  {
    kind: "code",
    title: "Five Questions at the Dock",
    tag: "Practice",
    theme: "city",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["lambda", "comp", "dict"],
    mission:
      "The dock office has a tiny query helper: select(rows, where_fn, order_key) works like SELECT * FROM rows WHERE ... ORDER BY .... Use it to answer 5 questions, one printed line each, with the names or items separated by spaces: 1) Thai ships (flag TH), A to Z. 2) Cargo items over 20 tons, heaviest first. 3) How many ships are at berth 3 or higher. 4) Cargo items on Thai ships, lightest first. 5) All ship names in berth order. Then walk Nano to the flag.",
    learn:
      "A query is a filter plus an order. Passing small functions (lambdas) as the WHERE test and the ORDER BY key lets one helper answer many questions. Watch the edges: 'or higher' means >=, and 'heaviest first' means sorting by the negative weight.",
    ...trails(
      harborMap("E8", [
        { name: "Mekong", flag: "TH", berth: 3 },
        { name: "Orca", flag: "SG", berth: 1 },
        { name: "Lotus", flag: "TH", berth: 5 },
        { name: "Kestrel", flag: "MY", berth: 4 },
      ], [
        { ship: "Mekong", item: "rice", tons: 40 },
        { ship: "Orca", item: "tin", tons: 12 },
        { ship: "Lotus", item: "rubber", tons: 25 },
        { ship: "Mekong", item: "fish", tons: 8 },
        { ship: "Kestrel", item: "palm_oil", tons: 30 },
        { ship: "Lotus", item: "cars", tons: 60 },
      ]),
      harborMap("S6", [
        { name: "Naga", flag: "TH", berth: 2 },
        { name: "Pearl", flag: "SG", berth: 3 },
        { name: "Siam", flag: "TH", berth: 6 },
        { name: "Tern", flag: "ID", berth: 1 },
        { name: "Coral", flag: "TH", berth: 4 },
      ], [
        { ship: "Naga", item: "sugar", tons: 22 },
        { ship: "Pearl", item: "tin", tons: 35 },
        { ship: "Siam", item: "rubber", tons: 18 },
        { ship: "Coral", item: "rice", tons: 50 },
        { ship: "Siam", item: "cement", tons: 27 },
        { ship: "Tern", item: "coffee", tons: 9 },
        { ship: "Naga", item: "fruit", tons: 14 },
      ]),
      harborMap("E5", [
        { name: "Andaman", flag: "TH", berth: 1 },
        { name: "Bora", flag: "MY", berth: 5 },
        { name: "Chao", flag: "TH", berth: 3 },
      ], [
        { ship: "Bora", item: "oil", tons: 70 },
        { ship: "Andaman", item: "shrimp", tons: 12 },
        { ship: "Chao", item: "rice", tons: 33 },
        { ship: "Chao", item: "salt", tons: 21 },
        { ship: "Bora", item: "wood", tons: 15 },
        { ship: "Andaman", item: "tea", tons: 6 },
      ]),
    ),
    palette: ["F", "while"],
    par: 15,
    starter: PRACTICE_STARTER,
    solution: PRACTICE('-c["tons"]', 's["berth"] >= 3'),
    mustFail: [
      // ORDER BY tons ascending: "heaviest first" needs the order flipped
      PRACTICE('c["tons"]', 's["berth"] >= 3'),
      // "berth 3 or higher" written as > 3 misses the ship at berth 3
      PRACTICE('-c["tons"]', 's["berth"] > 3'),
    ],
    hints: [
      "Each question is one call: select(table, a WHERE test, an ORDER BY key). Look at the example line in the starter, then change the test and the key.",
      "Q1: select(ships, lambda s: s[\"flag\"] == \"TH\", lambda s: s[\"name\"]). Print the names with \" \".join([...]). For Q2 use the key lambda c: -c[\"tons\"] so the heaviest comes first. Q3 is len(select(...)).",
      "Q4 is a join: make names = {s[\"name\"] for s in thai}, then select(cargo, lambda c: c[\"ship\"] in names, lambda c: c[\"tons\"]). Q5: select(ships, lambda s: True, lambda s: s[\"berth\"]).",
    ],
    ai: {
      title: "SELECT * or just what you need?",
      body:
        "SELECT * copies every column, including personal ones the task never uses. Good systems give each job its own view or query with only the needed columns, and give each account the least privilege it needs. GDPR Article 5 calls this data minimisation: personal data must be adequate, relevant and limited to what is necessary.",
      question: "A dashboard only shows how many tons each ship carries. Which query fits data minimisation best?",
      options: [
        "SELECT * FROM cargo JOIN crew_members ...",
        "SELECT ship, SUM(tons) FROM cargo GROUP BY ship",
        "Copy the whole database to the dashboard every night",
      ],
      answer: 1,
      why: "The dashboard needs ship names and totals, nothing more. Reading crew members' personal details 'just in case' adds risk with no benefit.",
    },
  },
  {
    kind: "code",
    title: "One Fact, One Place",
    tag: "Twist",
    theme: "city",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["dict", "tuple", "list"],
    mission:
      "The chandlery keeps one flat table: every row is one item, with the order number, the customer AND the customer's city copied in. Now a customer has moved (move = [name, new_city]). Normalise first: split flat into customers (name -> city), orders (order -> customer) and items (order, item, qty). Then make the move by changing ONE value. Print customers and orders sorted, then the items in table order, like the comments show. Then follow the road to the flag.",
    learn:
      "Normalisation stores each fact once. In a flat table a customer's city is repeated on every row, so an update can change some copies and miss others (an update anomaly). After splitting into customers, orders and items, the city lives in one row and one update is enough.",
    ...trails(
      shopMap("S3 E5 N2 E2", [
        { order: 1, customer: "Ann", city: "Hat_Yai", item: "rope", qty: 2 },
        { order: 1, customer: "Ann", city: "Hat_Yai", item: "net", qty: 1 },
        { order: 2, customer: "Bo", city: "Satun", item: "hook", qty: 5 },
        { order: 3, customer: "Ann", city: "Hat_Yai", item: "buoy", qty: 3 },
        { order: 4, customer: "Chai", city: "Trang", item: "rope", qty: 4 },
        { order: 4, customer: "Chai", city: "Trang", item: "net", qty: 2 },
      ], ["Ann", "Krabi"]),
      shopMap("E4 S4 W2", [
        { order: 5, customer: "Dao", city: "Phuket", item: "sail", qty: 1 },
        { order: 6, customer: "Ek", city: "Ranong", item: "rope", qty: 3 },
        { order: 6, customer: "Ek", city: "Ranong", item: "anchor", qty: 1 },
        { order: 7, customer: "Dao", city: "Phuket", item: "net", qty: 2 },
        { order: 8, customer: "Fon", city: "Chumphon", item: "hook", qty: 9 },
      ], ["Ek", "Surat"]),
      shopMap("N3 E3 S5", [
        { order: 21, customer: "Gai", city: "Pattani", item: "net", qty: 4 },
        { order: 22, customer: "Hom", city: "Yala", item: "buoy", qty: 2 },
        { order: 23, customer: "Gai", city: "Pattani", item: "rope", qty: 1 },
        { order: 23, customer: "Gai", city: "Pattani", item: "hook", qty: 6 },
      ], ["Gai", "Songkhla"]),
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 22,
    starter: TWIST_STARTER,
    solution: TWIST_SOLUTION,
    mustFail: [
      // the update anomaly itself: change the city in the flat table, but only on the first matching row
      TWIST_FAIL_ANOMALY,
      // squeezing items into the orders table: an order with two items keeps only the last one
      TWIST_FAIL_LOST_ITEMS,
    ],
    hints: [
      "Loop over flat once. Each row tells you three facts: which city a customer lives in, which customer placed an order, and one item of that order.",
      "Inside the loop: customers[r[\"customer\"]] = r[\"city\"], orders[r[\"order\"]] = r[\"customer\"], and items.append((r[\"order\"], r[\"item\"], r[\"qty\"])). A dict keeps one row per key, so repeats vanish.",
      "After the loop: name, city = move, then customers[name] = city. That single line is the whole update. The print loops in the starter already show the three tables.",
    ],
    ai: {
      title: "Store a fact once, and only if needed",
      body:
        "Normalising removes copies of the same fact. Data minimisation asks a second question: should this column exist at all? A shop that must check a buyer is an adult could store just is_adult instead of a full birth date. Fewer copies and fewer columns mean less to protect, correct and delete.",
      question: "A delivery form asks for name, address, phone, birth date and religion. Which fields are hard to justify for delivering a parcel?",
      options: ["Name and address", "Birth date and religion", "Address and phone"],
      answer: 1,
      why: "A courier needs to know where to go and who to ask for. Birth date and religion are not needed for delivery, and religion is sensitive data that laws like the GDPR and Thailand's PDPA protect with extra rules.",
    },
  },
  {
    kind: "code",
    title: "Ghost Orders",
    tag: "Debug",
    theme: "city",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["set", "logic", "dict"],
    mission:
      "The quay office report has two bugs. It should count the customers who gave an email, like SQL's COUNT(email), which skips NULLs. Then it inserts new orders under two constraints: the primary key (the order id must be new; this check already works) and the foreign key (the customer must really exist, else print 'rejected' and the order id). Right now the email count is too big and ghost orders for missing customers slip in. Fix both with explicit checks. Nano's road code is fine.",
    learn:
      "NULL (None in Python) means 'no value'. It is not empty text, so test it with 'is None' / 'is not None'. NOT NULL only says a value is there; a foreign key also says it must match a real row in the other table.",
    ...trails(
      officeMap("E3 S2 E3 N2 E2",
        [
          { id: 1, name: "Ann", email: "ann@quay.th" },
          { id: 2, name: "Bo", email: null },
          { id: 3, name: "Chai", email: "chai@quay.th" },
          { id: 4, name: "Dao", email: null },
        ],
        [{ id: 10, customer: 1 }, { id: 11, customer: 3 }],
        [{ id: 12, customer: 2 }, { id: 13, customer: 7 }, { id: 11, customer: 1 }, { id: 14, customer: null }, { id: 15, customer: 4 }],
      ),
      officeMap("S3 E4 S2",
        [
          { id: 21, name: "Ek", email: "ek@port.th" },
          { id: 22, name: "Fon", email: "fon@port.th" },
          { id: 23, name: "Gai", email: null },
          { id: 24, name: "Hom", email: "hom@port.th" },
          { id: 25, name: "Ice", email: "ice@port.th" },
        ],
        [{ id: 30, customer: 22 }],
        [{ id: 31, customer: 25 }, { id: 32, customer: 29 }, { id: 31, customer: 24 }, { id: 33, customer: 21 }],
      ),
      officeMap("E2 N3 E3",
        [
          { id: 5, name: "Jo", email: null },
          { id: 6, name: "Kai", email: "kai@dock.th" },
          { id: 8, name: "Lek", email: null },
        ],
        [{ id: 40, customer: 6 }, { id: 41, customer: 5 }, { id: 42, customer: 8 }],
        [{ id: 43, customer: 7 }, { id: 44, customer: 6 }, { id: 40, customer: 5 }, { id: 45, customer: 9 }, { id: 46, customer: null }],
      ),
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 27,
    starter: DEBUG_HEADER + DEBUG(EMAIL_BUG, FK_BUG),
    solution: DEBUG(EMAIL_FIX, FK_FIX),
    mustFail: [
      // only the NULL count fixed: ghost orders for missing customers still get in
      DEBUG(EMAIL_FIX, FK_BUG),
      // only the foreign key fixed: None is still counted as an email
      DEBUG(EMAIL_BUG, FK_FIX),
    ],
    hints: [
      "Print customers on the first map and look at the email values. What is Bo's email? Is it the same thing as empty text \"\"?",
      "None != \"\" is True, so every None is counted as an email. And o[\"customer\"] is not None only checks that a value is there, not that it is a real customer. The code uses the taken set for the primary key. Which set does it build and never use?",
      "Change the email test to c[\"email\"] is not None, and the insert test to o[\"customer\"] in known. None is never in known, so it is rejected too.",
    ],
    ai: {
      title: "Optional should stay optional",
      body:
        "Data protection by default (GDPR Article 25) means the default settings should collect and share as little as possible. In a database this often shows as nullable columns: a phone number the service does not need should be optional, and NULL is a normal, respected answer, not an error to be filled in.",
      question: "A ferry booking form makes 'phone number' required, but tickets are sent by email. What fits data protection by default?",
      options: [
        "Keep it required: more contact details are always better",
        "Make it optional and allow NULL, and say why it is asked for",
        "Fill in a fake number when the user leaves it blank",
      ],
      answer: 1,
      why: "If the service works without the phone number, it should not force people to give it. An optional field with a clear purpose respects the user, and a fake value would make the data wrong, which is worse than NULL.",
    },
  },
  {
    kind: "code",
    title: "Rush on the Quay",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["dict", "algo", "error"],
    py2Limits: { lines: 160, ticks: 6000 },
    mission:
      "A storm is coming and every ship wants its crates now! crates is a 200-row table (id, ship, kg) and lookups holds 150 crate ids to find. For each lookup in order, print the id and its ship, or the id and missing if no crate has that id. Finish with one line: found, the number found, kg, their total weight, like: found 120 kg 6830. Scanning the whole table for every lookup runs out of time, so build an index first. Then Nano follows the quay road and loads every crate (gear) on the way to the flag.",
    learn:
      "An index trades a little memory and one pass over the table for fast lookups. A scan costs about rows x lookups steps (200 x 150 = 30,000); a hash index costs about rows + lookups (350). Databases build B-tree or hash indexes on key columns for the same reason.",
    ...trails(
      { moves: "E4 S3 E5 N2 E3", marks: { 2: "G", 6: "G", 10: "G", 15: "G" }, ...manifest(158, 30) },
      { moves: "S3 E6 S3 W2", marks: { 1: "G", 5: "G", 8: "G", 12: "G" }, ...manifest(1158, 22) },
      { moves: "N2 E3 S5 E4", marks: { 2: "G", 4: "G", 9: "G", 13: "G" }, ...manifest(2158, 41) },
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 21,
    solution: BOSS_SOLUTION,
    mustFail: [
      // a full table scan for every lookup: right answers, but far too slow
      BOSS_SCAN,
      // the same scan as a neat one-line comprehension: shorter code, still 200 checks per lookup
      BOSS_COMP_SCAN,
      // an index, but no NULL check: index[q] raises KeyError on the first missing crate
      BOSS_NO_NULL_CHECK,
    ],
    hints: [
      "A scan checks up to 200 crates for each of the 150 lookups. Instead, loop over crates ONCE first and remember where each id is.",
      "index = {} and then index[c[\"id\"]] = c for every crate. Now index.get(q) finds a crate in one step, and gives None when there is no such id (that is your 'missing' case).",
      "For each q in lookups: c = index.get(q). If c is None print(q, \"missing\"), else print(q, c[\"ship\"]) and add 1 to found and c[\"kg\"] to kg. After the loop print(\"found\", found, \"kg\", kg), then use the road-following loop.",
    ],
    ai: {
      title: "Finding data fast, and deleting it too",
      body:
        "Indexes are not only about speed. Under the GDPR people can ask a company for a copy of their data (Article 15) or to erase it (Article 17), and the company normally has one month to respond. A well-designed database, with keys and indexes that find every row about one person, makes those requests possible to honour.",
      question: "A user asks a shipping company to delete all their personal data. Which design helps most?",
      options: [
        "Copies of the customer's details pasted into many tables",
        "One customers table with a key, and an index on that key in every table that refers to it",
        "Personal data kept in free-text notes",
      ],
      answer: 1,
      why: "With each fact stored once and every reference indexed by the customer key, the company can find and remove all rows about that person quickly and completely. Scattered copies are easy to miss.",
    },
  },
];

// ---------------------------------------------------------------- map builders (hoisted functions)

function harborMap(moves: string, ships: Ship[], cargo: Cargo[]) {
  return { moves, ...harbor(ships, cargo) };
}
function shopMap(moves: string, flat: Flat[], move: [string, string]) {
  return { moves, ...shop(flat, move) };
}
function officeMap(moves: string, customers: Customer[], orders: Order[], newOrders: Order[]) {
  return { moves, ...office(customers, orders, newOrders) };
}
