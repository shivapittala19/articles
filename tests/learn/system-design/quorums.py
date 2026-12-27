assert [may_fail(n) for n in range(1, 8)] == [0, 0, 1, 1, 2, 2, 3]
assert stale_reads(3, 2, 2) == 0 == stale_reads(3, 3, 1) and .6 < stale_reads(3, 1, 1) < .73
assert all((stale_reads(5, w, r, 300) == 0) == (w + r > 5) for w in range(1, 6) for r in range(1, 6))
