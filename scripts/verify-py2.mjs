// Differential test of Botopia's Python interpreter (src/lib/botopia/py2.ts) against real CPython.
// Every program below runs in py2 and in the "python" on this machine; the printed lines and the
// name of an uncaught exception must match exactly. Programs avoid Nano's robot commands and the
// documented differences (set order, dict views and iterators shown as lists). A few extra checks
// at the end cover Nano-only rules (whole-number levels, limits, friendly messages).
// Run: npm run -s verify:py2

import { execFileSync } from "node:child_process";
import { parsePy2, runPy2 } from "../src/lib/botopia/py2.ts";

const MAP = { heights: ["111"], objects: ["s.f"] };

/** [name, source] — run with university features on */
const T = [
  // ---- 1. tuples
  ["tuple literal", "t = (1, 2, 3)\nprint(t, len(t), t[0], t[-1], 2 in t)\nprint((5,), ())"],
  ["swap", "a, b = 1, 2\na, b = b, a\nprint(a, b)"],
  ["multi return", "def f():\n    return 3, 4\nx, y = f()\nprint(x + y, f())"],
  ["for pairs", "for a, b in [(1, 'x'), (2, 'y')]:\n    print(a, b)"],
  ["dict items", "d = {'a': 1, 'b': 2}\nfor k, v in d.items():\n    print(k, v)"],
  ["enumerate", "for i, x in enumerate(['p', 'q'], 1):\n    print(i, x)\nprint(list(enumerate('ab')))"],
  ["zip", "print(list(zip([1, 2, 3], 'ab')))\nfor a, b in zip([1, 2], [3, 4]):\n    print(a * b)"],
  ["tuple dict key", "grid = {}\ngrid[(1, 2)] = 'rock'\ngrid[3, 4] = 'gem'\nprint(grid[(1, 2)], grid[(3, 4)], (3, 4) in grid, grid)"],
  ["tuple compare", "print((1, 2) < (1, 3), (2,) > (1, 9), (1, 2) == (1, 2), sorted([(2, 'b'), (1, 'z'), (2, 'a')]))"],
  ["tuple concat slice", "t = (1, 2) + (3,)\nprint(t, t[::-1], t[1:], t * 2, t.index(3), t.count(1))"],
  ["star unpack", "first, *rest = [1, 2, 3, 4]\nprint(first, rest)\n*a, b = 'xyz'\nprint(a, b)"],
  ["nested unpack", "for i, (x, y) in enumerate([(1, 2), (3, 4)]):\n    print(i, x, y)"],
  ["unpack too many", "a, b = [1, 2, 3]"],
  ["unpack too few", "a, b, c = (1, 2)"],
  ["unpack int", "a, b = 5"],
  ["tuple immutable", "t = (1, 2)\nt[0] = 5"],
  ["tuple index missing", "print((1, 2).index(7))"],
  ["chained assign", "x = y = [1]\ny.append(2)\nprint(x, x is y)"],
  // ---- 2. methods and builtins
  ["dict methods", "d = {'a': 1}\nd.update({'b': 2}, c=3)\nprint(d.pop('a'), d.pop('zz', 0), d.setdefault('b', 9), d.setdefault('e', 5), d)"],
  ["dict get keys", "d = {'x': 1, 'y': 2}\nprint(d.get('x'), d.get('q'), d.get('q', 7), list(d.keys()), list(d.values()), sorted(d))"],
  ["dict popitem copy", "d = {1: 'a', 2: 'b'}\ne = d.copy()\nprint(d.popitem(), d, e)\ne.clear()\nprint(e, len(d))"],
  ["dict keyerror", "d = {'a': 1}\nprint(d['b'])"],
  ["dict pop missing", "{}.pop('x')"],
  ["dict from pairs", "print(dict([('a', 1), ('b', 2)]), dict(x=1), dict(zip('ab', [1, 2])))"],
  ["list methods", "xs = [3, 1]\nxs.extend([4, 1])\nys = xs.copy()\nxs.clear()\nprint(xs, ys, ys.count(1), ys.index(4))\nys.insert(1, 9)\nys.remove(1)\nprint(ys, ys.pop(), ys.pop(0), ys)"],
  ["list pop empty", "[].pop()"],
  ["list remove missing", "[1].remove(2)"],
  ["slices", "xs = list(range(10))\nprint(xs[::-1], xs[::2], xs[1:8:3], xs[-3:], xs[8:2:-2], xs[:100], xs[-100:2])\nprint('hello'[::-1], 'hello'[1::2])"],
  ["slice assign del", "xs = [0, 1, 2, 3, 4]\nxs[1:3] = ['a', 'b', 'c']\nprint(xs)\ndel xs[0]\ndel xs[::2]\nprint(xs)"],
  ["escapes", "print('a\\tb')\nprint(\"line1\\nline2\")\nprint('back\\\\slash', 'it\\'s', \"say \\\"hi\\\"\")\nprint(len('\\n'), repr('a\\nb'), repr(\"it's\"))"],
  ["str methods 1", "s = '  Hello World  '\nprint(s.strip(), s.lstrip() + '|', '|' + s.rstrip(), s.strip().lower(), s.upper())"],
  ["str methods 2", "print('abc'.endswith('c'), 'abc'.startswith(('x', 'a')), 'abc'.isalpha(), 'ab1'.isalpha(), 'ABC'.isupper(), 'aB'.islower(), 'abc1'.islower())"],
  ["str methods 3", "print('a,b,,c'.split(','), 'a b  c'.split(), 'x-y-z'.split('-', 1), '-'.join(['a', 'b']), 'banana'.replace('a', 'o', 2))"],
  ["str methods 4", "print('hello'.find('l'), 'hello'.rfind('l'), 'hello'.find('z'), 'hello'.count('l'), 'hi'.title(), 'hEY'.capitalize(), '42'.zfill(5), 'ab'.center(6, '*'))"],
  ["str index missing", "'abc'.index('z')"],
  ["str compare", "print('apple' < 'banana', 'Zoo' < 'apple', 'abc' <= 'abd', max(['pear', 'fig', 'plum']), min('hello'), sorted(['b', 'A', 'a', 'B']))"],
  ["str mult in", "print('ab' * 3, 'b' in 'abc', 'abc' + 'def', 'x' not in 'abc')"],
  ["str immutable", "s = 'abc'\ns[0] = 'z'"],
  ["builtins any all", "print(any([0, '', None]), any([0, 3]), all([]), all([1, 'a']), all(x > 0 for x in [1, 2, -1]))"],
  ["builtins round", "print(round(2.5), round(3.5), round(-2.5), round(0.125, 2), round(2.675, 2), round(1234, -2), round(1250, -2), round(7.0), round(5, 1))"],
  ["builtins misc", "print(list(reversed([1, 2, 3])), bool(0), bool([]), bool('x'), abs(-7), abs(-2.5), divmod(17, 5), divmod(-17, 5))"],
  ["pow", "print(pow(2, 10), pow(2, 100), pow(3, 4, 5), pow(7, -1, 13), pow(2, 0.5), pow(-2, 3), 2 ** -2)"],
  ["toy RSA", "p, q = 61, 53\nn = p * q\nphi = (p - 1) * (q - 1)\ne = 17\nd = pow(e, -1, phi)\nmsg = 65\nc = pow(msg, e, n)\nprint(n, d, c, pow(c, d, n))"],
  ["big ints", "print(2 ** 200, 10 ** 30 // 7, -(10 ** 20) % 7, 123456789 * 987654321 * 1000003)\nf = 1\nfor i in range(1, 31):\n    f *= i\nprint(f)"],
  ["isinstance", "print(isinstance(3, int), isinstance(True, int), isinstance(3.0, float), isinstance('a', str), isinstance([], list), isinstance({}, dict))\nprint(isinstance((1,), tuple), isinstance({1}, set), isinstance(True, bool), isinstance(3, (str, int)), isinstance(3, float))"],
  ["type names", "print(type(3), type('a'), type([]), type(2.0), type(None), type((1,)), type({1}), type({}))\nprint(type(3) == int, type(True) is bool)"],
  ["int str conv", "print(int('42'), int(' -7 '), int(3.9), int(-3.9), int('ff', 16), int('0b101', 0), str(12) + str(3.5), int(True))"],
  ["int bad", "int('4.5')"],
  ["chr ord", "print(ord('A'), chr(97), chr(ord('a') + 25), [ord(c) for c in 'hi'])"],
  ["sum", "print(sum([1, 2, 3]), sum([]), sum([0.1] * 10), sum([1, 2.5]), sum([[1], [2]], []), sum(range(101)))"],
  ["sum strings", "sum(['a', 'b'], '')"],
  ["min max", "print(max(3, 9, 2), min([4, 1, 8]), max('abc'), max([], default=0), min([(2, 'b'), (1, 'z')]))"],
  ["max empty", "max([])"],
  ["len errors", "len(5)"],
  ["map filter", "print(list(map(str, [1, 2])), list(map(lambda a, b: a + b, [1, 2], [10, 20])), list(filter(None, [0, 1, '', 'a'])), list(filter(lambda x: x % 2, range(6))))"],
  ["format builtin", "print(format(3.14159, '.2f'), format(42, '05d'), format(255, 'x'), format(255, '#b'), format('hi', '>5') + '|', format(1234567, ','))"],
  ["repr", "print(repr('hi'), repr([1, 'a']), repr(None), str([1.5, 'b']), repr((1, 'x')))"],
  // ---- 3. functions
  ["defaults", "def greet(name, greeting='Hello', mark='!'):\n    return greeting + ', ' + name + mark\nprint(greet('Ann'))\nprint(greet('Bo', 'Hi'))\nprint(greet('Cy', mark='?'))\nprint(greet(greeting='Yo', name='Di'))"],
  ["mutable default", "def add(x, xs=[]):\n    xs.append(x)\n    return xs\nprint(add(1), add(2))"],
  ["args kwargs", "def f(a, *args, **kw):\n    print(a, args, kw)\nf(1)\nf(1, 2, 3, x=4)\nf(*[5, 6], **{'y': 7})"],
  ["missing arg", "def f(a, b):\n    return a\nf(1)"],
  ["too many args", "def f(a):\n    return a\nf(1, 2)"],
  ["bad kwarg", "def f(a):\n    return a\nf(b=1)"],
  ["lambda", "sq = lambda x: x * x\nadd = lambda a, b=10: a + b\nprint(sq(5), add(1), add(1, 2), (lambda: 'hi')())"],
  ["first class", "def twice(f, x):\n    return f(f(x))\ndef inc(n):\n    return n + 1\nprint(twice(inc, 5), twice(lambda s: s + '!', 'hey'))\nops = [inc, abs, str]\nprint([op(-3) for op in ops])"],
  ["sorted key", "words = ['banana', 'Kiwi', 'apple', 'fig']\nprint(sorted(words, key=len), sorted(words, key=str.lower), sorted(words, key=len, reverse=True))\nprint(sorted([3, 1, 2], reverse=True))"],
  ["sort key", "people = [('Ann', 12), ('Bo', 9), ('Cy', 12)]\npeople.sort(key=lambda p: p[1])\nprint(people)\npeople.sort(key=lambda p: (-p[1], p[0]))\nprint(people)\nxs = [5, 2, 8]\nxs.sort(reverse=True)\nprint(xs)"],
  ["max min key", "words = ['aa', 'b', 'cccc', 'dd']\nprint(max(words, key=len), min(words, key=len), max({'a': 3, 'b': 7}.items(), key=lambda kv: kv[1]))"],
  ["closure", "def counter():\n    n = 0\n    def step():\n        nonlocal n\n        n += 1\n        return n\n    return step\nc = counter()\nc()\nc()\nprint(c())"],
  ["nested def", "def outer(x):\n    def inner(y):\n        return x * y\n    return inner(3)\nprint(outer(4))"],
  ["recursion", "def fib(n):\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\nprint([fib(i) for i in range(12)])"],
  ["memo dict", "memo = {}\ndef ways(n):\n    if n <= 1:\n        return 1\n    if n in memo:\n        return memo[n]\n    memo[n] = ways(n - 1) + ways(n - 2)\n    return memo[n]\nprint(ways(50))"],
  ["call none", "x = None\nx()"],
  // ---- 4. comprehensions and expressions
  ["list comp", "print([x * x for x in range(6) if x % 2 == 0], [c.upper() for c in 'abc'])"],
  ["nested comp", "print([(i, j) for i in range(3) for j in range(i)], [[i * j for j in range(3)] for i in range(3)])"],
  ["dict comp", "words = ['hi', 'hello', 'hey']\nprint({w: len(w) for w in words}, {k: v for k, v in zip('abc', range(3)) if v})"],
  ["set comp", "print(sorted({x % 3 for x in range(10)}), len({c for c in 'mississippi'}))"],
  ["genexp", "print(sum(x * x for x in range(4)), max(len(w) for w in ['a', 'abc']), list(x for x in 'ab'))"],
  ["comp scope", "x = 'outer'\nys = [x for x in range(3)]\nprint(x, ys)"],
  ["ternary", "for n in [-2, 0, 5]:\n    print('neg' if n < 0 else 'zero' if n == 0 else 'pos')"],
  ["chained cmp", "x = 5\nprint(1 < x < 10, 1 < x > 7, 0 <= x <= 5 < 6, 3 == 3 == 3.0, 1 < 2 > 3)"],
  ["is none", "def find(xs, t):\n    for x in xs:\n        if x == t:\n            return x\nr = find([1, 2], 3)\nprint(r is None, r is not None, find([1, 2], 2) is not None)"],
  ["global", "count = 0\ndef bump():\n    global count\n    count += 1\nbump()\nbump()\nprint(count)"],
  ["and or values", "print(0 or 'x', 3 and 4, None or [], '' and 'no', not [], not 0 == 1)"],
  ["bit ops", "print(6 & 3, 6 | 3, 6 ^ 3, 1 << 10, 1000 >> 3, ~5, -7 // 2, -7 % 3, 7 % -3)"],
  ["aug ops", "x = 10\nx -= 3\nx *= 2\nx //= 3\nx %= 3\nx **= 3\nx <<= 2\nx |= 1\nprint(x)\nxs = [1]\nys = xs\nxs += [2]\nprint(ys)"],
  ["while else", "n = 0\nwhile n < 3:\n    n += 1\nelse:\n    print('done', n)\nfor i in range(5):\n    if i == 2:\n        break\nelse:\n    print('never')\nprint(i)"],
  ["one line bodies", "def sgn(x):\n    if x < 0: return -1\n    elif x == 0: return 0\n    else: return 1\nprint(sgn(-5), sgn(0), sgn(9))\nfor i in range(2): print(i)"],
  ["multi line brackets", "xs = [\n    1,\n    2,\n]\nd = {\n    'a': 1,\n    'b': 2\n}\nprint(xs, d, max(\n    3,\n    4))"],
  ["fstrings", "x = 3.14159\nn = 42\nname = 'Nano'\nprint(f'{name} has {n} gears and {x:.2f} pi')\nprint(f'{n:>5}|{n:<5}|{n:^5}|{n:05}|{n:+}')\nprint(f'{1234567:,} {0.256:.1%} {255:x} {name!r} {n=}')\nprint(f'{{braces}} {x:10.3f}|{\"q\"}')"],
  ["str format", "print('{} + {} = {}'.format(1, 2, 3), '{0}{1}{0}'.format('a', 'b'), '{name}:{val:.1f}'.format(name='x', val=2.25))"],
  ["print sep end", "print(1, 2, 3, sep='-')\nprint('a', end='')\nprint('b', end='!\\n')\nprint('x', 'y', sep='')\nprint()"],
  ["range forms", "print(list(range(5)), list(range(2, 8, 3)), list(range(5, 0, -2)), range(3), len(range(0, 100, 7)), 21 in range(0, 100, 7), range(4)[-1])"],
  ["del", "x = 5\nd = {'a': 1, 'b': 2}\ndel d['a']\nxs = [1, 2, 3]\ndel xs[-1]\nprint(d, xs)\ndel x\nprint(x)"],
  ["name error", "print(undefined_thing)"],
  ["type error add", "print(1 + 'a')"],
  ["compare error", "print(1 < 'a')"],
  ["not iterable", "for x in 5:\n    pass"],
  ["in int", "print(1 in 5)"],
  // ---- 5. sets
  ["set basics", "s = {1, 2, 3}\ns.add(4)\ns.add(2)\ns.discard(9)\ns.remove(1)\nprint(sorted(s), len(s), 3 in s, 9 in s, set())"],
  ["set ops", "a = {1, 2, 3}\nb = {2, 3, 4}\nprint(sorted(a | b), sorted(a & b), sorted(a - b), sorted(a ^ b), a <= b, {2} < a, a == {3, 2, 1})"],
  ["set methods", "a = {1, 2}\nprint(sorted(a.union([5])), sorted(a.intersection({2, 9})), a.issubset({1, 2, 3}), a.isdisjoint({7}))\na.update([3, 4])\nprint(sorted(a))"],
  ["set from list", "seen = set()\nfor x in [3, 1, 3, 2, 1]:\n    if x not in seen:\n        seen.add(x)\n        print('new', x)\nprint(len(seen), sorted(set('banana')))"],
  ["set remove missing", "s = {1}\ns.remove(2)"],
  ["set unhashable", "s = {[1, 2]}"],
  ["set of tuples", "visited = {(0, 0)}\nvisited.add((0, 1))\nvisited.add((0, 0))\nprint(len(visited), (0, 1) in visited, sorted(visited))"],
  ["frozen order", "s = {1, 2, 3}\nfor x in s:\n    print(x)"],
  // ---- 6. floats
  ["float repr", "print(0.1 + 0.2, 1 / 3, 2.0, 10 / 2, 1e20, 1e16, 1.5e-5, 0.0001, 123456789.123, -0.0, 3.0 * 2)"],
  ["true division", "print(7 / 2, -7 / 2, 1 / 8, 2 / 3 * 3, 7 // 2.0, 7.5 % 2, -7.5 // 2, 2 ** 0.5)"],
  ["float conv", "print(float(3), float('2.5'), float('  -1e3 '), float('inf'), int(2.999), float(7) == 7, round(3.14159, 3))"],
  ["float round print", "print(round(2.675, 2), round(0.5), round(1.5), round(-0.5), round(1e10 + 0.5), round(0.1 + 0.2, 10))"],
  ["float mixed", "x = 3\ny = x / 2\nprint(y, type(y), y * 2 == x, int(y), x + 0.5, abs(-0.25), max(1, 2.5), min(1.0, 1))"],
  ["float zero div", "print(1.0 / 0)"],
  ["float bad conv", "float('abc')"],
  ["float format", "for v in [0.5, 2.0 / 3, 1234.5, 1e-7]:\n    print(f'{v:.3f} {v:e} {v:g} {v:8.2f}|', round(v, 4))"],
  ["sum floats", "print(sum([0.1, 0.2, 0.3]), sum([1e100, 1.0, -1e100]), 0.1 + 0.2 + 0.3)"],
  // ---- 7. classes
  ["class basics", "class Dog:\n    sound = 'woof'\n    def __init__(self, name):\n        self.name = name\n        self.tricks = []\n    def add(self, t):\n        self.tricks.append(t)\n        return self\nd = Dog('Rex')\nd.add('sit').add('roll')\nprint(d.name, d.tricks, d.sound, Dog.sound)"],
  ["inheritance", "class Animal:\n    def __init__(self, name):\n        self.name = name\n    def speak(self):\n        return '...'\n    def intro(self):\n        return self.name + ' says ' + self.speak()\nclass Cat(Animal):\n    def speak(self):\n        return 'meow'\nclass Kitten(Cat):\n    def __init__(self, name, age):\n        super().__init__(name)\n        self.age = age\n    def speak(self):\n        return super().speak() + '!'\nk = Kitten('Tiny', 1)\nprint(k.intro(), k.age, isinstance(k, Animal), isinstance(k, Cat), isinstance(Animal('x'), Cat))"],
  ["str repr dunder", "class P:\n    def __init__(self, x, y):\n        self.x, self.y = x, y\n    def __str__(self):\n        return f'({self.x}, {self.y})'\n    def __repr__(self):\n        return f'P({self.x}, {self.y})'\np = P(1, 2)\nprint(p, str(p), [p], f'{p}', repr(p))"],
  ["eq lt dunder", "class V:\n    def __init__(self, n):\n        self.n = n\n    def __eq__(self, o):\n        return self.n == o.n\n    def __lt__(self, o):\n        return self.n < o.n\n    def __repr__(self):\n        return 'V' + str(self.n)\nxs = [V(3), V(1), V(2)]\nprint(sorted(xs), V(1) == V(1), V(1) != V(2), V(5) in xs, max(xs), V(1) > V(0))"],
  ["operator dunder", "class Vec:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n    def __add__(self, o):\n        return Vec(self.x + o.x, self.y + o.y)\n    def __mul__(self, k):\n        return Vec(self.x * k, self.y * k)\n    def __len__(self):\n        return 2\n    def __repr__(self):\n        return f'Vec({self.x}, {self.y})'\nprint(Vec(1, 2) + Vec(3, 4), Vec(1, 2) * 3, len(Vec(0, 0)))"],
  ["class counter", "class Bank:\n    count = 0\n    def __init__(self, owner, money=0):\n        self.owner = owner\n        self.money = money\n        Bank.count += 1\n    def deposit(self, n):\n        if n <= 0:\n            raise ValueError('deposit must be positive')\n        self.money += n\na = Bank('Ann')\nb = Bank('Bo', 5)\na.deposit(10)\nprint(Bank.count, a.money, b.money)\ntry:\n    b.deposit(-1)\nexcept ValueError as e:\n    print('error:', e)"],
  ["stack class", "class Stack:\n    def __init__(self):\n        self.items = []\n    def push(self, x):\n        self.items.append(x)\n    def pop(self):\n        return self.items.pop()\n    def empty(self):\n        return len(self.items) == 0\ns = Stack()\nfor c in 'abc':\n    s.push(c)\nout = ''\nwhile not s.empty():\n    out += s.pop()\nprint(out)"],
  ["linked list", "class Node:\n    def __init__(self, val, nxt=None):\n        self.val = val\n        self.next = nxt\nhead = None\nfor v in [3, 2, 1]:\n    head = Node(v, head)\nn = head\nwhile n is not None:\n    print(n.val)\n    n = n.next"],
  ["attr error", "class A:\n    pass\nA().missing"],
  ["class no init args", "class A:\n    pass\nA(1)"],
  ["getattr hasattr", "class A:\n    def __init__(self):\n        self.x = 1\na = A()\nsetattr(a, 'y', 2)\nprint(getattr(a, 'x'), getattr(a, 'z', 0), hasattr(a, 'y'), hasattr(a, 'q'), a.y)"],
  ["class tree", "class Tree:\n    def __init__(self, v):\n        self.v = v\n        self.kids = []\n    def total(self):\n        return self.v + sum(k.total() for k in self.kids)\nt = Tree(1)\nt.kids = [Tree(2), Tree(3)]\nt.kids[0].kids.append(Tree(4))\nprint(t.total())"],
  ["multiple inheritance", "class A:\n    def hi(self):\n        return 'A'\nclass B(A):\n    def hi(self):\n        return 'B' + super().hi()\nclass C(A):\n    def hi(self):\n        return 'C' + super().hi()\nclass D(B, C):\n    def hi(self):\n        return 'D' + super().hi()\nprint(D().hi())"],
  // ---- 8. errors
  ["try except", "try:\n    x = 1 // 0\nexcept ZeroDivisionError:\n    print('caught')\nprint('after')"],
  ["except as", "try:\n    int('abc')\nexcept ValueError as e:\n    print('bad:', e)"],
  ["except tuple", "for v in ['5', 'x', None]:\n    try:\n        print(int(v))\n    except (ValueError, TypeError) as e:\n        print(type(e).__name__)"],
  ["bare except else finally", "def f(x):\n    try:\n        r = 10 // x\n    except:\n        print('oops')\n        return -1\n    else:\n        print('ok')\n        return r\n    finally:\n        print('finally')\nprint(f(2))\nprint(f(0))"],
  ["raise custom", "def check(age):\n    if age < 0:\n        raise ValueError('age must be >= 0')\n    return age\ntry:\n    check(-3)\nexcept ValueError as e:\n    print(e, e.args, repr(e))"],
  ["error hierarchy", "try:\n    [1, 2][5]\nexcept LookupError as e:\n    print('lookup', e)\ntry:\n    {}['k']\nexcept Exception as e:\n    print(type(e).__name__, e)"],
  ["runtime errors catchable", "tests = [lambda: [][0], lambda: {}['x'], lambda: 1 // 0, lambda: int('q'), lambda: 'a' + 1, lambda: nope, lambda: [].pop(), lambda: (1).foo]\nfor t in tests:\n    try:\n        t()\n    except Exception as e:\n        print(type(e).__name__)"],
  ["assert", "def avg(xs):\n    assert len(xs) > 0, 'empty list'\n    return sum(xs) // len(xs)\nprint(avg([2, 4]))\ntry:\n    avg([])\nexcept AssertionError as e:\n    print('assert:', e)"],
  ["assert uncaught", "assert 1 > 2"],
  ["raise uncaught", "raise KeyError('nope')"],
  ["reraise", "try:\n    try:\n        1 // 0\n    except ZeroDivisionError:\n        print('inner')\n        raise\nexcept ZeroDivisionError:\n    print('outer')"],
  ["custom exception class", "class NoGears(Exception):\n    pass\ndef take(n):\n    if n > 3:\n        raise NoGears('only 3 gears')\ntry:\n    take(5)\nexcept NoGears as e:\n    print('caught', e, isinstance(e, Exception))"],
  ["finally on break", "for i in range(3):\n    try:\n        if i == 1:\n            break\n    finally:\n        print('cleanup', i)"],
  ["recursion error", "def f(n):\n    return f(n + 1)\ntry:\n    f(0)\nexcept RecursionError:\n    print('too deep')"],
  ["raise class", "try:\n    raise IndexError\nexcept IndexError as e:\n    print('got', repr(e), str(e) == '')"],
  ["uncaught index", "xs = [1, 2]\nprint('before')\nprint(xs[2])"],
  ["uncaught zero", "print(5 % 0)"],
  // ---- 9. modules
  ["math", "import math\nprint(math.sqrt(16), math.floor(2.7), math.ceil(2.1), math.pi, math.gcd(12, 18), math.log2(8), math.inf > 10 ** 100, math.floor(-2.5))"],
  ["math more", "import math\nprint(math.isqrt(99), math.factorial(10), math.lcm(4, 6), math.hypot(3, 4), math.log(math.e), math.log10(1000), math.fabs(-3), math.trunc(-2.7), round(math.sin(math.pi / 2), 6))"],
  ["from math", "from math import sqrt, pi as PI\nprint(sqrt(2), PI)"],
  ["math domain", "import math\nmath.sqrt(-1)"],
  ["deque", "from collections import deque\nq = deque([1, 2])\nq.append(3)\nq.appendleft(0)\nprint(q, len(q), 2 in q, q.popleft(), q.pop(), list(q))\nfor x in q:\n    print(x)"],
  ["deque bfs", "from collections import deque\ngraph = {'a': ['b', 'c'], 'b': ['d'], 'c': ['d'], 'd': []}\nseen = {'a'}\nq = deque(['a'])\norder = []\nwhile q:\n    n = q.popleft()\n    order.append(n)\n    for m in graph[n]:\n        if m not in seen:\n            seen.add(m)\n            q.append(m)\nprint(order)"],
  ["deque maxlen", "from collections import deque\nq = deque(maxlen=3)\nfor i in range(5):\n    q.append(i)\nprint(q, list(q))\nq.rotate(1)\nprint(q)"],
  ["deque empty", "from collections import deque\ndeque().popleft()"],
  ["heapq", "import heapq\nh = []\nfor x in [5, 1, 8, 3, 2]:\n    heapq.heappush(h, x)\nprint(h)\nprint([heapq.heappop(h) for _ in range(5)])\nxs = [9, 4, 7, 1]\nheapq.heapify(xs)\nprint(xs)"],
  ["heapq dijkstra", "import heapq\ngraph = {'A': [('B', 4), ('C', 1)], 'B': [('D', 1)], 'C': [('B', 2), ('D', 5)], 'D': []}\ndist = {'A': 0}\nheap = [(0, 'A')]\nwhile heap:\n    d, u = heapq.heappop(heap)\n    if d > dist[u]:\n        continue\n    for v, w in graph[u]:\n        if v not in dist or d + w < dist[v]:\n            dist[v] = d + w\n            heapq.heappush(heap, (d + w, v))\nprint(sorted(dist.items()))"],
  ["import as", "import heapq as hq\nimport math, heapq\nh = [3, 1]\nhq.heapify(h)\nprint(h, math.ceil(0.5))"],
  ["heappop empty", "import heapq\nheapq.heappop([])"],
  // ---- algorithms that mix everything
  ["word count", "text = 'the cat and the hat and the bat'\ncounts = {}\nfor w in text.split():\n    counts[w] = counts.get(w, 0) + 1\ntop = sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))\nfor w, c in top[:3]:\n    print(f'{w:>5}: {c}')"],
  ["matrix", "m = [[1, 2], [3, 4]]\nt = [list(r) for r in zip(*m)]\nprint(t, [sum(r) for r in m], [[a * b for a, b in zip(r, r)] for r in m])"],
  ["binary search", "def bsearch(xs, t):\n    lo, hi = 0, len(xs) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if xs[mid] == t:\n            return mid\n        elif xs[mid] < t:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1\nxs = list(range(0, 100, 3))\nprint(bsearch(xs, 42), bsearch(xs, 43))"],
  ["merge sort", "def msort(xs):\n    if len(xs) <= 1:\n        return xs\n    mid = len(xs) // 2\n    a, b = msort(xs[:mid]), msort(xs[mid:])\n    out = []\n    i = j = 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            out.append(a[i])\n            i += 1\n        else:\n            out.append(b[j])\n            j += 1\n    return out + a[i:] + b[j:]\nprint(msort([5, 2, 9, 1, 5, 6, 0]))"],
  ["sieve", "n = 50\nis_p = [True] * (n + 1)\nis_p[0] = is_p[1] = False\nfor i in range(2, int(n ** 0.5) + 1):\n    if is_p[i]:\n        for j in range(i * i, n + 1, i):\n            is_p[j] = False\nprint([i for i, p in enumerate(is_p) if p])"],
  ["gcd euclid", "def gcd(a, b):\n    while b:\n        a, b = b, a % b\n    return a\nprint(gcd(1071, 462), gcd(17, 5))"],
  ["stats floats", "xs = [2, 4, 4, 4, 5, 5, 7, 9]\nmean = sum(xs) / len(xs)\nvar = sum((x - mean) ** 2 for x in xs) / len(xs)\nprint(mean, var, var ** 0.5, round(sum(xs) / 3, 3))"],
  ["caesar", "def shift(s, k):\n    out = ''\n    for ch in s:\n        if ch.isalpha():\n            base = ord('a') if ch.islower() else ord('A')\n            out += chr((ord(ch) - base + k) % 26 + base)\n        else:\n            out += ch\n    return out\nprint(shift('Hello, World!', 3), shift(shift('abc', 5), -5))"],
  ["permutations", "def perms(xs):\n    if not xs:\n        return [[]]\n    return [[x] + p for i, x in enumerate(xs) for p in perms(xs[:i] + xs[i + 1:])]\nprint(perms([1, 2, 3]))"],
  ["dp grid", "rows, cols = 3, 4\ndp = [[1] * cols for _ in range(rows)]\nfor r in range(1, rows):\n    for c in range(1, cols):\n        dp[r][c] = dp[r - 1][c] + dp[r][c - 1]\nprint(dp[-1][-1], dp)"],
  ["none prints", "def nothing():\n    pass\nprint(nothing(), [None, True, False], {'k': None})"],
  ["negative index", "xs = [10, 20, 30]\nprint(xs[-1], xs[-3], 'abc'[-2])\nxs[-1] = 99\nprint(xs)"],
  ["nested data", "data = {'nano': {'gears': [1, 2], 'pos': (0, 0)}}\ndata['nano']['gears'].append(3)\nprint(data, data['nano']['pos'][1])"],
  ["equality deep", "print([1, [2, 3]] == [1, [2, 3]], {'a': [1]} == {'a': [1]}, (1, 2) == [1, 2], 1 == 1.0 == True, {1: 'a'} == {1.0: 'a'})"],
  // ---- edge cases
  ["slice step zero", "print([1, 2][::0])"],
  ["repr quotes", "print(repr('a\"b'), repr(\"it's\"), repr('both \\' and \"'), repr('tab\\there'), '\\x41\\u00e9')"],
  ["numeric keys merge", "d = {1: 'a', 1.0: 'b', True: 'c'}\nprint(d, len(d), {0, 0.0, False})"],
  ["bool arithmetic", "print(True + True, sum([True, False, True]), True * 3, -True, 5 * False)"],
  ["exception args", "e = ValueError('bad', 2)\nprint(e, e.args, repr(e))\nprint(str(KeyError('k')), repr(Exception()))"],
  ["late binding closures", "fs = [lambda: i for i in range(3)]\ngs = [lambda x, i=i: x + i for i in range(3)]\nprint([f() for f in fs], [g(10) for g in gs])"],
  ["float floor mod", "print(7.0 // 2, -7.0 // 2, 7 % 2.5, -0.5 // 1, -7 % 2.0, divmod(7.5, 2), 5.0 % -3)"],
  ["big int division", "print((-10 ** 20) // 3, (10 ** 20) % -7, 3 ** 100, -(2 ** 64) // 1000, (2 ** 70) // (2 ** 35))"],
  ["fstring nested spec", "x = 3.14159\nw, p = 10, 3\nprint(f'[{x:{w}.{p}f}]', f'{\"hi\":*^{w}}', '{!r:>6}'.format('a'))"],
  ["float lists", "print([0.1, 1e-7, 1e22, 100.0, 2.5e-3, 1/7], round(1234.5678, -2), round(-1.5), float('1e500'))"],
  ["int parse", "print(int('  12  '), int('+5'), int('1_000'), int('-0'), 'ab' * 0, [0] * 0, int('z', 36))"],
  ["deque eq", "from collections import deque\nprint(deque([1, 2]) == deque([1, 2]), deque('ab'), len(deque(range(4))))"],
  ["sorted stable", "xs = [('b', 1), ('a', 1), ('c', 0)]\nprint(sorted(xs, key=lambda t: t[1]), sorted(xs, key=lambda t: t[1], reverse=True))"],
  ["class str default", "class Gear:\n    pass\ng = Gear()\nprint(type(g).__name__, Gear.__name__, isinstance(g, Gear), type(g) == Gear)"],
  ["class attr via self", "class C:\n    n = 0\n    def bump(self):\n        self.n += 1\na = C()\na.bump()\na.bump()\nprint(a.n, C.n)"],
  ["str method on class", "print(list(map(str.upper, ['a', 'b'])), sorted(['b', 'C', 'a'], key=str.lower))"],
  ["while break else", "n = 0\nwhile True:\n    n += 1\n    if n > 4:\n        break\nelse:\n    print('never')\nprint(n)"],
  ["empty containers falsy", "for v in [[], {}, set(), (), '', 0, 0.0, None, [0]]:\n    print(bool(v), end=' ')\nprint()"],
  ["isinstance classes tuple", "class A:\n    pass\nclass B(A):\n    pass\nprint(isinstance(B(), (int, A)), isinstance(A(), B), isinstance(3, (A, str)))"],
  ["finally runs on return", "def f():\n    try:\n        return 'try'\n    finally:\n        print('finally first')\nprint(f())"],
  ["except order", "try:\n    raise KeyError('x')\nexcept IndexError:\n    print('index')\nexcept LookupError:\n    print('lookup')\nexcept Exception:\n    print('exception')"],
  // ---- review fixes
  ["no negative zero", "print(float(0 * -1), 0 * -1 / 5, float(0 // -5), float(-0), f'{6 % -3:.2f}', format(0 * -1, '.1f'))"],
  ["huge int true division", "print(10 ** 400 / 10 ** 399, (10 ** 20 + 1) / 3, -(10 ** 25) / 4, 2 ** 80 / 2 ** 79, 0 / -5)"],
  ["huge int to float", "print(float(10 ** 400))"],
  ["huge int plus float", "print(10 ** 400 + 1.5)"],
  ["isqrt huge", "import math\nprint(math.isqrt(10 ** 60 + 12345), math.isqrt(99), math.isqrt(10 ** 4000) == 10 ** 2000)"],
  ["except name cleared", "try:\n    1 // 0\nexcept ZeroDivisionError as e:\n    print('caught')\nprint(e)"],
  ["docstrings", "def f():\n    \"\"\"Return one.\n\n    # not a comment\n    \"\"\"\n    return 1\nclass A:\n    '''A class.'''\n    x = 2\nprint(f(), A.x)"],
  ["triple quoted text", "t = '''a\n  b # kept\n\nc'''\nprint(t)\nprint(repr(t), len(t), \"\"\"it's \"so\" \"\"\")"],
  ["format c range", "print(format(65, 'c'), f'{97:c}')\nformat(-1, 'c')"],
  ["iterators skip list cap", "t = 0\nfor i in reversed(range(300)):\n    t += i\nprint(t, sum(x * x for x in range(1000)), len(list(enumerate(range(150)))))"],
];

