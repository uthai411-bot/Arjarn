// Island 177 "Raster Range" (Y4, island 13 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Graphics and human-computer interaction: rasterising lines, colour and contrast, and accessible interface design
// Strands: REP, DES, MTH, IMP. Theme: meadow. Full brief: docs/botopia-islands.json ("177").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 177.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: draw a line from (0,0) to (7,3) on a grid. Predict the filled cells.
//   2. Practice (py2, write-program): Rasterise a triangle outline and fill it with scanlines; print the grid.
//   3. Twist (py2, write-program): Compute contrast ratios (x100 integers) using the provided sRGB-to-linear table; print PASS for at least 4.5:1.
//   4. Debug (py2, fix-bug): Steep lines skip cells and negative slopes draw backwards. Fix both.
//   5. Boss (py2, mini-project): A UI spec is a list of dicts (size, fg, bg, countdown, preTicked); print every violation (touch target under 48, contrast under 4.5, timers, pre-ticked consent); Nano paints the fixed screen.
//
// Notes on how the briefs are built:
// - Every grid uses screen coordinates: grid[y][x], with y = 0 on the TOP row and y growing downward,
//   like a real frame buffer. Programs print the grid row by row, "#" for a lit pixel.
// - Colours are 3-digit hex codes like "#36c" (each digit d means the channel value 17 * d), so the
//   provided sRGB-to-linear table `lin` has just 16 entries: lin[d] is the linear light of digit d, times
//   10000. Luminance and contrast stay whole numbers: L = (2126 r + 7152 g + 722 b) // 10000 and
//   ratio x100 = (lighter + 500) * 100 // (darker + 500), which is WCAG's (L1 + 0.05) / (L2 + 0.05).
// - The "48" touch-target rule in the Boss is the team's own rule (Material Design's 48 dp guidance);
//   WCAG 2.2 itself asks for at least 24 px (AA) and 44 px (AAA). The mission says so.
// - Nano walks with the result: one tile per filled pixel (Practice), per passing pair (Twist), along the
//   cells of the steep path line (Debug) and one tile per repaired widget (Boss).
// - Debug: the buggy line() steps y the wrong way, so on map 1 the check mark is drawn mirrored (going down);
//   on maps 2 and 3 the mirrored lines run off the bottom of the grid (an IndexError), which is the same
//   bug showing up louder.
import type { LevelDef } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

type Pt = [number, number];
type D = "N" | "E" | "S" | "W";

const blank = (w: number, h: number) => Array.from({ length: h }, () => Array<string>(w).fill("."));
const rows = (g: string[][]) => g.map((r) => r.join(""));

// ---------------------------------------------------------------- 1. Tutorial: one shallow line

const TUTORIAL = `W = 8
H = 4
grid = [["." for x in range(W)] for y in range(H)]

x0, y0, x1, y1 = 0, 0, 7, 3
dx = x1 - x0
dy = y1 - y0
err = 2 * dy - dx
y = y0
for x in range(x0, x1 + 1):
    grid[y][x] = "#"
    if err > 0:
        y += 1
        err -= 2 * dx
    err += 2 * dy

for row in grid:
    print("".join(row))`;

// ---------------------------------------------------------------- 2. Practice: triangle outline + scanline fill

/** the workshop's all-direction Bresenham (given in the starter), as a model for the expected output */
function lineAll(g: string[][], x0: number, y0: number, x1: number, y1: number) {
  const dx = Math.abs(x1 - x0),
    dy = -Math.abs(y1 - y0),
    sx = x0 < x1 ? 1 : -1,
    sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    g[y0][x0] = "#";
    if (x0 === x1 && y0 === y1) return;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
}
function triangle(w: number, h: number, tri: Pt[]) {
  const g = blank(w, h);
  for (let i = 0; i < 3; i++) lineAll(g, ...tri[i], ...tri[(i + 1) % 3]);
  let filled = 0;
  for (const row of g) {
    const xs = row.flatMap((c, x) => (c === "#" ? [x] : []));
    if (xs.length)
      for (let x = xs[0]; x <= xs[xs.length - 1]; x++)
        if (row[x] === ".") {
          row[x] = "o";
          filled++;
        }
  }
  return { grid: rows(g), filled };
}
function triMap(dir: D, jetty: D, W: number, H: number, tri: Pt[]): TrailSpec {
  const t = triangle(W, H, tri);
  return { moves: `${dir}${t.filled}`, branches: [{ at: 2, moves: `${jetty}2` }], vars: { W, H, tri }, out: [...t.grid, `filled ${t.filled}`] };
}

