assert round(average_ms(.9, 1, 50), 6) == 6 and round(average_ms(.99, 1, 50), 1) == 1.5 and database_load(3000, .98) == 2 * database_load(3000, .99)
t = [0]; p = Products({1: "a"}, Cache(lambda: t[0]))
for _ in range(10): p.get(1)
assert p.db_reads == 1; p.update(1, "b"); assert p.get(1) == "b" and p.db_reads == 2; t[0] = 61; p.get(1); assert p.db_reads == 3
c = Counter({}); [c.click("x") for _ in range(100)]; c.flush(); assert c.db == {"x": 100} and c.writes == 1
