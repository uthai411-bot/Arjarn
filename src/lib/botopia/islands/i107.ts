// Island 107 "Hash Hollow" (G11, island 5 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Hash tables from scratch, and storing passwords as salted hashes
// Strands: ALG, SEC, PRG. Theme: maze. Full brief: docs/botopia-islands.json ("107").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: h(word) = sum of ord values % 8 for 5 cave names. Predict each bucket and spot the collision.
//   2. Practice (py2, fill-gap): buckets is a list of 8 lists of [key, value]. Fill put (update if present) and get (None if missing); answer 5 lookups.
//   3. Twist (py2, write-program): Put 40 words into tables using len(w) % 8 and (h * 31 + ord(c)) % 8; print bucket sizes and the longest chain for each.
//   4. Debug (NEW_KIND:testlab, test-cases): Testlab kill mode: write put/get cases that kill 3 broken tables (resize keeps % 8, duplicate key appended, get on missing crashes).
//   5. Boss (py2, mini-project): With the provided toy_hash(text), register users as (salt, toy_hash(salt + password)). Print login results and show two users with the same password get different stored hashes; on a correct login Nano enters the vault.
import type { LevelDef } from "../levels.ts";
import { trail, trails } from "./trail.ts";

const WALK = "while not at_flag():\n    forward()";

/** the tutorial's hash: add up the letter codes, keep the remainder after dividing by 8 */
const H_SUM = "def h(key):\n    total = 0\n    for c in key:\n        total += ord(c)\n    return total % 8";

// ---------------------------------------------------------------- Practice: put and get
const TABLE_TOP = `buckets = [[] for i in range(8)]\n\n${H_SUM}`;
const PUT_OK = "def put(key, value):\n    b = buckets[h(key)]\n    for pair in b:\n        if pair[0] == key:\n            pair[1] = value\n            return\n    b.append([key, value])";
const GET_OK = "def get(key):\n    for pair in buckets[h(key)]:\n        if pair[0] == key:\n            return pair[1]\n    return None";
const TABLE_RUN = `for item in items:\n    put(item[0], item[1])\nfor q in asks:\n    print(q, get(q))\n${WALK}`;
const table = (put: string, get: string) => `${TABLE_TOP}\n\n${put}\n\n${get}\n\n${TABLE_RUN}`;

// ---------------------------------------------------------------- Twist: good and bad hash functions
const CAVE_WORDS =
  "cave bat moss rock drip echo lamp rope map gem ore pit tunnel torch stalactite shaft ladder path wall door key lock vault hall stone dust root pool mud owl ant fern coal iron gold salt clay sand mine cart".split(" ");
const FRUIT_WORDS =
  "apple pear fig lime kiwi plum date grape melon peach berry mango lemon olive guava cherry papaya banana orange quince nut bean pea corn rice oat rye kale leek yam okra beet carrot onion garlic pineapple radish celery squash pepper".split(" ");
const BY_LENGTH = "def by_length(w):\n    return len(w) % 8";
const poly = (step: string) => `def poly(w):\n    h = 0\n    for c in w:\n        ${step}\n    return h`;
const REPORT = "def report(f):\n    sizes = [0] * 8\n    for w in words:\n        sizes[f(w)] += 1\n    print(sizes, max(sizes))";
const twist = (step: string, byLength = BY_LENGTH) => `${byLength}\n\n${poly(step)}\n\n${REPORT}\n\nreport(by_length)\nreport(poly)\n${WALK}`;

// ---------------------------------------------------------------- Debug: a growing table (Test Lab)
// Adapted from the brief: the keys are whole numbers (bucket = key % number of buckets) instead of words,
// so a child can work out buckets in their head and spend the level on choosing tests, not on adding ord codes.
const LAB_TOP =
  "def lookup(keys, query):\n    buckets = [[] for j in range(8)]\n    count = 0\n    for i in range(len(keys)):\n        key = keys[i]\n        b = buckets[key % len(buckets)]";
