"""Runs the database examples in the articles on real servers, and compares what comes back.

In a page, write the engine after "sql", and leave an "out" block under it for the result:

    ```sql pg
    SELECT 1;
    ```
    ```text out
    ```

python3 scripts/check_sql.py             compare every page
python3 scripts/check_sql.py --write X   run the pages whose path contains X and fill in the results

Words after the engine: "error" means the statement is supposed to fail. "out keep" is for
results that differ each time, such as timings: they're filled in once and not compared.
A page gets an empty database, or public/data/<name>.sql if it sets `data: <name>`.
Set PG_CMD, MYSQL_CMD, MARIADB_CMD, SQLITE_CMD or DUCKDB_CMD if the programs need options.
An engine that isn't installed is skipped.
"""
import os, pathlib, pty, re, shlex, shutil, subprocess, sys, tempfile

root = pathlib.Path(__file__).parent.parent
DB = "handbook_check"
ENGINES = {
    "pg": (os.environ.get("PG_CMD", "psql"), [f"-X -d postgres -qc 'DROP DATABASE IF EXISTS {DB}' -c 'CREATE DATABASE {DB}'"], f"-X -d {DB}", "\\pset pager off\n", "\\echo {}"),
    "mysql": (os.environ.get("MYSQL_CMD", "mysql"), [f"-e 'DROP DATABASE IF EXISTS {DB}; CREATE DATABASE {DB}'"], f"-t -f {DB}", "", "SELECT '{}';"),
    "mariadb": (os.environ.get("MARIADB_CMD", "mariadb"), [f"-e 'DROP DATABASE IF EXISTS {DB}; CREATE DATABASE {DB}'"], f"-t -f {DB}", "", "SELECT '{}';"),
    "sqlite": (os.environ.get("SQLITE_CMD", "sqlite3"), [], "-batch", ".mode box\n.nullvalue NULL\n", ".print {}"),
}
BLOCK = re.compile(r"^```sql (\w+)([^\n]*)\n(.*?)^```\n(?:\n?```text out([^\n]*)\n(.*?)^```\n)?", re.S | re.M)
ERR = re.compile(r"^(ERROR|FATAL|psql:.*ERROR|Parse error|Runtime error|Error)", re.M)


