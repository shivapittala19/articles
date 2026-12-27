import itertools
assert combinations(5, 3) == [list(c) for c in itertools.combinations(range(1, 6), 3)]
assert permutations([1, 2, 3]) == [list(p) for p in itertools.permutations([1, 2, 3])]
assert unique_subsets([1, 2, 2]) == [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]
