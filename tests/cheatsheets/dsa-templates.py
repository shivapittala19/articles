assert pair_sum([1, 3, 4, 6], 7) == (0, 3) and longest("eceba", 2) == 3 and first_true(0, 9, lambda x: x >= 4) == 4
assert next_greater([5, 3, 4]) == [-1, 4, -1] and len(subsets([1, 2, 3])) == 8 and bfs({0: [1], 1: [0, 2], 2: [1]}, 0)[2] == 2
assert topo(3, [(0, 1), (1, 2)]) == [0, 1, 2] and topo(2, [(0, 1), (1, 0)]) == []
d = DSU(3); assert d.union(0, 1) and not d.union(1, 0)
assert dijkstra({0: [(1, 4), (2, 1)], 1: [], 2: [(1, 2)]}, 0)[1] == 3 and knapsack([(1, 1), (3, 4), (4, 5)], 7) == 9
assert lis([10, 9, 2, 5, 3, 7, 101, 18]) == 4
