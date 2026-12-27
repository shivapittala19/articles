import random
for n in range(1, 14):
    a = [random.randint(-9, 9) for _ in range(n)]
    s, f, sp = SegmentTree(a), Fenwick(n), SparseTable(a)
    for i, x in enumerate(a): f.add(i, x)
    for l in range(n):
        for r in range(l, n):
            assert s.query(l, r) == sp.query(l, r) == min(a[l:r + 1]) and f.range_sum(l, r) == sum(a[l:r + 1])
    a[0] = -50; s.update(0, -50)
    assert s.query(0, n - 1) == -50
    assert smaller_after(a) == [sum(y < x for y in a[i + 1:]) for i, x in enumerate(a)]