const LAB_PUT_OK =
  "        found = False\n        for pair in b:\n            if pair[0] == key:\n                pair[1] = i\n                found = True\n        if not found:\n            b.append([key, i])\n            count += 1";
const LAB_PUT_DUP = "        b.append([key, i])\n        count += 1";
const labGrow = (slot: string) =>
  `        if count > len(buckets) * 2 // 3:\n            bigger = [[] for j in range(len(buckets) * 2)]\n            for old in buckets:\n                for pair in old:\n                    bigger[pair[0] % ${slot}].append(pair)\n            buckets = bigger`;
const LAB_GET_OK = "    for pair in buckets[query % len(buckets)]:\n        if pair[0] == query:\n            return pair[1]\n    return None";
const LAB_GET_CRASH = "    b = buckets[query % len(buckets)]\n    n = 0\n    while b[n][0] != query:\n        n += 1\n    return b[n][1]";
const lab = (put: string, slot: string, get: string) => `${LAB_TOP}\n${put}\n${labGrow(slot)}\n${get}`;

// ---------------------------------------------------------------- Boss: the salted password vault
const TOY_HASH = "def toy_hash(text):\n    h = 7\n    for c in text:\n        h = (h * 31 + ord(c)) % 100003\n    return h";
const REGISTER = (stored: string) => `store = {}\nfor s in signups:\n    store[s[0]] = (s[1], ${stored})\n    print(s[0], store[s[0]][1])`;
const LOGIN_OK = "def login(user, password):\n    if user not in store:\n        return False\n    salt, saved = store[user]\n    return toy_hash(salt + password) == saved";
const TRY_ALL = `for t in tries:\n    ok = login(t[0], t[1])\n    print(t[0], ok)\n    if t[0] == "nano" and ok:\n        ${WALK.replace("\n", "\n        ")}`;
const vault = (stored: string, login: string) => `${TOY_HASH}\n\n${REGISTER(stored)}\n\n${login}\n\n${TRY_ALL}`;

