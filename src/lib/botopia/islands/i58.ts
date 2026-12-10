// Island 58 "Keystone Keep" (G5, island 9 of 10: Big Bots 2: Counting, Data, Logic and Bits).
// Topic: Security rules: judge passwords and messages with if-rules; two locks are safer than one
// Strands: SEC, IMP, ALG, DAT. Theme: city. Full brief: docs/botopia-islands.json ("58").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 58.
//   1. Tutorial (sort, fill-gap): Passwords as features (length, digits, symbols, isCommonWord 0/1). Starter rule: length < 8 is weak; add rules so 3-random-word passwords land in 'strong'.
//   2. Practice (sort, write-program): Messages have urgentWords, unknownSender (0/1) and asksPassword (0/1). Sort them into 'safe' and 'ask an adult'.
//   3. Twist (sort, write-program): Features passwordOK and codeOK: 'passwordOK < 1 -> deny; codeOK < 1 -> deny; otherwise allow'. 2FA as rule order.
//   4. Debug (sort, fix-bug): The 'safe' rule sits first, so a message asking for a password is marked safe. Reorder and fix one wrong number.
//   5. Boss (sort, mini-project): Keep's Inbox: 24 messages into 'safe', 'ask an adult' and 'block and report'. Bonus star for 4 rules or fewer.
//
// Notes: every level is a "sort" lab (rules on data columns). The sort lab has no AND block, so the
// Twist builds "both locks must open" as two deny rules in a row: a login only reaches "allow" when
// it passes both. Yes/no features use 0 and 1, so "> 0" means "yes" and "< 1" means "no".
import type { LevelDef } from "../levels.ts";

