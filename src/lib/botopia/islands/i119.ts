// Island 119 "Stack Spires" (G12, island 6 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: How the web works in layers: encapsulation, DNS with caching, and HTTP requests
// Strands: NET, SEC, REP. Theme: city. Full brief: docs/botopia-islands.json ("119").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 119.
//   1. Tutorial (py2, faded-copy): Worked nested dicts for tcp, ip and link headers around an HTTP message; write unwrap() that prints each layer from outside in.
//   2. Practice (py2, write-program): Split 'GET /map HTTP/1.1\nHost: ...' into method, path and a headers dict; look up the path in a routes dict and print '200 OK' or '404 Not Found'.
//   3. Twist (py2, write-program): A resolver checks a cache dict with expiry ticks before asking the 'root' dict; print each IP and the cache hits for 10 requests.
//   4. Debug (NEW_KIND:predict, predict-output): Text view: a 6-line JavaScript fetch() with a py2 reference. Predict the request line and the status that is printed.
//   5. Boss (py2, mini-project): Resolve with the cache, build the request, wrap it in layers, unwrap at the server, answer from routes, and print every step; Nano delivers the reply.
//
// How Nano moves: the data the child decodes IS Nano's route (a text like "forward forward right forward"),
// so a wrong unwrap, a wrong parse or a wrong cache sends Nano the wrong way. In the Twist every cache miss
// is a run to the root server, so Nano walks one block per miss and only the right cache ends on the flag.
// The IP addresses come from the ranges kept for examples and documentation (192.0.2.x, 198.51.100.x, 203.0.113.x).
import type { LevelDef, PyData } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

type D = "N" | "E" | "S" | "W";
const DIRS = "NESW";

/** Route words for a road: the turn into each new direction, then one "forward" per block. */
function wordsFrom(moves: string, facing: D): { words: string[]; facing: D } {
  const words: string[] = [];
  let d = DIRS.indexOf(facing);
  for (const m of moves.trim().split(/\s+/)) {
    const nd = DIRS.indexOf(m[0]);
    if (nd !== d) words.push((d + 1) % 4 === nd ? "right" : "left");
    d = nd;
    for (let i = 0; i < Number(m.slice(1)); i++) words.push("forward");
  }
  return { words, facing: DIRS[d] as D };
}
const routeOf = (moves: string) => wordsFrom(moves, moves.trim()[0] as D).words.join(" ");

const DRIVE_LOOP = 'for w in route.split():\n    if w == "left":\n        left()\n    elif w == "right":\n        right()\n    else:\n        forward()';
const DRIVE_FN = 'def drive(route):\n    for w in route.split():\n        if w == "left":\n            left()\n        elif w == "right":\n            right()\n        else:\n            forward()';

// ---------------------------------------------------------------- 1. Tutorial: layers
type Layer = [string, string | number];
/** a frame: the outer layers first, the http route words in the middle */
function frameOf(layers: Layer[], path: string, route: string): PyData {
  let p: PyData = { layer: "http", to: path, data: route };
  for (const [layer, to] of [...layers].reverse()) p = { layer, to, data: p };
  return p;
}
function layerMap(moves: string, layers: Layer[], path: string): TrailSpec {
  const route = routeOf(moves);
  return {
    moves,
    vars: { frame: frameOf(layers, path, route) },
    out: [...layers.map(([l, t]) => `${l} ${t}`), `http ${path}`],
  };
}
const UNWRAP = 'def unwrap(p):\n    print(p["layer"], p["to"])\n    if p["layer"] == "http":\n        return p["data"]\n    return unwrap(p["data"])';

// ---------------------------------------------------------------- 2. Practice: parse HTTP
function httpMap(moves: string, request: string, routes: Record<string, string>, errorMoves: string, host: string, ok: boolean): TrailSpec {
  const [method, path] = request.split("\n")[0].split(" ");
  return {
    moves: ok ? moves : errorMoves,
    vars: { request, routes, error_page: routeOf(errorMoves) },
    out: [`${method} ${path} ${host}`, ok ? "200 OK" : "404 Not Found"],
  };
}

