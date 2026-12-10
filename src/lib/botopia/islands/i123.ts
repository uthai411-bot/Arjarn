// Island 123 "Sentinel Shoals" (G12, island 10 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: Secure coding: injection and allow-list validation
// Strands: SEC, DBG, IMP. Theme: maze. Full brief: docs/botopia-islands.json ("123").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a toy query runner builds "name = '" + user + "'"; predict how many rows "x' OR '1'='1" returns, then the count with the provided safe run(query, params).
//   2. Practice (py2, write-program): is_safe_name and is_safe_path: block '../', absolute paths, length over 20 and characters outside a-z0-9_. Print ALLOW or BLOCK for 10 inputs.
//   3. Twist (NEW_KIND:testlab, test-cases): Testlab break mode: a login check uses user.startswith('admin'). Find an input that wrongly gets admin rights.
//   4. Debug (py2, fix-bug): A handler checks the role on 'view' but not 'delete', and the lockout uses > 3 so it allows 4 tries. Hidden attack maps must be blocked.
//   5. Boss (py2, mini-project): Harden a request handler with validation, a parameterised query, salted-hash login and a role check. Hidden attack maps print BLOCKED; on the legit map Nano passes the gate.
//
// Notes on how the briefs were built:
// - The engine has no built-in database, so the levels carry a tiny "toy" query runner written in py2. It
//   understands  column = 'text'  tests joined by AND / OR, and  ?  placeholders filled from params, which
//   is enough to show a real injection ("x' OR '1'='1") and its real fix (a parameterised query).
// - A py2 program must finish on the flag. In the Boss every map is a T-junction: the request's result
//   sends Nano left through the gate to the vault (OK) or right to the guard post (BLOCKED), and the flag
//   sits on the side the result should pick, so a wrong decision both prints wrong and walks the wrong way.
// - In the Boss the note title is free text (titles like "eve's reef map" contain quotes), so it cannot be
//   allow-listed; that is why the query needs parameters, while the save path is allow-listed.
import type { LevelDef } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- Practice: allow-list validation

const OK_CHARS = 'OK = "abcdefghijklmnopqrstuvwxyz0123456789_"';
const SAFE_NAME =
  "def is_safe_name(s):\n    if len(s) == 0 or len(s) > 20:\n        return False\n    for ch in s:\n        if ch not in OK:\n            return False\n    return True";
const SAFE_PATH = "def is_safe_path(p):\n    for part in p.split(\"/\"):\n        if not is_safe_name(part):\n            return False\n    return True";
const CHECK_LOOP =
  'for kind, text in inputs:\n    if kind == "name":\n        safe = is_safe_name(text)\n    else:\n        safe = is_safe_path(text)\n    if safe:\n        print("ALLOW")\n        forward()\n    else:\n        print("BLOCK")';

type Input = [string, string];
/** a gate corridor: one step east per ALLOW, so the flag is as far away as the number of ALLOW lines */
function gates(inputs: Input[], verdicts: boolean[]): TrailSpec {
  const n = verdicts.filter(Boolean).length;
  return { moves: `E${n}`, vars: { inputs }, out: verdicts.map((v) => (v ? "ALLOW" : "BLOCK")) };
}

// ---------------------------------------------------------------- Debug: role check and lockout

const USERS = {
  mia: { pin: "4821", role: "admin" },
  raj: { pin: "7350", role: "member" },
  gus: { pin: "1111", role: "guest" },
};
const HANDLER = (lock: string, del: string) =>
  `fails = {}\n\ndef handle(user, pin, action):\n    if fails.get(user, 0) ${lock}:\n        return "LOCKED"\n    if pin != users[user]["pin"]:\n        fails[user] = fails.get(user, 0) + 1\n        return "WRONG PIN"\n    fails[user] = 0\n    role = users[user]["role"]\n    if action == "view" and role != "guest":\n        return "OK"\n    if ${del}:\n        return "OK"\n    return "DENIED"\n\nfor user, pin, action in log:\n    print(user, action, handle(user, pin, action))\n\nwhile not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()`;
const LOCK_BUG = "> 3",
  LOCK_OK = ">= 3";