def run(engine, blocks, data):
    """Feeds all blocks of a page to one client, and returns what each one printed."""
    cmd, before, args, hello, mark = ENGINES[engine]
    cwd = tempfile.mkdtemp()
    if engine == "pg":   # roles belong to the whole server, so remove those of the last run
        subprocess.run(f"{cmd} -X -d postgres -qc 'DROP DATABASE IF EXISTS {DB}'", shell=True, check=True, capture_output=True)
        subprocess.run(f"{cmd} -X -d postgres -qf -", shell=True, check=True, capture_output=True, text=True,
                       input="SELECT format('DROP ROLE %I', rolname) FROM pg_roles WHERE rolname ~ '^shop_' \\gexec\n")
    for b in before:
        subprocess.run(f"{cmd} {b}", shell=True, check=True, cwd=cwd, capture_output=True)
    text = hello
    if data:
        text += (root / f"public/data/{data}.sql").read_text() + "\n"
    text += mark.format("<<start>>") + "\n"
    for i, b in enumerate(blocks):
        text += b.rstrip() + "\n" + mark.format(f"<<{i}>>") + "\n"
    # A terminal keeps results and errors in the right order.
    a, b = pty.openpty()
    env = {**os.environ, "PAGER": "cat", "TERM": "dumb", "COLUMNS": "400"}
    p = subprocess.Popen(shlex.split(cmd) + shlex.split(args), stdin=subprocess.PIPE, stdout=b, stderr=b, env=env, cwd=cwd)
    os.close(b)
    import threading
    def feed():
        try:
            p.stdin.write(text.encode()); p.stdin.close()
        except BrokenPipeError:
            pass
    threading.Thread(target=feed, daemon=True).start()
    got = b""
    while True:
        try:
            chunk = os.read(a, 65536)
        except OSError:
            break
        if not chunk:
            break
        got += chunk
    p.wait(); os.close(a); shutil.rmtree(cwd, ignore_errors=True)
    out = got.decode(errors="replace").replace("\r\n", "\n")
    # MySQL's client prints the markers as small tables. Make them plain again.
    out = re.sub(r"^\+-+\+\n\| <<\w+>> \|\n\+-+\+\n\| (<<\w+>>) \|\n\+-+\+\n", r"\1\n", out, flags=re.M)
    head, _, out = out.partition("<<start>>\n")
    if data and ERR.search(head):
        raise SystemExit(f"{data}.sql: {head[-600:]}")
    parts = []
    for i in range(len(blocks)):
        got_it, sep, out = out.partition(f"<<{i}>>\n")
        if not sep:
            got_it += "\nERROR: the client stopped here"
        got_it = re.sub(r"^(ERROR \d+ \(\w+\)) at line \d+", r"\1", got_it, flags=re.M)
        got_it = re.sub(r"^psql:<stdin>:\d+: ", "", got_it, flags=re.M)
        got_it = re.sub(r" near line \d+", "", got_it)
        got_it = re.sub(r"^--------------\n.*?^--------------\n\n?", "", got_it, flags=re.S | re.M)
        # MySQL draws a very wide frame around a plan. Keep the plan.
        got_it = re.sub(r"^\+-+\+\n\| EXPLAIN +\|\n\+-+\+\n\| (.*?)\n? *\|\n\+-+\+\n", r"\1\n", got_it, flags=re.S | re.M)
        parts.append("\n".join(l.rstrip() for l in got_it.strip("\n").split("\n")) + "\n")
    return parts


def main():
    write = "--write" in sys.argv
    want = [a for a in sys.argv[1:] if a != "--write"]
    missing, bad, count = set(), 0, 0
    for page in sorted((root / "content").rglob("*.mdx")):
        name = str(page.relative_to(root))
        if want and not any(w in name for w in want):
            continue
        text = page.read_text()
        found = [m for m in BLOCK.finditer(text) if m[1] in ENGINES]
        if not found:
            continue
        data = re.search(r"^data: (\S+)", text, re.M)
        results = {}
        for engine in dict.fromkeys(m[1] for m in found):
            if not shutil.which(shlex.split(ENGINES[engine][0])[0]):
                missing.add(engine)
                continue
            mine = [m for m in found if m[1] == engine]
            for m, r in zip(mine, run(engine, [m[3] for m in mine], data and data[1])):
                results[m.start()] = r
        def fix(m):
            nonlocal bad, count
            if m.start() not in results:
                return m[0]
            r, first = results[m.start()], m[3].strip().split("\n")[0]
            count += 1
            failed = bool(ERR.search(r))
            if m[4] is None:
                if failed != ("error" in m[2]):
                    bad += 1; print(f"{name}: {first}\n    {r.strip()[-400:]}")
                return m[0]
            if failed and "error" not in m[2]:
                bad += 1; print(f"{name}: unexpected error in: {first}\n    {r.strip()[-400:]}")
            if "error" in m[2] and not failed:
                bad += 1; print(f"{name}: should have failed: {first}")
            keep = "keep" in m[4]
            if keep and m[5].strip():
                return m[0]
            if not write and r != m[5]:
                bad += 1; print(f"{name}: a different result for: {first}\n--- page\n{m[5]}--- server\n{r}")
            return m[0][: m.start(5) - m.start()] + r + "```\n" if write else m[0]
        new = BLOCK.sub(fix, text)
        if write and new != text:
            page.write_text(new)
    print(f"{count} database examples run, {bad} problem{'' if bad == 1 else 's'}" + (f". Not installed here: {', '.join(sorted(missing))}" if missing else ""))
    sys.exit(bool(bad))


main()
