"""Checks the graph queries in the articles, in two ways.

1. Every block of ```cypher goes through the query checker that Neo4j itself publishes, so spelling, grammar
   and names of variables are right for Neo4j. Write "```cypher 5" for the older version of the language.
2. A block of "```cypher run" is also carried out, on FalkorDB, a small graph database that speaks the common
   part of Cypher and can be installed with pip. An "out" block under it holds the result:

    ```cypher run
    MATCH (p:Product) RETURN p.name LIMIT 1
    ```
    ```text out
    ```

python3 scripts/check_cypher.py             compare every page
python3 scripts/check_cypher.py --write X   run the pages whose path contains X and fill in the results

Words after "run": "error" means it's supposed to fail, "explain" and "profile" show the plan.
A page starts with an empty graph, or with public/data/<name>.cypher if it sets `graph: <name>`.
It needs: pip install falkordblite, and npm install @neo4j-cypher/lint-worker@neo4j-2026.11 in the folder CYPHER_LINT.
Whatever isn't installed is skipped.
"""
import datetime, json, os, pathlib, re, shutil, subprocess, sys, tempfile

root = pathlib.Path(__file__).parent.parent
BLOCK = re.compile(r"^```cypher([^\n]*)\n(.*?)^```\n(?:\n?```text out([^\n]*)\n(.*?)^```\n)?", re.S | re.M)
LINT = """
process.send = () => {}; // the checker thinks it runs as a helper process
const { lintCypherQuery } = require("./node_modules/@neo4j-cypher/lint-worker/dist/cjs/lintWorker.cjs");
const all = JSON.parse(require("fs").readFileSync(0, "utf8"));
process.stdout.write("\\n@@" + JSON.stringify(all.map(([q, params]) => { try { const r = lintCypherQuery(q, { parameters: params }); return (r.diagnostics ?? r).filter((d) => d.severity === 1).map((d) => d.message); } catch (e) { return [String(e)]; } })), () => process.exit(0));
"""


def split(text):
    """Statements end with a semicolon at the end of a line, or with the block."""
    return [s.strip() for s in re.split(r";[ \t]*(?://[^\n]*)?(?:\n|$)", text) if re.sub(r"//[^\n]*", "", s).strip()]


def twice(q):
    """Neo4j never walks one relationship twice within a MATCH, FalkorDB may. Such a pattern has to be split into two."""
    for m in re.findall(r"\bMATCH\b(.*?)(?=\b(?:OPTIONAL|MATCH|WITH|RETURN|WHERE|CREATE|MERGE|CALL|UNWIND|SET|DELETE)\b|$)", re.sub(r"//[^\n]*", "", q), re.S):
        fixed = [t for r in re.findall(r"\[(\w*(?::[\w|]+)?[^\]]*)\]", m) if "*" not in r and ":" in r for t in re.findall(r"^\w*:([\w|]+)", r)]
        if len(fixed) != len(set(fixed)): return True
    return False


def show(v):
    if v is None: return "NULL"
    if isinstance(v, bool): return str(v).lower()
    if isinstance(v, float): return repr(round(v, 4))
    if isinstance(v, (datetime.date, datetime.datetime)): return v.isoformat()
    if isinstance(v, str): return v
    if isinstance(v, list): return "[" + ", ".join(inside(x) for x in v) + "]"
    if isinstance(v, dict): return "{" + ", ".join(f"{k}: {inside(x)}" for k, x in v.items()) + "}"
    kind = type(v).__name__
    if kind == "Node": return f"(:{':'.join(v.labels or [])}{' ' + show(v.properties) if v.properties else ''})"
    if kind == "Edge": return f"[:{v.relation}{' ' + show(v.properties) if v.properties else ''}]"
    if kind == "Path":
        text = show(v.nodes()[0])
        for a, e, b in zip(v.nodes(), v.edges(), v.nodes()[1:]):
            out = e.src_node == a.id
            text += (f"-{show(e)}->" if out else f"<-{show(e)}-") + show(b)
        return text
    return str(v)
def inside(v): return f'"{v}"' if isinstance(v, str) else show(v)


