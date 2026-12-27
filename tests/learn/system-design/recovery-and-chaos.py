a, b = Chaos(20), Chaos(20)
for u in range(5000): a.call(u, lambda: "page", lambda: "simple page"); b.call(u, lambda: "page", lambda: None)
assert a.on and a.bad == 0 and not b.on and b.bad < 40
o = {"backup": (1e5, 20), "two regions": (5e7, 0)}; assert best(o, .1, 2e5) == "backup" and best(o, .1, 5e7) == "two regions"
