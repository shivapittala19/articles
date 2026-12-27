c = Cluster(["a", "b", "c"]); before = [c.server_for(i) for i in range(10_000)]
assert c.add_server("d") == 1024; after = [c.server_for(i) for i in range(10_000)]
moved = sum(x != y for x, y in zip(before, after)); assert .2 < moved / 10_000 < .3
assert all(y == "d" for x, y in zip(before, after) if x != y) and max(map(c.map.count, "abcd")) - min(map(c.map.count, "abcd")) <= 2
assert sum(i % 3 != i % 4 for i in range(10_000)) > 7000
