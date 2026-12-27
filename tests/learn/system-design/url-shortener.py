import itertools, math
c = itertools.count(0, 1000); m = CodeMaker(lambda: next(c)); x = [m.next() for _ in range(100_000)]; assert len(set(x)) == 100_000 and all(len(i) == 7 for i in x) and math.gcd(m.STEP, m.SPACE) == 1
s = Shortener(Links(), m); k = s.create("https://a.b"); assert s.open(k, 0) == (302, "https://a.b") and s.open("nope", 0)[0] == 404 and s.create("https://x.y", "diwali") == "diwali"
for a in [("https://x", "diwali"), ("javascript:1", None), ("https://x", "admin")]:
    try: s.create(*a); assert False
    except (Taken, ValueError): pass
assert m.STEP % 2 and m.STEP % 31
