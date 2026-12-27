import random
R = random.Random(1); c = Cars(); P = {i: (12.9 + R.random() * .1, 77.5 + R.random() * .1) for i in range(1000)}
for i, (a, b) in P.items(): c.report(i, a, b, 1, 0)
near = c.near(12.95, 77.55, 5); assert len(near) == 5 and near == sorted(near, key=lambda i: math.dist(P[i], (12.95, 77.55))) and c.near(12.95, 77.55, 60) == []
c.report(1, 0, 0, 2, 0); c.report(1, 5, 5, 1, 0); assert c.where[1][:2] == (0, 0) and sum(1 in s for s in c.cells.values()) == 1
t = Trip(); assert t.go("accepted", 1) and not t.go("cancelled", 1) and t.go("arrived", 2) and not t.go("done", 3) and t.state == "arrived"
