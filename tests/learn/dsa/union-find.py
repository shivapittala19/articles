d = DSU(5)
assert d.union(0, 1) and d.union(1, 2) and not d.union(0, 2) and d.groups == 3 and d.find(2) == d.find(0) != d.find(4)
r = merge_accounts([["J", "a", "b"], ["J", "b", "c"], ["M", "z"]])
assert sorted(r) == [["J", "a", "b", "c"], ["M", "z"]]
