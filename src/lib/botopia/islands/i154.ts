// Island 154 "Folder Fjord" (Y3, island 3 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: File systems: directories as trees, paths, inodes, permissions, and reading shell commands
// Strands: SYS, SEC, PRG. Theme: harbor. Full brief: docs/botopia-islands.json ("154").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 154.
//   1. Tutorial (NEW_KIND:predict, predict-output): Text view: a 6-line shell script (cd, mkdir, ls, cp) with a py2 reference. Predict the final tree listing.
//   2. Practice (py2, write-program): Resolve 8 paths with . and .. against a directory tree dict; print the absolute path or 'NOT FOUND'.
//   3. Twist (py2, write-program): Parse octal modes like '754' digit by digit (no int(s, 8)); print can-read, can-write and can-run for owner, group and others.
//   4. Debug (py2, fix-bug): The resolver lets '../../secret' climb above the root and counts hard links wrongly. Fix both.
//   5. Boss (py2, mini-project): Implement mkdir, touch, ln, rm and ls on an inode table; run a command list from vars and print the final tree; Nano sails to the folder holding the treasure file.
//
// Notes:
// - Every map's printed answer is worked out below by small TypeScript models of the same rules, so the
//   data, the expected lines and Nano's route always match.
// - Practice resolves a path the way a real kernel does: one name at a time, and every folder passed
//   through must exist (so "ghost/../map.txt" is NOT FOUND, unlike a purely text-based clean-up), and
//   ".." at "/" stays at "/".
// - Twist: "no int(s, 8)" is enforced by switching int( ) off (py2Ban), so each digit is turned into a
//   number with ord(ch) - ord("0") and read with the bit masks 4, 2 and 1.
// - Debug: the inode table is a list, like a real disk's (inode 2 is the root, as on ext4). Folders hold
//   real "." and ".." entries, so a folder's correct link count is 2 + its subfolders, exactly as in Unix.
//   The guest is locked in a "jail" folder (like chroot): ".." at the jail root must stay there.
// - Boss: folder names are sailing legs ("E3" = sail east 3 docks), so the folder that finally holds the
//   file named treasure is Nano's route. The route only exists on the map for the right file system.
import type { LevelDef, PyData } from "../levels.ts";
import { trail, trails, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- Practice model: paths in a tree

type Tree = { [name: string]: Tree | string };

/** resolve like a kernel: name by name, folders must exist, ".." at "/" stays at "/" */
function resolvePath(tree: Tree, cwd: string, path: string): string {
  const stack = path.startsWith("/") ? [] : cwd.split("/").filter((p) => p);
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") {
      stack.pop();
      continue;
    }
    let node: Tree | string = tree;
    for (const n of stack) node = (node as Tree)[n];
    if (typeof node === "string" || !(part in node)) return "NOT FOUND";
    stack.push(part);
  }
  return "/" + stack.join("/");
}

function pathMap(dir: "E" | "S" | "N", tree: Tree, cwd: string, paths: string[]): TrailSpec {
  const out = paths.map((p) => resolvePath(tree, cwd, p));
  const found = out.filter((o) => o !== "NOT FOUND").length;
  return { moves: `${dir}${found}`, vars: { tree: tree as PyData, cwd, paths }, out };
}

// ---------------------------------------------------------------- Twist model: rwx from octal digits

function rwx(digit: number) {
  return (digit & 4 ? "r" : "-") + (digit & 2 ? "w" : "-") + (digit & 1 ? "x" : "-");
}

function modeMap(moves: string, files: Array<[string, string]>): TrailSpec {
  const who = ["owner", "group", "others"];
  const out = files.map(([name, mode]) => `${name} ${mode} ` + [...mode].map((c, i) => `${who[i]} ${rwx(Number(c))}`).join(" "));
  const readable = files.filter(([, mode]) => Number(mode[2]) & 4).length;
  if (Number(moves.slice(1)) !== readable) throw new Error(`twist map: ${readable} world-readable files, but the road is ${moves}`);
  return { moves, vars: { files: files as PyData }, out };
}

// ---------------------------------------------------------------- Debug model: an inode table with a jail

type Spec = { [name: string]: Spec | string }; // a text starting with "@" is a hard link to that path

