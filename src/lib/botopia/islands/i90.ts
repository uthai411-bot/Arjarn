// Island 90 "Oops Outpost" (G9, island 7 of 12: Python World 3: Structure, Search and Safety).
// Topic: Errors you can catch: try/except, raise and clear error messages
// Strands: DBG, PRG, SEC. Theme: mine. Full brief: docs/botopia-islands.json ("90").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: int('12a') wrapped in try/except ValueError printing 'Please type a number'. Predict the output for '12', '12a' and ''.
//   2. Practice (py2, write-program): A list of typed answers: convert each with try/except and print the total of the good ones and how many were skipped.
//   3. Twist (py2, write-program): Write set_speed(n) that raises ValueError('speed must be 1-5') outside 1-5; the caller catches it and prints the message.
//   4. Debug (py2, fix-bug): A bare except hides a typo (NameError) as 'bad input'. Narrow it to except ValueError and fix the typo.
//   5. Boss (py2, mini-project): Commands like 'walk 3' or 'turn X' arrive as strings: parse, validate, raise and catch clear errors, and run only valid commands on Nano. 2 maps.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

// ---------------------------------------------------------------- Practice: Typo Tally
const TALLY = (body: string) =>
  `total = 0\nskipped = 0\n${body}\nprint("Total:", total)\nprint("Skipped:", skipped)\nfor i in range(total):\n    forward()`;
const TALLY_OK = "for a in answers:\n    try:\n        total += int(a)\n    except ValueError:\n        skipped += 1";

// ---------------------------------------------------------------- Twist: Speed Limit
const SPEED_FN = (test: string) => `def set_speed(n):\n    if ${test}:\n        raise ValueError("speed must be 1-5")\n    return n`;
const SPEED_RIDE = "        steps = set_speed(s)\n        for i in range(steps):\n            forward()\n        right()";
const SPEED_CALLER = `for s in speeds:\n    try:\n${SPEED_RIDE}\n    except ValueError as e:\n        print(e)`;

// ---------------------------------------------------------------- Debug: Bad Input?
const GAUGE = (move: string, exc: string) =>
  `for r in readings:\n    try:\n        n = int(r)\n        for i in range(n):\n            ${move}\n        left()\n    ${exc}\n        print("bad input:", r)`;

// ---------------------------------------------------------------- Boss: Outpost Console
const WALK_CHECK = (conv: string, range: string) =>
  `    if word == "walk":\n${conv}\n${range}        for i in range(n):\n            forward()`;
const CONV_OK = '        try:\n            n = int(arg)\n        except ValueError:\n            raise ValueError("walk needs a number")';
const RANGE_OK = '        if n < 1 or n > 9:\n            raise ValueError("walk must be 1-9")\n';
const TURN_OK =
  '    elif word == "turn":\n        if arg == "L":\n            left()\n        elif arg == "R":\n            right()\n        else:\n            raise ValueError("turn needs L or R")';
const CONSOLE = (walk: string, turn: string) =>
  `def run(cmd):\n    word, arg = cmd.split()\n${walk}\n${turn}\n    else:\n        raise ValueError("unknown command " + word)`;
const CALL_OK = 'for c in commands:\n    try:\n        run(c)\n    except ValueError as e:\n        print(c, "->", e)';
const BOSS_OK = `${CONSOLE(WALK_CHECK(CONV_OK, RANGE_OK), TURN_OK)}\n\n${CALL_OK}`;

