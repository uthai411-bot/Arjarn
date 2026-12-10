// Island 163 "Salted Shore" (Y3, island 12 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Applied cryptography: hashing attacks, key stretching, message authentication, digital signatures, Diffie-Hellman and man-in-the-middle
// Strands: SEC, MTH, NET. Theme: harbor. Full brief: docs/botopia-islands.json ("163").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a list of unsalted toy hashes and a table of common passwords. Predict which accounts are cracked.
//   2. Practice (py2, write-program): Hash 1000 times with a salt; print the stored value and the guesses-per-second cost increase.
//   3. Twist (py2, write-program): Compute toy_hash(key + toy_hash(key + message)) and verify 4 messages; tampered ones print INVALID.
//   4. Debug (py2, fix-bug): A Vigenère decoder (ciphertext as a letter list, cap raised) reuses the key wrongly, and signature verification compares with the message instead of its hash. Fix both.
//   5. Boss (py2, mini-project): Run Diffie-Hellman with own modpow (modulus below 9 x 10^7), show a man-in-the-middle swapping keys, then add signed keys so the attack prints DETECTED; Nano crosses only on a verified key.
//
// Notes:
// - toy_hash is the same function as on Hash Hollow (island 107), so the island revisits it on purpose.
//   It is far too weak for real use (it is nearly linear), which the learn lines say.
// - Twist: the inner hash is turned into text with str( ) so it can be joined to the key: the brief's
//   toy_hash(key + toy_hash(key + message)) written in real Python.
// - Debug: the orders are short, so the decoder never needs a raised list cap; the letter lists stay small.
// - Boss: pow( ) is switched off (py2Ban), so the child writes modpow; the naive "multiply e times"
//   modpow must run out of time, because the secrets are in the millions.
import type { LevelDef } from "../levels.ts";
import { trail, trails } from "./trail.ts";

const WALK = "while not at_flag():\n    forward()";
const TOY_HASH = "def toy_hash(text):\n    h = 7\n    for c in text:\n        h = (h * 31 + ord(c)) % 100003\n    return h";

// ---------------------------------------------------------------- 1. Tutorial: the lookup table
const LOOKUP = `# Long ago the attacker hashed the most common passwords ONCE and kept the answers.
# No salt, so this one table works on every site that stores toy_hash(password).
table = {71342: "123456", 86316: "password", 54182: "qwerty", 39020: "dragon",
         73700: "letmein", 99521: "sunshine", 48636: "football", 43260: "iloveyou"}

# The leaked file. gus's site was different: it stored toy_hash("k3" + password).
leaked = [("ada", 73700), ("ben", 71114), ("cy", 99521),
          ("dee", 99521), ("eve", 3694), ("gus", 86893)]

cracked = 0
for user, h in leaked:
    if h in table:
        print(user, "cracked:", table[h])
        cracked += 1
    else:
        print(user, "safe")
print(cracked, "of", len(leaked), "cracked")`;

// ---------------------------------------------------------------- 2. Practice: key stretching
const stretch = (body: string, cost = "speed // rounds") =>
  `${TOY_HASH}\n\n${body}\nprint("stored", stored)\nprint("guesses per second:", speed, "->", ${cost})\n${WALK}`;
const STRETCH_OK = "text = password\nfor i in range(rounds):\n    stored = toy_hash(salt + text)\n    text = str(stored)";

// ---------------------------------------------------------------- 3. Twist: a toy HMAC
const OBEY = `def obey(msg):
    parts = msg.split()
    if parts[0] == "forward":
        for i in range(int(parts[1])):
            forward()
    elif parts[0] == "left":
        left()
    else:
        right()`;
const hmacProg = (mac: string, check = "if mac(msg) == tag:\n        print(\"VALID\", msg)\n        obey(msg)\n    else:\n        print(\"INVALID\", msg)") =>
  `${TOY_HASH}\n\n${OBEY}\n\ndef mac(msg):\n    return ${mac}\n\nfor msg, tag in inbox:\n    ${check}`;