export const ISLAND_58: LevelDef[] = [
  // ------------------------------------------------------------------ 1. Tutorial
  {
    kind: "sort",
    title: "Password Gate",
    tag: "Tutorial",
    theme: "city",
    mission:
      "The Keep's gate checks passwords. One rule is already there: short passwords are Weak. But now every password is Weak! Add a rule and change Otherwise, so three-random-word passwords are Strong.",
    learn: "A computer can judge a password by its features: how long it is, and whether it is a common word.",
    heights: [
      "...........",
      ".111111111.",
      ".111111111.",
      ".111122111.",
      ".111122111.",
      ".111111111.",
      ".111111123.",
      "...........",
    ],
    objects: [
      "...........",
      ".H.HH...T..",
      ".H.HH......",
      "....HH..ff.",
      "..E.HH.....",
      ".......P...",
      ".T.......L.",
      "...........",
    ],
    features: [
      { id: "length", label: "Length", unit: "letters", step: 1, min: 0, max: 30 },
      { id: "digits", label: "Digits", unit: "", step: 1, min: 0, max: 10 },
      { id: "symbols", label: "Symbols", unit: "", step: 1, min: 0, max: 5 },
      { id: "common", label: "Common word? (1 = yes)", unit: "", step: 1, min: 0, max: 1 },
    ],
    baskets: [
      { id: "weak", label: "Weak", emoji: "🔓" },
      { id: "strong", label: "Strong", emoji: "🔒" },
    ],
    items: [
      { name: "letmeinplease", emoji: "🔑", f: { length: 13, digits: 0, symbols: 0, common: 1 }, truth: "weak" },
      { name: "password", emoji: "🔑", f: { length: 8, digits: 0, symbols: 0, common: 1 }, truth: "weak" },
      { name: "tiger-cup-rain", emoji: "🔑", f: { length: 14, digits: 0, symbols: 2, common: 0 }, truth: "strong" },
      { name: "123456", emoji: "🔑", f: { length: 6, digits: 6, symbols: 0, common: 1 }, truth: "weak" },
      { name: "qwerty123", emoji: "🔑", f: { length: 9, digits: 3, symbols: 0, common: 1 }, truth: "weak" },
      { name: "lampfrogsoup", emoji: "🔑", f: { length: 12, digits: 0, symbols: 0, common: 0 }, truth: "strong" },
      { name: "Dog!7", emoji: "🔑", f: { length: 5, digits: 1, symbols: 1, common: 0 }, truth: "weak" },
      { name: "sunshine1", emoji: "🔑", f: { length: 9, digits: 1, symbols: 0, common: 1 }, truth: "weak" },
      { name: "blue-moon-sock", emoji: "🔑", f: { length: 14, digits: 0, symbols: 2, common: 0 }, truth: "strong" },
      { name: "iloveyou2025", emoji: "🔑", f: { length: 12, digits: 4, symbols: 0, common: 1 }, truth: "weak" },
      { name: "pizzatrainowl", emoji: "🔑", f: { length: 13, digits: 0, symbols: 0, common: 0 }, truth: "strong" },
      { name: "moon42-sock-tree", emoji: "🔑", f: { length: 16, digits: 2, symbols: 2, common: 0 }, truth: "strong" },
    ],
    target: 1,
    maxRules: 2,
    starter: {
      rules: [{ feat: "length", op: "<", val: 8, basket: "weak" }],
      otherwise: "weak",
    },
    solution: {
      rules: [
        { feat: "length", op: "<", val: 8, basket: "weak" },
        { feat: "common", op: ">", val: 0, basket: "weak" },
      ],
      otherwise: "strong",
    },
    hints: [
      "Set Otherwise to Strong and press ▶. Now some long passwords, like 'qwerty123', are Strong by mistake. What do they have in common?",
      "Tap the 'Common word?' column. 'password' and 'letmeinplease' are long, but thieves guess common words first.",
      "Keep rule 1. Add rule 2: If Common word? > 0 → Weak. Then set Otherwise → Strong.",
    ],
    ai: {
      title: "Three random words",
      body:
        "Thieves use computers that guess millions of passwords, starting with common words like 'password' and '123456'. Long passwords made of three random words, like 'tiger-cup-rain', are hard to guess but easy for you to remember.",
      question: "Which password is the strongest?",
      options: ["sunshine1", "Dog!7", "lamp-frog-soup"],
      answer: 2,
      why: "'lamp-frog-soup' is long and not a common word. 'Dog!7' has symbols, but it is too short. 'sunshine1' is on every thief's list.",
    },
  },

  // ------------------------------------------------------------------ 2. Practice
  {
    kind: "sort",
    title: "Message Patrol",
    tag: "Practice",
    theme: "city",
    mission:
      "Twelve messages arrived at the Keep. Some are tricks! Write rules that send every risky message to 'Ask an adult' and the rest to 'Safe'.",
    learn: "Warning signs in a message, like an unknown sender or a request for your password, can be turned into rules.",
    heights: [
      "............",
      "..11111111..",
      ".1111111111.",
      ".1111111111.",
      ".1112221111.",
      ".1112221111.",
      ".1111111111.",
      "..11111112..",
      "........23..",
      "............",
    ],
    objects: [
      "............",
      "..T......T..",
      ".P..HH..HH..",
      "....HH..HH..",
      "...H...H....",
      "...H.E.H....",
      ".ff......CC.",
      "..T.........",
      ".........L..",
      "............",
    ],
    features: [
      { id: "urgent", label: "Hurry words", unit: "", step: 1, min: 0, max: 5 },
      { id: "unknown", label: "Unknown sender? (1 = yes)", unit: "", step: 1, min: 0, max: 1 },
      { id: "password", label: "Asks for password? (1 = yes)", unit: "", step: 1, min: 0, max: 1 },
    ],
    baskets: [
      { id: "safe", label: "Safe", emoji: "✅" },
      { id: "ask", label: "Ask an adult", emoji: "🙋" },
    ],
    items: [
      { name: "Mum: Pick-up at 4 today", emoji: "📩", f: { urgent: 0, unknown: 0, password: 0 }, truth: "safe" },
      { name: "You WON a free tablet! Click NOW!", emoji: "📩", f: { urgent: 3, unknown: 1, password: 0 }, truth: "ask" },
      { name: "Coach: Practice moves to Friday", emoji: "📩", f: { urgent: 0, unknown: 0, password: 0 }, truth: "safe" },
      { name: "Account locked! Send your password fast!", emoji: "📩", f: { urgent: 3, unknown: 1, password: 1 }, truth: "ask" },
      { name: "Best friend: Tell me your password, quick", emoji: "📩", f: { urgent: 1, unknown: 0, password: 1 }, truth: "ask" },
      { name: "Grandpa: Happy birthday!", emoji: "📩", f: { urgent: 0, unknown: 0, password: 0 }, truth: "safe" },
      { name: "Hi, I'm new. Where do you live?", emoji: "📩", f: { urgent: 0, unknown: 1, password: 0 }, truth: "ask" },
      { name: "Teacher: Homework is due tomorrow", emoji: "📩", f: { urgent: 1, unknown: 0, password: 0 }, truth: "safe" },
      { name: "Last chance! Log in to keep your coins", emoji: "📩", f: { urgent: 2, unknown: 1, password: 1 }, truth: "ask" },
      { name: "Dad: Hurry, the bus is here!", emoji: "📩", f: { urgent: 1, unknown: 0, password: 0 }, truth: "safe" },
      { name: "Act fast! Prize ends in 5 minutes!", emoji: "📩", f: { urgent: 3, unknown: 1, password: 0 }, truth: "ask" },
      { name: "Class group: Trip photos are up", emoji: "📩", f: { urgent: 0, unknown: 0, password: 0 }, truth: "safe" },
    ],
    target: 1,
    maxRules: 2,
    solution: {
      rules: [
        { feat: "password", op: ">", val: 0, basket: "ask" },
        { feat: "unknown", op: ">", val: 0, basket: "ask" },
      ],
      otherwise: "safe",
    },
    hints: [
      "Sort by each column. Which columns split the tricks from the friendly messages?",
      "Hurry words are not enough: Dad says 'Hurry' too. Look at 'Asks for password?' and 'Unknown sender?'.",
      "Rule 1: If Asks for password? > 0 → Ask an adult. Rule 2: If Unknown sender? > 0 → Ask an adult. Otherwise → Safe.",
    ],
    ai: {
      title: "Spot the phishing signs",
      body:
        "Phishing is a trick message that pretends to be someone you trust, so you give away a password or private facts. Signs: a sender you don't know, hurry words, prizes that are too good, and requests for passwords.",
      question: "A message says: 'Your account closes in 5 minutes! Send your password!' What should you do?",
      options: ["Send it fast so I don't lose my account", "Don't reply, and show a trusted adult", "Reply and ask if it is real"],
      answer: 1,
      why: "It has two phishing signs: hurry words and a password request. Don't reply at all. A trusted adult can help you check and report it.",
    },
  },

  // ------------------------------------------------------------------ 3. Twist
  {
    kind: "sort",
    title: "Two Locks on the Door",
    tag: "Twist",
    theme: "city",
    mission:
      "Oh no! The Keep's door lets EVERYONE in, even thieves. The door has two locks: a password and a secret code from a phone. Write rules so only people who pass BOTH locks are allowed in.",
    learn: "Two-factor login is an AND check: you get in only if the password AND the phone code are both right.",
    heights: [
      ".............",
      ".11111111111.",
      ".11111111111.",
      ".11122222111.",
      ".11123332111.",
      ".11122222111.",
      ".11111111111.",
      ".11111111111.",
      ".............",
    ],
    objects: [
      ".............",
      ".T..H...H..T.",
      ".P..H...H....",
      "....HHHHH....",
      "..........E..",
      "...f.....f...",
      ".HH.......HH.",
      ".HH.......HL.",
      ".............",
    ],
    features: [
      { id: "pass", label: "Password right? (1 = yes)", unit: "", step: 1, min: 0, max: 1 },
      { id: "code", label: "Phone code right? (1 = yes)", unit: "", step: 1, min: 0, max: 1 },
      { id: "hour", label: "Time", unit: "o'clock", step: 1, min: 0, max: 23 },
    ],
    baskets: [
      { id: "allow", label: "Let in", emoji: "🚪" },
      { id: "deny", label: "Keep out", emoji: "⛔" },
    ],
    items: [
      { name: "Kai at home", emoji: "🧒", f: { pass: 1, code: 1, hour: 16 }, truth: "allow" },
      { name: "Thief with Kai's password", emoji: "🦹", f: { pass: 1, code: 0, hour: 3 }, truth: "deny" },
      { name: "Kai makes a typo", emoji: "🧒", f: { pass: 0, code: 1, hour: 8 }, truth: "deny" },
      { name: "Guessing robot", emoji: "🤖", f: { pass: 0, code: 0, hour: 2 }, truth: "deny" },
      { name: "Mai after school", emoji: "👧", f: { pass: 1, code: 1, hour: 19 }, truth: "allow" },
      { name: "Thief with Mai's password", emoji: "🦹", f: { pass: 1, code: 0, hour: 14 }, truth: "deny" },
      { name: "Mai does homework", emoji: "👧", f: { pass: 1, code: 1, hour: 21 }, truth: "allow" },
      { name: "Stranger", emoji: "🕵️", f: { pass: 0, code: 0, hour: 11 }, truth: "deny" },
      { name: "Ploy at the library", emoji: "🧑", f: { pass: 1, code: 1, hour: 10 }, truth: "allow" },
      { name: "Thief with Kai's lost phone", emoji: "🦹", f: { pass: 0, code: 1, hour: 15 }, truth: "deny" },
      { name: "Ploy before breakfast", emoji: "🧑", f: { pass: 1, code: 1, hour: 7 }, truth: "allow" },
      { name: "Phishing thief with a password", emoji: "🦹", f: { pass: 1, code: 0, hour: 20 }, truth: "deny" },
    ],
    target: 1,
    maxRules: 2,
    solution: {
      rules: [
        { feat: "pass", op: "<", val: 1, basket: "deny" },
        { feat: "code", op: "<", val: 1, basket: "deny" },
      ],
      otherwise: "allow",
    },
    hints: [
      "Does the time help? Sort by Time: thieves and friends come at all hours. Look at the two lock columns instead.",
      "One lock is not enough: some thieves know the password. Make one Keep out rule for each lock.",
      "Rule 1: If Password right? < 1 → Keep out. Rule 2: If Phone code right? < 1 → Keep out. Otherwise → Let in.",
    ],
    ai: {
      title: "Two-factor login",
      body:
        "Two-factor login asks for something you know (your password) and something you have (a code on your phone). If a thief steals your password, they still can't get in without the code. Never tell anyone the code, even if they say they work for the game.",
      question: "A thief knows your password, but two-factor login is on. Can the thief get in?",
      options: ["Yes, the password is enough", "No, the thief also needs the code from your phone", "Only at night"],
      answer: 1,
      why: "Both locks must open. Without the code from your phone, the password alone does not open the door.",
    },
  },

  // ------------------------------------------------------------------ 4. Debug
  {
    kind: "sort",
    title: "The Leaky Filter",
    tag: "Debug",
    theme: "city",
    mission:
      "The Keep's message filter has two bugs! A message asking for your password gets marked Safe. Fix the order of the rules, then fix one wrong number.",
    learn: "Put the danger rules first. A 'safe' rule at the top lets risky messages slip through.",
    heights: [
      "............",
      ".1111111111.",
      ".1111111111.",
      ".1111111111.",
      ".1111111111.",
      ".1111111111.",
      ".1111111111.",
      ".1111111234.",
      "............",
    ],
    objects: [
      "............",
      ".HHH....HHH.",
      ".HHH....HHH.",
      "......E.....",
      ".P..........",
      ".HHH..ff.HH.",
      ".HHH.....HH.",
      ".T.......TL.",
      "............",
    ],
    features: [
      { id: "urgent", label: "Hurry words", unit: "", step: 1, min: 0, max: 5 },
      { id: "unknown", label: "Unknown sender? (1 = yes)", unit: "", step: 1, min: 0, max: 1 },
      { id: "password", label: "Asks for password? (1 = yes)", unit: "", step: 1, min: 0, max: 1 },
    ],
    baskets: [
      { id: "safe", label: "Safe", emoji: "✅" },
      { id: "ask", label: "Ask an adult", emoji: "🙋" },
    ],
    items: [
      { name: "Mum: Dinner at 6", emoji: "📩", f: { urgent: 0, unknown: 0, password: 0 }, truth: "safe" },
      { name: "Friend Nok: Send your password for free coins", emoji: "📩", f: { urgent: 1, unknown: 0, password: 1 }, truth: "ask" },
      { name: "Coach: Hurry, bring water today", emoji: "📩", f: { urgent: 1, unknown: 0, password: 0 }, truth: "safe" },
      { name: "Friend Ben: OMG click this link NOW, hurry!!", emoji: "📩", f: { urgent: 3, unknown: 0, password: 0 }, truth: "ask" },
      { name: "Free skins! Quick, enter your login", emoji: "📩", f: { urgent: 2, unknown: 1, password: 1 }, truth: "ask" },
      { name: "Teacher: Quiz on Monday", emoji: "📩", f: { urgent: 0, unknown: 0, password: 0 }, truth: "safe" },
      { name: "Hi! Want to be my friend?", emoji: "📩", f: { urgent: 0, unknown: 1, password: 0 }, truth: "ask" },
      { name: "Aunt: URGENT!! Your prize is waiting, quick!", emoji: "📩", f: { urgent: 3, unknown: 0, password: 0 }, truth: "ask" },
      { name: "Cousin: Quick, what's your school password?", emoji: "📩", f: { urgent: 1, unknown: 0, password: 1 }, truth: "ask" },
      { name: "Grandma: Love you!", emoji: "📩", f: { urgent: 0, unknown: 0, password: 0 }, truth: "safe" },
      { name: "Library: Your book is due soon, hurry", emoji: "📩", f: { urgent: 1, unknown: 0, password: 0 }, truth: "safe" },
      { name: "LAST CHANCE! Act now! Hurry!", emoji: "📩", f: { urgent: 3, unknown: 1, password: 0 }, truth: "ask" },
    ],
    target: 1,
    maxRules: 3,
    starter: {
      rules: [
        { feat: "unknown", op: "<", val: 1, basket: "safe" },
        { feat: "password", op: ">", val: 0, basket: "ask" },
        { feat: "urgent", op: ">", val: 4, basket: "ask" },
      ],
      otherwise: "ask",
    },
    solution: {
      rules: [
        { feat: "password", op: ">", val: 0, basket: "ask" },
        { feat: "urgent", op: ">", val: 1, basket: "ask" },
        { feat: "unknown", op: "<", val: 1, basket: "safe" },
      ],
      otherwise: "ask",
    },
    hints: [
      "Press ▶ to test the rules. Look at Friend Nok's message: it asks for a password, so why is it Safe? Which rule catches it first?",
      "The 'known sender → Safe' rule is on top, so the password rule never gets a turn. Move the Safe rule to the bottom. Then look at the Hurry words number: does any message have more than 4?",
      "Rule 1: Asks for password? > 0 → Ask an adult. Rule 2: Hurry words > 1 → Ask an adult. Rule 3: Unknown sender? < 1 → Safe. Otherwise → Ask an adult.",
    ],
    ai: {
      title: "When a friend's account is hacked",
      body:
        "Sometimes a thief gets into a friend's account and sends messages that look like they come from your friend. If a 'friend' suddenly asks for your password or begs you to click a link fast, stop and check.",
      question: "Your friend's account sends: 'Quick, send me your password!' What is best?",
      options: [
        "Send it, it's my friend",
        "Don't send it. Check with my friend another way and tell an adult",
        "Send only half of it",
      ],
      answer: 1,
      why: "Never share your password, not even with friends. The account may be hacked. Ask your friend in person or by phone, and tell a trusted adult.",
    },
  },

  // ------------------------------------------------------------------ 5. Boss
  {
    kind: "sort",
    title: "Keep's Inbox",
    tag: "Boss",
    theme: "city",
    mission:
      "Be the Keep's safety guard! Sort 24 messages into Safe, Ask an adult, and Block and report. A dangerous message must never land in Safe. Bonus star: use 4 rules or fewer.",
    learn: "Put the most dangerous rules first, then the 'ask' rules, and let Safe be what is left.",
    heights: [
      "..............",
      ".111111111111.",
      ".111111111111.",
      ".112221122211.",
      ".112221122211.",
      ".111111111111.",
      ".111113311111.",
      ".111113311111.",
      ".111111111111.",
      ".111111111234.",
      "..............",
    ],
    objects: [
      "..............",
      ".T..........T.",
      ".P.HHH..HHH...",
      "...HHH..HHH...",
      "...HHH..HHH...",
      "......E.......",
      ".CC..f..f..CC.",
      ".CC........CC.",
      "..HH......HH..",
      "..HH........L.",
      "..............",
    ],
    features: [
      { id: "urgent", label: "Hurry words", unit: "", step: 1, min: 0, max: 5 },
      { id: "unknown", label: "Unknown sender? (1 = yes)", unit: "", step: 1, min: 0, max: 1 },
      { id: "password", label: "Asks for password? (1 = yes)", unit: "", step: 1, min: 0, max: 1 },
      { id: "mean", label: "Mean words", unit: "", step: 1, min: 0, max: 5 },
    ],
    baskets: [
      { id: "safe", label: "Safe", emoji: "✅" },
      { id: "ask", label: "Ask an adult", emoji: "🙋" },
      { id: "block", label: "Block and report", emoji: "🚫" },
    ],
    items: [
      { name: "Mum: Home by 5, please", emoji: "📩", f: { urgent: 0, unknown: 0, password: 0, mean: 0 }, truth: "safe" },
      { name: "Game Help: Send your password or lose your account!", emoji: "📩", f: { urgent: 2, unknown: 1, password: 1, mean: 0 }, truth: "block" },
      { name: "Hi, how old are you?", emoji: "📩", f: { urgent: 0, unknown: 1, password: 0, mean: 0 }, truth: "ask" },
      { name: "Coach: Great game today!", emoji: "📩", f: { urgent: 0, unknown: 0, password: 0, mean: 0 }, truth: "safe" },
      { name: "Friend Leo: CLICK THIS NOW!!! Hurry!", emoji: "📩", f: { urgent: 3, unknown: 0, password: 0, mean: 0 }, truth: "ask" },
      { name: "A stranger sends unkind words", emoji: "📩", f: { urgent: 0, unknown: 1, password: 0, mean: 3 }, truth: "block" },
      { name: "Teacher: Bring your art book", emoji: "📩", f: { urgent: 0, unknown: 0, password: 0, mean: 0 }, truth: "safe" },
      { name: "Join my game group, send a photo", emoji: "📩", f: { urgent: 1, unknown: 1, password: 0, mean: 0 }, truth: "ask" },
      { name: "Classmate keeps calling you names", emoji: "📩", f: { urgent: 0, unknown: 0, password: 0, mean: 2 }, truth: "block" },
      { name: "Dad: Hurry, the film starts soon", emoji: "📩", f: { urgent: 1, unknown: 0, password: 0, mean: 0 }, truth: "safe" },
      { name: "You won a prize! Reply fast!", emoji: "📩", f: { urgent: 2, unknown: 1, password: 0, mean: 0 }, truth: "ask" },
      { name: "'Bank': Type your login NOW or lose your money!", emoji: "📩", f: { urgent: 4, unknown: 1, password: 1, mean: 0 }, truth: "block" },
      { name: "Friend Ann: Want to play after school?", emoji: "📩", f: { urgent: 0, unknown: 0, password: 0, mean: 0 }, truth: "safe" },
      { name: "Cousin: URGENT!! Download this app now!!", emoji: "📩", f: { urgent: 3, unknown: 0, password: 0, mean: 0 }, truth: "ask" },
      { name: "Hurry! Big prize! What's your password?", emoji: "📩", f: { urgent: 3, unknown: 1, password: 1, mean: 0 }, truth: "block" },
      { name: "Grandpa: Photo of my garden", emoji: "📩", f: { urgent: 0, unknown: 0, password: 0, mean: 0 }, truth: "safe" },
      { name: "Where is your school?", emoji: "📩", f: { urgent: 0, unknown: 1, password: 0, mean: 0 }, truth: "ask" },
      { name: "Someone makes a mean joke about your photo", emoji: "📩", f: { urgent: 1, unknown: 0, password: 0, mean: 2 }, truth: "block" },
      { name: "School: Sports day on Friday, don't be late", emoji: "📩", f: { urgent: 1, unknown: 0, password: 0, mean: 0 }, truth: "safe" },
      { name: "Last chance! Free gems!", emoji: "📩", f: { urgent: 3, unknown: 1, password: 0, mean: 0 }, truth: "ask" },
      { name: "Free coins! Enter your login here", emoji: "📩", f: { urgent: 1, unknown: 1, password: 1, mean: 0 }, truth: "block" },
      { name: "Friend Tom: Sorry I was late. See you tomorrow!", emoji: "📩", f: { urgent: 0, unknown: 0, password: 0, mean: 0 }, truth: "safe" },
      { name: "Friend Mia: Quick, quick, open this file!", emoji: "📩", f: { urgent: 2, unknown: 0, password: 0, mean: 0 }, truth: "ask" },
      { name: "A stranger posts mean words, hurry to reply!", emoji: "📩", f: { urgent: 2, unknown: 1, password: 0, mean: 4 }, truth: "block" },
    ],
    target: 0.95,
    maxRules: 4,
    solution: {
      rules: [
        { feat: "mean", op: ">", val: 0, basket: "block" },
        { feat: "password", op: ">", val: 0, basket: "block" },
        { feat: "unknown", op: ">", val: 0, basket: "ask" },
        { feat: "urgent", op: ">", val: 1, basket: "ask" },
      ],
      otherwise: "safe",
    },
    hints: [
      "Start with the worst messages: Block and report. Sort by Mean words and by Asks for password?. Which messages are clearly dangerous?",
      "Put the two Block rules at the top, so a stranger asking for your password is blocked, not just asked about. Then add the Ask an adult rules: unknown senders, and lots of hurry words.",
      "Rule 1: Mean words > 0 → Block. Rule 2: Asks for password? > 0 → Block. Rule 3: Unknown sender? > 0 → Ask an adult. Rule 4: Hurry words > 1 → Ask an adult. Otherwise → Safe.",
    ],
    ai: {
      title: "Spam filters and you",
      body:
        "Real email apps use AI spam filters. They learn from millions of messages, using features like the ones you used: strange senders, hurry words, password requests. They catch most tricks, but not all of them.",
      question: "A trick message gets past the spam filter. Whose job is it to stay safe now?",
      options: [
        "Only the filter's job",
        "Mine too: I check the signs, block and report, and tell an adult",
        "Nobody's job",
      ],
      answer: 1,
      why: "AI filters make mistakes. Your own rules are the last lock: stop, look for the signs, block and report, and tell a trusted adult.",
    },
  },
];
