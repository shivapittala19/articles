"""Runs the Redis examples in the articles, on a real server, and compares what comes out.

    ```redis
    SET greeting "hello"
    GET greeting
    ```
    ```text out
    ```

python3 scripts/check_redis.py             compare every page
python3 scripts/check_redis.py --write X   run the pages whose path contains X and fill in the results

One command per line, "#" starts a comment, and a line that ends with \\ goes on. "@2" at the start of a line sends the
command over a second connection. "~300" waits 300 milliseconds. A page starts with an empty server. Blocks of a page
follow each other. "```redis show" isn't run. Words after "out": "keep" for results that change each time.
It needs REDIS, such as "localhost:6379". WARNING: it empties that server. Without REDIS nothing is checked.
"""
import os, pathlib, re, shlex, socket, sys, time

root = pathlib.Path(__file__).parent.parent
BLOCK = re.compile(r"^```redis([^\n]*)\n(.*?)^```\n(?:\n?```text out([^\n]*)\n(.*?)^```\n)?", re.S | re.M)


class Link:
    def __init__(self, at):
        host, port = at.split(":"); self.s = socket.create_connection((host, int(port)), 20); self.f = self.s.makefile("rb")

    def send(self, words):
        self.s.sendall(b"*%d\r\n" % len(words) + b"".join(b"$%d\r\n%s\r\n" % (len(w), w) for w in (x.encode() for x in words)))
        return self.read()

    def read(self):
        kind, rest = (line := self.f.readline())[:1], line[1:-2].decode()
        if kind == b"+": return ("ok", rest)
        if kind == b"-": return ("error", rest)
        if kind == b":": return int(rest)
        n = int(rest)
        if n < 0: return None
        if kind == b"$": return self.f.read(n + 2)[:-2].decode("utf8", "backslashreplace")
        return [self.read() for _ in range(n)]


def show(v, pad=""):
    """The way redis-cli prints it."""
    if v is None: return "(nil)"
    if isinstance(v, int): return f"(integer) {v}"
    if isinstance(v, tuple): return v[1] if v[0] == "ok" else f"(error) {v[1]}"
    if isinstance(v, str): return v.replace("\r\n", "\n").strip() if "\n" in v else '"' + v.replace('"', '\\"') + '"'
    if not v: return "(empty array)"
    w = len(str(len(v)))
    return ("\n" + pad).join(f"{i:>{w}}) " + show(x, pad + " " * (w + 2)) for i, x in enumerate(v, 1))


def run(code, links):
    lines, out = [], []
    for l in code.split("\n"):
        if lines and lines[-1].endswith("\\"): lines[-1] = lines[-1][:-1] + " " + l.strip()
        elif l.strip() and not l.startswith("#"): lines.append(l)
    for l in lines:
        if l.startswith("~"): time.sleep(int(l[1:]) / 1000); continue
        second = l.startswith("@2 "); l = l[3:] if second else l
        if second and 2 not in links: links[2] = Link(os.environ["REDIS"])
        r = show(links[2 if second else 1].send([w.replace("\\n", "\n") for w in shlex.split(l.split("   #")[0])]))
        c = l.split("   #")[0].strip(); c = c[:60] + " …" if len(c) > 90 else c
        out.append(f"{'other> ' if second else '> '}{c}\n{r}" if len(lines) > 1 else r)
    return "\n".join(out) + "\n"


def main():
    if "REDIS" not in os.environ: print("REDIS isn't set, so the Redis examples weren't run"); return 0
    write = "--write" in sys.argv; only = next((x for x in sys.argv[1:] if not x.startswith("--")), "")
    count = bad = 0
    for path in sorted(root.glob("content/**/*.mdx")):
        name = str(path.relative_to(root)); text = path.read_text()
        if only not in name or "```redis\n" not in text: continue
        links = {1: Link(os.environ["REDIS"])}; links[1].send(["FLUSHALL"]); links[1].send(["FUNCTION", "FLUSH"])

        def do(m):
            nonlocal count, bad
            if "show" in m[1]: return m[0]
            count += 1; now = run(m[2], links)
            if m[4] is None: bad += 1; print(f"{name}\n  has no \"out\" block:\n{m[2]}{now}"); return m[0]
            if "keep" in m[3] and m[4].strip(): return m[0]
            if now.strip() != m[4].strip() and not write: bad += 1; print(f"{name}\n  other result for:\n{m[2]}now:\n{now}")
            return f"```redis{m[1]}\n{m[2]}```\n```text out{m[3]}\n{now}```\n"
        fresh = BLOCK.sub(do, text)
        if write and fresh != text: path.write_text(fresh)
    print(f"{count} Redis examples run, {bad} problems")
    return 1 if bad else 0


sys.exit(main())
