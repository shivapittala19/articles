assert closure(["customer"], rules) == {"customer", "city", "state"}
assert candidate_keys(columns, rules) == [("order", "product")]
assert len(problems(columns, rules)) == 3
assert problems(["city", "state"], [(["city"], ["state"])]) == []
assert candidate_keys("abc", [("a", "b"), ("b", "c"), ("c", "a")]) == [("a",), ("b",), ("c",)]
school = [(["student", "subject"], ["teacher"]), (["teacher"], ["subject"])]
assert candidate_keys(["student", "subject", "teacher"], school) == [("student", "subject"), ("student", "teacher")]
assert problems(["student", "subject", "teacher"], school) == [(["teacher"], ["subject"])]
