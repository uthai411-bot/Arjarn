// Grade 12 · Island 2 · Graph Gorge: adjacency lists, breadth-first search (fewest hops),
// depth-first search order, connected components, topological order with cycle detection
// (A-level CS: graphs, graph traversal, BFS/DFS, applications of graphs).
import type { CodeLevelData } from "../../codeLevels";

const answer = (code: string) => ({ en: code.trimEnd(), th: code.trimEnd() });

/** Part of a city rail map (undirected). */
const RAIL = `rail = {
    "Siam": ["Chit Lom", "National Stadium", "Ratchadamri", "Ratchathewi"],
    "Chit Lom": ["Phloen Chit", "Siam"],
    "Phloen Chit": ["Chit Lom", "Nana"],
    "Nana": ["Asok", "Phloen Chit"],
    "Asok": ["Nana", "Sukhumvit"],
    "Sukhumvit": ["Asok", "Lumphini"],
    "Lumphini": ["Silom", "Sukhumvit"],
    "Silom": ["Lumphini", "Sala Daeng"],
    "Sala Daeng": ["Ratchadamri", "Silom"],
    "Ratchadamri": ["Sala Daeng", "Siam"],
    "National Stadium": ["Siam"],
    "Ratchathewi": ["Siam", "Phaya Thai"],
    "Phaya Thai": ["Ratchathewi"],
}
`;

const BUILD = `def build_graph(edges):
    graph = {}
    for a, b in edges:
        graph.setdefault(a, []).append(b)
        graph.setdefault(b, []).append(a)
    for node in graph:
        graph[node].sort()
    return graph
`;

const HOPS = `from collections import deque

def hops(graph, start, goal):
    dist = {start: 0}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        if node == goal:
            return dist[node]
        for nxt in graph[node]:
            if nxt not in dist:
                dist[nxt] = dist[node] + 1
                queue.append(nxt)
    return -1
`;

const DFS = `def dfs_order(graph, start, visited=None):
    if visited is None:
        visited = []
    visited.append(start)
    for nxt in graph[start]:
        if nxt not in visited:
            dfs_order(graph, nxt, visited)
    return visited
`;

const COMPONENTS = `def count_components(graph):
    seen = set()
    count = 0
    for node in graph:
        if node not in seen:
            count += 1
            stack = [node]
            while stack:
                cur = stack.pop()
                if cur not in seen:
                    seen.add(cur)
                    stack.extend(graph[cur])
    return count
`;

const TOPO = `def topo_order(graph):
    indeg = {node: 0 for node in graph}
    for node in graph:
        for nxt in graph[node]:
            indeg[nxt] += 1
    ready = sorted(n for n in graph if indeg[n] == 0)
    order = []
    while ready:
        node = ready.pop(0)
        order.append(node)
        for nxt in graph[node]:
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                ready.append(nxt)
        ready.sort()
    return order if len(order) == len(graph) else None
`;

/** Oxford application steps: a → b means a must be done before b. */
const PLAN = `plan = {
    "choose course": ["read around", "personal statement"],
    "read around": ["personal statement", "admissions test"],
    "personal statement": ["submit UCAS"],
    "admissions test": ["interview"],
    "submit UCAS": ["interview"],
    "interview": [],
}
`;