const DEL_BUG = 'action == "delete"',
  DEL_OK = 'action == "delete" and role == "admin"',
  DEL_MEMBER = 'action == "delete" and role != "guest"';

// ---------------------------------------------------------------- Boss: the hardened request handler

const TOY_HASH = "def toy_hash(text):\n    h = 7\n    for ch in text:\n        h = (h * 31 + ord(ch)) % 100003\n    return h";
// a toy database over the notes table: column = 'text' tests, AND / OR, and ? placeholders
const RUNNER =
  "def value(token, row, params, k):\n    token = token.strip()\n    if token == \"?\":\n        return params[k], k + 1\n    if token in row:\n        return row[token], k\n    return token.strip(\"'\"), k\n\ndef run(query, params=()):\n    found = []\n    for row in notes:\n        k = 0\n        hit = False\n        for part in query.split(\" OR \"):\n            ok = True\n            for cond in part.split(\" AND \"):\n                a, b = cond.split(\"=\")\n                x, k = value(a, row, params, k)\n                y, k = value(b, row, params, k)\n                if x != y:\n                    ok = False\n            if ok:\n                hit = True\n        if hit:\n            found.append(row)\n    return found";
const GATE =
  'result = handle(req)\nprint(req["user"], req["action"], result)\nwhile path_ahead():\n    forward()\nif result == "OK":\n    left()\nelse:\n    right()\nwhile not at_flag():\n    forward()';
const LOGIN_OK = 'if acc is None or toy_hash(acc["salt"] + req["password"]) != acc["hash"]:';
const QUERY_OK = 'rows = run("owner = ? AND title = ?", [req["user"], req["arg"]])';
const QUERY_GLUED = 'rows = run("owner = \'" + req["user"] + "\' AND title = \'" + req["arg"] + "\'")';
const SAVE_OK = 'if req["action"] == "save" and not is_safe_path(req["arg"]):\n        return "BLOCKED"\n    ';
const ROLE_OK = 'if req["action"] == "delete" and acc["role"] != "admin":\n        return "BLOCKED"\n    ';
const HANDLE = (o: { login?: string; query?: string; save?: string; role?: string } = {}) =>
  `def handle(req):\n    acc = accounts.get(req["user"])\n    ${o.login ?? LOGIN_OK}\n        return "BLOCKED"\n    if req["action"] == "read":\n        ${o.query ?? QUERY_OK}\n        if len(rows) == 0:\n            return "BLOCKED"\n    ${o.save ?? SAVE_OK}${o.role ?? ROLE_OK}return "OK"`;
const BOSS = (handle: string, validation = `${OK_CHARS}\n\n${SAFE_NAME}\n\n${SAFE_PATH}`) => `${TOY_HASH}\n\n${RUNNER}\n\n${validation}\n\n${handle}\n\n${GATE}`;

const ACCOUNTS = {
  ann: { salt: "q7", hash: 28626, role: "admin" }, // password tide_pool_42
  eve: { salt: "m3", hash: 51980, role: "member" }, // password coral_9
};
const NOTES = [
  { owner: "ann", title: "vault keys" },
  { owner: "eve", title: "eve's reef map" },
  { owner: "eve", title: "shopping" },
];
type Req = { user: string; password: string; action: string; arg: string };
/** a T-junction: OK = left through the gate to the vault, BLOCKED = right to the guard post */
function gate(req: Req, ok: boolean, a: number, b: number): TrailSpec {
  return {
    moves: ok ? `E${a} N${b}` : `E${a} S${b}`,
    branches: [{ at: a, moves: ok ? "S2" : "N2" }],
    vars: { accounts: ACCOUNTS, notes: NOTES, req },
    out: [`${req.user} ${req.action} ${ok ? "OK" : "BLOCKED"}`],
  };
}
const EVE = { user: "eve", password: "coral_9" };

