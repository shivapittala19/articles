f = FanOut({"a": range(5000)}, set(range(4000, 5000))); f.plan("a", 1); f.work(); assert set(f.feeds) == set(range(4000, 5000))
while f.work(): pass
assert len(f.feeds) == 5000 and all(b == [1] for b in f.feeds.values()); f.fast.append((1, [7])); f.work(); assert f.feeds[7] == [1]
t = Trends()
for _ in range(20): [t.seen("the") for _ in range(500)]; t.next_window()
[t.seen("the") for _ in range(500)]; [t.seen("goal") for _ in range(100)]; assert t.top(1) == ["goal"]