export const GRAPH_GORGE: CodeLevelData[] = [
  {
    id: "g12-graphs-01-adjacency",
    title: { en: "Draw the Rail Map", th: "วาดแผนที่รถไฟฟ้า" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "Graphs and adjacency lists", th: "กราฟและรายการประชิด" },
      points: [
        { en: "A graph is a set of vertices (nodes) joined by edges. An undirected edge goes both ways.", th: "กราฟคือเซตของจุดยอด (โหนด) ที่เชื่อมด้วยเส้นเชื่อม เส้นเชื่อมแบบไม่มีทิศทางไปได้ทั้งสองทาง" },
        { en: "An adjacency list stores, for each vertex, the list of its neighbours. In Python: a dict of lists.", th: "รายการประชิดเก็บรายชื่อเพื่อนบ้านของแต่ละจุดยอด ในไพทอนใช้ดิกชันนารีของลิสต์" },
        { en: "It uses memory for the edges that exist, so it suits sparse graphs. An adjacency matrix suits dense ones.", th: "ใช้หน่วยความจำเท่าที่มีเส้นเชื่อมจริง จึงเหมาะกับกราฟเบาบาง ส่วนเมทริกซ์ประชิดเหมาะกับกราฟหนาแน่น" },
        { en: "graph.setdefault(key, []) gives the list for key, creating an empty one first if needed.", th: "graph.setdefault(key, []) คืนลิสต์ของ key และสร้างลิสต์ว่างให้ก่อนถ้ายังไม่มี" },
      ],
      example: "# Directed edges: who follows whom\nfollows = {}\nfor a, b in [(\"Ploy\", \"Nam\"), (\"Ploy\", \"Ton\")]:\n    follows.setdefault(a, []).append(b)\nprint(follows)  # {'Ploy': ['Nam', 'Ton']}",
    },
    task: {
      en: "edges is a list of track pairs between rail stations. Write build_graph(edges): return a dict mapping each station to an alphabetically sorted list of its neighbours. Tracks go both ways.",
      th: "edges คือลิสต์ของคู่สถานีที่มีรางเชื่อมกัน เขียน build_graph(edges) ให้คืนดิกชันนารีที่จับคู่แต่ละสถานีกับลิสต์สถานีเพื่อนบ้านที่เรียงตามตัวอักษร รางวิ่งได้ทั้งสองทาง",
    },
    setup: 'edges = [("Siam", "Chit Lom"), ("Siam", "National Stadium"), ("Chit Lom", "Phloen Chit"), ("Siam", "Ratchathewi")]\n',
    starter: "# edges is made for you\ndef build_graph(edges):\n    graph = {}\n    return graph\n",
    tests: [
      {
        kind: "call",
        call: "build_graph(edges)",
        expect: "{'Siam': ['Chit Lom', 'National Stadium', 'Ratchathewi'], 'Chit Lom': ['Phloen Chit', 'Siam'], 'National Stadium': ['Siam'], 'Phloen Chit': ['Chit Lom'], 'Ratchathewi': ['Siam']}",
      },
      { kind: "call", call: "build_graph([])", expect: "{}" },
      { kind: "call", call: 'build_graph([("A", "B")])', expect: "{'A': ['B'], 'B': ['A']}" },
      { kind: "call", call: 'build_graph([("C", "A"), ("B", "C"), ("A", "B")])', expect: "{'C': ['A', 'B'], 'A': ['B', 'C'], 'B': ['A', 'C']}", hidden: true },
      { kind: "call", call: 'build_graph([("Hub", "Z"), ("Hub", "M"), ("Hub", "A")])["Hub"]', expect: "['A', 'M', 'Z']", hidden: true },
    ],
    mustUse: [{ key: "FunctionDef", label: { en: "def build_graph", th: "def build_graph" } }],
    optimalLines: 8,
    reference: BUILD,
    wrongs: [
      "def build_graph(edges):\n    graph = {}\n    for a, b in edges:\n        graph.setdefault(a, []).append(b)\n    for node in graph:\n        graph[node].sort()\n    return graph\n",
      "def build_graph(edges):\n    graph = {}\n    for a, b in edges:\n        graph.setdefault(a, []).append(b)\n        graph.setdefault(b, []).append(a)\n    return graph\n",
      "def build_graph(edges):\n    graph = {}\n    for a, b in edges:\n        graph[a] = [b]\n        graph[b] = [a]\n    return graph\n",
    ],
    intro: {
      en: "Welcome to Graph Gorge! The city rail map is a graph. First, turn the track list into an adjacency list.",
      th: "ยินดีต้อนรับสู่หุบเขากราฟ! แผนที่รถไฟฟ้าก็คือกราฟ ก่อนอื่นแปลงรายการรางให้เป็นรายการประชิดกัน",
    },
    win: { en: "Map drawn! Every station knows its neighbours.", th: "วาดแผนที่เสร็จ! ทุกสถานีรู้จักเพื่อนบ้านของตัวเองแล้ว" },
    lesson: {
      en: "An undirected edge is stored twice, once in each vertex's list. Sorting the lists makes traversals predictable.",
      th: "เส้นเชื่อมแบบไม่มีทิศทางถูกเก็บสองครั้ง ในลิสต์ของจุดยอดทั้งสองข้าง และการเรียงลิสต์ทำให้การท่องกราฟคาดเดาได้",
    },
    hints: [
      { en: "For each (a, b): add b to a's list AND a to b's list. setdefault makes the list if it is missing.", th: "สำหรับแต่ละ (a, b): เพิ่ม b ในลิสต์ของ a และเพิ่ม a ในลิสต์ของ b โดย setdefault จะสร้างลิสต์ให้ถ้ายังไม่มี" },
      { en: "After the loop, sort every neighbour list: for node in graph: graph[node].sort().", th: "หลังลูป เรียงลิสต์เพื่อนบ้านทุกลิสต์: for node in graph: graph[node].sort()" },
      answer(BUILD),
    ],
  },
  {
    id: "g12-graphs-02-bfs",
    title: { en: "Fewest Stops", th: "ป้ายน้อยที่สุด" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Breadth-first search finds the fewest hops", th: "การค้นหาตามแนวกว้างหาจำนวนก้าวน้อยที่สุด" },
      points: [
        { en: "BFS explores in rings: first the start, then everything 1 hop away, then 2 hops, and so on.", th: "BFS สำรวจเป็นวง: เริ่มที่จุดเริ่ม แล้วทุกจุดที่ห่าง 1 ก้าว แล้ว 2 ก้าว ไปเรื่อยๆ" },
        { en: "It uses a queue (first in, first out). deque.popleft() takes from the front in O(1).", th: "ใช้คิว (เข้าก่อนออกก่อน) และ deque.popleft() ดึงจากหัวคิวได้ใน O(1)" },
        { en: "Record each vertex's distance when you first discover it, so you never visit it twice.", th: "บันทึกระยะของแต่ละจุดตอนเจอครั้งแรก จะได้ไม่เยี่ยมซ้ำ" },
        { en: "So the first time BFS reaches the goal, it has used the fewest edges possible.", th: "ดังนั้นครั้งแรกที่ BFS ไปถึงเป้าหมาย คือใช้เส้นเชื่อมน้อยที่สุดแล้ว" },
      ],
      example: "from collections import deque\nq = deque([\"Siam\"])\nq.append(\"Asok\")\nprint(q.popleft())  # Siam (first in, first out)",
    },
    task: {
      en: "rail is an adjacency list of stations. Write hops(graph, start, goal): the fewest track hops from start to goal, or -1 if goal cannot be reached.\nhops(rail, \"Siam\", \"Asok\") is 4.",
      th: "rail คือรายการประชิดของสถานี เขียน hops(graph, start, goal) ให้คืนจำนวนช่วงรางน้อยที่สุดจาก start ไป goal หรือ -1 ถ้าไปไม่ถึง\nhops(rail, \"Siam\", \"Asok\") ได้ 4",
    },
    setup: RAIL,
    starter: "# rail is made for you\ndef hops(graph, start, goal):\n    return -1\n",
    tests: [
      { kind: "call", call: 'hops(rail, "Siam", "Asok")', expect: "4" },
      { kind: "call", call: 'hops(rail, "Siam", "Siam")', expect: "0" },
      { kind: "call", call: 'hops(rail, "Phaya Thai", "Silom")', expect: "5" },
      { kind: "call", call: 'hops(rail, "National Stadium", "Lumphini")', expect: "5", hidden: true },
      { kind: "call", call: 'hops({"A": ["B"], "B": ["A"], "C": []}, "A", "C")', expect: "-1", hidden: true },
      {
        kind: "call",
        call: 'hops({"A": ["B", "C"], "B": ["A", "D"], "C": ["A", "E"], "D": ["B", "E"], "E": ["C", "D", "F"], "F": ["E"]}, "A", "F")',
        expect: "3",
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "Works on a ring of 300 stations", th: "ใช้ได้กับวงแหวน 300 สถานี" },
        code: "ring = {i: [(i - 1) % 300, (i + 1) % 300] for i in range(300)}\nassert hops(ring, 0, 150) == 150, f\"got {hops(ring, 0, 150)}\"\nassert hops(ring, 0, 299) == 1",
        hidden: true,
      },
    ],
    mustUse: [{ key: "While", label: { en: "a while loop", th: "ลูป while" } }],
    optimalLines: 13,
    reference: HOPS,
    wrongs: [
      // a stack instead of a queue: that is DFS, not shortest
      "def hops(graph, start, goal):\n    dist = {start: 0}\n    stack = [start]\n    while stack:\n        node = stack.pop()\n        if node == goal:\n            return dist[node]\n        for nxt in graph[node]:\n            if nxt not in dist:\n                dist[nxt] = dist[node] + 1\n                stack.append(nxt)\n    return -1\n",
      // checks for the goal only among neighbours: start == goal is missed
      "from collections import deque\n\ndef hops(graph, start, goal):\n    dist = {start: 0}\n    queue = deque([start])\n    while queue:\n        node = queue.popleft()\n        for nxt in graph[node]:\n            if nxt not in dist:\n                dist[nxt] = dist[node] + 1\n                if nxt == goal:\n                    return dist[nxt]\n                queue.append(nxt)\n    return -1\n",
      // counts stations visited, not hops
      "from collections import deque\n\ndef hops(graph, start, goal):\n    seen = [start]\n    queue = deque([start])\n    while queue:\n        node = queue.popleft()\n        if node == goal:\n            return len(seen) - 1\n        for nxt in graph[node]:\n            if nxt not in seen:\n                seen.append(nxt)\n                queue.append(nxt)\n    return -1\n",
    ],
    intro: {
      en: "Commuters want the route with the fewest stops. Breadth-first search is the tool for that!",
      th: "ผู้โดยสารอยากได้เส้นทางที่จอดน้อยที่สุด การค้นหาตามแนวกว้างคือเครื่องมือสำหรับเรื่องนี้!",
    },
    win: { en: "Shortest in hops! BFS reached each station in ring order.", th: "สั้นที่สุดในจำนวนป้าย! BFS ไปถึงแต่ละสถานีตามลำดับวง" },
    lesson: {
      en: "BFS with a queue visits vertices in order of distance, so it finds the fewest-edge path in an unweighted graph.",
      th: "BFS ที่ใช้คิวเยี่ยมจุดยอดตามลำดับระยะทาง จึงหาเส้นทางที่ใช้เส้นเชื่อมน้อยที่สุดในกราฟไม่มีน้ำหนักได้",
    },
    hints: [
      { en: "Start with dist = {start: 0} and a deque holding start. Loop while the queue is not empty.", th: "เริ่มด้วย dist = {start: 0} และ deque ที่มี start อยู่ วนขณะที่คิวยังไม่ว่าง" },
      { en: "popleft a node. If it is the goal, return dist[node]. Each new neighbour gets dist[node] + 1 and joins the queue.", th: "popleft ออกมาหนึ่งโหนด ถ้าเป็นเป้าหมายให้ return dist[node] เพื่อนบ้านใหม่แต่ละตัวได้ dist[node] + 1 แล้วต่อท้ายคิว" },
      answer(HOPS),
    ],
  },
  {
    id: "g12-graphs-03-dfs",
    title: { en: "Cave Explorer", th: "นักสำรวจถ้ำ" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Depth-first search goes deep, then backtracks", th: "การค้นหาตามแนวลึกลงลึกก่อน แล้วค่อยย้อนกลับ" },
      points: [
        { en: "DFS follows one path as far as it can, then backtracks to try the next branch.", th: "DFS เดินตามเส้นทางหนึ่งไปให้สุดก่อน แล้วย้อนกลับไปลองกิ่งถัดไป" },
        { en: "Recursion gives you the backtracking for free: the call stack remembers where you were.", th: "การเรียกตัวเองทำให้ย้อนกลับได้เอง เพราะ call stack จำไว้ว่าเราอยู่ตรงไหน" },
        { en: "Mark a vertex visited before you explore its neighbours, or a cycle loops forever.", th: "ทำเครื่องหมายว่าเยี่ยมแล้วก่อนสำรวจเพื่อนบ้าน ไม่เช่นนั้นวงจรจะวนไม่จบ" },
        { en: "Beware: a default like visited=[] is shared between calls. Use None and make a new list.", th: "ระวัง: ค่าเริ่มต้นแบบ visited=[] ถูกใช้ร่วมกันทุกครั้งที่เรียก ให้ใช้ None แล้วสร้างลิสต์ใหม่" },
      ],
      example: "def countdown(n):\n    if n < 0:\n        return\n    print(n)\n    countdown(n - 1)  # the call stack remembers each n",
    },
    task: {
      en: "caves is a graph of tunnels. Write dfs_order(graph, start) that returns the caves in the order a recursive DFS first visits them, trying neighbours in list order.\ndfs_order(caves, \"Entrance\") starts [\"Entrance\", \"Bat Hall\", \"Crystal Room\", …].",
      th: "caves คือกราฟของอุโมงค์ เขียน dfs_order(graph, start) ให้คืนลำดับถ้ำที่ DFS แบบเรียกตัวเองไปเยี่ยมครั้งแรก โดยลองเพื่อนบ้านตามลำดับในลิสต์\ndfs_order(caves, \"Entrance\") เริ่มด้วย [\"Entrance\", \"Bat Hall\", \"Crystal Room\", …]",
    },
    setup: `caves = {
    "Entrance": ["Bat Hall", "River"],
    "Bat Hall": ["Entrance", "Crystal Room", "Waterfall"],
    "River": ["Entrance", "Waterfall"],
    "Crystal Room": ["Bat Hall"],
    "Waterfall": ["Bat Hall", "River", "Lake"],
    "Lake": ["Waterfall"],
}
`,
    starter: "# caves is made for you\ndef dfs_order(graph, start, visited=None):\n    return [start]\n",
    tests: [
      { kind: "call", call: 'dfs_order(caves, "Entrance")', expect: "['Entrance', 'Bat Hall', 'Crystal Room', 'Waterfall', 'River', 'Lake']" },
      { kind: "call", call: 'dfs_order(caves, "Lake")', expect: "['Lake', 'Waterfall', 'Bat Hall', 'Entrance', 'River', 'Crystal Room']" },
      { kind: "call", call: 'dfs_order({"A": []}, "A")', expect: "['A']" },
      {
        kind: "assert",
        label: { en: "Two calls in a row don't share visited", th: "เรียกสองครั้งติดกันต้องไม่ใช้ visited ร่วมกัน" },
        code: 'first = list(dfs_order(caves, "River"))\nsecond = dfs_order(caves, "River")\nassert first == second, f"second call gave {second}"',
        hidden: true,
      },
      { kind: "call", call: 'dfs_order({1: [2, 3], 2: [4], 3: [], 4: [3]}, 1)', expect: "[1, 2, 4, 3]", hidden: true },
      { kind: "call", call: 'dfs_order({"A": ["B"], "B": ["A"], "C": ["A"]}, "A")', expect: "['A', 'B']", hidden: true },
    ],
    mustUse: [{ key: "Recursion", label: { en: "recursion", th: "การเรียกตัวเอง" } }],
    optimalLines: 8,
    reference: DFS,
    wrongs: [
      // shared mutable default
      "def dfs_order(graph, start, visited=[]):\n    visited.append(start)\n    for nxt in graph[start]:\n        if nxt not in visited:\n            dfs_order(graph, nxt, visited)\n    return visited\n",
      // BFS order
      "def dfs_order(graph, start, visited=None):\n    order = [start]\n    for node in order:\n        for nxt in graph[node]:\n            if nxt not in order:\n                order.append(nxt)\n    return order\n",
      // records a vertex after its children (post-order)
      "def dfs_order(graph, start, visited=None):\n    if visited is None:\n        visited = []\n    seen = set(visited)\n    seen.add(start)\n    out = []\n    for nxt in graph[start]:\n        if nxt not in seen and nxt not in out:\n            out += dfs_order(graph, nxt, visited + [start] + out)\n    return out + [start]\n",
    ],
    intro: {
      en: "Explore the limestone caves! A real cave explorer goes as deep as possible, then comes back to try the next tunnel.",
      th: "มาสำรวจถ้ำหินปูนกัน! นักสำรวจถ้ำตัวจริงจะลงไปให้ลึกที่สุดก่อน แล้วค่อยกลับมาลองอุโมงค์ถัดไป",
    },
    win: { en: "Explored! Deep first, backtrack, and never visit a cave twice.", th: "สำรวจครบ! ลงลึกก่อน ย้อนกลับ และไม่เข้าถ้ำซ้ำ" },
    lesson: {
      en: "Recursive DFS uses the call stack to backtrack. BFS uses a queue; DFS uses a stack. That one change alters the visit order.",
      th: "DFS แบบเรียกตัวเองใช้ call stack ในการย้อนกลับ BFS ใช้คิว ส่วน DFS ใช้สแตก แค่เปลี่ยนตรงนี้ลำดับการเยี่ยมก็เปลี่ยน",
    },
    hints: [
      { en: "If visited is None, make visited = []. Then append start to it.", th: "ถ้า visited is None ให้ visited = [] แล้วเพิ่ม start เข้าไป" },
      { en: "For each neighbour not yet visited, call dfs_order(graph, nxt, visited). Return visited at the end.", th: "สำหรับเพื่อนบ้านแต่ละตัวที่ยังไม่เยี่ยม ให้เรียก dfs_order(graph, nxt, visited) แล้ว return visited ตอนท้าย" },
      answer(DFS),
    ],
  },
  {
    id: "g12-graphs-04-components",
    title: { en: "Island Hopping", th: "กระโดดข้ามเกาะ" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Connected components", th: "ส่วนประกอบที่เชื่อมต่อกัน" },
      points: [
        { en: "A connected component is a group of vertices that can all reach each other.", th: "ส่วนประกอบที่เชื่อมต่อกันคือกลุ่มจุดยอดที่ไปถึงกันได้ทั้งหมด" },
        { en: "Loop over every vertex. If it is unseen, you have found a new component: count it and flood it.", th: "วนทุกจุดยอด ถ้ายังไม่เคยเห็น แปลว่าเจอส่วนประกอบใหม่: นับเพิ่มแล้วท่วมให้ทั่ว" },
        { en: "Flooding is any traversal (BFS or DFS) that marks everything reachable as seen.", th: "การท่วมคือการท่องกราฟแบบไหนก็ได้ (BFS หรือ DFS) ที่ทำเครื่องหมายทุกจุดที่ไปถึงว่าเห็นแล้ว" },
        { en: "An explicit stack (a list with append and pop) does DFS without recursion limits.", th: "สแตกแบบชัดเจน (ลิสต์ที่ใช้ append และ pop) ทำ DFS ได้โดยไม่ติดขีดจำกัดการเรียกตัวเอง" },
      ],
      example: "def reachable(graph, start):\n    seen = set()\n    stack = [start]\n    while stack:\n        cur = stack.pop()\n        if cur not in seen:\n            seen.add(cur)\n            stack.extend(graph[cur])\n    return seen",
    },
    task: {
      en: "ferries is a graph of islands joined by ferry routes. Write count_components(graph): how many separate groups of islands are there? An island with no ferries is a group on its own.\ncount_components(ferries) is 3.",
      th: "ferries คือกราฟของเกาะที่เชื่อมด้วยเส้นทางเรือ เขียน count_components(graph) ว่ามีกลุ่มเกาะที่แยกจากกันกี่กลุ่ม เกาะที่ไม่มีเรือเลยนับเป็นหนึ่งกลุ่ม\ncount_components(ferries) ได้ 3",
    },
    setup: `ferries = {
    "Phuket": ["Phi Phi", "Yao Noi"],
    "Phi Phi": ["Phuket", "Lanta"],
    "Yao Noi": ["Phuket"],
    "Lanta": ["Phi Phi"],
    "Samui": ["Pha Ngan"],
    "Pha Ngan": ["Samui", "Tao"],
    "Tao": ["Pha Ngan"],
    "Ko Kut": [],
}
`,
    starter: "# ferries is made for you\ndef count_components(graph):\n    count = 0\n    return count\n",
    tests: [
      { kind: "call", call: "count_components(ferries)", expect: "3" },
      { kind: "call", call: "count_components({})", expect: "0" },
      { kind: "call", call: 'count_components({"A": ["B"], "B": ["A"]})', expect: "1" },
      { kind: "call", call: 'count_components({"A": [], "B": [], "C": []})', expect: "3", hidden: true },
      { kind: "call", call: "count_components({1: [2], 2: [1, 3], 3: [2], 4: [5], 5: [4, 6], 6: [5], 7: [8], 8: [7]})", expect: "3", hidden: true },
      {
        kind: "assert",
        label: { en: "A chain of 3000 islands is one group", th: "สายเกาะ 3000 เกาะเป็นกลุ่มเดียว" },
        code: "chain = {i: [j for j in (i - 1, i + 1) if 0 <= j < 3000] for i in range(3000)}\nassert count_components(chain) == 1, f\"got {count_components(chain)}\"",
        hidden: true,
      },
    ],
    mustUse: [{ key: "FunctionDef", label: { en: "def count_components", th: "def count_components" } }],
    optimalLines: 13,
    reference: COMPONENTS,
    wrongs: [
      // forgets to mark: counts every island
      "def count_components(graph):\n    count = 0\n    for node in graph:\n        count += 1\n    return count\n",
      // counts islands that have no neighbours only, plus 1
      "def count_components(graph):\n    count = 1\n    for node in graph:\n        if not graph[node]:\n            count += 1\n    return count\n",
      // only marks direct neighbours, not the whole group
      "def count_components(graph):\n    seen = set()\n    count = 0\n    for node in graph:\n        if node not in seen:\n            count += 1\n            seen.add(node)\n            seen.update(graph[node])\n    return count\n",
    ],
    intro: {
      en: "The ferry company wants to know how many separate island groups it serves. Count the components!",
      th: "บริษัทเรือเฟอร์รีอยากรู้ว่าตัวเองให้บริการกลุ่มเกาะที่แยกกันอยู่กี่กลุ่ม มานับส่วนประกอบกัน!",
    },
    win: { en: "Three groups! Each unseen island started a new flood fill.", th: "สามกลุ่ม! เกาะที่ยังไม่เคยเห็นแต่ละเกาะเริ่มการท่วมรอบใหม่" },
    lesson: {
      en: "Components = how many times you must start a new traversal to cover the whole graph.",
      th: "จำนวนส่วนประกอบ = จำนวนครั้งที่ต้องเริ่มท่องกราฟใหม่ จนครอบคลุมทั้งกราฟ",
    },
    hints: [
      { en: "Keep a seen set. For each island not in seen, add 1 to count.", th: "เก็บเซต seen ไว้ สำหรับแต่ละเกาะที่ไม่อยู่ใน seen ให้บวก count เพิ่ม 1" },
      { en: "Then flood from it with a stack: pop, and if not seen, add to seen and push all its neighbours.", th: "แล้วท่วมจากเกาะนั้นด้วยสแตก: pop ออกมา ถ้ายังไม่เห็นให้ใส่ใน seen และ push เพื่อนบ้านทั้งหมด" },
      answer(COMPONENTS),
    ],
  },
  {
    id: "g12-graphs-05-topological",
    title: { en: "Road to Oxford", th: "เส้นทางสู่อ็อกซ์ฟอร์ด" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Topological order and cycle detection", th: "ลำดับทอพอโลยีและการตรวจหาวงจร" },
      points: [
        { en: "In a directed graph, an edge a → b means a must come before b.", th: "ในกราฟมีทิศทาง เส้นเชื่อม a → b หมายถึง a ต้องมาก่อน b" },
        { en: "A topological order lists every vertex so that all edges point forwards.", th: "ลำดับทอพอโลยีเรียงจุดยอดทั้งหมดให้เส้นเชื่อมทุกเส้นชี้ไปข้างหน้า" },
        { en: "Kahn's algorithm: count each vertex's in-degree. Repeatedly take a vertex with in-degree 0 and remove its edges.", th: "อัลกอริทึมของคาห์น: นับดีกรีเข้าของแต่ละจุด แล้วหยิบจุดที่มีดีกรีเข้าเป็น 0 ออกมาและลบเส้นเชื่อมของมันซ้ำๆ" },
        { en: "If some vertices never reach in-degree 0, the graph has a cycle and no order exists.", th: "ถ้ามีบางจุดที่ดีกรีเข้าไม่เคยเหลือ 0 แปลว่ากราฟมีวงจร และไม่มีลำดับที่ถูกต้อง" },
      ],
      example: "indeg = {\"wash\": 0, \"dry\": 0, \"fold\": 0}\nfor a, b in [(\"wash\", \"dry\"), (\"dry\", \"fold\")]:\n    indeg[b] += 1\nprint(indeg)  # {'wash': 0, 'dry': 1, 'fold': 1}",
    },
    task: {
      en: "plan maps each step of a university application to the steps that must come after it. Write topo_order(graph): a list of all steps in a valid order. When several steps are ready, take the alphabetically first. If there is a cycle, return None.",
      th: "plan จับคู่แต่ละขั้นตอนของการสมัครมหาวิทยาลัยกับขั้นตอนที่ต้องทำทีหลัง เขียน topo_order(graph) ให้คืนลิสต์ทุกขั้นตอนในลำดับที่ถูกต้อง ถ้ามีหลายขั้นตอนพร้อมพร้อมกัน ให้เลือกตัวที่มาก่อนตามตัวอักษร ถ้ามีวงจรให้คืน None",
    },
    setup: PLAN,
    starter: "# plan is made for you\ndef topo_order(graph):\n    order = list(graph)\n    return order\n",
    tests: [
      { kind: "call", call: "topo_order(plan)", expect: "['choose course', 'read around', 'admissions test', 'personal statement', 'submit UCAS', 'interview']" },
      { kind: "call", call: 'topo_order({"a": ["b"], "b": ["c"], "c": ["a"]})', expect: "None" },
      { kind: "call", call: "topo_order({})", expect: "[]" },
      { kind: "call", call: 'topo_order({"d": [], "c": [], "b": [], "a": []})', expect: "['a', 'b', 'c', 'd']", hidden: true },
      { kind: "call", call: 'topo_order({"x": ["x"]})', expect: "None", hidden: true },
      { kind: "call", call: 'topo_order({"z": ["b", "a"], "a": ["c"], "b": ["c"], "c": []})', expect: "['z', 'a', 'b', 'c']", hidden: true },
      { kind: "call", call: 'topo_order({"m": ["n"], "n": [], "a": ["b"], "b": ["c"], "c": ["a"]})', expect: "None", hidden: true },
      { kind: "call", call: 'topo_order({"b": ["d"], "a": ["d"], "d": ["e"], "c": ["e"], "e": []})', expect: "['a', 'b', 'c', 'd', 'e']", hidden: true },
    ],
    mustUse: [{ key: "While", label: { en: "a while loop", th: "ลูป while" } }],
    optimalLines: 16,
    reference: TOPO,
    wrongs: [
      // no cycle check: returns a partial order
      TOPO.replace("    return order if len(order) == len(graph) else None", "    return order"),
      // no tie-break: plain FIFO queue
      TOPO.replace("        ready.sort()\n", ""),
      // DFS finishing order reversed: valid order but not alphabetical, and no cycle check
      "def topo_order(graph):\n    done = []\n    def visit(n):\n        if n in done:\n            return\n        for m in graph[n]:\n            visit(m)\n        done.append(n)\n    for n in graph:\n        if n not in done:\n            visit(n)\n    return done[::-1]\n",
    ],
    intro: {
      en: "Applying to Oxford has many steps, and some must come before others. Put them in a valid order! This is the Graph Gorge boss.",
      th: "การสมัครอ็อกซ์ฟอร์ดมีหลายขั้นตอน และบางขั้นต้องทำก่อนขั้นอื่น จัดลำดับให้ถูกต้องกัน! นี่คือบอสของหุบเขากราฟ",
    },
    win: {
      en: "A perfect plan! Kahn's algorithm sorts the steps and spots impossible cycles.",
      th: "แผนสมบูรณ์แบบ! อัลกอริทึมของคาห์นเรียงขั้นตอนและจับวงจรที่เป็นไปไม่ได้",
    },
    lesson: {
      en: "Topological sorting works only on a DAG, a directed acyclic graph. If the order is shorter than the graph, there was a cycle.",
      th: "การเรียงแบบทอพอโลยีใช้ได้กับ DAG คือกราฟมีทิศทางที่ไม่มีวงจรเท่านั้น ถ้าลำดับที่ได้สั้นกว่าจำนวนจุดในกราฟ แปลว่ามีวงจร",
    },
    hints: [
      { en: "Count in-degrees: for every edge node → nxt, indeg[nxt] += 1. Start ready as the sorted vertices with in-degree 0.", th: "นับดีกรีเข้า: ทุกเส้น node → nxt ให้ indeg[nxt] += 1 แล้วเริ่ม ready ด้วยจุดที่มีดีกรีเข้า 0 ที่เรียงแล้ว" },
      { en: "While ready: pop(0), add it to order, lower each neighbour's in-degree, add any that hit 0, then sort ready. Return None if order is too short.", th: "ขณะที่ ready ไม่ว่าง: pop(0) ใส่ใน order ลดดีกรีเข้าของเพื่อนบ้าน เพิ่มตัวที่เหลือ 0 แล้วเรียง ready ใหม่ ถ้า order สั้นเกินไปให้คืน None" },
      answer(TOPO),
    ],
  },
];
