l = Likes(); assert all(l.like(1, u) for u in range(1000)) and not l.like(1, 5) and l.total(1) == 1000 and l.unlike(1, 5) and not l.unlike(1, 5) and l.total(1) == 999 and max(l.count.values()) < 250
assert versions(4000, 3000) == [(150, 112), (320, 240), (640, 480), (1080, 810)] and versions(100, 50) == [(100, 50)]
assert may_see(1, 2, {2}, {(1, 2)}, set()) and not may_see(3, 2, {2}, set(), set()) and not may_see(1, 2, set(), {(1, 2)}, {(2, 1)}) and may_see(2, 2, {2}, set(), set())
