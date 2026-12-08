// Grade 12 · Island 3 · Shortest-Path Pass: weighted graphs, the min-scan step of Dijkstra,
// Dijkstra's algorithm with a priority queue, path reconstruction, Bellman–Ford with negative
// edges (A-level CS: Dijkstra's shortest path algorithm, priority queues, graph applications).
import type { CodeLevelData } from "../../codeLevels";

const answer = (code: string) => ({ en: code.trimEnd(), th: code.trimEnd() });

/** Road travel times in minutes (undirected: listed both ways). Fewest roads ≠ fastest. */
const ROADS = `roads = {
    "Bangkok": {"Ayutthaya": 80, "Saraburi": 110, "Suphanburi": 100},
    "Ayutthaya": {"Bangkok": 80, "Saraburi": 50, "Lopburi": 70},
    "Saraburi": {"Bangkok": 110, "Ayutthaya": 50, "Lopburi": 45, "Nakhon Sawan": 190},
    "Lopburi": {"Ayutthaya": 70, "Saraburi": 45, "Nakhon Sawan": 120},
    "Suphanburi": {"Bangkok": 100, "Nakhon Sawan": 200},
    "Nakhon Sawan": {"Lopburi": 120, "Saraburi": 190, "Suphanburi": 200},
}
`;

const PATH_COST = `def path_cost(graph, path):
    total = 0
    for i in range(len(path) - 1):
        a, b = path[i], path[i + 1]
        if b not in graph[a]:
            return None
        total += graph[a][b]
    return total
`;

const CHEAPEST = `def cheapest(dist, done):
    best = None
    for node in dist:
        if node not in done:
            if best is None or dist[node] < dist[best] or (dist[node] == dist[best] and node < best):
                best = node
    return best
`;

const DIJKSTRA = `import heapq

def dijkstra(graph, start):
    dist = {start: 0}
    heap = [(0, start)]
    done = set()
    while heap:
        d, node = heapq.heappop(heap)
        if node in done:
            continue
        done.add(node)
        for nxt, w in graph[node].items():
            if nxt not in dist or d + w < dist[nxt]:
                dist[nxt] = d + w
                heapq.heappush(heap, (d + w, nxt))
    return dist
`;

const SHORTEST_PATH = `import heapq

def shortest_path(graph, start, goal):
    dist = {start: 0}
    prev = {}
    heap = [(0, start)]
    while heap:
        d, node = heapq.heappop(heap)
        if node == goal:
            path = [goal]
            while path[-1] != start:
                path.append(prev[path[-1]])
            return d, path[::-1]
        if d > dist[node]:
            continue
        for nxt, w in graph[node].items():
            if nxt not in dist or d + w < dist[nxt]:
                dist[nxt] = d + w
                prev[nxt] = node
                heapq.heappush(heap, (d + w, nxt))
    return None
`;

const BELLMAN_FORD = `def bellman_ford(nodes, edges, start):
    dist = {start: 0}
    for _ in range(len(nodes) - 1):
        for a, b, w in edges:
            if a in dist and (b not in dist or dist[a] + w < dist[b]):
                dist[b] = dist[a] + w
    for a, b, w in edges:
        if a in dist and (b not in dist or dist[a] + w < dist[b]):
            return None
    return dist
`;

const DELIVERY = `stops = ["Depot", "Market", "Temple", "School", "Pier"]
routes = [
    ("Depot", "Market", 6),
    ("Depot", "Temple", 4),
    ("Temple", "Market", -3),
    ("Market", "School", 5),
    ("Temple", "School", 9),
    ("School", "Pier", -2),
    ("Market", "Pier", 8),
]
`;