export const ISLAND_90: LevelDef[] = [
  {
    kind: "predict",
    title: "Please Type a Number",
    tag: "Tutorial",
    theme: "mine",
    mission:
      "Welcome to Oops Outpost! Miners type how many carts they need, and people make typos. This program tries int( ) on three answers: \"12\", \"12a\" and an empty one. What will it print? Write every line.",
    learn:
      "try runs the risky line. If it raises a ValueError, Python jumps straight to except, skips the rest of the try block, and the program keeps going instead of crashing.",
    view: "py2",
    program:
      'for typed in ["12", "12a", ""]:\n    try:\n        n = int(typed)\n        print("Double:", n * 2)\n    except ValueError:\n        print("Please type a number")\nprint("All done")',
    ask: "output",
    heights: ["11111", "11111"],
    objects: ["E...F", "....."],
    hints: [
      "Take the three answers one at a time. Only one of them is a real whole number.",
      "When int( ) fails, the Double line is skipped and the except line prints instead. An empty text \"\" is not a number either.",
      "\"12\" is the only good answer, so there is one Double line (work out 12 * 2). The other two each print the except line. All done prints once, after the loop.",
    ],
    ai: {
      title: "Kind error messages",
      body:
        "When int(\"12a\") fails, Python says: invalid literal for int() with base 10. That helps a programmer, but it scares a miner. A kind message says what went wrong and how to fix it, in the reader's own words.",
      question: "A user types 12a into an age box. Which message is kindest?",
      options: ["ValueError: invalid literal for int()", "Error 400", "Please type your age as a number, like 12"],
      answer: 2,
      why: "It names the problem and shows how to fix it with an example. The other two are written for programmers, so the user can't act on them.",
    },
  },
  {
    kind: "code",
    title: "Typo Tally",
    tag: "Practice",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["error", "list", "print"],
    mission:
      "The ore counters typed their answers, and some are typos like \"two\" or \"4o\". Add up the good ones, count how many you skipped, and print both. Let int( ) be the judge of what counts as a number. Then drive the cart: Nano rolls forward total steps to the flag.",
    learn:
      "Put try / except INSIDE the loop, around one answer. Then a bad answer is skipped and counted, and the loop carries on with the next one.",
    ...trails(
      { moves: "E8", vars: { answers: ["3", "two", "4", "", "1"] }, out: ["Total: 8", "Skipped: 2"] },
      { moves: "E7", vars: { answers: ["5", "5!", " 2", "x"] }, out: ["Total: 7", "Skipped: 2"] },
      { moves: "E6", vars: { answers: ["1", "2", "3", "4o", "0"] }, out: ["Total: 6", "Skipped: 1"] },
    ),
    palette: ["F", "rep", "ifelse"],
    par: 11,
    starter: TALLY("for a in answers:\n    total += int(a)"),
    solution: TALLY(TALLY_OK),
    mustFail: [
      // one try around the whole loop: the first typo ends the loop, so later good answers are lost
      TALLY("try:\n    for a in answers:\n        total += int(a)\nexcept ValueError:\n    skipped += 1"),
      // checking with isdigit() instead: " 2" has a space, int() accepts it but isdigit() says no
      TALLY("for a in answers:\n    if a.isdigit():\n        total += int(a)\n    else:\n        skipped += 1"),
    ],
    hints: [
      "Run the starter: it crashes on the first typo. Which line is the risky one?",
      "Wrap only  total += int(a)  in a try block inside the loop, with  except ValueError:  under it.",
      "for a in answers:  try:  total += int(a)  except ValueError:  skipped += 1   (each part on its own line, indented).",
    ],
    ai: {
      title: "Count what you throw away",
      body:
        "AI models learn from huge piles of data, and lots of it is broken: typos, empty rows, wrong formats. Good data pipelines skip bad rows but also COUNT them, so people notice when half the data is quietly being dropped.",
      question: "Why print how many answers were skipped, not just the total?",
      options: [
        "So someone notices if lots of data is being thrown away",
        "Python needs it to finish the loop",
        "It makes the total bigger",
      ],
      answer: 0,
      why: "A total that hides 2 skipped answers looks fine; one that hides 2000 is a warning sign. The count tells people how much to trust the result.",
    },
  },
  {
    kind: "code",
    title: "Speed Limit",
    tag: "Twist",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["error", "param", "logic"],
    mission:
      "The control room sends cart speeds, and some are impossible, like 7 or 0. Write set_speed(n): if n is outside 1-5, raise ValueError(\"speed must be 1-5\"), else return n. The loop below rides that many steps, then turns right. Make it catch the error for a bad speed, print its message, and carry on with the next speed.",
    learn:
      "raise is how a function says no. It stops the function at once, and the caller decides what to do: except ValueError as e catches it, and print(e) shows its clear message.",
    ...trails(
      { moves: "E3 S2 W4", vars: { speeds: [3, 7, 2, 0, 4] }, out: ["speed must be 1-5", "speed must be 1-5"] },
      { moves: "E5 S2 W3", vars: { speeds: [5, 2, 9, 3] }, out: ["speed must be 1-5"] },
      { moves: "E2 S4 W1", vars: { speeds: [-1, 2, 6, 4, 10, 1] }, out: ["speed must be 1-5", "speed must be 1-5", "speed must be 1-5"] },
    ),
    palette: ["F", "R", "rep", "ifelse", "fn"],
    par: 12,
    starter:
      'def set_speed(n):\n    # raise ValueError("speed must be 1-5") when n is outside 1-5\n    return n\n\nfor s in speeds:\n    # catch the ValueError here and print its message\n    steps = set_speed(s)\n    for i in range(steps):\n        forward()\n    right()',
    solution: `${SPEED_FN("n < 1 or n > 5")}\n\n${SPEED_CALLER}`,
    mustFail: [
      // printing instead of raising: the caller never hears "no", so the cart still rides 7 steps
      `def set_speed(n):\n    if n < 1 or n > 5:\n        print("speed must be 1-5")\n    return n\n\n${SPEED_CALLER}`,
      // off by one at the edge: 5 is a real speed
      `${SPEED_FN("n < 1 or n >= 5")}\n\n${SPEED_CALLER}`,
      // off by one at the other edge: 1 is a real speed
      `${SPEED_FN("n <= 1 or n > 5")}\n\n${SPEED_CALLER}`,
      // one try around the whole loop: the first bad speed stops every ride after it
      `${SPEED_FN("n < 1 or n > 5")}\n\ntry:\n    for s in speeds:\n${SPEED_RIDE}\nexcept ValueError as e:\n    print(e)`,
    ],
    hints: [
      "Think of set_speed as a guard at the gate. Which speeds may pass, and which must be stopped?",
      "Inside set_speed, before return n, add an if that checks  n < 1 or n > 5  and raises. Then the loop needs a try / except, like in Typo Tally.",
      "Guard: if n < 1 or n > 5:  raise ValueError(\"speed must be 1-5\"). Loop: put the ride lines inside  try:  and add  except ValueError as e:  print(e)  inside the loop.",
    ],
    ai: {
      title: "Machines that say no",
      body:
        "Real robots, lifts and mine carts check every command against safe limits and refuse the rest. AI assistants do this too: a well-built one refuses a harmful or impossible request and says why, instead of quietly doing something risky.",
      question: "A robot gets the command 'speed 50' but its safe top speed is 5. What should it do?",
      options: ["Go as fast as it can", "Refuse and explain the safe range", "Turn itself off without a word"],
      answer: 1,
      why: "Refusing keeps everyone safe, and a clear reason like 'speed must be 1-5' lets the person send a good command next time.",
    },
  },
  {
    kind: "code",
    title: "Bad Input?",
    tag: "Debug",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["error", "list"],
    mission:
      "The depth gauge gives tunnel lengths, and Nano walks each one and turns left. But it prints \"bad input\" for EVERY reading, even \"3\", and Nano never moves! Find the real bug hiding behind that message and fix it. Then make sure the except only catches bad readings, so a bug like this can never hide again.",
    learn:
      "A bare except: catches every error, even your own typos, and hides them behind a wrong message. Catch only the error you expect, like ValueError, so real bugs still show up with their line number.",
    ...trails(
      { moves: "E3 N2 W4", vars: { readings: ["3", "2?", "2", "4", "o"] }, out: ["bad input: 2?", "bad input: o"] },
      { moves: "E2 N5 W3", vars: { readings: ["2", "5", "x3", "3", "three"] }, out: ["bad input: x3", "bad input: three"] },
      { moves: "E1 N4 W4 S2", vars: { readings: ["1", "4", "4", "#", "2"] }, out: ["bad input: #"] },
    ),
    palette: ["F", "L", "rep", "ifelse"],
    par: 8,
    starter: GAUGE("foward()", "except:"),
    solution: GAUGE("forward()", "except ValueError:"),
    // The verifier can only judge what the program does, so it cannot tell a fixed typo with the bare
    // except still in place from the full fix; the mission and hints ask for both, and these
    // half-fixes (and a too-narrow except) must lose.
    mustFail: [
      GAUGE("foward()", "except ValueError:"),
      GAUGE("forward()", "except NameError:"),
      "for r in readings:\n    n = int(r)\n    for i in range(n):\n        forward()\n    left()",
    ],
    hints: [
      "\"3\" is a perfectly good number, so why does it say bad input? Something else inside the try must be failing.",
      "Change  except:  to  except ValueError:  and run again. Now Python shows the real error and its line.",
      "The error points at  foward()  on line 5. Spell it  forward()  and keep  except ValueError:.",
    ],
    ai: {
      title: "Silent failures",
      body:
        "Hiding errors is risky. A program that swallows every error can be wrong for months with nobody noticing, and security teams warn that catching everything can also hide signs of an attack. Good code fails loudly on bugs and gently on bad input.",
      question: "Why is a bare  except:  risky?",
      options: [
        "It makes the program slower",
        "It catches every error, so real bugs hide behind the wrong message",
        "Python doesn't allow it",
      ],
      answer: 1,
      why: "Here it turned a typo (a NameError) into 'bad input'. Catching only ValueError lets typo errors show up, so you can fix them.",
    },
  },
  {
    kind: "code",
    title: "Outpost Console",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["error", "string", "param", "logic"],
    mission:
      "Commands arrive at the outpost console as text, two words each: \"walk 3\" or \"turn L\". Write run(cmd): walk needs a number 1-9, turn needs L or R, and anything else is an unknown command. For every bad command, raise a clear ValueError, catch it, and print the command, \"->\" and the message. Run only the good ones.",
    learn:
      "Check input at the door: split it, validate every part, and raise a ValueError with a clear message for anything wrong. One try / except around each command keeps the console running after a bad one.",
    ...trails(
      {
        moves: "E3 S2 E3",
        vars: { commands: ["walk 3", "turn R", "walk x", "walk 2", "turn Q", "turn L", "jump 2", "walk 12", "walk 3"] },
        out: ["walk x -> walk needs a number", "turn Q -> turn needs L or R", "jump 2 -> unknown command jump", "walk 12 -> walk must be 1-9"],
      },
      {
        moves: "E2 N4 E2",
        vars: { commands: ["walk 2", "turn L", "walk -1", "walk 4", "dig 1", "turn r", "turn R", "walk 0", "walk 2", "fly 9"] },
        out: ["walk -1 -> walk must be 1-9", "dig 1 -> unknown command dig", "turn r -> turn needs L or R", "walk 0 -> walk must be 1-9", "fly 9 -> unknown command fly"],
      },
    ),
    palette: ["F", "L", "R", "rep", "ifelse", "fn"],
    par: 25,
    starter:
      'def run(cmd):\n    word, arg = cmd.split()\n    # walk: arg must be a number 1-9  ("walk needs a number" / "walk must be 1-9")\n    # turn: arg must be L or R  ("turn needs L or R")\n    # anything else: "unknown command " + word\n\nfor c in commands:\n    run(c)',
    solution: BOSS_OK,
    mustFail: [
      // no range check: "walk 12" sends Nano into the water
      `${CONSOLE(WALK_CHECK(CONV_OK, ""), TURN_OK)}\n\n${CALL_OK}`,
      // int()'s own message is for programmers, not for the miner at the console
      `${CONSOLE(WALK_CHECK("        n = int(arg)", RANGE_OK), TURN_OK)}\n\n${CALL_OK}`,
      // "anything that isn't L must be R": turn Q and turn r spin Nano the wrong way
      `${CONSOLE(WALK_CHECK(CONV_OK, RANGE_OK), '    elif word == "turn":\n        if arg == "L":\n            left()\n        else:\n            right()')}\n\n${CALL_OK}`,
      // one try around the whole loop: the first bad command stops the console
      `${CONSOLE(WALK_CHECK(CONV_OK, RANGE_OK), TURN_OK)}\n\ntry:\n    for c in commands:\n        run(c)\nexcept ValueError as e:\n    print(e)`,
    ],
    hints: [
      "word, arg = cmd.split() gives two texts, like \"walk\" and \"3\". Handle walk, then turn, then everything else.",
      "For walk, wrap n = int(arg) in try and, in its except ValueError, raise ValueError(\"walk needs a number\"). Then raise \"walk must be 1-9\" if n < 1 or n > 9.",
      "For turn: if arg == \"L\" left(), elif arg == \"R\" right(), else raise. Last: for c in commands: try: run(c)  except ValueError as e: print(c, \"->\", e)",
    ],
    ai: {
      title: "Never trust input",
      body:
        "Attackers break systems by sending input the programmer never expected: huge numbers, odd letters, commands that don't exist. Safe programs check every input from outside, including text written by an AI model, before acting on it.",
      question: "An AI chatbot writes the robot command 'walk 99'. What should the console do?",
      options: [
        "Run it, because an AI wrote it",
        "Check it like any other input and refuse it with a clear message",
        "Crash, so someone notices",
      ],
      answer: 1,
      why: "AI output can be wrong too. Validating it like any other input keeps the robot safe, and a clear message helps whoever fixes the command.",
    },
  },
];
