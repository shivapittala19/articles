import random
R = random.Random(7); rows = [{"c": R.randrange(100), "at": i, "p": R.randrange(1000), "x": 0} for i in range(100_000)]
a = Columns(["c", "at", "p", "x"]); a.load(rows, ["c", "at"]); b = Columns(["c", "at", "p", "x"]); b.load(rows, ["at"])
true = sum(r["p"] for r in rows if r["c"] == 7); assert a.sum("p", "c", 7) == b.sum("p", "c", 7) == true and a.read <= 6000 and b.read == 200_000
p, q, z = People(), People(), People()
for i in range(100_000):
    for _ in range(3): (p if i % 2 else q).add(i); z.add(i)
m = p.merge(q); assert m.top == z.top and abs(m.count() - 100_000) < 4000, m.count()
s = People(); [s.add(i) for i in range(500)]; assert abs(s.count() - 500) < 20, s.count()
