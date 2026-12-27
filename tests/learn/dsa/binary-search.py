import bisect
a = [1, 3, 3, 3, 8]
for x in range(10):
    assert lower_bound(a, x) == bisect.bisect_left(a, x) and upper_bound(a, x) == bisect.bisect_right(a, x)
base = [0, 1, 2, 4, 5, 6, 7]
for r in range(7):
    b = base[r:] + base[:r]
    for x in range(9):
        assert search_rotated(b, x) == (b.index(x) if x in b else -1)