/** build an inode table: index = inode number, folders are {name: inode} with "." and "..", files are text */
function mkfs(root: Spec) {
  const fs: PyData[] = ["", ""];
  const byPath = new Map<string, number>();
  const links: Array<[Record<string, number>, string, string]> = [];
  const dir = (spec: Spec, parent: number | null, path: string): number => {
    const ino = fs.length;
    const e: Record<string, number> = { ".": ino, "..": parent ?? ino };
    fs.push(e);
    byPath.set(path, ino);
    for (const [name, v] of Object.entries(spec)) {
      const p = path === "/" ? `/${name}` : `${path}/${name}`;
      if (typeof v !== "string") e[name] = dir(v, ino, p);
      else if (v.startsWith("@")) links.push([e, name, v.slice(1)]);
      else {
        e[name] = fs.length;
        byPath.set(p, fs.length);
        fs.push(v);
      }
    }
    return ino;
  };
  dir(root, null, "/");
  for (const [e, name, target] of links) {
    const t = byPath.get(target);
    if (t === undefined) throw new Error(`mkfs: no file at ${target}`);
    e[name] = t;
  }
  const ino = (p: string) => {
    const i = byPath.get(p);
    if (i === undefined) throw new Error(`mkfs: no ${p}`);
    return i;
  };
  return { fs, ino };
}

function jailMap(moves: string, root: Spec, jailPath: string, cwdPath: string, requests: string[]): TrailSpec {
  const { fs, ino } = mkfs(root);
  const jail = ino(jailPath);
  const cwd = ino(cwdPath);
  const out: string[] = [];
  for (const path of requests) {
    let cur: number | "NOT FOUND" = path.startsWith("/") ? jail : cwd;
    for (const part of path.split("/")) {
      if (part === "" || cur === "NOT FOUND") continue;
      if (part === ".." && cur === jail) continue;
      const e: PyData = fs[cur];
      cur = typeof e === "object" && !Array.isArray(e) && part in e ? (e[part] as number) : "NOT FOUND";
    }
    out.push(`${path} ${cur}`);
  }
  const count = fs.map(() => 0);
  for (const e of fs) if (typeof e === "object" && !Array.isArray(e)) for (const v of Object.values(e)) count[v as number]++;
  count.forEach((n, i) => n > 0 && out.push(`inode ${i} links ${n}`));
  return { moves, vars: { fs, jail, cwd, requests }, out };
}

// ---------------------------------------------------------------- Boss model: mkdir, touch, ln, rm, ls

function bossMap(commands: string[]): TrailSpec {
  const dirs = new Map<number, Map<string, number>>([[0, new Map()]]);
  const links = new Map<number, number>();
  let next = 1;
  const parts = (p: string) => p.split("/").filter((x) => x);
  const walk = (ps: string[]) => ps.reduce((d, p) => dirs.get(d)!.get(p)!, 0);
  const out: string[] = [];
  for (const cmd of commands) {
    const w = cmd.split(" ");
    const ps = parts(w[1]);
    if (w[0] === "ls") {
      const d = dirs.get(walk(ps))!;
      out.push([...d.keys()].sort().map((n) => (dirs.has(d.get(n)!) ? `${n}/` : n)).join(" "));
      continue;
    }
    const d = dirs.get(walk(ps.slice(0, -1)))!;
    const name = ps[ps.length - 1];
    if (w[0] === "mkdir" || w[0] === "touch") {
      if (d.has(name)) throw new Error(`boss: ${w[1]} exists`);
      d.set(name, next);
      if (w[0] === "mkdir") dirs.set(next, new Map());
      else links.set(next, 1);
      next++;
    } else if (w[0] === "ln") {
      const i = d.get(name)!;
      const np = parts(w[2]);
      dirs.get(walk(np.slice(0, -1)))!.set(np[np.length - 1], i);
      links.set(i, links.get(i)! + 1);
    } else if (w[0] === "rm") {
      const i = d.get(name)!;
      d.delete(name);
      links.set(i, links.get(i)! - 1);
    } else throw new Error(`boss: unknown command ${cmd}`);
  }
  const goal: string[] = [];
  const show = (d: number, path: string) => {
    const e = dirs.get(d)!;
    for (const n of [...e.keys()].sort()) {
      const i = e.get(n)!;
      if (dirs.has(i)) {
        out.push(`${path}${n}/`);
        show(i, `${path}${n}/`);
      } else {
        out.push(`${path}${n} links=${links.get(i)}`);
        if (n === "treasure") goal.push(path);
      }
    }
  };
  show(0, "/");
  if (goal.length !== 1) throw new Error("boss: exactly one file must be named treasure");
  return { moves: parts(goal[0]).join(" "), vars: { commands }, out };
}

