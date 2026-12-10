// Island 80 "Soundwave Shore" (G8, island 6 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: Sound and images as data: samples, file size, and lossy vs lossless
// Strands: REP, SYS, MTH, IMP. Theme: harbor. Full brief: docs/botopia-islands.json ("80").
// Levels (built from the 5 briefs):
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: wave = [0,3,5,3,0,-3,-5,-3]; print(len(wave)), print(max(wave)), print(wave[2:5]). Predict.
//   2. Practice (py2, write-program): Print the size in KB (// 1024) of a 640x480 24-bit image and of 3 s of 44100 Hz 16-bit mono sound (bits // 8 // 1024). 2 maps.
//   3. Twist (py2, write-program): Compress [0,0,0,5,5,1] to '3x0 2x5 1x1', decompress it, and print True if it equals the original (revisits Pixel Patch).
//   4. Debug (py2, fix-bug): A shrinker should keep every second sample with wave[::2] but uses wave[1::3]; the restored length is wrong. Fix it; the AI card asks what was lost forever.
//   5. Boss (py2, mini-project): Given 4 tracks (rate, bits, seconds), print each size and the total, then which track fits a 200 KB limit after halving the sample rate.
// Notes: in the Twist, compress( ) is given (the child met run-length codes on Pixel Patch) and the child
// writes decompress( ); the program also prints the rebuilt list, so printing True alone can't win.
// In the Debug and Boss levels Nano's walk depends on the data (one step per kept sample, one pier per
// track), so the bug and the answer show up on the map as well as in the printed lines.
import type { LevelDef } from "../levels.ts";
import { grid, trails } from "./trail.ts";

/** walk a winding one-wide road to the flag, turning whichever way the road goes */
const FOLLOW = "while not at_flag():\n    if path_left():\n        left()\n    elif path_right():\n        right()\n    forward()";
/** walk a road that only turns right */
const DRIVE_TURN = "while not at_flag():\n    if not path_ahead():\n        right()\n    forward()";

/** Practice: the two size sums */
const SIZES = (image: string, sound: string) =>
  `image_kb = ${image}\nsound_kb = ${sound}\nprint("image", image_kb, "KB")\nprint("sound", sound_kb, "KB")\n${DRIVE_TURN}`;

/** Twist: the run-length compressor the child is given */
const COMPRESS =
  'def compress(xs):\n    parts = []\n    count = 1\n    for i in range(1, len(xs)):\n        if xs[i] == xs[i - 1]:\n            count += 1\n        else:\n            parts.append(str(count) + "x" + str(xs[i - 1]))\n            count = 1\n    parts.append(str(count) + "x" + str(xs[-1]))\n    return " ".join(parts)';
const RLE = (decompress: string) =>
  `${COMPRESS}\n\n${decompress}\n\ncode = compress(wave)\nback = decompress(code)\nprint(code)\nprint(back)\nprint(back == wave)\n${FOLLOW}`;

/** Debug: the shrinker that should keep every second sample */
const SHRINK = (slice: string) =>
  `small = wave[${slice}]  # keep every second sample\nrestored = []\nfor s in small:\n    restored += [s, s]  # play each kept sample twice\n    forward()\nprint(len(wave), len(restored))\nprint(restored)\nright()\nwhile not at_flag():\n    forward()`;

/** Boss: the playlist report */
const SIZE_KB = "def size_kb(rate, bits, seconds):\n    return rate * bits * seconds // 8 // 1024";
const PLAYLIST = (sizeKb: string, fits: string) =>
  `${sizeKb}\n\ntotal = 0\nfor t in tracks:\n    kb = size_kb(t["rate"], t["bits"], t["seconds"])\n    print(t["name"], kb)\n    total += kb\nprint("total", total)\nfor t in tracks:\n    forward()\n    forward()\n    if ${fits}:\n        print("fits:", t["name"])\n        break\nleft()\nwhile not at_flag():\n    forward()`;
const track = (name: string, rate: number, bits: number, seconds: number) => ({ name, rate, bits, seconds });

