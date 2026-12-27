f = Frontier(2); [f.add(f"https://a.in/{i}", i) for i in range(100)]; f.add("https://b.in/x", 0); f.add("https://b.in/x", 9)
assert [f.next(0), f.next(0), f.next(0), f.next(1), f.next(2)] == ["https://a.in/99", "https://b.in/x", None, None, "https://a.in/98"]; f.add("https://b.in/y", 1, 1); assert f.next(2) == "https://b.in/y"
g = Frontier(5); g.add("https://a.in/1", 1); g.next(0); g.add("https://a.in/2", 1, 1); assert g.next(4) is None and g.next(5) == "https://a.in/2"
r = importance({"a": ["c"], "b": ["c"], "c": ["a"], "d": ["c", "z"]}); assert max(r, key=r.get) == "c" and r["a"] > r["b"] and abs(sum(r.values()) - 1) < 1e-9
assert merge([[(9, "x"), (1, "y")], [(5, "z")], []], 2) == ["x", "z"]
assert round(1 - .99 ** 400, 2) == .98
