import random
INF = float("inf")
for _ in range(60):
    n = 6; e = [(random.randrange(n), random.randrange(n), random.randint(0, 9)) for _ in range(12)]
    g = {i: [] for i in range(n)}
    m = [[0 if i == j else INF for j in range(n)] for i in range(n)]
    for a, b, w in e:
        g[a].append((b, w)); m[a][b] = min(m[a][b], w)
    all_pairs(m)
    for s in range(n):
        d = dijkstra(g, s)
        assert [d.get(i, INF) for i in range(n)] == m[s]
        assert all(cheapest_with_limit(n, e, s, t, n) == (m[s][t] if m[s][t] < INF else -1) for t in range(n))
    g01 = {u: [(v, w % 2) for v, w in vs] for u, vs in g.items()}
    assert zero_one_bfs(g01, 0) == dijkstra(g01, 0)
assert cheapest_with_limit(3, [(0, 1, 1), (1, 2, 1), (0, 2, 5)], 0, 2, 1) == 5
