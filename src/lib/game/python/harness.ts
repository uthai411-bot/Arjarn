// The Python side of code levels, shared by the browser worker (public/py-worker.mjs)
// and the level verifier (scripts/verify-code-levels.mjs) so both judge code the same way.
// It reads PAYLOAD_JSON (a HarnessPayload) and evaluates to a JSON string (a HarnessResult).
// Everything lives inside one function so nothing leaks between runs in the same worker.
//
// exec/eval here are intentional: running the learner's Python is the whole point. In the
// browser it runs in Pyodide inside a Web Worker (no DOM, killed on timeout), on the
// learner's own device; in the verifier it only runs our own reference/wrong samples.

import type { CodeTest } from "../codeLevels";

export interface HarnessPayload {
  mode: "python" | "sql" | "html";
  code: string;
  setup?: string;
  tests: CodeTest[];
  mustUse: string[];
  mustNotUse: string[];
  /** Just run the code (with this stdin) and report output; no tests. */
  runOnly?: { stdin?: string };
  /** Verifier only: stop code after this many executed lines (catches infinite loops). */
  stepLimit?: number;
}

export interface TestOutcome {
  pass: boolean;
  expected?: string;
  got?: string;
  error?: string;
}

export interface HarnessResult {
  syntaxError?: { line: number; msg: string };
  /** Non-blank, non-comment lines. */
  lines: number;
  /** Requirement keys (from mustUse) the code is missing, and forbidden ones it uses. */
  missing: string[];
  forbidden: string[];
  /** runOnly: what the program printed, any crash, and SQL result table. */
  stdout?: string;
  error?: { line: number | null; type: string; msg: string };
  table?: { columns: string[]; rows: (string | number | null)[][] };
  tests: TestOutcome[];
}

