a = per_unit({"db": 1000, "net": 3000}, 100); assert list(a.items()) == [("net", 30.0), ("db", 10.0)] and alarm(a, {"net": 31.0, "db": 14.0}) == ["db"]
