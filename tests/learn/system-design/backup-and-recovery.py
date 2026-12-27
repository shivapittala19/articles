base = (0, {"a": 1}); log = [(1, "b", 2), (2, "a", 5), (3, "a", None), (3, "b", None)]
assert restore(base, log, 2) == {"a": 5, "b": 2} and restore(base, log, 9) == {} and hours_to_restore(5, 500) == 2.8
