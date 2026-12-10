// Island 113 "Join Junction" (G11, island 11 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Linking tables: joins on a key, and GROUP BY with counts and sums
// Strands: DAT, PRG, NET. Theme: city. Full brief: docs/botopia-islands.json ("113").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 113.
//   1. Tutorial (py2, faded-copy): trains (station_id) and stations (id, name). The SQL JOIN is shown beside a nested-loop Python version with one blank. Print 'train station' rows.
//   2. Practice (py2, refactor-to-par): The nested-loop join runs out of ticks on a 150 x 150 map (mustFail). Build a dict index first; identical output.
//   3. Twist (NEW_KIND:predict, predict-output): Text view (SQL GROUP BY with COUNT and SUM) with a py2 reference: predict the result rows.
//   4. Debug (py2, fix-bug): The join uses 'stationId' instead of 'station_id' (KeyError), and the count adds 1 per station instead of per train. Fix both.
//   5. Boss (py2, mini-project): Join passengers, tickets and trains, group revenue by line, and print the result as JSON-style text ({"line": "Red", "revenue": 120}); Nano walks to the busiest platform.
//
// Adaptation (Practice): a py2 run may print at most 50 lines, so the 150 x 150 join prints one line,
// the total station fee of all trains (every train still needs its own station), and the slow and
// fast programs print exactly the same total.
import type { LevelDef, PyData } from "../levels.ts";
import { grid, trails } from "./trail.ts";

// ---------------------------------------------------------------- helpers

/** small seeded random numbers, so the big maps are the same every time */
function rng(seed: number) {
  let s = seed;
  return (n: number) => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return Math.floor((s / 2147483648) * n);
  };
}

/** a big city: n stations with shuffled 3-digit ids and a fee each, and n trains that each stop at one */
function bigCity(seed: number, n: number) {
  const r = rng(seed);
  const ids: number[] = [];
  while (ids.length < n) {
    const id = 100 + r(900);
    if (!ids.includes(id)) ids.push(id);
  }
  const stations = ids.map((id) => ({ id, fee: 1 + r(9) }));
  const trains = Array.from({ length: n }, (_, i) => ({ name: `T${i + 1}`, station_id: ids[r(n)] }));
  const fee = new Map(stations.map((s) => [s.id, s.fee]));
  const total = trains.reduce((sum, t) => sum + fee.get(t.station_id)!, 0);
  return { vars: { stations, trains } as Record<string, PyData>, out: [String(total)] };
}

const WALK = "while not at_flag():\n    forward()";
const FOLLOW = "while not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()";

// Tutorial
const JOIN_SQL = "# SELECT trains.name, stations.name\n# FROM trains JOIN stations ON trains.station_id = stations.id\n";
const NESTED = (test: string, show: string) =>
  `for t in trains:\n    for s in stations:\n        if ${test}:\n            print(t["name"], ${show})\n${WALK}`;

// Practice
const SLOW = `total = 0\nfor t in trains:\n    for s in stations:\n        if s["id"] == t["station_id"]:\n            total = total + s["fee"]\nprint(total)\n${WALK}`;
const SLOW_BREAK = `total = 0\nfor t in trains:\n    for s in stations:\n        if s["id"] == t["station_id"]:\n            total = total + s["fee"]\n            break\nprint(total)\n${WALK}`;
const FAST = `fee_of = {}\nfor s in stations:\n    fee_of[s["id"]] = s["fee"]\ntotal = 0\nfor t in trains:\n    total = total + fee_of[t["station_id"]]\nprint(total)\n${WALK}`;

// Debug
const DEBUG = (key: string, stationCount: boolean) =>
  `name_of = {}\ncounts = {}\nfor s in stations:\n    name_of[s["id"]] = s["name"]\n` +
  (stationCount ? `    counts[s["name"]] = counts.get(s["name"], 0) + 1\n` : "") +
  `for t in trains:\n    name = name_of[t["${key}"]]\n` +
  (stationCount ? "" : "    counts[name] = counts.get(name, 0) + 1\n") +
  `for name in sorted(counts):\n    print(name, counts[name])\n${FOLLOW}`;

