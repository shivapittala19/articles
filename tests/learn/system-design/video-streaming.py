p = Plan(100, [240, 480, 720, 1080], 720); assert p.pieces == 17 and p.heights == [240, 480, 720] and p.jobs()[0] == (240, 0)
[p.finished(240, i) for i in range(17)]; assert p.ready() == [240] and len(p.jobs()) == 34
assert choose_quality(1_000_000, 30) == 1080 and choose_quality(1_000_000, 5) == 720 and choose_quality(1000, 30) == 240
v = Views(); [v.beat("s", 1, 10) for _ in range(9)]; v.beat("t", 1, 10); assert v.views == {1: 1}
