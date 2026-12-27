keys = [f"k{i}" for i in range(10_000)]; r = Ring("abc"); b = [r.find(k)[0] for k in keys]
r.add("d"); a = [r.find(k)[0] for k in keys]; m = sum(x != y for x, y in zip(a, b)) / 10_000
assert .2 < m < .3 and all(y == "d" for x, y in zip(b, a) if x != y), m
r.remove("d"); assert [r.find(k)[0] for k in keys] == b and len(set(r.find("x", 3))) == 3
assert sum(r.spot(k) % 3 != r.spot(k) % 4 for k in keys) / 10_000 > .7
