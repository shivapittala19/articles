w = Tumbling(60, 30); out = []
for t in (12, 40, 65, 55, 90, 130, 20): out += w.add(t, "c")
assert out == [(0, "c", 3)] and w.late == [(20, "c")]
