import random
R = random.Random(5); s = Seats(range(40)); sold = {}
for t in range(3000):
    h = t; s.hold(h, R.sample(range(40), 2), t)
    if R.random() < .05:
        for p in s.buy(h, t): assert p not in sold; sold[p] = h
assert len(sold) > 10
s = Seats("ab"); assert s.hold(1, "ab", 0) == [] and s.hold(2, "b", 7) == ["b"] and s.hold(2, "b", 8) == [] and s.buy(1, 8) == ["a"] and s.buy(2, 20) == ["b"] and s.hold(3, "a", 99) == ["a"]
w = WaitingRoom(3); [w.join(p) for p in "abcdef"]; assert w.join("a") == 1 and w.tick(0) == ["a", "b", "c"] and w.tick(1) == []; w.leave("b"); assert w.tick(2) == ["d"] and w.tick(10) == ["e", "f"]
