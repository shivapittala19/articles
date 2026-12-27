import random
for _ in range(50):
    h = [random.randint(0, 20) for _ in range(random.randint(0, 9))]
    brute = max(sum(x for i, x in enumerate(h) if m >> i & 1) for m in range(1 << len(h)) if not m & m >> 1)
    assert rob(h) == rob_table(h) == rob_small(h) == brute
assert [climb(n) for n in range(1, 7)] == [1, 2, 3, 5, 8, 13]
