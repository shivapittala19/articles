g = {"a": ["c"], "b": ["c"], "c": ["d"]}
o = topo_dfs(g, "abcd")
assert sorted(o) == list("abcd") and all(o.index(u) < o.index(v) for u in g for v in g[u])
assert finish_time(g, {"a": 0, "b": 0, "c": 2, "d": 1}, {"a": 3, "b": 5, "c": 2, "d": 1}) == 8