const LINE_ALL = `def line(grid, x0, y0, x1, y1):
    dx = abs(x1 - x0)
    dy = -abs(y1 - y0)
    sx = 1 if x0 < x1 else -1
    sy = 1 if y0 < y1 else -1
    err = dx + dy
    while True:
        grid[y0][x0] = "#"
        if x0 == x1 and y0 == y1:
            return
        e2 = 2 * err
        if e2 >= dy:
            err += dy
            x0 += sx
        if e2 <= dx:
            err += dx
            y0 += sy`;
const EDGES = (n = 3) => `for i in range(${n}):
    a = tri[i]
    b = tri[(i + 1) % 3]
    line(grid, a[0], a[1], b[0], b[1])`;
const SCANLINE = `for row in grid:
    xs = [x for x in range(W) if row[x] == "#"]
    if xs:
        for x in range(xs[0], xs[-1] + 1):
            if row[x] == ".":
                row[x] = "o"
                filled += 1`;
/** wrong: flip inside/outside at every outline pixel (breaks on a one-pixel apex and on flat runs) */
const PARITY = `for row in grid:
    inside = False
    for x in range(W):
        if row[x] == "#":
            inside = not inside
        elif inside:
            row[x] = "o"
            filled += 1`;
/** wrong: fill the whole bounding box of the three corners */
const BBOX = `xs = [p[0] for p in tri]
ys = [p[1] for p in tri]
for y in range(min(ys), max(ys) + 1):
    for x in range(min(xs), max(xs) + 1):
        if grid[y][x] == ".":
            grid[y][x] = "o"
            filled += 1`;
const TRI_PROGRAM = (edges: string, fill: string) => `${LINE_ALL}

grid = [["." for x in range(W)] for y in range(H)]
${edges}
filled = 0
${fill}
for row in grid:
    print("".join(row))
print("filled", filled)
for i in range(filled):
    forward()`;
const TRI_OK = TRI_PROGRAM(EDGES(), SCANLINE);
const TRI_STARTER = `${LINE_ALL}

grid = [["." for x in range(W)] for y in range(H)]
# TODO 1: draw the three edges of tri with line(): corner 0 to 1, 1 to 2, and 2 back to 0
filled = 0
# TODO 2: scanline fill: in each row, paint every "." between the leftmost "#"
#         and the rightmost "#" with "o", and count it in filled
for row in grid:
    print("".join(row))
print("filled", filled)
for i in range(filled):
    forward()`;

// ---------------------------------------------------------------- 3. Twist + 5. Boss: contrast

/** sRGB-to-linear table for the 16 hex digits (channel value 17 * d), times 10000, rounded */
const LIN = [0, 56, 160, 331, 578, 908, 1329, 1845, 2462, 3185, 4020, 4969, 6038, 7231, 8550, 10000];
const HEXD = "0123456789abcdef";
const lumOf = (c: string) => {
  const [r, g, b] = [1, 2, 3].map((i) => LIN[HEXD.indexOf(c[i])]);
  return Math.floor((2126 * r + 7152 * g + 722 * b) / 10000);
};
const ratioOf = (fg: string, bg: string) => {
  const a = lumOf(fg) + 500,
    b = lumOf(bg) + 500;
  return Math.floor((Math.max(a, b) * 100) / Math.min(a, b));
};

type Pair = [string, string, string];
function pairMap(dir: D, jetty: D, at: number, pairs: Pair[]): TrailSpec {
  const out = pairs.map(([n, fg, bg]) => {
    const r = ratioOf(fg, bg);
    return `${n} ${r} ${r >= 450 ? "PASS" : "FAIL"}`;
  });
  const passed = out.filter((l) => l.endsWith("PASS")).length;
  return { moves: `${dir}${passed}`, branches: [{ at, moves: `${jetty}1` }], vars: { lin: LIN, pairs }, out };
}