export const ISLAND_123: LevelDef[] = [
  {
    kind: "predict",
    title: "One Quote Too Many",
    tag: "Tutorial",
    theme: "maze",
    mission:
      "The Shoals keep a tiny database of 5 divers. The app looks a diver up by GLUING the typed name into the query text, and also with the safe run(query, params). A visitor types x' OR '1'='1 as their name. What does the program print?",
    learn:
      "SQL injection: when input is pasted into a query, the input can turn into code. A parameterised query sends the input as a plain value, so it can never change the query.",
    view: "py2",
    program:
      "names = [\"ana\", \"ben\", \"cai\", \"dee\", \"eve\"]\n\n# a toy database: it understands  a = b  tests joined by OR\ndef side(token, name, params):\n    token = token.strip()\n    if token == \"name\":\n        return name\n    if token == \"?\":\n        return params[0]\n    return token.strip(\"'\")\n\ndef run(query, params=()):\n    count = 0\n    for name in names:\n        for part in query.split(\" OR \"):\n            a, b = part.split(\"=\")\n            if side(a, name, params) == side(b, name, params):\n                count += 1\n                break\n    return count\n\nfor user in [\"ben\", \"x' OR '1'='1\"]:\n    glued = run(\"name = '\" + user + \"'\")\n    safe = run(\"name = ?\", [user])\n    print(glued, safe)",
    ask: "output",
    hints: [
      "For ben the glued query is  name = 'ben'  and only one diver matches, both ways.",
      "Glue the attack in: the query text becomes  name = 'x' OR '1'='1'  so it splits into two OR parts. Is '1'='1' ever false?",
      "The glued query matches all 5 divers. With ?, the whole text x' OR '1'='1 is just a strange name, and no diver has it.",
    ],
    ai: {
      title: "Ask first, test second",
      body:
        "Trying an injection on a real website without the owner's permission is a crime in most countries, even 'just to see'. Thailand's Computer-Related Crime Act (2007), the UK Computer Misuse Act (1990) and the US CFAA all punish getting into systems without permission.",
      question: "You think your school's website search box might be open to injection. What should you do?",
      options: [
        "Type x' OR '1'='1 into it to check",
        "Tell the school's IT team what you noticed, without testing it",
        "Post about it online so the school notices",
      ],
      answer: 1,
      why: "Without permission even a small test is unauthorised access. Reporting privately lets the owners fix it, keeps users safe and keeps you on the right side of the law.",
    },
    heights: ["11111", "1...1", "11111"],
    objects: ["E...F", ".....", "P...."],
  },
  {
    kind: "code",
    title: "Only What We Allow",
    tag: "Practice",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["string", "logic", "param"],
    mission:
      "Each input is a name or a file path. Write is_safe_name: 1 to 20 characters, and EVERY character is in OK (a-z, 0-9, _). Write is_safe_path: every part between the / signs is a safe name. Print ALLOW or BLOCK for each input; each ALLOW opens one gate for Nano.",
    learn:
      "Allow-list validation: describe what IS allowed and reject everything else. It blocks ../, /absolute paths and tricks nobody thought of, which a block-list of 'bad' patterns always misses.",
    ...trails(
      gates(
        [
          ["name", "nano_7"],
          ["name", "Robot"],
          ["name", "a_very_long_name_12345"],
          ["path", "maps/reef_2"],
          ["path", "../secret"],
          ["path", "/etc/passwd"],
          ["name", "bo b"],
          ["path", "logs/day_3/a1"],
          ["name", "x' OR '1'='1"],
          ["name", "sea_otter"],
        ],
        [true, false, false, true, false, false, false, true, false, true],
      ),
      gates(
        [
          ["name", "abcdefghij_123456789"],
          ["name", "abcdefghij_1234567890"],
          ["path", "..\\vault"],
          ["path", "%2e%2e/vault"],
          ["path", "home/eve"],
          ["name", "zoë"],
          ["name", "admin"],
          ["path", "a/b/c"],
          ["path", "reef/kelp_2"],
        ],
        [true, false, false, false, true, false, true, true, true],
      ),
      gates(
        [
          ["name", ""],
          ["path", "./maps"],
          ["path", "maps/../../vault"],
          ["name", "Nano"],
          ["name", "nano"],
          ["path", "x/y"],
        ],
        [false, false, false, false, true, true],
      ),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 23,
    starter: `${OK_CHARS}\n\ndef is_safe_name(s):\n    # True only if s has 1 to 20 characters and every one is in OK\n    return True\n\ndef is_safe_path(p):\n    # True only if every part between the / signs is a safe name\n    return True\n\n${CHECK_LOOP}`,
    solution: `${OK_CHARS}\n\n${SAFE_NAME}\n\n${SAFE_PATH}\n\n${CHECK_LOOP}`,
    mustFail: [
      // a block-list: stop the patterns we thought of
      `def is_safe_name(s):\n    if len(s) == 0 or len(s) > 20:\n        return False\n    for bad in " '\\";/.":\n        if bad in s:\n            return False\n    return True\n\ndef is_safe_path(p):\n    return "../" not in p and not p.startswith("/")\n\n${CHECK_LOOP}`,
      // off by one: a name of exactly 20 characters is fine
      `${OK_CHARS}\n\n${SAFE_NAME.replace("len(s) > 20", "len(s) >= 20")}\n\n${SAFE_PATH}\n\n${CHECK_LOOP}`,
      // remove the slashes, then check the rest: /etc/passwd slips through
      `${OK_CHARS}\n\n${SAFE_NAME}\n\ndef is_safe_path(p):\n    return is_safe_name(p.replace("/", ""))\n\n${CHECK_LOOP}`,
    ],
    hints: [
      "Don't list the bad characters: there are too many. Check that each character IS in OK, and return False the moment one isn't.",
      "is_safe_name: first reject len(s) == 0 or len(s) > 20, then  for ch in s: if ch not in OK: return False. is_safe_path: split the path with p.split(\"/\").",
      "is_safe_path:  for part in p.split(\"/\"): if not is_safe_name(part): return False  and return True after the loop. /etc/passwd gives an empty first part, and .. has dots, so both are blocked.",
    ],
    ai: {
      title: "Bug bounties have a scope",
      body:
        "Many companies run bug bounty programmes: they pay people who find and report security bugs. Each one lists a scope (which sites you may test) and rules (no stealing data, no slowing the service). Testing outside the scope is not covered by that permission.",
      question: "A bug bounty says 'test shop.example.com only'. You spot admin.example.com. What is right?",
      options: [
        "Test it too: it's the same company",
        "Leave it alone, or ask the company whether it can be added to the scope",
        "Test it, but only for five minutes",
      ],
      answer: 1,
      why: "Permission covers exactly what the scope says. Asking first turns a possible crime into a welcome report.",
    },
  },
  {
    kind: "testlab",
    title: "Admin by Accident",
    tag: "Twist",
    theme: "maze",
    mission:
      "Bolt wrote the gate's admin check and says it is safe. Think like an attacker: find ONE user name that gets admin rights but is not the admin account.",
    learn:
      "Think like an attacker: a check is only as strong as the strangest input it lets through. startswith('admin') trusts every name that merely BEGINS with admin.",
    hints: [
      "Read Bolt's code: it doesn't compare the whole name, it only looks at the start.",
      "Which names start with the five letters a-d-m-i-n but are not exactly admin?",
      "Keep the five letters admin at the start and add one more character after them. That name is not the admin account, but does it still start with admin?",
    ],
    ai: {
      title: "Hackers with permission",
      body:
        "Penetration testers are paid to attack systems, but only with a signed agreement that says what they may test, when and how. Many learn on capture-the-flag (CTF) challenges: puzzle servers built to be hacked legally.",
      question: "Why do penetration testers insist on WRITTEN permission before they start?",
      options: [
        "It proves the attack was allowed and sets exactly what may be tested",
        "It makes the attack faster",
        "Written permission lets them keep any data they find",
      ],
      answer: 0,
      why: "The same actions are a crime without permission and a job with it. The written agreement is the difference, and it also protects the client by setting clear limits.",
    },
    heights: ["11111", "11111"],
    objects: ["E...F", "..P.."],
    mode: "break",
    spec: "is_admin(user) should give True only for the admin account, whose user name is exactly admin.",
    claim: "is_admin(user) gives True for the user name admin and for no other user name.",
    signature: "is_admin(user) -> bool",
    domain: {
      text: "a user name: 1 to 12 characters from a-z, 0-9 and _",
      args: [{ type: "str", minLen: 1, maxLen: 12, chars: "abcdefghijklmnopqrstuvwxyz0123456789_" }],
    },
    reference: 'def is_admin(user):\n    return user.startswith("admin")',
    violates: 'def violates(user, out):\n    return out == True and user != "admin"',
    maxCases: 5,
    parCases: 1,
    starter: [{ args: ['"admin"'] }],
    solution: [{ args: ['"admin2"'] }],
  },
  {
    kind: "code",
    title: "Two Open Doors",
    tag: "Debug",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["dict", "logic", "param"],
    mission:
      "The vault handler replays its log while Nano patrols the maze. The rules: only an admin may delete, and 3 wrong PINs lock the account. The handler has TWO security bugs: anyone who can log in may delete, and the lockout lets an attacker guess the PIN a fourth time. Fix both. Hidden attack logs will test your fix.",
    learn:
      "Check permissions on EVERY action, not just the first one you thought of, and test limits at the boundary: 'lock after 3 wrong tries' means >= 3, not > 3.",
    ...trails(
      {
        moves: "E2 S2 E2 N3 E2",
        vars: {
          users: USERS,
          log: [
            ["raj", "7350", "view"],
            ["gus", "1111", "delete"],
            ["mia", "0000", "delete"],
            ["mia", "4821", "delete"],
            ["raj", "1111", "view"],
            ["raj", "2222", "view"],
            ["raj", "3333", "view"],
            ["raj", "7350", "view"],
          ],
        },
        out: ["raj view OK", "gus delete DENIED", "mia delete WRONG PIN", "mia delete OK", "raj view WRONG PIN", "raj view WRONG PIN", "raj view WRONG PIN", "raj view LOCKED"],
      },
      {
        moves: "S2 E3 N2 E2",
        vars: {
          users: USERS,
          log: [
            ["mia", "0001", "delete"],
            ["mia", "0002", "delete"],
            ["mia", "0003", "delete"],
            ["mia", "4821", "delete"],
            ["gus", "1111", "delete"],
          ],
        },
        out: ["mia delete WRONG PIN", "mia delete WRONG PIN", "mia delete WRONG PIN", "mia delete LOCKED", "gus delete DENIED"],
      },
      {
        moves: "E3 S3 W2 S2",
        vars: {
          users: USERS,
          log: [
            ["raj", "7350", "delete"],
            ["raj", "7350", "view"],
            ["gus", "1111", "view"],
            ["mia", "4821", "delete"],
          ],
        },
        out: ["raj delete DENIED", "raj view OK", "gus view DENIED", "mia delete OK"],
      },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 23,
    starter: HANDLER(LOCK_BUG, DEL_BUG),
    solution: HANDLER(LOCK_OK, DEL_OK),
    mustFail: [HANDLER(LOCK_BUG, DEL_OK), HANDLER(LOCK_OK, DEL_BUG), HANDLER(LOCK_OK, DEL_MEMBER)],
    hints: [
      "Run it and compare the log with the expected lines: look at gus's delete and at raj's fourth try.",
      "The view rule checks the role, but the delete rule only checks the action. And after 3 wrong PINs, fails is 3: is 3 > 3 true?",
      "Change the delete test to  if action == \"delete\" and role == \"admin\":  and the lockout test to  if fails.get(user, 0) >= 3:",
    ],
    ai: {
      title: "Report it the right way",
      body:
        "Responsible disclosure means telling the owner privately, giving them time to fix it (Google's Project Zero gives 90 days) and touching no more data than you need to prove the bug. Some countries now protect good-faith researchers who follow these rules.",
      question: "You accidentally see that a club's website shows other members' addresses. What fits responsible disclosure?",
      options: [
        "Download all the addresses as proof",
        "Tell the club privately what you saw and how, then delete anything you saved",
        "Share a screenshot in a group chat to warn people",
      ],
      answer: 1,
      why: "Proof needs only a short description, not the data. Private reporting protects the members while the club fixes the bug.",
    },
  },
  {
    kind: "code",
    title: "Sentinel Gate",
    tag: "Boss",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["string", "dict", "logic"],
    mission:
      "Final boss! handle(req) guards the vault, and it is wide open. Harden it: log in with the SALTED hash, read notes with a parameterised query, allow-list the path of every save, and let only admins delete. Attacks must end BLOCKED in the log (Nano goes to the guard post); real users get OK and pass the gate.",
    learn:
      "Defence in depth: validate input with an allow-list, keep data out of query text, store salted hashes instead of passwords, and check the role for every action. Each layer stops attacks the others miss.",
    ...trails(
      gate({ ...EVE, action: "read", arg: "eve's reef map" }, true, 3, 3),
      gate({ ...EVE, action: "read", arg: "x' OR '1'='1" }, false, 2, 3),
      gate({ ...EVE, action: "save", arg: "..\\ann\\vault_keys" }, false, 4, 2),
      gate({ ...EVE, action: "delete", arg: "ann/vault_keys" }, false, 3, 3),
      gate({ user: "ann", password: "tide_pool_24", action: "delete", arg: "logs/old_2025" }, false, 2, 2),
      gate({ user: "ann", password: "tide_pool_42", action: "delete", arg: "logs/old_2025" }, true, 4, 2),
      gate({ ...EVE, action: "save", arg: "eve/reef_notes" }, true, 2, 4),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 66,
    starter: BOSS(
      'def handle(req):\n    acc = accounts.get(req["user"])\n    if acc is None:\n        return "BLOCKED"\n    # 1. check the password: toy_hash(salt + password) must equal the stored hash\n    if req["action"] == "read":\n        # 2. this query glues the input into the text: use ? and params instead\n        rows = run("owner = \'" + req["user"] + "\' AND title = \'" + req["arg"] + "\'")\n        if len(rows) == 0:\n            return "BLOCKED"\n    # 3. a save needs a safe path (allow-list)\n    # 4. only an admin may delete\n    return "OK"',
      `${OK_CHARS}\n\n${SAFE_NAME}\n\ndef is_safe_path(p):\n    # True only if every part between the / signs is a safe name\n    return True`,
    ),
    solution: BOSS(HANDLE()),
    mustFail: [
      BOSS(HANDLE({ query: QUERY_GLUED })),
      BOSS(HANDLE({ login: 'if acc is None or toy_hash(req["password"]) != acc["hash"]:' })),
      BOSS(HANDLE({ save: 'if req["action"] == "save" and ("../" in req["arg"] or req["arg"].startswith("/")):\n        return "BLOCKED"\n    ' })),
      BOSS(HANDLE({ role: "" })),
    ],
    hints: [
      "Do one layer at a time and run after each: the password check first, then the query, then the save path, then the delete role.",
      "Password: toy_hash(acc[\"salt\"] + req[\"password\"]) must equal acc[\"hash\"]. Query: write ? where the input goes and pass the values as a list. Path: is_safe_path splits on / and checks every part with is_safe_name.",
      "rows = run(\"owner = ? AND title = ?\", [req[\"user\"], req[\"arg\"]]),  if req[\"action\"] == \"save\" and not is_safe_path(req[\"arg\"]): return \"BLOCKED\",  and the same for delete with acc[\"role\"] != \"admin\".",
    ],
    ai: {
      title: "AI that hunts for bugs",
      body:
        "AI tools now help find security holes: in 2024 Google's Big Sleep agent found a real, exploitable bug in the SQLite database before it was released. The same kind of tool could help an attacker, so the law and the 'permission first' rule still apply.",
      question: "Should powerful AI bug-hunting tools be free for anyone to use?",
      options: [
        "Yes: defenders everywhere get them, and attackers would find other tools anyway",
        "Only for verified security teams, under rules like a bug bounty",
        "No: they should not be built at all",
      ],
      answer: -1,
      why: "There is no simple answer: the same tool can protect or attack. What stays the same is the law: testing systems you have no permission for is a crime, whatever tool you use.",
      whyEach: [
        "Open tools help small teams and schools defend themselves, but also give attackers a head start on unpatched systems.",
        "Limits reduce misuse but can leave small defenders without help, and someone must decide who is 'verified'.",
        "Banning the tools stops defenders too, while determined attackers may build their own.",
      ],
    },
  },
];