// ---------------------------------------------------------------- programs

// Tutorial
const SCRIPT = `# Before the script runs, the folder /harbor holds one file: map.txt
cd /harbor
mkdir boats boats/oars
cp map.txt boats/chart.txt
cp map.txt boats/oars/
cd boats
ls -1R`;
const SCRIPT_REF = `# each folder's path -> the names inside it
tree = {"/harbor": ["map.txt"]}
# mkdir boats boats/oars
tree["/harbor"].append("boats")
tree["/harbor/boats"] = ["oars"]
tree["/harbor/boats/oars"] = []
# cp map.txt boats/chart.txt   and   cp map.txt boats/oars/
tree["/harbor/boats"].append("chart.txt")
tree["/harbor/boats/oars"].append("map.txt")

# cd boats, then ls -1R: list a folder, then every folder inside it
def ls_r(path, shown):
    print(shown + ":")
    for name in sorted(tree[path]):
        print(name)
    for name in sorted(tree[path]):
        if path + "/" + name in tree:
            print("")
            ls_r(path + "/" + name, shown + "/" + name)

ls_r("/harbor/boats", ".")`;

// Practice
const STACK_START = 'if path.startswith("/"):\n        stack = []\n    else:\n        stack = [p for p in cwd.split("/") if p]';
const DOTDOT_SAFE = "if stack:\n                stack.pop()";
const PATHS_TAIL =
  'found = 0\nfor path in paths:\n    where = resolve(path)\n    print(where)\n    if where != "NOT FOUND":\n        found += 1\nfor i in range(found):\n    forward()';
const RESOLVE = (start: string, dotdot: string) =>
  `def resolve(path):\n    ${start}\n    for part in path.split("/"):\n        if part == "" or part == ".":\n            continue\n        if part == "..":\n            ${dotdot}\n            continue\n        node = tree\n        for name in stack:\n            node = node[name]\n        if not isinstance(node, dict) or part not in node:\n            return "NOT FOUND"\n        stack.append(part)\n    return "/" + "/".join(stack)\n\n${PATHS_TAIL}`;
const RESOLVE_OK = RESOLVE(STACK_START, DOTDOT_SAFE);
// tidy the text first (like a string clean-up), check the folders only at the end
const RESOLVE_LEXICAL = `def resolve(path):\n    ${STACK_START}\n    for part in path.split("/"):\n        if part == "" or part == ".":\n            continue\n        if part == "..":\n            ${DOTDOT_SAFE}\n            continue\n        stack.append(part)\n    node = tree\n    for name in stack:\n        if not isinstance(node, dict) or name not in node:\n            return "NOT FOUND"\n        node = node[name]\n    return "/" + "/".join(stack)\n\n${PATHS_TAIL}`;

// Twist
const MODES = (test: string, table: string, digits: string) =>
  `readable = 0\nfor name, mode in files:\n    line = name + " " + mode\n    for who, ch in zip(["owner", "group", "others"], ${digits}):\n        d = ord(ch) - ord("0")\n        bits = ""\n        for bit, letter in ${table}:\n            if ${test}:\n                bits += letter\n            else:\n                bits += "-"\n        line += " " + who + " " + bits\n    print(line)\n    if (ord(mode[2]) - ord("0")) & 4:\n        readable += 1\nfor i in range(readable):\n    forward()`;
const RWX = '[(4, "r"), (2, "w"), (1, "x")]';
const MODES_OK = MODES("d & bit", RWX, "mode");