const MAC_OK = "toy_hash(key + str(toy_hash(key + msg)))";

// ---------------------------------------------------------------- 4. Debug: Vigenère orders and a signature
const sealed = (keyIndex: string, compare: string) => `${TOY_HASH}

def decode(cipher, key):
    plain = ""
    for i in range(len(cipher)):
        k = key[${keyIndex}]
        plain += chr((ord(cipher[i]) - ord(k)) % 26 + 65)
    return plain

def verify(plain, sig):
    return ${compare}

for order in orders:
    plain = decode(order[0], key)
    if verify(plain, order[1]):
        print(plain, "TRUSTED")
        forward()
    else:
        print(plain, "FORGED")`;
const KEY_OK = "i % len(key)";
const KEY_BUG = "i // len(key)";
const SIG_OK = "pow(sig, e, n) == toy_hash(plain) % n";
const SIG_BUG = "pow(sig, e, n) == plain";
const letters = (s: string) => s.split("");

// ---------------------------------------------------------------- 5. Boss: Diffie-Hellman, Mallory and signed keys
const MODPOW_OK = `def modpow(base, exp, mod):
    result = 1
    base = base % mod
    while exp > 0:
        if exp % 2 == 1:
            result = result * base % mod
        base = base * base % mod
        exp = exp // 2
    return result`;
const MODPOW_SLOW = `def modpow(base, exp, mod):
    result = 1
    while exp > 0:
        result = result * base % mod
        exp -= 1
    return result`;
const CHECK_OK = "modpow(bob_sig, e, n) == offer % n";
const boss = (modpow: string, check: string) => `${modpow}

A = modpow(g, a, p)
B = modpow(g, b, p)
print("honest", modpow(B, a, p), modpow(A, b, p))
M = modpow(g, m, p)
print("mitm", modpow(M, a, p), modpow(M, b, p))
print("mallory knows", modpow(A, m, p), modpow(B, m, p))
bob_sig = modpow(B % n, d, n)
for sender in wire:
    offer = B if sender == "bob" else M
    if ${check}:
        print("verified", modpow(offer, a, p))
        ${WALK.replace("\n", "\n        ")}
        break
    print("DETECTED")`;