// ---------------------------------------------------------------- 3. Twist: DNS cache with a TTL
function dnsRun(requests: string[], root: Record<string, string>, ttl: number) {
  const cache: Record<string, [string, number]> = {};
  let hits = 0;
  const out: string[] = [];
  requests.forEach((name, tick) => {
    const c = cache[name];
    const fresh = c && tick < c[1];
    if (fresh) hits++;
    else cache[name] = [root[name], tick + ttl];
    out.push(`${name} ${cache[name][0]}`);
  });
  out.push(`hits ${hits}`);
  return { out, misses: requests.length - hits };
}
function dnsMap(dir: D, requests: string[], root: Record<string, string>, ttl: number): TrailSpec {
  const r = dnsRun(requests, root, ttl);
  return { moves: `${dir}${r.misses}`, vars: { requests, root, ttl }, out: r.out };
}

// ---------------------------------------------------------------- 5. Boss: a page request end to end
interface BossSpec {
  start: D;
  ttl: number;
  root: Record<string, string>;
  /** each visit: the url, and for a page that exists, the road Nano drives with the reply */
  visits: Array<[string, string | null]>;
  /** extra pages each server knows (decoys that are never asked for) */
  extra: Record<string, Record<string, string>>;
}
function bossMap(b: BossSpec): TrailSpec {
  const servers: Record<string, Record<string, string>> = {};
  for (const ip of Object.values(b.root)) servers[ip] = { ...(b.extra[ip] ?? {}) };
  const cache: Record<string, [string, number]> = {};
  const out: string[] = [];
  let facing = b.start;
  const moves: string[] = [];
  b.visits.forEach(([url, road], tick) => {
    const cut = url.indexOf("/");
    const host = url.slice(0, cut),
      path = url.slice(cut);
    const c = cache[host];
    const hit = !!c && tick < c[1];
    if (!hit) cache[host] = [b.root[host], tick + b.ttl];
    const ip = cache[host][0];
    out.push(`dns ${host} ${ip} ${hit ? "hit" : "miss"}`, "link router", `ip ${ip}`, "tcp 80");
    if (road) {
      const w = wordsFrom(road, facing);
      facing = w.facing;
      moves.push(road);
      servers[ip][path] = w.words.join(" ");
      out.push("HTTP/1.1 200 OK");
    } else out.push("HTTP/1.1 404 Not Found");
  });
  return { moves: moves.join(" "), vars: { root: b.root, ttl: b.ttl, visits: b.visits.map((v) => v[0]), servers }, out };
}
const BOSS_HEAD = `cache = {}\n\n${DRIVE_FN}\n\n`;
const RESOLVE = (test: string) =>
  `def resolve(host, tick):\n    if ${test}:\n        print("dns", host, cache[host][0], "hit")\n    else:\n        cache[host] = [root[host], tick + ttl]\n        print("dns", host, cache[host][0], "miss")\n    return cache[host][0]`;
const WRAP =
  'def wrap(request, ip):\n    seg = {"layer": "tcp", "to": 80, "data": request}\n    pkt = {"layer": "ip", "to": ip, "data": seg}\n    return {"layer": "link", "to": "router", "data": pkt}';
const BOSS_UNWRAP = 'def unwrap(p):\n    while isinstance(p, dict):\n        print(p["layer"], p["to"])\n        p = p["data"]\n    return p';
const SERVE_OK =
  'def serve(request, ip):\n    lines = request.split("\\n")\n    method, path, version = lines[0].split(" ")\n    routes = servers[ip]\n    if path in routes:\n        print(version, "200 OK")\n        drive(routes[path])\n    else:\n        print(version, "404 Not Found")';
const SERVE_NO404 =
  'def serve(request, ip):\n    lines = request.split("\\n")\n    method, path, version = lines[0].split(" ")\n    print(version, "200 OK")\n    drive(servers[ip][path])';
const BOSS_MAIN =
  'for tick in range(len(visits)):\n    url = visits[tick]\n    cut = url.find("/")\n    host = url[:cut]\n    ip = resolve(host, tick)\n    request = "GET " + url[cut:] + " HTTP/1.1\\nHost: " + host\n    serve(unwrap(wrap(request, ip)), ip)';
const boss = (test: string, serve = SERVE_OK) => `${BOSS_HEAD}${RESOLVE(test)}\n\n${WRAP}\n\n${BOSS_UNWRAP}\n\n${serve}\n\n${BOSS_MAIN}`;
const FRESH = "host in cache and tick < cache[host][1]";

const NET_A = { "stack.city": "203.0.113.7", "news.city": "198.51.100.20" };
const NET_B = { "spires.city": "192.0.2.44", "maps.city": "203.0.113.90", "shop.city": "198.51.100.5" };
const NET_C = { "learn.city": "192.0.2.8", "games.city": "198.51.100.71" };