export const ISLAND_107: LevelDef[] = [
  {
    kind: "predict",
    title: "Which Cave?",
    tag: "Tutorial",
    theme: "maze",
    mission:
      "Welcome to Hash Hollow! Every animal gets a cave numbered 0 to 7, picked by a hash function: add up the letter codes, then keep the remainder after dividing by 8. Read the program and type exactly what it prints. One animal finds its cave already taken: spot the collision!",
    learn:
      "A hash function turns a key into a bucket number. The same key always gives the same bucket, but two different keys can land in the same bucket: that is a collision.",
    view: "py2",
    program: `${H_SUM}\n\ncaves = ["owl", "ant", "elk", "bat", "cub"]\nseen = {}\nfor cave in caves:\n    b = h(cave)\n    if b in seen:\n        print(cave, b, "collides with", seen[b])\n    else:\n        seen[b] = cave\n        print(cave, b)`,
    ask: "output",
    ...trail({ moves: "E2 S2 E2 N2 E2" }),
    hints: [
      "ord(\"a\") is 97, ord(\"b\") is 98, and so on up to ord(\"z\") = 122. h adds them up and keeps total % 8.",
      "Shortcut: 97 % 8 is 1, so each letter counts as its place in the alphabet, mod 8 (a = 1, b = 2, ... h = 0, i = 1 ...). Add those and take % 8 again.",
      "owl: o = 7, w = 7, l = 4, total 18, and 18 % 8 = 2. The others give ant 3, elk 4, bat 7. Now work out cub and check whether bucket 2 is already in seen.",
    ],
    ai: {
      title: "Sites should never keep your password",
      body:
        "A good website does not save your password itself. It saves a hash of it: a scrambled fingerprint that is easy to compute but cannot be run backwards to get the password. An attacker who steals it can only guess passwords and compare. When you log in, it hashes what you typed and compares fingerprints.",
      question: "You click 'Forgot password' and a site emails you your old password in plain text. What does that tell you?",
      options: [
        "The site is extra helpful and safe",
        "Your email account has been hacked",
        "The site stores your password in a form it can read back, so a data breach would expose it",
      ],
      answer: 2,
      why: "A site that only keeps a hash cannot tell you your password. It can only let you set a new one. Emailing the old one means it is stored readably, which is a red flag.",
    },
  },
  {
    kind: "code",
    title: "Locker Lookup",
    tag: "Practice",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["list", "algo", "param"],
    mission:
      "The maze keeps its lockers in a home-made hash table: buckets is a list of 8 lists, and each bucket holds [key, value] pairs. Fill in put (if the key is already there, change its value; otherwise add a new pair) and get (give the value, or None if the key is missing). The program then answers 5 lookups.",
    learn:
      "Chaining: each bucket is a small list. put and get only search ONE bucket, h(key), so as long as the buckets stay short, a lookup takes about the same time however many keys the table holds: O(1) on average.",
    ...trails(
      { moves: "E6", vars: { items: [["owl", 3], ["cub", 5], ["bat", 1], ["owl", 9], ["ant", 4]], asks: ["owl", "cub", "bat", "elk", "ant"] }, out: ["owl 9", "cub 5", "bat 1", "elk None", "ant 4"] },
      { moves: "S5", vars: { items: [["gem", 2], ["ore", 7], ["map", 6], ["gem", 8], ["key", 1]], asks: ["ore", "gem", "rope", "key", "map"] }, out: ["ore 7", "gem 8", "rope None", "key 1", "map 6"] },
      {
        moves: "W4",
        vars: { items: [["moss", 1], ["rock", 2], ["drip", 3], ["rock", 4], ["echo", 5], ["moss", 6]], asks: ["moss", "rock", "lamp", "drip", "echo"] },
        out: ["moss 6", "rock 4", "lamp None", "drip 3", "echo 5"],
      },
    ),
    palette: ["F", "while"],
    par: 24,
    starter: table(
      "def put(key, value):\n    b = buckets[h(key)]\n    # 1. look through b: if a pair has this key, change its value and return\n    # 2. if not, add [key, value] to the end of b\n    pass",
      "def get(key):\n    # look through the pairs in buckets[h(key)] for this key\n    return None",
    ),
    solution: table(PUT_OK, GET_OK),
    mustFail: [
      // never updates: a second put of "owl" adds a new pair, and get still finds the old one first
      table("def put(key, value):\n    buckets[h(key)].append([key, value])", GET_OK),
      // no chaining: one pair per bucket, so a collision throws the old key away
      table("def put(key, value):\n    buckets[h(key)] = [[key, value]]", GET_OK),
      // a missing key gives 0 instead of None
      table(PUT_OK, "def get(key):\n    for pair in buckets[h(key)]:\n        if pair[0] == key:\n            return pair[1]\n    return 0"),
    ],
    hints: [
      "Both functions start the same way: find the one bucket for this key with buckets[h(key)], then loop over its pairs. pair[0] is the key and pair[1] is the value.",
      "In put, when pair[0] == key, set pair[1] = value and return straight away. Only if the loop finishes without finding it do you append. In get, return pair[1] when you find the key.",
      "put: for pair in b: if pair[0] == key: pair[1] = value; return. After the loop: b.append([key, value]). get: the same loop returns pair[1], and after the loop return None.",
    ],
    ai: {
      title: "When the vault is stolen",
      body:
        "In 2012 millions of LinkedIn password hashes leaked online. They were hashed WITHOUT a salt, so attackers could look common passwords up in ready-made tables, and many were cracked within days.",
      question: "A site you use announces a data breach. What is the best first step?",
      options: [
        "Change that password, and change it anywhere else you used the same one",
        "Nothing, because the passwords were hashed",
        "Delete your email account",
      ],
      answer: 0,
      why: "Hashes can often be cracked, especially for common passwords. Change it on that site and on every site where you reused it, because attackers try leaked passwords everywhere.",
    },
  },
  {
    kind: "code",
    title: "Crowded Corridors",
    tag: "Twist",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["list", "string", "algo", "param"],
    mission:
      "Are all hash functions equally good? Test two on a list called words (40 words). by_length(w) is len(w) % 8. poly(w) starts h at 0 and, for every letter c, sets h = (h * 31 + ord(c)) % 8. For each one, count how many words land in each of the 8 buckets and print the list of sizes and the longest chain, like  [3, 6, 4, 5, 7, 2, 8, 5] 8. by_length first.",
    learn:
      "A hash table is only fast if the hash spreads keys evenly. Lookup time is the length of a chain, so a bad hash that piles keys into a few buckets turns O(1) lookups into O(n) searches.",
    ...trails(
      { moves: "E7", vars: { words: CAVE_WORDS }, out: ["[0, 0, 1, 9, 24, 4, 2, 0] 24", "[5, 2, 9, 4, 7, 7, 2, 4] 9"] },
      { moves: "S6", vars: { words: FRUIT_WORDS }, out: ["[0, 1, 0, 6, 12, 10, 11, 0] 12", "[3, 5, 8, 7, 3, 4, 7, 3] 8"] },
    ),
    palette: ["F", "while"],
    par: 16,
    starter: `# 1. write by_length(w) and poly(w): each returns a bucket from 0 to 7\n# 2. write report(f): count the words in each bucket using f, then print(sizes, max(sizes))\n# 3. call report(by_length), then report(poly)\n\n${WALK}`,
    solution: twist("h = (h * 31 + ord(c)) % 8"),
    mustFail: [
      // the tutorial's sum of letter codes, not the polynomial hash
      twist("h = (h + ord(c)) % 8"),
      // % binds tighter than +, so h grows huge and sizes[f(w)] is out of range
      twist("h = h * 31 + ord(c) % 8"),
      // forgets % 8 in by_length: "stalactite" and "pineapple" have more than 7 letters, so the bucket is out of range
      twist("h = (h * 31 + ord(c)) % 8", "def by_length(w):\n    return len(w)"),
    ],
    hints: [
      "Write the two hash functions first. In poly, h must start at 0 inside the function, so every word starts fresh. Mind the brackets: % 8 belongs to the whole (h * 31 + ord(c)).",
      "Pass a function as an input: report(f) can call f(w). Inside, sizes = [0] * 8 gives eight zero counters, and sizes[f(w)] += 1 counts one word.",
      "def report(f): sizes = [0] * 8; for w in words: sizes[f(w)] += 1; then print(sizes, max(sizes)). Finish with report(by_length) and report(poly), then walk to the flag.",
    ],
    ai: {
      title: "Checking a password without sending it",
      body:
        "Have I Been Pwned lets you check whether a password appeared in a breach. Your device hashes the password and sends only the first 5 characters of the hash: a bucket. The site sends back every leaked hash in that bucket, and your device looks for a match itself.",
      question: "Why send only the first 5 characters of the hash?",
      options: [
        "It is faster to type",
        "The site never learns your password or even its full hash, because hundreds of hashes share each bucket",
        "Longer hashes are not allowed on the internet",
      ],
      answer: 1,
      why: "This is called k-anonymity. Your password hides in a crowded bucket, so the checker can help you without ever knowing which password you checked.",
    },
  },
  {
    kind: "testlab",
    title: "Broken Tables",
    tag: "Debug",
    theme: "maze",
    mission:
      "Three robots built hash tables that grow when they get full, and each one has a bug. Write tests (keys, a query and the right answer) that catch all three broken tables.",
    learn:
      "Good tests aim at the tricky moments: a key that appears twice, a key that is missing, and the moment the table grows. A table that grows must move every key to its NEW bucket.",
    heights: ["11111", "11111", "11111"],
    objects: ["E....", ".....", "..P.."],
    mode: "kill",
    spec:
      "lookup(keys, query) puts each key into a new hash table, with the key's position in the list as its value, so in [4, 9, 4] the key 4 ends with the value 2. Then it returns the value stored for query, or None if query was never put. The table starts with 8 buckets (bucket = key % number of buckets) and doubles to 16 buckets, moving every key, once it holds more than 5 different keys.",
    signature: "lookup(keys, query) -> int or None",
    domain: {
      text: "keys: a list of up to 8 whole numbers from 0 to 99; query: a whole number from 0 to 99",
      args: [
        { type: "list", min: 0, max: 99 },
        { type: "int", min: 0, max: 99, edges: [8, 16] },
      ],
    },
    reference: lab(LAB_PUT_OK, "len(bigger)", LAB_GET_OK),
    mutants: [
      {
        code: lab(LAB_PUT_OK, "8", LAB_GET_OK),
        hint: "One table still uses % 8 when it moves keys into 16 buckets. Put 6 or more different keys, with a key where key % 16 is 8 or more (like 9 or 30) near the start, then look that key up.",
      },
      { code: lab(LAB_PUT_DUP, "len(bigger)", LAB_GET_OK), hint: "One table adds a second pair when a key comes again, instead of changing the value. Put the same key twice and look it up." },
      { code: lab(LAB_PUT_OK, "len(bigger)", LAB_GET_CRASH), hint: "One table crashes when the key is not there. Look up a key you never put in." },
    ],
    maxCases: 6,
    parCases: 2,
    solution: [
      { args: ["[]", "4"], want: "None" },
      { args: ["[8, 8, 1, 2, 3, 4, 5]", "8"], want: "1" },
    ],
    starter: [{ args: ["[3, 11]", "11"], want: "1" }],
    hints: [
      "Each broken table fails at a different moment. Think about three of them: a key that comes twice, a key that was never put, and a table that has just grown.",
      "A missing query catches one robot. A repeated key catches another. For the third, use at least 6 different keys so the table grows, and look up a key whose bucket changes, like 8 (8 % 8 is 0, but 8 % 16 is 8).",
      "Two tests are enough: keys [] with query 4 gives None, and keys [8, 8, 1, 2, 3, 4, 5] with query 8 gives 1 (8 came twice, the table grew, and 8 must still be found).",
    ],
    ai: {
      title: "One leak, many doors",
      body:
        "Attackers take email and password pairs from one breach and try them automatically on thousands of other sites. This is called credential stuffing, and it works because many people reuse passwords.",
      question: "Your gaming site stores passwords perfectly. Why can reusing its password still be risky?",
      options: [
        "Reused passwords get shorter over time",
        "Hash functions stop working on reused passwords",
        "If any OTHER site you used it on leaks it, attackers can try it on the gaming site too",
      ],
      answer: 2,
      why: "Your account is only as safe as the weakest site that knows the same password. A password manager makes a different strong password for every site easy.",
    },
  },
  {
    kind: "code",
    title: "The Salted Vault",
    tag: "Boss",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["dict", "tuple", "string", "param"],
    mission:
      "Build the vault's login system. signups holds [user, salt, password] lists. Store each user in a dictionary as (salt, toy_hash(salt + password)), never the password itself, and print the user and their stored hash. Then check every [user, password] in tries and print the user and True or False (an unknown user is False). When nano logs in correctly, walk Nano into the vault.",
    learn:
      "Store a salted hash, never the password: save (salt, hash(salt + password)). To log in, hash the typed password with the same salt and compare. Two users with the same password get different hashes, because their salts differ.",
    ...trails(
      {
        moves: "E8",
        vars: {
          signups: [["mia", "q7", "sun42"], ["leo", "z3", "sun42"], ["ivy", "k9", "moonlit"], ["nano", "v1", "gear5"]],
          tries: [["mia", "sun42"], ["leo", "sun24"], ["eve", "sun42"], ["nano", "gear5"]],
        },
        out: ["mia 79318", "leo 59659", "ivy 69297", "nano 25718", "mia True", "leo False", "eve False", "nano True"],
      },
      {
        moves: "N5",
        vars: {
          signups: [["ada", "p2", "hunter2"], ["bob", "r8", "hunter2"], ["nano", "m4", "bolt77"]],
          tries: [["bob", "hunter2"], ["nano", "bolt7"], ["ada", "Hunter2"], ["nano", "bolt77"]],
        },
        out: ["ada 38585", "bob 74085", "nano 52792", "bob True", "nano False", "ada False", "nano True"],
      },
      {
        moves: "W6",
        vars: {
          signups: [["kai", "s5", "maze"], ["zoe", "t6", "maze"], ["sam", "u7", "river"], ["nano", "w8", "vault9"]],
          tries: [["sam", "river"], ["kai", "maze"], ["max", "maze"], ["zoe", "river"], ["nano", "vault9"]],
        },
        out: ["kai 82360", "zoe 34144", "sam 15839", "nano 47845", "sam True", "kai True", "max False", "zoe False", "nano True"],
      },
    ),
    palette: ["F", "while", "if"],
    par: 20,
    starter: `${TOY_HASH}\n\nstore = {}\n# 1. for each s in signups: store[user] = (salt, toy_hash(salt + password)), then print the user and the hash\n# 2. write login(user, password) that returns True or False\n# 3. for each t in tries: print the user and the result; when nano logs in, walk to the flag\n`,
    solution: vault("toy_hash(s[1] + s[2])", LOGIN_OK),
    mustFail: [
      // no salt: users with the same password get the same stored hash
      vault("toy_hash(s[2])", "def login(user, password):\n    if user not in store:\n        return False\n    return toy_hash(password) == store[user][1]"),
      // forgets the salt when checking a login, so nobody can log in
      vault("toy_hash(s[1] + s[2])", "def login(user, password):\n    if user not in store:\n        return False\n    return toy_hash(password) == store[user][1]"),
      // trusts the user name and never checks the password
      vault("toy_hash(s[1] + s[2])", "def login(user, password):\n    return user in store"),
      // crashes on an unknown user
      vault("toy_hash(s[1] + s[2])", "def login(user, password):\n    salt, saved = store[user]\n    return toy_hash(salt + password) == saved"),
    ],
    hints: [
      "Each s in signups is [user, salt, password], so s[0] is the user, s[1] the salt and s[2] the password. The dictionary value is a tuple: (salt, the hash of salt + password).",
      "login(user, password): if user not in store, return False. Otherwise unpack salt, saved = store[user] and compare toy_hash(salt + password) with saved.",
      "store[s[0]] = (s[1], toy_hash(s[1] + s[2])) then print(s[0], store[s[0]][1]). In the tries loop: ok = login(t[0], t[1]); print(t[0], ok); if t[0] == \"nano\" and ok: walk to the flag.",
    ],
    ai: {
      title: "Salted and slow",
      body:
        "Real sites add a random salt to every password and use a hash that is slow on purpose, such as bcrypt or Argon2. The salt means attackers can't use ready-made tables and can't see who shares a password. The slowness means each guess costs them time.",
      question: "What does the salt protect against?",
      options: [
        "Precomputed hash tables, and spotting users who share the same password",
        "Someone watching you type your password",
        "Forgetting your password",
      ],
      answer: 0,
      why: "With a different salt per user, the same password gives different hashes, so a leaked table reveals no matches and attackers must attack each user separately. A salt can't stop shoulder-surfing or weak passwords.",
    },
  },
];