const LUM = (r = "lin[HEX.index(colour[1])]", g = "lin[HEX.index(colour[2])]", b = "lin[HEX.index(colour[3])]", mix = "(2126 * r + 7152 * g + 722 * b) // 10000") => `def lum(colour):
    r = ${r}
    g = ${g}
    b = ${b}
    return ${mix}`;
const RATIO = (ret = "max(a, b) * 100 // min(a, b)") => `def ratio(fg, bg):
    a = lum(fg) + 500
    b = lum(bg) + 500
    return ${ret}`;
const CONTRAST = (lum = LUM(), ratio = RATIO(), cmp = ">=") => `HEX = "0123456789abcdef"

${lum}

${ratio}

passed = 0
for name, fg, bg in pairs:
    r = ratio(fg, bg)
    if r ${cmp} 450:
        print(name, r, "PASS")
        passed += 1
    else:
        print(name, r, "FAIL")
for i in range(passed):
    forward()`;
const CONTRAST_OK = CONTRAST();
const CONTRAST_STARTER = `HEX = "0123456789abcdef"

def lum(colour):
    # TODO: look up each hex digit of colour (colour[1], colour[2], colour[3]) in lin,
    # then mix them: (2126 * r + 7152 * g + 722 * b) // 10000
    return 0

def ratio(fg, bg):
    # TODO: (lighter + 500) * 100 // (darker + 500)
    return 100

passed = 0
for name, fg, bg in pairs:
    r = ratio(fg, bg)
    # TODO: print name, r and PASS (at least 450) or FAIL; count the passes
    print(name, r)
for i in range(passed):
    forward()`;

// ---------------------------------------------------------------- 4. Debug: the broken line tool

/** the fixed line tool: swap x and y for steep lines, and step y toward the end point */
function lineFixed(g: string[][], x0: number, y0: number, x1: number, y1: number) {
  const steep = Math.abs(y1 - y0) > Math.abs(x1 - x0);
  if (steep) [x0, y0, x1, y1] = [y0, x0, y1, x1];
  if (x0 > x1) [x0, y0, x1, y1] = [x1, y1, x0, y0];
  const dx = x1 - x0,
    dy = Math.abs(y1 - y0),
    sy = y0 < y1 ? 1 : -1;
  let err = 2 * dy - dx,
    y = y0,
    n = 0;
  for (let x = x0; x <= x1; x++) {
    if (steep) g[x][y] = "#";
    else g[y][x] = "#";
    n++;
    if (err > 0) {
      y += sy;
      err -= 2 * dx;
    }
    err += 2 * dy;
  }
  return n;
}
type Seg = [number, number, number, number];
function iconMap(dir: D, jetty: D, W: number, H: number, segs: Seg[]): TrailSpec {
  const g = blank(W, H);
  let n = 0;
  for (const s of segs) n = lineFixed(g, ...s);
  return { moves: `${dir}${n - 1}`, branches: [{ at: 1, moves: `${jetty}2` }], vars: { W, H, segs }, out: rows(g) };
}

const LINE_DEBUG = (steep: boolean, sign: boolean) => `def line(grid, x0, y0, x1, y1):
${steep ? "    steep = abs(y1 - y0) > abs(x1 - x0)\n    if steep:\n        x0, y0, x1, y1 = y0, x0, y1, x1\n" : ""}    if x0 > x1:
        x0, y0, x1, y1 = x1, y1, x0, y0
    dx = x1 - x0
    dy = abs(y1 - y0)
${sign ? "    sy = 1 if y0 < y1 else -1\n" : ""}    err = 2 * dy - dx
    y = y0
    count = 0
    for x in range(x0, x1 + 1):
${steep ? '        if steep:\n            grid[x][y] = "#"\n        else:\n            grid[y][x] = "#"' : '        grid[y][x] = "#"'}
        count += 1
        if err > 0:
            y += ${sign ? "sy" : "1"}
            err -= 2 * dx
        err += 2 * dy
    return count`;