/** the same programs under World 2 rules (whole numbers only) must still match CPython */
const LEGACY = [
  ["legacy loop", "total = 0\nfor i in range(1, 11):\n    if i % 2 == 0:\n        total += i\nprint(total)"],
  ["legacy dict", "counts = {}\nfor ch in 'hello':\n    if ch in counts:\n        counts[ch] += 1\n    else:\n        counts[ch] = 1\nprint(counts)"],
  ["legacy def", "def walk(n):\n    out = []\n    for i in range(n):\n        out.append(i * i)\n    return out\nprint(walk(5), len(walk(3)))"],
  ["legacy strings", "word = 'Botopia'\nprint(word.upper(), word[0], word[1:4], len(word), word.find('o'), word.count('o'))"],
  ["legacy recursion", "def fact(n):\n    if n == 0:\n        return 1\n    return n * fact(n - 1)\nprint(fact(10))"],
  ["legacy while", "n = 27\nsteps = 0\nwhile n != 1:\n    if n % 2 == 0:\n        n = n // 2\n    else:\n        n = 3 * n + 1\n    steps += 1\nprint(steps)"],
  ["legacy sorted", "xs = [5, 3, 8, 1]\nprint(sorted(xs), max(xs), min(xs), sum(xs), xs.index(8))"],
  ["legacy error", "xs = [1, 2, 3]\nprint(xs[5])"],
];