// Debug
const FOLLOW = "while not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()";
const JAIL = (jailCheck: boolean, skipDots: boolean) =>
  `def resolve(path):\n    if path.startswith("/"):\n        cur = jail\n    else:\n        cur = cwd\n    for part in path.split("/"):\n        if part == "":\n            continue\n` +
  (jailCheck ? '        if part == ".." and cur == jail:\n            continue\n' : "") +
  '        entries = fs[cur]\n        if not isinstance(entries, dict) or part not in entries:\n            return "NOT FOUND"\n        cur = entries[part]\n    return cur\n\nfor path in requests:\n    print(path, resolve(path))\n\nlinks = [0] * len(fs)\nfor entries in fs:\n    if isinstance(entries, dict):\n        for name in entries:\n' +
  (skipDots
    ? '            # "." and ".." are only shortcuts, so they are not counted\n            if name != "." and name != "..":\n                links[entries[name]] += 1\n'
    : "            links[entries[name]] += 1\n") +
  `for ino in range(len(fs)):\n    if links[ino] > 0:\n        print("inode", ino, "links", links[ino])\n\n${FOLLOW}`;

// Boss
const BOSS_HEAD = `dirs = {0: {}}
links = {}
nxt = 1

def walk(parts):
    d = 0
    for p in parts:
        d = dirs[d][p]
    return d

for cmd in commands:
    words = cmd.split()
    parts = [p for p in words[1].split("/") if p]
    if words[0] == "ls":
        d = walk(parts)
        print(" ".join([n + "/" if dirs[d][n] in dirs else n for n in sorted(dirs[d])]))
        continue
    d = walk(parts[:-1])
    name = parts[-1]
    if words[0] == "mkdir":
        dirs[d][name] = nxt
        dirs[nxt] = {}
        nxt += 1
    elif words[0] == "touch":
        dirs[d][name] = nxt
        links[nxt] = 1
        nxt += 1`;
const LN_HARD = `    elif words[0] == "ln":
        ino = dirs[d][name]
        new = [p for p in words[2].split("/") if p]
        dirs[walk(new[:-1])][new[-1]] = ino
        links[ino] += 1`;
// ln treated like cp: the new name gets a brand-new inode
const LN_COPY = `    elif words[0] == "ln":
        new = [p for p in words[2].split("/") if p]
        dirs[walk(new[:-1])][new[-1]] = nxt
        links[nxt] = 1
        nxt += 1`;
const RM_NAME = `    elif words[0] == "rm":
        ino = dirs[d].pop(name)
        links[ino] -= 1`;
// rm treated like "delete the file": every name for that inode disappears
const RM_ALL = `    elif words[0] == "rm":
        ino = dirs[d][name]
        for entries in dirs.values():
            for n in list(entries):
                if entries[n] == ino:
                    entries.pop(n)
        links.pop(ino)`;
const BOSS_TAIL = `
goal = []

def show(d, path):
    for name in sorted(dirs[d]):
        ino = dirs[d][name]
        if ino in dirs:
            print(path + name + "/")
            show(ino, path + name + "/")
        else:
            print(path + name, "links=" + str(links[ino]))
            if name == "treasure":
                goal.append(path)

show(0, "/")
for leg in goal[0].split("/"):
    if leg:
        while facing() != leg[0]:
            right()
        for i in range(int(leg[1:])):
            forward()`;
const BOSS = (ln: string, rm: string) => `${BOSS_HEAD}\n${ln}\n${rm}\n${BOSS_TAIL}`;

// ---------------------------------------------------------------- maps

const P1 = pathMap(
  "E",
  { home: { nano: { "map.txt": "x marks the spot", docks: { "boat.txt": "red sail" } }, kai: { "song.mp3": "la la" } }, etc: { hosts: "127.0.0.1" } },
  "/home/nano",
  ["docks/boat.txt", "../kai/song.mp3", "./map.txt", "/etc/hosts", "../../../etc", "ghost/../map.txt", "map.txt/docks", "docks/./../docks/"],
);
const P2 = pathMap(
  "S",
  { srv: { harbor: { "log.txt": "all calm", ships: { ark: { "crew.txt": "8 bots" }, raft: {} } } }, tmp: {} },
  "/srv/harbor/ships/ark",
  ["crew.txt", "../raft", "../../log.txt", "/tmp/../srv/./harbor", "../../../../../../tmp", "../sloop/../raft", "/srv/harbor/log.txt/ships", "raft"],
);
const P3 = pathMap(
  "N",
  { docs: { "a.txt": "alpha", b: { "c.txt": "gamma" } }, bin: { ls: "program", cp: "program" } },
  "/docs/b",
  ["c.txt", "..", "../a.txt", "/bin/ls", "../../bin/./cp", "/..", "../../..", "nope/../../a.txt"],
);