export const PY_HARNESS = String.raw`
def _ajarn_main():
    import json, ast, io, sys, os, tempfile, contextlib, traceback, sqlite3
    from html.parser import HTMLParser

    P = json.loads(PAYLOAD_JSON)
    mode = P["mode"]
    code = P["code"]
    setup = P.get("setup") or ""
    step_limit = P.get("stepLimit") or 0
    res = {"lines": 0, "missing": [], "forbidden": [], "tests": []}

    def count_lines(src, comment):
        return sum(1 for l in src.splitlines() if l.strip() and not l.strip().startswith(comment))

    # ---------- analysis (Python only) ----------
    def analyze(tree):
        used = set()
        for node in ast.walk(tree):
            used.add(type(node).__name__)
            if isinstance(node, ast.Call):
                f = node.func
                if isinstance(f, ast.Name):
                    used.add("call:" + f.id)
                elif isinstance(f, ast.Attribute):
                    used.add("method:" + f.attr)
            if isinstance(node, (ast.Import, ast.ImportFrom)):
                names = [a.name for a in node.names] if isinstance(node, ast.Import) else [node.module or ""]
                for n in names:
                    used.add("import:" + n.split(".")[0])
            if isinstance(node, ast.FunctionDef):
                for sub in ast.walk(node):
                    if isinstance(sub, ast.Call) and isinstance(sub.func, ast.Name) and sub.func.id == node.name:
                        used.add("Recursion")
            if isinstance(node, ast.Constant) and isinstance(node.value, str):
                used.add("Str")
        return used

    def err_info(e):
        line = None
        tb = traceback.extract_tb(e.__traceback__)
        for fr in tb:
            if fr.filename == "<your code>":
                line = fr.lineno
        if isinstance(e, SyntaxError) and e.filename == "<your code>":
            line = e.lineno
        return {"line": line, "type": type(e).__name__, "msg": str(e)}

    def fmt(v):
        return repr(v)

    # ---------- runners ----------
    def fresh_dir():
        d = tempfile.mkdtemp()
        os.chdir(d)

    def run_python(stdin_text, pre=""):
        fresh_dir()
        feed = iter(stdin_text.split("\n")) if stdin_text else iter([])
        def fake_input(prompt=""):
            try:
                return next(feed)
            except StopIteration:
                raise EOFError("the program asked for more input than this test gives")
        ns = {"__name__": "__main__", "input": fake_input}
        buf = io.StringIO()
        error = None
        with contextlib.redirect_stdout(io.StringIO()):
            if setup:
                exec(compile(setup, "<setup>", "exec"), ns)
            if pre:
                exec(compile(pre, "<test setup>", "exec"), ns)
        with contextlib.redirect_stdout(buf):
            try:
                if step_limit:
                    steps = [0]
                    def tracer(frame, event, arg):
                        if event == "line":
                            steps[0] += 1
                            if steps[0] > step_limit:
                                raise TimeoutError("ran too long (step limit)")
                        return tracer
                    sys.settrace(tracer)
                exec(compile(code, "<your code>", "exec"), ns)
            except BaseException as e:
                error = err_info(e)
            finally:
                sys.settrace(None)
        return ns, buf.getvalue(), error

    def norm_out(s):
        lines = [l.rstrip() for l in s.replace("\r\n", "\n").split("\n")]
        while lines and not lines[-1]:
            lines.pop()
        return "\n".join(lines)

    def norm_cell(v):
        if isinstance(v, float):
            v = round(v, 6)
            if v == int(v):
                v = int(v)
        return v

    def run_sql(query, pre=""):
        conn = sqlite3.connect(":memory:")
        if setup:
            conn.executescript(setup)
        if pre:
            conn.executescript(pre)
        q = query.strip()
        while q.endswith(";"):
            q = q[:-1].strip()
        if not q:
            raise ValueError("write a SQL query first")
        if ";" in q:
            raise ValueError("write just one SQL query")
        cur = conn.execute(q)
        cols = [d[0] for d in (cur.description or [])]
        rows = [[norm_cell(v) for v in r] for r in cur.fetchall()]
        return cols, rows

    class Tree(HTMLParser):
        VOID = {"br", "img", "hr", "input", "meta", "link"}
        def __init__(self):
            super().__init__()
            self.els = []
            self.stack = []
        def handle_starttag(self, tag, attrs):
            el = {"tag": tag, "attrs": dict(attrs), "text": "", "parents": [p["tag"] for p in self.stack]}
            self.els.append(el)
            if tag not in self.VOID:
                self.stack.append(el)
        def handle_endtag(self, tag):
            for i in range(len(self.stack) - 1, -1, -1):
                if self.stack[i]["tag"] == tag:
                    del self.stack[i:]
                    break
        def handle_data(self, data):
            for el in self.stack:
                el["text"] += data

    def html_matches(els, chk):
        out = []
        for el in els:
            if el["tag"] != chk["tag"]:
                continue
            if chk.get("inside") and chk["inside"] not in el["parents"]:
                continue
            if chk.get("text") and chk["text"].lower() not in " ".join(el["text"].split()).lower():
                continue
            ok = True
            for k, v in (chk.get("attr") or {}).items():
                if k not in el["attrs"]:
                    ok = False
                elif v == "+" and not (el["attrs"][k] or "").strip():
                    ok = False
                elif v not in ("*", "+") and (el["attrs"][k] or "").strip() != v:
                    ok = False
            if ok:
                out.append(el)
        return out

    # ---------- syntax + requirement checks ----------
    if mode == "python":
        res["lines"] = count_lines(code, "#")
        try:
            tree = ast.parse(code, "<your code>")
        except SyntaxError as e:
            res["syntaxError"] = {"line": e.lineno or 0, "msg": e.msg}
            return res
        used = analyze(tree)
        res["missing"] = [k for k in P["mustUse"] if k not in used]
        res["forbidden"] = [k for k in P["mustNotUse"] if k in used]
    else:
        res["lines"] = count_lines(code, "--" if mode == "sql" else "<!--")

    # ---------- run only ----------
    if P.get("runOnly") is not None:
        stdin_text = P["runOnly"].get("stdin") or ""
        if mode == "python":
            ns, out, error = run_python(stdin_text)
            res["stdout"] = out
            if error:
                res["error"] = error
        elif mode == "sql":
            try:
                cols, rows = run_sql(code)
                res["table"] = {"columns": cols, "rows": rows}
            except Exception as e:
                res["error"] = {"line": None, "type": type(e).__name__, "msg": str(e)}
        return res

    # ---------- tests ----------
    html_els = None
    if mode == "html":
        t = Tree()
        t.feed(code)
        html_els = t.els

    for test in P["tests"]:
        kind = test["kind"]
        o = {"pass": False}
        try:
            if kind == "rows":
                cols, rows = run_sql(code, test.get("pre") or "")
                exp = [[norm_cell(v) for v in r] for r in test["expect"]]
                got = rows
                if not test.get("ordered"):
                    exp = sorted(exp, key=repr)
                    got = sorted(got, key=repr)
                o["pass"] = got == exp
                o["expected"] = "\n".join(" | ".join(str(c) for c in r) for r in test["expect"])
                o["got"] = "\n".join(" | ".join(str(c) for c in r) for r in rows)
            elif kind == "html":
                chk = test["check"]
                found = html_matches(html_els, chk)
                if "count" in chk:
                    o["pass"] = len(found) == chk["count"]
                else:
                    o["pass"] = len(found) >= chk.get("minCount", 1)
                o["got"] = str(len(found))
            else:
                ns, out, error = run_python(test.get("stdin") or "", test.get("pre") or "")
                if error:
                    o["error"] = "line %s: %s: %s" % (error["line"], error["type"], error["msg"]) if error["line"] else "%s: %s" % (error["type"], error["msg"])
                    o["got"] = norm_out(out)
                elif kind == "io":
                    o["expected"] = norm_out(test["stdout"])
                    o["got"] = norm_out(out)
                    o["pass"] = o["got"] == o["expected"]
                elif kind == "call":
                    with contextlib.redirect_stdout(io.StringIO()):
                        got = eval(test["call"], ns)
                    exp = eval(test["expect"], {})
                    o["expected"] = fmt(exp)
                    o["got"] = fmt(got)
                    o["pass"] = got == exp and type(got) == type(exp) or (isinstance(got, (int, float)) and isinstance(exp, (int, float)) and not isinstance(got, bool) and abs(got - exp) < 1e-9)
                elif kind == "assert":
                    ns["__stdout__"] = out
                    with contextlib.redirect_stdout(io.StringIO()):
                        exec(compile(test["code"], "<test>", "exec"), ns)
                    o["pass"] = True
        except AssertionError as e:
            o["error"] = str(e) or "a check did not hold"
        except BaseException as e:
            o["error"] = "%s: %s" % (type(e).__name__, e)
        res["tests"].append(o)
    return res

import json as _ajarn_json
_ajarn_json.dumps(_ajarn_main())
`;