// ---------------------------------------------------------------- CPython side

const DRIVER = String.raw`
import sys, io, json, traceback
progs = json.loads(sys.stdin.read())
res = []
sys.setrecursionlimit(1000)
for src in progs:
    buf = io.StringIO()
    old = sys.stdout
    sys.stdout = buf
    err = None
    try:
        exec(compile(src, "<prog>", "exec"), {"__name__": "__main__"})
    except BaseException as e:
        err = type(e).__name__
    finally:
        sys.stdout = old
    res.append({"out": buf.getvalue(), "err": err})
sys.stdout.write(json.dumps(res))
`;

function cpython(sources) {
  try {
    const out = execFileSync("python", ["-c", DRIVER], { input: JSON.stringify(sources), encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    return JSON.parse(out);
  } catch (e) {
    console.error("Could not run CPython (is `python` on the PATH?):", e.message);
    process.exit(1);
  }
}

// ---------------------------------------------------------------- py2 side

function py2(src, uni) {
  let prog;
  try {
    prog = parsePy2(src, { uni });
  } catch (e) {
    return { out: [], err: `SyntaxError (${e.message})` };
  }
  const r = runPy2(MAP, prog);
  let err = null;
  if (r.error) err = r.error.exc ? r.error.exc.cls.name : `uncatchable (${r.error.message})`;
  // the map isn't the point here: only a safety stop (too many steps) counts
  else if (r.reason && !["noflag", "output", "gears"].includes(r.reason)) err = `halt ${r.reason}: ${r.message}`;
  return { out: r.output, err, message: r.message };
}

const lines = (s) => (s.endsWith("\n") ? s.slice(0, -1) : s).split("\n").filter((x, i, a) => !(a.length === 1 && x === ""));

let bad = 0;
const all = [...T.map((t) => [...t, true]), ...LEGACY.map((t) => [...t, false])];
const names = new Set();
for (const [name] of all) {
  if (names.has(name)) throw new Error(`duplicate test name ${name}`);
  names.add(name);
}
const want = cpython(all.map(([, src]) => src));
all.forEach(([name, src, uni], i) => {
  const got = py2(src, uni);
  const exp = { out: lines(want[i].out), err: want[i].err };
  if (JSON.stringify(got.out) !== JSON.stringify(exp.out) || got.err !== exp.err) {
    bad++;
    console.log(`MISMATCH ${name}${uni ? "" : " (World 2 rules)"}\n  src: ${JSON.stringify(src)}`);
    console.log(`  python: ${JSON.stringify(exp.out)} ${exp.err ?? ""}`);
    console.log(`  py2:    ${JSON.stringify(got.out)} ${got.err ?? ""}`);
  }
});

// ---------------------------------------------------------------- Nano-only rules

/** [name, check] — check returns true when the rule holds */
const parseErr = (src, uni = false) => {
  try {
    parsePy2(src, { uni });
    return "";
  } catch (e) {
    return e.message;
  }
};
const run = (src, opts = {}) => runPy2(MAP, parsePy2(src, { uni: opts.uni ?? true }), { limits: opts.limits });
const RULES = [
  ["World 2 rejects / with the // hint", () => parseErr("x = 7 / 2").includes("divide with //")],
  ["World 2 rejects /=", () => parseErr("x = 8\nx /= 2").includes("divide with //")],
  ["World 2 rejects decimals", () => parseErr("x = 3.5").includes("whole numbers")],
  ["World 2 rejects import", () => parseErr("import math").includes("import")],
  ["World 2 rejects float()", () => run("print(float(2))", { uni: false }).message.includes("whole numbers")],
  ["World 2 range cap", () => run("for i in range(500):\n    pass", { uni: false }).message.includes("too big")],
  ["uni lifts the range cap", () => run("t = 0\nfor i in range(500):\n    t += i\nprint(t)").output[0] === "124750"],
  ["unknown module", () => parseErr("import os", true).includes("math, collections, heapq")],
  ["unknown module name", () => parseErr("from math import sqroot", true).includes("Did you mean sqrt?")],
  ["unknown method hint", () => parseErr("xs = []\nxs.apend(1)").includes("Did you mean .append( )?")],
  ["sets keep insertion order", () => run("print({3, 1, 2})").output[0] === "{3, 1, 2}"],
  ["friendly index message", () => run("xs = [1]\nprint(xs[3])").message.includes("position 3 doesn't exist")],
  ["friendly raise message", () => run("raise ValueError('bad gear')").message === "Python error on Line 1: ValueError: bad gear"],
  ["list size limit default", () => run("xs = list(range(300))").message.includes("more than 200 items")],
  ["list size limit raised", () => run("xs = list(range(300))\nprint(len(xs))", { limits: { size: 1000 } }).output[0] === "300"],
  ["depth limit default", () => run("def f(n):\n    return 0 if n == 0 else f(n - 1)\nprint(f(100))").message.includes("more than 60 deep")],
  ["depth limit raised", () => run("def f(n):\n    return 0 if n == 0 else f(n - 1)\nprint(f(100))", { limits: { depth: 200 } }).output[0] === "0"],
  ["tick limit", () => run("while True:\n    pass").reason === "loop"],
  ["tick limit raised", () => run("n = 0\nwhile n < 15000:\n    n += 1\nprint(n)", { limits: { ticks: 100000 } }).output[0] === "15000"],
  ["print line limit", () => run("for i in range(60):\n    print(i)").message.includes("more than 50 lines")],
  ["print line limit raised", () => run("for i in range(60):\n    print(i)", { limits: { lines: 100 } }).output.length === 60],
  ["limits are not catchable", () => run("try:\n    xs = list(range(999))\nexcept Exception:\n    print('caught')").output.length === 0],
  ["def may not reuse a built-in", () => parseErr("def len(x):\n    return 0").includes("already a Python or Nano name")],
  ["no far-fetched hint", () => !run("walk(3)", { uni: false }).message.includes("Did you mean")],
  ["close hint kept", () => run("prnt(3)", { uni: false }).message.includes("Did you mean print()?")],
  ["huge width is too long", () => run("print(len(format(1, '99999999')))").message.includes("far too long")],
  ["huge precision", () => run("print(f'{1.5:.120f}')").message.includes("at most 100 digits")],
  ["CPython's 4300-digit limit", () => run("try:\n    s = str(7 ** 6000)\nexcept ValueError:\n    print('limit')").output[0] === "limit"],
  ["huge pow( ) stops at once", () => run("print(pow(3, 10 ** 3000, 10 ** 3000 + 7))").message.includes("far too long")],
  ["loop of huge maths stops", () => run("x = 7 ** 11000\nfor i in range(15000):\n    q = x // 3 ** 6000").reason === "loop"],
  ["loop of long sums stops", () => run("for i in range(1000):\n    t = sum(range(100000))").reason === "loop"],
  ["[] * huge is quick", () => run("print([] * 10 ** 12, len('' * 10 ** 12))").output[0] === "[] 0"],
];
let ruleBad = 0;
for (const [name, check] of RULES) {
  let ok = false;
  try {
    ok = check();
  } catch (e) {
    console.log(`  (${name} threw ${e.message})`);
  }
  if (!ok) {
    ruleBad++;
    console.log(`RULE FAILED ${name}`);
  }
}

console.log(`py2 vs CPython: ${all.length - bad}/${all.length} programs match; Nano rules: ${RULES.length - ruleBad}/${RULES.length} hold.`);
process.exit(bad || ruleBad ? 1 : 0);