def table(res):
    head, rows = [h[1] for h in res.header], [[show(v) for v in r] for r in res.result_set]
    if not head:
        names = {"nodes_created": "Nodes created", "relationships_created": "Relationships created", "properties_set": "Properties set", "nodes_deleted": "Nodes deleted", "relationships_deleted": "Relationships deleted", "labels_added": "Labels added", "properties_removed": "Properties removed", "indices_created": "Indexes created"}
        done = [f"{names[k]}: {int(getattr(res, k))}" for k in names if getattr(res, k, 0)]
        return (", ".join(done) or "No changes") + "\n"
    w = [max([len(h)] + [len(r[i]) for r in rows]) for i, h in enumerate(head)]
    line = lambda r: " " + " | ".join(c.ljust(n) for c, n in zip(r, w)).rstrip() + "\n"
    return line(head) + "-" + "-+-".join("-" * n for n in w) + "-\n" + "".join(line(r) for r in rows) + f"({len(rows)} row{'' if len(rows) == 1 else 's'})\n"


def main():
    write, only = "--write" in sys.argv, next((a for a in sys.argv[1:] if not a.startswith("--")), "")
    try:
        from redislite.falkordb_client import FalkorDB
        db = FalkorDB(os.path.join(tempfile.mkdtemp(), "check.db"))
    except ImportError:
        db = None
        print("FalkorDB isn't installed, so nothing is carried out")
    home = os.environ.get("CYPHER_LINT", str(root))
    lint = shutil.which("node") and os.path.isdir(f"{home}/node_modules/@neo4j-cypher/lint-worker")
    if not lint: print("Neo4j's query checker isn't installed, so the grammar isn't checked")
    bad = ran = checked = 0
    asked, where = [], []
    for f in sorted((root / "content").rglob("*.mdx")) + sorted((root / "public/data").glob("*.cypher")):
        rel, text = str(f.relative_to(root)), f.read_text()
        if f.suffix == ".cypher":
            for q in split(text): asked.append([f"CYPHER 25 {q}", {}]); where.append((rel, q))
            continue
        if "```cypher" not in text or only not in rel: continue
        for info, code, _, _ in BLOCK.findall(text):
            if "error" in info.split() or "wrong" in info.split(): continue
            for q in split(code):
                names = {n: "x" for n in re.findall(r"\$(\w+)", q)}
                asked.append([q if q.startswith("CYPHER") else f"CYPHER {'5' if '5' in info.split() else '25'} {q}", names]); where.append((rel, q))
        if not db: continue
        g = db.select_graph("page")
        try: g.delete()
        except Exception: pass
        g = db.select_graph("page")
        data = re.search(r"^graph: (\w+)", text, re.M)
        if data:
            for q in split((root / f"public/data/{data[1]}.cypher").read_text()): g.query(q)
        def one(m):
            nonlocal bad, ran
            words = m[1].split()
            if "run" not in words: return m[0]
            out, failed = "", ""
            for q in split(m[2]):
                try:
                    if "explain" in words: out = str(g.explain(q)).rstrip() + "\n"
                    elif "profile" in words: out = "\n".join(map(str, g.profile(q).plan if hasattr(g.profile(q), "plan") else [g.profile(q)])).rstrip() + "\n"
                    else: out = table(g.query(q))
                except Exception as e:
                    failed = str(e).split(", errCtx")[0]
                    out = f"ERROR: {failed}\n"
                    break
            ran += 1
            if any(twice(q) for q in split(m[2]) if "MATCH" in q) and "unique" not in words:
                bad += 1; print(f"{rel}: one MATCH uses a type twice, so Neo4j may give fewer rows. Split it, or write \"unique\" if you've made sure:\n    {m[2].strip()[:300]}")
            if bool(failed) != ("error" in words):
                bad += 1; print(f"{rel}: {'should have failed' if not failed else failed}\n    {m[2].strip()[:300]}")
            if m[4] is None: return m[0]
            if write: return m[0][: m.start(4) - m.start(0)] + out + "```\n"
            if "keep" not in (m[3] or "") and m[4] != out: bad += 1; print(f"{rel}: another result now\n--- page\n{m[4]}--- now\n{out}")
            return m[0]
        new = BLOCK.sub(one, text)
        if write and new != text: f.write_text(new)
    if lint and asked:
        r = subprocess.run(["node", "-e", LINT], input=json.dumps(asked), capture_output=True, text=True, cwd=home)
        if r.returncode: sys.exit(r.stderr[-2000:])
        for (rel, q), found in zip(where, json.loads(r.stdout.split("\n@@")[1])):
            checked += 1
            for m in found: bad += 1; print(f"{rel}: Neo4j wouldn't accept this: {m[:240]}\n    {q[:300]}")
    print(f"{checked} graph queries checked for Neo4j, {ran} blocks carried out, {bad} problem{'' if bad == 1 else 's'}")
    sys.exit(1 if bad else 0)


main()