export const ISLAND_119: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial
  {
    kind: "code",
    title: "Peel the Packet",
    tag: "Tutorial",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "recursion", "string"],
    mission:
      "A message has arrived at the Stack Spires, wrapped like a parcel inside parcels. Each layer is a dictionary with a layer name, an address ('to') and its data, and the data is the next layer in. The worked example peels the first two layers by hand. Finish unwrap(p): print every layer from the outside in and return the http data, which is Nano's route. One map was sent through a VPN tunnel, so it has extra layers.",
    learn:
      "Encapsulation: the sender wraps the data inside out, so http goes inside tcp, tcp inside ip and ip inside link, each layer adding its own header. The receiver peels the layers off in the opposite order, outside in.",
    ...trails(
      layerMap("E3 S2 E3", [["link", "aa:bb:cc:01"], ["ip", "203.0.113.7"], ["tcp", 80]], "/map"),
      layerMap("N2 E4 S2", [["link", "aa:bb:cc:02"], ["ip", "198.51.100.20"], ["tcp", 443]], "/news"),
      layerMap("E2 N3 E2 N1", [["link", "aa:bb:cc:03"], ["ip", "192.0.2.1"], ["udp", 51820], ["ip", "10.8.0.9"], ["tcp", 8080]], "/vpn"),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 13,
    starter: `# Worked example: peel ONE layer by hand
outer = frame
print(outer["layer"], outer["to"])
inner = outer["data"]
print(inner["layer"], inner["to"])

# Your turn: delete the example above. unwrap(p) must print EVERY layer,
# outside in, and return the http layer's data (Nano's route).
def unwrap(p):
    return ""

route = unwrap(frame)
${DRIVE_LOOP}`,
    solution: `${UNWRAP}\n\nroute = unwrap(frame)\n${DRIVE_LOOP}`,
    mustFail: [
      // peels the right layers but prints them inside out (print after the recursive call)
      'def unwrap(p):\n    if p["layer"] == "http":\n        print(p["layer"], p["to"])\n        return p["data"]\n    route = unwrap(p["data"])\n    print(p["layer"], p["to"])\n    return route\n\nroute = unwrap(frame)\n' + DRIVE_LOOP,
      // assumes every frame has exactly link, ip, tcp: the VPN tunnel breaks it
      'p = frame\nfor i in range(3):\n    print(p["layer"], p["to"])\n    p = p["data"]\nprint(p["layer"], p["to"])\nroute = p["data"]\n' + DRIVE_LOOP,
    ],
    hints: [
      "Each layer is a dictionary: p[\"layer\"] is its name, p[\"to\"] its address and p[\"data\"] the next layer in. The http layer is the last one.",
      "Print this layer first. If it is the http layer, return its data. Otherwise peel the next one: call unwrap on p[\"data\"].",
      'print(p["layer"], p["to"])   then   if p["layer"] == "http": return p["data"]   and finally   return unwrap(p["data"])',
    ],
    ai: {
      title: "Who runs the internet?",
      body:
        "No single owner runs the internet. Thousands of networks agree to pass each other's packets. The IETF, an open group of engineers, writes standards such as TCP and HTTP. ICANN coordinates domain names and IP address blocks, and internet providers run the cables.",
      question: "Who writes the rules for how HTTP works?",
      options: ["One big tech company", "The IETF, an open group of engineers", "Each country's government"],
      answer: 1,
      why: "HTTP is defined in public IETF documents called RFCs. Because the rules are open, any browser and any server, from any country or company, can talk to each other.",
    },
  },
  // ------------------------------------------------------------ 2. Practice
  {
    kind: "code",
    title: "Read the Request",
    tag: "Practice",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["string", "dict", "list"],
    mission:
      "Nano is the web server at the foot of a spire. A request arrives as text: the first line is 'METHOD PATH VERSION', and each line after it is a header like 'Host: stack.city'. Split it up, print the method, the path and the Host header, then look the path up in routes. Print '200 OK' and drive that page's route, or '404 Not Found' and drive error_page.",
    learn:
      "An HTTP request is plain text with a fixed shape: a request line, then one 'Name: value' header per line. Parsing it into parts and a headers dictionary is the first thing every web server does.",
    ...trails(
      httpMap("E2 S3 E2", "GET /map HTTP/1.1\nHost: stack.city\nAccept: text/html", { "/map": routeOf("E2 S3 E2"), "/news": "forward left forward forward" }, "E1 N2", "stack.city", true),
      httpMap("S2 E3", "GET /maps HTTP/1.1\nUser-Agent: Nano/1.0\nHost: spires.city", { "/map": "forward forward forward left forward", "/shop": "forward right forward" }, "S2 E3", "spires.city", false),
      httpMap("N3 E2 N2", "GET /news HTTP/1.1\nAccept: */*\nUser-Agent: Nano/1.0\nHost: news.city", { "/news": routeOf("N3 E2 N2"), "/map": "forward right forward forward" }, "N1 W2", "news.city", true),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 20,
    starter: `# 1. split request into lines; the first line holds method, path, version
# 2. turn the other lines into a headers dictionary
# 3. print(method, path, headers["Host"])
# 4. print "200 OK" and use routes[path], or "404 Not Found" and use error_page
route = ""

${DRIVE_LOOP}`,
    solution: `lines = request.split("\\n")
method, path, version = lines[0].split(" ")
headers = {}
for line in lines[1:]:
    name, value = line.split(": ")
    headers[name] = value
print(method, path, headers["Host"])
if path in routes:
    print("200 OK")
    route = routes[path]
else:
    print("404 Not Found")
    route = error_page
${DRIVE_LOOP}`,
    mustFail: [
      // assumes Host is always the second line
      `lines = request.split("\\n")\nmethod, path, version = lines[0].split(" ")\nhost = lines[1].split(": ")[1]\nprint(method, path, host)\nif path in routes:\n    print("200 OK")\n    route = routes[path]\nelse:\n    print("404 Not Found")\n    route = error_page\n${DRIVE_LOOP}`,
      // forgets that a path can be missing: the KeyError crashes the server
      `lines = request.split("\\n")\nmethod, path, version = lines[0].split(" ")\nheaders = {}\nfor line in lines[1:]:\n    name, value = line.split(": ")\n    headers[name] = value\nprint(method, path, headers["Host"])\nprint("200 OK")\nroute = routes[path]\n${DRIVE_LOOP}`,
    ],
    hints: [
      'request.split("\\n") gives a list of lines. The first line split on spaces gives three parts.',
      'For every other line, line.split(": ") gives a name and a value: store them in a headers dictionary. Do not assume Host is on line 2.',
      'method, path, version = lines[0].split(" ")   then   for line in lines[1:]: name, value = line.split(": ") and headers[name] = value   then   if path in routes: ... else: ...',
    ],
    ai: {
      title: "Net neutrality",
      body:
        "Net neutrality is the idea that internet providers must treat all traffic the same: no blocking, no slowing down, and no paid fast lanes. The EU has had it in law since 2015. In the US, the rules have been made and removed more than once.",
      question: "Should a provider be allowed to load one video app faster because that app paid it?",
      options: ["Yes, it is their network", "No, every site should get the same speed", "Only for things like emergency services"],
      answer: -1,
      whyEach: [
        "Providers say paid lanes fund better networks. Critics say a new small app could never afford to compete with rich ones.",
        "This is net neutrality. Supporters say it keeps the web fair for new ideas. Critics say it makes some network planning harder.",
        "Many people accept exceptions for safety traffic. The hard part is writing a rule that cannot be stretched to cover paid deals.",
      ],
      why: "There is no single right answer: countries have chosen differently. What matters is knowing who controls the pipes and who decides the rules.",
    },
  },
  // ------------------------------------------------------------ 3. Twist
  {
    kind: "code",
    title: "Cache with a Clock",
    tag: "Twist",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "algo", "list"],
    mission:
      "Nano is a DNS resolver. requests holds 10 names, one per tick (tick 0 to 9). An answer stored at tick t stays fresh for ttl ticks: use it only while tick < t + ttl. Fresh in the cache? That is a hit. Otherwise ask root, store [ip, tick + ttl] in cache and run one block to the root tower with forward(). Print each name with its IP, then 'hits' and the count.",
    learn:
      "DNS answers come with a time-to-live (TTL). A resolver keeps them in a cache to answer fast, but only until they expire, so changes to a name can reach everyone in time.",
    ...trails(
      dnsMap(
        "E",
        ["stack.city", "stack.city", "news.city", "stack.city", "stack.city", "news.city", "stack.city", "maps.city", "maps.city", "stack.city"],
        { "stack.city": "203.0.113.7", "news.city": "198.51.100.20", "maps.city": "203.0.113.90" },
        3,
      ),
      dnsMap(
        "S",
        ["shop.city", "learn.city", "shop.city", "learn.city", "shop.city", "learn.city", "shop.city", "learn.city", "shop.city", "learn.city"],
        { "shop.city": "198.51.100.5", "learn.city": "192.0.2.8" },
        4,
      ),
      dnsMap(
        "N",
        ["games.city", "games.city", "games.city", "news.city", "games.city", "games.city", "news.city", "news.city", "games.city", "news.city"],
        { "games.city": "198.51.100.71", "news.city": "198.51.100.20" },
        2,
      ),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 11,
    solution: `cache = {}
hits = 0
for tick in range(len(requests)):
    name = requests[tick]
    if name in cache and tick < cache[name][1]:
        hits += 1
    else:
        cache[name] = [root[name], tick + ttl]
        forward()
    print(name, cache[name][0])
print("hits", hits)`,
    mustFail: [
      // no cache at all: every request is a trip to the root
      'hits = 0\nfor tick in range(len(requests)):\n    name = requests[tick]\n    forward()\n    print(name, root[name])\nprint("hits", hits)',
      // a cache that never expires
      'cache = {}\nhits = 0\nfor tick in range(len(requests)):\n    name = requests[tick]\n    if name in cache:\n        hits += 1\n    else:\n        cache[name] = [root[name], tick + ttl]\n        forward()\n    print(name, cache[name][0])\nprint("hits", hits)',
      // off by one: still trusts the answer on the tick it expires
      'cache = {}\nhits = 0\nfor tick in range(len(requests)):\n    name = requests[tick]\n    if name in cache and tick <= cache[name][1]:\n        hits += 1\n    else:\n        cache[name] = [root[name], tick + ttl]\n        forward()\n    print(name, cache[name][0])\nprint("hits", hits)',
    ],
    hints: [
      "Loop over the ticks with for tick in range(len(requests)). The cache maps a name to [ip, expiry tick].",
      "A hit needs two things: the name is in cache AND tick < cache[name][1]. Otherwise it is a miss: store a fresh entry and call forward().",
      "if name in cache and tick < cache[name][1]: hits += 1   else: cache[name] = [root[name], tick + ttl] and forward()   then print(name, cache[name][0])",
    ],
    ai: {
      title: "Blocking by DNS",
      body:
        "Some governments order internet providers to block websites. The easiest way is at the provider's DNS resolver: it simply gives no answer, or a wrong one, for a banned name. Attackers use a similar trick, called cache poisoning, to slip fake answers into a resolver's cache.",
      question: "Why is blocking a site only through DNS easy to get around?",
      options: ["Websites can change their HTML", "A user can switch to a different DNS resolver", "DNS answers are never cached"],
      answer: 1,
      why: "The block lives in one resolver's answers. Ask another resolver and you get the real IP, which is why some censors also block IP addresses or inspect traffic.",
    },
  },
  // ------------------------------------------------------------ 4. Debug (predict)
  {
    kind: "predict",
    title: "Fetch Gone Wrong",
    tag: "Debug",
    theme: "city",
    mission:
      "A web page uses this JavaScript to load the news, but readers see an error. Read it like a browser would and type the two lines it prints. The server at stack.city only has the pages /map and /news.",
    learn:
      "fetch(url) sends an HTTP request from JavaScript. Predicting the exact request line it sends is often the fastest way to find a bug in web code.",
    view: "text",
    lang: "js",
    program: `// stack.city serves only two pages: /map and /news
const page = "news";
const url = \`https://stack.city/\${page}s\`;
const res = await fetch(url, { method: "GET" });
console.log(\`GET \${new URL(url).pathname} HTTP/1.1\`);
console.log(res.status, res.ok ? "OK" : "Not Found");`,
    reference: `routes = ["/map", "/news"]
page = "news"
path = "/" + page + "s"
print("GET " + path + " HTTP/1.1")
if path in routes:
    print(200, "OK")
else:
    print(404, "Not Found")`,
    ask: "output",
    heights: ["11111"],
    objects: ["E...F"],
    hints: [
      "In JavaScript, a text in backticks fills in each ${...} with the value inside it. What does the url become?",
      "The path is everything after the host name. Is that path one of the two pages the server has?",
      "The url ends in /newss, not /news. If the server has no page at that path, what status does it send back, and what is res.ok then?",
    ],
    ai: {
      title: "What the network can see",
      body:
        "With https, the page and the path you ask for are encrypted. But the Wi-Fi owner or your provider can usually still see which site you visit, through DNS lookups and the server name your browser sends first. Newer tools such as encrypted DNS hide more.",
      question: "You open https://stack.city/news on school Wi-Fi. What can the Wi-Fi owner usually see?",
      options: ["The site name stack.city, but not the /news page or its text", "Everything, including the news you read", "Nothing at all"],
      answer: 0,
      why: "HTTPS encrypts the request line, headers and page, so /news stays private. The site name usually leaks through DNS and the TLS handshake.",
    },
  },
  // ------------------------------------------------------------ 5. Boss
  {
    kind: "code",
    title: "One Page, Every Layer",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "string", "param", "algo"],
    mission:
      "Do the whole trip for every url in visits (tick = its index). resolve(host, tick) with the TTL cache and print 'dns host ip hit' or 'miss'. The main loop at the bottom already builds the request 'GET path HTTP/1.1\\nHost: host'. wrap it in tcp (to 80), ip (to ip) and link (to 'router'), then unwrap it at the server, printing each layer. The server reads the request line and answers from servers[ip]: print version and '200 OK' and drive the page, or '404 Not Found'.",
    learn:
      "Loading one web page uses every layer at once: DNS turns the name into an IP (with a cache), HTTP is the request text, and tcp, ip and link wrap it for the trip and are peeled off at the other end.",
    ...trails(
      bossMap({
        start: "E",
        ttl: 2,
        root: NET_A,
        visits: [["stack.city/map", "E3"], ["stack.city/news", "S2"], ["news.city/today", null], ["stack.city/about", "E2 N1"]],
        extra: { "198.51.100.20": { "/sport": "forward left forward" } },
      }),
      bossMap({
        start: "S",
        ttl: 3,
        root: NET_B,
        visits: [["maps.city/home", "S2 E2"], ["spires.city/top", "S2"], ["maps.city/homes", null], ["shop.city/cart", "E3"]],
        extra: { "203.0.113.90": { "/zoom": "right forward forward" } },
      }),
      bossMap({
        start: "N",
        ttl: 2,
        root: NET_C,
        visits: [["games.city/play", "N2"], ["games.city/levels", "W2 N1"], ["learn.city/quiz", "N2 W1"], ["games.city/scores", null]],
        extra: { "192.0.2.8": { "/home": "forward forward forward" } },
      }),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 41,
    starter: `cache = {}

${DRIVE_FN}

def resolve(host, tick):
    # use the cache while tick < expiry, else ask root and store [ip, tick + ttl]
    # print "dns", host, ip and "hit" or "miss", then return the ip
    return root[host]

def wrap(request, ip):
    # tcp (to 80) inside ip (to ip) inside link (to "router")
    return request

def unwrap(p):
    # print each layer's name and "to", outside in; return the request text
    return p

def serve(request, ip):
    # split the request line into method, path, version; answer from servers[ip]
    pass

${BOSS_MAIN}`,
    solution: boss(FRESH),
    mustFail: [
      // no cache: asks root every time
      boss("False"),
      // a cache that never expires
      boss("host in cache"),
      // a server that forgets 404: the KeyError crashes it
      boss(FRESH, SERVE_NO404),
    ],
    hints: [
      "Build it in pieces: resolve, wrap, unwrap and serve are each short. Earlier levels on this island have each piece, so reuse them.",
      "resolve uses the Twist's cache test. wrap builds three nested dictionaries, inside out. unwrap loops while isinstance(p, dict), printing and peeling. serve splits the request line and checks if path in servers[ip].",
      'In serve: method, path, version = request.split("\\n")[0].split(" ")   then   if path in servers[ip]: print(version, "200 OK") and drive(servers[ip][path])   else: print(version, "404 Not Found")',
    ],
    ai: {
      title: "The day DNS went down",
      body:
        "In October 2016 the Mirai botnet, made of hacked cameras and routers still using default passwords, flooded the DNS company Dyn with traffic. Twitter, Netflix, Reddit and many other sites were unreachable for hours in parts of the US and Europe.",
      question: "The websites' own servers were fine. Why could people not reach them?",
      options: [
        "Their names could not be turned into IP addresses",
        "The attack deleted the websites",
        "Every home router in the world switched off",
      ],
      answer: 0,
      why: "Without DNS, a browser does not know which IP to send the request to. Cached answers kept working for a while, then expired. One provider for many big sites made one weak point.",
    },
  },
];
