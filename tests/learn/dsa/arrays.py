m = Matrix([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
assert m.total(1, 1, 2, 2) == 28 and m.total(0, 0, 2, 2) == 45
assert apply_updates(5, [(1, 3, 2), (2, 4, 3)]) == [0, 2, 5, 5, 3]
a = [0, 1, 0, 3]
assert remove_zeros(a) == 2 and a[:2] == [1, 3]