export const ISLAND_163: LevelDef[] = [
  {
    kind: "predict",
    title: "The Leaked Ledger",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Salted Shore! An old harbor server leaked its password file: user names with UNSALTED toy hashes. The attacker never runs a hash here. They simply look each one up in a table of common passwords made long ago. Read the program and type exactly what it prints.",
    learn:
      "Without a salt, the same password always gives the same hash, so one precomputed table cracks every weak password on every site at once, and users who share a password share a hash.",
    view: "py2",
    program: LOOKUP,
    ask: "output",
    ...trail({ moves: "E3 S2 E2 N4 E2" }),
    hints: [
      "Go through leaked one pair at a time. For each hash, ask one question: is this exact number a key in table?",
      "Read the digits carefully: 71114 is not 71342, and 86893 is not 86316. Two users have the very same hash, so they must have the same password.",
      "ada, cy and dee are cracked (letmein, sunshine, sunshine). ben, eve and gus are safe, so the last line is 3 of 6 cracked. gus is safe only because of the salt, even though his password may be weak.",
    ],
    ai: {
      title: "Privacy is a human right",
      body:
        "Article 12 of the Universal Declaration of Human Rights (1948) says no one shall be subjected to arbitrary interference with their privacy or correspondence. In 2015 a UN report on free expression said encryption helps people use that right online, because it keeps their messages and data their own.",
      question: "How does good cryptography connect to the right to privacy?",
      options: [
        "It has nothing to do with rights: it is only maths",
        "It lets people keep their messages and stored secrets private even when a server leaks or a network is watched",
        "It makes everything on the internet public",
      ],
      answer: 1,
      why: "Hashing, encryption and signatures are the tools that turn the right to private correspondence into something that still works when data is leaked or networks are watched.",
    },
  },
  {
    kind: "code",
    title: "Slow Salt",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Limits: { ticks: 400000 },
    py2Tags: ["string", "algo", "var"],
    mission:
      "Make the vault's passwords slow to crack. Stretch them: start with text = password, then rounds times do stored = toy_hash(salt + text) and text = str(stored). Print \"stored\" and the result. An attacker who tests speed guesses per second with one hash now pays rounds hashes per guess, so print \"guesses per second:\", speed, \"->\" and speed // rounds. Then walk Nano to the flag.",
    learn:
      "Key stretching: hash the salted password many times, feeding each result into the next round. One login costs a user a moment, but every guess now costs the attacker rounds times more work. Real systems use PBKDF2, bcrypt or Argon2, not a toy hash.",
    ...trails(
      { moves: "E6", vars: { salt: "q7", password: "sun42", rounds: 1000, speed: 5000000 }, out: ["stored 55460", "guesses per second: 5000000 -> 5000"] },
      { moves: "S5", vars: { salt: "z3", password: "hunter2", rounds: 1000, speed: 8000000 }, out: ["stored 30726", "guesses per second: 8000000 -> 8000"] },
      { moves: "W7", vars: { salt: "m9", password: "gull77", rounds: 2500, speed: 10000000 }, out: ["stored 50996", "guesses per second: 10000000 -> 4000"] },
    ),
    palette: ["F", "while"],
    par: 13,
    starter: `${TOY_HASH}\n\n# You get: salt, password, rounds, and speed (guesses per second with ONE hash)\n# 1. text = password, then rounds times: hash salt + text, keep it in stored, and make it the new text\n# 2. print("stored", stored)\n# 3. print("guesses per second:", speed, "->", the new speed)\n${WALK}`,
    solution: stretch(STRETCH_OK),
    mustFail: [
      // hashes only once: fast for the attacker too
      stretch("stored = toy_hash(salt + password)"),
      // loops but never feeds the result back, so 1000 rounds give the same as one
      stretch("for i in range(rounds):\n    stored = toy_hash(salt + password)"),
      // forgets the salt, so one precomputed table could still crack it
      stretch("text = password\nfor i in range(rounds):\n    stored = toy_hash(text)\n    text = str(stored)"),
      // thinks the attacker gets faster
      stretch(STRETCH_OK, "speed * rounds"),
    ],
    hints: [
      "The trick is the chain: each round hashes the PREVIOUS result, not the password again. Otherwise 1000 rounds give the same answer as one.",
      "Keep two names: text (what the next round hashes, after the salt) and stored (the newest hash). str(stored) turns the number back into text so it can be joined to the salt.",
      "text = password, then for i in range(rounds): stored = toy_hash(salt + text) and text = str(stored). The attacker's new speed is speed // rounds.",
    ],
    ai: {
      title: "Who can read your chats?",
      body:
        "With end-to-end encryption, messages are locked on your phone and unlocked only on the other person's phone. The company in the middle passes on scrambled data it has no key for. WhatsApp switched it on for all chats in 2016, using the Signal Protocol.",
      question: "In an end-to-end encrypted chat, who holds the keys that can read your messages?",
      options: [
        "The app company, on its servers",
        "Your internet provider",
        "Only the devices of the people in the chat",
      ],
      answer: 2,
      why: "That is the point of end-to-end: the keys live only on the chat members' devices. The company can't read the messages, so it can't leak them or be forced to hand them over in readable form.",
    },
  },
  {
    kind: "code",
    title: "Harbor Master's Seal",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Limits: { ticks: 100000 },
    py2Tags: ["string", "param", "logic", "list"],
    mission:
      "Orders from the harbor master arrive in inbox as [message, tag] pairs, but a pirate has been tampering with some. The tag is a toy HMAC made with the secret key that only you and the harbor master share: toy_hash(key + str(toy_hash(key + message))). Write mac(msg), then for each order print VALID and the message and obey it, or print INVALID and the message and ignore it.",
    learn:
      "A MAC proves a message came from someone who knows the key and was not changed. Anyone can compute a plain hash, so a hash alone proves nothing; mixing in a secret key, twice as HMAC does, makes a tag only key holders can make. Look at the tags for \"forward 2\" and \"forward 3\": they differ by 1, because toy_hash is nearly linear, so a pirate could guess them. Real HMAC uses a strong hash such as SHA-256.",
    ...trails(
      { moves: "E3 N2", vars: { key: "anchor", inbox: [["forward 3", 53026], ["left", 97088], ["forward 9", 53025], ["forward 2", 53025]] }, out: ["VALID forward 3", "VALID left", "INVALID forward 9", "VALID forward 2"] },
      { moves: "S2 E3", vars: { key: "kelp", inbox: [["forward 2", 68160], ["forward 6", 96669], ["left", 57456], ["forward 3", 68161]] }, out: ["VALID forward 2", "INVALID forward 6", "VALID left", "VALID forward 3"] },
      { moves: "E4 S2", vars: { key: "lantern", inbox: [["right", 65655], ["forward 4", 37093], ["right", 82055], ["forward 2", 37091]] }, out: ["INVALID right", "VALID forward 4", "VALID right", "VALID forward 2"] },
    ),
    palette: ["F", "L", "R", "while"],
    par: 22,
    starter: `${TOY_HASH}\n\n${OBEY}\n\ndef mac(msg):\n    # the toy HMAC: hash key + message, then hash key + (that hash as text)\n    return 0\n\n# for each msg, tag in inbox: print VALID or INVALID with the message, and obey only VALID orders\n`,
    solution: hmacProg(MAC_OK),
    mustFail: [
      // one keyed hash instead of the nested HMAC: it never matches the harbor master's tags
      hmacProg("toy_hash(key + msg)"),
      // no key at all: the pirate can compute this too, and "forward 6" passes
      hmacProg("toy_hash(msg)"),
      // checks the tag, but obeys every order anyway
      hmacProg(MAC_OK, "if mac(msg) == tag:\n        print(\"VALID\", msg)\n    else:\n        print(\"INVALID\", msg)\n    obey(msg)"),
    ],
    hints: [
      "Work from the inside out: first hash key + msg, then turn that number into text with str( ), stick the key in front again, and hash once more.",
      "Loop with for msg, tag in inbox: and compare mac(msg) with tag. Only the VALID branch may call obey(msg).",
      "def mac(msg): return toy_hash(key + str(toy_hash(key + msg))). In the loop: if mac(msg) == tag: print(\"VALID\", msg) and obey(msg); else: print(\"INVALID\", msg).",
    ],
    ai: {
      title: "The Clipper Chip",
      body:
        "In 1993 the US government proposed the Clipper Chip for phones: calls were encrypted, but a copy of every key was held by two government agencies, a plan called key escrow. In 1994 researcher Matt Blaze showed the escrow part could be bypassed, and the plan was dropped within a few years.",
      question: "What was a main worry experts raised about key escrow?",
      options: [
        "A store of everyone's spare keys is a huge target, and its rules or holders could be abused",
        "Encrypted calls would be too quiet to hear",
        "It would make phones too cheap",
      ],
      answer: 0,
      why: "Spare keys help whoever holds them, not only the people they were meant for. Experts warned that one central store is a prize for attackers and a risk if the rules change.",
    },
  },
  {
    kind: "code",
    title: "Sealed Orders",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Limits: { ticks: 100000 },
    py2Tags: ["string", "algo", "param"],
    mission:
      "Sealed orders arrive as [cipher, sig]. cipher is a list of letters in a Vigenère code with the shared key, and sig is the harbor master's toy RSA signature on toy_hash(order) % n. Each TRUSTED order moves Nano one block. Nothing gets trusted: the decoder uses the key letters wrongly, and verify compares with the wrong thing. Find and fix both bugs.",
    learn:
      "Vigenère shifts letter i by key letter i % len(key), so the key repeats. A signature is checked against the HASH of the message: the signer signed toy_hash(m) % n, so pow(sig, e, n) must give that number back.",
    ...trails(
      {
        moves: "E3",
        vars: {
          key: "SALT",
          n: 3233,
          e: 17,
          orders: [
            [letters("JATLWSLBD"), 2487],
            [letters("VUXIUACZG"), 2487],
            [letters("DOHXJNPMK"), 185],
            [letters("KATESTOTON"), 673],
          ],
        },
        out: ["RAISESAIL TRUSTED", "DUMPCARGO FORGED", "LOWERNETS TRUSTED", "SAILATDAWN TRUSTED"],
      },
      {
        moves: "S2",
        vars: {
          key: "TIDES",
          n: 11413,
          e: 3,
          orders: [
            [letters("VPHGCKWSIK"), 5903],
            [letters("HXHRLAMKSDW"), 5903],
            [letters("AWLWLYTDK"), 10013],
          ],
        },
        out: ["CHECKROPES TRUSTED", "OPENTHEHOLD FORGED", "HOISTFLAG TRUSTED"],
      },
    ),
    palette: ["F", "while"],
    par: 20,
    starter: sealed(KEY_BUG, SIG_BUG),
    solution: sealed(KEY_OK, SIG_OK),
    mustFail: [
      // fixes only the signature check: the decoded text is still wrong, so its hash never matches
      sealed(KEY_BUG, SIG_OK),
      // fixes only the decoder: comparing a number with text is never True
      sealed(KEY_OK, SIG_BUG),
      // forgets to undo the signature with the public key
      sealed(KEY_OK, "sig == toy_hash(plain) % n"),
    ],
    hints: [
      "Run it and read the decoded words: they are nonsense, so start with decode. Then look at what verify compares: a number on one side, and what on the other?",
      "With key SALT, letters 0, 1, 2, 3 should use S, A, L, T and letter 4 starts again at S. Which operator gives 0, 1, 2, 3, 0, 1 ...: // or %? And the signer signed the hash of the order, not the order.",
      "Change key[i // len(key)] to key[i % len(key)], and change the check to pow(sig, e, n) == toy_hash(plain) % n.",
    ],
    ai: {
      title: "A door for one is a door for all",
      body:
        "In 2004 and 2005 someone secretly switched on the lawful-interception feature inside Vodafone Greece's network and tapped about 100 phones, including the Prime Minister's. The feature was built so police could listen with a warrant, but it worked just as well for unknown spies.",
      question: "What lesson do security engineers take from cases like this?",
      options: [
        "Lawful-interception features can only ever be used by the police",
        "Phones should never be encrypted",
        "Any built-in way in can be found and used by people it was never meant for",
      ],
      answer: 2,
      why: "Software can't check intentions. A hidden way in is a weakness, and attackers look hard for exactly those.",
    },
  },
  {
    kind: "code",
    title: "Bridge of Keys",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Limits: { ticks: 100000 },
    py2Ban: ["pow"],
    py2Tags: ["algo", "param", "logic", "list"],
    mission:
      "Alice (Nano) and Bob must agree a secret key across an open bridge. pow( ) is switched off, so first write modpow(base, exp, mod) by halving exp. Then: A = g^a mod p and B = g^b mod p; print \"honest\" and both shared keys (B^a and A^b). Mallory (secret m) swaps both public values for M = g^m: print \"mitm\" with Alice's key M^a and Bob's key M^b, then \"mallory knows\" with A^m and B^m. Now Bob signs: bob_sig = (B % n)^d mod n. For each sender in wire, the offer is B from \"bob\", or M from \"mallory\" (who replays Bob's signature). If bob_sig^e mod n equals offer % n, print \"verified\" and the key offer^a, walk Nano across and stop; otherwise print DETECTED.",
    learn:
      "Diffie-Hellman lets two people agree a secret over an open line, but it can't tell WHO is on the other end: a man in the middle can run one exchange with each side. Signing the public value with a key you already trust closes that gap, which is what TLS does with certificates.",
    ...trails(
      {
        moves: "E8",
        vars: { p: 89999999, g: 5, a: 4813271, b: 7392017, m: 6620913, n: 62615533, e: 65537, d: 22993121, wire: ["mallory", "bob"] },
        out: ["honest 65991022 65991022", "mitm 64872888 75348236", "mallory knows 64872888 75348236", "DETECTED", "verified 65991022"],
      },
      {
        moves: "N6",
        vars: { p: 54000031, g: 7, a: 3141592, b: 2718281, m: 1618033, n: 1022117, e: 5, d: 816077, wire: ["mallory", "mallory", "bob"] },
        out: ["honest 46619238 46619238", "mitm 51243289 3345309", "mallory knows 51243289 3345309", "DETECTED", "DETECTED", "verified 46619238"],
      },
      {
        moves: "W5",
        vars: { p: 71234567, g: 3, a: 5551212, b: 8675309, m: 1234567, n: 16016003, e: 17, d: 15066353, wire: ["bob"] },
        out: ["honest 35786853 35786853", "mitm 3608154 48364333", "mallory knows 3608154 48364333", "verified 35786853"],
      },
    ),
    palette: ["F", "while"],
    par: 24,
    starter: `def modpow(base, exp, mod):\n    # square-and-multiply: when exp is odd, multiply result by base; square base; halve exp\n    return 1\n\n# 1. the honest exchange: A, B and both shared keys\n# 2. Mallory in the middle: what Alice and Bob each get, and what Mallory knows\n# 3. Bob signs B; check each offer in wire against bob_sig with Bob's public key (e, n)\n`,
    solution: boss(MODPOW_OK, CHECK_OK),
    mustFail: [
      // multiplies exp times: millions of steps, so Nano runs out of time
      boss(MODPOW_SLOW, CHECK_OK),
      // trusts the first key that arrives
      boss(MODPOW_OK, "True"),
      // compares the signature itself, without undoing it with Bob's public key
      boss(MODPOW_OK, "bob_sig == offer % n"),
      // "checks" with Bob's PRIVATE key, which Alice doesn't have and which doesn't undo the signature
      boss(MODPOW_OK, "modpow(bob_sig, d, n) == offer % n"),
    ],
    hints: [
      "Start with modpow and test it in your head on a small case: 3^5 mod 7 is 5. Multiplying exp times would take millions of steps here, so halve exp each round instead.",
      "In modpow: while exp > 0: if exp is odd, result = result * base % mod; then base = base * base % mod and exp = exp // 2. Alice's real key is B^a; in the attack she gets M^a, and Mallory knows it as A^m.",
      "bob_sig = modpow(B % n, d, n). For sender in wire: offer = B if sender == \"bob\" else M. If modpow(bob_sig, e, n) == offer % n: print(\"verified\", modpow(offer, a, p)), walk to the flag and break. Otherwise print(\"DETECTED\").",
    ],
    ai: {
      title: "Who should hold the keys?",
      body:
        "In 2016 the FBI asked a court to make Apple write software to unlock a suspect's iPhone. Apple refused, saying a tool that unlocks one phone could unlock many. The FBI later got in with help from another company. The debate goes on today: police want evidence, and privacy experts warn that any way in weakens everyone.",
      question: "Which approach do you think balances safety and privacy best?",
      options: [
        "Only users hold keys: strong end-to-end encryption with no way in",
        "Companies keep a way in and open it for a court warrant",
        "No single rule: keep encryption strong, and give police other tools such as warrants for devices they hold",
      ],
      answer: -1,
      whyEach: [
        "This gives the strongest privacy and security for everyone, but police may lose some evidence, which is the cost people argue about.",
        "A warrant adds checks, but the way in exists for everyone: if it leaks or is abused, every user is exposed.",
        "Many experts take a view like this: protect the maths for everyone and invest in other lawful ways to investigate.",
      ],
      why: "There is no single right answer. The debate weighs crime investigation against the security and privacy of millions of people, and the maths can't tell a good person from a bad one.",
    },
  },
];
