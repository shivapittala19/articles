g = build([(1, 2), (2, 3)])
assert g[2] == [1, 3] and build([(1, 2)], True)[2] == []
assert distance_to_nearest([[0, 1, 1], [1, 1, 1]], 0) == [[0, 1, 2], [1, 2, 3]]
assert has_cycle([[1], [2], [0]], 3) and not has_cycle([[1, 2], [2], []], 3)