const ICON = (line: string) => `${line}

grid = [["." for x in range(W)] for y in range(H)]
for s in segs:
    n = line(grid, s[0], s[1], s[2], s[3])
for row in grid:
    print("".join(row))
# the last segment is Nano's path: walk from its first pixel to its last
for i in range(n - 1):
    forward()`;

// ---------------------------------------------------------------- 5. Boss: the kind design review

type Widget = { name: string; size: number; fg: string; bg: string; countdown: number; preTicked: boolean };
const wd = (name: string, size: number, fg: string, bg: string, countdown = 0, preTicked = false): Widget => ({ name, size, fg, bg, countdown, preTicked });
function review(dir: D, jetty: D, screen: Widget[]): TrailSpec {
  const out: string[] = [];
  let fixed = 0;
  const after = screen.map((w0) => {
    const w = { ...w0 };
    let problems = 0;
    if (w.size < 48) {
      out.push(`${w.name} small ${w.size}`);
      w.size = 48;
      problems++;
    }
    const r = ratioOf(w.fg, w.bg);
    if (r < 450) {
      out.push(`${w.name} contrast ${r}`);
      w.fg = ratioOf("#000", w.bg) >= ratioOf("#fff", w.bg) ? "#000" : "#fff";
      problems++;
    }
    if (w.countdown > 0) {
      out.push(`${w.name} timer ${w.countdown}`);
      w.countdown = 0;
      problems++;
    }
    if (w.preTicked) {
      out.push(`${w.name} preticked`);
      w.preTicked = false;
      problems++;
    }
    if (problems > 0) fixed++;
    return w;
  });
  out.push(`fixed ${fixed} of ${screen.length}`);
  for (const w of after) out.push(`paint ${w.name} ${w.size} ${w.fg} ${w.bg}`);
  return { moves: `${dir}${fixed}`, branches: [{ at: 1, moves: `${jetty}2` }], vars: { lin: LIN, screen }, out };
}

const REVIEW = (o: { small?: string; contrastFix?: string; timer?: string; chain?: boolean; ratio?: string } = {}) => {
  const el = o.chain ? "elif" : "if";
  return `HEX = "0123456789abcdef"

${LUM()}

${o.ratio ?? RATIO()}

fixed = 0
for w in screen:
    name = w["name"]
    problems = 0
    r = ratio(w["fg"], w["bg"])
    if ${o.small ?? 'w["size"] < 48'}:
        print(name, "small", w["size"])
        w["size"] = 48
        problems += 1
    ${el} r < 450:
        print(name, "contrast", r)
        ${o.contrastFix ?? 'w["fg"] = "#000" if ratio("#000", w["bg"]) >= ratio("#fff", w["bg"]) else "#fff"'}
        problems += 1
    ${el} ${o.timer ?? 'w["countdown"] > 0'}:
        print(name, "timer", w["countdown"])
        w["countdown"] = 0
        problems += 1
    ${el} w["preTicked"]:
        print(name, "preticked")
        w["preTicked"] = False
        problems += 1
    if problems > 0:
        fixed += 1
print("fixed", fixed, "of", len(screen))
for w in screen:
    print("paint", w["name"], w["size"], w["fg"], w["bg"])
for i in range(fixed):
    forward()`;
};
const REVIEW_OK = REVIEW();
const REVIEW_STARTER = `HEX = "0123456789abcdef"

def lum(colour):
    # TODO: your luminance from the Twist (lin table, weights 2126, 7152, 722)
    return 0

def ratio(fg, bg):
    # TODO: (lighter + 500) * 100 // (darker + 500)
    return 2100

fixed = 0
for w in screen:
    name = w["name"]
    # TODO: check ALL four rules in this order, print one line per problem and fix it:
    #   size under 48          ->  name small size       (fix: size = 48)
    #   ratio under 450        ->  name contrast ratio   (fix: fg = "#000" or "#fff", the better one)
    #   countdown above 0      ->  name timer countdown  (fix: countdown = 0)
    #   preTicked is True      ->  name preticked        (fix: preTicked = False)
    # count fixed: the widgets that had at least one problem
print("fixed", fixed, "of", len(screen))
for w in screen:
    print("paint", w["name"], w["size"], w["fg"], w["bg"])
for i in range(fixed):
    forward()`;

