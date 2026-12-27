import random
e = [(4, 0, 1), (1, 0, 2), (2, 2, 1), (5, 1, 3), (8, 2, 4), (1, 3, 4), (6, 3, 5), (2, 4, 5), (7, 1, 4)]
assert kruskal(6, e) == 11 and kruskal(3, [(1, 0, 1)]) is None
for _ in range(50):
    n = 7; e = [(random.randint(1, 20), random.randrange(n), random.randrange(n)) for _ in range(14)]
    g = {i: [] for i in range(n)}
    for w, a, b in e: g[a].append((b, w)); g[b].append((a, w))
    assert prim(g, 0) == kruskal(n, e)
