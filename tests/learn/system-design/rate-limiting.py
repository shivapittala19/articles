t = [0.0]; b = TokenBucket(5, 2, lambda: t[0]); assert [b.allow() for _ in range(7)] == [True] * 5 + [False] * 2
t[0] = 1; assert [b.allow() for _ in range(3)] == [True, True, False]
s = SlidingWindow(100, 60, lambda: t[0]); t[0] = 59; assert sum(s.allow() for _ in range(150)) == 100; t[0] = 61; assert sum(s.allow() for _ in range(150)) in (1, 2)