/** Boss maps: a boardwalk with a pier every 2 steps; the flag is at the end of pier `k` (1..4) */
const pier = (k: number) => ({
  moves: `E${2 * k} N3`,
  branches: [
    ...[1, 2, 3].filter((j) => j < k).map((j) => ({ at: 2 * j, moves: "N2" })),
    ...(k < 4 ? [{ at: 2 * k, moves: `E${8 - 2 * k}` }] : []),
  ],
});

export const ISLAND_80: LevelDef[] = [
  // ---------------------------------------------------------------- 1. Tutorial: a sound wave is a list of samples
  {
    kind: "predict",
    title: "Wave in a List",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Soundwave Shore! A microphone turns the sound of the sea into numbers: it measures the wave many times a second and saves each measurement, called a sample, in a list. Read the program and predict exactly what it prints.",
    learn:
      "A sound wave can be stored as a list of samples. len( ) counts the samples, max( ) finds the loudest push of the wave, and a slice like wave[2:5] gives the samples at positions 2, 3 and 4 (not 5).",
    view: "py2",
    program: "wave = [0, 3, 5, 3, 0, -3, -5, -3]\nprint(len(wave))\nprint(max(wave))\nprint(wave[2:5])",
    ask: "output",
    ...grid(["#....#", "S....F", "#.##.#"], "E"),
    hints: [
      "Count the numbers between the square brackets. Negative samples and zeros count too.",
      "max( ) gives the biggest number, not the last one. For the slice, positions start at 0, so position 2 holds the third number.",
      "wave[2:5] takes positions 2, 3 and 4, which hold 5, 3 and 0. The three lines are 8, then 5, then [5, 3, 0].",
    ],
    ai: {
      title: "Sound as numbers",
      body:
        "Music on a CD or in a streaming app is stored as samples. CD-quality sound takes 44,100 samples every second for each speaker. That is fast enough to capture sounds up to about 22,000 vibrations per second, a little higher than people can hear.",
      question: "What is one sample of a sound?",
      options: [
        "A whole song saved in a file",
        "One measurement of the sound wave at one moment, saved as a number",
        "A short advert played before a song",
      ],
      answer: 1,
      why: "A sample is a single number: how far the wave pushes the air at one instant. Thousands of them in a row, played back fast, rebuild the sound.",
    },
  },

  // ---------------------------------------------------------------- 2. Practice: file size from the settings
  {
    kind: "code",
    title: "How Big Is the Postcard?",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["var", "print"],
    mission:
      "The harbor postcard shop sends a photo and a sound clip with every card. Each map gives the photo's width, height and depth (bits per pixel) and the clip's rate (samples per second), bits (per sample) and seconds. Work out both sizes in KB, so the two lines print the right numbers. Nano then walks to the flag.",
    learn:
      "File size comes from the settings. Image bits = width × height × depth. Sound bits = rate × bits × seconds (one channel). Divide by 8 to get bytes and by 1024 to get kilobytes (KB): bits // 8 // 1024.",
    ...trails(
      {
        moves: "E4 S3",
        vars: { width: 640, height: 480, depth: 24, rate: 44100, bits: 16, seconds: 3 },
        out: ["image 900 KB", "sound 258 KB"],
      },
      {
        moves: "S3 W5",
        vars: { width: 800, height: 600, depth: 24, rate: 22050, bits: 8, seconds: 5 },
        out: ["image 1406 KB", "sound 107 KB"],
      },
    ),
    palette: ["F", "R", "while", "if"],
    conds: ["pathAhead", "atFlag"],
    par: 8,
    starter: SIZES("0  # width x height x depth, in bits, then // 8 // 1024", "0  # rate x bits x seconds, in bits, then // 8 // 1024"),
    solution: SIZES("width * height * depth // 8 // 1024", "rate * bits * seconds // 8 // 1024"),
    mustFail: [
      // forgot that 8 bits make a byte
      SIZES("width * height * depth // 1024", "rate * bits * seconds // 1024"),
      // used 1000 instead of 1024 bytes in a kilobyte
      SIZES("width * height * depth // 8 // 1000", "rate * bits * seconds // 8 // 1000"),
      // forgot the depth and the bits per sample: counted pixels and samples, not bits
      SIZES("width * height // 1024", "rate * seconds // 1024"),
    ],
    hints: [
      "Each pixel is stored with depth bits, and each sound sample with the number of bits in bits. How many pixels does the photo have? How many samples does the clip have?",
      "Pixels = width * height, so the photo has width * height * depth bits. The clip has rate * seconds samples, so rate * bits * seconds bits.",
      "image_kb = width * height * depth // 8 // 1024  and  sound_kb = rate * bits * seconds // 8 // 1024",
    ],
    ai: {
      title: "Why songs are squeezed",
      body:
        "One minute of CD-quality stereo sound is about 10 MB. Streaming apps usually send roughly 1 to 2.5 MB per minute instead, by compressing the song first. Smaller files load faster, use less of your phone's data plan and need less storage on the servers.",
      question: "A clip has 44,100 samples per second and 16 bits per sample. What happens to its size if you double the seconds?",
      options: ["It stays the same", "It doubles", "It gets 16 times bigger"],
      answer: 1,
      why: "Size = rate × bits × seconds. Doubling one of the three numbers doubles the whole product, so twice as long means twice as big.",
    },
  },

  // ---------------------------------------------------------------- 3. Twist: lossless run-length codes
  {
    kind: "code",
    title: "Squeeze and Unsqueeze",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["string", "list", "param"],
    mission:
      "Remember the run-length colour codes from Pixel Patch? compress(wave) is ready: it turns [0, 0, 0, 5, 5, 1] into \"3x0 2x5 1x1\" (3 zeros, 2 fives, 1 one). Finish decompress(code) so it rebuilds the list from the code. The program then prints the code, the rebuilt list, and True if nothing was lost.",
    learn:
      "Run-length coding is lossless: decompress(compress(x)) gives back exactly x, every sample. Text from split( ) is still text, so int( ) turns \"5\" into the number 5 before you rebuild the list.",
    ...trails(
      { moves: "E2 N2 E3 S2 E2", vars: { wave: [0, 0, 0, 5, 5, 1] }, out: ["3x0 2x5 1x1", "[0, 0, 0, 5, 5, 1]", "True"] },
      { moves: "S3 E2 S2 W4", vars: { wave: [2, 2, 7, 7, 7, 2, 2, 2] }, out: ["2x2 3x7 3x2", "[2, 2, 7, 7, 7, 2, 2, 2]", "True"] },
      { moves: "N2 W3 N2 E4", vars: { wave: [4, 4, 4, 4, -4, -4, 0] }, out: ["4x4 2x-4 1x0", "[4, 4, 4, 4, -4, -4, 0]", "True"] },
    ),
    palette: ["F", "L", "R", "while", "if", "ifelse", "fn"],
    conds: ["pathLeft", "pathRight", "atFlag"],
    par: 28,
    starter: RLE('def decompress(code):\n    out = []\n    # for each part like "3x0": add the value 3 times\n    return out'),
    solution: RLE('def decompress(code):\n    out = []\n    for part in code.split():\n        n, v = part.split("x")\n        out += [int(v)] * int(n)\n    return out'),
    mustFail: [
      // forgot int( ) on the value: the list is full of text like "0", not numbers
      RLE('def decompress(code):\n    out = []\n    for part in code.split():\n        n, v = part.split("x")\n        out += [v] * int(n)\n    return out'),
      // added each value once and ignored the count
      RLE('def decompress(code):\n    out = []\n    for part in code.split():\n        n, v = part.split("x")\n        out.append(int(v))\n    return out'),
    ],
    hints: [
      "code.split() cuts \"3x0 2x5 1x1\" into the parts [\"3x0\", \"2x5\", \"1x1\"]. Loop over the parts.",
      "Each part splits again at the x:  n, v = part.split(\"x\")  gives n = \"3\" and v = \"0\". Both are still text, so use int( ).",
      "Inside the loop:  out += [int(v)] * int(n)  adds the value int(n) times. Then return out.",
    ],
    ai: {
      title: "Lossless or lossy?",
      body:
        "Lossless formats like ZIP, PNG and FLAC give back every bit of the original, just like your run-length code. Lossy formats like MP3, AAC and JPEG throw away details people hardly notice, so their files are much smaller, but the original can never be rebuilt exactly.",
      question: "Which kind of compression can always be undone perfectly?",
      options: ["Lossy, like MP3", "Lossless, like FLAC or run-length codes", "Neither kind"],
      answer: 1,
      why: "Lossless compression only writes the same information in a shorter way, so decompressing gives back the exact original. Lossy compression deletes information on purpose.",
    },
  },

  // ---------------------------------------------------------------- 4. Debug: a lossy shrinker with the wrong slice
  {
    kind: "code",
    title: "The Wobbly Shrinker",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["list", "print"],
    mission:
      "The harbor radio halves its sound files: it should keep every second sample, starting with the first, then play each kept sample twice so the clip is the right length again. Nano takes one step for each kept sample, then turns right. But the clip comes back too short and Nano turns too early. Find the bug and fix it.",
    learn:
      "A slice has three parts, wave[start:stop:step]. Leave out start to begin at position 0, leave out stop to go to the end, and step says how far to jump each time. Halving a sound by skipping samples is lossy: the skipped samples are gone for good.",
    ...trails(
      { moves: "E4 S3", vars: { wave: [0, 3, 5, 3, 0, -3, -5, -3] }, out: ["8 8", "[0, 0, 5, 5, 0, 0, -5, -5]"] },
      { moves: "S5 W3", vars: { wave: [2, 4, 6, 8, 6, 4, 2, 0, -2, 0] }, out: ["10 10", "[2, 2, 6, 6, 6, 6, 2, 2, -2, -2]"] },
      { moves: "N3 E4", vars: { wave: [1, 7, 1, 7, 1, 7] }, out: ["6 6", "[1, 1, 1, 1, 1, 1]"] },
    ),
    palette: ["F", "R", "while", "fn"],
    conds: ["atFlag"],
    par: 10,
    starter: SHRINK("1::3"),
    solution: SHRINK("::2"),
    mustFail: [
      SHRINK("1::3"),
      // right length, wrong samples: starts at the second sample
      SHRINK("1::2"),
      // keeps every third sample
      SHRINK("::3"),
    ],
    hints: [
      "Run it and compare the two numbers on the first line. The restored clip should be as long as the wave. Which line chooses the samples?",
      "wave[1::3] starts at position 1 and jumps 3 at a time. You want to start at position 0 and jump 2 at a time.",
      "Line 1:  small = wave[::2]",
    ],
    ai: {
      title: "Lost forever",
      body:
        "Your fixed shrinker keeps half the samples and throws the rest away. On the last map the wave was 1, 7, 1, 7, 1, 7 and the restored clip is all 1s: the fast wobble between 1 and 7, the highest note that clip could hold, vanished. Some AI tools claim to 'restore' old recordings, but they can only guess what was there.",
      question: "After small = wave[::2], can any program get the missing samples back exactly?",
      options: [
        "Yes, an AI tool can always rebuild them",
        "No, they were thrown away; a program can only guess them",
        "Yes, by playing the clip more slowly",
      ],
      answer: 1,
      why: "The missing numbers are not stored anywhere any more. A smart tool can make a good guess that sounds nice, but a guess is not the original. That is what lossy means.",
    },
  },

  // ---------------------------------------------------------------- 5. Boss: the shore playlist
  {
    kind: "code",
    title: "The Shore Playlist",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["param", "dict", "list", "print"],
    mission:
      "Boss! The ferry wants 4 sea sounds for its playlist. tracks is a list of dictionaries with \"name\", \"rate\", \"bits\" and \"seconds\". Print each track's name and size in KB on its own line (like \"gulls 430\"), then the word \"total\" and the sum of those sizes. Then walk the boardwalk: 2 steps to each track's pier. At the first track that fits in 200 KB once its rate is halved, print \"fits:\" and its name, then turn left and walk to the flag.",
    learn:
      "Write the size rule once as a function, size_kb(rate, bits, seconds), and call it everywhere. Halving the sample rate (rate // 2) halves the file but keeps fewer samples of the wave: smaller, but lossy.",
    ...trails(
      {
        ...pier(2),
        vars: { tracks: [track("gulls", 22050, 16, 10), track("waves", 44100, 8, 6), track("bell", 44100, 16, 5), track("foghorn", 22050, 16, 12)] },
        out: ["gulls 430", "waves 258", "bell 430", "foghorn 516", "total 1634", "fits: waves"],
      },
      {
        ...pier(3),
        vars: { tracks: [track("engine", 44100, 16, 8), track("rain", 22050, 16, 14), track("seals", 22050, 8, 15), track("drums", 44100, 16, 5)] },
        out: ["engine 689", "rain 602", "seals 322", "drums 430", "total 2043", "fits: seals"],
      },
      {
        ...pier(1),
        vars: { tracks: [track("anchor", 16000, 8, 25), track("wind", 44100, 16, 6), track("ferry", 48000, 16, 7), track("crabs", 44100, 24, 4)] },
        out: ["anchor 390", "wind 516", "ferry 656", "crabs 516", "total 2078", "fits: anchor"],
      },
    ),
    palette: ["F", "L", "while", "if", "fn"],
    conds: ["atFlag"],
    par: 17,
    solution: PLAYLIST(SIZE_KB, 'size_kb(t["rate"] // 2, t["bits"], t["seconds"]) <= 200'),
    mustFail: [
      // forgot to halve the rate: nothing fits, Nano walks off the end of the boardwalk
      PLAYLIST(SIZE_KB, 'kb <= 200'),
      // used 1000 bytes in a kilobyte
      PLAYLIST("def size_kb(rate, bits, seconds):\n    return rate * bits * seconds // 8 // 1000", 'size_kb(t["rate"] // 2, t["bits"], t["seconds"]) <= 200'),
      // halved the size limit check the wrong way round: compared the full size with 200 // 2
      PLAYLIST(SIZE_KB, 'size_kb(t["rate"], t["bits"], t["seconds"]) <= 200 // 2'),
    ],
    hints: [
      "Start with def size_kb(rate, bits, seconds): it returns rate * bits * seconds // 8 // 1024, the rule from How Big Is the Postcard?",
      "Loop 1: for t in tracks, work out kb from t[\"rate\"], t[\"bits\"] and t[\"seconds\"], print(t[\"name\"], kb) and add kb to total. Print \"total\" and total after the loop.",
      "Loop 2: forward() twice, then  if size_kb(t[\"rate\"] // 2, t[\"bits\"], t[\"seconds\"]) <= 200:  print(\"fits:\", t[\"name\"]) and break. After it: left() and walk to the flag.",
    ],
    ai: {
      title: "The energy behind the music",
      body:
        "Every song you stream is sent from a data centre, a building full of computers that run day and night and need cooling. Data centres use roughly 1 to 2 percent of the world's electricity, and AI is making that share grow. Smaller files and downloading a favourite song once, instead of streaming it again and again, both save energy.",
      question: "Should music apps choose a lower sound quality by default, to save data and energy?",
      options: [
        "Yes, most people can't hear the difference",
        "No, listeners should get the best quality unless they choose less",
        "Let each person pick, and show how much data each choice uses",
      ],
      answer: -1,
      whyEach: [
        "Saving energy for millions of listeners adds up, but some people do notice and may feel they were not asked.",
        "Respecting the listener matters, but the best quality uses more data, energy and phone battery for every song.",
        "Giving people the facts lets them choose, though many people never change the default setting.",
      ],
      why: "There is no single right answer. Good design weighs sound quality, people's choice, cost and the planet, and is honest about the trade-offs.",
    },
  },
];
