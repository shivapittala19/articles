t = [0.0]; r = Router(["r1", "r2"], clock=lambda: t[0])
assert r.for_read("a", {}) in ("r1", "r2") and r.for_write("a") == "primary" and r.for_read("a", {}) == "primary"
t[0] = 6; assert r.for_read("a", {"r1": 60}) == "r2" and r.for_read("a", {"r1": 60, "r2": 60}) == "primary"