const T1 = modeMap("E3", [["diary.txt", "600"], ["map.png", "644"], ["sail.sh", "755"], ["tide.sh", "754"], ["log.txt", "640"]]);
const T2 = modeMap("S2", [["key.pem", "400"], ["notes.md", "664"], ["run.py", "750"], ["web.html", "604"], ["box", "711"]]);
const T3 = modeMap("N3", [["photo.jpg", "644"], ["vault", "000"], ["tool", "755"], ["pub", "777"], ["drop", "733"], ["team.doc", "660"]]);

const D1 = jailMap(
  "E3 S2 E3",
  { srv: { guest: { docs: { "plan.txt": "@/srv/guest/notes.txt" }, "notes.txt": "sail at dawn" }, "secret.txt": "the admin password" }, passwd: "root:x:0:0" },
  "/srv/guest",
  "/srv/guest/docs",
  ["plan.txt", "../notes.txt", "/docs/plan.txt", "../../secret.txt", "/../../passwd", "."],
);
const D2 = jailMap(
  "S3 E4 N2",
  { home: { kai: { "diary.txt": "my secrets" }, guest: { "map.txt": "x marks the spot", boats: { "ark.txt": "two by two", "chart.txt": "@/home/guest/map.txt" } } } },
  "/home/guest",
  "/home/guest/boats",
  ["chart.txt", "../map.txt", "/boats/ark.txt", "../../kai/diary.txt", "/../guest/map.txt", "..", "/"],
);
const D3 = jailMap(
  "E2 N3 E3 S2",
  {
    etc: { shadow: "password hashes" },
    var: { www: { site: { "index.html": "<h1>Harbor</h1>", img: { "logo.png": "a boat" }, "home.html": "@/var/www/site/index.html" } } },
  },
  "/var/www/site",
  "/var/www/site/img",
  ["logo.png", "../index.html", "/home.html", "../../../../etc/shadow", "/img/../img/./logo.png", "../../www"],
);

const B1 = bossMap([
  "mkdir /E3",
  "mkdir /E3/S2",
  "mkdir /E3/N2",
  "mkdir /S2",
  "touch /S2/loot",
  "ln /S2/loot /E3/S2/treasure",
  "ln /S2/loot /E3/N2/backup",
  "rm /S2/loot",
  "ls /E3",
  "ls /E3/S2",
]);
const B2 = bossMap([
  "mkdir /N2",
  "mkdir /N2/E4",
  "mkdir /N2/W1",
  "mkdir /N2/E4/N1",
  "touch /N2/W1/treasure",
  "ls /N2",
  "ln /N2/W1/treasure /N2/E4/N1/treasure",
  "rm /N2/W1/treasure",
  "touch /N2/W1/note",
  "ls /N2/E4/N1",
]);
const B3 = bossMap([
  "mkdir /S3",
  "mkdir /E2",
  "mkdir /S3/E2",
  "mkdir /S3/E2/S1",
  "touch /E2/treasure",
  "ln /E2/treasure /S3/E2/S1/chest",
  "ln /S3/E2/S1/chest /S3/E2/S1/treasure",
  "rm /E2/treasure",
  "rm /S3/E2/S1/chest",
  "ls /S3/E2/S1",
  "ls /",
]);

// ---------------------------------------------------------------- levels