// Boss
const BOSS_JOIN = (discount: boolean) =>
  "student = {}\nfor p in passengers:\n    student[p[\"id\"]] = p[\"student\"]\n" +
  "train_of = {}\nfor t in trains:\n    train_of[t[\"id\"]] = t\n" +
  "revenue = {}\nriders = {}\nfor k in tickets:\n    t = train_of[k[\"train\"]]\n    fare = t[\"price\"]\n" +
  (discount ? "    if student[k[\"passenger\"]]:\n        fare = fare // 2\n" : "") +
  "    revenue[t[\"line\"]] = revenue.get(t[\"line\"], 0) + fare\n    riders[t[\"platform\"]] = riders.get(t[\"platform\"], 0) + 1\n";
const JSON_PRINT = "for line in sorted(revenue):\n    print('{\"line\": \"' + line + '\", \"revenue\": ' + str(revenue[line]) + '}')\n";
const DICT_PRINT = "for line in sorted(revenue):\n    print({\"line\": line, \"revenue\": revenue[line]})\n";
const BUSIEST = "busiest = 0\nfor p in riders:\n    if busiest == 0 or riders[p] > riders[busiest]:\n        busiest = p\n";
const TO_PLATFORM = "while number() != busiest:\n    forward()\nright()\nforward()\nforward()";

/** the junction: platform number tiles along the top road, a short track below each, the flag below the busiest */
function junction(platforms: number, busiest: number) {
  let top = "S";
  let mid = "#";
  let low = "#";
  for (let p = 1; p <= platforms; p++) {
    top += "." + p;
    mid += "#.";
    low += "#" + (p === busiest ? "F" : ".");
  }
  return [top, mid, low];
}

/** the boss answer for one map, worked out here so the map's out lines always match its data */
function bossMap(platforms: number, vars: { passengers: Array<{ id: number; student: boolean }>; trains: Array<{ id: string; line: string; platform: number; price: number }>; tickets: Array<{ passenger: number; train: string }> }) {
  const revenue = new Map<string, number>();
  const riders = new Map<number, number>();
  for (const k of vars.tickets) {
    const t = vars.trains.find((x) => x.id === k.train)!;
    const st = vars.passengers.find((p) => p.id === k.passenger)!.student;
    const fare = st ? Math.floor(t.price / 2) : t.price;
    revenue.set(t.line, (revenue.get(t.line) ?? 0) + fare);
    riders.set(t.platform, (riders.get(t.platform) ?? 0) + 1);
  }
  const top = Math.max(...riders.values());
  const busiest = [...riders.entries()].filter(([, n]) => n === top);
  if (busiest.length !== 1) throw new Error("boss map: the busiest platform must be unique");
  const out = [...revenue.keys()].sort().map((line) => `{"line": "${line}", "revenue": ${revenue.get(line)}}`);
  return grid(junction(platforms, busiest[0][0]), "E", { out, vars: vars as unknown as Record<string, PyData> });
}

const BOSS_A = bossMap(4, {
  passengers: [
    { id: 1, student: false },
    { id: 2, student: true },
    { id: 3, student: false },
    { id: 4, student: true },
  ],
  trains: [
    { id: "R1", line: "Red", platform: 1, price: 40 },
    { id: "B1", line: "Blue", platform: 2, price: 30 },
    { id: "R2", line: "Red", platform: 3, price: 40 },
    { id: "G1", line: "Green", platform: 4, price: 20 },
  ],
  tickets: [
    { passenger: 1, train: "R1" },
    { passenger: 2, train: "R2" },
    { passenger: 3, train: "B1" },
    { passenger: 4, train: "R2" },
    { passenger: 1, train: "G1" },
    { passenger: 3, train: "R2" },
    { passenger: 2, train: "B1" },
  ],
});
const BOSS_B = bossMap(5, {
  passengers: [
    { id: 7, student: true },
    { id: 8, student: false },
    { id: 9, student: false },
    { id: 10, student: true },
    { id: 11, student: false },
  ],
  trains: [
    { id: "Y1", line: "Yellow", platform: 1, price: 26 },
    { id: "P1", line: "Purple", platform: 2, price: 34 },
    { id: "Y2", line: "Yellow", platform: 3, price: 26 },
    { id: "B1", line: "Blue", platform: 4, price: 30 },
    { id: "P2", line: "Purple", platform: 5, price: 34 },
  ],
  tickets: [
    { passenger: 7, train: "P1" },
    { passenger: 8, train: "P1" },
    { passenger: 9, train: "Y1" },
    { passenger: 10, train: "P1" },
    { passenger: 11, train: "B1" },
    { passenger: 8, train: "Y2" },
    { passenger: 9, train: "P2" },
    { passenger: 7, train: "B1" },
  ],
});
const BOSS_C = bossMap(3, {
  passengers: [
    { id: 21, student: false },
    { id: 22, student: true },
    { id: 23, student: true },
  ],
  trains: [
    { id: "G1", line: "Green", platform: 1, price: 18 },
    { id: "R1", line: "Red", platform: 2, price: 44 },
    { id: "G2", line: "Green", platform: 3, price: 18 },
  ],
  tickets: [
    { passenger: 21, train: "G2" },
    { passenger: 22, train: "G2" },
    { passenger: 23, train: "R1" },
    { passenger: 21, train: "R1" },
    { passenger: 23, train: "G2" },
    { passenger: 22, train: "G1" },
  ],
});

