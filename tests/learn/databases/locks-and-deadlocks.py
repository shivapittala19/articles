assert find_deadlock({}) is None and find_deadlock({"a": "b"}) is None
assert set(find_deadlock({"x": "a", "a": "b", "b": "a"})) == {"a", "b"}