// ---------------------------------------------------------------- levels

export const ISLAND_177: LevelDef[] = [
  // ---------------------------------------------------------------- 1. Tutorial
  {
    kind: "predict",
    title: "Staircase of Pixels",
    tag: "Tutorial",
    theme: "meadow",
    mission:
      "Welcome to Raster Range, where every picture on a screen is built from square pixels. A screen cannot draw a perfect slanted line, so it lights the pixels closest to it. This program draws a line from (0, 0) to (7, 3) with Bresenham's algorithm, using only whole numbers. y = 0 is the TOP row and y grows downward, like on every screen. Predict the 4 rows it prints, using # for a lit pixel and . for a dark one.",
    learn:
      "Bresenham's algorithm walks x one pixel at a time and keeps an error term in whole numbers. When the error says the true line has drifted more than half a pixel away, y takes one step. No decimals, no rounding: just adds and compares.",
    question: "What does the program print? Type all 4 rows.",
    view: "py2",
    program: TUTORIAL,
    ask: "output",
    ...trails({ moves: "E4 S2", branches: [{ at: 2, moves: "N2" }] }),
    hints: [
      "Each x from 0 to 7 lights exactly one pixel, so every printed column has one # in it. Trace err: it starts at 2 * 3 - 7 = -1.",
      "Each round err grows by 2 * dy = 6. When err > 0 before that, y steps down and err drops by 2 * dx = 14. So y changes after x = 1, x = 3 and x = 5.",
      "The pixels are (0,0) (1,0) (2,1) (3,1) (4,2) (5,2) (6,3) (7,3): two # per row, moving right by 2 each row.",
    ],
    ai: {
      title: "Pictures for people who cannot see them",
      body:
        "A picture is only pixels. A screen reader, the software blind people use to hear a page, cannot describe it unless someone writes alt text. AI image describers now help: since 2023 the Be My Eyes app has used an AI model to describe photos. But AI descriptions can be confidently wrong, so they help most when a person can check them.",
      question: "A website auto-fills every image's alt text with an AI caption and never checks it. What is the main risk?",
      options: [
        "Images will load more slowly",
        "Blind users may be told something false, and cannot see the picture to notice",
        "Screen readers cannot read AI text",
      ],
      answer: 1,
      why: "The person who relies on the alt text is the one person who cannot spot a wrong caption. AI captions are a helpful start, but important images need a human check.",
    },
  },
  // ---------------------------------------------------------------- 2. Practice
  {
    kind: "code",
    title: "Fill the Meadow Triangle",
    tag: "Practice",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["list", "comp", "algo"],
    mission:
      "The meadow sign is a triangle. tri holds its 3 corners as [x, y] pixels, and the grid is W pixels wide and H tall (y = 0 is the top row). The workshop's line() already draws a line in any direction. First draw the outline: the three edges, closing the shape. Then fill it with scanlines: in each row, paint every dark pixel between the leftmost # and the rightmost # with o, and count them. Print the grid and filled. Nano walks one tile per filled pixel.",
    learn:
      "A scanline fill works one row at a time: for a convex shape like a triangle, everything between the leftmost and rightmost edge pixel of a row is inside. Graphics cards fill triangles row by row in the same spirit, millions of times a second.",
    ...trails(
      triMap("E", "S", 9, 6, [[1, 5], [4, 0], [8, 5]]),
      triMap("S", "W", 9, 7, [[0, 0], [8, 2], [3, 6]]),
      triMap("N", "E", 10, 6, [[2, 0], [9, 5], [0, 4]]),
      triMap("W", "N", 8, 8, [[1, 1], [6, 2], [3, 7]]),
    ),
    palette: ["F", "while"],
    par: 35,
    starter: TRI_STARTER,
    solution: TRI_OK,
    mustFail: [
      // outline only: forgot the fill
      TRI_PROGRAM(EDGES(), ""),
      // forgot the closing edge from the last corner back to the first
      TRI_PROGRAM(EDGES(2), SCANLINE),
      // even-odd toggling at every outline pixel: a one-pixel apex or a flat run of # flips it wrongly
      TRI_PROGRAM(EDGES(), PARITY),
      // filling the bounding box of the corners paints outside the triangle
      TRI_PROGRAM(EDGES(), BBOX),
    ],
    hints: [
      "The edges are tri[0] to tri[1], tri[1] to tri[2] and tri[2] back to tri[0]. A loop over i with tri[(i + 1) % 3] does all three.",
      "For the fill, look at one row at a time: xs = [x for x in range(W) if row[x] == \"#\"]. A row with no # stays dark.",
      "if xs: loop x from xs[0] to xs[-1] (range(xs[0], xs[-1] + 1)), and where row[x] == \".\" set it to \"o\" and add 1 to filled.",
    ],
    ai: {
      title: "The curb-cut effect",
      body:
        "Curb cuts, the small ramps at street corners, were built for wheelchair users, yet parents with prams, travellers with suitcases and delivery workers use them every day. Design for disabled people often helps everyone: captions help in noisy places, and clear shapes help on a sunny screen. The WHO estimates that about 1.3 billion people, one in six, live with a significant disability.",
      question: "What does the curb-cut effect suggest about accessible design?",
      options: [
        "It only matters for a very small group, so it can wait",
        "Features built for disabled people often make things better for many other people too",
        "It always makes a product slower and uglier",
      ],
      answer: 1,
      why: "Accessibility is not a niche extra. Ramps, captions, clear contrast and big buttons help a huge number of people in everyday situations, including you on a bad day.",
    },
  },
  // ---------------------------------------------------------------- 3. Twist
  {
    kind: "code",
    title: "Can You Read It?",
    tag: "Twist",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["string", "param", "tuple"],
    mission:
      "Now the meadow signs get colours. Each pair is [name, fg, bg]: text colour and background as hex like \"#36c\", where each digit is one channel. Light is not linear, so lin[d] gives the real light of hex digit d (times 10000). A colour's luminance is (2126 r + 7152 g + 722 b) // 10000, because our eyes see green as far brighter than blue. The contrast ratio x100 is (lighter + 500) * 100 // (darker + 500). Print name, ratio and PASS when it is at least 450 (4.5:1), else FAIL. Careful: the text can be the lighter colour! Nano walks one tile per PASS.",
    learn:
      "Contrast compares relative luminance, not raw colour numbers: convert each channel to linear light, weight green most and blue least, then divide the lighter (plus 0.05) by the darker (plus 0.05). WCAG asks for at least 4.5:1 for normal text.",
    ...trails(
      pairMap("E", "N", 1, [["title", "#000", "#fff"], ["hint", "#777", "#fff"], ["link", "#36c", "#fff"], ["badge", "#fff", "#f80"], ["menu", "#eee", "#333"]]),
      pairMap("S", "E", 2, [["leaf", "#380", "#fff"], ["night", "#ccc", "#222"], ["alert", "#c00", "#fec"], ["mint", "#fff", "#4c8"], ["deep", "#9cf", "#036"], ["stone", "#666", "#fff"]]),
      pairMap("W", "S", 1, [["sky", "#fff", "#08f"], ["ink", "#123", "#ffe"], ["moss", "#9b6", "#fff"], ["lamp", "#ff0", "#000"], ["plum", "#c39", "#000"]]),
    ),
    palette: ["F", "while"],
    par: 20,
    starter: CONTRAST_STARTER,
    solution: CONTRAST_OK,
    mustFail: [
      // always fg over bg: dark text on a light background gets a ratio below 1
      CONTRAST(LUM(), RATIO("a * 100 // b")),
      // forgot the table: treats the hex digit as linear light
      CONTRAST(LUM("HEX.index(colour[1]) * 10000 // 15", "HEX.index(colour[2]) * 10000 // 15", "HEX.index(colour[3]) * 10000 // 15")),
      // equal weights: our eyes are not equally sensitive to red, green and blue
      CONTRAST(LUM(undefined, undefined, undefined, "(r + g + b) // 3")),
      // exactly 4.5:1 still passes
      CONTRAST(LUM(), RATIO(), ">"),
    ],
    hints: [
      "colour[1], colour[2] and colour[3] are the three hex digits. HEX.index(digit) turns a digit into 0 to 15, the index into lin.",
      "Add 500 to both luminances (that is the 0.05 in WCAG). The lighter one goes on top: max(a, b) * 100 // min(a, b).",
      "lum: r = lin[HEX.index(colour[1])] (and the same for g, b), return (2126 * r + 7152 * g + 722 * b) // 10000. Then PASS when r >= 450.",
    ],
    ai: {
      title: "Colour is not enough",
      body:
        "About 1 in 12 men and 1 in 200 women have a colour vision deficiency, most often red-green. Many more people read screens in sunlight, on cheap displays, or with ageing eyes. That is why WCAG asks for 4.5:1 contrast for normal text and says colour must never be the only signal. AI design tools can generate pretty palettes that fail these checks, so teams test them automatically.",
      question: "A form marks wrong fields only by turning their border red. What is the most inclusive fix?",
      options: [
        "Use a brighter red",
        "Add an icon and a text message as well, with enough contrast",
        "Make the red border blink",
      ],
      answer: 1,
      why: "Someone who cannot tell red from green, or who uses a screen reader, misses a colour-only signal. Text plus an icon, in good contrast, works for everyone.",
    },
  },
  // ---------------------------------------------------------------- 4. Debug
  {
    kind: "code",
    title: "The Leaky Line Tool",
    tag: "Debug",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["algo", "tuple", "param"],
    mission:
      "Someone wrote a faster line() for the meadow icons, and the icons look broken. segs is a list of [x0, y0, x1, y1] lines, drawn in order; the last one is Nano's path, and Nano walks along its pixels. Two bugs hide in line(): steep lines (more rows than columns) skip pixels, and lines that go UP the screen (y getting smaller) are drawn going DOWN instead, and can even run off the bottom of the grid. Run map 1 first: the check mark should go up to the right. Fix both bugs so every icon prints correctly.",
    learn:
      "A one-octant Bresenham only works for gentle slopes going one way. The full version swaps x and y when the line is steep (then steps along y), and moves y by sy, which is +1 or -1 toward the end point.",
    ...trails(
      iconMap("E", "S", 8, 10, [[0, 3, 2, 5], [2, 5, 6, 0]]),
      iconMap("N", "W", 9, 8, [[0, 7, 8, 3], [0, 0, 8, 0], [4, 7, 2, 0]]),
      iconMap("S", "E", 8, 9, [[0, 8, 7, 8], [7, 8, 3, 0], [2, 0, 0, 8]]),
    ),
    palette: ["F", "while"],
    par: 30,
    starter: ICON(LINE_DEBUG(false, false)),
    solution: ICON(LINE_DEBUG(true, true)),
    mustFail: [
      // fixed only the steep case: lines going up are still mirrored
      ICON(LINE_DEBUG(true, false)),
      // fixed only the direction: steep lines still skip rows
      ICON(LINE_DEBUG(false, true)),
    ],
    hints: [
      "Draw the steep path (2, 5) to (6, 0) by hand: it needs 6 pixels, one per row. How many times does the loop over x run? Then look at the line y += 1.",
      "Steep fix: if abs(y1 - y0) > abs(x1 - x0), swap the roles of x and y before the loop, and paint grid[x][y] instead of grid[y][x]. Direction fix: sy = 1 if y0 < y1 else -1.",
      "Add steep = abs(y1 - y0) > abs(x1 - x0) and if steep: x0, y0, x1, y1 = y0, x0, y1, x1 at the top; inside the loop paint grid[x][y] when steep; and use y += sy.",
    ],
    ai: {
      title: "Bugs that only hit some people",
      body:
        "This line tool worked for gentle lines and failed only for some directions, so a quick test could miss it. Real systems do the same to people: a 2020 Stanford study found that five big speech recognition systems made about twice as many errors for Black speakers as for white speakers. Testing with many kinds of users is how such bugs are found.",
      question: "How do teams best catch a bug that only hurts some users?",
      options: [
        "Test only with the developers, who know the product best",
        "Test across many kinds of input and people, including the edge cases",
        "Wait for complaints after launch",
      ],
      answer: 1,
      why: "Developers tend to test the cases they imagine. Deliberately testing many directions, accents, abilities and devices finds the bugs before they hurt someone.",
    },
  },
  // ---------------------------------------------------------------- 5. Boss
  {
    kind: "code",
    title: "The Kind Design Review",
    tag: "Boss",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["dict", "string", "algo"],
    mission:
      "The Raster Range app needs a review before launch. screen is a list of widgets from the design tool, each a dict with name, size (px), fg, bg, countdown (seconds) and preTicked. Check every widget against all four rules, in this order, and print one line per problem: size under 48 (the team's touch-target rule, from Material Design) prints name small size; contrast under 450 prints name contrast ratio; a countdown above 0 (fake urgency) prints name timer countdown; a pre-ticked consent box prints name preticked. Fix each problem (size 48, fg #000 or #fff, whichever contrasts more, countdown 0, preTicked False). Print fixed N of M, then paint every widget. Nano walks one tile per repaired widget.",
    learn:
      "Accessibility and honesty can be checked like any other spec: every rule is a test over the data. Report EVERY problem, not just the first, then fix it in a way that respects the user: bigger targets, readable text, no fake pressure, consent only when the user gives it.",
    ...trails(
      review("E", "N", [wd("buy", 40, "#777", "#fff", 10), wd("news", 48, "#000", "#fff", 0, true), wd("close", 24, "#fff", "#f80"), wd("night", 48, "#555", "#222"), wd("help", 56, "#036", "#eee")]),
      review("S", "W", [wd("join", 44, "#fff", "#4c8", 30, true), wd("menu", 48, "#ccc", "#222"), wd("deal", 64, "#ff0", "#fff", 5), wd("ok", 48, "#fff", "#08f"), wd("back", 47, "#000", "#ffe")]),
      review("N", "E", [wd("cookies", 52, "#999", "#eee", 0, true), wd("save", 48, "#123", "#ffe"), wd("timer", 36, "#369", "#036", 60), wd("quit", 48, "#679", "#fff")]),
    ),
    palette: ["F", "while"],
    par: 38,
    starter: REVIEW_STARTER,
    solution: REVIEW_OK,
    mustFail: [
      // stops at the first problem of each widget: the review must report EVERY problem
      REVIEW({ chain: true }),
      // "under 48" means 47 or less: exactly 48 is fine
      REVIEW({ small: 'w["size"] <= 48' }),
      // any countdown field counts as a timer, even 0
      REVIEW({ timer: 'w["countdown"] >= 0' }),
      // always paints black text, even on a dark background
      REVIEW({ contrastFix: 'w["fg"] = "#000"' }),
      // fg over bg without putting the lighter colour on top
      REVIEW({ ratio: RATIO("a * 100 // b") }),
    ],
    hints: [
      "Use four separate if statements, not elif: one widget can break several rules at once. Count fixed when a widget had at least one problem.",
      "Reuse lum() and ratio() from the Twist. For the fix, compare ratio(\"#000\", w[\"bg\"]) with ratio(\"#fff\", w[\"bg\"]) and keep the bigger one (black wins a tie).",
      "Inside the loop: if w[\"size\"] < 48: print(name, \"small\", w[\"size\"]), w[\"size\"] = 48 and problems += 1; the same shape for r < 450, w[\"countdown\"] > 0 and w[\"preTicked\"]; then if problems > 0: fixed += 1.",
    ],
    ai: {
      title: "Dark patterns",
      body:
        "Designer Harry Brignull coined the term dark patterns in 2010 for interfaces that trick people: fake countdown timers, pre-ticked boxes, hidden costs, and cancel buttons that are hard to find. Law is catching up. In 2019 the EU's top court ruled in the Planet49 case that a pre-ticked box is not valid consent, and the EU Digital Services Act bans online platforms from using deceptive designs.",
      question: "Why is a pre-ticked \"Yes, share my data\" box a dark pattern?",
      options: [
        "Because ticking boxes is slow",
        "Because it counts the user's silence as a yes, when consent should be an active choice",
        "Because the box is too small",
      ],
      answer: 1,
      why: "Consent means the person chose it. A box that starts ticked relies on people not noticing, which is why the EU court ruled it is not valid consent.",
    },
  },
];
