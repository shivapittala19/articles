assert [handle("m1", "mug", 2), handle("m1", "mug", 2), handle("m2", "mug", 1)] == ["taken", "already done", "taken"]
assert db.execute("SELECT amount FROM stock").fetchone() == (7,)