export const SHORTEST_PATH_PASS: CodeLevelData[] = [
  {
    id: "g12-paths-01-path-cost",
    title: { en: "Road Trip Timer", th: "จับเวลาเที่ยวทางรถ" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "Weighted graphs", th: "กราฟถ่วงน้ำหนัก" },
      points: [
        { en: "In a weighted graph every edge has a cost: minutes, kilometres or baht.", th: "ในกราฟถ่วงน้ำหนัก ทุกเส้นเชื่อมมีต้นทุน เช่น นาที กิโลเมตร หรือบาท" },
        { en: "A dict of dicts stores it well: graph[a][b] is the cost of the edge from a to b.", th: "ดิกชันนารีซ้อนดิกชันนารีเก็บได้ดี: graph[a][b] คือต้นทุนของเส้นจาก a ไป b" },
        { en: "b in graph[a] tells you whether a road from a to b exists.", th: "b in graph[a] บอกว่ามีถนนจาก a ไป b หรือไม่" },
        { en: "The cost of a path is the sum of its edge weights, not the number of edges.", th: "ต้นทุนของเส้นทางคือผลรวมน้ำหนักของเส้นเชื่อม ไม่ใช่จำนวนเส้น" },
      ],
      example: 'fares = {"Siam": {"Asok": 30, "Mo Chit": 45}}\nprint(fares["Siam"]["Asok"])   # 30\nprint("Silom" in fares["Siam"])  # False',
    },
    task: {
      en: "roads holds driving times in minutes between towns. Write path_cost(graph, path): the total time along path (a list of towns), or None if two towns next to each other in the list have no road.\npath_cost(roads, [\"Bangkok\", \"Ayutthaya\", \"Lopburi\"]) is 150.",
      th: "roads เก็บเวลาขับรถเป็นนาทีระหว่างเมือง เขียน path_cost(graph, path) ให้คืนเวลารวมตามเส้นทาง path (ลิสต์ของเมือง) หรือ None ถ้าเมืองที่อยู่ติดกันในลิสต์ไม่มีถนนเชื่อม\npath_cost(roads, [\"Bangkok\", \"Ayutthaya\", \"Lopburi\"]) ได้ 150",
    },
    setup: ROADS,
    starter: "# roads is made for you\ndef path_cost(graph, path):\n    total = 0\n    return total\n",
    tests: [
      { kind: "call", call: 'path_cost(roads, ["Bangkok", "Ayutthaya", "Lopburi"])', expect: "150" },
      { kind: "call", call: 'path_cost(roads, ["Bangkok"])', expect: "0" },
      { kind: "call", call: 'path_cost(roads, ["Bangkok", "Lopburi"])', expect: "None" },
      { kind: "call", call: 'path_cost(roads, ["Nakhon Sawan", "Saraburi", "Ayutthaya", "Bangkok"])', expect: "320", hidden: true },
      { kind: "call", call: 'path_cost(roads, ["Suphanburi", "Nakhon Sawan", "Lopburi", "Saraburi"])', expect: "365", hidden: true },
      { kind: "call", call: 'path_cost(roads, ["Bangkok", "Ayutthaya", "Suphanburi"])', expect: "None", hidden: true },
    ],
    mustUse: [{ key: "FunctionDef", label: { en: "def path_cost", th: "def path_cost" } }],
    optimalLines: 8,
    reference: PATH_COST,
    wrongs: [
      "def path_cost(graph, path):\n    total = 0\n    for i in range(len(path) - 1):\n        a, b = path[i], path[i + 1]\n        if b not in graph[a]:\n            return 0\n        total += graph[a][b]\n    return total\n",
      "def path_cost(graph, path):\n    return len(path) - 1\n",
      "def path_cost(graph, path):\n    total = 0\n    for i in range(len(path) - 1):\n        a, b = path[i], path[i + 1]\n        if b in graph[a]:\n            total += graph[a][b]\n    return total\n",
    ],
    intro: {
      en: "Welcome to Shortest-Path Pass! Roads have lengths now. First, time a road trip from Bangkok.",
      th: "ยินดีต้อนรับสู่ช่องเขาเส้นทางสั้นสุด! ตอนนี้ถนนมีความยาวแล้ว เริ่มจากจับเวลาการเดินทางออกจากกรุงเทพฯ กัน",
    },
    win: { en: "Trip timed! A path's cost adds up its edge weights.", th: "จับเวลาเสร็จ! ต้นทุนของเส้นทางคือผลรวมน้ำหนักของเส้นเชื่อม" },
    lesson: {
      en: "Weighted graphs change the question: the best route is the cheapest total, not the fewest roads.",
      th: "กราฟถ่วงน้ำหนักเปลี่ยนคำถาม: เส้นทางที่ดีที่สุดคือผลรวมต้นทุนน้อยสุด ไม่ใช่จำนวนถนนน้อยสุด",
    },
    hints: [
      { en: "Loop i over range(len(path) - 1), so path[i] and path[i + 1] are each pair of neighbours.", th: "วน i ใน range(len(path) - 1) จะได้ path[i] กับ path[i + 1] เป็นคู่ที่อยู่ติดกัน" },
      { en: "If path[i + 1] is not in graph[path[i]], return None. Otherwise add graph[path[i]][path[i + 1]].", th: "ถ้า path[i + 1] ไม่อยู่ใน graph[path[i]] ให้ return None ไม่เช่นนั้นบวก graph[path[i]][path[i + 1]]" },
      answer(PATH_COST),
    ],
  },
  {
    id: "g12-paths-02-cheapest",
    title: { en: "Next Town to Settle", th: "เมืองถัดไปที่ยืนยันได้" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "The heart of Dijkstra: pick the closest unfinished vertex", th: "หัวใจของดิกสตรา: เลือกจุดที่ใกล้ที่สุดซึ่งยังไม่เสร็จ" },
      points: [
        { en: "Dijkstra keeps a tentative distance for each vertex: the best found so far.", th: "ดิกสตราเก็บระยะชั่วคราวของแต่ละจุด: ค่าที่ดีที่สุดเท่าที่เจอ" },
        { en: "Each round it settles the unfinished vertex with the smallest distance. With no negative edges, that distance can never improve.", th: "แต่ละรอบจะยืนยันจุดที่ยังไม่เสร็จและมีระยะน้อยที่สุด ถ้าไม่มีเส้นติดลบ ระยะนั้นจะไม่มีทางดีขึ้นอีก" },
        { en: "A linear scan finds that vertex in O(V) each round, so O(V²) overall. A priority queue is faster.", th: "การไล่ดูทีละตัวหาจุดนั้นได้ใน O(V) ต่อรอบ รวมเป็น O(V²) ส่วนคิวลำดับความสำคัญเร็วกว่า" },
        { en: "Break ties the same way every time (here: alphabetical), so results are predictable.", th: "ถ้าเสมอกัน ให้ตัดสินแบบเดิมทุกครั้ง (ด่านนี้คือตามตัวอักษร) ผลจะได้คาดเดาได้" },
      ],
      example: "prices = {\"mango\": 40, \"durian\": 120, \"lychee\": 60}\nbest = None\nfor fruit in prices:\n    if best is None or prices[fruit] < prices[best]:\n        best = fruit\nprint(best)  # mango",
    },
    task: {
      en: "Write cheapest(dist, done). dist maps towns to tentative distances; done is a set of settled towns. Return the town NOT in done with the smallest distance (ties: alphabetically first), or None if every town is done.\nWrite the scan yourself: no min() or sorted().",
      th: "เขียน cheapest(dist, done) โดย dist จับคู่เมืองกับระยะชั่วคราว และ done คือเซตของเมืองที่ยืนยันแล้ว ให้คืนเมืองที่ไม่อยู่ใน done และมีระยะน้อยที่สุด (ถ้าเสมอ เลือกตามตัวอักษร) หรือ None ถ้าทุกเมืองเสร็จแล้ว\nไล่หาเอง ห้ามใช้ min() หรือ sorted()",
    },
    setup: 'dist = {"Bangkok": 0, "Ayutthaya": 80, "Saraburi": 110, "Suphanburi": 100}\n',
    starter: "# dist is made for you\ndef cheapest(dist, done):\n    best = None\n    return best\n",
    tests: [
      { kind: "call", call: 'cheapest(dist, {"Bangkok"})', expect: "'Ayutthaya'" },
      { kind: "call", call: 'cheapest(dist, {"Bangkok", "Ayutthaya", "Saraburi", "Suphanburi"})', expect: "None" },
      { kind: "call", call: 'cheapest({"Lopburi": 150, "Ayutthaya": 150}, set())', expect: "'Ayutthaya'" },
      { kind: "call", call: 'cheapest({"Ayutthaya": 150, "Lopburi": 150}, set())', expect: "'Ayutthaya'", hidden: true },
      { kind: "call", call: 'cheapest({"X": float("inf"), "Y": 7}, {"Y"})', expect: "'X'", hidden: true },
      { kind: "call", call: 'cheapest({"P": 3, "Q": 1, "R": 2}, {"Q"})', expect: "'R'", hidden: true },
      { kind: "call", call: "cheapest({}, set())", expect: "None", hidden: true },
      { kind: "call", call: "cheapest(dist, set())", expect: "'Bangkok'", hidden: true },
    ],
    mustUse: [{ key: "For", label: { en: "a for loop", th: "ลูป for" } }],
    mustNotUse: [
      { key: "call:min", label: { en: "min()", th: "min()" } },
      { key: "call:sorted", label: { en: "sorted()", th: "sorted()" } },
    ],
    optimalLines: 7,
    reference: CHEAPEST,
    wrongs: [
      // forgets the done set
      "def cheapest(dist, done):\n    best = None\n    for node in dist:\n        if best is None or dist[node] < dist[best]:\n            best = node\n    return best\n",
      // <= picks the LAST of a tie
      "def cheapest(dist, done):\n    best = None\n    for node in dist:\n        if node not in done:\n            if best is None or dist[node] <= dist[best]:\n                best = node\n    return best\n",
      // < keeps the FIRST seen, ignoring the alphabet
      "def cheapest(dist, done):\n    best = None\n    for node in dist:\n        if node not in done:\n            if best is None or dist[node] < dist[best]:\n                best = node\n    return best\n",
    ],
    intro: {
      en: "Dijkstra's algorithm settles one town per round. Which town is next? Find the closest unsettled one!",
      th: "อัลกอริทึมของดิกสตรายืนยันเมืองทีละหนึ่งเมืองต่อรอบ เมืองไหนต่อ? หาเมืองที่ใกล้ที่สุดที่ยังไม่ยืนยันกัน!",
    },
    win: { en: "Next town found! That one scan is the core step of Dijkstra.", th: "เจอเมืองถัดไปแล้ว! การไล่หาครั้งนี้คือขั้นตอนหลักของดิกสตรา" },
    lesson: {
      en: "Dijkstra is greedy: always settle the closest unsettled vertex. A linear scan does it simply; a heap does it faster.",
      th: "ดิกสตราเป็นอัลกอริทึมแบบละโมบ: ยืนยันจุดที่ใกล้ที่สุดที่ยังไม่ยืนยันเสมอ การไล่ดูทำได้ง่าย ส่วนฮีปทำได้เร็วกว่า",
    },
    hints: [
      { en: "Start with best = None. Loop over the towns in dist and skip any that are in done.", th: "เริ่มด้วย best = None วนเมืองใน dist และข้ามเมืองที่อยู่ใน done" },
      { en: "Replace best if best is None, or dist[node] < dist[best], or they are equal and node < best.", th: "แทน best ถ้า best is None หรือ dist[node] < dist[best] หรือเท่ากันและ node < best" },
      answer(CHEAPEST),
    ],
  },
  {
    id: "g12-paths-03-dijkstra",
    title: { en: "Fastest Way North", th: "ทางที่เร็วที่สุดขึ้นเหนือ" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Dijkstra's algorithm with a priority queue", th: "อัลกอริทึมของดิกสตราด้วยคิวลำดับความสำคัญ" },
      points: [
        { en: "BFS finds the fewest roads, but with weights the fastest route may use MORE roads.", th: "BFS หาเส้นทางที่ใช้ถนนน้อยสุด แต่เมื่อมีน้ำหนัก เส้นทางที่เร็วที่สุดอาจใช้ถนนมากกว่า" },
        { en: "heapq keeps a list as a min-heap: heappush adds, heappop removes the smallest (distance, town) pair in O(log n).", th: "heapq ทำให้ลิสต์เป็นฮีปน้อยสุด: heappush เพิ่ม heappop ดึงคู่ (ระยะ, เมือง) ที่น้อยที่สุดออกใน O(log n)" },
        { en: "Pop the closest town. If already settled, skip it. Otherwise settle it and relax each road: if d + w beats the best known, update and push.", th: "ดึงเมืองที่ใกล้สุดออกมา ถ้ายืนยันแล้วให้ข้าม ไม่เช่นนั้นยืนยันแล้วผ่อนคลายถนนแต่ละเส้น: ถ้า d + w ดีกว่าที่รู้ ให้อัปเดตแล้ว push" },
        { en: "Dijkstra needs non-negative weights. Complexity with a heap: O((V + E) log V).", th: "ดิกสตราต้องใช้น้ำหนักที่ไม่ติดลบ และเมื่อใช้ฮีปมีความซับซ้อน O((V + E) log V)" },
      ],
      example: "import heapq\nh = []\nheapq.heappush(h, (110, \"Saraburi\"))\nheapq.heappush(h, (80, \"Ayutthaya\"))\nprint(heapq.heappop(h))  # (80, 'Ayutthaya')",
    },
    task: {
      en: "Write dijkstra(graph, start): a dict of the shortest travel time from start to every town you can reach.\ndijkstra(roads, \"Bangkok\")[\"Nakhon Sawan\"] is 270, through 3 roads, even though a 2-road route exists.",
      th: "เขียน dijkstra(graph, start) ให้คืนดิกชันนารีของเวลาเดินทางที่สั้นที่สุดจาก start ไปทุกเมืองที่ไปถึงได้\ndijkstra(roads, \"Bangkok\")[\"Nakhon Sawan\"] ได้ 270 โดยผ่านถนน 3 เส้น แม้จะมีเส้นทางที่ใช้ถนนแค่ 2 เส้นก็ตาม",
    },
    setup: ROADS,
    starter: "# roads is made for you\nimport heapq\n\ndef dijkstra(graph, start):\n    dist = {start: 0}\n    return dist\n",
    tests: [
      {
        kind: "call",
        call: 'dijkstra(roads, "Bangkok")',
        expect: "{'Bangkok': 0, 'Ayutthaya': 80, 'Saraburi': 110, 'Suphanburi': 100, 'Lopburi': 150, 'Nakhon Sawan': 270}",
      },
      {
        kind: "call",
        call: 'dijkstra(roads, "Nakhon Sawan")',
        expect: "{'Nakhon Sawan': 0, 'Lopburi': 120, 'Saraburi': 165, 'Ayutthaya': 190, 'Suphanburi': 200, 'Bangkok': 270}",
      },
      { kind: "call", call: 'dijkstra({"A": {"B": 1, "C": 4}, "B": {"C": 1}, "C": {}}, "A")', expect: "{'A': 0, 'B': 1, 'C': 2}" },
      { kind: "call", call: 'dijkstra({"A": {"B": 2}, "B": {}, "Z": {"A": 1}}, "A")', expect: "{'A': 0, 'B': 2}", hidden: true },
      { kind: "call", call: 'dijkstra({"S": {"A": 10, "B": 1}, "B": {"C": 1}, "C": {"A": 1}, "A": {"D": 1}, "D": {}}, "S")', expect: "{'S': 0, 'A': 3, 'B': 1, 'C': 2, 'D': 4}", hidden: true },
      { kind: "call", call: 'dijkstra(roads, "Suphanburi")["Lopburi"]', expect: "250", hidden: true },
    ],
    mustUse: [{ key: "While", label: { en: "a while loop", th: "ลูป while" } }],
    optimalLines: 15,
    reference: DIJKSTRA,
    wrongs: [
      // BFS: a distance is fixed the first time a town is seen
      "from collections import deque\n\ndef dijkstra(graph, start):\n    dist = {start: 0}\n    queue = deque([start])\n    while queue:\n        node = queue.popleft()\n        for nxt, w in graph[node].items():\n            if nxt not in dist:\n                dist[nxt] = dist[node] + w\n                queue.append(nxt)\n    return dist\n",
      // a stack, not a priority queue: towns are settled too early
      "def dijkstra(graph, start):\n    dist = {start: 0}\n    todo = [start]\n    done = set()\n    while todo:\n        node = todo.pop()\n        if node in done:\n            continue\n        done.add(node)\n        for nxt, w in graph[node].items():\n            if nxt not in done and (nxt not in dist or dist[node] + w < dist[nxt]):\n                dist[nxt] = dist[node] + w\n                todo.append(nxt)\n    return dist\n",
      // missing towns default to 0, so nothing ever improves
      "import heapq\n\ndef dijkstra(graph, start):\n    dist = {start: 0}\n    heap = [(0, start)]\n    while heap:\n        d, node = heapq.heappop(heap)\n        for nxt, w in graph[node].items():\n            if d + w < dist.get(nxt, 0):\n                dist[nxt] = d + w\n                heapq.heappush(heap, (d + w, nxt))\n    return dist\n",
    ],
    intro: {
      en: "A family is driving north from Bangkok. The road with the fewest towns isn't always the fastest!",
      th: "ครอบครัวหนึ่งกำลังขับรถขึ้นเหนือจากกรุงเทพฯ ทางที่ผ่านเมืองน้อยที่สุดไม่ใช่ทางที่เร็วที่สุดเสมอไป!",
    },
    win: { en: "Fastest times found! Dijkstra settled each town in order of distance.", th: "หาเวลาที่เร็วที่สุดได้แล้ว! ดิกสตรายืนยันแต่ละเมืองตามลำดับระยะทาง" },
    lesson: {
      en: "Dijkstra = BFS with a priority queue instead of a plain queue. The heap always hands you the closest unsettled vertex.",
      th: "ดิกสตรา = BFS ที่ใช้คิวลำดับความสำคัญแทนคิวธรรมดา ฮีปจะส่งจุดที่ใกล้ที่สุดที่ยังไม่ยืนยันมาให้เสมอ",
    },
    hints: [
      { en: "Use dist = {start: 0}, heap = [(0, start)] and a done set. Loop while heap: d, node = heapq.heappop(heap).", th: "ใช้ dist = {start: 0}, heap = [(0, start)] และเซต done แล้ววนขณะที่ heap ไม่ว่าง: d, node = heapq.heappop(heap)" },
      { en: "Skip node if done; else add it to done. For nxt, w in graph[node].items(): if nxt is new or d + w is smaller, set dist[nxt] and push (d + w, nxt).", th: "ข้าม node ถ้าอยู่ใน done ไม่เช่นนั้นเพิ่มเข้า done แล้วสำหรับ nxt, w ใน graph[node].items(): ถ้า nxt ใหม่หรือ d + w น้อยกว่า ให้ตั้ง dist[nxt] แล้ว push (d + w, nxt)" },
      answer(DIJKSTRA),
    ],
  },
  {
    id: "g12-paths-04-route",
    title: { en: "Print the Route", th: "พิมพ์เส้นทาง" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Reconstructing the path with prev", th: "สร้างเส้นทางกลับด้วย prev" },
      points: [
        { en: "A distance alone doesn't tell you which roads to take.", th: "ระยะทางอย่างเดียวไม่ได้บอกว่าต้องใช้ถนนเส้นไหน" },
        { en: "Each time a distance improves, remember where it came from: prev[nxt] = node.", th: "ทุกครั้งที่ระยะดีขึ้น ให้จำว่ามาจากไหน: prev[nxt] = node" },
        { en: "Walk back from the goal through prev until you reach the start, then reverse the list.", th: "เดินย้อนจากเป้าหมายตาม prev จนถึงจุดเริ่ม แล้วกลับลำดับลิสต์" },
        { en: "You may stop as soon as the goal is popped: its distance is final.", th: "หยุดได้ทันทีที่ดึงเป้าหมายออกจากฮีป เพราะระยะของมันเป็นค่าสุดท้ายแล้ว" },
      ],
      example: 'prev = {"B": "A", "C": "B", "D": "C"}\npath = ["D"]\nwhile path[-1] != "A":\n    path.append(prev[path[-1]])\nprint(path[::-1])  # [\'A\', \'B\', \'C\', \'D\']',
    },
    task: {
      en: "Write shortest_path(graph, start, goal). Return a tuple (cost, path), where path lists the towns from start to goal. Return None if goal cannot be reached.\nshortest_path(roads, \"Bangkok\", \"Nakhon Sawan\") is (270, ['Bangkok', 'Ayutthaya', 'Lopburi', 'Nakhon Sawan']).",
      th: "เขียน shortest_path(graph, start, goal) ให้คืนทูเพิล (cost, path) โดย path คือลิสต์เมืองจาก start ไป goal และคืน None ถ้าไปไม่ถึง\nshortest_path(roads, \"Bangkok\", \"Nakhon Sawan\") ได้ (270, ['Bangkok', 'Ayutthaya', 'Lopburi', 'Nakhon Sawan'])",
    },
    setup: ROADS,
    starter: "# roads is made for you\nimport heapq\n\ndef shortest_path(graph, start, goal):\n    return None\n",
    tests: [
      { kind: "call", call: 'shortest_path(roads, "Bangkok", "Nakhon Sawan")', expect: "(270, ['Bangkok', 'Ayutthaya', 'Lopburi', 'Nakhon Sawan'])" },
      { kind: "call", call: 'shortest_path(roads, "Bangkok", "Bangkok")', expect: "(0, ['Bangkok'])" },
      { kind: "call", call: 'shortest_path({"A": {"B": 1}, "B": {}, "C": {}}, "A", "C")', expect: "None" },
      { kind: "call", call: 'shortest_path(roads, "Nakhon Sawan", "Bangkok")', expect: "(270, ['Nakhon Sawan', 'Lopburi', 'Ayutthaya', 'Bangkok'])", hidden: true },
      { kind: "call", call: 'shortest_path(roads, "Bangkok", "Saraburi")', expect: "(110, ['Bangkok', 'Saraburi'])", hidden: true },
      { kind: "call", call: 'shortest_path({"S": {"A": 10, "B": 1}, "B": {"C": 1}, "C": {"A": 1}, "A": {"D": 1}, "D": {}}, "S", "D")', expect: "(4, ['S', 'B', 'C', 'A', 'D'])", hidden: true },
    ],
    mustUse: [{ key: "While", label: { en: "a while loop", th: "ลูป while" } }],
    optimalLines: 20,
    reference: SHORTEST_PATH,
    wrongs: [
      // forgets to reverse the path
      SHORTEST_PATH.replace("return d, path[::-1]", "return d, path"),
      // records prev even when the distance did not improve
      SHORTEST_PATH.replace(
        "            if nxt not in dist or d + w < dist[nxt]:\n                dist[nxt] = d + w\n                prev[nxt] = node\n",
        "            prev.setdefault(nxt, node)\n            if nxt not in dist or d + w < dist[nxt]:\n                dist[nxt] = d + w\n",
      ),
      // returns the fewest-roads route (BFS) with its cost
      "from collections import deque\n\ndef shortest_path(graph, start, goal):\n    prev = {start: None}\n    queue = deque([start])\n    while queue:\n        node = queue.popleft()\n        if node == goal:\n            path = [goal]\n            while path[-1] != start:\n                path.append(prev[path[-1]])\n            path = path[::-1]\n            return sum(graph[a][b] for a, b in zip(path, path[1:])), path\n        for nxt in graph[node]:\n            if nxt not in prev:\n                prev[nxt] = node\n                queue.append(nxt)\n    return None\n",
    ],
    intro: {
      en: "The family wants turn-by-turn directions, not just a time. Rebuild the route!",
      th: "ครอบครัวอยากได้เส้นทางทีละเมือง ไม่ใช่แค่เวลา มาสร้างเส้นทางกลับกัน!",
    },
    win: { en: "Directions printed! prev remembers the best way into every town.", th: "พิมพ์เส้นทางแล้ว! prev จำทางเข้าที่ดีที่สุดของทุกเมืองไว้" },
    lesson: {
      en: "Store a predecessor whenever a distance improves. Following predecessors back from the goal gives the shortest path.",
      th: "เก็บเมืองก่อนหน้าทุกครั้งที่ระยะดีขึ้น เดินตามเมืองก่อนหน้าย้อนจากเป้าหมายจะได้เส้นทางที่สั้นที่สุด",
    },
    hints: [
      { en: "Start from your Dijkstra and add prev = {}. Whenever you improve dist[nxt], also set prev[nxt] = node.", th: "เริ่มจากดิกสตราที่เขียนไว้ แล้วเพิ่ม prev = {} ทุกครั้งที่ dist[nxt] ดีขึ้น ให้ตั้ง prev[nxt] = node ด้วย" },
      { en: "When you pop the goal: path = [goal], append prev[path[-1]] until you reach start, then return d, path[::-1].", th: "เมื่อดึงเป้าหมายออกมา: path = [goal] แล้ว append prev[path[-1]] จนถึง start แล้ว return d, path[::-1]" },
      answer(SHORTEST_PATH),
    ],
  },
  {
    id: "g12-paths-05-bellman-ford",
    title: { en: "Delivery Tips", th: "ทิปของไรเดอร์" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Negative edges: Bellman–Ford", th: "เส้นติดลบ: เบลล์แมน–ฟอร์ด" },
      points: [
        { en: "A negative weight can make a settled vertex cheaper later, so Dijkstra's greedy rule breaks.", th: "น้ำหนักติดลบทำให้จุดที่ยืนยันแล้วถูกลงได้ภายหลัง กฎแบบละโมบของดิกสตราจึงใช้ไม่ได้" },
        { en: "Bellman–Ford relaxes EVERY edge, V − 1 times. A shortest path has at most V − 1 edges, so that is enough.", th: "เบลล์แมน–ฟอร์ดผ่อนคลายทุกเส้น V − 1 รอบ เส้นทางสั้นสุดมีไม่เกิน V − 1 เส้น จึงเพียงพอ" },
        { en: "Then check once more. If any edge still improves a distance, there is a negative cycle: no shortest path exists.", th: "แล้วตรวจอีกหนึ่งรอบ ถ้ายังมีเส้นที่ทำให้ระยะดีขึ้นได้ แปลว่ามีวงจรติดลบ และไม่มีเส้นทางสั้นสุด" },
        { en: "It costs O(V × E): slower than Dijkstra, but it handles negative weights.", th: "ใช้เวลา O(V × E) ช้ากว่าดิกสตรา แต่รับมือน้ำหนักติดลบได้" },
      ],
      example: "# One round of relaxing every edge\nfor a, b, w in edges:\n    if a in dist and (b not in dist or dist[a] + w < dist[b]):\n        dist[b] = dist[a] + w",
    },
    task: {
      en: "A delivery rider's routes cost fuel, but some pay a tip, so their weight is negative. routes is a list of (from, to, cost). Write bellman_ford(nodes, edges, start): a dict of the cheapest cost to every reachable stop, or None if a negative cycle can be reached.",
      th: "เส้นทางของไรเดอร์เสียค่าน้ำมัน แต่บางเส้นได้ทิป น้ำหนักจึงติดลบ routes คือลิสต์ของ (จาก, ไป, ต้นทุน) เขียน bellman_ford(nodes, edges, start) ให้คืนดิกชันนารีต้นทุนต่ำสุดไปทุกจุดที่ไปถึงได้ หรือ None ถ้าไปถึงวงจรติดลบได้",
    },
    setup: DELIVERY,
    starter: "# stops and routes are made for you\ndef bellman_ford(nodes, edges, start):\n    dist = {start: 0}\n    return dist\n",
    tests: [
      { kind: "call", call: 'bellman_ford(stops, routes, "Depot")', expect: "{'Depot': 0, 'Market': 1, 'Temple': 4, 'School': 6, 'Pier': 4}" },
      { kind: "call", call: 'bellman_ford(stops, routes + [("Pier", "Market", -4)], "Depot")', expect: "None" },
      { kind: "call", call: 'bellman_ford(["A", "B", "C", "D"], [("A", "B", 1), ("A", "C", 4), ("C", "B", -4), ("B", "D", 1)], "A")', expect: "{'A': 0, 'B': 0, 'C': 4, 'D': 1}" },
      { kind: "call", call: 'bellman_ford(list("ABCDE"), [("D", "E", 1), ("C", "D", 1), ("B", "C", 1), ("A", "B", 1)], "A")', expect: "{'A': 0, 'B': 1, 'C': 2, 'D': 3, 'E': 4}", hidden: true },
      { kind: "call", call: 'bellman_ford(["A", "B", "X", "Y"], [("A", "B", 3), ("X", "Y", -5), ("Y", "X", 1)], "A")', expect: "{'A': 0, 'B': 3}", hidden: true },
      { kind: "call", call: 'bellman_ford(stops, routes, "School")', expect: "{'School': 0, 'Pier': -2}", hidden: true },
      { kind: "call", call: 'bellman_ford(["A"], [], "A")', expect: "{'A': 0}", hidden: true },
    ],
    mustUse: [{ key: "For", label: { en: "a for loop", th: "ลูป for" } }],
    mustNotUse: [{ key: "import:heapq", label: { en: "heapq (Dijkstra can't handle negative edges)", th: "heapq (ดิกสตรารับมือเส้นติดลบไม่ได้)" } }],
    optimalLines: 10,
    reference: BELLMAN_FORD,
    wrongs: [
      // only one round of relaxation
      BELLMAN_FORD.replace("    for _ in range(len(nodes) - 1):\n        for a, b, w in edges:\n            if a in dist and (b not in dist or dist[a] + w < dist[b]):\n                dist[b] = dist[a] + w\n", "    for a, b, w in edges:\n        if a in dist and (b not in dist or dist[a] + w < dist[b]):\n            dist[b] = dist[a] + w\n"),
      // no negative-cycle check
      BELLMAN_FORD.replace("    for a, b, w in edges:\n        if a in dist and (b not in dist or dist[a] + w < dist[b]):\n            return None\n", ""),
      // Dijkstra-style: a stop is finished the first time it is reached in order
      "def bellman_ford(nodes, edges, start):\n    dist = {start: 0}\n    done = set()\n    while len(done) < len(dist):\n        node = None\n        for n in dist:\n            if n not in done and (node is None or dist[n] < dist[node]):\n                node = n\n        done.add(node)\n        for a, b, w in edges:\n            if a == node and b not in done and (b not in dist or dist[a] + w < dist[b]):\n                dist[b] = dist[a] + w\n    return dist\n",
    ],
    intro: {
      en: "Some delivery routes pay tips, so they cost less than nothing! Dijkstra gets confused. Time for Bellman–Ford, the Pass boss!",
      th: "บางเส้นทางส่งของได้ทิป ต้นทุนจึงติดลบ! ดิกสตราสับสนแล้ว ถึงเวลาของเบลล์แมน–ฟอร์ด บอสของช่องเขา!",
    },
    win: {
      en: "Cheapest routes found, and money-pump loops caught! Bellman–Ford handles negative edges.",
      th: "หาเส้นทางที่ถูกที่สุดได้ และจับวงจรปั๊มเงินได้ด้วย! เบลล์แมน–ฟอร์ดรับมือเส้นติดลบได้",
    },
    lesson: {
      en: "Dijkstra is fast but needs non-negative weights. Bellman–Ford relaxes every edge V − 1 times and detects negative cycles.",
      th: "ดิกสตราเร็วแต่ต้องใช้น้ำหนักที่ไม่ติดลบ ส่วนเบลล์แมน–ฟอร์ดผ่อนคลายทุกเส้น V − 1 รอบ และตรวจจับวงจรติดลบได้",
    },
    hints: [
      { en: "dist = {start: 0}. Repeat len(nodes) - 1 times: for every (a, b, w), if a is reached and dist[a] + w beats dist[b], update dist[b].", th: "dist = {start: 0} ทำซ้ำ len(nodes) - 1 รอบ: สำหรับทุก (a, b, w) ถ้าไปถึง a แล้ว และ dist[a] + w ดีกว่า dist[b] ให้อัปเดต dist[b]" },
      { en: "Afterwards loop over the edges once more. If any edge could still improve a distance, return None. Otherwise return dist.", th: "จากนั้นวนเส้นทั้งหมดอีกหนึ่งรอบ ถ้ายังมีเส้นที่ทำให้ระยะดีขึ้นได้ ให้ return None ไม่เช่นนั้น return dist" },
      answer(BELLMAN_FORD),
    ],
  },
];
