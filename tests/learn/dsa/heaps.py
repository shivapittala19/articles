import random, statistics
assert (priority, name) == (1, "fix login")
assert k_largest([3, 1, 5, 12, 2, 11], 3) == [12, 11, 5]
assert merge_all([[1, 4], [], [2, 2, 9], [3]]) == [1, 2, 2, 3, 4, 9]
m, seen = Median(), []
for _ in range(60):
    x = random.randint(-50, 50); m.add(x); seen.append(x)
    assert m.median() == statistics.median(seen)