const BIG_A = bigCity(113, 150);
const BIG_B = bigCity(2113, 150);

// ---------------------------------------------------------------- levels

export const ISLAND_113: LevelDef[] = [
  {
    kind: "code",
    title: "Meet at the Station",
    tag: "Tutorial",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "list", "print"],
    mission:
      "Welcome to Join Junction! The city keeps two tables: trains (each with a station_id) and stations (each with an id and a name). The SQL at the top links them. The Python below it does the same join with two loops, but one key is missing. Fill the blank so each train prints next to its station's name, like: T1 Market. Then walk Nano to the flag.",
    learn:
      "An inner join links two tables on a shared key: a train row and a station row belong together when trains.station_id equals stations.id. Two nested loops can do it by checking every train against every station.",
    ...trails(
      {
        moves: "E5",
        vars: {
          trains: [
            { name: "T1", station_id: 2 },
            { name: "T2", station_id: 1 },
            { name: "T3", station_id: 2 },
          ],
          stations: [
            { id: 1, name: "Harbor" },
            { id: 2, name: "Market" },
            { id: 3, name: "Museum" },
          ],
        },
        out: ["T1 Market", "T2 Harbor", "T3 Market"],
      },
      {
        moves: "S4",
        vars: {
          trains: [
            { name: "A1", station_id: 7 },
            { name: "A2", station_id: 5 },
            { name: "A3", station_id: 6 },
            { name: "A4", station_id: 7 },
          ],
          stations: [
            { id: 5, name: "Airport" },
            { id: 6, name: "Central" },
            { id: 7, name: "Stadium" },
          ],
        },
        out: ["A1 Stadium", "A2 Airport", "A3 Central", "A4 Stadium"],
      },
      {
        moves: "E7",
        vars: {
          trains: [
            { name: "N1", station_id: 32 },
            { name: "N2", station_id: 30 },
          ],
          stations: [
            { id: 30, name: "Riverside" },
            { id: 31, name: "Zoo" },
            { id: 32, name: "University" },
          ],
        },
        out: ["N1 University", "N2 Riverside"],
      },
    ),
    palette: ["F", "while"],
    par: 6,
    starter: JOIN_SQL + NESTED('t["station_id"] == s["___"]', 's["name"]'),
    solution: NESTED('t["station_id"] == s["id"]', 's["name"]'),
    mustFail: [
      // forgot the ON condition: every train is paired with every station (a cross join)
      `for t in trains:\n    for s in stations:\n        print(t["name"], s["name"])\n${WALK}`,
      // no join at all: prints the key, not the station's name
      `for t in trains:\n    print(t["name"], t["station_id"])\n${WALK}`,
    ],
    hints: [
      "Read the SQL line ON trains.station_id = stations.id. Which key in a station row matches a train's station_id?",
      "Each station row looks like {\"id\": 2, \"name\": \"Market\"}. The blank is the name of the key that holds the station's number.",
      "Change s[\"___\"] to s[\"id\"], so the test is  t[\"station_id\"] == s[\"id\"].",
    ],
    ai: {
      title: "Joining data about people",
      body:
        "Joins are powerful because two harmless tables can say much more together. Researcher Latanya Sweeney found that ZIP code, birth date and sex alone are enough to single out most people in the USA. In 1997 she joined 'anonymous' hospital records with a public voter list and found the governor of Massachusetts' own health records.",
      question: "Why do data protection laws care about linking tables, not just about single tables?",
      options: [
        "Joins make databases slower",
        "Linked data can identify a person even when each table alone looks anonymous",
        "SQL is not allowed in some countries",
      ],
      answer: 1,
      why: "Each table may hide names, but a join on shared details can re-identify people. That is why laws like the PDPA and GDPR treat data that can identify someone, directly or indirectly, as personal data.",
    },
  },
  {
    kind: "code",
    title: "Rush Hour Index",
    tag: "Practice",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "algo"],
    mission:
      "Every train pays a fee to the station it stops at. The starter adds up all the fees with a nested-loop join and works on the small map. But at rush hour the big maps have 150 trains and 150 stations, and Nano runs out of time. Build a dictionary index first (station id -> fee), then add up the fees in ONE loop over the trains. The total must stay exactly the same.",
    learn:
      "A nested-loop join checks every pair: 150 x 150 = 22,500 checks. A hash join builds a dictionary from one table first, then looks each key up in one step: about 150 + 150 steps. That is O(n x m) versus O(n + m).",
    ...trails(
      {
        moves: "E8",
        vars: {
          stations: [
            { id: 412, fee: 3 },
            { id: 105, fee: 5 },
            { id: 760, fee: 2 },
            { id: 333, fee: 4 },
          ],
          trains: [
            { name: "T1", station_id: 760 },
            { name: "T2", station_id: 412 },
            { name: "T3", station_id: 105 },
            { name: "T4", station_id: 760 },
            { name: "T5", station_id: 333 },
          ],
        },
        out: ["16"],
      },
      { moves: "S6", ...BIG_A },
      { moves: "E10", ...BIG_B },
    ),
    palette: ["F", "while"],
    par: 9,
    starter: SLOW,
    solution: FAST,
    mustFail: [
      SLOW,
      // stopping at the first match halves the work, but it is still about n x m / 2 checks
      SLOW_BREAK,
    ],
    hints: [
      "The slow part is the inner loop: for each train, it searches through every station again. What if you could jump straight to the right station?",
      "Make an empty dictionary fee_of = {}. Loop over stations once and store fee_of[s[\"id\"]] = s[\"fee\"]. Now fee_of[412] gives that station's fee at once.",
      "Then: total = 0, and  for t in trains:  total = total + fee_of[t[\"station_id\"]]. Print total and walk to the flag.",
    ],
    ai: {
      title: "Thailand's PDPA",
      body:
        "Thailand's Personal Data Protection Act (PDPA, B.E. 2562) came fully into force on 1 June 2022. Like Europe's GDPR, it says organisations should collect only the personal data they need for a clear purpose, keep it safe, and not keep it longer than needed.",
      question: "A train-ticket app asks to read all your phone contacts 'to sell tickets'. What does the data minimisation idea say?",
      options: [
        "Fine: more data always makes apps better",
        "The app should only collect data it really needs to sell a ticket, so your contacts are not needed",
        "It is only a problem if the app is slow",
      ],
      answer: 1,
      why: "Selling a ticket does not need your contacts. Data minimisation means collecting the smallest amount of personal data that does the job, which also means less to lose in a data leak.",
    },
  },
  {
    kind: "predict",
    title: "Group by Station",
    tag: "Twist",
    theme: "city",
    mission:
      "The control room runs this SQL every morning. It joins trains to stations, then GROUP BY puts the rows for each station together, COUNT(*) counts them and SUM adds their riders. Predict the rows the query returns.",
    learn:
      "GROUP BY makes one result row per group. COUNT(*) counts the rows in the group and SUM(col) adds up a column. With an inner join, a station that has no trains never appears in the result.",
    hints: [
      "First do the join in your head: write each train's station name next to it. Train 104 goes to station 3, which is Park.",
      "Now group: list the trains for each station name. Market has trains 101, 103 and 106.",
      "Market: 3 trains, 40 + 25 + 15 = 80 riders. Do the same for Harbor and Park. Museum has no trains, so it has no row at all.",
    ],
    ai: {
      title: "Counts can still reveal people",
      body:
        "Publishing group totals instead of single rows is a common way to protect privacy. But a tiny group can give a person away: if a report says '1 student at stop X rode at 23:00', everyone who knows that student learns where they were. Statistics offices often hide or merge very small groups.",
      question: "A city publishes rider counts per station per hour. Which row is the biggest privacy risk?",
      options: ["A group with 1 rider", "A group with 500 riders", "A group with 0 riders"],
      answer: 0,
      why: "A group of one is really a single person's record. Privacy rules for open data often say: hide or merge groups below a minimum size before you publish.",
    },
    view: "text",
    lang: "sql",
    program:
      "SELECT stations.name, COUNT(*), SUM(trains.riders)\nFROM trains\nJOIN stations ON trains.station_id = stations.id\nGROUP BY stations.name\nORDER BY stations.name;",
    reference:
      'name_of = {}\nfor s in stations:\n    name_of[s["id"]] = s["name"]\ncount = {}\ntotal = {}\nfor t in trains:\n    name = name_of[t["station_id"]]\n    count[name] = count.get(name, 0) + 1\n    total[name] = total.get(name, 0) + t["riders"]\nfor name in sorted(count):\n    print(name, count[name], total[name])',
    ask: "table",
    question: "Fill in the rows the query returns (name, count, riders), sorted by name.",
    table: { cols: ["name", "count", "riders"], fill: [0, 1, 2] },
    vars: {
      trains: [
        { id: 101, station_id: 2, riders: 40 },
        { id: 102, station_id: 1, riders: 30 },
        { id: 103, station_id: 2, riders: 25 },
        { id: 104, station_id: 3, riders: 50 },
        { id: 105, station_id: 1, riders: 10 },
        { id: 106, station_id: 2, riders: 15 },
      ],
      stations: [
        { id: 1, name: "Harbor" },
        { id: 2, name: "Market" },
        { id: 3, name: "Park" },
        { id: 4, name: "Museum" },
      ],
    },
    ...(({ heights, objects }) => ({ heights, objects }))(trails({ moves: "E2 S2 E2" })),
  },
  {
    kind: "code",
    title: "Broken Departure Board",
    tag: "Debug",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "error"],
    mission:
      "The departure board should show how many trains stop at each station, like the SQL at the top. It has two bugs. First it crashes. When you fix that, it runs, but the counts do not match what the SQL would give. Find and fix both. Nano's road-following code at the bottom is fine.",
    learn:
      "Keys must match the data exactly: 'stationId' and 'station_id' are different keys. And a GROUP BY count adds 1 for every row of the table you are counting (here, every train), inside the loop over that table.",
    ...trails(
      {
        moves: "E3 S2 E3 N2 E2",
        vars: {
          stations: [
            { id: 11, name: "Harbor" },
            { id: 12, name: "Market" },
            { id: 13, name: "Museum" },
            { id: 14, name: "Zoo" },
          ],
          trains: [
            { name: "T1", station_id: 12 },
            { name: "T2", station_id: 11 },
            { name: "T3", station_id: 12 },
            { name: "T4", station_id: 14 },
            { name: "T5", station_id: 12 },
            { name: "T6", station_id: 11 },
          ],
        },
        out: ["Harbor 2", "Market 3", "Zoo 1"],
      },
      {
        moves: "S3 E4 S2",
        vars: {
          stations: [
            { id: 40, name: "Central" },
            { id: 41, name: "Airport" },
            { id: 42, name: "Park" },
          ],
          trains: [
            { name: "A1", station_id: 40 },
            { name: "A2", station_id: 41 },
            { name: "A3", station_id: 40 },
            { name: "A4", station_id: 40 },
            { name: "A5", station_id: 42 },
            { name: "A6", station_id: 41 },
            { name: "A7", station_id: 40 },
          ],
        },
        out: ["Airport 2", "Central 4", "Park 1"],
      },
      {
        moves: "E2 N3 E3",
        vars: {
          stations: [
            { id: 7, name: "Stadium" },
            { id: 8, name: "Library" },
            { id: 9, name: "Old_Town" },
            { id: 10, name: "Beach" },
          ],
          trains: [
            { name: "N1", station_id: 9 },
            { name: "N2", station_id: 9 },
            { name: "N3", station_id: 8 },
          ],
        },
        out: ["Library 1", "Old_Town 2"],
      },
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 16,
    starter:
      "# SELECT stations.name, COUNT(*) FROM trains\n# JOIN stations ON trains.station_id = stations.id\n# GROUP BY stations.name ORDER BY stations.name\n" +
      DEBUG("stationId", true),
    solution: DEBUG("station_id", false),
    mustFail: [
      // only the KeyError fixed: every station is still counted once
      DEBUG("station_id", true),
      // only the counting fixed: the key is still wrong
      DEBUG("stationId", false),
    ],
    hints: [
      "Run it and read the error: KeyError 'stationId'. Print trains[0] and compare its keys with the key the code asks for.",
      "Use t[\"station_id\"]. Then look at the line that adds 1 to counts: which loop is it in? It should run once for every TRAIN.",
      "Delete the counts line from the stations loop, and inside the trains loop, after name = ..., add  counts[name] = counts.get(name, 0) + 1.",
    ],
    ai: {
      title: "Apps talk in JSON",
      body:
        "When apps share data they usually send JSON, text like {\"station_id\": 12}. Both sides must agree on every key name, called a schema or API contract. If one app sends stationId and the other expects station_id, the data silently goes missing or the program crashes.",
      question: "Two teams keep breaking each other's apps by renaming JSON keys. What is the best fix?",
      options: [
        "Write down a shared schema for the JSON and test against it",
        "Use shorter key names",
        "Stop using keys and send plain lists",
      ],
      answer: 0,
      why: "A written schema (and tests that check it) is a contract both teams can rely on. Key names then change only on purpose, with everyone told in advance.",
    },
  },
  {
    kind: "code",
    title: "Junction Report",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "string", "algo"],
    mission:
      "Final report! Three tables: passengers (id, student), tickets (passenger, train) and trains (id, line, platform, price). Students pay half price (use //). Join all three, add up the revenue for each line, and print one JSON row for each train line, sorted by line name, exactly like {\"line\": \"Red\", \"revenue\": 120}. Then count tickets per platform and walk Nano down the track of the busiest platform to the flag. number() tells you the platform number Nano is standing on.",
    learn:
      "Real reports join several tables: build one dictionary index per table, then make one pass over the main table (tickets), grouping as you go. JSON text uses double quotes around every key and every text value.",
    ...BOSS_A,
    tests: [BOSS_B, BOSS_C],
    palette: ["F", "L", "R", "while", "if"],
    par: 26,
    solution: BOSS_JOIN(true) + JSON_PRINT + BUSIEST + TO_PLATFORM,
    mustFail: [
      // printing a Python dictionary is not JSON: it uses single quotes
      BOSS_JOIN(true) + DICT_PRINT + BUSIEST + TO_PLATFORM,
      // forgetting the passengers table: no student discount
      BOSS_JOIN(false) + JSON_PRINT + BUSIEST + TO_PLATFORM,
      // right report, but Nano just walks until the flag
      BOSS_JOIN(true) + JSON_PRINT + WALK,
    ],
    hints: [
      "Build an index for each table first: student[id] from passengers and train_of[id] from trains. Then loop over tickets once.",
      "For each ticket k: t = train_of[k[\"train\"]], fare = t[\"price\"], halve it with // if student[k[\"passenger\"]]. Add fare to revenue[t[\"line\"]] and 1 to riders[t[\"platform\"]]. print({...}) shows single quotes, which is not JSON, so build the text yourself.",
      "print('{\"line\": \"' + line + '\", \"revenue\": ' + str(revenue[line]) + '}') for line in sorted(revenue). Find busiest, the platform with the most riders, then  while number() != busiest: forward()  and right(), forward(), forward().",
    ],
    ai: {
      title: "Sharing your data between apps",
      body:
        "Your ticket history is personal data. Under the GDPR (EU, since 2018) and Thailand's PDPA, a company needs a lawful basis, such as your clear consent, before sharing it with another company, and you have the right to get a copy of your data. The GDPR's right to data portability lets you ask for it in a structured, machine-readable format, which in practice is often JSON or CSV.",
      question: "The ticket app wants to send your trip history as JSON to an advertising partner. What does it need first?",
      options: [
        "Nothing, because JSON is just text",
        "A lawful basis, such as your clear consent, and it must tell you about the sharing",
        "Only a faster server",
      ],
      answer: 1,
      why: "The file format does not matter: trip history is personal data. Sharing it needs a lawful basis like informed consent, and people must be told who gets their data and why.",
    },
  },
];