export const ISLAND_154: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial (predict, text view)
  {
    kind: "predict",
    title: "Read the Harbor Script",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Folder Fjord! The harbor master left a shell script. A shell reads one command per line: cd changes the current folder, mkdir makes folders, cp copies a file, and ls -1R lists a folder and then every folder inside it, one name per line. Read the script and type exactly what the last line prints.",
    learn:
      "A file system is a tree of folders (directories) and files. Shell commands act on paths relative to the current folder, so you can predict a script by tracking where you are and what each folder holds.",
    view: "text",
    lang: "shell",
    program: SCRIPT,
    reference: SCRIPT_REF,
    ask: "output",
    ...trail({ moves: "E2 S2 E2" }),
    hints: [
      "Draw the tree as you go. After the mkdir line, /harbor holds map.txt and boats, and boats holds oars.",
      "Both cp lines copy map.txt: one copy is named chart.txt inside boats, the other keeps its name inside boats/oars. Then cd boats makes /harbor/boats the current folder.",
      "ls -1R prints \".:\" and the names in the current folder (sorted), then a blank line, then \"./oars:\" and the names inside oars.",
    ],
    ai: {
      title: "\"Anyone with the link\"",
      body:
        "Cloud drives let you share a file with chosen people, or with \"anyone with the link\". The second choice has no login check at all: if the link is forwarded, posted or leaked, the person who has it can open the file.",
      question: "You share a cloud folder with \"anyone with the link\". Who can open it?",
      options: [
        "Only the people you sent the link to",
        "Anyone who gets hold of the link, even people you never sent it to",
        "Only people in your school",
      ],
      answer: 1,
      why: "The link itself is the key. For private files, share with named accounts instead, so the service checks who is asking.",
    },
  },
  // ------------------------------------------------------------ 2. Practice
  {
    kind: "code",
    title: "Dot, Dot, Slash",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["string", "dict", "list"],
    mission:
      "The harbor's file tree is a dictionary: tree holds folders as dictionaries and files as text, like {\"home\": {\"nano\": {\"map.txt\": \"...\"}}}. cwd is the current folder, like \"/home/nano\". For each of the 8 paths, print where it really leads as an absolute path, or NOT FOUND. Resolve the way the operating system does: one name at a time, . means stay, .. means the parent (and .. at / stays at /), every name must really exist, and only a folder can hold more names. Then Nano sails one dock for every path that was found.",
    learn:
      "An absolute path starts at / (the root); a relative path starts at the current folder. A resolver keeps a stack of folder names: a name pushes, .. pops, . does nothing, and each step must really exist.",
    ...trails(P1, P2, P3),
    palette: ["F", "while"],
    par: 27,
    starter: `def resolve(path):\n    # start a stack of folder names: empty for an absolute path,\n    # or the names in cwd for a relative one\n    # then handle each part of path.split("/") in turn\n    return "NOT FOUND"\n\n${PATHS_TAIL}`,
    solution: RESOLVE_OK,
    mustFail: [
      // tidy the text first and only check the final path, so "ghost/../map.txt" looks fine
      RESOLVE_LEXICAL,
      // forgetting that /.. is /: popping an empty stack crashes
      RESOLVE(STACK_START, "stack.pop()"),
      // forgetting the current folder: every path is treated as absolute
      RESOLVE("stack = []", DOTDOT_SAFE),
    ],
    hints: [
      "Split the path on \"/\". Empty parts (from a leading or doubled slash) and \".\" change nothing. The stack starts empty for a path that starts with /, otherwise it holds the names in cwd.",
      "For \"..\", pop the stack only if it is not empty. For a normal name, walk from tree down through the stack to the current folder, and check that the folder is a dict and holds the name before you push it.",
      "node = tree, then for name in stack: node = node[name]. If not isinstance(node, dict) or part not in node: return \"NOT FOUND\". At the end return \"/\" + \"/\".join(stack).",
    ],
    ai: {
      title: "Your home folder is not a safe",
      body:
        "On a shared Linux or Mac computer, each user has a home folder, and the permissions decide who else may look inside. But the administrator (root) can read every file on the machine, and so can anyone who takes the disk out, unless the disk is encrypted. Cloud drives are the same: the company that runs the servers can technically reach what you store, unless it is end-to-end encrypted.",
      question: "You save a private file in your home folder on a school computer. Who could still read it?",
      options: [
        "Nobody but you, ever",
        "The computer's administrators, because root can read every file",
        "Only your teacher",
      ],
      answer: 1,
      why: "Permissions stop other normal users, but root skips permission checks. For really private data, use encryption or keep it off shared machines.",
    },
  },
  // ------------------------------------------------------------ 3. Twist
  {
    kind: "code",
    title: "Seven, Five, Four",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["string", "logic", "tuple"],
    py2Ban: ["int"],
    mission:
      "Every file has a mode like 754: three octal digits for the owner, the group and others. Each digit is three bit flags added up: 4 = read (r), 2 = write (w), 1 = run (x). files is a list like [[\"sail.sh\", \"755\"], ...]. int( ) is switched off, so turn each digit into a number yourself with ord, then print a line like sail.sh 755 owner rwx group r-x others r-x (a - for each missing right). Then Nano sails one dock for every file that others (everyone) may read.",
    learn:
      "A permission digit is a little bit field: test each flag with & (d & 4 for read, d & 2 for write, d & 1 for run). So 5 is 4 + 1 = r-x, not \"big enough for everything\".",
    ...trails(T1, T2, T3),
    palette: ["F", "while"],
    par: 17,
    starter:
      'readable = 0\nfor name, mode in files:\n    line = name + " " + mode\n    # for owner, group and others: turn the digit into a number d,\n    # then add r, w and x (or -) to the line\n    print(line)\n    # count the file if others may read it\nfor i in range(readable):\n    forward()',
    solution: MODES_OK,
    mustFail: [
      // "the bigger the digit, the more rights": 5 is read as rwx, 4 as rwx too
      MODES("d >= bit", RWX, "mode"),
      // the flags in the wrong order: 1 taken as read and 4 as run
      MODES("d & bit", '[(1, "r"), (2, "w"), (4, "x")]', "mode"),
      // reading the digits from the right: the last digit taken as the owner's
      MODES("d & bit", RWX, "reversed(mode)"),
    ],
    hints: [
      "Pair the three names with the three digits: for who, ch in zip([\"owner\", \"group\", \"others\"], mode). The digit's value is ord(ch) - ord(\"0\").",
      "Check the flags one at a time, in the order r, w, x: for bit, letter in [(4, \"r\"), (2, \"w\"), (1, \"x\")]. A flag is on when d & bit is not 0.",
      "Add letter when d & bit, otherwise \"-\". After the line is printed, others is mode[2]: count the file when (ord(mode[2]) - ord(\"0\")) & 4.",
    ],
    ai: {
      title: "Why chmod 777 is a red flag",
      body:
        "Mode 777 gives everyone on the machine read, write and run rights. It often \"fixes\" an error quickly, but then any user, or any program an attacker gets running, can change the file. Security teams follow the principle of least privilege: give each person or program only the rights it really needs.",
      question: "A web app's upload folder gives an error. What is the best fix?",
      options: [
        "chmod 777 the folder so the error goes away",
        "Give only the web app's own user the write right it needs",
        "Run the web app as root",
      ],
      answer: 1,
      why: "Least privilege: the smallest right that works. 777 and root both let one bug or attacker change far more than the upload folder.",
    },
  },
  // ------------------------------------------------------------ 4. Debug
  {
    kind: "code",
    title: "Escape from the Guest Jail",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["dict", "list", "string"],
    mission:
      "Guests on the harbor server are locked in a jail folder: for them, / means the jail, like chroot. fs is the inode table: fs[n] is a folder (a dict of name to inode, with \".\" and \"..\") or a file's text. The resolver prints each request with the inode it reaches, or NOT FOUND, then the link count of every used inode. Two bugs: \"../../secret.txt\" climbs out of the jail and reads files outside it, and the link counts are wrong. Fix both. Nano's road code is fine.",
    learn:
      "A hard link is a directory entry that names an inode, and \".\" and \"..\" are real entries too: so a folder has 2 + (number of subfolders) links. A safe resolver must never let \"..\" leave its root.",
    ...trails(D1, D2, D3),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 32,
    starter: JAIL(false, true),
    solution: JAIL(true, false),
    mustFail: [
      // only the jail fixed: the link counts still skip "." and ".."
      JAIL(true, true),
      // only the counts fixed: ".." still climbs out of the jail
      JAIL(false, false),
    ],
    hints: [
      "Run it and look at request \"../../secret.txt\" on map 1: it reaches an inode, but secret.txt is outside the jail. Then look at the jail folder's own link count.",
      "The jail's \"..\" entry points to its real parent. When cur is the jail and the part is \"..\", stay where you are: add: if part == \"..\" and cur == jail: continue.",
      "For the counts, \".\" and \"..\" ARE hard links (that is why a Unix folder has 2 + subfolders links). Delete the line that skips them and count every entry: links[entries[name]] += 1.",
    ],
    ai: {
      title: "The ../ attack",
      body:
        "Path traversal is one of the most common web bugs: an attacker sends a file name full of ../ to climb out of the folder a server meant to share. In October 2021, Apache HTTP Server 2.4.49 had such a bug (CVE-2021-41773): a crafted URL could read files outside the web folder, and attackers used it within days.",
      question: "What is the safest way for a server to handle a file name from a visitor?",
      options: [
        "Delete every \"../\" from the text and trust the rest",
        "Resolve the full path, then refuse it unless it is still inside the shared folder",
        "Only allow names shorter than 20 letters",
      ],
      answer: 1,
      why: "Filters like removing \"../\" are easy to trick (\"....//\" becomes \"../\"). Resolving first and checking the real result is the reliable defence.",
    },
  },
  // ------------------------------------------------------------ 5. Boss
  {
    kind: "code",
    title: "The Treasure Inode",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["dict", "recursion", "string"],
    mission:
      "Build a tiny file system! dirs maps a folder's inode to its {name: inode} entries (inode 0 is /), and links maps a file's inode to its link count. Run every line of commands: mkdir and touch make a new inode; ln old new adds a second name for the same inode; rm removes one name; ls prints a folder's sorted names on one line, with / after folders. Then print the final tree (folders as /E3/, files as /E3/S2/treasure links=2). Folder names are sailing legs: E3 means 3 docks east. Sail Nano to the folder holding the file named treasure.",
    learn:
      "A folder only maps names to inode numbers; the inode is the file itself. ln adds a name and rm removes one: the data survives until its last link is gone. That is why linking a file, or moving it on the same disk, is instant but copying is not.",
    ...trails(B1, B2, B3),
    palette: ["F", "L", "R", "while", "ifelse", "fn"],
    par: 51,
    starter: `dirs = {0: {}}\nlinks = {}\nnxt = 1\n\ndef walk(parts):\n    # follow the folder names from inode 0 and return the inode you reach\n    return 0\n\nfor cmd in commands:\n    words = cmd.split()\n    # ls: print the folder's sorted names, with / after folders\n    # mkdir / touch: a new inode nxt, named in its parent folder\n    # ln old new: the new name points to the SAME inode\n    # rm: remove one name, the inode loses one link\n\ngoal = []\n\ndef show(d, path):\n    # print every folder and file under d (sorted), and remember\n    # the folder path that holds the file named treasure\n    pass\n\nshow(0, "/")\n# sail Nano along the legs of goal[0], like "/E3/S2/"`,
    solution: BOSS(LN_HARD, RM_NAME),
    mustFail: [
      // ln treated like a copy: the new name gets its own inode, so the link counts never go up
      BOSS(LN_COPY, RM_NAME),
      // rm treated like "delete the file": every name for that inode disappears, and the treasure with it
      BOSS(LN_HARD, RM_ALL),
    ],
    hints: [
      "Split each command into words and the path into names (skip empty parts). walk(names) starts at d = 0 and does d = dirs[d][p] for each name. For most commands, walk to the parent (parts[:-1]) and use parts[-1] as the name.",
      "mkdir: dirs[d][name] = nxt and dirs[nxt] = {}. touch: dirs[d][name] = nxt and links[nxt] = 1. Add 1 to nxt after both. ln: put the OLD inode under the new name and add 1 to links[ino]. rm: ino = dirs[d].pop(name), then links[ino] -= 1.",
      "show(d, path) loops over sorted(dirs[d]): a folder prints path + name + \"/\" and recurses; a file prints path + name, \"links=\" + str(links[ino]) and, if name == \"treasure\", appends path to goal. To sail: for each leg in goal[0].split(\"/\"), turn right until facing() == leg[0], then forward int(leg[1:]) times.",
    ],
    ai: {
      title: "An AI helper wants your whole drive",
      body:
        "AI assistants can now read files in cloud drives to summarise or search them. Many ask for access to the whole drive, even when you only need help with one document. Deleting a file later also may not erase it at once: services keep backups and version history for a while.",
      question: "An AI app asks to read your entire cloud drive so it can summarise one essay. What would you do?",
      options: [
        "Allow it: it is quicker",
        "Share only that one essay, or paste just the text it needs",
        "Never use AI helpers with your files",
      ],
      answer: -1,
      whyEach: [
        "It is quick, but the app (and anyone who breaks into it) could then read every file, including other people's shared work.",
        "This is least privilege: the helper gets exactly what the task needs and nothing more.",
        "Very safe, but you also miss useful tools. Checking what access an app asks for is often a better balance.",
      ],
      why: "Who can read your files is your choice. Like file permissions, give each app the smallest access that does the job, and check what you have shared from time to time.",
    },
  },
];
